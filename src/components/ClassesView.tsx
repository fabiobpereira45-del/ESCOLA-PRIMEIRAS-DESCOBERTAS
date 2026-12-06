import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusCircle, Trash2, Users, X } from 'lucide-react';
import { Student } from '../types';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function ClassesView({ classes, setClasses, students }: { classes: any[], setClasses: (c: any[]) => void, students: Student[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  const [viewingClass, setViewingClass] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setDeletingId(null);
        setViewingClass(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleSave = async (data: any) => {
    const classData = { 
      name: data.name,
      teacher: data.teacher,
      icon: data.icon,
      color: data.color,
      border_color: data.border || data.border_color,
      tuition_fee: parseFloat(data.tuition_fee) || 0
    };
    if (editingClass) {
      const { error } = await supabase.from('classes').update(classData).eq('id', editingClass.id);
      if (!error) {
        setClasses(classes.map(c => c.id === editingClass.id ? { ...c, ...classData } : c));
      }
    } else {
      const { data: newData, error } = await supabase.from('classes').insert(classData).select();
      if (!error && newData) {
        setClasses([...classes, newData[0]]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('classes').delete().eq('id', id);
    if (!error) {
      setClasses(classes.filter(c => c.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Turmas</h2>
          <p className="text-[#5B5F6B] font-bold">Gerencie as salas e turmas da escola</p>
        </div>
        <button 
          onClick={() => { setEditingClass(null); setIsModalOpen(true); }}
          className="px-8 py-4 bg-[#2B4BC4] text-white rounded-sm font-semibold border-b border-[#1F3A9E] shadow-sm flex items-center gap-3 transform  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>NOVA TURMA</span>
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <MagicFormModal 
            title={editingClass ? "Editar Turma" : "Nova Turma"}
            icon=""
            fields={[
              { key: 'name', label: 'Nome da Turma', placeholder: 'Ex: G3 - Matutino' },
              { key: 'teacher', label: 'Professor(a) Responsável', placeholder: 'Ex: Profª. Márcia' },
              { key: 'tuition_fee', label: 'Valor da Mensalidade (R$)', type: 'number', placeholder: 'Ex: 850.00' },
              { key: 'icon', label: 'Ícone (Emoji)', type: 'emoji' },
              { key: 'color', label: 'Cor de Fundo', type: 'color' },
              { key: 'border', label: 'Cor da Borda', type: 'color' }
            ]}
            initialData={editingClass}
            onSubmit={handleSave}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Excluir Turma?"
            message="Tem certeza que deseja remover esta turma? Os alunos continuarão no sistema."
            confirmText="SIM, EXCLUIR"
            cancelText="CANCELAR"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {classes.map(c => {
          const studentCount = students.filter(s => s.turma === c.name).length;
          return (
            <div key={c.id} className="bg-white p-8 rounded-sm shadow-sm border-l-4 border-b relative group hover:scale-[1.02] transition-transform" style={{ borderColor: c.border_color || c.border || '#1F3A9E' }}>
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditingClass(c); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
                <button onClick={() => setDeletingId(c.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm transition-transform cursor-pointer"><Trash2 className="w-5 h-5" /></button>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-sm flex items-center justify-center text-4xl shadow-inner" style={{ backgroundColor: c.color || '#ECE8DE' }}>
                  <span className="font-display text-3xl text-ink/80">{(c.name||'').replace(/[^A-Za-z0-9º]/g,'').slice(0,3)}</span>
                </div>
                 <div>
                  <h4 className="text-2xl font-semibold text-[#3D2F0E]">{c.name}</h4>
                  <p className="text-[#1F3A9E] font-semibold text-sm uppercase tracking-tight">{c.teacher || 'Sem professor'}</p>
                  <p className="text-[10px] font-semibold text-[#4F7F5E] uppercase tracking-widest mt-1">R$ {c.tuition_fee || 0} /mês</p>
                </div>
              </div>
              
              <div className="mt-8 flex items-center justify-between bg-gray-50 p-4 rounded-sm border border-dashed border-gray-100">
                <div className="flex items-center gap-2">
                   <Users className="w-5 h-5 text-gray-400" />
                   <span className="font-semibold text-gray-600 uppercase text-[10px]">{studentCount} ALUNOS</span>
                </div>
                <button 
                  onClick={() => setViewingClass(c)}
                  className="px-4 py-2 bg-white text-[#1F3A9E] border border-[#ECE8DE] rounded-sm font-semibold text-[10px] hover:bg-[#ECE8DE] transition-all"
                >
                  VER ALUNOS 
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {viewingClass && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-sm border p-10 max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-sm relative flex flex-col"
              style={{ borderColor: viewingClass.color || '#2B4BC4' }}
            >
               <button onClick={() => setViewingClass(null)} className="absolute top-6 right-6 p-2 bg-gray-100 text-gray-400 rounded-full hover:rotate-90 transition-transform">
                 <X className="w-6 h-6" />
               </button>

               <div className="flex items-center gap-6 mb-8">
                 <div className="w-20 h-20 rounded-sm flex items-center justify-center text-4xl shadow-inner" style={{ backgroundColor: viewingClass.color || '#ECE8DE' }}>
                   <span className="font-display text-3xl text-ink/80">{(viewingClass.name||'').replace(/[^A-Za-z0-9º]/g,'').slice(0,3)}</span>
                 </div>
                 <div>
                   <h3 className="text-3xl font-semibold text-[#3D2F0E]">{viewingClass.name}</h3>
                   <p className="text-[#1F3A9E] font-semibold uppercase tracking-widest flex items-center gap-2">
                     <span className="text-xs opacity-50">PROFESSOR(A):</span> {viewingClass.teacher || 'A DEFINIR'}
                   </p>
                 </div>
               </div>

               <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                 <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <div className="w-8 h-1 bg-gray-200 rounded-full" /> LISTA DE EXPLORADORES
                 </h4>
                 
                 {students.filter(s => s.turma === viewingClass.name).length === 0 ? (
                   <div className="bg-gray-50 rounded-sm p-10 text-center border border-dashed border-gray-100">
                     <p className="text-gray-400 font-bold uppercase text-sm">Nenhum aventureiro nesta turma ainda! </p>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 gap-3">
                     {students
                       .filter(s => s.turma === viewingClass.name)
                       .sort((a, b) => a.name.localeCompare(b.name))
                       .map(s => (
                        <div key={s.id} className="flex items-center gap-4 p-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm hover:border-[#2B4BC4] transition-all">
                           <div className={`w-12 h-12 rounded-sm border border-white shadow-sm overflow-hidden flex items-center justify-center text-xl ${s.gender === 'F' ? 'bg-[#F7EAE7]' : 'bg-[#F4F1EA]'}`}>
                             {s.photo_url || s.photoUrl ? <img src={s.photo_url || s.photoUrl} className="w-full h-full object-cover" /> : (s.gender === 'F' ? '' : '')}
                           </div>
                           <div>
                             <p className="font-semibold text-[#3D2F0E]">{s.name}</p>
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">RA: {(s as any).registration_number || '---'}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                 )}
               </div>

               <div className="mt-8 pt-6 border-t border-dashed border-gray-100 flex justify-center">
                 <button 
                  onClick={() => setViewingClass(null)}
                  className="px-10 py-3 bg-gray-100 text-gray-500 rounded-sm font-semibold text-xs hover:bg-gray-200 transition-all uppercase tracking-widest"
                 >
                   Fechar Mural
                 </button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
