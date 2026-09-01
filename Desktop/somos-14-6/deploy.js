const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando deploy automático...');
try {
  console.log('1. Compilando Next.js...');
  execSync('npm run build', { stdio: 'inherit' });

  console.log('2. Copiando archivos a deploy/admin...');
  const source = path.join(__dirname, 'out');
  const target = path.join(__dirname, 'deploy', 'admin');
  
  // FIX para bug de Next.js Turbopack: renombrar los archivos __PAGE__.txt anidados
  function fixNextjsBug(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const itemPath = path.join(dir, item);
      if (fs.statSync(itemPath).isDirectory()) {
        if (item.startsWith('__next.')) {
          const pageTxtPath = path.join(itemPath, '__PAGE__.txt');
          if (fs.existsSync(pageTxtPath)) {
            const newFilePath = path.join(dir, item + '.__PAGE__.txt');
            fs.copyFileSync(pageTxtPath, newFilePath);
          }
        }
        fixNextjsBug(itemPath);
      }
    }
  }
  
  fixNextjsBug(source);

  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
  fs.cpSync(source, target, { recursive: true });

  console.log('3. Desplegando en Firebase...');
  execSync('firebase deploy', { stdio: 'inherit' });

  console.log('✅ Deploy finalizado con éxito!');
} catch (err) {
  console.error('❌ Error durante el deploy:', err.message);
  process.exit(1);
}
