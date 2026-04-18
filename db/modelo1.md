administrador
  id_administrador
  nombre
  email
  contraseña
  telefono
  fecha_creacion
  estado

empresa
  id_empresa
  nombre
  direccion
  telefono
  RUC
  contraseña
  fecha_creacion
  estado

sucursal
  id_sucursal
  id_empresa
  nombre
  direccion
  telefono
  fecha_creacion
  estado

usuario
  id_usuario
  id_sucursal
  nombre
  email
  contraseña
  telefono
  fecha_creacion
  estado

rol
  id_rol
  nombre
  descripcion
  fecha_creacion
  estado

usuario_rol
  id_usuario_rol
  id_usuario
  id_rol
  fecha_asignacion

horario
  id_horario
  id_sucursal
  dia_semana
  hora_apertura
  hora_cierre
  fecha_creacion
  estado


