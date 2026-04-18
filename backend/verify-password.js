const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function verifyPassword() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'admin942',
    database: 'db_xqasis',
  });

  console.log('\n🔍 Verificador de Contraseñas de Sucursales\n');

  // Listar todas las sucursales
  const [sucursales] = await connection.execute(
    'SELECT id_sucursal, codigo_sucursal, nombre_sucursal, password_sucursal, estado_sucursal FROM t_sucursales ORDER BY fecha_creacion DESC LIMIT 10',
  );

  if (sucursales.length === 0) {
    console.log('❌ No hay sucursales en la BD');
    await connection.end();
    rl.close();
    return;
  }

  console.log('📋 Sucursales disponibles:');
  sucursales.forEach((s, idx) => {
    console.log(
      `  ${idx + 1}. ${s.codigo_sucursal} - ${s.nombre_sucursal} (${s.estado_sucursal})`,
    );
  });

  rl.question('\n¿Qué sucursal quieres verificar? (número): ', async (num) => {
    const idx = parseInt(num) - 1;
    if (idx < 0 || idx >= sucursales.length) {
      console.log('❌ Número inválido');
      await connection.end();
      rl.close();
      return;
    }

    const sucursal = sucursales[idx];
    console.log(
      `\n✅ Verificando: ${sucursal.codigo_sucursal} - ${sucursal.nombre_sucursal}`,
    );
    console.log(
      `Hash en BD: ${sucursal.password_sucursal ? 'Sí (' + sucursal.password_sucursal.substring(0, 20) + '...)' : 'NULL'}`,
    );

    rl.question(
      '\nIngresa la contraseña para verificar: ',
      async (password) => {
        if (!sucursal.password_sucursal) {
          console.log('❌ Esta sucursal no tiene contraseña guardada');
        } else {
          try {
            const isValid = await bcrypt.compare(
              password,
              sucursal.password_sucursal,
            );
            if (isValid) {
              console.log('\n✅✅✅ CONTRASEÑA CORRECTA ✅✅✅');
              console.log(`\nPuedes hacer login con:`);
              console.log(`  Código: ${sucursal.codigo_sucursal}`);
              console.log(`  Contraseña: ${password}`);
            } else {
              console.log('\n❌ CONTRASEÑA INCORRECTA');
              console.log(
                '\nPuedes intentar de nuevo ejecutando: node verify-password.js',
              );
            }
          } catch (err) {
            console.log('\n❌ Error al verificar:', err.message);
          }
        }

        await connection.end();
        rl.close();
      },
    );
  });
}

verifyPassword().catch((err) => {
  console.error('Error:', err);
  rl.close();
});
