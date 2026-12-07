import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { connect } from 'node:net';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
async function start(t, script, args){
 const c=spawn(process.execPath,[script,...args],{stdio:['ignore','pipe','inherit']});
 t.after(()=>c.kill());const [v]=await once(c.stdout,'data');return {c,port:Number(v.toString().trim())};
}
async function rpc(port,x){const s=connect(port,'127.0.0.1',()=>s.end(JSON.stringify(x)+'\n'));let a=[];for await(const p of s)a.push(p);return JSON.parse(Buffer.concat(a));}
const post=(port,x)=>fetch('http://127.0.0.1:'+port+'/ledger',{method:'POST',body:JSON.stringify(x)});

test('页编程与真实部分写断电',async t=>{const d=await mkdtemp(join(tmpdir(),'flash-'));const path=join(d,'chip');const a=await start(t,'flash-chip.mjs',['0',path]);
 assert.ok((await rpc(a.port,{op:'program',boot:1,address:14,hex:'00000000'})).error);
 await rpc(a.port,{op:'program',boot:1,address:16,hex:'000011223344',cut_after:3});
 assert.equal((await rpc(a.port,{op:'read',address:16,length:6})).hex,'000011ffffff');a.c.kill();await once(a.c,'exit');
 const b=await start(t,'flash-chip.mjs',['0',path]);assert.equal((await rpc(b.port,{op:'status'})).boot,2);
 assert.equal((await rpc(b.port,{op:'read',address:16,length:6})).hex,'000011ffffff');
 assert.ok((await rpc(b.port,{op:'program',boot:2,address:16,hex:'ff'})).error);});
test('未领取校准档不能归还',async t=>{const d=await mkdtemp(join(tmpdir(),'desk-'));const {port}=await start(t,'pickup.mjs',['front','0',join(d,'ledger')]);const row={label:'legacy-E9',lot:'R11',image:'verifiable'};
 assert.equal((await post(port,{...row,kind:'returned'})).status,409);assert.equal((await post(port,{...row,kind:'camera'})).status,200);
 assert.equal((await post(port,{...row,kind:'taken'})).status,200);});
