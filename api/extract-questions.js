// Função serverless (Vercel): extrai questões de um PDF ou texto e devolve o JSON do banco de questões.
// Requer GEMINI_API_KEY no projeto da Vercel. Limite de corpo da Vercel: ~4,5 MB (PDF de até ~3 MB).
const MODEL = process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash';

export const config = { api: { bodyParser: { sizeLimit: '4.4mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY não configurada no servidor.' });

  const { text, pdfBase64, subject, turma } = req.body || {};
  if (!text && !pdfBase64) return res.status(400).json({ error: 'Envie um PDF ou cole o texto da prova.' });

  const instruction =
    `Extraia TODAS as questões da prova a seguir (disciplina: ${subject || 'não informada'}; turma: ${turma || 'não informada'}).\n` +
    'Responda SOMENTE com um array JSON, onde cada item tem: ' +
    '"content" (enunciado, sem numeração e sem referências a imagem), ' +
    '"type" ("objetiva" se houver alternativas, senão "dissertativa"), ' +
    '"difficulty" ("fácil", "média" ou "difícil"), ' +
    '"options" (array de alternativas sem a letra; [] se não houver), ' +
    '"correctAnswer" (texto da alternativa correta se o gabarito estiver no documento; senão ""), ' +
    '"bnccCode" (código BNCC se constar; senão ""), ' +
    '"imageDescription" (se a questão depende de figura, descreva-a objetivamente; senão ""). ' +
    'Não invente questões nem altere o conteúdo original.';

  const parts = [{ text: instruction }];
  if (pdfBase64) parts.push({ inlineData: { mimeType: 'application/pdf', data: pdfBase64 } });
  if (text) parts.push({ text: `TEXTO DA PROVA:\n${String(text).slice(0, 60000)}` });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data?.error?.message || 'Falha ao processar o documento.' });
    const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    const questions = JSON.parse(raw.replace(/```(?:json)?/gi, '').trim());
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(422).json({ error: 'Nenhuma questão encontrada no documento.' });
    }
    return res.status(200).json({ questions });
  } catch (e) {
    return res.status(500).json({ error: 'Não foi possível interpretar a resposta da IA. Tente novamente.' });
  }
}
