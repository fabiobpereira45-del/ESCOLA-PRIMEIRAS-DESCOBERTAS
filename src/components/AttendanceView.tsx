import React, { useState } from 'react';
import { Users, Calendar, CheckCircle2 } from 'lucide-react';
import { Student } from '../types';

export default function AttendanceView({ students, classes }: { students: Student[], classes: any[] }) {
  const [selectedClass, setSelectedClass] = useState('Todas');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  
  const filteredStudents = students.filter(s => 
    selectedClass === 'Todas' || s.turma === selectedClass
  );

  const toggleAttendance = (id: string) => {
    setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const saveAttendance = () => {
    alert('Chamada salva com muito carinho! ');
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Chamada diária</h2>
          <p className="text-[#5B5F6B] font-bold">Registro de presença por turma e data</p>
        </div>
      <div className="flex flex-col md:flex-row items-center gap-6 bg-white p-6 rounded-sm border border-[#ECE8DE] shadow-sm">
        <div className="flex-1 flex items-center gap-4 w-full">
           <div className="p-3 bg-[#ECE8DE] rounded-sm">
             <Users className="w-6 h-6 text-[#1F3A9E]" />
           </div>
           <div className="flex-1">
             <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Filtrar por Turma</label>
             <select 
               value={selectedClass}
               onChange={(e) => setSelectedClass(e.target.value)}
               className="w-full bg-transparent font-semibold text-[#14192B] text-lg outline-none cursor-pointer"
             >
               <option value="Todas">Todas as Turmas</option>
               {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
             </select>
           </div>
        </div>

        <div className="h-10 w-1 bg-gray-100 hidden md:block" />

        <div className="flex-1 flex items-center gap-4 w-full">
           <div className="p-3 bg-[#F3EBCF] rounded-sm">
             <Calendar className="w-6 h-6 text-[#7A5A10]" />
           </div>
           <div className="flex-1">
             <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Data da Chamada</label>
             <input 
               type="date"
               value={selectedDate}
               onChange={(e) => setSelectedDate(e.target.value)}
               className="w-full bg-transparent font-semibold text-[#7A5A10] text-lg outline-none cursor-pointer"
             />
           </div>
        </div>
      </div>
      </div>

      <div className="bg-white rounded-sm border border-[#4F7F5E] shadow-sm overflow-hidden">
        <div className="p-8 bg-[#E3EBE1] border-b border-[#4F7F5E] flex items-center justify-between">
           <h3 className="text-2xl font-semibold text-[#2F5D3F] flex items-center gap-3">
             Lista de Alunos
           </h3>
           <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs font-semibold text-[#2F5D3F] opacity-60">PRESENTES</p>
                <p className="text-2xl font-semibold text-[#2F5D3F]">
                   {Object.values(attendance).filter(Boolean).length} / {filteredStudents.length}
                </p>
              </div>
              <button 
                onClick={saveAttendance}
                className="px-10 py-5 bg-[#2F5D3F] text-white rounded-sm font-semibold border-b border-[#244A31] shadow-sm hover:brightness-110 active:translate-y-1 transition-all"
              >
                SALVAR CHAMADA 
              </button>
           </div>
        </div>
        
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
           {filteredStudents.length === 0 ? (
             <div className="col-span-full py-20 text-center space-y-4">
                <p className="text-gray-400 font-bold">Nenhum aluno encontrado nesta turma.</p>
             </div>
           ) : filteredStudents.map(student => (
              <button 
                key={student.id}
                onClick={() => toggleAttendance(student.id)}
                className={`p-6 rounded-sm border flex items-center gap-6 transition-all transform active:scale-95 ${
                  attendance[student.id] 
                  ? 'bg-[#E3EBE1] border-[#4F7F5E] shadow-inner' 
                  : 'bg-white border-[#ECE8DE] hover:border-[#4F7F5E]/30'
                }`}
              >
                 <div className={`w-16 h-16 rounded-sm border overflow-hidden relative flex items-center justify-center text-4xl ${attendance[student.id] ? 'border-[#4F7F5E] bg-white' : 'border-[#ECE8DE] bg-[#F7F5EF]'}`}>
                    {student.photoUrl ? <img src={student.photoUrl} alt="" className="w-full h-full object-cover" /> : ''}
                    {attendance[student.id] && (
                       <div className="absolute inset-0 bg-[#4F7F5E]/20 flex items-center justify-center">
                          <CheckCircle2 className="text-[#2F5D3F] w-8 h-8 " />
                       </div>
                    )}
                 </div>
                 <div className="flex-1 text-left">
                    <p className={`text-xl font-semibold ${attendance[student.id] ? 'text-[#2F5D3F]' : 'text-[#767A85]'}`}>
                      {student.name}
                    </p>
                    <p className={`text-xs font-semibold uppercase tracking-widest ${attendance[student.id] ? 'text-[#4F7F5E]' : 'text-gray-400'}`}>
                      {attendance[student.id] ? 'Presente' : 'Ausente'}
                    </p>
                 </div>
                 <div className={`w-10 h-10 rounded-full border flex items-center justify-center text-xl shadow-md ${
                   attendance[student.id] ? 'bg-[#2F5D3F] border-white text-white' : 'bg-gray-100 border-gray-200 text-transparent'
                 }`}>
                   ✓
                 </div>
              </button>
           ))}
        </div>
      </div>
    </div>
  );
}
