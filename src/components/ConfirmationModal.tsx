import React, { useEffect } from 'react';
import { motion } from 'motion/react';

export default function ConfirmationModal({ title, message, confirmText, cancelText, onConfirm, onClose, color }: any) {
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
      className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-sm border p-10 max-w-md w-full shadow-sm relative text-center"
        style={{ borderColor: color }}
      >
        <h3 className="text-2xl font-semibold text-[#3D2F0E] mb-4 uppercase">{title}</h3>
        <p className="text-gray-500 font-bold mb-8">{message}</p>
        
        <div className="flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-sm font-semibold border-b border-gray-300 active:translate-y-1 transition-all"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 py-4 text-white rounded-sm font-semibold border-b active:translate-y-1 transition-all shadow-sm"
            style={{ backgroundColor: color, borderBottomColor: '#8F2A22' }}
          >
            {confirmText}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
