import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlusCircle, Trash2, X } from 'lucide-react';
import { DirectiveMember } from '../types';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function DirectiveView({ members, setMembers }: { members: DirectiveMember[], setMembers: (m: DirectiveMember[]) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<DirectiveMember | null>(null);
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
    if (editingMember) {
      const { error } = await supabase.from('directive').update(data).eq('id', editingMember.id);
      if (!error) {
        setMembers(members.map(m => m.id === editingMember.id ? { ...m, ...data } : m));
      }
    } else {
      const { data: newData, error } = await supabase.from('directive').insert(data).select();
      if (!error && newData) {
        setMembers([...members, newData[0] as any]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('directive').delete().eq('id', id);
    if (!error) {
      setMembers(members.filter(m => m.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      {isModalOpen && (
        <MagicFormModal 
          title={editingMember ? "Editar Diretor" : "Novo Diretor"}
          icon=""
          fields={[
            { key: 'name', label: 'Nome do Diretor', placeholder: 'Ex: Dr. Carlos' },
            { key: 'role', label: 'Cargo', placeholder: 'Ex: Diretor Financeiro' },
            { key: 'email', label: 'E-mail', placeholder: 'Ex: carlos@escola.com' },
            { key: 'phone', label: 'Telefone', placeholder: 'Ex: (11) 99999-9999' }
          ]}
          initialData={editingMember || {}}
          onSubmit={handleSave}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      
      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Remover Diretor?"
            message="Tem certeza que deseja remover este membro do corpo diretivo?"
            confirmText="SIM, REMOVER"
            cancelText="NÃO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Corpo Diretivo </h2>
          <p className="text-[#5B5F6B] font-bold">Liderança e Gestão da Escola Mágica</p>
        </div>
        <button 
          onClick={() => { setEditingMember(null); setIsModalOpen(true); }} 
          className="px-8 py-4 bg-[#2B4BC4] text-white rounded-sm font-semibold border-b border-[#1F3A9E] flex items-center gap-2 shadow-sm  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>NOVO DIRETOR</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {members.map(m => (
          <div key={m.id} className="bg-white p-10 rounded-sm shadow-sm border-l-4 border-b border-[#1F3A9E] relative group hover:scale-[1.02] transition-transform">
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
                 <button onClick={() => { setEditingMember(m); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
                 <button onClick={() => setDeletingId(m.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer">
                   <Trash2 className="w-5 h-5" />
                 </button>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-[#ECE8DE] rounded-full border border-[#2B4BC4] mb-6 flex items-center justify-center text-6xl shadow-sm overflow-hidden group- transition-transform">
                {m.photoUrl ? <img src={m.photoUrl} alt="" className="w-full h-full object-cover" /> : ''}
              </div>
              <h4 className="text-2xl font-semibold text-[#3D2F0E] mb-1">{m.name}</h4>
              <p className="text-[#1F3A9E] font-semibold text-sm mb-4 uppercase tracking-widest">{m.role}</p>
              
              <div className="w-full space-y-2 border-t-2 border-dashed border-gray-100 pt-4">
                <p className="text-xs font-bold text-gray-400 flex items-center gap-2"> {m.email || 'Não informado'}</p>
                <p className="text-xs font-bold text-gray-400 flex items-center gap-2"> {m.phone || 'Não informado'}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
