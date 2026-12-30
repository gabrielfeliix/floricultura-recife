// Consulta ao vivo as avaliações da loja na API oficial do Google (Places API).
// Precisa da variável GOOGLE_PLACES_KEY na Vercel. Sem ela responde 204 e o site
// continua mostrando as avaliações que já estão no HTML.
// As regras do Google não deixam guardar esse conteúdo, por isso "no-store".
const LOJA = 'ChIJscyeS_sfqwcRD5LTYwcj1iE';
const CAMPOS = 'rating,userRatingCount,reviews.rating,reviews.originalText,reviews.relativePublishTimeDescription,reviews.authorAttribution,reviews.googleMapsUri';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const chave = process.env.GOOGLE_PLACES_KEY;
  if (req.method !== 'GET' || !chave) return res.status(204).end();
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${LOJA}?languageCode=pt-BR&regionCode=BR`, {
      headers: { 'X-Goog-Api-Key': chave, 'X-Goog-FieldMask': CAMPOS },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) {
      console.error('Places API respondeu', r.status);
      return res.status(204).end();
    }
    const d = await r.json();
    return res.status(200).json({
      nota: d.rating,
      total: d.userRatingCount,
      itens: (d.reviews || []).filter((a) => a.rating >= 4 && a.originalText?.text).map((a) => ({
        nome: a.authorAttribution?.displayName, perfil: a.authorAttribution?.uri, foto: a.authorAttribution?.photoUri,
        estrelas: a.rating, quando: a.relativePublishTimeDescription, texto: a.originalText.text, link: a.googleMapsUri,
      })),
    });
  } catch (e) {
    console.error('Places API falhou', e.name);
    return res.status(204).end();
  }
};
