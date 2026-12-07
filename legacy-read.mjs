import {readFileSync} from 'node:fs';import {crc32} from 'node:zlib';import assert from 'node:assert/strict';
const [file,rawUnit]=process.argv.slice(2);const source=readFileSync(file);assert.equal(source.length%24,0);let out=[];
for(let i=0;i<source.length;i+=24){const b=source.subarray(i,i+24);assert.equal(b.readUInt16LE(0),23130);assert.equal(b[4],2);assert.equal(crc32(b.subarray(0,20)),b.readUInt32LE(20));if(b.readUInt16LE(2)!==Number(rawUnit))continue;
const x={unit:b.readUInt16LE(2),boot:b[5],seq:[b.readUInt16LE(6),b.readUInt16LE(8)],time:[b.readUInt32LE(10),b.readUInt32LE(14)],temperature_c:[(b.readInt8(18)+64)/2,(b.readInt8(19)+64)/2]};assert.ok(x.time[0]<x.time[1]&&x.temperature_c[0]<=x.temperature_c[1]);out.push(x);}
assert.ok(out.length);console.log(JSON.stringify(out));
