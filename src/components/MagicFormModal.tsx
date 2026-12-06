import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

export default function MagicFormModal({ title, icon, fields, initialData, onSubmit, onClose, customContent }: any) {
  const [formData, setFormData] = useState<any>(initialData || {});

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-sm border border-[#2B4BC4] p-10 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-sm relative"
      >
        <button onClick={onClose} type="button" className="absolute top-6 right-6 p-2 bg-[#ECE8DE] text-[#1F3A9E] rounded-full hover:rotate-90 transition-transform z-20">
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-4 mb-8">
           <div className="w-16 h-16 bg-[#E6C35C] rounded-sm border border-[#B88A1E] flex items-center justify-center text-4xl shadow-inner">{icon}</div>
           <h3 className="text-3xl font-semibold text-[#14192B] uppercase">{title}</h3>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6">
          {fields.map((f: any) => (
            <div key={f.key} className="space-y-2">
              <label className="text-sm font-semibold text-[#1F3A9E] uppercase tracking-widest ml-1">{f.label}</label>
              {f.type === 'color' ? (
                <div className="grid grid-cols-5 gap-3 p-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm">
                  {['#2B4BC4', '#B5532F', '#4F7F5E', '#E6C35C', '#B3382F', '#5E5A7A', '#B5532F', '#8A8D96', '#8A8D96', '#2A2E3A'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormData({...formData, [f.key]: c})}
                      className={`w-full aspect-square rounded-sm border transition-all  ${formData[f.key] === c ? 'border-white ring-4 ring-[#2B4BC4] scale-105' : 'border-transparent shadow-sm'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <div className="col-span-5 flex items-center gap-4 mt-2 pt-2 border-t-2 border-dashed border-[#ECE8DE]">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase">Personalizada:</span>
                    <input 
                      type="color" 
                      value={formData[f.key] || '#2B4BC4'}
                      onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                      className="w-10 h-10 rounded cursor-pointer bg-transparent"
                    />
                    <input 
                      type="text"
                      value={formData[f.key] || ''}
                      onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                      className="flex-1 bg-white border border-[#ECE8DE] rounded px-3 py-1 font-mono text-xs font-bold"
                      placeholder="#HEX"
                    />
                  </div>
                </div>
              ) : f.type === 'select' ? (
                <select 
                  required={f.required !== false}
                  value={formData[f.key] || ''}
                  onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                  className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#2B4BC4] outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="">Selecione uma opção...</option>
                  {f.options?.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              ) : f.type === 'emoji' ? (
                <div className="grid grid-cols-6 gap-3 p-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm">
                  {['📚', '🧪', '🎨', '🧩', '⚽', '🎭', '📏', '🌍', '🧮', '💻', '🎬', '🦁', '🐘', '🦒', '🐒', '🐢', '🐷', '🍎', '🖍️', '🏫', '👨‍🏫', '👩‍🏫', '📖', '📝'].map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({...formData, [f.key]: emoji})}
                      className={`w-full aspect-square bg-white rounded-sm border flex items-center justify-center text-2xl transition-all  ${formData[f.key] === emoji ? 'border-[#2B4BC4] shadow-inner' : 'border-transparent shadow-sm'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              ) : (
                <input 
                  required={f.required !== false}
                  value={formData[f.key] || ''}
                  onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                  type={f.type || 'text'}
                  className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-sm font-bold focus:border-[#2B4BC4] outline-none transition-all"
                  placeholder={f.placeholder}
                />
              )}
            </div>
          ))}
          
           {customContent}
          
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-sm font-semibold border-b border-gray-300 active:translate-y-1 transition-all">CANCELAR</button>
            <button type="submit" className="flex-3 py-4 bg-[#4F7F5E] text-white rounded-sm font-semibold border-b border-[#2F5D3F] active:translate-y-1 transition-all shadow-sm">SALVAR </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
