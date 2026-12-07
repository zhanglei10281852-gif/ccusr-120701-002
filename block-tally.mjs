import {createHash} from 'node:crypto';import {crc32} from 'node:zlib';import {createServer} from 'node:net';import {readFileSync,writeFileSync,renameSync} from 'node:fs';
const [name,port='0',path,archive]=process.argv.slice(2);let s={name,boot:1,actions:[],attached:null};
try{s=JSON.parse(readFileSync(path));if(s.name!==name)throw Error('not this probe');s.boot++;s.attached=null;}catch(e){if(e.code!=='ENOENT')throw e;}
const save=()=>{writeFileSync(path+'.tmp',JSON.stringify(s));renameSync(path+'.tmp',path);};
function apply(x){if(x.op==='read')return s;if(x.boot!==s.boot||!Number.isInteger(x.at)||typeof x.fixture!=='string'||typeof x.unit!=='string')return {error:'identity/clock'};
 if(x.op==='measure'&&(x.wire!==name||s.attached?.fixture!==x.fixture||s.attached?.unit!==x.unit))return {error:'no actual wire'};
 if(x.op==='measure'&&(!Number.isFinite(x.mV)||!Number.isFinite(x.ohm)))return {error:'raw observation'};
 if(x.op==='switch'){
   if(x.jumper!==(name==='upper'?'left-probe':'right-probe')||x.actualSwitch!=='bridge-locked')return {error:'contact'};
   s.attached={fixture:x.fixture,unit:x.unit,at:x.at};
 }
 if(x.op==='receipt'){
   if(!archive||s.attached?.unit!==x.unit||s.attached?.fixture!==x.fixture||!Number.isInteger(x.block)||x.block<0||x.block>=8)return {error:'not actual local storage'};
   const nv=JSON.parse(readFileSync(archive));const item=nv.blocks[x.block];
   if(!item||item.actual_n!==32)return {error:'torn physical block'};
   const b=Buffer.from(item.hex,'hex');const sh=createHash('sha256').update(b).digest('hex');
   if(b.subarray(0,4).toString()!=='TSUM'||b.readUInt32LE(28)!==crc32(b.subarray(0,28))||b.readUInt16LE(4)!==x.unitCode||sh!==x.blockDigest)return {error:'local bytes differ'};
 }
 if(x.op==='receipt'&&!(typeof x.blockDigest==='string'&&x.confirmedPhysical===true))return {error:'receipt'};
 if(!['measure','switch','receipt'].includes(x.op))return {error:'register'};
 s.actions.push({...x,name});save();return s;
}
const server=createServer(c=>{c.setEncoding('utf8');let b='';c.on('data',v=>{b+=v;if(!b.includes('\n'))return;try{c.end(JSON.stringify(apply(JSON.parse(b.split('\n',1)[0])))+'\n');}catch{c.end('{"error":"frame"}\n');}});});save();server.listen(+port,'127.0.0.1',()=>console.log(server.address().port));
