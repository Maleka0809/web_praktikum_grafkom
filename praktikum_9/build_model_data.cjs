// Embed the exact supplied GLB bytes for browsers that block file:// fetch.
// Run: node praktikum_9/build_model_data.cjs
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const base64 = fs.readFileSync(path.join(root, 'grafkom2.glb')).toString('base64');
fs.writeFileSync(path.join(root, 'modelData.js'), `window.GRAFKOM2_GLB_BASE64 = '${base64}';\n`);
console.log(`modelData.js: ${base64.length} base64 characters`);
