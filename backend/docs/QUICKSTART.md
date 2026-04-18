# 🚀 Inicio Rápido - Módulo de Registro

## ⚡ Setup en 5 Pasos

### 1️⃣ Instalar Dependencias

```bash
cd backend
pnpm install
```

### 2️⃣ Configurar Variables de Entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

### 3️⃣ Crear Tabla de Verificación

```bash
mysql -u root -p db_xqasis < db/add_verification_codes_table.sql
```

### 4️⃣ Iniciar Servidor

```bash
pnpm start:dev
```

### 5️⃣ Probar Endpoint

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "email": "test@example.com",
    "password": "Test1234!"
  }'
```

---

## 📚 Documentación Completa

Ver: `docs/registro-usuarios.md`

---

## 🔑 Endpoints Disponibles

- `POST /api/v1/users/register` - Registrar usuario
- `POST /api/v1/users/verify-email` - Verificar email
- `POST /api/v1/users/resend-verification` - Reenviar código

---

## ✅ Características

✅ Validación de datos con class-validator  
✅ Hash de contraseñas con bcrypt  
✅ Envío de emails con Nodemailer  
✅ Códigos de verificación de 6 dígitos  
✅ Expiración automática (10 min)  
✅ Rate limiting por IP  
✅ Rol "usuario" por defecto  
✅ Plantillas HTML profesionales  
✅ CORS habilitado  
✅ TypeORM + MySQL
