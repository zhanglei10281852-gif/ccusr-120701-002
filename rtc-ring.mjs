import {createServer} from 'node:net';import {readFileSync,writeFileSync,renameSync} from 'node:fs';import {crc32} from 'node:zlib';
const [board,port='0',disk]=process.argv.slice(2);let s={board,boot:1,rtc:0,writer:0,lost:0,ring:Array(16).fill(null),events:[]};
try{s=JSON.parse(readFileSync(disk));if(s.board!==board)throw Error('identity');s.boot++;s.rtc=0;s.writer=0;s.ring=Array(16).fill(null);}catch(e){if(e.code!=='ENOENT')throw e;}
function save(){writeFileSync(disk+'.tmp',JSON.stringify(s));renameSync(disk+'.tmp',disk);}
function act(x){if(x.op==='read'){
 const frame=Buffer.alloc(16*16);for(let i=0;i<16;i++){const v=s.ring[i];if(!v)continue;const at=i*16;frame[at]=s.boot;frame[at+1]=v.flags;frame.writeUInt16LE(v.seq,at+2);frame.writeUInt16LE(v.tick,at+4);frame.writeInt16LE(v.raw,at+6);frame.writeInt16LE(v.reference,at+8);frame.writeUInt16LE(v.mount,at+10);frame.writeUInt32LE(crc32(frame.subarray(at,at+12)),at+12);}return {...s,ring:undefined,frame:frame.toString('hex')};}
 if(x.boot!==s.boot)return {error:'boot'};
 if(x.op==='capture'&&Number.isInteger(x.tick)&&x.tick>=s.rtc&&Array.isArray(x.samples)&&x.samples.length<=32){
   for(let i=0;i<x.samples.length;i++){
    const q=x.samples[i];if(!Number.isInteger(q.raw)||q.raw<0||q.raw>4095||!Number.isInteger(q.reference)||q.reference<0||q.reference>4095||!Number.isInteger(q.mount)||!Number.isInteger(q.flags))return {error:'raw'};
    const dst=s.writer%16;if(s.ring[dst])s.lost++;s.ring[dst]={seq:s.writer&65535,tick:(x.tick+i*8)&65535,...q};s.writer++;
    if(s.writer%8===0)s.events.push({boot:s.boot,kind:s.writer%16===0?'full':'half',writer:s.writer,at:x.tick+i*8});
   }s.rtc=x.tick+8*Math.max(0,x.samples.length-1);
 }else return {error:'unsupported'};save();return {writer:s.writer,boot:s.boot,lost:s.lost,rtc:s.rtc};}
const srv=createServer(c=>{c.setEncoding('utf8');let b='';c.on('data',x=>{b+=x;if(!b.includes('\n'))return;try{c.end(JSON.stringify(act(JSON.parse(b.split('\n',1)[0])))+'\n');}catch{c.end('{"error":"frame"}\n');}});});save();srv.listen(+port,'127.0.0.1',()=>console.log(srv.address().port));
