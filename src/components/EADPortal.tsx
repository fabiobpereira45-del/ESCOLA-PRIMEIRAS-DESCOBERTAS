import { useState } from 'react';
import { 
  PlayCircle, FileText, CheckCircle, Clock, BookOpen, Star, 
  CreditCard, CheckCircle2, AlertCircle, Printer, Calculator, 
  ChevronRight, Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FinancialRecord } from '../types';

interface EADPortalProps {
  studentRecords: FinancialRecord[];
}

export default function EADPortal({ studentRecords = [] }: EADPortalProps) {
  const [activeTab, setActiveTab] = useState<'studies' | 'finance'>('studies');
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);

  const courses = [
    { id: 1, title: 'Matemática Divertida', progress: 85, lessons: 12, completed: 10, image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&q=80' },
    { id: 2, title: 'Gramática com Histórias', progress: 40, lessons: 15, completed: 6, image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=80' },
    { id: 3, title: 'Experiências de Ciências', progress: 0, lessons: 8, completed: 0, image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&q=80' },
  ];

  const toggleInvoice = (id: string) => {
    setSelectedInvoices(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectedTotal = studentRecords
    .filter(r => selectedInvoices.includes(r.id))
    .reduce((acc, r) => acc + (r.amount - (r.discount || 0)), 0);

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Portal do Aluno </h2>
          <div className="flex gap-2 mt-4">
            <button 
              onClick={() => setActiveTab('studies')}
              className={`px-8 py-3 rounded-full font-semibold text-xs uppercase tracking-widest transition-all ${
                activeTab === 'studies' ? 'bg-[#2B4BC4] text-white shadow-sm' : 'bg-white text-gray-400'
              }`}
            >
              Estudos Online
            </button>
            <button 
              onClick={() => setActiveTab('finance')}
              className={`px-8 py-3 rounded-full font-semibold text-xs uppercase tracking-widest transition-all ${
                activeTab === 'finance' ? 'bg-[#E6C35C] text-[#3D2F0E] shadow-sm' : 'bg-white text-gray-400'
              }`}
            >
              Financeiro
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 bg-[#E6C35C] text-[#3D2F0E] rounded-sm font-semibold border border-[#B88A1E] shadow-sm">
          <Star className="w-6 h-6 fill-yellow-500 text-yellow-500" />
          <span>1.250 PONTOS</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'studies' && (
          <motion.div 
            key="studies"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10"
          >
            {/* Main Continue Watching */}
            <div className="lg:col-span-2 bg-[#1F3A9E] rounded-sm p-10 text-white relative overflow-hidden flex items-center shadow-sm border border-[#2B4BC4]">
               <div className="relative z-10 space-y-6">
                  <span className="px-4 py-1 bg-[#4ECDC4] text-white text-[10px] font-semibold rounded-full uppercase tracking-widest border border-white/20 shadow-sm">CONTINUAR ASSISTINDO</span>
                  <h3 className="text-4xl font-semibold max-w-lg leading-tight uppercase decoration-[#E6C35C] underline-offset-4">Tabuada dos Animais: O Desafio da Floresta</h3>
                  <div className="flex items-center gap-8 pt-4">
                    <button className="w-20 h-20 bg-[#E6C35C] rounded-full border-b border-[#B88A1E] flex items-center justify-center shadow-sm group  transition-transform">
                      <PlayCircle className="w-12 h-12 text-[#1F3A9E] fill-[#1F3A9E]" />
                    </button>
                    <div>
                      <p className="font-semibold text-lg text-cyan-200">Próxima Aula: Multiplicação por 5</p>
                      <p className="text-sm font-bold opacity-60">Prepare seu lápis e borracha!</p>
                    </div>
                  </div>
               </div>
               <BookOpen className="w-80 h-80 absolute -right-20 -bottom-20 opacity-10 rotate-12" />
            </div>

            {/* Course List */}
            <div className="space-y-8">
              <h3 className="text-2xl font-semibold text-[#14192B] flex items-center gap-3">
                 Minhas atividades
              </h3>
              {courses.map(course => (
                <div key={course.id} className="bg-white p-6 rounded-sm shadow-sm border border-[#ECE8DE] flex gap-6 hover:translate-y-[-4px] transition-all">
                  <div className="w-28 h-28 rounded-sm overflow-hidden shadow-inner flex-shrink-0 border border-[#E6C35C]">
                    <img src={course.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                     <h4 className="text-xl font-semibold text-[#3D2F0E] mb-1">{course.title}</h4>
                     <p className="text-xs text-[#767A85] font-semibold uppercase tracking-wider">{course.completed}/{course.lessons} aulas concluídas</p>
                     <div className="mt-6 space-y-3">
                        <div className="w-full h-4 bg-[#ECE8DE] rounded-full overflow-hidden border border-white shadow-inner">
                           <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${course.progress}%` }}
                            className="h-full bg-[#4F7F5E] rounded-full border-r-4 border-white" 
                           />
                        </div>
                        <div className="flex justify-between items-center">
                           <span className={`text-[10px] font-semibold uppercase tracking-widest ${course.progress === 100 ? 'text-[#2F5D3F]' : 'text-[#767A85]'}`}>
                             {course.progress}% Concluído {course.progress === 100 && ''}
                           </span>
                           <button className="text-[#1F3A9E] font-semibold text-sm hover:underline">COMEÇAR →</button>
                        </div>
                     </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Activities and Files */}
            <div className="bg-white p-10 rounded-sm shadow-sm border border-[#B5532F]">
               <div className="flex items-center gap-4 mb-8">
                  <h3 className="text-2xl font-semibold text-[#9A4224]">Missões da Semana</h3>
               </div>
               <div className="space-y-5">
                  {[
                    { title: 'Desenho: Minha Família', type: 'Entrega', deadline: 'Hoje', color: '#B5532F', icon: '🎨' },
                    { title: 'Podcast: Sons da Natureza', type: 'Escuta', deadline: 'Amanhã', color: '#2B4BC4', icon: '🎧' },
                    { title: 'Quiz: Sistema Solar', type: 'Online', deadline: '15 Out', color: '#E6C35C', icon: '⭐' },
                  ].map((act, i) => (
                    <div key={i} className="p-5 rounded-sm bg-gray-50 flex items-center gap-5 hover:bg-[#ECE8DE]/20 hover:shadow-inner transition-all group border border-transparent hover:border-[#2B4BC4]">
                       <div className="w-14 h-14 rounded-sm flex items-center justify-center text-3xl shadow-sm bg-white border border-gray-100">
                         <span className="font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
                       </div>
                       <div className="flex-1">
                         <p className="font-semibold text-lg text-[#3D2F0E]">{act.title}</p>
                         <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{act.type}</span>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">PRAZO</p>
                          <p className="text-sm font-semibold uppercase" style={{ color: act.color }}>{act.deadline}</p>
                       </div>
                    </div>
                  ))}
               </div>
               <button className="w-full mt-10 py-5 bg-[#9A4224] text-white rounded-sm font-semibold text-lg border-b border-black/20 shadow-sm hover:brightness-110 active:translate-y-1 transition-all">VER TODAS AS MISSÕES</button>
            </div>
          </motion.div>
        )}

        {activeTab === 'finance' && (
          <motion.div 
            key="finance"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="bg-white rounded-sm border border-[#E6C35C] shadow-sm overflow-hidden">
               <div className="bg-[#F6F0DA] p-10 border-b border-[#E6C35C] flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
                  <div className="space-y-2">
                     <p className="text-sm font-semibold text-[#7A5A10] uppercase tracking-widest">Saldo Selecionado para Pagamento</p>
                     <h3 className="text-6xl font-semibold text-[#3D2F0E]">R$ {selectedTotal.toFixed(2)}</h3>
                     <p className="text-xs font-bold text-gray-400">{selectedInvoices.length} mensalidades marcadas</p>
                  </div>
                  <button 
                    disabled={selectedInvoices.length === 0}
                    className={`px-12 py-6 rounded-sm font-semibold text-xl border-b shadow-sm flex items-center gap-4 transition-all ${
                      selectedInvoices.length > 0 
                        ? 'bg-[#4F7F5E] text-white border-[#2F5D3F]  active:translate-y-2' 
                        : 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed'
                    }`}
                  >
                    <CreditCard className="w-8 h-8" /> PAGAR SELECIONADOS
                  </button>
               </div>

               <div className="p-10 space-y-8">
                  <h4 className="text-2xl font-semibold text-[#3D2F0E] flex items-center gap-3">
                    <Calendar className="text-[#B88A1E]" /> Mensalidades do Ano
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {studentRecords.sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((rec, i) => (
                      <div 
                        key={rec.id}
                        onClick={() => rec.status !== 'paid' && toggleInvoice(rec.id)}
                        className={`p-6 rounded-sm border transition-all cursor-pointer relative group ${
                          rec.status === 'paid' 
                            ? 'bg-gray-50 border-gray-200 opacity-60' 
                            : selectedInvoices.includes(rec.id)
                              ? 'bg-[#E3EBE1] border-[#4F7F5E] scale-105 shadow-sm'
                              : 'bg-white border-[#E6C35C] hover:border-[#B88A1E] shadow-sm'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div className={`w-12 h-12 rounded-sm flex items-center justify-center text-xl shadow-inner ${
                            rec.status === 'paid' ? 'bg-gray-200' : 'bg-[#F6F0DA]'
                          }`}>
                            {rec.status === 'paid' ? '' : ''}
                          </div>
                          {rec.status !== 'paid' && (
                            <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                              selectedInvoices.includes(rec.id) ? 'bg-[#4F7F5E] border-[#4F7F5E] text-white' : 'bg-white border-[#E6C35C]'
                            }`}>
                              {selectedInvoices.includes(rec.id) && <CheckCircle2 className="w-5 h-5" />}
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <h5 className="font-semibold text-[#3D2F0E] text-lg uppercase tracking-tight">{i + 1}ª Mensalidade</h5>
                          <p className="text-xs font-bold text-gray-400">Vencimento: {new Date(rec.dueDate).toLocaleDateString('pt-BR')}</p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-dashed border-gray-100 flex justify-between items-end">
                           <div>
                              <p className="text-[10px] font-semibold text-gray-400 uppercase">Valor Líquido</p>
                              <p className="text-2xl font-semibold text-[#3D2F0E]">R$ {(rec.amount - (rec.discount || 0)).toFixed(2)}</p>
                              {rec.discount && <p className="text-[10px] text-red-400 font-bold">Desconto aplicado: R$ {rec.discount.toFixed(2)}</p>}
                           </div>
                           {rec.status === 'paid' && (
                             <button className="p-3 bg-white text-[#767A85] rounded-sm border border-gray-100 hover:bg-[#2B4BC4] hover:text-white transition-all shadow-sm">
                               <Printer className="w-5 h-5" />
                             </button>
                           )}
                        </div>

                        {rec.status === 'paid' && (
                          <div className="absolute top-2 right-2 rotate-12 bg-[#4F7F5E] text-white px-4 py-1 rounded-full font-semibold text-[10px] shadow-sm border border-white">QUITADO</div>
                        )}
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
