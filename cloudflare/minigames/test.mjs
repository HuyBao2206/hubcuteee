import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getPlatformProxy } from 'wrangler';
import worker from './worker.js';
import { relations } from '../../assets/minigames/config.js';

test('D1: đăng ký, tái nhập, quyền ghi và điểm danh đồng thời',async t=>{
  const platform = await getPlatformProxy({configPath:'wrangler.jsonc',persist:{path:mkdtempSync(join(tmpdir(),'tdc-d1-'))}});
  t.after(()=>platform.dispose());
  const {DB} = platform.env;
  await DB.prepare(readFileSync('migrations/0001_profiles.sql','utf8')).run();
  const call = (path,body,db=DB) => worker.fetch(new Request('https://test'+path,{
    method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  }),{DB:db});
  for (const [i,[relation]] of relations.entries()) assert.equal((await call('/profiles/create',{name:'sample'+i,relation})).status,201);
  const payload={name:' Jade ',relation:'Tri kỷ'};
  const creates=await Promise.all(Array.from({length:4},()=>call('/profiles/create',payload)));
  assert.deepEqual(creates.map(r=>r.status).sort(),[201,409,409,409]);
  const alias={name:'JADE'};
  assert.equal((await (await call('/profiles/enter',alias)).json()).balance,0);
  assert.equal((await call('/profiles/enter',{name:'missing'})).status,404);
  assert.equal((await call('/profiles/create',{name:'bad!',relation:'Tri kỷ'})).status,400);
  assert.equal((await call('/profiles/create',{name:'new',relation:'bad'})).status,400);
  assert.equal((await call('/claims',{...alias,balance:123})).status,400);
  // Substitute a fixed SQL clock, retaining the actual D1 statements and constraints.
  const clock = stamp => ({prepare:sql=>DB.prepare(sql.replaceAll("'now'","'"+stamp+"'"))});
  let balance=0;
  for (const [stamp,day,amount] of [
    ['2026-12-04 16:59:59','2026-12-04',20000000],['2026-12-04 17:00:00','2026-12-05',50000000],
    ['2026-12-05 17:00:00','2026-12-06',50000000],['2026-12-06 17:00:00','2026-12-07',20000000],
  ]) {
    const results=await Promise.all(Array.from({length:8},()=>call('/claims',alias,clock(stamp))));
    assert.equal(results.filter(r=>r.status===409).length,7);
    const row=await results.find(r=>r.status===200).json();
    balance+=amount;assert.equal(row.balance,balance);assert.equal(row.lastClaimDay,day);
    assert.equal((await (await call('/profiles/enter',alias,clock(stamp))).json()).balance,balance);
  }
  assert.equal((await worker.fetch(new Request('https://test/health'),{})).status,503);
});
