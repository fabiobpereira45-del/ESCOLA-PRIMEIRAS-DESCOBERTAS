import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Teacher } from '../types';
import { supabase } from '../lib/supabase';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function TeachersView({ teachers, setTeachers, subjects }: { teachers: Teacher[], setTeachers: (t: Teacher[]) => void, subjects: any[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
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

  const [isUploading, setIsUploading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `teacher_${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('students') 
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('students')
        .getPublicUrl(filePath);

      if (data?.publicUrl) {
        setPhotoUrl(data.publicUrl);
      } else {
        throw new Error('Não foi possível obter a URL da foto.');
      }
    } catch (error: any) {
      alert('Erro no upload: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (data: any) => {
    const teacherData = { 
      name: data.name,
      subject: data.subject,
      bio: data.bio || '',
      classes: (data.classes || '').split(',').map((c: string) => c.trim()).filter(Boolean),
      photo_url: photoUrl || data.photoUrl || ''
    } as any;

    // Senha de acesso = 6 primeiros dígitos do CPF (o CPF completo não é guardado)
    const cpfDigits = String(data.cpf || '').replace(/\D/g, '');
    if (cpfDigits) {
      if (cpfDigits.length < 6) { alert('Informe ao menos os 6 primeiros dígitos do CPF.'); return; }
      teacherData.access_code = cpfDigits.slice(0, 6);
    }
    
    if (editingTeacher) {
      const { error } = await supabase.from('teachers').update(teacherData).eq('id', editingTeacher.id);
      if (!error) {
        const { access_code: _omit, ...publicData } = teacherData;
        setTeachers(teachers.map(t => t.id === editingTeacher.id ? { ...t, ...publicData, photoUrl: teacherData.photo_url } : t));
      } else {
        alert('Erro ao atualizar: ' + error.message);
      }
    } else {
      const { data: newData, error } = await supabase.from('teachers').insert(teacherData).select();
      if (!error && newData) {
        setTeachers([...teachers, { ...newData[0], photoUrl: newData[0].photo_url } as any]);
      } else {
        alert('Erro ao cadastrar: ' + error.message);
      }
    }
    setIsModalOpen(false);
    setPhotoUrl('');
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('teachers').delete().eq('id', id);
    if (!error) {
      setTeachers(teachers.filter(t => t.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      {isModalOpen && (
        <MagicFormModal 
          title={editingTeacher ? "Editar Professor" : "Novo Professor"}
          icon=""
          fields={[
            { key: 'name', label: 'Nome do Mestre', placeholder: 'Ex: Prof. João' },
            { key: 'subject', label: 'Matéria', type: 'select', options: (subjects || []).map(s => ({ value: s.name, label: s.name })) },
            { key: 'classes', label: 'Turmas (separadas por vírgula)', placeholder: 'Ex: 1º Ano A, 2º Ano B' },
            { key: 'cpf', label: 'CPF (a senha de acesso serão os 6 primeiros dígitos)', placeholder: editingTeacher ? 'Deixe em branco para manter a senha atual' : 'Ex: 123.456.789-00' },
            { key: 'bio', label: 'Biografia / Mini Currículo', placeholder: 'Conte um pouco sobre sua trajetória...' }
          ]}
          initialData={editingTeacher ? { ...editingTeacher, classes: (editingTeacher.classes || []).join(', ') } : {}}
          onSubmit={handleSave}
          onClose={() => { setIsModalOpen(false); setPhotoUrl(''); }}
          customContent={
            <div className="space-y-4 mb-6">
              <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Foto do Mestre</label>
              <div className="flex items-center gap-6 p-6 bg-[#F3EBCF] rounded-sm border border-[#B88A1E] border-dashed">
                <div className="w-24 h-24 rounded-sm bg-white border border-[#B88A1E] overflow-hidden flex items-center justify-center text-4xl shadow-inner relative group">
                  {(photoUrl || editingTeacher?.photoUrl) ? (
                    <img src={photoUrl || editingTeacher?.photoUrl} className="w-full h-full object-cover" />
                  ) : ''}
                  {isUploading && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                       <div className="w-8 h-8 border border-[#B88A1E] border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-[#767A85] uppercase mb-2">Selecione uma foto bem bonita!</p>
                  <label className="inline-block px-6 py-2 bg-white text-[#7A5A10] rounded-sm font-semibold text-xs border-b border-[#B88A1E] cursor-pointer hover:bg-orange-50 transition-colors">
                    {isUploading ? 'CARREGANDO...' : 'ESCOLHER ARQUIVO'}
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={isUploading} />
                  </label>
                </div>
              </div>
            </div>
          }
        />
      )}
      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Remover Mestre?"
            message="Deseja realmente remover este mestre da nossa escola?"
            confirmText="SIM, REMOVER"
            cancelText="NÃO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
       <div className="flex items-center justify-between">
        <h2 className="text-4xl font-semibold text-[#14192B]">Professores</h2>
        <button onClick={() => { setEditingTeacher(null); setIsModalOpen(true); }} className="px-8 py-4 bg-[#4F7F5E] text-white rounded-sm font-semibold border-b border-[#2F5D3F] flex items-center gap-2 shadow-sm  transition-all">
          <PlusCircle className="w-6 h-6" />
          <span>NOVO PROFESSOR</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {teachers.map(t => (
          <div key={t.id} className="bg-white p-10 rounded-sm shadow-sm border-r-8 border-b border-[#2B4BC4] relative group hover:scale-[1.02] transition-transform">
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
                 <button onClick={() => { setEditingTeacher(t); setIsModalOpen(true); }} className="px-3 h-8 bg-ink text-paper text-xs font-medium rounded-sm hover:bg-accent transition-colors">Editar</button>
                 <button onClick={() => setDeletingId(t.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer">
                   <Trash2 className="w-5 h-5" />
                 </button>
            </div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-32 h-32 bg-[#E6C35C] rounded-sm border border-[#B88A1E] mb-6 flex items-center justify-center text-6xl shadow-sm overflow-hidden group- transition-transform">
                {t.photoUrl ? <img src={t.photoUrl} alt="" className="w-full h-full object-cover" /> : ''}
              </div>
              <h4 className="text-2xl font-semibold text-[#3D2F0E] mb-1">{t.name}</h4>
               <p className="text-[#1F3A9E] font-semibold text-sm mb-4 uppercase tracking-widest">{t.subject}</p>
              
               {t.bio && (
                 <p className="text-[#5B5F6B] text-xs font-bold text-center mb-6 px-4 line-clamp-3">
                   "{t.bio}"
                 </p>
               )}
              
              <div className="flex flex-wrap justify-center gap-3">
                {(t.classes || []).map((c: string, i: number) => (
                  <span key={i} className="px-4 py-2 bg-[#ECE8DE] rounded-sm text-[10px] font-semibold text-[#1F3A9E] border border-[#2B4BC4] shadow-sm">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
