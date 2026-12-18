// Cloudflare Pages Function. Precisa de uma base de dados D1 ligada com o nome MURAL.
// Opcional: variável secreta MURAL_CHAVE para limpar o mural.
// Para desenhar é preciso ter sessão iniciada (Twitch/Discord). Variáveis de texto no Cloudflare:
//   SUPABASE_URL  = o endereço do teu projeto Supabase
//   SUPABASE_ANON_KEY = a chave pública (publishable) do Supabase, a mesma do config.js
// Cada píxel guarda 3 letras hexadecimais (cor RGB de 12 bits). Mural de 96 x 96.
const N=96, LEN=N*N*3, MAXPX=1500, GAP=300; // GAP = milissegundos entre envios, por pessoa
const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{"content-type":"application/json","cache-control":"no-store"}});

async function prepara(db){
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS mural2 (id INTEGER PRIMARY KEY, d TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS espera2 (quem TEXT PRIMARY KEY, t INTEGER NOT NULL)"),
    db.prepare("INSERT OR IGNORE INTO mural2 (id, d) VALUES (1, ?1)").bind("f".repeat(LEN)),
  ]);
}

async function utilizador(request,env){
  const m=(request.headers.get("authorization")||"").match(/^Bearer (.+)$/i);
  if(!m) return null;
  try{
    const r=await fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/auth/v1/user",{headers:{apikey:env.SUPABASE_ANON_KEY,authorization:"Bearer "+m[1]}});
    if(!r.ok) return null;
    const u=await r.json();
    return u&&u.id?String(u.id):null;
  }catch{return null}
}

export async function onRequestGet({env}){
  if(!env.MURAL) return json({erro:"sem base de dados"},503);
  await prepara(env.MURAL);
  const r=await env.MURAL.prepare("SELECT d FROM mural2 WHERE id=1").first();
  return json({d:r.d});
}

export async function onRequestPost({request,env}){
  if(!env.MURAL) return json({erro:"sem base de dados"},503);
  let b; try{b=await request.json()}catch{return json({erro:"pedido inválido"},400)}
  await prepara(env.MURAL);
  if(b && b.limpar){
    if(!env.MURAL_CHAVE || b.limpar!==env.MURAL_CHAVE) return json({erro:"sem permissão"},403);
    await env.MURAL.prepare("UPDATE mural2 SET d=?1 WHERE id=1").bind("f".repeat(LEN)).run();
    return json({ok:true});
  }
  const p=b&&b.p;
  if(!Array.isArray(p)||!p.length||p.length>MAXPX) return json({erro:"pedido inválido"},400);
  for(const q of p){
    if(!Array.isArray(q)||!Number.isInteger(q[0])||!Number.isInteger(q[1])||q[0]<0||q[0]>=N*N||q[1]<0||q[1]>4095) return json({erro:"píxel inválido"},400);
  }
  if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY) return json({erro:"falta configurar o login no mural"},503);
  const uid=await utilizador(request,env);
  if(!uid) return json({erro:"sem sessão"},401);
  const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mural:"+uid));
  const quem=[...new Uint8Array(h)].slice(0,12).map(v=>v.toString(16).padStart(2,"0")).join("");
  const agora=Date.now();
  // só avança se já passou o tempo de espera (atómico)
  const w=await env.MURAL.prepare("INSERT INTO espera2 (quem,t) VALUES (?1,?2) ON CONFLICT(quem) DO UPDATE SET t=?2 WHERE t<=?3").bind(quem,agora,agora-GAP).run();
  if(!w.meta.changes) return json({erro:"espera"},429);
  const r=await env.MURAL.prepare("SELECT d FROM mural2 WHERE id=1").first();
  const a=r.d.split("");
  for(const [i,c] of p){ const s=c.toString(16).padStart(3,"0"); a[i*3]=s[0]; a[i*3+1]=s[1]; a[i*3+2]=s[2]; }
  await env.MURAL.prepare("UPDATE mural2 SET d=?1 WHERE id=1").bind(a.join("")).run();
  return json({ok:true});
}
