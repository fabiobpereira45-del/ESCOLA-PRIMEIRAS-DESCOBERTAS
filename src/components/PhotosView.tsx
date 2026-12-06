import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { PlusCircle, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function PhotosView({ albums, setAlbums }: { albums: any[], setAlbums: (a: any[]) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<any | null>(null);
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
    if (editingAlbum) {
      const { error } = await supabase.from('albums').update(data).eq('id', editingAlbum.id);
      if (!error) {
        setAlbums(albums.map(a => a.id === editingAlbum.id ? { ...a, ...data } : a));
      }
    } else {
      const albumData = { ...data, count: 0, cover: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=400&q=80' };
      const { data: newData, error } = await supabase.from('albums').insert(albumData).select();
      if (!error && newData) {
        setAlbums([...albums, newData[0] as any]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('albums').delete().eq('id', id);
    if (!error) {
      setAlbums(albums.filter(a => a.id !== id));
    }
    setDeletingId(null);
  };

  return (
     <div className="space-y-10">
       {isModalOpen && (
        <MagicFormModal 
          title={editingAlbum ? "Editar Álbum" : "Novo Álbum"}
          icon=""
          fields={[
            { key: 'title', label: 'Título do Álbum', placeholder: 'Ex: Passeio no Parque' },
            { key: 'date', label: 'Data', placeholder: 'Ex: Outubro 2024' },
          ]}
          initialData={editingAlbum || {}}
          onSubmit={handleSave}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Remover Álbum?"
            message="Todas as fotos do álbum serão removidas. Continuar?"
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
          <h2 className="text-4xl font-semibold text-[#14192B]">Álbum de Memórias </h2>
          <p className="text-[#5B5F6B] font-bold">Cada foto um sorriso guardado!</p>
        </div>
        <button onClick={() => { setEditingAlbum(null); setIsModalOpen(true); }} className="px-8 py-4 bg-[#B3382F] text-white rounded-sm font-semibold border-b border-[#8F2A22] shadow-sm transition-all">NOVO ÁLBUM</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {albums.map((al) => (
          <div key={al.id} className="group relative">
             <div className="absolute top-4 right-10 flex gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingAlbum(al); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
                  <button onClick={() => setDeletingId(al.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm">
                    <Trash2 className="w-5 h-5" />
                  </button>
             </div>
             <div className="absolute inset-0 bg-[#2B4BC4] rounded-sm translate-x-4 translate-y-4 -z-10 group-hover:translate-x-6 group-hover:translate-y-6 transition-all" />
             <div className="bg-white p-6 rounded-sm border border-[#ECE8DE] shadow-sm overflow-hidden relative">
                <div className="h-64 rounded-sm overflow-hidden mb-6 border border-white shadow-inner relative">
                   <img src={al.cover} alt="" className="w-full h-full object-cover  transition-transform duration-700" />
                   <div className="absolute inset-0 bg-ink flex items-end p-8">
                      <div className="flex items-center gap-3 text-white">
                         <span className="font-semibold text-xl ">{al.count} fotos</span>
                      </div>
                   </div>
                </div>
                <div className="px-4">
                  <h4 className="text-2xl font-semibold text-[#3D2F0E] mb-2">{al.title}</h4>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#767A85] uppercase tracking-widest">{al.date}</p>
                    <button className="w-12 h-12 bg-[#ECE8DE] rounded-full flex items-center justify-center text-[#1F3A9E] border border-white shadow-sm hover:bg-[#2B4BC4] hover:text-white transition-all scale-100 ">
                       →
                    </button>
                  </div>
                </div>
             </div>
          </div>
        ))}
        <div onClick={() => { setEditingAlbum(null); setIsModalOpen(true); }} className="border border-dashed border-[#ECE8DE] rounded-sm flex flex-col items-center justify-center min-h-[350px] text-[#2B4BC4] hover:bg-[#ECE8DE]/20 hover:border-[#2B4BC4] transition-all cursor-pointer group">
           <PlusCircle className="w-16 h-16 mb-4  transition-transform" />
           <p className="font-semibold text-xl uppercase tracking-widest">Criar Álbum</p>
        </div>
      </div>
    </div>
  );
}
