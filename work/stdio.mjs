// The Windows Node runtime cannot allocate child stdio pipes here.
// Provide ordinary handles to the same commands when pipe creation fails.
import cp from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
import {PassThrough} from 'node:stream';
import {randomUUID} from 'node:crypto';
import {openSync, closeSync, readFileSync, unlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const nativeSpawn=cp.spawn, nativeExec=cp.execFile;
function fileChild(exe,args,opts){
  const network=!!opts.env?.SITES_GIT_AUTHORIZATION;
  const list=[0,1].map(i=>{
    if(network&&i===1) return null;
    const file=fileURLToPath(new URL('task-'+randomUUID()+'.tmp',import.meta.url));
    return {file,fd:openSync(file,'wx')};
  });
  const child=nativeSpawn(exe,args,{...opts,windowsHide:true,stdio:['ignore',...list.map(item=>item?.fd??'ignore')]});
  const streams=[child.stdout=new PassThrough(),child.stderr=new PassThrough()];
  child.once('close',()=>{
    list.forEach((item,i)=>{
      if(item){closeSync(item.fd);streams[i].write(readFileSync(item.file));unlinkSync(item.file)}
      streams[i].end();
    });
  });
  return child;
}
cp.spawn=function(exe,args,opts){
 try{return nativeSpawn(exe,args,opts)}catch(e){
   if(e.code!=='EPERM'||exe!=='git')throw e;
   return fileChild(exe,args,opts);
 }
};
cp.execFile=function(exe,args,opts,cb){
 try{return nativeExec(exe,args,opts,cb)}catch(e){
  if(e.code!=='EPERM'||![process.execPath,'tar.exe'].includes(exe))throw e;
  const child=fileChild(exe,args,opts);
  let stdout='',stderr='',error;
  child.stdout.on('data',b=>stdout+=b);child.stderr.on('data',b=>stderr+=b);
  child.on('error',e=>{error=e});
  child.once('close',(code,signal)=>cb(error||(code===0?null:{code,signal}),stdout,stderr));
  return child;
 }
};
syncBuiltinESMExports();
