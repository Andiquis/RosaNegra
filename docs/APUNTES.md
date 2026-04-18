jwt solo autentica al usuario y le da autizacion sobre el sistema, si el usuario quiere sus datos personales o el sistema necesita saber quién es el usuario, se debe usar el endpoint de perfil para obtener esa información adicional.

# Credenciales de prueba - Admin

Request:

```json
{
  "email": "andiquispe942@gmail.com",
  "password": "Admin942)",
  "tipo_usuario": "admin"
}
```

Response esperado:

```json
{
  "message": "Login exitoso",
  "user": {
    "id": "1",
    "nombre": "Usuario Admin",
    "email": "andiquispe942@gmail.com",
    "rol_activo": "admin"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": "15m"
}
```

**Nota:** Para obtener la lista completa de roles disponibles del usuario, usar: `GET /api/v1/auth/profile`

---

# Credenciales de superadmin - Registro

{
"nombre": "Juan Pérez García",
"email": "andiquispe9426@gmail.com",
"password": "Admin942)",
"telefono": "+51999999999",
"fotoUrl": "https://example.com/photo.jpg",
"mensaje": "Tengo 5 años de experiencia en gestión de sistemas y deseo colaborar en la administración de la plataforma."
}


# en el fr de root dejar la condicionante de que si no existe ningun usuario en el sistema debe dejar el acceso directo sin login en otras palabras bede aparecer el frontend de root claro su dashboard tambien, esto sera con el objetivo de rellenar los datos como los roles del sistema

# opcion 2
# si no existe ningun usuario en el sistema y el fronten de root manda un login, automaticamente el backen debe ingresar 3 roles al sistema y debe concatenar el primer rol con el usuario que esta tratando de registrarse en el fr de root

# opcion3
# al iniciar el sistema por primera vez el backend debe verificar si existe algun rol registrado en el sistema, si no existe ningun rol registrado, el backend debe crear automaticamente los 3 roles principales (admin, superadmin, user) y luego permitir el registro del primer usuario sin necesidad de login, este primer usuario se le asignara automaticamente el rol de usuario.