import {execFile} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
let result={ok:false,browser:'testing'};
createServer((req,res)=>{
  const health=req.method==='GET' && (req.url==='/' || req.url==='/healthz');
  res.writeHead(health ? (result.ok ? 200 : 503) : 404,{'content-type':'application/json','cache-control':'no-store'});
  res.end(JSON.stringify(health ? result : {ok:false}));
}).listen(Number(process.env.PORT||10000),'0.0.0.0');
const start=Date.now();
let dir;
try {
  dir=await mkdtemp(join(tmpdir(),'probe-'));
  const {stdout}=await promisify(execFile)('/usr/bin/chromium',['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--user-data-dir='+dir,'--dump-dom','file:///app/fixture.html'],{timeout:18000,maxBuffer:128000});
  if(!stdout.includes('>render:chromium:ok</output>')) throw new Error('Unexpected output');
  result={ok:true,browser:'chromium',fixture:'local-js-executed',durationMs:Date.now()-start};
} catch(e) { result={ok:false,browser:'failed'}; console.error('Browser probe failed:',e.code||e.name); }
finally { if(dir) await rm(dir,{recursive:true,force:true}); }
