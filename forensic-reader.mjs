import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import {crc32} from 'node:zlib';
const [path,unit]=process.argv.slice(2);const r=readFileSync(path);assert.equal(r.length,92);assert.equal(r.subarray(0,4).toString(),'CRAW');assert.equal(r.readUInt16LE(4),Number(unit));assert.equal(r[6],7);assert.equal(r[7],1);
const out=[];for(let i=8;i<r.length;i+=12){const c=r.subarray(i,i+12);out.push({boot:c[0],flags:c[1],seq:c.readUInt16LE(2),tick:c.readUInt16LE(4),raw:c.readInt16LE(6),ref:c.readInt16LE(8),mount:c.readUInt16LE(10),record_crc:crc32(c)});}
for(let i=1;i<out.length;i++){assert.equal(out[i].boot,out[0].boot);assert.equal(out[i].seq,(out[i-1].seq+1)&65535);assert.equal(out[i].tick,(out[i-1].tick+8)&65535);}
console.log(JSON.stringify({unit:Number(unit),samples:out}));
