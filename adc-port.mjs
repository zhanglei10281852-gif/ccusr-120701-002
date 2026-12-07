import { createSocket } from 'node:dgram';
import { crc32 } from 'node:zlib';
const [node,port='0']=process.argv.slice(2);
if(!['ambient','reference'].includes(node))throw new Error('需要板上采样口');
let boot=node==='ambient'?7:3,sequence=65532;
const socket=createSocket('udp4');
socket.on('message',(x,peer)=>{
  if(x.length!==12||x.readUInt16LE(0)!==0x7359)return;
  if(x[2]===2){boot++;sequence=0;}
  if(![1,2].includes(x[2]))return;
  const p=Buffer.alloc(24);p.writeUInt16LE(0x5973);p[2]=node==='ambient'?1:2;p[3]=boot;
  p.writeUInt16LE(sequence++&65535,4);p.writeUInt32LE(x.readUInt32LE(4),6);
  p.writeInt16LE(x.readInt16LE(8),10);p.writeInt16LE(x.readInt16LE(10),12);
  p.writeUInt16LE(2048,14);p.writeUInt16LE(node==='ambient'?13:19,16);p.writeUInt16LE(x.readUInt16LE(10),18);
  p.writeUInt32LE(crc32(p.subarray(0,20)),20);socket.send(p,peer.port,peer.address);
});socket.bind(+port,'127.0.0.1',()=>console.log(socket.address().port));
