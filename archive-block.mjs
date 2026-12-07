import {createServer} from 'node:net';import {readFileSync,writeFileSync,renameSync} from 'node:fs';import {crc32} from 'node:zlib';
const [port='0',file]=process.argv.slice(2);let s={boot:1,capacity:8,blocks:Array(8).fill(null),busy:0,tick:0,readback:[]};
try{s=JSON.parse(readFileSync(file));s.boot++;s.busy=0;s.tick=0;}catch(e){if(e.code!=='ENOENT')throw e;}
const save=()=>{writeFileSync(file+'.tmp',JSON.stringify(s));renameSync(file+'.tmp',file);};
function act(x){if(x.op==='status')return s;if(x.op==='read'&&Number.isInteger(x.block)&&x.block>=0&&x.block<s.capacity){const b=s.blocks[x.block];if(!b)return {empty:true};s.readback.push({boot:s.boot,block:x.block,crc:b.crc});save();return b;}
 if(x.boot!==s.boot)return {error:'boot'};
 if(x.op==='tick'&&Number.isInteger(x.to)&&x.to>=s.tick){s.tick=x.to;save();return {tick:s.tick};}
 if(x.op!=='write'||s.tick<s.busy||!Number.isInteger(x.block)||x.block<0||x.block>=s.capacity||typeof x.hex!=='string'||!/^([0-9a-f]{2}){32}$/i.test(x.hex))return {error:'block/busy'};
 const source=Buffer.from(x.hex,'hex');const bytes=Buffer.from(s.blocks[x.block]?.hex??'ff'.repeat(32),'hex');const n=x.cut_after??32;if(!Number.isInteger(n)||n<0||n>32)return {error:'cut'};source.copy(bytes,0,0,n);s.blocks[x.block]={hex:bytes.toString('hex'),actual_n:n,crc:crc32(bytes)};s.busy=s.tick+11;save();return {busy:s.busy,actual_n:n,crc:s.blocks[x.block].crc,boot:s.boot};}
const srv=createServer(c=>{c.setEncoding('utf8');let b='';c.on('data',x=>{b+=x;if(!b.includes('\n'))return;try{c.end(JSON.stringify(act(JSON.parse(b.split('\n',1)[0])))+'\n');}catch{c.end('{"error":"frame"}\n');}});});save();srv.listen(+port,'127.0.0.1',()=>console.log(srv.address().port));
