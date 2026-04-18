const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function testLogin() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'admin942',
    database: 'db_xqasis'
  });

  // Obtener la última sucursal creada
  const [rows] = await connection.execute(
    'SELECT codigo_sucursal, password_sucursal, nombre_sucursal, estado_sucursal FROM t_sucursales ORDER BY fecha_creacion DESC LIMIT 1'
  );

  if (rows.length === 0) {
    console.log('❌ No hay sucursales en la BD');
    await connection.end();
    return;
  }

  const sucursal = rows[0];
  console.log('\n📋 Última sucursal creada:');
  console.log('  Código:', sucursal.codigo_sucursal);
  console.log('  Nombre:', sucursal.nombre_sucursal);
  console.log('  Estado:', sucursal.estado_sucursal);
  console.log('  Hash almacenado:', sucursal.password_sucursal ? 'Sí (length: ' + sucursal.password_sucursal.length + ')' : 'NULL/vacío');
  
  if (sucursal.password_sucursal) {
    console.log('  Hash preview:', sucursal.password_sucursal.substring(0, 30) + '...');
  }

  // Probar con algunas contraseñas comunes
  const testPasswords = ['123456', 'password', 'admin123', 'sucursal123', '123456789'];
  
  console.log('\n🔐 Probando contraseñas comunes:');
  for (const testPass of testPasswords) {
    try {
      if (!sucursal.password_sucursal) {
        console.log(`  ⚠️  No hay hash para comparar`);
        break;
      }
      const isValid = await bcrypt.compare(testPass, sucursal.password_sucursal);
      if (isValid) {
        console.log(`  ✅ Contraseña correcta: "${testPass}"`);
      } else {
        console.log(`  ❌ "${testPass}" - incorrecta`);
      }
    } catch (err) {
      console.log(`  ❌ Error al probar "${testPass}":`, err.message);
    }
  }

  await connection.end();
}

testLogin().catch(console.error);
