import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import worker from './worker.mjs';
const root=new URL('./public/',import.meta.url);
const env={ASSETS:{fetch:async req=>{
 const p=new URL(req.url).pathname;
 try { const b=await fs.readFile(new URL('.'+p,root)); return new Response(req.method==='HEAD'?null:b,{headers:{'Content-Length':String(b.length)}}); } catch {return new Response('Not found',{status:404});}
}}};
const call=(p,init={},host='www.afterhoursautomation.in')=>worker.fetch(new Request('https://'+host+p,init),env);
let count=0;
for(const p of ['/','/dashboard','/blog','/blog/voice-ai-receptionist','/robots.txt','/sitemap.xml','/llms.txt','/styles.css','/logo.jpeg','/script.js','/api-config.js']){const r=await call(p); assert.equal(r.status,200,p); assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff'); count++}
for(const [p,to] of [['/index.html','/'],['/index','/'],['/dashboard.html','/dashboard'],['/blog/','/blog'],['/blog/voice-ai-receptionist/','/blog/voice-ai-receptionist']]) {const r=await call(p+'?q=1'); assert.equal(r.status,308); assert.equal(r.headers.get('location'),to+'?q=1'); count++}
const apex=await call('/blog?x=1',{},'afterhoursautomation.in'); assert.equal(apex.status,308); assert.equal(apex.headers.get('location'),'https://www.afterhoursautomation.in/blog?x=1'); count++;
for(const name of ['hvac-male','insurance-female','dental-female']){const r=await call('/audio/'+name+'.mp3',{headers:{Range:'bytes=0-127'}}); assert.equal(r.status,206); assert.equal((await r.arrayBuffer()).byteLength,128); count++}
assert.equal((await call('/does-not-exist')).status,404); count++;
assert.equal((await call('/',{method:'POST'})).status,405); count++;
assert.equal((await call('/dashboard')).headers.get('X-Robots-Tag'),'noindex, nofollow'); count++;
assert.equal((await call('/')).headers.get('X-Robots-Tag'),null); count++;
assert.equal((await call('/',{},'candidate.workers.dev')).headers.get('X-Robots-Tag'),'noindex, nofollow'); count++;
assert.match(await (await call('/robots.txt',{},'candidate.workers.dev')).text(),/Disallow: \//); count++;
console.log(count+' routing/header/static-response assertions passed using local asset mock');
