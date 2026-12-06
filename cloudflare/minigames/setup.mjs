// Run from this directory under an authenticated Cloudflare account.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';

const wrangler = 'node_modules/wrangler/bin/wrangler.js';
function run(...args) {
  return execFileSync(process.execPath,[wrangler,...args],{
    encoding:'utf8',stdio:['inherit','pipe','inherit'],env:{...process.env,NO_COLOR:'1'},
  });
}
const config = JSON.parse(readFileSync('wrangler.jsonc','utf8'));
const binding = config.d1_databases[0];
const find = () => JSON.parse(run('d1','list','--json')).find(row => row.name === binding.database_name);
let database = find();
if (!database) {
  run('d1','create',binding.database_name,'--location','apac','--update-config=false');
  database = find();
}
if (!database?.uuid) throw Error('Không xác định được D1 riêng cho Tiêu Dao Các.');
binding.database_id = database.uuid;
const file = 'wrangler.production.json';
writeFileSync(file, JSON.stringify(config,null,2));
run('d1','migrations','apply','DB','--remote','--config',file);
const output = run('deploy','--config',file);
console.log(output);
const url = output.match(/https:\/\/hub-tieu-dao-cac\.[a-z0-9-]+\.workers\.dev\b/i)?.[0];
if (!url) throw Error('Xem URL triển khai ở trên và làm bước kết nối trong SETUP-MINIGAMES.md.');
for (let i=0; i<12; i++) {
  const health = await fetch(url+'/health',{signal:AbortSignal.timeout(5000)}).then(r=>r.ok && r.json()).catch(()=>null);
  if (health?.ok === true) {
    writeFileSync('../../assets/minigames/endpoint.js',`export const apiOrigin = '${url}';\n`);
    console.log('Đã nối frontend với '+url+'. Có thể xuất bản nhánh website.');
    break;
  }
  if (i === 11) throw Error('Worker chưa qua /health. Kiểm tra binding DB và migration rồi chạy lại.');
  await delay(5000);
}
