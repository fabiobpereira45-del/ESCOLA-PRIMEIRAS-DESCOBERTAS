import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

interface AgendaEvent {
  id: string;
  title: string;
  start_date: string;
  end_date?: string | null;
  category: string;
  description?: string | null;
}

const CATEGORIES = ['Evento', 'Feriado', 'Recesso', 'Reunião', 'Avaliação', 'Prazo', 'Passeio'];
const CAT_COLOR: Record<string, string> = {
  Evento: '#2B4BC4', Feriado: '#B3382F', Recesso: '#B3382F', Reunião: '#5E5A7A',
  Avaliação: '#B88A1E', Prazo: '#B5532F', Passeio: '#2F5D3F',
};
const empty = { title: '', start_date: '', end_date: '', category: 'Evento', description: '' };

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
const weekday = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');

export default function AgendaView({ canEdit }: { canEdit: boolean }) {
  const [events, setEvents] = useState<AgendaEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [form, setForm] = useState<any>(null); // null = fechado
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('Todas');

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from('agenda_events').select('*').order('start_date', { ascending: true });
    if (error) setLoadError('A tabela da agenda ainda não existe no banco. Execute o bloco "agenda_events" do arquivo supabase_schema.sql no SQL Editor do Supabase.');
    else { setLoadError(''); setEvents((data as AgendaEvent[]) || []); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const today = new Date().toISOString().slice(0, 10);
  const yearEvents = useMemo(
    () => events.filter(e => e.start_date.startsWith(String(year)) && (filter === 'Todas' || e.category === filter)),
    [events, year, filter]
  );
  const byMonth = useMemo(() => {
    const m: Record<number, AgendaEvent[]> = {};
    yearEvents.forEach(e => { (m[Number(e.start_date.slice(5, 7))] ||= []).push(e); });
    return m;
  }, [yearEvents]);
  const next = events.find(e => (e.end_date || e.start_date) >= today);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.start_date) return;
    if (form.end_date && form.end_date < form.start_date) { alert('A data final não pode ser anterior à inicial.'); return; }
    setSaving(true);
    const payload = {
      title: form.title.trim(), start_date: form.start_date, end_date: form.end_date || null,
      category: form.category, description: form.description.trim() || null,
    };
    const { error } = form.id
      ? await supabase.from('agenda_events').update(payload).eq('id', form.id)
      : await supabase.from('agenda_events').insert([payload]);
    setSaving(false);
    if (error) { alert('Não foi possível salvar: ' + error.message); return; }
    setForm(null); load();
  }

  async function remove(id: string) {
    if (!confirm('Excluir este compromisso da agenda?')) return;
    await supabase.from('agenda_events').delete().eq('id', id);
    load();
  }

  const monthName = (n: number) => new Date(2000, n - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
  const input = 'w-full bg-white border border-rule px-3 py-2.5 outline-none focus:border-accent';

  return (
    <div className="max-w-[1100px]">
      <header className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-ink">
        <div>
          <p className="label-mono mb-4">Calendário letivo</p>
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.03em]">Agenda <em className="font-normal text-accent">{year}</em></h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex border border-ink" role="group" aria-label="Ano">
            <button onClick={() => setYear(y => y - 1)} aria-label="Ano anterior" className="px-3 py-2 hover:bg-paper-2">←</button>
            <span className="px-4 py-2 font-mono text-sm border-x border-ink">{year}</span>
            <button onClick={() => setYear(y => y + 1)} aria-label="Próximo ano" className="px-3 py-2 hover:bg-paper-2">→</button>
          </div>
          {canEdit && <button onClick={() => setForm({ ...empty })} className="px-5 py-2.5 bg-accent text-white font-medium hover:bg-accent-deep">Novo compromisso</button>}
        </div>
      </header>

      {next && (
        <p className="py-5 border-b border-rule text-sm">
          <span className="label-mono mr-3">Próximo</span>
          <strong>{next.title}</strong> · {fmt(next.start_date)}{next.end_date ? ` a ${fmt(next.end_date)}` : ''}
        </p>
      )}

      <div className="flex flex-wrap gap-2 py-5" role="group" aria-label="Filtrar por categoria">
        {['Todas', ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilter(c)} aria-pressed={filter === c}
            className={`px-3 py-1.5 text-xs border ${filter === c ? 'bg-ink text-paper border-ink' : 'border-rule hover:border-ink'}`}>{c}</button>
        ))}
      </div>

      {loadError && <p role="alert" className="border-l-2 border-[#B3382F] bg-[#F3E0DC] text-[#8F2A22] px-4 py-3 text-sm mb-6">{loadError}</p>}
      {loading && <p className="text-ink-2 text-sm">Carregando…</p>}
      {!loading && !loadError && yearEvents.length === 0 && (
        <p className="py-12 text-ink-2">Nenhum compromisso registrado em {year}.{canEdit ? ' Use "Novo compromisso" para começar.' : ''}</p>
      )}

      {Object.keys(byMonth).map(Number).sort((a, b) => a - b).map(m => (
        <section key={m} className="grid md:grid-cols-[10rem_1fr] gap-x-10 py-8 border-t border-ink" aria-labelledby={`m${m}`}>
          <h3 id={`m${m}`} className="font-display text-3xl capitalize">{monthName(m)}</h3>
          <ul>
            {byMonth[m].map(ev => {
              const past = (ev.end_date || ev.start_date) < today;
              return (
                <li key={ev.id} className={`grid grid-cols-[5.5rem_1fr_auto] gap-4 py-4 border-b border-rule first:pt-0 ${past ? 'opacity-50' : ''}`}>
                  <div>
                    <p className="font-mono text-sm">{fmt(ev.start_date)}{ev.end_date ? ` – ${fmt(ev.end_date)}` : ''}</p>
                    <p className="label-mono !text-[9.5px] mt-1">{weekday(ev.start_date)}</p>
                  </div>
                  <div>
                    <p className="font-semibold">{ev.title}</p>
                    {ev.description && <p className="text-sm text-ink-2 mt-1 max-w-[60ch]">{ev.description}</p>}
                    <p className="label-mono mt-2 flex items-center gap-2"><span aria-hidden className="inline-block w-2 h-2" style={{ background: CAT_COLOR[ev.category] || '#2B4BC4' }} />{ev.category}</p>
                  </div>
                  {canEdit && (
                    <div className="flex gap-3 label-mono self-start">
                      <button onClick={() => setForm({ ...ev, end_date: ev.end_date || '', description: ev.description || '' })} className="underline underline-offset-4 hover:text-accent">Editar</button>
                      <button onClick={() => remove(ev.id)} className="underline underline-offset-4 hover:text-[#8F2A22]">Excluir</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {form && (
        <div className="fixed inset-0 bg-ink/70 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Compromisso">
          <form onSubmit={save} className="bg-paper w-full max-w-lg p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <h3 className="font-display text-3xl">{form.id ? 'Editar compromisso' : 'Novo compromisso'}</h3>
            <div>
              <label htmlFor="ag-t" className="label-mono">Título</label>
              <input id="ag-t" required className={input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Ex.: Reunião de pais e mestres" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label htmlFor="ag-s" className="label-mono">Data inicial</label>
                <input id="ag-s" required type="date" className={input} value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} /></div>
              <div><label htmlFor="ag-e" className="label-mono">Data final (opcional)</label>
                <input id="ag-e" type="date" className={input} value={form.end_date} min={form.start_date} onChange={e => setForm({ ...form, end_date: e.target.value })} /></div>
            </div>
            <div>
              <label htmlFor="ag-c" className="label-mono">Categoria</label>
              <select id="ag-c" className={input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ag-d" className="label-mono">Detalhes (opcional)</label>
              <textarea id="ag-d" rows={3} className={input} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setForm(null)} className="px-5 py-2.5 border border-ink hover:bg-paper-2">Cancelar</button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 bg-accent text-white font-medium hover:bg-accent-deep disabled:opacity-60">{saving ? 'Salvando…' : 'Salvar'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
