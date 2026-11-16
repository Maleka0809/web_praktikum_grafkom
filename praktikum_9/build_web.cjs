// Bundle the local Three.js viewer into one browser script.
// Run: node praktikum_9/build_web.cjs
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('../praktikum-webgl-02/node_modules/esbuild');

const root = __dirname;
const threeRoot = path.join(root, 'vendor', 'three');
const source = fs.readFileSync(path.join(root, 'main.js'), 'utf8');

esbuild.build({
  stdin: { contents: source, sourcefile: 'main.js', loader: 'js', resolveDir: root },
  outfile: 'viewer.bundle.js',
  write: false,
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  plugins: [{
    name: 'local-three-files',
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        if (args.path === 'three') return { path: path.join(threeRoot, 'build', 'three.module.js'), namespace: 'local' };
        if (args.path.startsWith('three/addons/')) {
          return { path: path.join(threeRoot, 'examples', 'jsm', args.path.slice('three/addons/'.length)), namespace: 'local' };
        }
        return { path: path.resolve(path.dirname(args.importer), args.path), namespace: 'local' };
      });
      build.onLoad({ filter: /.*/, namespace: 'local' }, (args) => ({
        contents: fs.readFileSync(args.path, 'utf8'),
        loader: 'js',
      }));
    },
  }],
}).then((result) => {
  fs.writeFileSync(path.join(root, 'viewer.bundle.js'), result.outputFiles[0].contents);
  console.log(`viewer.bundle.js: ${result.outputFiles[0].contents.length} bytes`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
