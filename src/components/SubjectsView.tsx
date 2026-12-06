import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusCircle, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function SubjectsView({ subjects, setSubjects }: { subjects: any[], setSubjects: (s: any[]) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSave = async (data: any) => {
    const subjectData = { 
      name: data.name,
      description: data.description,
      icon: data.icon || '',
      color: data.color || '#ECE8DE',
      border_color: data.border || data.border_color || '#5E5A7A'
    };

    if (editingSubject) {
      const { error } = await supabase.from('subjects').update(subjectData).eq('id', editingSubject.id);
      if (!error) {
        setSubjects(subjects.map(s => s.id === editingSubject.id ? { ...s, ...subjectData } : s));
      }
    } else {
      const { data: newData, error } = await supabase.from('subjects').insert(subjectData).select();
      if (!error && newData) {
        setSubjects([...subjects, newData[0]]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (!error) {
      setSubjects(subjects.filter(s => s.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#4A4668]">Disciplinas </h2>
          <p className="text-[#5B5F6B] font-bold">Gerencie o conteúdo programático da escola</p>
        </div>
        <button 
          onClick={() => { setEditingSubject(null); setIsModalOpen(true); }}
          className="px-8 py-4 bg-[#5E5A7A] text-white rounded-sm font-semibold border-b border-[#4A4668] shadow-sm flex items-center gap-3 transform  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>NOVA DISCIPLINA</span>
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <MagicFormModal 
            title={editingSubject ? "Editar Disciplina" : "Nova Disciplina"}
            icon=""
            fields={[
              { key: 'name', label: 'Nome da Disciplina', placeholder: 'Ex: Matemática Criativa' },
              { key: 'description', label: 'Descrição / Objetivo', placeholder: 'Ex: Foco em raciocínio lógico...' },
              { key: 'icon', label: 'Ícone (Emoji)', type: 'emoji' },
              { key: 'color', label: 'Cor de Fundo', type: 'color' },
              { key: 'border', label: 'Cor da Borda', type: 'color' }
            ]}
            initialData={editingSubject}
            onSubmit={handleSave}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Excluir Disciplina?"
            message="Tem certeza que deseja remover esta disciplina?"
            confirmText="SIM, EXCLUIR"
            cancelText="CANCELAR"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {(subjects || []).map(s => (
          <div key={s.id} className="bg-white p-8 rounded-sm shadow-sm border-l-4 border-b relative group hover:scale-[1.02] transition-transform" style={{ borderColor: s.border_color || '#5E5A7A' }}>
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => { setEditingSubject(s); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
              <button onClick={() => setDeletingId(s.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm transition-transform cursor-pointer"><Trash2 className="w-5 h-5" /></button>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-sm flex items-center justify-center text-4xl shadow-inner" style={{ backgroundColor: s.color || '#E8E6EE' }}>
                <span className="font-display text-3xl text-ink/80">{(s.name||'').charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <h4 className="text-2xl font-semibold text-[#3A3654]">{s.name}</h4>
                <p className="text-gray-400 font-bold text-xs uppercase tracking-tight">CONTEÚDO</p>
              </div>
            </div>
            
            <p className="mt-6 text-[#5B5F6B] font-medium text-sm leading-relaxed">
              {s.description || 'Sem descrição definida para esta disciplina.'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
