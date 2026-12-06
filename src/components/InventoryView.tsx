import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function InventoryView({ items, setItems }: { items: any[], setItems: (i: any[]) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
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
    if (editingItem) {
      const { error } = await supabase.from('inventory').update(data).eq('id', editingItem.id);
      if (!error) {
        setItems(items.map(i => i.id === editingItem.id ? { ...i, ...data } : i));
      }
    } else {
      const itemData = { ...data, icon: '📦' };
      const { data: newData, error } = await supabase.from('inventory').insert(itemData).select();
      if (!error && newData) {
        setItems([...items, newData[0] as any]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('inventory').delete().eq('id', id);
    if (!error) {
      setItems(items.filter(i => i.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      {isModalOpen && (
        <MagicFormModal 
          title={editingItem ? "Editar Item" : "Novo Item"}
          icon=""
          fields={[
            { key: 'name', label: 'Nome do Material', placeholder: 'Ex: Lápis' },
            { key: 'stock', label: 'Quantidade Atual', type: 'number', placeholder: 'Ex: 100' },
            { key: 'min', label: 'Estoque Mínimo', type: 'number', placeholder: 'Ex: 20' },
            { key: 'unit', label: 'Unidade (Caixas, Un, etc)', placeholder: 'Ex: Unidades' }
          ]}
          initialData={editingItem || {}}
          onSubmit={handleSave}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Remover do Estoque?"
            message="Tem certeza que deseja apagar este item permanentemente?"
            confirmText="SIM, REMOVER"
            cancelText="NÃO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Estoque da Escola </h2>
          <p className="text-[#5B5F6B] font-bold">Onde guardamos nossos materiais!</p>
        </div>
        <button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="px-8 py-4 bg-[#4F7F5E] text-white rounded-sm font-semibold border-b border-[#2F5D3F] shadow-sm transition-all">NOVO ITEM</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map((item) => (
          <div key={item.id} className="bg-white p-8 rounded-sm border border-[#ECE8DE] shadow-sm relative overflow-hidden group hover:scale-[1.02] transition-transform">
            <div className="absolute top-4 right-4 flex gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => { setEditingItem(item); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
                 <button onClick={() => setDeletingId(item.id)} className="w-8 h-8 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm">
                   <Trash2 className="w-4 h-4" />
                 </button>
            </div>
            <h4 className="text-xl font-semibold text-[#3D2F0E] mb-4 flex items-center gap-2">
               {item.name}
            </h4>
            <div className="flex items-end justify-between">
              <div>
                <p className={`text-5xl font-semibold ${item.stock < item.min ? 'text-[#9A4224]' : 'text-[#14192B]'}`}>{item.stock}</p>
                <p className="text-[10px] text-[#767A85] font-semibold uppercase tracking-widest">{item.unit}</p>
              </div>
              {item.stock < item.min && (
                <div className="px-3 py-1 bg-[#F3E6DF] rounded-full border border-[#B5532F] text-[10px] text-[#9A4224] font-semibold uppercase ">
                  BAIXO 
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
