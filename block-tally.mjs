import {createServer} from 'node:net';import {readFileSync,writeFileSync,renameSync} from 'node:fs';
const [name,port='0',path]=process.argv.slice(2);let s={name,boot:1,actions:[]};
try{s=JSON.parse(readFileSync(path));if(s.name!==name)throw Error('not this probe');s.boot++;}catch(e){if(e.code!=='ENOENT')throw e;}
const save=()=>{writeFileSync(path+'.tmp',JSON.stringify(s));renameSync(path+'.tmp',path);};
function apply(x){if(x.op==='read')return s;if(x.boot!==s.boot||!Number.isInteger(x.at)||typeof x.fixture!=='string'||typeof x.unit!=='string')return {error:'identity/clock'};
 if(x.op==='measure'&&!['upper','lower'].includes(x.wire))return {error:'no actual wire'};
 if(x.op==='measure'&&(!Number.isFinite(x.mV)||!Number.isFinite(x.ohm)))return {error:'raw observation'};
 if(x.op==='switch'&&!['left-probe','right-probe'].includes(x.jumper))return {error:'contact'};
 if(x.op==='receipt'&&!(typeof x.blockDigest==='string'&&x.confirmedPhysical===true))return {error:'receipt'};
 if(!['measure','switch','receipt'].includes(x.op))return {error:'register'};
 s.actions.push({...x,name});save();return s;
}
const server=createServer(c=>{c.setEncoding('utf8');let b='';c.on('data',v=>{b+=v;if(!b.includes('\n'))return;try{c.end(JSON.stringify(apply(JSON.parse(b.split('\n',1)[0])))+'\n');}catch{c.end('{"error":"frame"}\n');}});});save();server.listen(+port,'127.0.0.1',()=>console.log(server.address().port));
