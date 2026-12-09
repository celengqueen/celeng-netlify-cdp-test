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
fs.copyFileSync('big.png', 'dist/big.png');
const lmprobe = `<!doctype html><html><head><meta charset="utf-8"><title>lm transform probe</title><script src="https://identity.netlify.com/v1/netlify-identity-widget.js"></script></head><body><h1>LMTRANSFORM-B</h1><div data-netlify-identity-menu></div><pre id="out">probing...</pre><script>
netlifyIdentity.init({APIUrl:"https://celengphase2.netlify.app/.netlify/identity"});
async function probe(){
 const out=document.getElementById('out'); const lines=[];
 const u=netlifyIdentity.currentUser();
 if(!u){out.textContent='NO_SESSION';return;}
 const jwt=await u.jwt(); const H={Authorization:'Bearer '+jwt};
 const cv=document.createElement('canvas'); cv.width=400; cv.height=400; const cx=cv.getContext('2d');
 const img=cx.createImageData(400,400); for(let i=0;i<img.data.length;i+=4){img.data[i]=Math.floor(Math.random()*256);img.data[i+1]=Math.floor(Math.random()*256);img.data[i+2]=Math.floor(Math.random()*256);img.data[i+3]=255;}
 cx.putImageData(img,0,0);
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
 const buf=await blob.arrayBuffer();
 const digest=await crypto.subtle.digest('SHA-256',buf);
 const oid=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
 lines.push('big_oid='+oid+' big_size='+buf.byteLength);
 const br=await fetch('/.netlify/large-media/objects/batch',{method:'POST',headers:{...H,'Content-Type':'application/vnd.git-lfs+json'},body:JSON.stringify({operation:'upload',transfers:['basic'],objects:[{oid,size:buf.byteLength}]})});
 const bj=await br.json(); lines.push('big_batch_upload status='+br.status);
 const act=bj.objects&&bj.objects[0]&&bj.objects[0].actions;
 if(act&&act.upload){ const pr=await fetch(act.upload.href,{method:'PUT',headers:{...(act.upload.header||{}),'Content-Type':'application/octet-stream'},body:buf}); lines.push('big_put status='+pr.status);
   if(act.verify){ const vr=await fetch(act.verify.href,{method:'POST',headers:{...(act.verify.header||{}),'Content-Type':'application/vnd.git-lfs+json'},body:JSON.stringify({oid,size:buf.byteLength})}); lines.push('big_verify status='+vr.status); } }
 await hit('big_direct','/big.png');
 await hit('big_nfresize','/big.png?nf_resize=fit&w=50');
 await hit('big_lm_jwt','/.netlify/large-media/big.png?w=50',H);
 async function hit(label,url,headers){
   try{ const r=await fetch(url,{headers:headers||{}}); const buf=await r.arrayBuffer();
     lines.push(label+' status='+r.status+' ctype='+(r.headers.get('content-type')||'')+' bytes='+buf.byteLength+' head='+[...new Uint8Array(buf.slice(0,12))].map(x=>x.toString(16).padStart(2,'0')).join(''));
   }catch(e){ lines.push(label+' error='+e); }
 }
 await hit('lm_transform_jwt','/.netlify/large-media/probe.png?w=10&h=10&fit=cover',H);
 await hit('lm_plain_jwt','/.netlify/large-media/probe.png',H);
 await hit('lm_nfresize_jwt','/.netlify/large-media/probe.png?nf_resize=fit&w=10',H);
 await hit('direct_probe','/probe.png');
 out.textContent=lines.join('\\n');
}
netlifyIdentity.on('init',()=>probe());
netlifyIdentity.on('login',()=>probe());
setTimeout(probe,3000);
</script></body></html>`;
fs.writeFileSync('dist/lmprobe.html', lmprobe);
console.log('build complete: dist/index.html dist/app.js dist/app.js.map');
