import {readFileSync} from 'node:fs';import {crc32} from 'node:zlib';import assert from 'node:assert/strict';
const [file,unit]=process.argv.slice(2);const b=readFileSync(file);assert.equal(b.length,32);assert.equal(b.subarray(0,4).toString(),'TSUM');assert.equal(b.readUInt32LE(28),crc32(b.subarray(0,28)));assert.equal(b.readUInt16LE(4),Number(unit));
const evidence={unit:b.readUInt16LE(4),epoch:b.readUInt16LE(6),seq:[b.readUInt16LE(8),b.readUInt16LE(10)],window:[b.readUInt32LE(12),b.readUInt32LE(16)],adc:[b.readUInt16LE(20),b.readUInt16LE(22)],temperature_c:[(b.readInt8(24)+64)/2,(b.readInt8(25)+64)/2],missing:b.readUInt16LE(26)};
assert.ok(evidence.window[0]<evidence.window[1]&&evidence.temperature_c[0]<=evidence.temperature_c[1]);console.log(JSON.stringify(evidence));
