/* GET /api/reels -> os ultimos reels do @dpr.construtora para a secao "Na midia".
   Resposta: { ok, reels: [{ id, video, capa, link, legenda, data }] } (no maximo 7).
   Cache de 1 hora na Vercel (os links de video do Instagram vencem; 1 h e seguro).
   Sem token, ou com erro na Meta, responde ok:false e a pagina continua com os videos de sempre.
   Nunca devolve o token nem a mensagem de erro da Meta. */
const { pegaToken } = require('./_ig');

const MAX = 7;
const CAMPOS = 'id,media_type,media_product_type,media_url,thumbnail_url,permalink,caption,timestamp';

// primeira linha da legenda, sem hashtags e sem emoji, com no maximo 70 letras
function legendaCurta(texto) {
  let t = String(texto || '').split(/\r?\n/).map((l) => l.trim()).find((l) => l.replace(/[#@]\S+/g, '').trim()) || '';
  t = t.replace(/#\S+/g, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s{2,}/g, ' ').trim();
  if (t.length > 70) t = t.slice(0, 68).replace(/\s+\S*$/, '') + '...';
  return t;
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const falha = (status, motivo) => {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.statusCode = status;
    res.end(JSON.stringify({ ok: false, motivo, reels: [] }));
  };
  try {
    const t = await pegaToken();
    if (!t) return falha(503, 'sem_token');
    const url = 'https://graph.instagram.com/me/media?fields=' + CAMPOS + '&limit=30&access_token=' + encodeURIComponent(t.token);
    const resp = await fetch(url);
    const j = await resp.json().catch(() => ({}));
    if (!resp.ok || j.error) return falha(502, 'instagram');
    const reels = (j.data || [])
      .filter((m) => m.media_type === 'VIDEO' && m.media_url && (!m.media_product_type || m.media_product_type === 'REELS'))
      .slice(0, MAX)
      .map((m) => ({ id: m.id, video: m.media_url, capa: m.thumbnail_url || '', link: m.permalink || '', legenda: legendaCurta(m.caption), data: m.timestamp || '' }));
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, reels }));
  } catch (e) {
    return falha(502, 'erro');
  }
};

module.exports.legendaCurta = legendaCurta;
