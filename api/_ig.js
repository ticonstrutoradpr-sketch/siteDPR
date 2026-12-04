/* Token do Instagram da DPR (@dpr.construtora) para as funcoes da Vercel.
   Ordem: o token renovado guardado no Upstash Redis (se o banco estiver ligado ao projeto) e,
   se nao houver, a variavel de ambiente IG_TOKEN. O token NUNCA vai para a pagina.
   Variaveis: IG_TOKEN (obrigatoria no comeco); KV_REST_API_URL + KV_REST_API_TOKEN ou
   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (criadas pela integracao do Upstash na Vercel). */
const CHAVE = 'dpr:ig_token';

function redis() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function comando(r, partes) {
  const resp = await fetch(r.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + r.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(partes),
  });
  if (!resp.ok) throw new Error('redis ' + resp.status);
  return (await resp.json()).result;
}

async function pegaToken() {
  const r = redis();
  if (r) {
    try {
      const salvo = await comando(r, ['GET', CHAVE]);
      if (salvo) return { token: salvo, origem: 'redis' };
    } catch (e) { /* sem o banco, usa a variavel */ }
  }
  return process.env.IG_TOKEN ? { token: process.env.IG_TOKEN, origem: 'env' } : null;
}

async function guardaToken(token) {
  const r = redis();
  if (!r) return false;
  await comando(r, ['SET', CHAVE, token]);
  return true;
}

module.exports = { pegaToken, guardaToken, temRedis: () => !!redis() };
