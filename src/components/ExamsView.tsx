import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  FileText, Plus, Database, Sparkles, Copy, CheckCircle2, 
  Trash2, Edit3, Search, Filter, ArrowLeft, ChevronRight,
  BookOpen, Brain, Download, Printer, Settings
} from 'lucide-react';
import { Question, Exam, User } from '../types';

interface ExamsViewProps {
  currentUser: User;
}

const TURMAS = ['G1', 'G2', 'G3', '1º Ano', '2º Ano', '3º Ano', '4º Ano', '5º Ano'];
const PERIODS = ['1º Bimestre', '2º Bimestre', '3º Bimestre', '4º Bimestre'];
const DIFFICULTY_LEVELS = ['fácil', 'média', 'difícil'];
const ACTIVITY_TYPES = [
  'Prova bimestral', 'Atividade avaliativa', 'Ficha de leitura', 
  'Lista de exercícios', 'Caça-palavras', 'Cruzadinha', 
  'Ditado preparatório', 'Atividade diagnóstica', 'Simulado'
];

export default function ExamsView({ currentUser }: ExamsViewProps) {
  const [activeTab, setActiveTab] = useState<'bank' | 'generate' | 'exams'>('bank');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Question Form State
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null);
  
  // AI Prompt State
  const [promptParams, setPromptParams] = useState({
    turma: '3º Ano',
    subject: 'Matemática',
    theme: '',
    type: 'Prova bimestral',
    quantity: 10,
    difficulty: 'média',
    gabarito: true,
    images: true
  });
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [importMode, setImportMode] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [promptPurpose, setPromptPurpose] = useState<'exam' | 'bank'>('exam');

  // Manual Exam Generation State
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [examTitle, setExamTitle] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const { data: qData } = await supabase.from('questions').select('*').order('created_at', { ascending: false });
    const { data: eData } = await supabase.from('exams').select('*').order('created_at', { ascending: false });
    
    if (qData) {
      setQuestions(qData.map((q: any) => ({
        ...q,
        correctAnswer: q.correct_answer,
        bnccCode: q.bncc_code,
        imageDescription: q.image_description,
        imageUrl: q.image_url
      })));
    }
    if (eData) {
      setExams(eData.map((e: any) => ({
        ...e,
        questionsIds: e.questions_ids,
        contentJson: e.content_json
      })));
    }
    setLoading(false);
  }

  const [imgLoading, setImgLoading] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);

  // Envia PDF/TXT para a função serverless, que extrai as questões e devolve o JSON de importação
  const handleExtractFile = async (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (isPdf && file.size > 3 * 1024 * 1024) {
      alert('PDF acima de 3 MB. Divida o arquivo em partes menores ou cole o texto da prova.');
      return;
    }
    setExtracting(true);
    try {
      let body: any = { subject: promptParams.subject, turma: promptParams.turma };
      if (isPdf) {
        const buf = new Uint8Array(await file.arrayBuffer());
        let bin = '';
        for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
        body.pdfBase64 = btoa(bin);
      } else {
        body.text = await file.text();
      }
      const resp = await fetch('/api/extract-questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      let payload: any = {};
      try { payload = await resp.json(); } catch { /* não-JSON */ }
      if (!resp.ok || !payload.questions) throw new Error(payload.error || 'Não foi possível extrair as questões.');
      setImportJson(JSON.stringify(payload.questions, null, 2));
    } catch (e: any) {
      alert(e.message);
    } finally {
      setExtracting(false);
    }
  };

  // Gera a imagem pela função serverless e reduz para ~480px JPEG (leve para guardar no banco)
  const requestImage = async (description: string): Promise<string> => {
    const resp = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description })
    });
    let payload: any = {};
    try { payload = await resp.json(); } catch { /* resposta não-JSON */ }
    if (!resp.ok || !payload.image) throw new Error(payload.error || 'Não foi possível gerar a imagem.');
    return await new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 480 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Imagem retornada é inválida.'));
      img.src = payload.image;
    });
  };

  const generateForEditing = async () => {
    const d = editingQuestion?.imageDescription?.trim();
    if (!d) { alert('Escreva a descrição da imagem primeiro.'); return; }
    setImgLoading('editing');
    try {
      const url = await requestImage(d);
      setEditingQuestion({ ...editingQuestion, imageUrl: url });
    } catch (e: any) { alert(e.message); } finally { setImgLoading(null); }
  };

  const generateForQuestion = async (q: Question) => {
    if (!q.imageDescription) return;
    setImgLoading(q.id);
    try {
      const url = await requestImage(q.imageDescription);
      const { error } = await supabase.from('questions').update({ image_url: url }).eq('id', q.id);
      if (error) throw new Error('Não foi possível salvar a imagem. Confirme se a coluna image_url existe na tabela questions (veja supabase_schema.sql).');
      fetchData();
    } catch (e: any) { alert(e.message); } finally { setImgLoading(null); }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta questão?')) return;
    await supabase.from('questions').delete().eq('id', id);
    fetchData();
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta prova?')) return;
    await supabase.from('exams').delete().eq('id', id);
    fetchData();
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion?.content || !editingQuestion?.subject || !editingQuestion?.turma) return;

    setSaving(true);
    try {
      const dataToSave = {
        ...editingQuestion,
        correct_answer: editingQuestion.correctAnswer,
        bncc_code: editingQuestion.bnccCode,
        image_description: editingQuestion.imageDescription
      };
      
      // Clean up camelCase keys before saving to DB
      delete (dataToSave as any).correctAnswer;
      delete (dataToSave as any).bnccCode;
      delete (dataToSave as any).imageDescription;
      delete (dataToSave as any).imageUrl;
      if (editingQuestion.imageUrl !== undefined) (dataToSave as any).image_url = editingQuestion.imageUrl || null;

      if (editingQuestion.id) {
        await supabase.from('questions').update(dataToSave).eq('id', editingQuestion.id);
      } else {
        await supabase.from('questions').insert([dataToSave]);
      }
      setIsQuestionModalOpen(false);
      setEditingQuestion(null);
      fetchData();
    } finally {
      setSaving(false);
    }
  };

  const handleImportJson = async () => {
    try {
      // Tolerante: remove cercas de código (```json) e extrai o primeiro array/objeto JSON
      const cleaned = importJson.replace(/```(?:json)?/gi, '').replace(/&#x20;/g, ' ').replace(/\\(?!["\\/bfnrtu])/g, '').trim();
      const start = cleaned.search(/[\[{]/);
      const end = Math.max(cleaned.lastIndexOf(']'), cleaned.lastIndexOf('}'));
      if (start === -1 || end <= start) {
        alert('O texto colado não é JSON. Para importar, use o botão "GERAR PARA BANCO" e cole a resposta da IA (um array JSON de questões). A opção "GERAR PROVA COMPLETA" gera uma prova pronta para impressão, que não é importada.');
        return;
      }
      const data = JSON.parse(cleaned.slice(start, end + 1));
      const questionsToImport = Array.isArray(data) ? data : [data];
      
      // Extrai notas do tipo "(Inserir imagem ...)" do enunciado para o campo de imagem
      const imgNote = /\s*\((?:inserir|insira)\s+imagem[^)]*\)\s*/i;
      const formatted = questionsToImport.map(q => {
        const raw = String(q.content ?? '');
        const note = raw.match(/\(\s*(?:inserir|insira)\s+imagem\s*(?:de|do|da|das|dos)?\s*([^)]*)\)/i);
        return {
        content: raw.replace(imgNote, ' ').replace(/\s{2,}/g, ' ').trim(),
        image_description: q.imageDescription || q.image_description || (note ? note[1].trim().replace(/\.$/, '') : ''),
        subject: promptParams.subject,
        turma: promptParams.turma,
        type: q.type || 'objetiva',
        difficulty: q.difficulty || 'média',
        options: q.options || [],
        correct_answer: q.correctAnswer || '',
        bncc_code: q.bnccCode || ''
      };});

      setSaving(true);
      await supabase.from('questions').insert(formatted);
      setImportMode(false);
      setImportJson('');
      fetchData();
    } catch (err) {
      alert('Erro ao processar JSON. Verifique o formato.');
    } finally {
      setSaving(false);
    }
  };

  const generateAIPrompt = (purpose: 'exam' | 'bank') => {
    setPromptPurpose(purpose);
    const ageMap: Record<string, string> = {
      'G1': '4-5', 'G2': '5-6', 'G3': '6', 
      '1º Ano': '6-7', '2º Ano': '7-8', '3º Ano': '8-9', 
      '4º Ano': '9-10', '5º Ano': '10-11'
    };

    if (purpose === 'bank') {
      const prompt = `Aja como um professor especialista em pedagogia infantil.
Crie ${promptParams.quantity} questões de ${promptParams.subject} para o ${promptParams.turma} sobre o tema "${promptParams.theme || 'variado'}".

IMPORTANTE: Retorne APENAS um array JSON válido (sem explicações antes ou depois) no seguinte formato:
[
  {
    "content": "Enunciado da questão...",
    "type": "objetiva",
    "difficulty": "fácil",
    "options": ["Opção A", "Opção B", "Opção C", "Opção D"],
    "correctAnswer": "Opção A",
    "bnccCode": "EF01MA01"${promptParams.images ? `,
    "imageDescription": "Descrição objetiva da ilustração que acompanha a questão (o que desenhar/inserir)"` : ''}
  }
]

Regras:
- Use linguagem adequada para crianças de ${ageMap[promptParams.turma] || '7-10'} anos.
- Se for G1 ou G2, foque em comandos simples e descreva no enunciado onde entraria uma imagem.
- Inclua habilidades da BNCC.${promptParams.images ? `
- Sempre que a questão depender de uma figura, descreva a imagem SOMENTE no campo "imageDescription" (ex.: "Quatro figuras lado a lado: bola, casa, gato e flor"). Não escreva "(Inserir imagem...)" nem referências a imagem dentro de "content"; em "content" use apenas o enunciado.
- Se a questão não precisar de imagem, use "imageDescription": "".` : `
- Não use imagens: o enunciado deve ser compreensível só com texto.`}
- Não use barra invertida nem entidades HTML; devolva JSON puro.`;
      setGeneratedPrompt(prompt);
      return;
    }

    const prompt = `[BLOCO 1 — PAPEL E CONTEXTO]
Você é um professor(a) especialista em ${promptParams.subject} do ${promptParams.turma} do Ensino Fundamental I,
com profundo conhecimento da BNCC e didática para crianças de ${ageMap[promptParams.turma] || '7-10'} anos.
... (resto do prompt anterior) ...`;
    // Re-implementing the full exam prompt for completeness in this chunk if needed, 
    // but I'll keep it concise for the tool.
    
    // Full version:
    const fullExamPrompt = `[BLOCO 1 — PAPEL E CONTEXTO]
Você é um professor(a) especialista em ${promptParams.subject} do ${promptParams.turma} do Ensino Fundamental I,
com profundo conhecimento da BNCC e didática para crianças de ${ageMap[promptParams.turma] || '7-10'} anos.

[BLOCO 2 — TAREFA PRINCIPAL]
Crie uma ${promptParams.type} completa sobre ${promptParams.theme || 'conteúdo variado'}, com as seguintes características:

[BLOCO 3 — ESPECIFICAÇÕES TÉCNICAS]
- Turma: ${promptParams.turma} (${ageMap[promptParams.turma] || '7-10'} anos)
- Quantidade de questões: ${promptParams.quantity}
- Tipos de questões: Misto (objetivas e dissertativas conforme nível)
- Nível de dificuldade: ${promptParams.difficulty}
- Tom/Linguagem: Adequada à faixa etária

[BLOCO 4 — ESTRUTURA OBRIGATÓRIA]
A atividade deve conter:
□ Cabeçalho com: Nome, Turma, Data, Nota
□ Título da atividade: ${promptParams.theme}
□ Instruções claras para cada tipo de questão
${promptParams.gabarito ? '□ Gabarito separado ao final' : ''}
${promptParams.images ? '□ Descrição de onde inserir imagens ilustrativas' : ''}

[BLOCO 5 — RESTRIÇÕES E QUALIDADE]
- Linguagem: Padrão para a faixa etária
- Contextos: Use situações do cotidiano infantil (brinquedos, animais, família, escola)
- Alinhamento BNCC: cite a(s) habilidade(s) trabalhada(s)
- Formato: Pronto para impressão com espaço para respostas

[BLOCO 6 — FORMATO DE ENTREGA]
Entregue em formato pronto para impressão, com numeração das questões e pontuação sugerida.`;

    setGeneratedPrompt(fullExamPrompt);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleSaveExam = async () => {
    if (!examTitle || selectedQuestions.length === 0) return;
    
    setSaving(true);
    try {
      const q = questions.find(q => q.id === selectedQuestions[0]);
      await supabase.from('exams').insert([{
        title: examTitle,
        subject: q?.subject || 'Misto',
        turma: q?.turma || 'Misto',
        questions_ids: selectedQuestions,
        period: '1º Bimestre'
      }]);
      setExamTitle('');
      setSelectedQuestions([]);
      setActiveTab('exams');
      fetchData();
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-12 h-12 border border-[#B5532F] border-t-transparent rounded-full animate-spin" />
        <p className="font-bold text-[#B5532F]">Carregando Banco de Questões...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header Section */}
      <div className="bg-ink p-8 rounded-sm text-white shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-white/20 rounded-sm">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-semibold">Geração de Provas</h1>
          </div>
          <p className="text-white/90 font-bold max-w-2xl">
            Crie avaliações profissionais usando nosso banco de questões ou gere prompts otimizados para IAs externas.
          </p>
        </div>
        <div className="absolute top-[-20px] right-[-20px] w-64 h-64 bg-white/10 rounded-full" />
      </div>

      {/* Tabs */}
      <div className="flex p-1.5 bg-[#EFECE4] rounded-sm gap-1">
        <button
          onClick={() => setActiveTab('bank')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-sm font-semibold text-sm transition-all
            ${activeTab === 'bank' ? 'bg-white text-[#B5532F] shadow-md' : 'text-[#8A8D96] hover:bg-white/50'}`}
        >
          <Database className="w-5 h-5" />
          BANCO DE QUESTÕES
        </button>
        <button
          onClick={() => setActiveTab('generate')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-sm font-semibold text-sm transition-all
            ${activeTab === 'generate' ? 'bg-white text-[#B5532F] shadow-md' : 'text-[#8A8D96] hover:bg-white/50'}`}
        >
          <Sparkles className="w-5 h-5" />
          GERAR COM IA
        </button>
        <button
          onClick={() => setActiveTab('exams')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-sm font-semibold text-sm transition-all
            ${activeTab === 'exams' ? 'bg-white text-[#B5532F] shadow-md' : 'text-[#8A8D96] hover:bg-white/50'}`}
        >
          <FileText className="w-5 h-5" />
          PROVAS SALVAS
        </button>
      </div>

      {/* Tab Content: Question Bank */}
      {activeTab === 'bank' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C9C6BB] w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Buscar questões..."
                  className="w-full pl-12 pr-6 py-4 bg-white border border-[#ECE8DE] rounded-sm outline-none focus:border-[#B5532F] transition-all font-bold text-[#5B5F6B]"
                />
              </div>
              <button className="p-4 bg-white border border-[#ECE8DE] rounded-sm text-[#C9C6BB] hover:border-[#B5532F] hover:text-[#B5532F] transition-all">
                <Filter className="w-5 h-5" />
              </button>
            </div>
            <button 
              onClick={() => { setEditingQuestion({ turma: '3º Ano', difficulty: 'média', type: 'objetiva' }); setIsQuestionModalOpen(true); }}
              className="px-8 py-4 bg-[#B5532F] text-white rounded-sm font-semibold shadow-sm  transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              NOVA QUESTÃO
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {questions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-sm border border-dashed border-[#ECE8DE]">
                <Database className="w-20 h-20 text-[#ECE8DE] mx-auto mb-4" />
                <p className="text-[#8A8D96] font-semibold text-xl">Seu banco de questões está vazio</p>
                <p className="text-[#C9C6BB] font-bold">Comece adicionando questões manualmente ou via IA</p>
              </div>
            ) : (
              questions.map(q => (
                <div key={q.id} className="group bg-white p-6 rounded-sm border border-[#ECE8DE] hover:border-[#B5532F] transition-all relative">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-[#F3E6DF] text-[#7A4E10] rounded-full text-[10px] font-semibold uppercase">
                        {q.subject}
                      </span>
                      <span className="px-3 py-1 bg-[#ECE8DE] text-[#1F3A9E] rounded-full text-[10px] font-semibold uppercase">
                        {q.turma}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase
                        ${q.difficulty === 'fácil' ? 'bg-[#E3EBE1] text-[#2F5D3F]' : 
                          q.difficulty === 'média' ? 'bg-[#F6F0DA] text-[#7A5A10]' : 'bg-[#F3E0DC] text-[#8F2A22]'}`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => { setEditingQuestion(q); setIsQuestionModalOpen(true); }}
                        className="p-2 text-[#2B4BC4] hover:bg-[#ECE8DE] rounded-sm"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-2 text-[#D9A58E] hover:bg-[#F3E0DC] rounded-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[#2A2E3A] font-bold text-lg mb-4">{q.content}</p>
                  {q.imageUrl && <img src={q.imageUrl} alt={q.imageDescription || 'Ilustração da questão'} className="max-h-48 border border-rule mb-4" />}
                  {!q.imageUrl && q.imageDescription && (
                    <div className="flex items-center justify-between gap-4 border border-dashed border-rule p-3 mb-4 text-sm">
                      <span className="text-ink-2"><span className="label-mono mr-2">Imagem</span>{q.imageDescription}</span>
                      <button type="button" onClick={() => generateForQuestion(q)} disabled={imgLoading === q.id}
                        className="shrink-0 px-3 h-8 bg-ink text-paper text-xs font-medium hover:bg-accent disabled:opacity-50">
                        {imgLoading === q.id ? 'Gerando…' : 'Gerar imagem'}
                      </button>
                    </div>
                  )}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                      {q.options.map((opt, idx) => (
                        <div key={idx} className={`p-3 rounded-sm border text-sm font-bold ${opt === q.correctAnswer ? 'border-[#4F7F5E] bg-[#E3EBE1] text-[#2F5D3F]' : 'border-gray-100 text-[#767A85]'}`}>
                          {String.fromCharCode(97 + idx)}) {opt}
                        </div>
                      ))}
                    </div>
                  )}
                  {q.bnccCode && (
                    <div className="text-[10px] font-bold text-[#C9C6BB]">BNCC: {q.bnccCode}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab Content: AI Generator */}
      {activeTab === 'generate' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Configuration Form */}
          <div className="bg-white p-8 rounded-sm border border-[#ECE8DE] shadow-sm space-y-6">
            <h3 className="text-2xl font-semibold text-[#2A2E3A] flex items-center gap-2">
              <Settings className="w-6 h-6 text-[#B5532F]" />
              Parâmetros da Prova
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Turma</label>
                <select 
                  value={promptParams.turma}
                  onChange={e => setPromptParams({...promptParams, turma: e.target.value})}
                  className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                >
                  {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Disciplina</label>
                <select 
                  value={promptParams.subject}
                  onChange={e => setPromptParams({...promptParams, subject: e.target.value})}
                  className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                >
                  <option value="Português">Português</option>
                  <option value="Matemática">Matemática</option>
                  <option value="Ciências">Ciências</option>
                  <option value="História">História</option>
                  <option value="Geografia">Geografia</option>
                  <option value="Inglês">Inglês</option>
                  <option value="Arte">Arte</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Tema / Conteúdo</label>
              <input 
                type="text" 
                placeholder="Ex: Adição com reserva, Ciclo da água..."
                value={promptParams.theme}
                onChange={e => setPromptParams({...promptParams, theme: e.target.value})}
                className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Tipo</label>
                <select 
                  value={promptParams.type}
                  onChange={e => setPromptParams({...promptParams, type: e.target.value})}
                  className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                >
                  {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Qtd. Questões</label>
                <input 
                  type="number" 
                  value={promptParams.quantity}
                  onChange={e => setPromptParams({...promptParams, quantity: parseInt(e.target.value)})}
                  className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                />
              </div>
            </div>

            <div className="flex gap-6 pt-4">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={promptParams.gabarito}
                  onChange={e => setPromptParams({...promptParams, gabarito: e.target.checked})}
                  className="w-5 h-5 accent-[#B5532F]"
                />
                <span className="font-bold text-[#5B5F6B] group-hover:text-[#B5532F] transition-colors">Incluir Gabarito</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={promptParams.images}
                  onChange={e => setPromptParams({...promptParams, images: e.target.checked})}
                  className="w-5 h-5 accent-[#B5532F]"
                />
                <span className="font-bold text-[#5B5F6B] group-hover:text-[#B5532F] transition-colors">Dicas de Imagens</span>
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                onClick={() => generateAIPrompt('bank')}
                className="flex-1 py-4 bg-white border border-[#B5532F] text-[#B5532F] rounded-sm font-semibold shadow-md hover:bg-[#F3E6DF] transition-all flex items-center justify-center gap-2"
              >
                <Database className="w-5 h-5" />
                GERAR PARA BANCO
              </button>
              <button 
                onClick={() => generateAIPrompt('exam')}
                className="flex-1 py-4 bg-ink text-white rounded-sm font-semibold shadow-sm hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                GERAR PROVA COMPLETA
              </button>
            </div>
          </div>

          {/* Prompt Output & Import */}
          <div className="bg-[#2A2E3A] p-8 rounded-sm shadow-sm relative overflow-hidden flex flex-col min-h-[500px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Copy className="w-5 h-5 text-[#D9A58E]" />
                {importMode ? 'Importar Questões (JSON)' : 'Prompt para IA Externa'}
              </h3>
              <div className="flex gap-2">
                {!importMode && (
                  <button
                    onClick={() => { setImportMode(true); setImportJson(''); }}
                    className="px-4 py-2 bg-white/10 text-white rounded-sm font-semibold text-xs hover:bg-white/20 transition-all"
                  >
                    IMPORTAR DE PDF
                  </button>
                )}
                {generatedPrompt && !importMode && promptPurpose === 'bank' && (
                  <button 
                    onClick={() => { setImportMode(true); setImportJson(''); }}
                    className="px-4 py-2 bg-[#D9A58E] text-[#2A2E3A] rounded-sm font-semibold text-xs hover:bg-white transition-all flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    IMPORTAR RESPOSTA
                  </button>
                )}
                {importMode && (
                  <button 
                    onClick={() => setImportMode(false)}
                    className="px-4 py-2 bg-white/10 text-white rounded-sm font-semibold text-xs hover:bg-white/20 transition-all"
                  >
                    VOLTAR AO PROMPT
                  </button>
                )}
                {generatedPrompt && !importMode && (
                  <button 
                    onClick={handleCopyPrompt}
                    className={`px-4 py-2 rounded-sm font-semibold text-xs transition-all flex items-center gap-2
                      ${copySuccess ? 'bg-[#4F7F5E] text-white' : 'bg-white/10 text-[#D9A58E] hover:bg-white/20'}`}
                  >
                    {copySuccess ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copySuccess ? 'COPIADO!' : 'COPIAR PROMPT'}
                  </button>
                )}
              </div>
            </div>

            {importMode ? (
              <div className="flex-1 flex flex-col gap-4">
                <label className="flex items-center justify-between gap-4 border border-dashed border-white/30 p-4 cursor-pointer hover:border-white/60 transition-colors">
                  <span className="text-white/80 text-sm">
                    {extracting ? 'Lendo o documento e extraindo as questões…' : 'Enviar PDF ou TXT de uma prova (até 3 MB) para extrair as questões'}
                  </span>
                  <span className="px-3 py-1.5 bg-white text-ink text-xs font-semibold shrink-0">Escolher arquivo</span>
                  <input type="file" accept=".pdf,.txt,application/pdf,text/plain" className="sr-only" disabled={extracting}
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleExtractFile(f); e.target.value = ''; }} />
                </label>
                <p className="text-white/60 text-xs font-bold">Disciplina e turma são as selecionadas ao lado ({promptParams.subject} · {promptParams.turma}). Confira o resultado abaixo antes de confirmar, ou cole aqui o JSON gerado por outra IA.</p>
                <textarea 
                  value={importJson}
                  onChange={e => setImportJson(e.target.value)}
                  className="flex-1 bg-white/5 rounded-sm p-6 font-mono text-sm text-[#C9C6BB] outline-none border border-white/10 focus:border-[#D9A58E] transition-all resize-none"
                  placeholder='[ { "content": "...", ... } ]'
                />
                <button 
                  onClick={handleImportJson}
                  disabled={!importJson || saving}
                  className="w-full py-4 bg-[#4F7F5E] text-white rounded-sm font-semibold shadow-sm hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                >
                  {saving ? 'PROCESSANDO...' : 'CONFIRMAR IMPORTAÇÃO'}
                </button>
              </div>
            ) : generatedPrompt ? (
              <div className="flex-1 bg-white/5 rounded-sm p-6 font-mono text-sm text-[#C9C6BB] overflow-y-auto whitespace-pre-wrap leading-relaxed border border-white/10">
                {generatedPrompt}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
                <Brain className="w-20 h-20 text-white/5 mb-6" />
                <p className="text-white/40 font-bold">Ajuste os parâmetros ao lado e escolha o tipo de geração.</p>
              </div>
            )}
            
            <div className="mt-6 p-4 bg-[#B5532F]/10 rounded-sm border border-[#B5532F]/20">
              <p className="text-[10px] font-semibold text-[#D9A58E] uppercase mb-1">Dica de Especialista</p>
              <p className="text-xs text-white/70">{promptPurpose === 'exam' ? 'Copie o prompt, cole no Claude, ChatGPT ou Gemini e imprima a prova recebida. Esta opção não usa importação.' : 'Copie o prompt, cole na IA e depois use "Importar resposta" para colar o JSON gerado e alimentar o banco de questões.'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Saved Exams */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.length === 0 ? (
              <div className="col-span-full text-center py-20 bg-white rounded-sm border border-dashed border-[#ECE8DE]">
                <FileText className="w-20 h-20 text-[#ECE8DE] mx-auto mb-4" />
                <p className="text-[#8A8D96] font-semibold text-xl">Nenhuma prova salva ainda</p>
                <p className="text-[#C9C6BB] font-bold">Gere provas usando o banco de questões</p>
              </div>
            ) : (
              exams.map(exam => (
                <div key={exam.id} className="bg-white p-6 rounded-sm border border-[#ECE8DE] hover:shadow-sm transition-all flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-[#F3E6DF] rounded-sm">
                      <FileText className="w-6 h-6 text-[#7A4E10]" />
                    </div>
                    <span className="text-[10px] font-semibold text-[#C9C6BB]">{new Date(exam.created_at).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-[#2A2E3A]">{exam.title}</h4>
                    <p className="text-sm font-bold text-[#8A8D96]">{exam.subject} • {exam.turma}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button className="flex-1 py-3 bg-[#ECE8DE] text-[#1F3A9E] rounded-sm font-semibold text-xs hover:bg-[#C9D2F0] transition-all flex items-center justify-center gap-2">
                      <Printer className="w-4 h-4" />
                      IMPRIMIR
                    </button>
                    <button 
                      onClick={() => handleDeleteExam(exam.id)}
                      className="p-3 bg-[#F3E0DC] text-[#8F2A22] rounded-sm hover:bg-[#EBC9C3] transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Question Modal */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 bg-[#2A2E3A]/80 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-sm shadow-sm overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 bg-ink text-white flex justify-between items-center">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <Database className="w-6 h-6" />
                {editingQuestion?.id ? 'Editar Questão' : 'Nova Questão'}
              </h2>
              <button onClick={() => setIsQuestionModalOpen(false)} className="p-2 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSaveQuestion} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Disciplina</label>
                  <select 
                    value={editingQuestion?.subject}
                    onChange={e => setEditingQuestion({...editingQuestion, subject: e.target.value})}
                    className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                  >
                    <option value="Português">Português</option>
                    <option value="Matemática">Matemática</option>
                    <option value="Ciências">Ciências</option>
                    <option value="História">História</option>
                    <option value="Geografia">Geografia</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Turma</label>
                  <select 
                    value={editingQuestion?.turma}
                    onChange={e => setEditingQuestion({...editingQuestion, turma: e.target.value})}
                    className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                  >
                    {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Enunciado da Questão</label>
                <textarea 
                  value={editingQuestion?.content}
                  onChange={e => setEditingQuestion({...editingQuestion, content: e.target.value})}
                  rows={4}
                  className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all resize-none"
                  placeholder="Escreva aqui a pergunta..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Imagem da questão (opcional)</label>
                <textarea
                  value={editingQuestion?.imageDescription || ''}
                  onChange={e => setEditingQuestion({...editingQuestion, imageDescription: e.target.value})}
                  rows={2}
                  className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F]"
                  placeholder="Descreva a figura: ex. uma bola, uma casa, um gato e uma flor lado a lado"
                />
                <div className="flex items-start gap-4">
                  <button type="button" onClick={generateForEditing} disabled={imgLoading === 'editing'}
                    className="px-4 h-10 bg-ink text-paper text-sm font-medium hover:bg-accent disabled:opacity-50">
                    {imgLoading === 'editing' ? 'Gerando imagem…' : editingQuestion?.imageUrl ? 'Gerar outra imagem' : 'Gerar imagem com IA'}
                  </button>
                  {editingQuestion?.imageUrl && (
                    <>
                      <img src={editingQuestion.imageUrl} alt="Pré-visualização" className="h-24 border border-rule" />
                      <button type="button" onClick={() => setEditingQuestion({...editingQuestion, imageUrl: ''})} className="text-xs underline underline-offset-4 hover:text-[#8F2A22]">Remover</button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Dificuldade</label>
                  <select 
                    value={editingQuestion?.difficulty}
                    onChange={e => setEditingQuestion({...editingQuestion, difficulty: e.target.value as any})}
                    className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                  >
                    {DIFFICULTY_LEVELS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Código BNCC (Opcional)</label>
                  <input 
                    type="text" 
                    value={editingQuestion?.bnccCode || ''}
                    onChange={e => setEditingQuestion({...editingQuestion, bnccCode: e.target.value})}
                    className="w-full p-4 bg-[#EFECE4] rounded-sm outline-none font-bold text-[#5B5F6B] border border-transparent focus:border-[#B5532F] transition-all"
                    placeholder="Ex: EF03MA01"
                  />
                </div>
              </div>

              {editingQuestion?.type === 'objetiva' && (
                <div className="space-y-4">
                  <label className="text-xs font-semibold text-[#8A8D96] uppercase ml-2">Alternativas</label>
                  <div className="grid grid-cols-1 gap-3">
                    {['A', 'B', 'C', 'D'].map((letter, idx) => (
                      <div key={letter} className="flex gap-2">
                        <div className={`w-12 flex items-center justify-center font-semibold rounded-sm border ${editingQuestion.correctAnswer === (editingQuestion.options?.[idx] || '') && editingQuestion.options?.[idx] ? 'bg-[#4F7F5E] border-[#2F5D3F] text-white' : 'bg-gray-100 text-gray-400'}`}>
                          {letter}
                        </div>
                        <input 
                          type="text"
                          value={editingQuestion.options?.[idx] || ''}
                          onChange={e => {
                            const newOptions = [...(editingQuestion.options || ['', '', '', ''])];
                            newOptions[idx] = e.target.value;
                            setEditingQuestion({...editingQuestion, options: newOptions});
                          }}
                          className="flex-1 p-3 bg-[#EFECE4] rounded-sm outline-none font-bold text-sm"
                          placeholder={`Opção ${letter}...`}
                        />
                        <button 
                          type="button"
                          onClick={() => setEditingQuestion({...editingQuestion, correctAnswer: editingQuestion.options?.[idx]})}
                          className={`px-4 rounded-sm font-semibold text-[10px] border-b transition-all ${editingQuestion.correctAnswer === (editingQuestion.options?.[idx] || '') && editingQuestion.options?.[idx] ? 'bg-[#4F7F5E] border-[#2F5D3F] text-white' : 'bg-white border-gray-200 text-gray-400'}`}
                        >
                          CORRETA
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button 
                type="submit" 
                disabled={saving}
                className="w-full py-5 bg-[#B5532F] text-white rounded-sm font-semibold text-lg shadow-sm hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'SALVAR QUESTÃO'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
