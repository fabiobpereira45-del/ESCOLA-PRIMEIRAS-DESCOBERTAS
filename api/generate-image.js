// Função serverless (Vercel): gera uma ilustração infantil a partir de uma descrição.
// Requer a variável de ambiente GEMINI_API_KEY configurada no projeto da Vercel.
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY não configurada no servidor.' });

  const description = String((req.body && req.body.description) || '').trim().slice(0, 600);
  if (!description) return res.status(400).json({ error: 'Descrição da imagem vazia.' });

  const prompt =
    `Ilustração educativa para uma prova do Ensino Fundamental I: ${description}. ` +
    'Estilo: desenho simples e limpo, traço firme, cores chapadas suaves, fundo branco, ' +
    'figuras bem separadas e fáceis de identificar por crianças. Sem texto, sem letras, sem números, sem marca d\'água.';

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data?.error?.message || 'Falha ao gerar a imagem.' });
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const img = parts.find((p) => p.inlineData || p.inline_data);
    const inline = img && (img.inlineData || img.inline_data);
    if (!inline) return res.status(502).json({ error: 'A IA não retornou imagem. Tente reformular a descrição.' });
    return res.status(200).json({ image: `data:${inline.mimeType || inline.mime_type || 'image/png'};base64,${inline.data}` });
  } catch (e) {
    return res.status(500).json({ error: 'Erro ao contatar o serviço de imagens.' });
  }
}
