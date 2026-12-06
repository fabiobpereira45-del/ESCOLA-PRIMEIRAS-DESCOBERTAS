import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  BookOpen, Users, CheckCircle2, AlertCircle, Clock,
  Edit3, Trash2, ChevronRight, ArrowLeft, FileText, Printer, Award, Download
} from 'lucide-react';

interface StudentGrade {
  id?: string;
  student_id: string;
  subject: string;
  period: string;
  value: number | null;
}

import { User } from '../types';

interface Student {
  id: string;
  name: string;
  turma: string;
  grade?: string;
  photo_url?: string;
}

interface ClassItem {
  id: string;
  name: string;
  color?: string;
  border?: string;
  icon?: string;
  teacher?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const PERIODS = ['1º Bimestre', '2º Bimestre', '3º Bimestre', '4º Bimestre'];

const DEFAULT_SUBJECTS = [
  'Português', 'Matemática', 'Ciências', 'História',
  'Geografia', 'Artes', 'Educação Física', 'Inglês',
];

const FALLBACK_COLORS = [
  { bg: '#F3E6DF', border: '#B5532F', text: '#9A4224', icon: '🐣' },
  { bg: '#E4E8F6', border: '#2B4BC4', text: '#1F3A9E', icon: '🐥' },
  { bg: '#F6F0DA', border: '#B88A1E', text: '#7A5A10', icon: '🦁' },
  { bg: '#E3EBE1', border: '#4F7F5E', text: '#2F5D3F', icon: '🐸' },
  { bg: '#F3E0DC', border: '#B3382F', text: '#8F2A22', icon: '🐞' },
  { bg: '#E8E6EE', border: '#A9A6BE', text: '#4A4668', icon: '🦋' },
  { bg: '#E0EADF', border: '#7FA59A', text: '#2F5D3F', icon: '🦖' },
  { bg: '#F6F0DA', border: '#D9B04A', text: '#7A4E10', icon: '🦅' },
];

function getColor(cls: ClassItem, idx: number) {
  const fb = FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
  return {
    bg:     cls.color  ? cls.color + '22'  : fb.bg,
    border: cls.border ? cls.border        : fb.border,
    text:   cls.border ? cls.border        : fb.text,
    icon:   cls.icon   ? cls.icon          : fb.icon,
  };
}

function gradeStatus(v: number | null) {
  if (v === null) return { label: 'Pendente', color: '#767A85', icon: Clock };
  if (v >= 7) return { label: 'Aprovado', color: '#2F5D3F', icon: CheckCircle2 };
  return { label: 'Atenção', color: '#9A4224', icon: AlertCircle };
}

function avg(grades: (number | null)[]) {
  const vals = grades.filter((v): v is number => v !== null);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

// ─── GradeCell ───────────────────────────────────────────────────────────────
function GradeCell({ value, onChange, saving }: {
  value: number | null;
  onChange: (v: number | null) => void;
  saving: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const open = () => { setDraft(value !== null ? String(value) : ''); setEditing(true); };
  const commit = () => {
    const n = parseFloat(draft);
    onChange(isNaN(n) ? null : Math.min(10, Math.max(0, n)));
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        autoFocus type="number" min={0} max={10} step={0.1}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
        className="w-20 text-center font-semibold text-[#14192B] bg-[#ECE8DE] border border-[#2B4BC4] rounded-sm px-1 py-2 outline-none"
      />
    );
  }

  return (
    <button
      onClick={open} disabled={saving}
      className={`w-20 h-10 rounded-sm font-semibold text-sm border transition-all  flex items-center justify-center gap-1
        ${value === null
          ? 'bg-gray-100 border-gray-300 text-gray-400 hover:border-[#2B4BC4]'
          : value >= 7
            ? 'bg-[#E3EBE1] border-[#4F7F5E] text-[#2F5D3F]'
            : 'bg-[#F3E0DC] border-[#B3382F] text-[#8F2A22]'
        }`}
    >
      {value !== null ? value.toFixed(1) : <Edit3 className="w-3 h-3" />}
    </button>
  );
}

// ─── Step 1: Turma List ───────────────────────────────────────────────────────
function TurmaStep({ classes, students, onSelect }: {
  classes: ClassItem[];
  students: Student[];
  onSelect: (c: ClassItem) => void;
}) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-4xl font-semibold text-[#14192B]">Notas por Turma </h2>
        <p className="text-[#5B5F6B] font-bold mt-1">Selecione a turma para lançar as notas</p>
      </div>

      {classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <BookOpen className="w-16 h-16 text-[#C9C6BB]" />
          <p className="font-semibold text-[#8A8D96] text-xl">Nenhuma turma cadastrada</p>
          <p className="text-[#C9C6BB] font-bold text-sm">Cadastre turmas no menu Turmas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls, idx) => {
            const c = getColor(cls, idx);
            const count = students.filter(s => s.turma === cls.name).length;
            return (
              <button
                key={cls.id}
                onClick={() => onSelect(cls)}
                className="group rounded-sm border p-8 shadow-sm flex items-center gap-5  transition-all text-left"
                style={{ backgroundColor: c.bg, borderColor: c.border }}
              >
                <div className="flex-1">
                  <h3 className="text-2xl font-semibold" style={{ color: c.text }}>{cls.name}</h3>
                  <p className="text-sm font-bold mt-1" style={{ color: c.text + 'aa' }}>
                    {count} aluno{count !== 1 ? 's' : ''}
                    {cls.teacher ? ` • ${cls.teacher}` : ''}
                  </p>
                </div>
                <ChevronRight className="w-6 h-6" style={{ color: c.border }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Step 2: Subject List ─────────────────────────────────────────────────────
function SubjectStep({ cls, idx, subjects, grades, students, onSelect, onBack }: {
  cls: ClassItem;
  idx: number;
  subjects: string[];
  grades: StudentGrade[];
  students: Student[];
  onSelect: (s: string) => void;
  onBack: () => void;
}) {
  const c = getColor(cls, idx);
  const turmaStudents = students.filter(s => s.turma === cls.name);
  const subjectIcons = ['', '', '', '', '', '', '', '', '', ''];

  function pct(sub: string) {
    const total = turmaStudents.length * PERIODS.length;
    const filled = grades.filter(g =>
      g.subject === sub &&
      turmaStudents.some(s => s.id === g.student_id) &&
      g.value !== null
    ).length;
    return total > 0 ? Math.round((filled / total) * 100) : 0;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white border border-[#2B4BC4] rounded-sm hover:bg-[#ECE8DE] transition">
          <ArrowLeft className="w-5 h-5 text-[#1F3A9E]" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-semibold" style={{ color: c.text }}>{cls.name}</h2>
            <span className="text-[#8A8D96] font-bold text-sm">— {turmaStudents.length} aluno{turmaStudents.length !== 1 ? 's' : ''}</span>
          </div>
          <p className="text-[#5B5F6B] font-bold">Selecione a disciplina</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {subjects.map((sub, i) => {
          const p = pct(sub);
          return (
            <button
              key={sub}
              onClick={() => onSelect(sub)}
              className="group bg-white rounded-sm border border-[#ECE8DE] p-6 shadow-md hover:border-[#2B4BC4] hover:shadow-sm  transition-all text-left flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{subjectIcons[i % subjectIcons.length]}</span>
                <ChevronRight className="w-5 h-5 text-[#8A8D96] group-hover:text-[#1F3A9E]" />
              </div>
              <div>
                <h3 className="font-semibold text-[#14192B] text-lg">{sub}</h3>
                <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all"
                    style={{ width: `${p}%`, backgroundColor: p === 100 ? '#4F7F5E' : '#2B4BC4' }} />
                </div>
                <p className="text-xs font-bold text-[#8A8D96] mt-1">{p}% preenchido</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Step 4: Boletim View ────────────────────────────────────────────────────
function BoletimView({
  student,
  allGrades,
  subjects,
  onBack,
  cls,
  idx
}: {
  student: Student;
  allGrades: StudentGrade[];
  subjects: string[];
  onBack: () => void;
  cls: ClassItem;
  idx: number;
}) {
  const c = getColor(cls, idx);

  const getGrade = (subject: string, period: string) => {
    return allGrades.find(g => g.student_id === student.id && g.subject === subject && g.period === period)?.value ?? null;
  };

  const getSubjectAverage = (subject: string) => {
    const grades = PERIODS.map(p => getGrade(subject, p));
    return avg(grades);
  };

  const overallAverage = avg(subjects.map(s => getSubjectAverage(s)));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-white border border-[#2B4BC4] rounded-sm hover:bg-[#ECE8DE] transition shadow-sm">
            <ArrowLeft className="w-5 h-5 text-[#1F3A9E]" />
          </button>
          <div>
            <h2 className="text-3xl font-semibold text-[#14192B]">Boletim Escolar</h2>
            <p className="text-[#5B5F6B] font-bold">Registro de desempenho acadêmico</p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="px-6 py-3 bg-[#2B4BC4] text-white rounded-sm font-semibold border-b border-[#1F3A9E] shadow-sm flex items-center gap-2  transition-all"
        >
          <Printer className="w-5 h-5" />
          IMPRIMIR
        </button>
      </div>

      <div className="bg-white rounded-sm border shadow-sm overflow-hidden print:border-0 print:shadow-none" style={{ borderColor: c.border }}>
        {/* Report Card Header */}
        <div className="p-8 border-b border-dashed" style={{ borderColor: c.border, backgroundColor: c.bg }}>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-32 h-32 rounded-sm border border-white shadow-sm overflow-hidden bg-white shrink-0">
              {student.photo_url ? (
                <img src={student.photo_url} alt={student.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-semibold" style={{ color: c.text }}>
                  {student.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                <span className="px-4 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-white" style={{ backgroundColor: c.border }}>
                  {cls.name}
                </span>
                <span className="text-sm font-bold text-[#767A85]">Ano Letivo 2026</span>
              </div>
              <h1 className="text-4xl font-semibold text-[#2A2E3A] mb-1">{student.name}</h1>
              <p className="font-bold text-[#5B5F6B] flex items-center justify-center md:justify-start gap-2">
                <Award className="w-4 h-4 text-[#B88A1E]" />
                Escola Primeiras Descobertas
              </p>
            </div>
            <div className="hidden lg:block text-right">
              <div className="p-4 bg-white/60 rounded-sm border border-white shadow-inner">
                <p className="text-[10px] font-semibold uppercase text-[#767A85]">Média Geral</p>
                <p className="text-4xl font-semibold" style={{ color: overallAverage && overallAverage >= 7 ? '#2F5D3F' : '#9A4224' }}>
                  {overallAverage ? overallAverage.toFixed(1) : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Grades Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-8 py-5 text-left font-semibold text-[#5B5F6B] uppercase text-xs tracking-wider">Disciplina</th>
                {PERIODS.map(p => (
                  <th key={p} className="px-4 py-5 text-center font-semibold text-[#5B5F6B] uppercase text-xs tracking-wider w-24">
                    {p.split(' ')[0]}
                  </th>
                ))}
                <th className="px-8 py-5 text-center font-semibold text-[#14192B] uppercase text-xs tracking-wider w-32 bg-[#ECE8DE]/30">Média</th>
                <th className="px-8 py-5 text-center font-semibold text-[#5B5F6B] uppercase text-xs tracking-wider">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {subjects.map((sub, i) => {
                const subAvg = getSubjectAverage(sub);
                const status = gradeStatus(subAvg);
                const StatusIcon = status.icon;

                return (
                  <tr key={sub} className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'} hover:bg-[#ECE8DE]/10 transition-colors`}>
                    <td className="px-8 py-5 font-bold text-[#2A2E3A]">{sub}</td>
                    {PERIODS.map(p => {
                      const val = getGrade(sub, p);
                      return (
                        <td key={p} className="px-4 py-5 text-center font-semibold">
                          <span className={val !== null ? (val >= 7 ? 'text-[#2F5D3F]' : 'text-[#9A4224]') : 'text-gray-300'}>
                            {val !== null ? val.toFixed(1) : '—'}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-8 py-5 text-center font-semibold text-lg bg-[#ECE8DE]/20">
                      <span style={{ color: status.color }}>
                        {subAvg !== null ? subAvg.toFixed(1) : '—'}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center justify-center gap-2">
                        <div className="px-4 py-1.5 rounded-full flex items-center gap-2 border" style={{ borderColor: status.color + '40', backgroundColor: status.color + '10' }}>
                          <StatusIcon className="w-3 h-3" style={{ color: status.color }} />
                          <span className="text-[10px] font-semibold uppercase" style={{ color: status.color }}>{status.label}</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="p-10 bg-gray-50 border-t border-dashed" style={{ borderColor: c.border }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase text-[#767A85]">Observações</h4>
              <div className="h-24 bg-white rounded-sm border border-gray-200 p-4 text-sm text-gray-400">
                Espaço para comentários do professor...
              </div>
            </div>
            <div className="space-y-6 flex flex-col justify-end">
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <span className="font-bold text-[#5B5F6B]">Dias Letivos:</span>
                <span className="font-semibold text-[#2A2E3A]">200</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <span className="font-bold text-[#5B5F6B]">Faltas Totais:</span>
                <span className="font-semibold text-[#9A4224]">0</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-48 border-b border-[#2A2E3A] pt-12"></div>
              <p className="text-xs font-semibold uppercase text-[#2A2E3A]">Assinatura da Coordenação</p>
              <p className="text-[9px] text-[#767A85]">Documento gerado em {new Date().toLocaleDateString('pt-BR')}</p>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .print-content, .print-content * { visibility: visible; }
          .print-content { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      ` }} />
    </div>
  );
}

// ─── Step 3: Grade Entry ──────────────────────────────────────────────────────
function GradeEntry({ cls, idx, subject, students, allGrades, onSave, onDelete, onBack, onViewBoletim, saving }: {
  cls: ClassItem;
  idx: number;
  subject: string;
  students: Student[];
  allGrades: StudentGrade[];
  onSave: (g: StudentGrade) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onBack: () => void;
  onViewBoletim: (s: Student) => void;
  saving: boolean;
}) {
  const [activePeriod, setActivePeriod] = useState(PERIODS[0]);
  const [saveMsg, setSaveMsg] = useState('');
  const c = getColor(cls, idx);
  const turmaStudents = students.filter(s => s.turma === cls.name);

  function getGrade(studentId: string, period: string) {
    return allGrades.find(g => g.student_id === studentId && g.subject === subject && g.period === period) ?? null;
  }

  async function handleChange(student: Student, value: number | null) {
    const existing = getGrade(student.id, activePeriod);
    await onSave({ id: existing?.id, student_id: student.id, subject, period: activePeriod, value });
    setSaveMsg(' Salvo!');
    setTimeout(() => setSaveMsg(''), 1800);
  }

  async function handleDelete(student: Student) {
    const existing = getGrade(student.id, activePeriod);
    if (existing?.id) {
      await onDelete(existing.id);
      setSaveMsg(' Removido!');
      setTimeout(() => setSaveMsg(''), 1800);
    }
  }

  const periodVals = turmaStudents.map(s => getGrade(s.id, activePeriod)?.value ?? null);
  const classAvg = avg(periodVals);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-white border border-[#2B4BC4] rounded-sm hover:bg-[#ECE8DE] transition">
            <ArrowLeft className="w-5 h-5 text-[#1F3A9E]" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-2xl font-semibold" style={{ color: c.text }}>{cls.name}</h2>
              <span className="text-[#8A8D96]">›</span>
              <span className="text-2xl font-semibold text-[#14192B]">{subject}</span>
            </div>
            <p className="text-[#5B5F6B] font-bold text-sm">
              {turmaStudents.length} aluno{turmaStudents.length !== 1 ? 's' : ''}
              {classAvg !== null && (
                <span className="ml-2">• Média: <span className="font-semibold" style={{ color: classAvg >= 7 ? '#2F5D3F' : '#9A4224' }}>{classAvg.toFixed(1)}</span></span>
              )}
            </p>
          </div>
        </div>
        {saveMsg && (
          <span className="text-sm font-semibold px-4 py-2 bg-white rounded-sm shadow border border-[#2B4BC4] text-[#1F3A9E] ">
            {saveMsg}
          </span>
        )}
      </div>

      {/* Period Tabs */}
      <div className="flex gap-2 flex-wrap">
        {PERIODS.map(p => (
          <button key={p} onClick={() => setActivePeriod(p)}
            className={`px-5 py-2 rounded-sm font-semibold text-sm border transition-all
              ${activePeriod === p ? 'text-white shadow-sm' : 'bg-white text-[#767A85] border-[#ECE8DE] hover:border-[#2B4BC4]'}`}
            style={activePeriod === p ? { backgroundColor: c.border, borderColor: c.border } : {}}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Table */}
      {turmaStudents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Users className="w-16 h-16 text-[#C9C6BB]" />
          <p className="font-semibold text-[#8A8D96] text-xl">Nenhum aluno nesta turma</p>
          <p className="text-[#C9C6BB] text-sm font-bold">Vincule alunos à turma "{cls.name}" no cadastro de Alunos</p>
        </div>
      ) : (
        <div className="bg-white rounded-sm border shadow-sm overflow-hidden" style={{ borderColor: c.border }}>
          <div className="p-4 flex items-center gap-3" style={{ backgroundColor: c.bg }}>
            <span className="font-semibold text-lg" style={{ color: c.text }}>{activePeriod}</span>
            <span className="text-sm font-bold text-[#767A85] ml-2">— clique para editar</span>
          </div>

          <div className="divide-y divide-gray-50">
            {turmaStudents.map((student, i) => {
              const g = getGrade(student.id, activePeriod);
              const status = gradeStatus(g?.value ?? null);
              const StatusIcon = status.icon;
              return (
                <div key={student.id}
                  className={`flex items-center gap-4 px-6 py-4 hover:bg-[#ECE8DE]/20 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}
                >
                  <div className="w-10 h-10 rounded-full border flex items-center justify-center text-sm font-semibold shrink-0 overflow-hidden"
                    style={{ borderColor: c.border, backgroundColor: c.bg, color: c.text }}>
                    {student.photo_url
                      ? <img src={student.photo_url} alt="" className="w-full h-full object-cover" />
                      : student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#2A2E3A] truncate">{student.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <StatusIcon className="w-3 h-3" style={{ color: status.color }} />
                      <span className="text-[10px] font-semibold uppercase" style={{ color: status.color }}>{status.label}</span>
                    </div>
                  </div>
                  <GradeCell value={g?.value ?? null} onChange={v => handleChange(student, v)} saving={saving} />
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onViewBoletim(student)}
                      className="p-2 text-[#2B4BC4] hover:text-[#1F3A9E] hover:bg-[#ECE8DE] rounded-sm transition-all"
                      title="Ver Boletim Completo"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                    {g?.id && (
                      <button onClick={() => handleDelete(student)} disabled={saving}
                        className="p-2 text-[#D9A9A2] hover:text-[#8F2A22] hover:bg-[#F3E0DC] rounded-sm transition-all" title="Remover nota">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer stats */}
          <div className="px-6 py-4 border-t-2 flex flex-wrap gap-6" style={{ borderColor: c.border + '40', backgroundColor: c.bg }}>
            {[
              { label: 'Média', val: classAvg !== null ? classAvg.toFixed(1) : '—', color: classAvg !== null ? (classAvg >= 7 ? '#2F5D3F' : '#9A4224') : '#767A85' },
              { label: 'Preenchidos', val: `${periodVals.filter(v => v !== null).length}/${turmaStudents.length}`, color: '#1F3A9E' },
              { label: 'Aprovados', val: String(periodVals.filter(v => v !== null && v >= 7).length), color: '#2F5D3F' },
              { label: 'Em Atenção', val: String(periodVals.filter(v => v !== null && v < 7).length), color: '#9A4224' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-xs font-semibold uppercase text-[#767A85]">{stat.label}</p>
                <p className="text-2xl font-semibold" style={{ color: stat.color }}>{stat.val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
type Step = 'turma' | 'subject' | 'grades' | 'boletim';

export default function GradesView({ currentUser }: { currentUser: User }) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<StudentGrade[]>([]);
  const [subjects, setSubjects] = useState<string[]>(DEFAULT_SUBJECTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [step, setStep] = useState<Step>('turma');
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [selectedClassIdx, setSelectedClassIdx] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const { data: cls } = await supabase.from('classes').select('*').order('name');
      if (cls) setClasses(cls as ClassItem[]);

      const { data: stu } = await supabase.from('students').select('id, name, turma, grade, photo_url').order('name');
      if (stu) setStudents(stu as Student[]);

      const { data: grd } = await supabase.from('student_grades').select('*');
      if (grd) setGrades(grd as StudentGrade[]);

      const { data: sub } = await supabase.from('subjects').select('name');
      if (sub && sub.length > 0) setSubjects(sub.map((s: any) => s.name));

      if (currentUser.role === 'student' && currentUser.studentId) {
        const studentObj = stu?.find(s => s.id === currentUser.studentId);
        const classObj = cls?.find(c => c.name === studentObj?.turma);
        if (studentObj && classObj) {
          setSelectedStudent(studentObj as any);
          setSelectedClass(classObj as any);
          setSelectedClassIdx(cls?.indexOf(classObj) ?? 0);
          setStep('boletim');
        }
      }

      setLoading(false);
    }
    load();
  }, []);

  const handleSave = async (grade: StudentGrade) => {
    setSaving(true);
    try {
      if (grade.id) {
        const { error } = await supabase.from('student_grades').update({ value: grade.value }).eq('id', grade.id);
        if (!error) setGrades(prev => prev.map(g => g.id === grade.id ? { ...g, value: grade.value } : g));
      } else {
        const { data, error } = await supabase
          .from('student_grades')
          .insert({ student_id: grade.student_id, subject: grade.subject, period: grade.period, value: grade.value })
          .select().single();
        if (!error && data) setGrades(prev => [...prev, data as StudentGrade]);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      const { error } = await supabase.from('student_grades').delete().eq('id', id);
      if (!error) setGrades(prev => prev.filter(g => g.id !== id));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-6">
        <div className="w-16 h-16 border border-[#2B4BC4] border-t-transparent rounded-full animate-spin" />
        <p className="font-semibold text-[#1F3A9E] text-lg">Carregando notas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      {step !== 'turma' && (
        <div className="flex items-center gap-2 text-sm font-bold text-[#767A85]">
          <button onClick={() => { setStep('turma'); setSelectedClass(null); setSelectedSubject(''); }}
 className="hover:text-[#1F3A9E] transition-colors">Turmas</button>
          {selectedClass && (
            <>
              <ChevronRight className="w-4 h-4" />
              <button onClick={() => { setStep('subject'); setSelectedSubject(''); }}
 className="hover:text-[#1F3A9E] transition-colors">{selectedClass.name}</button>
            </>
          )}
          {selectedSubject && (
            <>
              <ChevronRight className="w-4 h-4" />
              <button onClick={() => { setStep('grades'); setSelectedStudent(null); }}
 className="hover:text-[#1F3A9E] transition-colors">{selectedSubject}</button>
            </>
          )}
          {selectedStudent && (
            <>
              <ChevronRight className="w-4 h-4" />
              <span className="text-[#1F3A9E]">Boletim: {selectedStudent.name}</span>
            </>
          )}
        </div>
      )}

      {step === 'turma' && (
        <TurmaStep
          classes={classes}
          students={students}
          onSelect={(cls) => {
            const idx = classes.findIndex(c => c.id === cls.id);
            setSelectedClass(cls);
            setSelectedClassIdx(idx);
            setStep('subject');
          }}
        />
      )}

      {step === 'subject' && selectedClass && (
        <SubjectStep
          cls={selectedClass}
          idx={selectedClassIdx}
          subjects={subjects}
          grades={grades}
          students={students}
          onSelect={s => { setSelectedSubject(s); setStep('grades'); }}
          onBack={() => { setStep('turma'); setSelectedClass(null); }}
        />
      )}

      {step === 'grades' && selectedClass && (
        <GradeEntry
          cls={selectedClass}
          idx={selectedClassIdx}
          subject={selectedSubject}
          students={students}
          allGrades={grades}
          onSave={handleSave}
          onDelete={handleDelete}
          onBack={() => { setStep('subject'); setSelectedSubject(''); }}
          onViewBoletim={(s) => { setSelectedStudent(s); setStep('boletim'); }}
          saving={saving}
        />
      )}

      {step === 'boletim' && selectedClass && selectedStudent && (
        <div className="print-content">
          <BoletimView
            student={selectedStudent}
            allGrades={grades}
            subjects={subjects}
            cls={selectedClass}
            idx={selectedClassIdx}
            onBack={() => { setStep('grades'); setSelectedStudent(null); }}
          />
        </div>
      )}
    </div>
  );
}
