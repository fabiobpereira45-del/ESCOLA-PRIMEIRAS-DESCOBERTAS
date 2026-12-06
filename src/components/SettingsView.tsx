import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { supabase } from '../lib/supabase';

export default function SettingsView({ info, setInfo }: { info: any, setInfo: (i: any) => void }) {
  const [formData, setFormData] = useState(info);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setFormData(info);
  }, [info]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `school-logo-${Date.now()}.${fileExt}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('students') 
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('students')
        .getPublicUrl(fileName);

      setFormData((prev: any) => ({ ...prev, logoUrl: publicUrl }));
    } catch (error: any) {
      alert('Erro no upload da logo: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Map camelCase to snake_case for database
      const dbData = {
        name: formData.name,
        address: formData.address,
        cnpj: formData.cnpj,
        director: formData.director,
        logo_url: formData.logoUrl,
        primary_color: formData.primaryColor,
        passing_grade: formData.passingGrade,
        contract_template: formData.contractTemplate
      };

      const { error } = await supabase.from('school_info').upsert({ 
        id: info.id || 1, 
        ...dbData
      });
      
      if (!error) {
        setInfo(formData);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        console.error('Error saving settings:', error);
        alert('Erro ao salvar: ' + error.message);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div>
        <h2 className="text-4xl font-semibold text-[#2A2E3A]">Configurações </h2>
        <p className="text-gray-500 font-bold">Personalize a identidade e as regras da sua escola!</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-20">
        {/* Coluna 1: Dados Básicos */}
        <div className="bg-white p-8 rounded-sm shadow-sm border-b border-gray-200 space-y-6">
          <h3 className="text-xl font-semibold text-[#14192B] flex items-center gap-2">
            Dados Oficiais
          </h3>
          
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Nome da Escola</label>
            <input 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold outline-none focus:border-[#2B4BC4]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">CNPJ</label>
            <input 
              value={formData.cnpj} 
              onChange={e => setFormData({...formData, cnpj: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold outline-none focus:border-[#2B4BC4]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Endereço</label>
            <textarea 
              rows={2}
              value={formData.address} 
              onChange={e => setFormData({...formData, address: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold outline-none focus:border-[#2B4BC4] resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Diretor(a)</label>
            <input 
              value={formData.director} 
              onChange={e => setFormData({...formData, director: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold outline-none focus:border-[#2B4BC4]"
            />
          </div>
        </div>

        {/* Coluna 2: Identidade Visual */}
        <div className="bg-white p-8 rounded-sm shadow-sm border-b border-gray-200 space-y-6">
          <h3 className="text-xl font-semibold text-[#B5532F] flex items-center gap-2">
            Identidade Visual
          </h3>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Logo da Escola</label>
            <div className="flex gap-4 items-center bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm p-4">
              <div className="w-20 h-20 bg-white rounded-sm border border-[#B5532F] flex items-center justify-center overflow-hidden shadow-sm">
                {formData.logoUrl ? (
                  <img src={formData.logoUrl} className="w-full h-full object-contain" />
                ) : (
                  null)}
              </div>
              <div className="flex-1">
                <input 
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label 
                  htmlFor="logo-upload"
                  className={`w-full py-3 rounded-sm font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${isUploading ? 'bg-gray-100 text-gray-400' : 'bg-[#B5532F] text-white hover:brightness-95 shadow-md border-b border-[#9A4224]'}`}
                >
                  {isUploading ? 'ENVIANDO...' : 'UPLOAD DA LOGO'}
                </label>
                <p className="text-[10px] font-bold text-gray-300 mt-2 ml-1">Dê preferência a fundos transparentes (PNG).</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Cor Principal do Sistema</label>
            <div className="flex gap-4 items-center">
              <input 
                type="color"
                value={formData.primaryColor} 
                onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                className="w-16 h-16 rounded-sm cursor-pointer border border-white shadow-md"
              />
              <input 
                value={formData.primaryColor} 
                onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                className="flex-1 px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold uppercase"
              />
            </div>
          </div>

          <div className="p-6 bg-blue-50 rounded-sm border border-blue-100 mt-4">
            <p className="text-xs font-bold text-blue-600 leading-relaxed">
              A cor escolhida será aplicada automaticamente nos documentos PDF e nos cabeçalhos de impressão.
            </p>
          </div>
        </div>

        {/* Coluna 3: Regras e Documentos */}
        <div className="bg-white p-8 rounded-sm shadow-sm border-b border-gray-200 space-y-6">
          <h3 className="text-xl font-semibold text-[#4F7F5E] flex items-center gap-2">
            Regras e Contratos
          </h3>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Nota para Aprovação</label>
            <div className="flex gap-4 items-center">
              <input 
                type="range" min="0" max="10" step="0.5"
                value={formData.passingGrade} 
                onChange={e => setFormData({...formData, passingGrade: parseFloat(e.target.value)})}
                className="flex-1 accent-[#4F7F5E]"
              />
              <span className="w-12 h-12 bg-[#4F7F5E] text-white flex items-center justify-center rounded-sm font-semibold shadow-sm">
                {formData.passingGrade.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Texto do Comprovante/Contrato</label>
            <textarea 
              rows={5}
              value={formData.contractTemplate} 
              onChange={e => setFormData({...formData, contractTemplate: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold outline-none focus:border-[#2B4BC4] text-sm leading-relaxed"
            />
          </div>

          <button 
            type="submit" 
            disabled={isSaving}
            className={`w-full py-5 text-white rounded-sm font-semibold border-b shadow-sm transition-all mt-4 flex items-center justify-center gap-3 ${
              isSaving 
              ? 'bg-gray-400 border-gray-500 cursor-wait' 
              : showSuccess 
                ? 'bg-[#2B4BC4] border-[#1F3A9E]' 
                : 'bg-[#4F7F5E] border-[#2F5D3F] hover:scale-[1.02] active:translate-y-1'
            }`}
          >
            {isSaving ? (
              <>
                <div className="w-5 h-5 border border-white border-t-transparent rounded-full animate-spin" />
                SALVANDO...
              </>
            ) : showSuccess ? (
              <>✓ SALVO COM SUCESSO!</>
            ) : (
              <>SALVAR TUDO ✓</>
            )}
          </button>
          
          <AnimatePresence>
            {showSuccess && (
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-center text-[#2F5D3F] font-bold text-xs mt-3"
              >
                As alterações foram sincronizadas com a nuvem! 
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>
    </div>
  );
}
