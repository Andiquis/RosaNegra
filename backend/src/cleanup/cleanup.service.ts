import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, IsNull } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { VerificationCode } from '../users/entities/verification-code.entity';

/**
 * Servicio para limpieza automática de cuentas no verificadas
 * Elimina cuentas que llevan más de 3 días sin verificar
 */
@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(VerificationCode)
    private verificationCodeRepository: Repository<VerificationCode>,
  ) {}

  /**
   * Se ejecuta todos los días a las 2:00 AM
   * Elimina cuentas no verificadas después de 3 días
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async deleteUnverifiedAccounts() {
    this.logger.log('Iniciando limpieza de cuentas no verificadas...');

    try {
      // Calcular fecha límite (3 días atrás)
      const tresDiasAtras = new Date();
      tresDiasAtras.setDate(tresDiasAtras.getDate() - 3);

      // Buscar cuentas no verificadas creadas hace más de 3 días
      const cuentasExpiradas = await this.userRepository.find({
        where: {
          emailVerificado: false,
          proveedorOauth: IsNull(), // Solo cuentas manuales
          fechaCreacion: LessThan(tresDiasAtras),
        },
      });

      if (cuentasExpiradas.length === 0) {
        this.logger.log('No hay cuentas expiradas para eliminar.');
        return;
      }

      // Obtener IDs de usuarios a eliminar
      const userIds = cuentasExpiradas.map((user) => user.id);

      // Eliminar códigos de verificación asociados
      await this.verificationCodeRepository.delete({
        userId: userIds as any,
      });

      // Eliminar usuarios
      await this.userRepository.remove(cuentasExpiradas);

      this.logger.log(
        `✅ Eliminadas ${cuentasExpiradas.length} cuentas no verificadas expiradas.`,
      );

      // Log de emails eliminados (para auditoría)
      const emailsEliminados = cuentasExpiradas.map((u) => u.email).join(', ');
      this.logger.debug(`Emails eliminados: ${emailsEliminados}`);
    } catch (error) {
      this.logger.error('Error al eliminar cuentas expiradas:', error);
    }
  }

  /**
   * Se ejecuta cada hora
   * Limpia códigos de verificación expirados
   */
  @Cron(CronExpression.EVERY_HOUR)
  async deleteExpiredVerificationCodes() {
    this.logger.log('Limpiando códigos de verificación expirados...');

    try {
      const ahora = new Date();

      // Eliminar códigos expirados
      const result = await this.verificationCodeRepository
        .createQueryBuilder()
        .delete()
        .where('expiresAt < :ahora', { ahora })
        .execute();

      if (result.affected && result.affected > 0) {
        this.logger.log(
          `✅ Eliminados ${result.affected} códigos de verificación expirados.`,
        );
      }
    } catch (error) {
      this.logger.error('Error al eliminar códigos expirados:', error);
    }
  }

  /**
   * Se ejecuta cada 6 horas
   * Desbloquea cuentas bloqueadas temporalmente cuyo tiempo ya expiró
   */
  @Cron(CronExpression.EVERY_6_HOURS)
  async unlockExpiredBlocks() {
    this.logger.log('Desbloqueando cuentas con bloqueos expirados...');

    try {
      const ahora = new Date();

      // Desbloquear usuarios con bloqueadoReenvioHasta expirado
      const result = await this.userRepository
        .createQueryBuilder()
        .update(User)
        .set({
          bloqueadoReenvioHasta: null,
          intentosReenvioVerificacion: 0, // Resetear contador
        })
        .where('bloqueadoReenvioHasta < :ahora', { ahora })
        .andWhere('bloqueadoReenvioHasta IS NOT NULL')
        .execute();

      if (result.affected && result.affected > 0) {
        this.logger.log(
          `✅ Desbloqueadas ${result.affected} cuentas con bloqueo temporal expirado.`,
        );
      }
    } catch (error) {
      this.logger.error('Error al desbloquear cuentas:', error);
    }
  }

  /**
   * Método manual para ejecutar limpieza inmediata (útil para testing)
   */
  async runManualCleanup() {
    this.logger.log('Ejecutando limpieza manual...');
    await this.deleteUnverifiedAccounts();
    await this.deleteExpiredVerificationCodes();
    await this.unlockExpiredBlocks();
    this.logger.log('Limpieza manual completada.');
  }

  /**
   * Obtener estadísticas de limpieza
   */
  async getCleanupStats() {
    const tresDiasAtras = new Date();
    tresDiasAtras.setDate(tresDiasAtras.getDate() - 3);

    const cuentasNoVerificadas = await this.userRepository.count({
      where: {
        emailVerificado: false,
        proveedorOauth: IsNull(),
      },
    });

    const cuentasParaEliminar = await this.userRepository.count({
      where: {
        emailVerificado: false,
        proveedorOauth: IsNull(),
        fechaCreacion: LessThan(tresDiasAtras),
      },
    });

    const codigosExpirados = await this.verificationCodeRepository.count({
      where: {
        expiresAt: LessThan(new Date()),
      },
    });

    const cuentasBloqueadas = await this.userRepository.count({
      where: {
        bloqueadoReenvioHasta: LessThan(new Date()),
      },
    });

    return {
      cuentasNoVerificadas,
      cuentasParaEliminar,
      codigosExpirados,
      cuentasBloqueadasParaDesbloquear: cuentasBloqueadas,
    };
  }
}
