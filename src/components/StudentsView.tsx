import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusCircle, Trash2, Printer, X } from 'lucide-react';
import { Student } from '../types';
import { supabase } from '../lib/supabase';
import { jsPDF } from 'jspdf';
import PortfolioModal from './PortfolioModal';
import ConfirmationModal from './ConfirmationModal';
import MagicFormModal from './MagicFormModal';

export default function StudentsView({ students, setStudents, schoolInfo, searchQuery, classes, occurrences, setOccurrences }: { students: Student[], setStudents: (s: Student[]) => void, schoolInfo: any, searchQuery: string, classes: any[], occurrences: any[], setOccurrences: (o: any[]) => void }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingStudent, setViewingStudent] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const [isAddingOccurrence, setIsAddingOccurrence] = useState(false);
  const [newOcc, setNewOcc] = useState({ type: 'Anotação', description: '', date: new Date().toISOString().split('T')[0] });

  const handleSaveOccurrence = async () => {
    if (!newOcc.description) return;
    const data = { ...newOcc, student_id: viewingStudent.id };
    const { data: saved, error } = await supabase.from('student_occurrences').insert(data).select();
    if (!error && saved) {
      setOccurrences([saved[0], ...occurrences]);
      setNewOcc({ type: 'Anotação', description: '', date: new Date().toISOString().split('T')[0] });
      setIsAddingOccurrence(false);
    } else {
      alert('Erro ao salvar ocorrência: ' + error?.message);
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsRegistering(false);
        setDeletingId(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const defaultStudentState = { 
    name: '', age: '', class: '', guardian: '', 
    address: '', phone: '', additionalPhone: '', 
    medication: false, medicationDetails: '', 
    allergyMed: false, allergyMedDetails: '',
    allergyFood: false, allergyFoodDetails: '',
    neurodivergent: false, atipicidade: '', report: false,
    disability: false, disabilityDetails: '',
    surgery: false, surgeryDetails: '',
    gender: 'M' as 'M' | 'F',
    photoUrl: '',
    registrationNumber: '',
    shift: ''
  };
  const [newStudent, setNewStudent] = useState(defaultStudentState);
  const [portfolioStudent, setPortfolioStudent] = useState<Student | null>(null);

  const handleRegister = async (e: any) => {
    e.preventDefault();
    let regNumber = newStudent.registrationNumber || await nextRegistrationNumber();

    const studentData = { 
      name: newStudent.name,
      grade: 'Novo', 
      turma: newStudent.class,
      parent_name: newStudent.guardian,
      parent_contact: newStudent.phone,
      address: newStudent.address,
      additional_phone: newStudent.additionalPhone,
      photo_url: newStudent.photoUrl,
      registration_number: regNumber,
      shift: newStudent.shift,
      medication: newStudent.medication,
      medication_details: newStudent.medicationDetails,
      allergy_med: newStudent.allergyMed,
      allergy_med_details: newStudent.allergyMedDetails,
      allergy_food: newStudent.allergyFood,
      allergy_food_details: newStudent.allergyFoodDetails,
      neurodivergent: newStudent.neurodivergent,
      atipicidade: newStudent.atipicidade,
      has_report: newStudent.report,
      disability: newStudent.disability,
      disability_details: newStudent.disabilityDetails,
      surgery: newStudent.surgery,
      surgery_details: newStudent.surgeryDetails,
      gender: newStudent.gender,
      age: parseInt(newStudent.age as string) || 0
    };
    
    if (editingId) {
      const { error } = await supabase.from('students').update(studentData).eq('id', editingId);
      if (!error) {
        setStudents(students.map(s => s.id === editingId ? { ...s, ...studentData } as any : s));
      } else {
        alert('Erro ao atualizar: ' + error.message);
      }
    } else {
      let { data, error } = await supabase.from('students').insert(studentData).select();
      if (error && (error as any).code === '23505' && !newStudent.registrationNumber) {
        // Número já usado (matrícula simultânea): gera o próximo e tenta de novo
        studentData.registration_number = await nextRegistrationNumber();
        ({ data, error } = await supabase.from('students').insert(studentData).select());
      }
      if (!error && data) {
        setStudents([...students, data[0] as any]);
      } else {
        alert('Erro ao matricular: ' + error.message);
      }
    }
    
    setIsRegistering(false);
    setEditingId(null);
    setNewStudent(defaultStudentState);
  };

  const handleEdit = (student: any) => {
    setNewStudent({
      ...defaultStudentState,
      name: student.name || '',
      age: student.age?.toString() || '',
      class: student.turma || '',
      guardian: student.parent_name || student.parentName || '',
      phone: student.parent_contact || student.parentContact || '',
      address: student.address || '',
      additionalPhone: student.additional_phone || student.additionalPhone || '',
      medication: student.medication || false,
      medicationDetails: student.medication_details || '',
      allergyMed: student.allergy_med || false,
      allergyMedDetails: student.allergy_med_details || '',
      allergyFood: student.allergy_food || false,
      allergyFoodDetails: student.allergy_food_details || '',
      neurodivergent: student.neurodivergent || false,
      atipicidade: student.atipicidade || '',
      report: student.has_report || student.report || false,
      disability: student.disability || false,
      disabilityDetails: student.disability_details || '',
      surgery: student.surgery || false,
      surgeryDetails: student.surgery_details || '',
      gender: (student.gender as 'M' | 'F') || 'M',
      photoUrl: student.photo_url || student.photoUrl || '',
      registrationNumber: student.registration_number || student.registrationNumber || '',
      shift: student.shift || ''
    });
    setEditingId(student.id);
    setIsRegistering(true);
  };

  const [isUploading, setIsUploading] = useState(false);
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('students')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('students')
        .getPublicUrl(filePath);

      setNewStudent(prev => ({ ...prev, photoUrl: publicUrl }));
    } catch (error: any) {
      alert('Erro no upload: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('students').delete().eq('id', id);
    if (!error) {
      setStudents(students.filter(s => s.id !== id));
    }
    setDeletingId(null);
  };

  // Próximo nº de matrícula: ANO + sequência de 4 dígitos (ex.: 20260001), consultando o banco
  const nextRegistrationNumber = async (): Promise<string> => {
    const year = new Date().getFullYear();
    const { data } = await supabase.from('students').select('registration_number').like('registration_number', `${year}%`);
    const max = (data || [])
      .map((r: any) => String(r.registration_number || ''))
      .filter(n => new RegExp(`^${year}\\d{4}$`).test(n))
      .map(n => parseInt(n.slice(4), 10))
      .reduce((m, n) => Math.max(m, n), 0);
    return `${year}${String(max + 1).padStart(4, '0')}`;
  };

  // Comprovante em meia página A4 (210 x 148,5 mm)
  const generatePDF = async (student: Student) => {
    let regNumber = (student as any).registration_number || (student as any).registrationNumber || '';
    if (!regNumber) {
      // Aluno antigo sem número: gera e salva agora
      regNumber = await nextRegistrationNumber();
      const { error } = await supabase.from('students').update({ registration_number: regNumber }).eq('id', student.id);
      if (!error) setStudents(students.map(x => x.id === student.id ? { ...x, registration_number: regNumber } as any : x));
    }

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [148.5, 210] });
    const today = new Date().toLocaleDateString('pt-BR');
    const INK: [number, number, number] = [20, 25, 43];
    const GRAY: [number, number, number] = [110, 114, 125];
    const ACCENT: [number, number, number] = [31, 58, 158];

    // Faixa superior com a cor da escola
    doc.setFillColor(schoolInfo.primaryColor || '#2B4BC4');
    doc.rect(0, 0, 210, 3, 'F');

    let textX = 12;
    if (schoolInfo.logoUrl) {
      try {
        const logoImg = new Image();
        logoImg.crossOrigin = 'anonymous';
        logoImg.src = schoolInfo.logoUrl;
        await new Promise((resolve) => { logoImg.onload = resolve; logoImg.onerror = resolve; });
        if (logoImg.complete && logoImg.naturalWidth !== 0) {
          const ratio = logoImg.naturalWidth / logoImg.naturalHeight;
          const h = 20;
          const w = h * ratio;
          doc.addImage(logoImg, 'PNG', 12, 8, w, h);
          textX = 12 + w + 8;
        }
      } catch (e) {
        console.warn('Could not load logo for PDF', e);
      }
    }

    const info = [
      schoolInfo.address,
      [schoolInfo.phone && `Tel: ${schoolInfo.phone}`, schoolInfo.cnpj && `CNPJ: ${schoolInfo.cnpj}`].filter(Boolean).join('  |  '),
      schoolInfo.email
    ].filter(Boolean) as string[];
    doc.setTextColor(...INK);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text(info[0] || '', textX, 14);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...GRAY);
    info.slice(1).forEach((l, i) => doc.text(l, textX, 19.5 + i * 5));

    doc.setDrawColor(...INK); doc.setLineWidth(0.4);
    doc.line(12, 32, 198, 32);

    // Título e número de matrícula
    doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
    doc.text('COMPROVANTE DE MATRÍCULA', 12, 43);
    doc.setFontSize(7); doc.setTextColor(...GRAY);
    doc.text('Nº DE MATRÍCULA', 198, 38, { align: 'right' });
    doc.setFontSize(15); doc.setTextColor(...ACCENT);
    doc.text(String(regNumber), 198, 44, { align: 'right' });

    // Dados (rótulo pequeno + valor)
    const field = (label: string, value: string, x: number, y: number, maxW = 90) => {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(...GRAY);
      doc.text(label.toUpperCase(), x, y);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(...INK);
      doc.text(doc.splitTextToSize(value || '---', maxW)[0], x, y + 5.5);
    };
    doc.setDrawColor(200, 200, 205); doc.setLineWidth(0.2);
    doc.line(12, 50, 198, 50);
    field('Aluno', student.name, 12, 57, 180);
    field('Série / Turma', `${student.grade} • ${student.turma}`, 12, 72, 85);
    field('Turno', (student as any).shift || '---', 110, 72, 85);
    field('Responsável', student.parent_name || (student as any).parentName || '', 12, 87, 90);
    field('Contato', student.parent_contact || (student as any).parentContact || '', 110, 87, 85);
    doc.line(12, 98, 198, 98);

    // Declaração
    const tpl = (schoolInfo.contractTemplate || '').trim();
    const text = tpl.length > 5 ? tpl : 'Declaro para os devidos fins que o aluno acima identificado encontra-se regularmente matriculado nesta instituição de ensino no período letivo atual.';
    doc.setFont('helvetica', 'italic'); doc.setFontSize(8.5); doc.setTextColor(...INK);
    doc.text(doc.splitTextToSize(text, 186).slice(0, 4), 12, 105);

    // Assinatura e emissão
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...GRAY);
    doc.text(`Emitido em ${today}`, 12, 132);
    doc.setDrawColor(...INK); doc.setLineWidth(0.3);
    doc.line(128, 128, 198, 128);
    doc.setTextColor(...INK); doc.setFontSize(8.5);
    doc.text(schoolInfo.director || 'Direção', 163, 132.5, { align: 'center' });
    doc.setTextColor(...GRAY); doc.setFontSize(7);
    doc.text('Direção Geral', 163, 136.5, { align: 'center' });

    doc.setFontSize(6.5);
    doc.text('Documento gerado eletronicamente pelo Sistema EPD.', 105, 144, { align: 'center' });

    doc.save(`Comprovante_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  const openNewRegistration = () => {
    setEditingId(null);
    setNewStudent(defaultStudentState);
    setIsRegistering(true);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Alunos</h2>
          <p className="text-[#5B5F6B] font-bold">Cadastro e acompanhamento dos alunos matriculados</p>
        </div>
        <button 
          onClick={openNewRegistration}
          className="px-8 py-4 bg-[#B5532F] text-white rounded-sm font-semibold border-b border-[#9A4224] shadow-sm flex items-center gap-3 transform  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>MATRICULAR ALUNO</span>
        </button>
      </div>

      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Remover Amiguinho?"
            message="Tem certeza que deseja remover este pequeno aventureiro da turma?"
            confirmText="SIM, REMOVER"
            cancelText="NÃO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isRegistering && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-sm border border-[#B5532F] p-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-sm relative"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#B5532F]/10 rounded-full translate-x-12 -translate-y-12" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                   <h3 className="text-3xl font-semibold text-[#9A4224] uppercase">{editingId ? 'Editar Aluno' : 'Nova Matrícula'}</h3>
                </div>

                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Nome do Pequeno</label>
                    <input 
                      required
                      value={newStudent.name}
                      onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                      className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all"
                      placeholder="Ex: Joãozinho Silva"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Idade</label>
                      <input 
                        required
                        type="number"
                        value={newStudent.age}
                        onChange={e => setNewStudent({...newStudent, age: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all"
                        placeholder="7"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Turma</label>
                      <select 
                        required
                        value={newStudent.class}
                        onChange={e => setNewStudent({...newStudent, class: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all appearance-none"
                      >
                        <option value="">Turma...</option>
                        {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Turno</label>
                      <select 
                        required
                        value={newStudent.shift}
                        onChange={e => setNewStudent({...newStudent, shift: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all appearance-none"
                      >
                        <option value="">Turno...</option>
                        <option value="Matutino"> Matutino</option>
                        <option value="Vespertino"> Vespertino</option>
                        <option value="Integral"> Integral</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Responsável</label>
                    <input 
                      required
                      value={newStudent.guardian}
                      onChange={e => setNewStudent({...newStudent, guardian: e.target.value})}
                      className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all"
                      placeholder="Nome do Papai ou Mamãe"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Endereço</label>
                    <input 
                      required
                      value={newStudent.address}
                      onChange={e => setNewStudent({...newStudent, address: e.target.value})}
                      className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all"
                      placeholder="Rua, Número, Bairro"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Telefone</label>
                      <input 
                        required
                        value={newStudent.phone}
                        onChange={e => setNewStudent({...newStudent, phone: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all"
                        placeholder="(00) 00000-0000"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Tel. Adicional</label>
                      <input 
                        value={newStudent.additionalPhone}
                        onChange={e => setNewStudent({...newStudent, additionalPhone: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#B5532F] outline-none transition-all"
                        placeholder="(00) 00000-0000"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Gênero</label>
                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => setNewStudent({...newStudent, gender: 'M'})}
                          className={`flex-1 py-3 rounded-sm font-semibold border transition-all ${newStudent.gender === 'M' ? 'bg-[#ECE8DE] border-[#2B4BC4] text-[#1F3A9E]' : 'bg-gray-50 border-transparent text-gray-400'}`}
                        >
                           MENINO
                        </button>
                        <button 
                          type="button"
                          onClick={() => setNewStudent({...newStudent, gender: 'F'})}
                          className={`flex-1 py-3 rounded-sm font-semibold border transition-all ${newStudent.gender === 'F' ? 'bg-[#F3E0DC] border-[#B5532F] text-[#8F2A22]' : 'bg-gray-50 border-transparent text-gray-400'}`}
                        >
                           MENINA
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Foto do Pequeno</label>
                      <div className="flex gap-4 items-center bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm p-4">
                        <div className="w-16 h-16 bg-white rounded-sm border border-[#B5532F] flex items-center justify-center overflow-hidden shadow-sm">
                          {newStudent.photoUrl ? (
                            <img src={newStudent.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            null)}
                        </div>
                        <div className="flex-1">
                          <input 
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                            id="photo-upload"
                          />
                          <label 
                            htmlFor="photo-upload"
                            className={`w-full py-3 rounded-sm font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${isUploading ? 'bg-gray-100 text-gray-400' : 'bg-[#B5532F] text-white hover:brightness-95 border-b border-[#9A4224]'}`}
                          >
                            {isUploading ? 'ENVIANDO...' : 'UPLOAD DA FOTO'}
                          </label>
                          <p className="text-[10px] font-bold text-gray-400 mt-2 ml-1">Tamanho máx: 2MB</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 pb-4 border-t border-dashed border-[#ECE8DE]">
                    <h4 className="text-2xl font-semibold text-[#14192B] flex items-center gap-3">
                      Saúde e Cuidados
                    </h4>
                    <p className="text-gray-400 font-bold text-xs mt-1 ml-12 uppercase tracking-tight">Informações importantes para a segurança do aluno</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
                    <div className="bg-[#F6F0DA] p-6 rounded-sm border border-[#EBD3C7] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#7A4E10] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.medication} onChange={e => setNewStudent({...newStudent, medication: e.target.checked})} className="w-6 h-6 rounded accent-[#B5532F]" />
                        Medicamento Contínuo?
                      </label>
                      {newStudent.medication && (
                        <input required value={newStudent.medicationDetails} onChange={e => setNewStudent({...newStudent, medicationDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#EBD3C7] rounded-sm font-bold text-sm outline-none focus:border-[#B5532F]" placeholder="Qual e dosagem?" />
                      )}
                    </div>

                    <div className="bg-[#E8E6EE] p-6 rounded-sm border border-[#DCDAE6] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#3A3654] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.neurodivergent} onChange={e => setNewStudent({...newStudent, neurodivergent: e.target.checked})} className="w-6 h-6 rounded accent-[#4A4668]" />
                        Neurodivergente?
                      </label>
                      {newStudent.neurodivergent && (
                        <div className="space-y-3">
                          <select required value={newStudent.atipicidade} onChange={e => setNewStudent({...newStudent, atipicidade: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#DCDAE6] rounded-sm font-bold text-sm outline-none focus:border-[#4A4668]">
                            <option value="">Qual a atipicidade?</option>
                            <option value="TEA">TEA (Autismo)</option>
                            <option value="TOD">TOD (Opositor)</option>
                            <option value="TDAH">TDAH</option>
                            <option value="Outro">Outro</option>
                          </select>
                          <label className="flex items-center gap-2 text-[10px] font-semibold text-[#4A4668] ml-1">
                            <input type="checkbox" checked={newStudent.report} onChange={e => setNewStudent({...newStudent, report: e.target.checked})} className="w-4 h-4 accent-[#4A4668]" />
                            POSSUI LAUDO?
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="bg-[#E3EBE1] p-6 rounded-sm border border-[#CFDDCF] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#244A31] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.allergyMed} onChange={e => setNewStudent({...newStudent, allergyMed: e.target.checked})} className="w-6 h-6 rounded accent-[#4F7F5E]" />
                        Alergia a Medicamento?
                      </label>
                      {newStudent.allergyMed && (
                        <input required value={newStudent.allergyMedDetails} onChange={e => setNewStudent({...newStudent, allergyMedDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#CFDDCF] rounded-sm font-bold text-sm outline-none focus:border-[#4F7F5E]" placeholder="Quais?" />
                      )}
                    </div>

                    <div className="bg-[#F6F0DA] p-6 rounded-sm border border-[#EBD98F] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#7A5A10] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.allergyFood} onChange={e => setNewStudent({...newStudent, allergyFood: e.target.checked})} className="w-6 h-6 rounded accent-[#B88A1E]" />
                        Alergia Alimentar?
                      </label>
                      {newStudent.allergyFood && (
                        <input required value={newStudent.allergyFoodDetails} onChange={e => setNewStudent({...newStudent, allergyFoodDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#EBD98F] rounded-sm font-bold text-sm outline-none focus:border-[#B88A1E]" placeholder="Quais?" />
                      )}
                    </div>

                    <div className="bg-[#E4E8F6] p-6 rounded-sm border border-[#C9D2F0] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#006064] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.disability} onChange={e => setNewStudent({...newStudent, disability: e.target.checked})} className="w-6 h-6 rounded accent-[#2B4BC4]" />
                        Porta Deficiência?
                      </label>
                      {newStudent.disability && (
                        <input required value={newStudent.disabilityDetails} onChange={e => setNewStudent({...newStudent, disabilityDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#C9D2F0] rounded-sm font-bold text-sm outline-none focus:border-[#2B4BC4]" placeholder="Qual?" />
                      )}
                    </div>

                    <div className="bg-[#F3E0DC] p-6 rounded-sm border border-[#EBC9C3] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#880E4F] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.surgery} onChange={e => setNewStudent({...newStudent, surgery: e.target.checked})} className="w-6 h-6 rounded accent-[#8F2A22]" />
                        Fez alguma Cirurgia?
                      </label>
                      {newStudent.surgery && (
                        <input required value={newStudent.surgeryDetails} onChange={e => setNewStudent({...newStudent, surgeryDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#EBC9C3] rounded-sm font-bold text-sm outline-none focus:border-[#8F2A22]" placeholder="Qual e quando?" />
                      )}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setIsRegistering(false)}
                      className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-sm font-semibold border-b border-gray-300 active:translate-y-1 transition-all"
                    >
                      CANCELAR
                    </button>
                    <button 
                      type="submit"
                      className="flex-3 py-4 bg-[#4F7F5E] text-white rounded-sm font-semibold border-b border-[#2F5D3F] active:translate-y-1 transition-all shadow-sm"
                    >
                      FINALIZAR MATRÍCULA 
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {students
          .filter(s => 
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            (s.turma && s.turma.toLowerCase().includes(searchQuery.toLowerCase()))
          )
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(s => (
          <article key={s.id} className="bg-white border border-rule hover:border-ink transition-colors p-6 flex flex-col relative">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-paper-2 overflow-hidden shrink-0 flex items-center justify-center font-display text-2xl text-ink-2">
                {(s.photoUrl || (s as any).photo_url) ? (
                  <img src={s.photoUrl || (s as any).photo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  s.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="label-mono mb-1">{s.grade} · {s.turma}</p>
                <h3 className="font-display text-xl leading-tight">{s.name}</h3>
              </div>
            </div>

            <dl className="grid grid-cols-2 border-y border-rule my-6 py-4 text-sm">
              <div><dt className="label-mono">Presença</dt><dd className="font-display text-2xl mt-1">98%</dd></div>
              <div className="border-l border-rule pl-4"><dt className="label-mono">Média</dt><dd className="font-display text-2xl mt-1">8.5</dd></div>
            </dl>

            <div className="flex items-center gap-1.5 mt-auto text-xs">
              <button onClick={() => setViewingStudent(s)} className="flex-1 h-8 bg-ink text-paper font-medium hover:bg-accent transition-colors">Ficha</button>
              <button onClick={() => generatePDF(s)} className="flex-1 h-8 border border-ink font-medium hover:bg-paper-2 transition-colors">Comprovante</button>
              <button onClick={() => setPortfolioStudent(s)} className="flex-1 h-8 border border-ink font-medium hover:bg-paper-2 transition-colors">Portfólio</button>
            </div>
            <div className="flex justify-between mt-3 label-mono">
              <button onClick={(e) => { e.stopPropagation(); handleEdit(s); }} className="hover:text-accent underline underline-offset-4">Editar</button>
              <button onClick={(e) => { e.stopPropagation(); setDeletingId(s.id); }} className="hover:text-[#8F2A22] underline underline-offset-4">Excluir</button>
            </div>
          </article>
        ))}
      </div>

      {portfolioStudent && <PortfolioModal student={portfolioStudent as any} onClose={() => setPortfolioStudent(null)} />}

      <AnimatePresence>
        {viewingStudent && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-sm border border-[#B5532F] p-10 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-sm relative"
            >
               <button onClick={() => setViewingStudent(null)} className="absolute top-6 right-6 p-2 bg-gray-100 text-gray-400 rounded-full hover:rotate-90 transition-transform">
                 <X className="w-6 h-6" />
               </button>

               <div className="flex flex-col md:flex-row gap-8 items-start mb-10">
                 <div className={`w-32 h-32 rounded-sm border border-[#B5532F] overflow-hidden flex items-center justify-center text-5xl shadow-sm ${viewingStudent.gender === 'F' ? 'bg-[#F7EAE7]' : 'bg-[#F4F1EA]'}`}>
                    {viewingStudent.photo_url || viewingStudent.photoUrl ? <img src={viewingStudent.photo_url || viewingStudent.photoUrl} className="w-full h-full object-cover" /> : (viewingStudent.gender === 'F' ? '' : '')}
                 </div>
                 <div className="flex-1">
                   <div className="flex items-center gap-3 mb-1">
                     <h3 className="text-4xl font-semibold text-[#3D2F0E]">{viewingStudent.name}</h3>
                     <span className={`px-3 py-1 rounded-full text-white text-[10px] font-semibold uppercase ${viewingStudent.gender === 'F' ? 'bg-[#B5532F]' : 'bg-[#2B4BC4]'}`}>
                        {viewingStudent.gender === 'F' ? 'Menina' : 'Menino'}
                     </span>
                   </div>
                   <p className="text-[#B5532F] font-semibold text-lg uppercase tracking-widest mb-4">RA: {viewingStudent.registration_number || viewingStudent.registrationNumber || '---'}</p>
                   
                   <div className="flex flex-wrap gap-2">
                     <span className="px-4 py-2 bg-[#ECE8DE] text-[#1F3A9E] rounded-sm font-semibold text-xs border border-[#C9D2F0]"> {viewingStudent.turma || '---'}</span>
                     <span className="px-4 py-2 bg-[#F3EBCF] text-[#7A5A10] rounded-sm font-semibold text-xs border border-[#E6C35C]"> {viewingStudent.shift || 'Não definido'}</span>
                     <span className="px-4 py-2 bg-[#E8E6EE] text-[#4A4668] rounded-sm font-semibold text-xs border border-[#DCDAE6]"> {viewingStudent.age || '---'} Anos</span>
                   </div>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#B5532F] rounded-full" /> Contatos e Endereço
                    </h4>
                    <div className="bg-gray-50 p-6 rounded-sm space-y-4">
                      <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase">Responsável</p>
                        <p className="font-bold text-[#3D2F0E]">{viewingStudent.parent_name || viewingStudent.parentName || '---'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase">Telefone Principal</p>
                        <p className="font-bold text-[#3D2F0E]">{viewingStudent.parent_contact || viewingStudent.parentContact || '---'}</p>
                      </div>
                      {viewingStudent.additional_phone && (
                        <div>
                          <p className="text-[10px] font-semibold text-gray-400 uppercase">Telefone Adicional</p>
                          <p className="font-bold text-[#3D2F0E]">{viewingStudent.additional_phone}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase">Endereço</p>
                        <p className="font-bold text-[#3D2F0E] text-sm">{viewingStudent.address || '---'}</p>
                      </div>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#4F7F5E] rounded-full" /> Ficha de Saúde
                    </h4>
                    <div className="bg-gray-50 p-6 rounded-sm space-y-4">
                      <div className={`p-3 rounded-sm border ${viewingStudent.medication ? 'bg-orange-50 border-orange-100 text-orange-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Medicamento Contínuo</p>
                        <p className="font-bold text-sm">{viewingStudent.medication ? `Sim: ${viewingStudent.medication_details || ''}` : 'Não'}</p>
                      </div>
                      <div className={`p-3 rounded-sm border ${viewingStudent.neurodivergent ? 'bg-purple-50 border-purple-100 text-purple-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Neurodivergente</p>
                        <p className="font-bold text-sm">{viewingStudent.neurodivergent ? `Sim: ${viewingStudent.atipicidade || ''} ${viewingStudent.has_report ? '(Com Laudo)' : ''}` : 'Não'}</p>
                      </div>
                      <div className={`p-3 rounded-sm border ${viewingStudent.allergy_med || viewingStudent.allergy_food ? 'bg-red-50 border-red-100 text-red-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Alergias</p>
                        <p className="font-bold text-sm">
                          {viewingStudent.allergy_med ? `Remédio: ${viewingStudent.allergy_med_details || ''}` : ''}
                          {viewingStudent.allergy_med && viewingStudent.allergy_food ? ' | ' : ''}
                          {viewingStudent.allergy_food ? `Alimento: ${viewingStudent.allergy_food_details || ''}` : (!viewingStudent.allergy_med ? 'Nenhuma' : '')}
                        </p>
                      </div>
                      <div className={`p-3 rounded-sm border ${viewingStudent.surgery ? 'bg-pink-50 border-pink-100 text-pink-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Cirurgias / Deficiências</p>
                        <p className="font-bold text-sm">
                          {viewingStudent.surgery ? `Cirurgia: ${viewingStudent.surgery_details || ''}` : ''}
                          {viewingStudent.surgery && viewingStudent.disability ? ' | ' : ''}
                          {viewingStudent.disability ? `Deficiência: ${viewingStudent.disability_details || ''}` : (!viewingStudent.surgery ? 'Nenhuma' : '')}
                        </p>
                      </div>
                    </div>
                 </div>
               </div>

               <div className="mt-10 pt-10 border-t-8 border-[#B5532F]/10 space-y-8">
                 <div className="flex items-center justify-between">
                    <h4 className="text-xl font-semibold text-[#3D2F0E] flex items-center gap-3">
                      Diário de Bordo
                    </h4>
                    <button 
                      onClick={() => setIsAddingOccurrence(!isAddingOccurrence)}
                      className="px-6 py-2 bg-[#4F7F5E] text-white rounded-sm font-semibold text-xs border-b border-[#2F5D3F]  transition-all"
                    >
                      {isAddingOccurrence ? 'CANCELAR' : '+ NOVA OCORRÊNCIA'}
                    </button>
                 </div>

                 {isAddingOccurrence && (
                   <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-orange-50 p-6 rounded-sm border border-dashed border-[#B5532F]/30 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <select 
                          value={newOcc.type} 
                          onChange={e => setNewOcc({...newOcc, type: e.target.value})}
                          className="px-4 py-3 bg-white rounded-sm font-bold text-sm outline-none border border-orange-100 focus:border-[#B5532F]"
                        >
                          <option value="Elogio"> Elogio</option>
                          <option value="Comportamento"> Comportamento</option>
                          <option value="Incidente"> Incidente / Acidente</option>
                          <option value="Relatório"> Relatório Pedagógico</option>
                          <option value="Solicitação"> Solicitação</option>
                          <option value="Anotação"> Anotação Geral</option>
                        </select>
                        <input 
                          type="date" 
                          value={newOcc.date} 
                          onChange={e => setNewOcc({...newOcc, date: e.target.value})}
                          className="px-4 py-3 bg-white rounded-sm font-bold text-sm outline-none border border-orange-100 focus:border-[#B5532F]" 
                        />
                      </div>
                      <textarea 
                        value={newOcc.description}
                        onChange={e => setNewOcc({...newOcc, description: e.target.value})}
                        placeholder="Descreva o ocorrido com detalhes..."
                        className="w-full h-32 px-4 py-4 bg-white rounded-sm font-bold text-sm outline-none border border-orange-100 focus:border-[#B5532F] resize-none"
                      />
                      <button 
                        onClick={handleSaveOccurrence}
                        className="w-full py-4 bg-[#B5532F] text-white rounded-sm font-semibold border-b border-[#9A4224] hover:brightness-105 transition-all"
                      >
                        SALVAR NO DIÁRIO
                      </button>
                   </motion.div>
                 )}

                 <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {occurrences.filter(o => o.student_id === viewingStudent.id).length === 0 ? (
                      <p className="text-gray-400 font-bold text-center py-10">Nenhum registro no diário ainda.</p>
                    ) : (
                      occurrences.filter(o => o.student_id === viewingStudent.id).map(o => (
                        <div key={o.id} className="bg-white p-6 rounded-sm border border-gray-100 shadow-sm space-y-2 relative overflow-hidden group">
                           <div className={`absolute top-0 left-0 w-2 h-full ${
                             o.type === 'Elogio' ? 'bg-[#D9B04A]' : 
                             o.type === 'Comportamento' ? 'bg-[#B5532F]' : 
                             o.type === 'Incidente' ? 'bg-[#B3382F]' : 'bg-[#2B4BC4]'
                           }`} />
                           <div className="flex items-center justify-between">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase ${
                                o.type === 'Elogio' ? 'bg-[#F3EBCF] text-[#7A5A10]' : 
                                o.type === 'Comportamento' ? 'bg-orange-100 text-orange-700' : 
                                o.type === 'Incidente' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                              }`}>
                                {o.type}
                              </span>
                              <span className="text-[10px] font-semibold text-gray-400">{new Date(o.date).toLocaleDateString('pt-BR')}</span>
                           </div>
                           <p className="text-gray-600 font-bold leading-relaxed">{o.description}</p>
                        </div>
                      ))
                    )}
                 </div>
               </div>

               <div className="mt-10 flex gap-4">
                  <button onClick={() => { setViewingStudent(null); handleEdit(viewingStudent); }} className="flex-1 py-4 bg-[#E6C35C] text-[#9A4224] rounded-sm font-semibold border-b border-[#B88A1E] active:translate-y-1 transition-all flex items-center justify-center gap-2">
                     EDITAR CADASTRO
                  </button>
                  <button onClick={() => setViewingStudent(null)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-sm font-semibold border-b border-gray-300 active:translate-y-1 transition-all">
                    FECHAR
                  </button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
