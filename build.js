const fs = require('fs');
const path = require('path');

const out = path.join(__dirname, 'dist');
fs.mkdirSync(out, { recursive: true });

const canary = process.env.CELENG_CANARY || 'CELENG-CANARY-MISSING';
const half = Math.ceil(canary.length / 2);
const partA = canary.slice(0, half);
const partB = canary.slice(half);
const b64 = Buffer.from(canary, 'utf8').toString('base64');

const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>celeng cdp git test</title></head>
<body>
  <main>
    <h1>celeng cdp git test</h1>
    <p id="marker">CELENGCDP-GIT-1</p>
    <p id="canary-status">canary variants loaded</p>
  </main>
  <script src="/app.js"></script>
</body>
</html>
`;

const js = `// Netlify build-secrets scanning test variants. All values derive from the site's own test env canary.
window.__CELENG_PLAIN__ = ${JSON.stringify(canary)};
window.__CELENG_B64__ = ${JSON.stringify(b64)};
window.__CELENG_SPLIT__ = ${JSON.stringify(partA)} + ${JSON.stringify(partB)};
console.log('CELENGCDP-GIT-1', window.__CELENG_SPLIT__ === window.__CELENG_PLAIN__);
`;

const map = {
  version: 3,
  file: 'app.js',
  sources: ['app.source.js'],
  sourcesContent: [`const CELENG_SOURCEMAP_CANARY = ${JSON.stringify(canary)};\n`],
  names: [],
  mappings: ''
};

fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'app.js'), js);
fs.writeFileSync(path.join(out, 'app.js.map'), JSON.stringify(map, null, 2));
fs.copyFileSync('probe.png', 'dist/probe.png');
console.log('build complete: dist/index.html dist/app.js dist/app.js.map');
