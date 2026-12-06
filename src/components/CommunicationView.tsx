import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { Announcement } from '../types';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function CommunicationView({ announcements, setAnnouncements }: { announcements: Announcement[], setAnnouncements: (a: Announcement[]) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setDeletingId(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleSave = async (data: any) => {
    try {
      if (editingAnn) {
        const { error } = await supabase.from('announcements').update(data).eq('id', editingAnn.id);
        if (!error) {
          setAnnouncements(announcements.map(a => a.id === editingAnn.id ? { ...a, ...data } : a));
          alert('Recado atualizado com sucesso! ');
        } else {
          throw error;
        }
      } else {
        const annData = { 
          ...data, 
          date: data.date 
            ? new Date(data.date + 'T12:00:00').toLocaleDateString('pt-BR')
            : new Date().toLocaleDateString('pt-BR') 
        };
        const { data: newData, error } = await supabase.from('announcements').insert(annData).select();
        if (!error && newData) {
          setAnnouncements([newData[0] as any, ...announcements]);
          alert('Novo recado publicado no mural! ');
        } else {
          throw error;
        }
      }
      setIsModalOpen(false);
    } catch (error: any) {
      console.error('Error saving announcement:', error);
      alert('Erro ao salvar recado: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (!error) {
      setAnnouncements(announcements.filter(a => a.id !== id));
    }
    setDeletingId(null);
  };

  return (
     <div className="max-w-4xl mx-auto space-y-10">
      {isModalOpen && (
        <MagicFormModal 
          title={editingAnn ? "Editar Recado" : "Novo Recado"}
          icon=""
          fields={[
            { key: 'title', label: 'Título do Recado', placeholder: 'Ex: Reunião de Pais' },
            { key: 'date', label: 'Data do Evento', type: 'date' },
            { key: 'content', label: 'Mensagem', placeholder: 'Ex: Lembramos que amanhã...' },
            { 
              key: 'target', 
              label: 'Público Alvo', 
              type: 'select', 
              options: [
                { value: 'all', label: ' Todos' },
                { value: 'parents', label: ' Pais e Responsáveis' },
                { value: 'teachers', label: ' Professores' },
                { value: 'students', label: ' Alunos' }
              ] 
            }
          ]}
          initialData={editingAnn || { target: 'all' }}
          onSubmit={handleSave}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Remover Recado?"
            message="Tem certeza que deseja apagar este recado do mural?"
            confirmText="SIM, APAGAR"
            cancelText="NÃO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-semibold text-[#9A4224] ">Mural de Recados </h2>
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-white text-[#9A4224] rounded-sm font-semibold border border-[#B5532F] shadow-md">FILTROS</button>
           <button onClick={() => { setEditingAnn(null); setIsModalOpen(true); }} className="px-6 py-3 bg-[#B5532F] text-white rounded-sm font-semibold border-b border-[#9A4224] shadow-sm transition-all">NOVO RECADO</button>
        </div>
      </div>

      <div className="space-y-8">
        {announcements.map(ann => (
          <div key={ann.id} className="bg-white p-10 rounded-sm border border-[#B5532F] shadow-sm relative overflow-hidden group">
             <div className="absolute top-4 right-4 flex gap-2 z-30">
                  <button onClick={() => { setEditingAnn(ann); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
                  <button onClick={() => setDeletingId(ann.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer">
                    <Trash2 className="w-5 h-5" />
                  </button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-[#B5532F]/10 rounded-full translate-x-12 -translate-y-12" />
             <div className="flex items-center gap-6 mb-6">
                <div>
                   <h3 className="text-2xl font-semibold text-[#9A4224] capitalize">{ann.title}</h3>
                  <p className="text-xs text-[#B5532F] font-semibold uppercase tracking-widest bg-white/80 self-start px-3 py-1 rounded-full border border-[#B5532F]/20 mt-1">{ann.date} • Para: {ann.target}</p>
               </div>
             </div>
             <p className="text-[#3D2F0E] text-lg font-medium leading-relaxed">{ann.content}</p>
             <div className="mt-8 flex items-center justify-between">
                <button className="px-8 py-3 bg-[#ECE8DE] text-[#1F3A9E] rounded-sm font-semibold border-b border-[#2B4BC4] hover:brightness-110 active:translate-y-1 transition-all">Lido e Entendido! ✓</button>
                <div className="flex -space-x-4 items-center">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border border-white bg-[#B5532F] overflow-hidden shadow-md" />
                  ))}
                  <span className="ml-4 text-xs text-[#767A85] font-semibold uppercase">+12 pais viram</span>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
