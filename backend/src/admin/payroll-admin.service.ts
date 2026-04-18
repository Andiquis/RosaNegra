import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

interface ReglasEmpresa {
  tolerancia_global_minutos: number;
  deduccion_por_tardanza: number;
  deduccion_por_falta: number;
  max_faltas_mensuales: number;
  horas_extras_permitidas: number;
  pago_hora_extra_porcentaje: number;
}

const REGLAS_DEFAULT: ReglasEmpresa = {
  tolerancia_global_minutos: 10,
  deduccion_por_tardanza: 0,
  deduccion_por_falta: 0,
  max_faltas_mensuales: 3,
  horas_extras_permitidas: 10,
  pago_hora_extra_porcentaje: 25,
};

@Injectable()
export class PayrollAdminService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Obtener reglas de empresa o usar defaults
   */
  private async getReglasEmpresa(idEmpresa: number): Promise<ReglasEmpresa> {
    const reglas = await this.dataSource.query(`
      SELECT 
        tolerancia_global_minutos,
        deduccion_por_tardanza,
        deduccion_por_falta,
        max_faltas_mensuales,
        horas_extras_permitidas,
        pago_hora_extra_porcentaje
      FROM t_reglas_empresa
      WHERE id_empresa = ?
      LIMIT 1
    `, [idEmpresa]);

    if (reglas.length === 0) {
      return REGLAS_DEFAULT;
    }

    return {
      tolerancia_global_minutos: reglas[0].tolerancia_global_minutos ?? REGLAS_DEFAULT.tolerancia_global_minutos,
      deduccion_por_tardanza: parseFloat(reglas[0].deduccion_por_tardanza) || REGLAS_DEFAULT.deduccion_por_tardanza,
      deduccion_por_falta: parseFloat(reglas[0].deduccion_por_falta) || REGLAS_DEFAULT.deduccion_por_falta,
      max_faltas_mensuales: reglas[0].max_faltas_mensuales ?? REGLAS_DEFAULT.max_faltas_mensuales,
      horas_extras_permitidas: reglas[0].horas_extras_permitidas ?? REGLAS_DEFAULT.horas_extras_permitidas,
      pago_hora_extra_porcentaje: parseFloat(reglas[0].pago_hora_extra_porcentaje) || REGLAS_DEFAULT.pago_hora_extra_porcentaje,
    };
  }

  /**
   * Calcular días laborables del mes (Lunes a Sábado)
   * En Perú: 48h semanales = 6 días × 8h
   */
  private calcularDiasLaborablesMes(anio: number, mes: number): number {
    let diasLaborables = 0;
    const ultimoDia = new Date(anio, mes, 0).getDate();
    
    for (let dia = 1; dia <= ultimoDia; dia++) {
      const fecha = new Date(anio, mes - 1, dia);
      const diaSemana = fecha.getDay();
      // Laborables: Lunes(1) a Sábado(6)
      if (diaSemana >= 1 && diaSemana <= 6) {
        diasLaborables++;
      }
    }
    
    return diasLaborables;
  }

  /**
   * Obtener reporte de pagos - PAGO PROPORCIONAL A DÍAS TRABAJADOS
   */
  async getPayrollReport(
    idAdmin: number,
    filters: {
      mes?: number;
      anio?: number;
      idSucursal?: number;
      idEmpleado?: number;
    },
  ) {
    const hoy = new Date();
    const mes = filters.mes || hoy.getMonth() + 1;
    const anio = filters.anio || hoy.getFullYear();
    
    const fechaInicio = `${anio}-${mes.toString().padStart(2, '0')}-01`;
    const ultimoDia = new Date(anio, mes, 0).getDate();
    const fechaFin = `${anio}-${mes.toString().padStart(2, '0')}-${ultimoDia}`;

    const diasLaborablesEsperados = this.calcularDiasLaborablesMes(anio, mes);

    // Obtener empresa del admin
    const empresaData = await this.dataSource.query(`
      SELECT id_empresa FROM t_empresas WHERE id_usuario = ? LIMIT 1
    `, [idAdmin]);

    const idEmpresa = empresaData.length > 0 ? empresaData[0].id_empresa : null;
    const reglas = idEmpresa ? await this.getReglasEmpresa(idEmpresa) : REGLAS_DEFAULT;

    // Query con cálculo de horas y días reales
    let query = `
      SELECT 
        p.id_personal,
        p.codigo_empleado,
        u.nombre_user as nombre,
        u.foto_url_user as foto_url,
        p.cargo,
        p.salario,
        p.moneda,
        s.nombre_sucursal,
        s.id_sucursal,
        -- Días con asistencia efectiva (entrada y salida registradas)
        COUNT(CASE WHEN a.hora_entrada_real IS NOT NULL AND a.hora_salida_real IS NOT NULL THEN 1 END) as dias_trabajados,
        -- Total de horas trabajadas reales
        SUM(COALESCE(a.horas_trabajadas, 0)) as total_horas,
        -- Minutos de tardanza acumulados
        SUM(COALESCE(a.minutos_tardanza, 0)) as total_minutos_tardanza,
        -- Minutos extra acumulados
        SUM(COALESCE(a.minutos_extra, 0)) as total_minutos_extra
      FROM t_personal p
      INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
      INNER JOIN t_empresas e ON p.id_empresa = e.id_empresa
      INNER JOIN t_sucursal_personal sp ON sp.id_personal = p.id_personal
      INNER JOIN t_sucursales s ON sp.id_sucursal = s.id_sucursal
      LEFT JOIN t_asistencia a ON a.id_personal = p.id_personal 
        AND a.fecha BETWEEN ? AND ?
      WHERE e.id_usuario = ?
        AND sp.estado_asignacion = 'activo'
        AND p.estado_personal = 'activo'
    `;

    const params: any[] = [fechaInicio, fechaFin, idAdmin];

    if (filters.idSucursal) {
      query += ` AND s.id_sucursal = ?`;
      params.push(filters.idSucursal);
    }

    if (filters.idEmpleado) {
      query += ` AND p.id_personal = ?`;
      params.push(filters.idEmpleado);
    }

    query += ` GROUP BY p.id_personal, s.id_sucursal ORDER BY u.nombre_user`;

    const results = await this.dataSource.query(query, params);

    // === CÁLCULO BASADO EN HORAS TRABAJADAS ===
    // Horas esperadas en el mes: días laborables × 8 horas
    const horasEsperadasMes = diasLaborablesEsperados * 8;
    
    let totalPlanilla = 0;
    let totalDescuentos = 0;
    let totalHorasExtraPago = 0;

    const empleados = results.map((r: any) => {
      const salarioBase = parseFloat(r.salario) || 0;
      const diasTrabajados = parseInt(r.dias_trabajados) || 0;
      const horasTrabajadas = parseFloat(r.total_horas) || 0;
      const minutosTardanza = parseInt(r.total_minutos_tardanza) || 0;
      const minutosExtra = parseInt(r.total_minutos_extra) || 0;
      
      // === CÁLCULOS BASADOS EN HORAS ===
      // Valor hora = Sueldo base / 30 días / 8 horas
      const valorDia = salarioBase / 30;
      const valorHora = valorDia / 8;

      // 1. PAGO BASE = Horas trabajadas × Valor hora
      // Esto paga exactamente por las horas registradas
      const pagoBaseHoras = horasTrabajadas * valorHora;

      // 2. Horas esperadas vs horas trabajadas (para referencia)
      const horasNoTrabajadas = Math.max(0, horasEsperadasMes - horasTrabajadas);
      const diasNoTrabajados = diasLaborablesEsperados - diasTrabajados;

      // 3. Descuento por tardanzas (ya está reflejado en horas_trabajadas menores)
      // Pero si hay config de monto fijo por tardanza, se aplica
      let descuentoTardanza = 0;
      if (minutosTardanza > 0 && reglas.deduccion_por_tardanza > 0) {
        // Monto fijo por cada hora de tardanza (solo si hay config específica)
        const horasTardanza = Math.floor(minutosTardanza / 60);
        descuentoTardanza = horasTardanza * reglas.deduccion_por_tardanza;
      }
      // Si no hay monto fijo, las tardanzas ya reducen horas_trabajadas

      // 4. Pago por horas extra (adicional al pago base)
      let pagoHorasExtra = 0;
      const horasExtra = Math.min(minutosExtra / 60, reglas.horas_extras_permitidas);
      if (horasExtra > 0) {
        // Las horas extra ya están en horas_trabajadas, solo pagamos el % adicional
        const porcentajeExtra = reglas.pago_hora_extra_porcentaje / 100;
        pagoHorasExtra = horasExtra * valorHora * porcentajeExtra;
      }

      // 5. TOTAL A PAGAR = Pago por horas - Descuentos + Bonus hora extra
      const totalDescuentosEmpleado = descuentoTardanza;
      const totalPagar = Math.max(0, pagoBaseHoras - totalDescuentosEmpleado + pagoHorasExtra);

      totalPlanilla += totalPagar;
      totalDescuentos += totalDescuentosEmpleado;
      totalHorasExtraPago += pagoHorasExtra;

      return {
        id: r.id_personal,
        codigo: r.codigo_empleado,
        nombre: r.nombre,
        foto_url: r.foto_url,
        cargo: r.cargo,
        sucursal: r.nombre_sucursal,
        // Salario de referencia
        salarioBase: this.formatMoney(salarioBase),
        moneda: r.moneda || 'PEN',
        valorDia: this.formatMoney(valorDia),
        valorHora: this.formatMoney(valorHora),
        // Asistencia real
        horasEsperadasMes,
        diasLaborablesEsperados,
        diasTrabajados,
        diasNoTrabajados,
        horasTrabajadas: horasTrabajadas.toFixed(2),
        horasNoTrabajadas: horasNoTrabajadas.toFixed(2),
        // Pago por horas
        pagoBaseHoras: this.formatMoney(pagoBaseHoras),
        // Tardanzas
        minutosTardanza,
        descuentoTardanza: this.formatMoney(descuentoTardanza),
        // Horas extra
        horasExtra: horasExtra.toFixed(2),
        pagoHorasExtra: this.formatMoney(pagoHorasExtra),
        // Totales
        totalDescuentos: this.formatMoney(totalDescuentosEmpleado),
        totalPagar: this.formatMoney(totalPagar),
      };
    });

    return {
      periodo: {
        mes,
        anio,
        nombreMes: this.getNombreMes(mes),
        fechaInicio,
        fechaFin,
        diasLaborablesEsperados,
        horasEsperadasMes,
      },
      reglas: {
        toleranciaMinutos: reglas.tolerancia_global_minutos,
        deduccionTardanza: reglas.deduccion_por_tardanza,
        horasExtraPermitidas: reglas.horas_extras_permitidas,
        porcentajeHoraExtra: reglas.pago_hora_extra_porcentaje,
      },
      resumen: {
        totalEmpleados: empleados.length,
        totalSalarioBase: this.formatMoney(empleados.reduce((acc, e) => acc + parseFloat(e.salarioBase), 0)),
        totalPagoHoras: this.formatMoney(empleados.reduce((acc, e) => acc + parseFloat(e.pagoBaseHoras), 0)),
        totalDescuentos: this.formatMoney(totalDescuentos),
        totalHorasExtra: this.formatMoney(totalHorasExtraPago),
        totalPlanilla: this.formatMoney(totalPlanilla),
        moneda: 'PEN',
      },
      empleados,
    };
  }

  /**
   * Detalle de pago de un empleado - PROPORCIONAL
   */
  async getEmployeePayrollDetail(
    idAdmin: number,
    idEmpleado: number,
    mes?: number,
    anio?: number,
  ) {
    const hoy = new Date();
    const mesActual = mes || hoy.getMonth() + 1;
    const anioActual = anio || hoy.getFullYear();
    
    const fechaInicio = `${anioActual}-${mesActual.toString().padStart(2, '0')}-01`;
    const ultimoDia = new Date(anioActual, mesActual, 0).getDate();
    const fechaFin = `${anioActual}-${mesActual.toString().padStart(2, '0')}-${ultimoDia}`;
    const diasLaborablesEsperados = this.calcularDiasLaborablesMes(anioActual, mesActual);

    const empleadoCheck = await this.dataSource.query(`
      SELECT p.id_personal, p.salario, p.moneda, u.nombre_user, e.id_empresa
      FROM t_personal p
      INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
      INNER JOIN t_empresas e ON p.id_empresa = e.id_empresa
      WHERE p.id_personal = ? AND e.id_usuario = ?
    `, [idEmpleado, idAdmin]);

    if (!empleadoCheck.length) {
      throw new Error('Empleado no encontrado');
    }

    const empleado = empleadoCheck[0];
    const reglas = await this.getReglasEmpresa(empleado.id_empresa);
    const salarioBase = parseFloat(empleado.salario) || 0;
    const valorDia = salarioBase / 30;
    const valorHora = valorDia / 8;

    // Registros de asistencia con entrada Y salida (días efectivos)
    const registros = await this.dataSource.query(`
      SELECT 
        a.fecha,
        a.hora_entrada_real,
        a.hora_salida_real,
        a.horas_trabajadas,
        a.minutos_tardanza,
        a.minutos_extra,
        a.estado
      FROM t_asistencia a
      WHERE a.id_personal = ? 
        AND a.fecha BETWEEN ? AND ?
      ORDER BY a.fecha
    `, [idEmpleado, fechaInicio, fechaFin]);

    // Calcular totales solo de días completos (con entrada y salida)
    let totalHoras = 0;
    let totalTardanza = 0;
    let totalMinutosExtra = 0;
    let diasTrabajados = 0;

    registros.forEach((r: any) => {
      if (r.hora_entrada_real && r.hora_salida_real) {
        diasTrabajados++;
        totalHoras += parseFloat(r.horas_trabajadas) || 0;
        totalTardanza += parseInt(r.minutos_tardanza) || 0;
        totalMinutosExtra += parseInt(r.minutos_extra) || 0;
      }
    });

    // Cálculos BASADOS EN HORAS
    const horasEsperadasMes = diasLaborablesEsperados * 8;
    const pagoBaseHoras = totalHoras * valorHora;
    const horasNoTrabajadas = Math.max(0, horasEsperadasMes - totalHoras);
    const diasNoTrabajados = diasLaborablesEsperados - diasTrabajados;

    // Descuento por tardanzas (solo si hay monto fijo configurado)
    let descuentoTardanza = 0;
    if (totalTardanza > 0 && reglas.deduccion_por_tardanza > 0) {
      descuentoTardanza = Math.floor(totalTardanza / 60) * reglas.deduccion_por_tardanza;
    }

    // Horas extra - solo el porcentaje adicional
    const horasExtra = Math.min(totalMinutosExtra / 60, reglas.horas_extras_permitidas);
    const porcentajeExtra = reglas.pago_hora_extra_porcentaje / 100;
    const pagoHorasExtra = horasExtra * valorHora * porcentajeExtra;

    const totalPagar = Math.max(0, pagoBaseHoras - descuentoTardanza + pagoHorasExtra);

    return {
      empleado: {
        id: idEmpleado,
        nombre: empleado.nombre_user,
        salarioBase: this.formatMoney(salarioBase),
        moneda: empleado.moneda || 'PEN',
        valorDia: this.formatMoney(valorDia),
        valorHora: this.formatMoney(valorHora),
      },
      periodo: {
        mes: mesActual,
        anio: anioActual,
        nombreMes: this.getNombreMes(mesActual),
        diasLaborablesEsperados,
        horasEsperadasMes,
      },
      reglas: {
        toleranciaMinutos: reglas.tolerancia_global_minutos,
        deduccionTardanza: reglas.deduccion_por_tardanza,
        porcentajeHoraExtra: reglas.pago_hora_extra_porcentaje,
      },
      resumen: {
        diasTrabajados,
        diasNoTrabajados,
        totalHoras: totalHoras.toFixed(2),
        horasNoTrabajadas: horasNoTrabajadas.toFixed(2),
        // Pago por horas
        pagoBaseHoras: this.formatMoney(pagoBaseHoras),
        // Tardanzas
        totalMinutosTardanza: totalTardanza,
        descuentoTardanza: this.formatMoney(descuentoTardanza),
        // Horas extra
        horasExtra: horasExtra.toFixed(2),
        pagoHorasExtra: this.formatMoney(pagoHorasExtra),
        // Total
        totalPagar: this.formatMoney(totalPagar),
      },
      registros: registros.map((r: any) => ({
        fecha: r.fecha,
        horaEntrada: r.hora_entrada_real,
        horaSalida: r.hora_salida_real,
        horasTrabajadas: r.horas_trabajadas,
        minutosTardanza: r.minutos_tardanza || 0,
        minutosExtra: r.minutos_extra || 0,
        estado: r.estado,
        esCompleto: !!(r.hora_entrada_real && r.hora_salida_real),
      })),
    };
  }

  private formatMoney(value: number): string {
    return value.toFixed(2);
  }

  private getNombreMes(mes: number): string {
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return meses[mes - 1] || '';
  }
}
