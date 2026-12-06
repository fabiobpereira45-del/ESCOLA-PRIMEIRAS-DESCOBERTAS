import { useState, useEffect } from 'react';
import { 
  DollarSign, FileText, Download, CheckCircle2, AlertCircle, Clock, 
  Printer, X, TrendingUp, TrendingDown, Wallet, Users, Package, 
  Plus, Calendar, ChevronRight, Calculator, Search, Filter, Percent
} from 'lucide-react';
import { FinancialRecord, Student, Teacher, Expense, Payroll, Class } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';

import { User } from '../types';

interface FinanceViewProps {
  records: FinancialRecord[];
  setRecords: (r: FinancialRecord[]) => void;
  students: Student[];
  teachers: Teacher[];
  classes: Class[];
  currentUser: User;
}

export default function FinanceView({ records, setRecords, students, teachers, classes, currentUser }: FinanceViewProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'incomes' | 'expenses' | 'payroll' | 'student_panel'>('dashboard');
  const [selectedDoc, setSelectedDoc] = useState<{ type: string; record: any } | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initialize for student
  useEffect(() => {
    if (currentUser.role === 'student' && currentUser.studentId) {
      setActiveTab('student_panel');
      setSelectedStudentId(currentUser.studentId);
    }
  }, [currentUser]);

  // Filtros para Painel do Aluno
  const [selectedTurma, setSelectedTurma] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentStatement, setStudentStatement] = useState<FinancialRecord[]>([]);

  // Load additional data
  useEffect(() => {
    async function loadFinanceData() {
      const { data: expData } = await supabase.from('expenses').select('*').order('due_date', { ascending: false });
      if (expData) setExpenses(expData as any);

      const { data: payData } = await supabase.from('payroll').select('*').order('reference_month', { ascending: false });
      if (payData) setPayrolls(payData as any);
    }
    loadFinanceData();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      const studentRecords = records.filter(r => r.studentId === selectedStudentId);
      setStudentStatement(studentRecords.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
    } else {
      setStudentStatement([]);
    }
  }, [selectedStudentId, records]);

  const totalIncomes = records.filter(r => r.status === 'paid').reduce((acc, curr) => acc + (curr.amount - (curr.discount || 0)), 0);
  const pendingIncomes = records.filter(r => r.status !== 'paid').reduce((acc, curr) => acc + (curr.amount - (curr.discount || 0)), 0);
  const totalExpenses = expenses.filter(e => e.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
  const ebitda = totalIncomes - totalExpenses;

  const handleGenerateTuition = async () => {
    if (!confirm('Deseja gerar as mensalidades de todos os alunos para o próximo mês?')) return;
    
    setIsGenerating(true);
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const dueDate = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-10`;

    const newRecords = students.map(student => {
      const studentClass = classes.find(c => c.name === student.turma);
      return {
        student_id: student.id,
        type: 'tuition',
        amount: studentClass?.tuitionFee || 850.00,
        due_date: dueDate,
        status: 'pending'
      };
    });

    try {
      const { data, error } = await supabase.from('financial_records').insert(newRecords).select();
      if (error) throw error;
      if (data) {
        setRecords([...records, ...data as any]);
        alert('Mensalidades geradas com sucesso! ');
      }
    } catch (error: any) {
      alert('Erro ao gerar mensalidades: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const markAsPaid = async (id: string, table: string = 'financial_records') => {
    const { error } = await supabase.from(table).update({ status: 'paid' }).eq('id', id);
    if (!error) {
      if (table === 'financial_records') {
        setRecords(records.map(r => r.id === id ? { ...r, status: 'paid' } : r));
      } else if (table === 'expenses') {
        setExpenses(expenses.map(e => e.id === id ? { ...e, status: 'paid' } : e));
      }
      alert('Pagamento registrado com sucesso! ');
    }
  };

  const applyDiscount = async (record: FinancialRecord) => {
    const discountStr = prompt(`Informe o valor do desconto para esta mensalidade (Valor atual: R$ ${record.amount.toFixed(2)}):`, "0");
    if (discountStr === null) return;
    const discount = parseFloat(discountStr);
    if (isNaN(discount)) return;

    const { error } = await supabase.from('financial_records').update({ discount }).eq('id', record.id);
    if (!error) {
      setRecords(records.map(r => r.id === record.id ? { ...r, discount } : r));
      alert('Desconto aplicado com sucesso! ');
    }
  };

  const filteredStudents = students.filter(s => !selectedTurma || s.turma === selectedTurma);

  return (
    <div className="space-y-10">
      {/* Header com Tabs */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Gestão Financeira </h2>
          {currentUser.role !== 'student' && (
            <div className="flex flex-wrap gap-2 mt-4">
              {(['dashboard', 'incomes', 'expenses', 'payroll', 'student_panel'] as const).map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 rounded-full font-semibold text-xs uppercase tracking-widest transition-all ${
                    activeTab === tab 
                      ? 'bg-[#2B4BC4] text-white shadow-sm scale-105' 
                      : 'bg-white text-gray-400 hover:text-[#2B4BC4]'
                  }`}
                >
                  {tab === 'dashboard' ? 'Visão Geral' : 
                   tab === 'incomes' ? 'Receitas' : 
                   tab === 'expenses' ? 'Despesas' : 
                   tab === 'payroll' ? 'Folha' : 'Painel do Aluno'}
                </button>
              ))}
            </div>
          )}
        </div>
        {currentUser.role !== 'student' && (
          <div className="flex gap-3">
            <button 
              onClick={handleGenerateTuition}
              disabled={isGenerating}
              className="px-6 py-4 bg-[#5E5A7A] text-white rounded-sm font-semibold border-b border-[#4A4668] shadow-sm flex items-center gap-2  transition-all"
            >
              <Calculator className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>GERAR MENSALIDADES</span>
            </button>
            <button className="px-6 py-4 bg-[#B5532F] text-white rounded-sm font-semibold border-b border-[#9A4224] shadow-sm flex items-center gap-2  transition-all">
              <Download className="w-5 h-5" />
              <span>RELATÓRIO PDF</span>
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            {/* EBITDA Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="bg-white p-6 border border-rule border-t-2 text-ink" style={{ borderTopColor: '#4F7F5E' }}>
                <div className="flex justify-between items-start mb-4">
                  <TrendingUp className="text-ink-2/50" />
                </div>
                <p className="label-mono">Receitas (Efetivadas)</p>
                <p className="font-display text-4xl mt-2 tabular-nums">R$ {totalIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-white p-6 border border-rule border-t-2 text-ink" style={{ borderTopColor: '#B3382F' }}>
                <div className="flex justify-between items-start mb-4">
                  <TrendingDown className="text-ink-2/50" />
                </div>
                <p className="label-mono">Despesas (Pagas)</p>
                <p className="font-display text-4xl mt-2 tabular-nums">R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-white p-6 border border-rule border-t-2 text-ink" style={{ borderTopColor: '#2B4BC4' }}>
                <div className="flex justify-between items-start mb-4">
                  <TrendingUp className="text-ink-2/50" />
                </div>
                <p className="label-mono">EBITDA (Saldo)</p>
                <p className="font-display text-4xl mt-2 tabular-nums">R$ {ebitda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-white p-6 border border-rule border-t-2 text-ink" style={{ borderTopColor: '#E6C35C' }}>
                <div className="flex justify-between items-start mb-4">
                  <Clock className="text-[#767A85]/30" />
                </div>
                <p className="label-mono">Inadimplência Provável</p>
                <p className="font-display text-4xl mt-2 tabular-nums">R$ {pendingIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>

            {/* EBITDA Chart Mockup */}
            <div className="bg-white p-10 rounded-sm border border-[#ECE8DE] shadow-sm">
              <h3 className="text-2xl font-semibold text-[#14192B] mb-8 flex items-center gap-3">
                <TrendingUp className="text-[#2B4BC4]" /> Projeção de Fluxo de Caixa (EBITDA)
              </h3>
              <div className="h-64 flex items-end gap-4 px-4 border-b border-[#ECE8DE]">
                {['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'].map((month, i) => (
                  <div key={month} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="w-full bg-[#ECE8DE] rounded-t-md relative overflow-hidden" style={{ height: `${40 + (i * 10)}%` }}>
                      <div className="absolute bottom-0 w-full bg-[#2B4BC4] rounded-t-md transition-all group-hover:brightness-110" style={{ height: `${60 + (Math.sin(i) * 20)}%` }} />
                    </div>
                    <span className="text-[10px] font-semibold text-[#767A85] uppercase">{month}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-xs text-[#8A8D96] font-bold text-center">Representação visual baseada nas receitas recorrentes e gastos fixos previstos.</p>
            </div>
          </motion.div>
        )}

        {activeTab === 'incomes' && (
          <motion.div 
            key="incomes"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-sm border border-[#2B4BC4] shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#ECE8DE] text-[#1F3A9E] text-xs uppercase font-semibold tracking-widest border-b border-[#2B4BC4]">
                    <th className="px-10 py-6">Aluno</th>
                    <th className="px-10 py-6">Tipo</th>
                    <th className="px-10 py-6">Valor</th>
                    <th className="px-10 py-6">Vencimento</th>
                    <th className="px-10 py-6">Status</th>
                    <th className="px-10 py-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-[#ECE8DE]">
                  {records.map(rec => {
                    const student = students.find(s => s.id === rec.studentId);
                    return (
                      <tr key={rec.id} className="hover:bg-[#F7F5EF] transition-colors">
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#ECE8DE] rounded-full flex items-center justify-center text-xl shadow-inner">
                              {student?.photoUrl ? <img src={student.photoUrl} className="w-full h-full rounded-full object-cover" /> : ''}
                            </div>
                            <span className="font-semibold text-[#14192B]">{student?.name || `Aluno #${rec.studentId}`}</span>
                          </div>
                        </td>
                        <td className="px-10 py-6 text-gray-500 font-bold capitalize">{rec.type === 'tuition' ? 'Mensalidade' : 'Taxa'}</td>
                        <td className="px-10 py-6 font-semibold text-lg">
                          <div className="flex flex-col">
                            <span>R$ {(rec.amount - (rec.discount || 0)).toFixed(2)}</span>
                            {rec.discount && <span className="text-[10px] text-red-400 line-through">R$ {rec.amount.toFixed(2)}</span>}
                          </div>
                        </td>
                        <td className="px-10 py-6 text-sm font-bold text-gray-400">{rec.dueDate}</td>
                        <td className="px-10 py-6">
                          <span className={`px-4 py-2 rounded-sm text-[10px] font-semibold uppercase border flex items-center w-fit gap-1 ${
                            rec.status === 'paid' ? 'bg-[#4F7F5E]/20 text-[#2F5D3F] border-[#4F7F5E]' :
                            rec.status === 'pending' ? 'bg-[#E6C35C]/20 text-[#9A4224] border-[#E6C35C]' :
                            'bg-[#B3382F]/20 text-[#8F2A22] border-[#B3382F]'
                          }`}>
                            {rec.status === 'paid' ? 'PAGO ' : rec.status === 'pending' ? 'PENDENTE ' : 'ATRASADO '}
                          </span>
                        </td>
                        <td className="px-10 py-6 text-right space-x-3">
                          {rec.status !== 'paid' && (
                            <button 
                              onClick={() => markAsPaid(rec.id)}
                              className="p-3 bg-[#4F7F5E] hover:brightness-110 text-white rounded-sm border-b border-[#2F5D3F] transition-all font-semibold text-[10px] shadow-md uppercase"
                            >
                              BAIXAR
                            </button>
                          )}
                          <button className="p-3 bg-[#E6C35C] hover:brightness-110 text-[#3D2F0E] rounded-sm border-b border-[#B88A1E] transition-all font-semibold text-[10px] shadow-md uppercase">PIX/ONLINE</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'student_panel' && (
          <motion.div 
            key="student_panel"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
          >
            {/* Seleção de Aluno */}
            <div className="bg-white p-8 rounded-sm border border-[#2B4BC4] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-4">Selecione a Turma</label>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2B4BC4] w-5 h-5" />
                  <select 
                    value={selectedTurma} 
                    onChange={e => { setSelectedTurma(e.target.value); setSelectedStudentId(''); }}
                    className="w-full pl-12 pr-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-semibold text-[#14192B] outline-none focus:border-[#2B4BC4] appearance-none"
                  >
                    <option value="">Todas as Turmas</option>
                    {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-4">Selecione o Aluno</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2B4BC4] w-5 h-5" />
                  <select 
                    value={selectedStudentId} 
                    onChange={e => setSelectedStudentId(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-semibold text-[#14192B] outline-none focus:border-[#2B4BC4] appearance-none"
                  >
                    <option value="">Escolha um aluno...</option>
                    {filteredStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {selectedStudentId && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <div className="bg-white rounded-sm border border-[#2B4BC4] shadow-sm overflow-hidden">
                  <div className="bg-[#ECE8DE] p-6 flex items-center justify-between border-b border-[#2B4BC4]">
                    <h3 className="text-xl font-semibold text-[#14192B] flex items-center gap-2">
                      <FileText className="w-6 h-6" /> Extrato Financeiro Anual
                    </h3>
                    <div className="flex gap-3">
                      <button className="bg-[#4F7F5E] text-white px-6 py-2 rounded-full font-semibold text-[10px] border-b border-[#2F5D3F] uppercase">DAR BAIXA EM LOTE</button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-gray-50 text-gray-400 text-[10px] uppercase font-semibold tracking-widest border-b">
                          <th className="px-10 py-4">Parcela/Vencimento</th>
                          <th className="px-10 py-4">Valor Original</th>
                          <th className="px-10 py-4">Desconto</th>
                          <th className="px-10 py-4">Valor Final</th>
                          <th className="px-10 py-4">Status</th>
                          <th className="px-10 py-4 text-right">Gerenciar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2">
                        {studentStatement.map((rec, i) => (
                          <tr key={rec.id} className="hover:bg-gray-50">
                            <td className="px-10 py-6">
                              <p className="font-semibold text-[#14192B]">{i + 1}ª Mensalidade</p>
                              <p className="text-xs font-bold text-gray-400">{new Date(rec.dueDate).toLocaleDateString('pt-BR')}</p>
                            </td>
                            <td className="px-10 py-6 font-bold text-gray-400 text-sm">R$ {rec.amount.toFixed(2)}</td>
                            <td className="px-10 py-6 font-semibold text-red-400 text-sm">
                              {rec.discount ? `- R$ ${rec.discount.toFixed(2)}` : '---'}
                            </td>
                            <td className="px-10 py-6 font-semibold text-lg text-[#14192B]">
                              R$ {(rec.amount - (rec.discount || 0)).toFixed(2)}
                            </td>
                            <td className="px-10 py-6">
                              <span className={`px-4 py-1 rounded-full text-[9px] font-semibold uppercase border ${
                                rec.status === 'paid' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-yellow-50 text-yellow-600 border-yellow-200'
                              }`}>
                                {rec.status === 'paid' ? 'PAGO' : 'PENDENTE'}
                              </span>
                            </td>
                            <td className="px-10 py-6 text-right space-x-2">
                              {rec.status !== 'paid' && (
                                <>
                                  <button onClick={() => applyDiscount(rec)} className="p-2 bg-[#5E5A7A] text-white rounded border-b border-[#4A4668] transition-all"><Percent className="w-4 h-4" /></button>
                                  <button onClick={() => markAsPaid(rec.id)} className="p-2 bg-[#4F7F5E] text-white rounded border-b border-[#2F5D3F] transition-all"><CheckCircle2 className="w-4 h-4" /></button>
                                </>
                              )}
                              <button className="p-2 bg-[#2B4BC4] text-white rounded border-b border-[#1F3A9E] transition-all"><Printer className="w-4 h-4" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {activeTab === 'expenses' && (
          <motion.div 
            key="expenses"
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-white p-6 rounded-sm border border-[#B3382F]">
               <h3 className="text-xl font-semibold text-[#8F2A22] flex items-center gap-2">
                 <Package className="w-6 h-6" /> Registro de Saídas (Compras e Serviços)
               </h3>
               <button className="bg-[#B3382F] text-white px-6 py-2 rounded-full font-semibold text-xs border-b border-[#8F2A22] flex items-center gap-2">
                 <Plus className="w-4 h-4" /> LANÇAR DESPESA
               </button>
            </div>

            <div className="bg-white rounded-sm border border-[#EBC9C3] shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#F3E0DC] text-[#8F2A22] text-xs uppercase font-semibold tracking-widest border-b border-[#EBC9C3]">
                    <th className="px-10 py-6">Descrição</th>
                    <th className="px-10 py-6">Categoria</th>
                    <th className="px-10 py-6">Valor</th>
                    <th className="px-10 py-6">Vencimento</th>
                    <th className="px-10 py-6">Status</th>
                    <th className="px-10 py-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-[#F3E0DC]">
                  {expenses.length > 0 ? expenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-[#F7EAE7] transition-colors">
                      <td className="px-10 py-6 font-semibold text-[#8F2A22]">{exp.description}</td>
                      <td className="px-10 py-6"><span className="bg-[#EBC9C3] text-[#8F2A22] px-3 py-1 rounded-full text-[10px] font-semibold uppercase">{exp.category}</span></td>
                      <td className="px-10 py-6 font-semibold">R$ {exp.amount.toFixed(2)}</td>
                      <td className="px-10 py-6 text-gray-400 font-bold">{exp.due_date}</td>
                      <td className="px-10 py-6">
                        <span className={`px-4 py-2 rounded-sm text-[10px] font-semibold uppercase border ${
                          exp.status === 'paid' ? 'bg-[#4F7F5E]/20 text-[#2F5D3F] border-[#4F7F5E]' : 'bg-[#B5532F]/20 text-[#9A4224] border-[#B5532F]'
                        }`}>
                          {exp.status === 'paid' ? 'PAGO ' : 'PENDENTE '}
                        </span>
                      </td>
                      <td className="px-10 py-6 text-right">
                        {exp.status !== 'paid' && (
                          <button onClick={() => markAsPaid(exp.id, 'expenses')} className="p-2 bg-[#4F7F5E] text-white rounded-sm font-semibold text-[10px] border-b border-[#2F5D3F]">BAIXAR</button>
                        )}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="px-10 py-20 text-center text-gray-300 font-semibold">Nenhuma despesa lançada</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'payroll' && (
          <motion.div 
            key="payroll"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-white p-6 rounded-sm border border-[#5E5A7A]">
               <h3 className="text-xl font-semibold text-[#4A4668] flex items-center gap-2">
                 <Users className="w-6 h-6" /> Folha de Pagamento (Professores)
               </h3>
               <button className="bg-[#5E5A7A] text-white px-6 py-2 rounded-full font-semibold text-xs border-b border-[#4A4668] flex items-center gap-2">
                 <Calculator className="w-4 h-4" /> GERAR FOLHA DO MÊS
               </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {teachers.map(teacher => (
                <div key={teacher.id} className="bg-white p-8 rounded-sm border border-[#E8E6EE] shadow-sm hover:border-[#5E5A7A] transition-all group">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-16 h-16 bg-[#E8E6EE] rounded-sm border border-[#5E5A7A] flex items-center justify-center text-3xl shadow-inner">
                      {teacher.photoUrl ? <img src={teacher.photoUrl} className="w-full h-full rounded-sm object-cover" /> : ''}
                    </div>
                    <div>
                      <h4 className="text-xl font-semibold text-[#3A3654]">{teacher.name}</h4>
                      <p className="text-xs text-[#5E5A7A] font-semibold uppercase tracking-widest">{teacher.subject}</p>
                    </div>
                  </div>

                  <div className="space-y-4 bg-[#EFEDF3] p-6 rounded-sm border border-dashed border-[#A9A6BE]">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-[#4A4668]">Salário Base</span>
                      <span className="font-semibold">R$ 3.500,00</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-[#4F7F5E]">Bônus/Gratif.</span>
                      <span className="font-semibold">+ R$ 200,00</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-[#B3382F]">Descontos</span>
                      <span className="font-semibold">- R$ 380,00</span>
                    </div>
                    <div className="pt-4 border-t-2 border-[#DCDAE6] flex justify-between items-center">
                      <span className="font-semibold text-[#3A3654] uppercase">Líquido</span>
                      <span className="text-2xl font-semibold text-[#4A4668]">R$ 3.320,00</span>
                    </div>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={() => setSelectedDoc({ type: 'holerite', record: { teacher, amount: 3320 } })}
                      className="flex-1 py-4 bg-[#E8E6EE] text-[#4A4668] rounded-sm font-semibold border-b border-[#A9A6BE] flex items-center justify-center gap-2 hover:bg-[#5E5A7A] hover:text-white transition-all"
                    >
                      <FileText className="w-5 h-5" /> VER HOLERITE
                    </button>
                    <button className="py-4 px-6 bg-[#4F7F5E] text-white rounded-sm font-semibold border-b border-[#2F5D3F] shadow-sm">PAGAR </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Documentos */}
      <AnimatePresence>
        {selectedDoc && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-sm border border-[#2B4BC4] p-10 max-w-2xl w-full shadow-sm relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedDoc(null)}
                className="absolute top-6 right-6 p-2 bg-[#ECE8DE] text-[#1F3A9E] rounded-full hover:rotate-90 transition-transform"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="space-y-8">
                <div className="flex items-center gap-4 border-b border-[#ECE8DE] pb-6">
                  <div>
                    <h3 className="text-2xl font-semibold text-[#14192B] uppercase">Escola Primeiras Descobertas</h3>
                    <p className="text-xs font-bold text-gray-400">CNPJ: 00.000.000/0001-00</p>
                  </div>
                </div>

                <div className="text-center py-4 bg-[#F7F5EF] rounded-sm border border-[#ECE8DE]">
                  <h4 className="text-xl font-semibold text-[#14192B] uppercase tracking-widest">
                    {selectedDoc.type === 'holerite' ? 'Demonstrativo de Pagamento (Holerite)' : 'Recibo de Pagamento'}
                  </h4>
                  <p className="font-bold text-[#2B4BC4]">Mês de Referência: Maio/2026</p>
                </div>

                <div className="grid grid-cols-2 gap-8 text-sm">
                  <div>
                    <p className="font-semibold text-gray-300 uppercase text-[10px]">Beneficiário</p>
                    <p className="font-semibold text-[#14192B] text-lg">{selectedDoc.type === 'holerite' ? selectedDoc.record.teacher.name : `Aluno #${selectedDoc.record.studentId}`}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-300 uppercase text-[10px]">Data de Emissão</p>
                    <p className="font-semibold text-[#14192B] text-lg">11/05/2026</p>
                  </div>
                </div>

                <div className="border border-[#ECE8DE] rounded-sm overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#ECE8DE] text-[#14192B] font-semibold">
                        <th className="p-4 text-left">Descrição</th>
                        <th className="p-4 text-right">Vencimentos</th>
                        <th className="p-4 text-right">Descontos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#ECE8DE]">
                      {selectedDoc.type === 'holerite' ? (
                        <>
                          <tr>
                            <td className="p-4 font-bold text-gray-600">Salário Base (30 dias)</td>
                            <td className="p-4 text-right font-semibold">3.500,00</td>
                            <td className="p-4 text-right">0,00</td>
                          </tr>
                          <tr>
                            <td className="p-4 font-bold text-gray-600">INSS</td>
                            <td className="p-4 text-right">0,00</td>
                            <td className="p-4 text-right font-semibold">280,00</td>
                          </tr>
                          <tr>
                            <td className="p-4 font-bold text-gray-600">FGTS</td>
                            <td className="p-4 text-right">0,00</td>
                            <td className="p-4 text-right font-semibold">100,00</td>
                          </tr>
                        </>
                      ) : (
                        <tr>
                          <td className="p-4 font-bold text-gray-600">Mensalidade Escolar</td>
                          <td className="p-4 text-right font-semibold">{(selectedDoc.record.amount - (selectedDoc.record.discount || 0)).toFixed(2)}</td>
                          <td className="p-4 text-right">0,00</td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#F7F5EF] font-semibold text-[#14192B] border-t border-[#ECE8DE]">
                        <td className="p-4 uppercase">Total Líquido</td>
                        <td colSpan={2} className="p-4 text-right text-2xl font-semibold">
                          R$ {selectedDoc.type === 'holerite' ? '3.120,00' : (selectedDoc.record.amount - (selectedDoc.record.discount || 0)).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="pt-8 flex gap-4 no-print">
                  <button onClick={() => setSelectedDoc(null)} className="flex-1 py-4 bg-gray-100 text-[#767A85] rounded-sm font-semibold border-b border-gray-300">FECHAR</button>
                  <button onClick={() => window.print()} className="flex-1 py-4 bg-[#4F7F5E] text-white rounded-sm font-semibold border-b border-[#2F5D3F] shadow-sm flex items-center justify-center gap-2">
                    <Printer className="w-5 h-5" /> IMPRIMIR
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
