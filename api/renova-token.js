/* GET /api/renova-token -> renova o token do Instagram (vence em 60 dias; a renovacao estende).
   Chamada pela tarefa mensal da Vercel (vercel.json "crons"). Se CRON_SECRET estiver definida,
   so aceita a chamada da propria Vercel (cabecalho Authorization: Bearer <CRON_SECRET>).
   O token novo vai para o Upstash Redis; sem o banco, a renovacao ainda estende o token atual
   quando a Meta devolve o mesmo texto. Nunca devolve o token. */
const { pegaToken, guardaToken, temRedis } = require('./_ig');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const responde = (status, corpo) => { res.statusCode = status; res.end(JSON.stringify(corpo)); };
  const segredo = process.env.CRON_SECRET;
  if (segredo && req.headers.authorization !== 'Bearer ' + segredo) return responde(401, { ok: false, motivo: 'nao_autorizado' });
  try {
    const t = await pegaToken();
    if (!t) return responde(503, { ok: false, motivo: 'sem_token' });
    const resp = await fetch('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(t.token));
    const j = await resp.json().catch(() => ({}));
    if (!resp.ok || !j.access_token) return responde(502, { ok: false, motivo: 'instagram' });
    const mudou = j.access_token !== t.token;
    const guardou = await guardaToken(j.access_token).catch(() => false);
    const dias = Math.round((j.expires_in || 0) / 86400);
    return responde(200, { ok: true, validoPorDias: dias, tokenMudou: mudou, guardadoNoBanco: guardou, bancoLigado: temRedis(),
      aviso: mudou && !guardou ? 'A Meta devolveu um token novo e nao ha banco ligado: coloque o Upstash no projeto' : '' });
  } catch (e) {
    return responde(502, { ok: false, motivo: 'erro' });
  }
};
