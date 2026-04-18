flujo:
- primero se registra el usuario
- segundo asignar dicho usuario el rol de superadmin manualmente en la base de datos
- tercero registrar un nuevo administrador con el superadmin



1 Usuarios
---1.0 el registro manual funciona 
    -valida email con codigo de 6 digitos
    - envia email de bienvenida
    - asigna rol usuario
---1.1 usuario por defecto andiquispe9426@gmail.com

2 Administrador
---2.0 el registro manual funciona 
    -valida email con codigo de 6 digitos
    - envia solicitud de aprobacion al superadmin
    - asigna rol administrador
---2.1 usuario por defecto andiquispe942@gmail.com

3 Superadmin
---3.0 para crear un nuevo superadmin, se debe registrar un nuevo usuario y luego cambiar su rol en la base de datos manualmente
---3.1 usuario por defecto andiquispe9422@gmail.com

