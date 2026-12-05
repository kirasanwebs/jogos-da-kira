// Cloudflare Pages Function: /api/live
// Variáveis no painel do Cloudflare: TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET
const CANAL = "its_kirasan";
let token = null, expira = 0, cache = null, cacheAte = 0;

async function novoToken(env) {
  const r = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    body: new URLSearchParams({ client_id: env.TWITCH_CLIENT_ID, client_secret: env.TWITCH_CLIENT_SECRET, grant_type: "client_credentials" })
  });
  if (!r.ok) throw new Error("token");
  const d = await r.json();
  token = d.access_token;
  expira = Date.now() + (d.expires_in - 60) * 1000;
}

export async function onRequestGet({ env }) {
  try {
    if (!cache || Date.now() > cacheAte) {
      if (!token || Date.now() > expira) await novoToken(env);
      const r = await fetch("https://api.twitch.tv/helix/streams?user_login=" + CANAL, {
        headers: { "Client-Id": env.TWITCH_CLIENT_ID, Authorization: "Bearer " + token }
      });
      if (r.status === 401) token = null;
      if (!r.ok) throw new Error("streams");
      const d = await r.json();
      cache = { live: d.data.length > 0 };
      cacheAte = Date.now() + 60000;
    }
    return Response.json(cache, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch (e) {
    return Response.json({ error: "indisponivel" }, { status: 503 });
  }
}
