// Single ES module so the same file can be deployed with Wrangler or the dashboard editor.
const relations = new Set(['Khách qua đường','Sơ giao','Bằng hữu','Đồng đạo','Cố nhân','Hảo hữu','Tri kỷ','Thủ túc','Tâm thượng nhân','Phu thê / Bạn đời']);
const day = "date('now', '+7 hours')";
const reward = "CASE WHEN strftime('%w','now','+7 hours') IN ('0','6') THEN 50000000 ELSE 20000000 END";
const fields = `name, relation, balance, last_claim_day AS lastClaimDay, ${day} AS today, ${reward} AS reward`;
const routes = ['/profiles/create','/profiles/enter','/claims'];
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = {'Content-Type':'application/json', 'Cache-Control':'no-store', Vary:'Origin'};
    const reply = (status, data) => Response.json(data, {status, headers});
    if (origin && origin !== 'https://huybao2206.github.io' && origin !== env.DEV_ORIGIN) return reply(403,{error:'origin'});
    if (origin) headers['Access-Control-Allow-Origin'] = origin;
    const path = new URL(request.url).pathname;
    try {
      if (request.method === 'GET' && path === '/health') {
        await env.DB.prepare('SELECT name FROM profiles LIMIT 1').first();
        return reply(200,{ok:true});
      }
      if (!routes.includes(path)) return reply(404,{error:'unknown_route'});
      if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{...headers,
        'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
      if (request.method !== 'POST') return reply(405,{error:'method'});
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415,{error:'format'});
      let body;
      try { body = await request.json(); } catch { return reply(400,{error:'format'}); }
      const raw = body?.name;
      if (typeof raw !== 'string' || !/^[a-zA-Z0-9]{1,64}$/.test(raw.trim())) return reply(400,{error:'name'});
      const name = raw.trim().toLowerCase();
      const creating = path === '/profiles/create';
      if (Object.keys(body).some(key => key !== 'name' && !(creating && key === 'relation'))) return reply(400,{error:'format'});
      if (creating) {
        if (!relations.has(body.relation)) return reply(400,{error:'relation'});
        const profile = await env.DB.prepare(`INSERT INTO profiles(name,relation) VALUES(?,?) ON CONFLICT(name) DO NOTHING RETURNING ${fields}`).bind(name,body.relation).first();
        return profile ? reply(201,profile) : reply(409,{error:'duplicate'});
      }
      if (path === '/claims') {
        const profile = await env.DB.prepare(`UPDATE profiles SET balance=balance+${reward}, last_claim_day=${day}
          WHERE name=? AND (last_claim_day IS NULL OR last_claim_day < ${day}) RETURNING ${fields}`).bind(name).first();
        if (profile) return reply(200,profile);
      }
      const profile = await env.DB.prepare(`SELECT ${fields} FROM profiles WHERE name=?`).bind(name).first();
      if (!profile) return reply(404,{error:'missing'});
      return path === '/claims' ? reply(409,{error:'claimed'}) : reply(200,profile);
    } catch { return reply(503,{error:'unavailable'}); }
  },
};
