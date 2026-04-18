/**
 * Script para generar hashes de contraseñas con bcrypt
 * Uso: node generate-password-hash.js
 */

const bcrypt = require('bcrypt');

const passwords = [
  { description: 'Password de prueba', password: 'password123' },
  { description: 'Password admin', password: 'admin123' },
  { description: 'Password empresa', password: 'empresa123' },
];

async function generateHashes() {
  console.log('🔐 Generando hashes de contraseñas...\n');

  for (const item of passwords) {
    const hash = await bcrypt.hash(item.password, 10);
    console.log(`📋 ${item.description}:`);
    console.log(`   Password: ${item.password}`);
    console.log(`   Hash:     ${hash}\n`);
  }

  console.log('✅ Hashes generados correctamente');
  console.log(
    '\n💡 Copia el hash y úsalo en el campo password_sucursal de t_sucursales',
  );
}

generateHashes().catch(console.error);
