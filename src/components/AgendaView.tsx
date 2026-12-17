import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getYearDates, isInfantil, CalendarDate } from '../lib/calendarData';

interface AgendaEvent {
  id: string;
  title: string;
  start_date: string;
  end_date?: string | null;
  category: string;
  description?: string | null;
  turmas?: string[] | null;            // vazio = escola toda
  plan?: Record<string, string> | null; // programação por turma
}

const CATEGORIES = ['Evento', 'Comemorativa', 'Feriado', 'Recesso', 'Reunião', 'Avaliação', 'Prazo', 'Passeio'];
const CAT_COLOR: Record<string, string> = {
  Evento: '#2B4BC4', Comemorativa: '#2F5D3F', Feriado: '#B3382F', Recesso: '#B3382F', Reunião: '#5E5A7A',
  Avaliação: '#B88A1E', Prazo: '#B5532F', Passeio: '#2F5D3F',
};
const SQL_HINT = 'O banco precisa ser atualizado: execute o bloco "Agenda anual por turma" do arquivo supabase_schema.sql no SQL Editor do Supabase.';

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
const weekday = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
const monthName = (n: number) => new Date(2000, n - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
const today = new Date().toLocaleDateString('sv-SE');

export default function AgendaView({ canEdit, turmas = [], studentTurma }: { canEdit: boolean; turmas?: string[]; studentTurma?: string }) {
  const [events, setEvents] = useState<AgendaEvent[]>([]);
  const [closedYears, setClosedYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  // A partir de outubro a escola já está planejando o ano seguinte
  const [year, setYear] = useState(() => new Date().getFullYear() + (new Date().getMonth() >= 9 ? 1 : 0));
  const [tab, setTab] = useState<'programacao' | 'datas'>('programacao');
  const [turma, setTurma] = useState(studentTurma || 'Todas');
  const [month, setMonth] = useState(0);
  const [form, setForm] = useState<any>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [targets, setTargets] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from('agenda_events').select('*').order('start_date', { ascending: true });
    if (error) setLoadError(SQL_HINT);
    else { setLoadError(''); setEvents((data as AgendaEvent[]) || []); }
    const { data: years, error: yErr } = await supabase.from('agenda_years').select('year').eq('closed', true);
    if (yErr) setLoadError(SQL_HINT);
    else setClosedYears((years || []).map((y: any) => y.year));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { setPicked([]); }, [year]);

  const closed = closedYears.includes(year);
  const editable = canEdit && !closed;

  const allOfYear = useMemo(() => events.filter(e => e.start_date.startsWith(String(year))), [events, year]);
  const visible = allOfYear.filter(e =>
    (turma === 'Todas' || !e.turmas?.length || e.turmas.includes(turma)) &&
    (month === 0 || Number(e.start_date.slice(5, 7)) === month));
  const byMonth = useMemo(() => {
    const m: Record<number, AgendaEvent[]> = {};
    visible.forEach(e => { (m[Number(e.start_date.slice(5, 7))] ||= []).push(e); });
    return m;
  }, [visible]);
  const countByMonth = useMemo(() => {
    const c = Array(12).fill(0);
    allOfYear.forEach(e => { c[Number(e.start_date.slice(5, 7)) - 1]++; });
    return c;
  }, [allOfYear]);

  const catalog = useMemo(() => getYearDates(year), [year]);
  const catalogShown = catalog.filter(d => month === 0 || Number(d.date.slice(5, 7)) === month);
  const key = (d: CalendarDate) => `${d.date}|${d.name}`;
  const already = new Set(allOfYear.map(e => `${e.start_date}|${e.title}`));
  const selectable = catalogShown.filter(d => !already.has(key(d)));

  const toggle = (list: string[], v: string) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];

  // Cria na programação todas as datas marcadas, já com a sugestão de atividade de cada turma
  async function addPicked() {
    const chosen = catalog.filter(d => picked.includes(key(d)) && !already.has(key(d)));
    if (!chosen.length) return;
    const list = targets.length ? targets : turmas;
    setSaving(true);
    const rows = chosen.map(d => {
      const off = d.kind === 'Feriado' || d.kind === 'Ponto facultativo';
      return {
        title: d.name, start_date: d.date, end_date: null,
        category: off ? 'Feriado' : 'Comemorativa',
        description: d.kind === 'Ponto facultativo' ? 'Ponto facultativo' : null,
        turmas: targets,
        plan: Object.fromEntries(list.map(t => [t, isInfantil(t) ? d.infantil : d.fundamental])),
      };
    });
    const { error } = await supabase.from('agenda_events').insert(rows);
    setSaving(false);
    if (error) { alert('Não foi possível salvar. ' + SQL_HINT + '\n\n' + error.message); return; }
    setPicked([]); setTab('programacao'); load();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.start_date) return;
    if (form.end_date && form.end_date < form.start_date) { alert('A data final não pode ser anterior à inicial.'); return; }
    if (closedYears.includes(Number(form.start_date.slice(0, 4)))) { alert('A programação desse ano está fechada.'); return; }
    setSaving(true);
    const involved: string[] = form.turmas.length ? form.turmas : turmas;
    const payload = {
      title: form.title.trim(), start_date: form.start_date, end_date: form.end_date || null,
      category: form.category, description: form.description.trim() || null,
      turmas: form.turmas,
      plan: Object.fromEntries(involved.map(t => [t, (form.plan[t] || '').trim()]).filter(([, v]) => v)),
    };
    const { error } = form.id
      ? await supabase.from('agenda_events').update(payload).eq('id', form.id)
      : await supabase.from('agenda_events').insert([payload]);
    setSaving(false);
    if (error) { alert('Não foi possível salvar. ' + SQL_HINT + '\n\n' + error.message); return; }
    setForm(null); load();
  }

  async function remove(id: string) {
    if (!confirm('Excluir este compromisso da agenda?')) return;
    const { error } = await supabase.from('agenda_events').delete().eq('id', id);
    if (error) alert('Não foi possível excluir: ' + error.message);
    load();
  }

  async function setClosed(value: boolean) {
    const emptyMonths = countByMonth.map((n, i) => n ? '' : monthName(i + 1)).filter(Boolean);
    const question = value
      ? `Fechar a programação de ${year} com ${allOfYear.length} compromissos?${emptyMonths.length ? `\n\nMeses ainda sem programação: ${emptyMonths.join(', ')}.` : ''}\n\nDepois de fechada, só é possível editar reabrindo.`
      : `Reabrir a programação de ${year} para edição?`;
    if (!confirm(question)) return;
    const { error } = await supabase.from('agenda_years').upsert({ year, closed: value, closed_at: value ? new Date().toISOString() : null });
    if (error) { alert('Não foi possível salvar. ' + SQL_HINT + '\n\n' + error.message); return; }
    load();
  }

  const newForm = (date = '') => ({ title: '', start_date: date, end_date: '', category: 'Evento', description: '', turmas: [], plan: {} });
  const input = 'w-full bg-white border border-rule px-3 py-2.5 outline-none focus:border-accent';
  const chip = (on: boolean) => `px-3 py-1.5 text-xs border ${on ? 'bg-ink text-paper border-ink' : 'border-rule hover:border-ink'}`;

  return (
    <div className="max-w-[1180px]">
      <header className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-ink">
        <div>
          <p className="label-mono mb-4">Programação anual{closed ? ' · fechada' : ' · em montagem'}{turma !== 'Todas' ? ` · ${turma}` : ''}</p>
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.03em]">Agenda <em className="text-accent">{year}</em></h2>
        </div>
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <div className="flex border border-ink" role="group" aria-label="Ano">
            <button onClick={() => setYear(y => y - 1)} aria-label="Ano anterior" className="px-3 py-2 hover:bg-paper-2">←</button>
            <span className="px-4 py-2 font-mono text-sm border-x border-ink">{year}</span>
            <button onClick={() => setYear(y => y + 1)} aria-label="Próximo ano" className="px-3 py-2 hover:bg-paper-2">→</button>
          </div>
          <button onClick={() => { setTab('programacao'); setTimeout(() => window.print(), 100); }} className="px-4 py-2.5 border border-ink text-sm font-medium hover:bg-paper-2">Imprimir</button>
          {canEdit && (closed
            ? <button onClick={() => setClosed(false)} className="px-4 py-2.5 border border-ink text-sm font-medium hover:bg-paper-2">Reabrir ano</button>
            : <button onClick={() => setClosed(true)} disabled={!allOfYear.length} className="px-4 py-2.5 bg-ink text-paper text-sm font-medium hover:bg-accent disabled:opacity-40">Fechar programação</button>)}
          {editable && <button onClick={() => setForm(newForm())} className="px-4 py-2.5 bg-accent text-white text-sm font-medium hover:bg-accent-deep">Novo compromisso</button>}
        </div>
      </header>

      {loadError && <p role="alert" className="border-l-2 border-[#B3382F] bg-[#F3E0DC] text-[#8F2A22] px-4 py-3 text-sm mt-6">{loadError}</p>}

      <div className="print:hidden">
        {editable && (
          <div className="flex gap-6 border-b border-rule" role="tablist">
            {([['programacao', `Programação da escola (${allOfYear.length})`], ['datas', `Datas do ano (${catalog.length})`]] as const).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`py-4 text-sm font-semibold border-b-2 -mb-px ${tab === id ? 'border-accent text-ink' : 'border-transparent text-ink-2 hover:text-ink'}`}>{label}</button>
            ))}
          </div>
        )}

        {/* Cobertura mês a mês: também funciona como filtro */}
        <div className="grid grid-cols-7 lg:grid-cols-[repeat(13,minmax(0,1fr))] border-b border-rule" role="group" aria-label="Filtrar por mês">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => (
            <button key={m} onClick={() => setMonth(m)} aria-pressed={month === m}
              className={`py-3 text-center border-r border-rule last:border-r-0 ${month === m ? 'bg-ink text-paper' : 'hover:bg-paper-2'}`}>
              <span className="block text-xs font-semibold uppercase">{m ? monthName(m).slice(0, 3) : 'Ano'}</span>
              <span className="block font-mono text-[10px] opacity-60">{m ? countByMonth[m - 1] : allOfYear.length}</span>
            </button>
          ))}
        </div>

        {canEdit && turmas.length > 0 && tab === 'programacao' && (
          <div className="flex flex-wrap gap-2 py-4" role="group" aria-label="Ver programação da turma">
            {['Todas', ...turmas].map(t => <button key={t} onClick={() => setTurma(t)} aria-pressed={turma === t} className={chip(turma === t)}>{t}</button>)}
          </div>
        )}
      </div>

      {loading && <p className="text-ink-2 text-sm py-6">Carregando…</p>}

      {tab === 'datas' && editable ? (
        <div className="pt-6 print:hidden">
          <div className="border border-ink p-5 mb-6 bg-white sticky top-0 z-10">
            <p className="label-mono mb-3">Para quais turmas? (nenhuma marcada = escola toda)</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {turmas.map(t => <button key={t} onClick={() => setTargets(x => toggle(x, t))} aria-pressed={targets.includes(t)} className={chip(targets.includes(t))}>{t}</button>)}
              {!turmas.length && <span className="text-sm text-ink-2">Cadastre as turmas no menu Turmas.</span>}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={addPicked} disabled={!picked.length || saving} className="px-5 py-2.5 bg-accent text-white text-sm font-medium hover:bg-accent-deep disabled:opacity-40">
                {saving ? 'Salvando…' : `Adicionar ${picked.length} data(s) à programação`}
              </button>
              <button onClick={() => setPicked(selectable.map(key))} className="text-sm underline underline-offset-4">Marcar todas {month ? 'do mês' : 'do ano'}</button>
              <button onClick={() => setPicked([])} className="text-sm underline underline-offset-4">Limpar</button>
            </div>
          </div>

          <ul>
            {catalogShown.map(d => {
              const added = already.has(key(d));
              return (
                <li key={key(d)} className="border-b border-rule">
                  <label className={`grid grid-cols-[1.5rem_5rem_1fr] gap-4 py-4 ${added ? 'opacity-50' : 'cursor-pointer hover:bg-paper-2'}`}>
                    <input type="checkbox" className="mt-1 w-4 h-4" disabled={added} checked={added || picked.includes(key(d))} onChange={() => setPicked(x => toggle(x, key(d)))} />
                    <span>
                      <span className="block font-mono text-sm">{fmt(d.date)}</span>
                      <span className="label-mono !text-[9.5px]">{weekday(d.date)}</span>
                    </span>
                    <span>
                      <span className="block font-semibold">{d.name} <span className="label-mono ml-2">{d.kind}{added ? ' · já na programação' : ''}</span></span>
                      <span className="block text-sm text-ink-2 mt-1"><strong>Infantil:</strong> {d.infantil}</span>
                      <span className="block text-sm text-ink-2"><strong>Fundamental:</strong> {d.fundamental}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-ink-2 py-4">Feriados de Salvador/BA. Confira o calendário oficial do ano antes de fechar a programação.</p>
        </div>
      ) : (
        <div>
          {!loading && visible.length === 0 && (
            <p className="py-12 text-ink-2">Nenhum compromisso {month ? `em ${monthName(month)}` : `em ${year}`}.{editable ? ' Abra "Datas do ano" para marcar as datas que a escola vai trabalhar.' : ''}</p>
          )}
          {Object.keys(byMonth).map(Number).sort((a, b) => a - b).map(m => (
            <section key={m} className="grid md:grid-cols-[10rem_1fr] gap-x-10 py-8 border-b border-ink" aria-labelledby={`m${m}`}>
              <h3 id={`m${m}`} className="font-display text-3xl capitalize">{monthName(m)}</h3>
              <ul>
                {byMonth[m].map(ev => {
                  const past = (ev.end_date || ev.start_date) < today;
                  const plan = Object.entries(ev.plan || {}).filter(([t]) => turma === 'Todas' || t === turma);
                  return (
                    <li key={ev.id} className={`grid grid-cols-[5.5rem_1fr_auto] gap-4 py-4 border-b border-rule first:pt-0 break-inside-avoid ${past ? 'opacity-60 print:opacity-100' : ''}`}>
                      <div>
                        <p className="font-mono text-sm">{fmt(ev.start_date)}{ev.end_date ? ` – ${fmt(ev.end_date)}` : ''}</p>
                        <p className="label-mono !text-[9.5px] mt-1">{weekday(ev.start_date)}</p>
                      </div>
                      <div>
                        <p className="font-semibold">{ev.title}</p>
                        {ev.description && <p className="text-sm text-ink-2 mt-1 max-w-[70ch]">{ev.description}</p>}
                        {plan.length > 0 && (
                          <dl className="mt-2 space-y-1">
                            {plan.map(([t, what]) => (
                              <div key={t} className="grid grid-cols-[5rem_1fr] gap-3 text-sm"><dt className="label-mono pt-0.5">{t}</dt><dd>{what}</dd></div>
                            ))}
                          </dl>
                        )}
                        <p className="label-mono mt-2 flex items-center gap-2">
                          <span aria-hidden className="inline-block w-2 h-2" style={{ background: CAT_COLOR[ev.category] || '#2B4BC4' }} />
                          {ev.category} · {ev.turmas?.length ? ev.turmas.join(', ') : 'Escola toda'}
                        </p>
                      </div>
                      {editable ? (
                        <div className="flex gap-3 label-mono self-start print:hidden">
                          <button onClick={() => setForm({ ...ev, end_date: ev.end_date || '', description: ev.description || '', turmas: ev.turmas || [], plan: ev.plan || {} })} className="underline underline-offset-4 hover:text-accent">Editar</button>
                          <button onClick={() => remove(ev.id)} className="underline underline-offset-4 hover:text-[#8F2A22]">Excluir</button>
                        </div>
                      ) : <span />}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {form && (
        <div className="fixed inset-0 bg-ink/70 z-[100] flex items-center justify-center p-4 print:hidden" role="dialog" aria-modal="true" aria-label="Compromisso">
          <form onSubmit={save} className="bg-paper w-full max-w-2xl p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <h3 className="font-display text-3xl">{form.id ? 'Editar compromisso' : 'Novo compromisso'}</h3>
            <div>
              <label htmlFor="ag-t" className="label-mono">Título</label>
              <input id="ag-t" required className={input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Ex.: Reunião de pais e mestres" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><label htmlFor="ag-s" className="label-mono">Data inicial</label>
                <input id="ag-s" required type="date" className={input} value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} /></div>
              <div><label htmlFor="ag-e" className="label-mono">Data final</label>
                <input id="ag-e" type="date" className={input} value={form.end_date} min={form.start_date} onChange={e => setForm({ ...form, end_date: e.target.value })} /></div>
              <div><label htmlFor="ag-c" className="label-mono">Categoria</label>
                <select id="ag-c" className={input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select></div>
            </div>
            <div>
              <label htmlFor="ag-d" className="label-mono">Detalhes gerais</label>
              <textarea id="ag-d" rows={2} className={input} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <p className="label-mono mb-2">Turmas participantes (nenhuma marcada = escola toda)</p>
              <div className="flex flex-wrap gap-2">
                {turmas.map(t => <button type="button" key={t} onClick={() => setForm({ ...form, turmas: toggle(form.turmas, t) })} aria-pressed={form.turmas.includes(t)} className={chip(form.turmas.includes(t))}>{t}</button>)}
              </div>
            </div>
            {turmas.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="label-mono mb-2">O que cada turma vai fazer</legend>
                {(form.turmas.length ? form.turmas : turmas).map((t: string) => (
                  <div key={t} className="grid grid-cols-[5rem_1fr] gap-3 items-start">
                    <label htmlFor={`pl-${t}`} className="label-mono pt-3">{t}</label>
                    <textarea id={`pl-${t}`} rows={2} className={input} value={form.plan[t] || ''} onChange={e => setForm({ ...form, plan: { ...form.plan, [t]: e.target.value } })} />
                  </div>
                ))}
              </fieldset>
            )}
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
