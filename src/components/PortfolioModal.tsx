import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Item {
  id: string;
  title?: string | null;
  event?: string | null;
  event_date: string;
  description?: string | null;
  file_url: string;
  file_path: string;
  file_name?: string | null;
  file_type?: string | null;
}

const MAX_MB = 10;
const BUCKET = 'students';
const isImage = (i: Item) => (i.file_type || '').startsWith('image/');
const longDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
const monthKey = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const safeName = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_');

export default function PortfolioModal({ student, onClose }: { student: { id: string; name: string; turma?: string }, onClose: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState<'data' | 'evento'>('data');
  const [year, setYear] = useState<string>('Todos');
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [meta, setMeta] = useState({ event: '', date: new Date().toISOString().slice(0, 10), title: '', description: '' });

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from('student_portfolio').select('*').eq('student_id', student.id).order('event_date', { ascending: false });
    if (error) setError('A tabela do portfólio ainda não existe no banco. Execute o bloco "student_portfolio" do arquivo supabase_schema.sql no SQL Editor do Supabase.');
    else { setError(''); setItems((data as Item[]) || []); }
    setLoading(false);
  }
  useEffect(() => { load(); }, [student.id]);

  const years = useMemo(() => ['Todos', ...Array.from(new Set(items.map(i => i.event_date.slice(0, 4))))], [items]);
  const events = useMemo(() => Array.from(new Set(items.map(i => i.event).filter(Boolean))) as string[], [items]);
  const shown = items.filter(i => year === 'Todos' || i.event_date.startsWith(year));
  const groups = useMemo(() => {
    const g = new Map<string, Item[]>();
    shown.forEach(i => {
      const k = view === 'data' ? monthKey(i.event_date) : (i.event?.trim() || 'Sem evento');
      if (!g.has(k)) g.set(k, []);
      g.get(k)!.push(i);
    });
    return Array.from(g.entries());
  }, [shown, view]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0) return;
    const tooBig = files.find(f => f.size > MAX_MB * 1024 * 1024);
    if (tooBig) { alert(`"${tooBig.name}" passa de ${MAX_MB} MB.`); return; }
    setUploading(true);
    const failed: string[] = [];
    for (const f of files) {
      const path = `portfolio/${student.id}/${Date.now()}_${safeName(f.name)}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, f, { contentType: f.type || undefined });
      if (upErr) { failed.push(f.name); continue; }
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const { error: dbErr } = await supabase.from('student_portfolio').insert([{
        student_id: student.id,
        title: meta.title.trim() || null,
        event: meta.event.trim() || null,
        event_date: meta.date,
        description: meta.description.trim() || null,
        file_url: pub.publicUrl, file_path: path, file_name: f.name, file_type: f.type,
      }]);
      if (dbErr) { failed.push(f.name); await supabase.storage.from(BUCKET).remove([path]); }
    }
    setUploading(false);
    if (failed.length) alert('Não foi possível enviar: ' + failed.join(', '));
    setFiles([]); setMeta(m => ({ ...m, title: '', description: '' }));
    load();
  }

  async function remove(i: Item) {
    if (!confirm('Excluir este arquivo do portfólio?')) return;
    await supabase.storage.from(BUCKET).remove([i.file_path]);
    await supabase.from('student_portfolio').delete().eq('id', i.id);
    load();
  }

  const input = 'w-full bg-white border border-rule px-3 py-2 text-sm outline-none focus:border-accent';

  return (
    <div className="fixed inset-0 bg-ink/70 z-[100] flex items-start justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label={`Portfólio de ${student.name}`}>
      <div className="bg-paper w-full max-w-5xl my-6">
        <header className="flex items-start justify-between gap-6 p-8 border-b border-ink">
          <div>
            <p className="label-mono mb-2">Portfólio do aluno{student.turma ? ` · ${student.turma}` : ''}</p>
            <h3 className="font-display text-4xl leading-none">{student.name}</h3>
          </div>
          <button onClick={onClose} className="label-mono !text-ink border border-ink px-3 py-2 hover:bg-ink hover:text-paper">Fechar</button>
        </header>

        <form onSubmit={upload} className="p-8 border-b border-rule grid md:grid-cols-12 gap-4">
          <div className="md:col-span-12">
            <label className="flex items-center justify-between gap-4 border border-dashed border-ink/40 p-4 cursor-pointer hover:border-ink">
              <span className="text-sm">{files.length ? `${files.length} arquivo(s): ${files.map(f => f.name).join(', ')}` : `Escolher fotos ou PDFs (até ${MAX_MB} MB cada)`}</span>
              <span className="px-3 py-1.5 bg-ink text-paper text-xs font-medium shrink-0">Selecionar</span>
              <input type="file" multiple accept="image/*,application/pdf" className="sr-only" onChange={e => setFiles(Array.from(e.target.files || []))} />
            </label>
          </div>
          <div className="md:col-span-3"><label htmlFor="pf-d" className="label-mono">Data</label>
            <input id="pf-d" type="date" required className={input} value={meta.date} onChange={e => setMeta({ ...meta, date: e.target.value })} /></div>
          <div className="md:col-span-4"><label htmlFor="pf-e" className="label-mono">Evento</label>
            <input id="pf-e" list="pf-events" className={input} placeholder="Ex.: Festa junina, Passeio ao zoo" value={meta.event} onChange={e => setMeta({ ...meta, event: e.target.value })} />
            <datalist id="pf-events">{events.map(ev => <option key={ev} value={ev} />)}</datalist></div>
          <div className="md:col-span-5"><label htmlFor="pf-t" className="label-mono">Título (opcional)</label>
            <input id="pf-t" className={input} placeholder="Ex.: Desenho da família" value={meta.title} onChange={e => setMeta({ ...meta, title: e.target.value })} /></div>
          <div className="md:col-span-9"><label htmlFor="pf-n" className="label-mono">Observação (opcional)</label>
            <input id="pf-n" className={input} value={meta.description} onChange={e => setMeta({ ...meta, description: e.target.value })} /></div>
          <div className="md:col-span-3 flex items-end">
            <button type="submit" disabled={uploading || files.length === 0} className="w-full h-[38px] bg-accent text-white text-sm font-medium hover:bg-accent-deep disabled:opacity-50">{uploading ? 'Enviando…' : 'Adicionar ao portfólio'}</button>
          </div>
        </form>

        <div className="p-8">
          {error && <p role="alert" className="border-l-2 border-[#B3382F] bg-[#F3E0DC] text-[#8F2A22] px-4 py-3 text-sm mb-6">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex border border-ink text-sm" role="group" aria-label="Organizar por">
              {(['data', 'evento'] as const).map(v => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`px-4 py-1.5 ${view === v ? 'bg-ink text-paper' : 'hover:bg-paper-2'}`}>Por {v}</button>
              ))}
            </div>
            <div className="flex gap-2" role="group" aria-label="Ano">
              {years.map(y => <button key={y} onClick={() => setYear(y)} aria-pressed={year === y} className={`px-3 py-1.5 text-xs border ${year === y ? 'bg-ink text-paper border-ink' : 'border-rule hover:border-ink'}`}>{y}</button>)}
            </div>
          </div>

          {loading && <p className="text-sm text-ink-2">Carregando…</p>}
          {!loading && !error && shown.length === 0 && <p className="py-10 text-ink-2">Nenhum registro no portfólio ainda.</p>}

          {groups.map(([name, list]) => (
            <section key={name} className="mb-10">
              <div className="flex items-baseline justify-between border-b border-ink pb-2 mb-4">
                <h4 className="font-display text-2xl capitalize">{name}</h4>
                <span className="label-mono">{list.length} arquivo(s)</span>
              </div>
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {list.map(i => (
                  <li key={i.id} className="bg-white border border-rule">
                    <a href={i.file_url} target="_blank" rel="noopener noreferrer" className="block bg-paper-2 aspect-[4/3] overflow-hidden">
                      {isImage(i)
                        ? <img src={i.file_url} alt={i.title || i.file_name || 'Foto do portfólio'} loading="lazy" className="w-full h-full object-cover" />
                        : <span className="h-full flex flex-col items-center justify-center gap-2"><span className="font-display text-5xl">PDF</span><span className="label-mono">Abrir documento ↗</span></span>}
                    </a>
                    <div className="p-4">
                      <p className="font-semibold text-sm leading-snug">{i.title || i.file_name}</p>
                      <p className="label-mono mt-1">{view === 'data' ? (i.event || 'Sem evento') : longDate(i.event_date)}{view === 'data' ? ` · ${longDate(i.event_date)}` : ''}</p>
                      {i.description && <p className="text-xs text-ink-2 mt-2">{i.description}</p>}
                      <button onClick={() => remove(i)} className="label-mono mt-3 underline underline-offset-4 hover:text-[#8F2A22]">Excluir</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
