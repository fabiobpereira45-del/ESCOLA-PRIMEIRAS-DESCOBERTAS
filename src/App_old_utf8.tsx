/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  MessageSquare, 
  Calendar, 
  Settings, 
  Home, 
  Library, 
  Package, 
  DollarSign, 
  Image as ImageIcon,
  CheckCircle2,
  Bell,
  Search,
  PlusCircle,
  Menu,
  X,
  ClipboardList,
  Printer,
  Trash2,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Teacher, Announcement, DirectiveMember, FinancialRecord } from './types';
import FinanceView from './components/FinanceView';
import LibraryView from './components/LibraryView';
import GradesView from './components/GradesView';
import CarneView from './components/CarneView';
import EADPortal from './components/EADPortal';
import { jsPDF } from 'jspdf';
import { supabase } from './lib/supabase';

// Theme Colors
const colors = {
  primary: '#2B4BC4',
  primaryBorder: '#1F3A9E',
  secondary: '#B5532F',
  secondaryBorder: '#9A4224',
  success: '#4F7F5E',
  successBorder: '#2F5D3F',
  warning: '#E6C35C',
  warningBorder: '#B88A1E',
  accent: '#B3382F',
  accentBorder: '#8F2A22',
  bg: '#ECE8DE',
  white: '#FBFAF7',
};

type View = 'dashboard' | 'students' | 'classes' | 'subjects' | 'attendance' | 'teachers' | 'grades' | 'communication' | 'library' | 'financial' | 'carne' | 'ead' | 'inventory' | 'photos' | 'directive' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [occurrences, setOccurrences] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [schoolInfo, setSchoolInfo] = useState({
    name: 'Escola Primeiras Descobertas (EPD)',
    address: 'Rua das Descobertas, 123',
    cnpj: '00.000.000/0001-00',
    phone: '(11) 98765-4321',
    email: 'contato@escolapreimeiras.com.br',
    director: 'Prof. Carlos Alberto',
    logoUrl: '/logo.png',
    primaryColor: '#2B4BC4',
    passingGrade: 7.0,
    contractTemplate: 'Declaramos para os devidos fins que o(a) aluno(a) acima identificado(a) encontra-se devidamente matriculado(a) nesta institui├º├úo de ensino para o ano letivo corrente.'
  });
  const [directiveMembers, setDirectiveMembers] = useState<DirectiveMember[]>([
    { id: 'd1', name: 'Dr. Roberto', role: 'Diretor Geral', email: 'roberto@escola.com' },
    { id: 'd2', name: 'Dra. Silvana', role: 'Diretora Acad├¬mica', email: 'silvana@escola.com' },
  ]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [classes, setClasses] = useState([
    { id: '1', name: 'G1', teacher: 'Prof. M├írcia', color: '#B5532F', border: '#9A4224', icon: '­ƒÉú' },
    { id: '2', name: 'G2', teacher: 'Prof. Ricardo', color: '#2B4BC4', border: '#1F3A9E', icon: '­ƒÉÑ' },
    { id: '3', name: 'G3', teacher: 'Prof┬¬. Ana Clara', color: '#E6C35C', border: '#B88A1E', icon: '­ƒªü' },
    { id: '4', name: 'G4', teacher: 'Prof. Jo├úo', color: '#4F7F5E', border: '#2F5D3F', icon: '­ƒÉ©' },
    { id: '5', name: 'G5', teacher: 'Prof┬¬. Bia', color: '#B3382F', border: '#8F2A22', icon: '­ƒÉ×' },
    { id: '6', name: '1┬║ Ano', teacher: 'Prof. Pedro', color: '#2B4BC4', border: '#1F3A9E', icon: '­ƒªë' },
    { id: '7', name: '2┬║ Ano', teacher: 'Prof┬¬. S├┤nia', color: '#B5532F', border: '#9A4224', icon: '­ƒÉÿ' },
    { id: '8', name: '3┬║ Ano', teacher: 'Prof. Marcos', color: '#4F7F5E', border: '#2F5D3F', icon: '­ƒªû' },
    { id: '9', name: '4┬║ Ano', teacher: 'Prof┬¬. Hel├┤', color: '#E6C35C', border: '#B88A1E', icon: '­ƒªï' },
    { id: '10', name: '5┬║ Ano', teacher: 'Prof. Lucca', color: '#B3382F', border: '#8F2A22', icon: '­ƒªà' },
  ]);
  const [inventory, setInventory] = useState([
    { id: '1', name: 'Giz Colorido', stock: 45, min: 20, unit: 'Caixas', icon: '­ƒûì´©Å' },
    { id: '2', name: 'Papel A4', stock: 12, min: 25, unit: 'Resmas', icon: '­ƒôä' },
    { id: '3', name: 'L├ípis de Cor', stock: 120, min: 50, unit: 'Unidades', icon: 'Ô£Å´©Å' },
    { id: '4', name: 'Borracha', stock: 8, min: 15, unit: 'Unidades', icon: '­ƒº╝' },
  ]);
  const [albums, setAlbums] = useState([
    { id: '1', title: 'Festa da Primavera ­ƒî', count: 42, date: 'Setembro 2024', cover: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=400&q=80' },
    { id: '2', title: 'Passeio ao Zool├│gico ­ƒªü', count: 128, date: 'Agosto 2024', cover: 'https://images.unsplash.com/photo-1544367567-0f2fe5509f71?w=400&q=80' },
    { id: '3', title: 'Semana de Artes ­ƒÄ¿', count: 56, date: 'Julho 2024', cover: 'https://images.unsplash.com/photo-1513364235703-01308a0d4cbb?w=400&q=80' },
  ]);
  const [financialRecords, setFinancialRecords] = useState([
    { id: 'f1', studentId: '1', type: 'tuition', amount: 850.00, dueDate: '2024-10-10', status: 'paid' },
    { id: 'f2', studentId: '1', type: 'tuition', amount: 850.00, dueDate: '2024-11-10', status: 'pending' },
    { id: 'f3', studentId: '2', type: 'fee', amount: 150.00, dueDate: '2024-10-05', status: 'overdue' },
  ]);
  const [libraryBooks, setLibraryBooks] = useState([
    { id: 'b1', title: 'O Pequeno Pr├¡ncipe', author: 'Antoine de Saint-Exup├ry', category: 'Infantil', available: true },
    { id: 'b2', title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Literatura', available: false, loanedTo: 'Pedro Silva', dueDate: '2024-10-20' },
    { id: 'b3', title: 'Harry Potter e a Pedra Filosofal', author: 'J.K. Rowling', category: 'Fantasia', available: true },
  ]);

  useEffect(() => {
    async function loadData() {
      const { data: studentData } = await supabase.from('students').select('*');
      if (studentData) setStudents(studentData as any);

      const { data: teacherData } = await supabase.from('teachers').select('*');
      if (teacherData) {
        setTeachers(teacherData.map(t => ({
          ...t,
          classes: t.classes || [],
          photoUrl: t.photo_url || t.photoUrl
        })) as any);
      }

      const { data: announcementData } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
      if (announcementData) setAnnouncements(announcementData as any);
      
      const { data: classesData } = await supabase.from('classes').select('*');
      if (classesData) setClasses(classesData as any);

      const { data: invData } = await supabase.from('inventory').select('*');
      if (invData) setInventory(invData as any);

      const { data: albumData } = await supabase.from('albums').select('*');
      if (albumData) setAlbums(albumData as any);

      const { data: finData } = await supabase.from('financial_records').select('*');
      if (finData) setFinancialRecords(finData as any);

      const { data: bookData } = await supabase.from('books').select('*');
      if (bookData) setLibraryBooks(bookData as any);

      const { data: dirData } = await supabase.from('directive').select('*');
      if (dirData) setDirectiveMembers(dirData as any);

      const { data: occData } = await supabase.from('student_occurrences').select('*').order('date', { ascending: false });
      if (occData) setOccurrences(occData as any);

      const { data: subData } = await supabase.from('subjects').select('*');
      if (subData) setSubjects(subData as any);

      const { data: schoolData } = await supabase.from('school_info').select('*').single();
      if (schoolData) {
        setSchoolInfo({
          ...schoolData,
          logoUrl: schoolData.logo_url || schoolData.logoUrl || '/logo.png',
          primaryColor: schoolData.primary_color || schoolData.primaryColor || '#2B4BC4',
          passingGrade: schoolData.passing_grade || schoolData.passingGrade || 7.0,
          contractTemplate: schoolData.contract_template || schoolData.contractTemplate || 'Declaro que o aluno acima est├í devidamente matriculado nesta institui├º├úo de ensino no per├¡odo letivo atual.'
        } as any);
      }
    }
    loadData();
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Vis├úo Geral', icon: Home, color: '#2B4BC4', emoji: '­ƒÅá' },
    { id: 'students', label: 'Alunos', icon: Users, color: '#B5532F', emoji: '­ƒÄÆ' },
    { id: 'classes', label: 'Turmas', icon: Users, color: '#2B4BC4', emoji: '­ƒÅ½' },
    { id: 'subjects', label: 'Disciplinas', icon: BookOpen, color: '#5E5A7A', emoji: '­ƒôÜ' },
    { id: 'attendance', label: 'Chamada', icon: ClipboardList, color: '#4F7F5E', emoji: '­ƒôØ' },
    { id: 'teachers', label: 'Professores', icon: GraduationCap, color: '#E6C35C', emoji: '­ƒìÄ' },
    { id: 'grades', label: 'Notas', icon: CheckCircle2, color: '#B3382F', emoji: 'Ô¡É' },
    { id: 'communication', label: 'Recados', icon: MessageSquare, color: '#B5532F', emoji: '­ƒôî' },
    { id: 'library', label: 'Biblioteca', icon: Library, color: '#2B4BC4', emoji: '­ƒôÜ' },
    { id: 'financial', label: 'Financeiro', icon: DollarSign, color: '#E6C35C', emoji: '­ƒÆ░' },
    { id: 'carne', label: 'Gerar Carn├¬', icon: Printer, color: '#B5532F', emoji: '­ƒÄ½' },
    { id: 'ead', label: 'EAD', icon: BookOpen, color: '#B3382F', emoji: '­ƒÆ╗' },
    { id: 'inventory', label: 'Estoque', icon: Package, color: '#4F7F5E', emoji: '­ƒôª' },
    { id: 'photos', label: 'Fotos', icon: ImageIcon, color: '#B5532F', emoji: '­ƒû╝´Å' },
    { id: 'directive', label: 'Diretoria', icon: ShieldCheck, color: '#2B4BC4', emoji: '­ƒæö' },
    { id: 'settings', label: 'Configura├º├Áes', icon: Settings, color: '#767A85', emoji: 'ÔÜÖ´Å' },
  ];

  return (
    <div className="min-h-screen flex text-gray-800 font-sans overflow-hidden print:block print:bg-white" style={{ backgroundColor: colors.bg }}>
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -250 }}
            className="w-64 bg-white border-r-8 border-[#2B4BC4] shadow-sm flex flex-col z-20 print:hidden"
          >
            <div className="p-6 flex items-center gap-3 border-b border-[#ECE8DE]">
              <div className="w-12 h-12 bg-[#2B4BC4] rounded-md flex items-center justify-center shadow-md border-b border-[#1F3A9E]">
                <GraduationCap className="text-white w-7 h-7" />
              </div>
              <h1 className="font-semibold text-xl tracking-tight text-[#14192B]">EPD</h1>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-3">
              <p className="text-[#1F3A9E] font-semibold uppercase text-[10px] tracking-widest mb-2 px-2">Menu Principal</p>
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-md transition-all duration-200 border ${
                    currentView === item.id 
                    ? 'bg-[#ECE8DE] text-[#1F3A9E] border-[#2B4BC4] font-semibold shadow-sm' 
                    : 'hover:bg-gray-50 text-[#767A85] border-transparent'
                  }`}
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-sm">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="p-4 border-t border-[#ECE8DE]">
              <div className="p-4 bg-[#F3EBCF] rounded-md border border-[#B88A1E]">
                <p className="text-[10px] font-semibold text-[#7A5A10] mb-2 uppercase">Capacidade</p>
                <div className="h-3 bg-white rounded-full overflow-hidden">
                  <div className="h-full bg-[#4F7F5E] w-[85%]"></div>
                </div>
                <p className="text-[9px] text-[#7A5A10] mt-1 text-center font-bold">185 / 220 Alunos</p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden print:block print:overflow-visible">
        {/* Header */}
        <header className="h-20 bg-[#2B4BC4] px-8 flex items-center justify-between border-b border-[#1F3A9E] shrink-0 shadow-sm print:hidden">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-white/20 hover:bg-white/30 rounded-md text-white transition-all">
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
              <input 
                type="text" 
                placeholder="Procurar..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white/20 border border-white/30 rounded-full w-64 focus:bg-white focus:text-gray-800 transition-all outline-none placeholder:text-white/60 text-white font-bold"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 text-white">
            <div className="flex gap-2">
              <button className="bg-[#4F7F5E] hover:bg-white/10 text-white font-semibold py-2 px-4 rounded-md border-b border-[#2F5D3F] text-sm flex items-center gap-2">
                <span>­ƒôó Mural</span>
              </button>
              <button 
                onClick={() => setCurrentView('financial')}
                className="bg-[#E6C35C] text-[#3D2F0E] font-semibold py-2 px-4 rounded-md border-b border-[#B88A1E] text-sm flex items-center gap-2  transition-all"
              >
                <span>­ƒÆ░ Caixa</span>
              </button>
            </div>
            <div className="flex items-center gap-3 bg-[#1F3A9E] p-2 pr-4 rounded-full border border-white/20">
              <div className="w-10 h-10 bg-white rounded-full border border-[#E6C35C] overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Profile" />
              </div>
              <div>
                <p className="text-xs font-semibold leading-none uppercase">Coordenador</p>
                <p className="font-semibold text-sm">Prof. Carlos</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-10 print:p-0 print:overflow-visible">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {currentView === 'dashboard' && <Dashboard students={students} announcements={announcements} financialRecords={financialRecords} />}
              {currentView === 'subjects' && <SubjectsView subjects={subjects} setSubjects={setSubjects} />}
              {currentView === 'attendance' && <AttendanceView students={students} classes={classes} />}
              {currentView === 'teachers' && <TeachersView teachers={teachers} setTeachers={setTeachers} subjects={subjects} />}
              {currentView === 'communication' && <CommunicationView announcements={announcements} setAnnouncements={setAnnouncements} />}
              {currentView === 'grades' && <GradesView />}

              {currentView === 'students' && <StudentsView students={students} setStudents={setStudents} schoolInfo={schoolInfo} searchQuery={searchQuery} classes={classes} occurrences={occurrences} setOccurrences={setOccurrences} />}
              {currentView === 'classes' && <ClassesView classes={classes} setClasses={setClasses} students={students} />}
              {currentView === 'library' && <LibraryView books={libraryBooks} setBooks={setLibraryBooks} />}
              {currentView === 'financial' && <FinanceView records={financialRecords} setRecords={setFinancialRecords} students={students} teachers={teachers} classes={classes} />}
              {currentView === 'carne' && <CarneView students={students} financialRecords={financialRecords} schoolInfo={schoolInfo} />}
              {currentView === 'ead' && (
                <EADPortal 
                  studentRecords={financialRecords.filter(r => students.length > 0 && r.studentId === students[0].id)} 
                />
              )}
              {currentView === 'inventory' && <InventoryView items={inventory} setItems={setInventory} />}
              {currentView === 'photos' && <PhotosView albums={albums} setAlbums={setAlbums} />}
              {currentView === 'directive' && <DirectiveView members={directiveMembers} setMembers={setDirectiveMembers} />}
              {currentView === 'settings' && <SettingsView info={schoolInfo} setInfo={setSchoolInfo} />}
              {/* Other views */}
              {false && (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <div className="p-8 bg-white rounded-md shadow-sm mb-4 transform ">
                    <Settings className="w-12 h-12 stroke-[1.5]" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-500">M├│dulo em constru├º├úo</h3>
                  <p>Estamos preparando algo incr├¡vel para as crian├ºas!</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function Dashboard({ students, announcements, financialRecords }: { students: Student[], announcements: Announcement[], financialRecords: FinancialRecord[] }) {
  const pendingPayments = financialRecords.filter(r => r.status === 'pending').length;
  const overduePayments = financialRecords.filter(r => r.status === 'overdue').length;
  const totalAmount = financialRecords.reduce((acc, r) => acc + r.amount, 0);

  // Get birthdays in the current month
  const currentMonth = new Date().getMonth();
  const birthdayBoys = students.filter(s => {
    if (!s.birthDate) return false;
    const bDate = new Date(s.birthDate);
    return bDate.getMonth() === currentMonth;
  });

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div className="animate-in fade-in slide-in-from-left duration-700">
          <h2 className="text-5xl font-semibold text-[#14192B]">Resumo Escolar ­ƒÜÇ</h2>
          <p className="text-[#5B5F6B] font-bold text-lg mt-1">Tudo sob controle na Escola Primeiras Descobertas!</p>
        </div>
        <div className="flex gap-4">
          <div className="hidden md:flex flex-col items-end justify-center px-6 py-2 bg-white rounded-md border border-[#ECE8DE] shadow-sm">
            <p className="text-[10px] font-semibold text-[#2B4BC4] uppercase">Data de Hoje</p>
            <p className="font-semibold text-[#1F3A9E]">{new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          </div>
          <button className="bg-[#B3382F] text-white py-4 px-8 rounded-md border-b border-[#8F2A22] font-semibold flex items-center gap-3 shadow-sm transform hover:-translate-y-1 transition-all active:translate-y-1">
            <span className="text-2xl">­ƒÆ╗</span> <span>AULA AO VIVO</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Exploradores', count: students.length, color: '#2B4BC4', borderColor: '#1F3A9E', icon: '­ƒÄÆ', desc: 'Pequenos matriculados' },
          { label: 'Frequ├¬ncia', count: '96%', color: '#4F7F5E', borderColor: '#2F5D3F', icon: 'Ô£à', desc: 'M├®dia mensal' },
          { label: 'Pend├¬ncias', count: pendingPayments + overduePayments, color: '#E6C35C', borderColor: '#B88A1E', icon: '­ƒÆ░', desc: 'Mensalidades em aberto' },
          { label: 'Avisos', count: announcements.length, color: '#B5532F', borderColor: '#9A4224', icon: '­ƒôî', desc: 'Recados no mural' },
        ].map((stat, i) => (
          <div 
            key={i} 
            className="rounded-md border p-8 shadow-sm flex flex-col gap-2 relative overflow-hidden group transition-all  "
            style={{ backgroundColor: stat.color, borderColor: stat.borderColor }}
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full  transition-transform duration-500" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-5xl ">{stat.icon}</span>
              <p className="text-white font-semibold text-[10px] uppercase tracking-widest bg-black/10 px-3 py-1 rounded-full">{stat.label}</p>
            </div>
            <p className="text-4xl font-semibold text-white mt-4 relative z-10">{stat.count}</p>
            <p className="text-white/80 font-bold text-xs relative z-10">{stat.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Recent Announcements */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-md border border-[#B5532F] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#B5532F]/5 -translate-y-32 translate-x-32 rounded-full" />
            <div className="flex items-center justify-between mb-8 border-b border-dashed border-[#B5532F] pb-6">
              <div className="flex items-center gap-4">
                <span className="text-4xl">­ƒôî</span>
                <h3 className="text-3xl font-semibold text-[#9A4224]">Mural de Avisos</h3>
              </div>
              <span className="bg-[#B5532F] text-white px-4 py-1 rounded-full text-xs font-semibold uppercase">Importante</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.slice(0, 4).map(ann => (
                <div key={ann.id} className="p-6 rounded-md bg-[#F3E6DF] border-l-4 border-[#B5532F] shadow-sm flex flex-col hover:bg-[#EBD3C7] transition-colors cursor-pointer">
                  <h4 className="font-semibold text-[#9A4224] text-lg mb-2 capitalize">{ann.title}</h4>
                  <p className="text-sm text-[#7A3319] font-medium leading-relaxed flex-1">{ann.content}</p>
                  <p className="text-[10px] text-[#B5532F] mt-4 font-semibold uppercase tracking-widest bg-white/50 self-start px-3 py-1 rounded-full">{ann.date}</p>
                </div>
              ))}
            </div>
            <button className="mt-8 w-full py-4 bg-[#B5532F] text-white rounded-md font-semibold text-lg border-b border-[#9A4224] shadow-sm hover:brightness-110 active:translate-y-1 transition-all">VER TODOS OS RECADOS</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="bg-[#4F7F5E] rounded-md border border-[#2F5D3F] p-8 shadow-sm flex flex-col justify-between">
                <div>
                   <div className="flex items-center gap-3 mb-4">
                      <span className="text-3xl">­ƒÆ╣</span>
                      <h3 className="text-2xl font-semibold text-white">Metas</h3>
                   </div>
                   <p className="text-white/90 font-bold mb-6">Estamos com 92% da meta de rematr├¡culas atingida!</p>
                </div>
                <div className="space-y-2">
                   <div className="h-4 bg-white/30 rounded-full overflow-hidden">
                      <div className="h-full bg-white w-[92%] shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                   </div>
                   <p className="text-right text-white font-semibold text-xs uppercase">Meta: 200 Alunos</p>
                </div>
             </div>
             
             <div className="bg-white rounded-md border border-[#2B4BC4] p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                   <span className="text-3xl">­ƒÄé</span>
                   <h3 className="text-2xl font-semibold text-[#14192B]">Anivers├írios</h3>
                </div>
                <div className="space-y-4">
                   {birthdayBoys.length > 0 ? (
                     birthdayBoys.slice(0, 3).map((s, i) => (
                       <div key={i} className="flex items-center gap-3 bg-[#ECE8DE] p-3 rounded-md border-b border-[#2B4BC4]">
                          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-sm shadow-inner">­ƒÄê</div>
                          <p className="font-semibold text-[#1F3A9E] text-xs">{s.name}</p>
                       </div>
                     ))
                   ) : (
                     <p className="text-gray-400 font-bold text-sm text-center py-4">Nenhum anivers├írio este m├¬s</p>
                   )}
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-8">
          <div className="bg-[#2B4BC4] rounded-md border border-[#1F3A9E] p-8 shadow-sm flex flex-col gap-4 group  transition-transform">
            <div className="w-20 h-20 bg-white rounded-md flex items-center justify-center shadow-inner text-5xl transition-transform">­ƒªü</div>
            <div>
              <h3 className="text-3xl font-semibold text-white leading-tight">Turma Le├úozinho</h3>
              <p className="text-white/80 font-bold mb-4">Veja as fotos do lanche de hoje!</p>
              <button className="bg-white text-[#1F3A9E] px-6 py-3 rounded-md font-semibold text-sm border-b border-gray-200 w-full active:scale-95 transition-all">VER ├üLBUM DO DIA</button>
            </div>
          </div>

          <div className="bg-[#E6C35C] rounded-md border border-[#B88A1E] p-8 shadow-sm">
             <div className="flex items-center gap-4 mb-6">
                <span className="text-4xl">­ƒìÄ</span>
                <h3 className="text-2xl font-semibold text-[#3D2F0E]">Educadores</h3>
             </div>
             <div className="space-y-4">
                {['Prof┬¬. M├írcia', 'Prof. Ricardo', 'Prof┬¬. Ana Clara'].map((t, i) => (
                  <div key={i} className="flex items-center gap-4 bg-white/50 p-3 rounded-md border-b border-[#B88A1E] hover:bg-white transition-colors cursor-pointer">
                    <div className="w-10 h-10 bg-white rounded-full border border-[#B88A1E] overflow-hidden flex items-center justify-center text-lg">­ƒæÔÇì­ƒÅ½</div>
                    <div>
                      <p className="font-semibold text-[#767A85] text-sm leading-none">{t}</p>
                      <p className="text-[10px] text-[#8A8D96] font-bold mt-1 uppercase">Presente</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="bg-[#767A85] rounded-md border border-[#455A64] p-8 shadow-sm text-white">
             <h3 className="text-xl font-semibold mb-4 flex items-center gap-2"><span>­ƒøí´Å</span> Seguran├ºa</h3>
             <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold bg-black/10 p-3 rounded-md">
                   <span>Backup Di├írio</span>
                   <span className="text-[#4F7F5E]">CONCLU├ìDO</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold bg-black/10 p-3 rounded-md">
                   <span>C├ómeras Online</span>
                   <span className="text-[#4F7F5E]">ATIVO</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentsView({ students, setStudents, schoolInfo, searchQuery, classes, occurrences, setOccurrences }: { students: Student[], setStudents: (s: Student[]) => void, schoolInfo: any, searchQuery: string, classes: any[], occurrences: any[], setOccurrences: (o: any[]) => void }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingStudent, setViewingStudent] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  // States for new occurrence
  const [isAddingOccurrence, setIsAddingOccurrence] = useState(false);
  const [newOcc, setNewOcc] = useState({ type: 'Anota├º├úo', description: '', date: new Date().toISOString().split('T')[0] });

  const handleSaveOccurrence = async () => {
    if (!newOcc.description) return;
    const data = { ...newOcc, student_id: viewingStudent.id };
    const { data: saved, error } = await supabase.from('student_occurrences').insert(data).select();
    if (!error && saved) {
      setOccurrences([saved[0], ...occurrences]);
      setNewOcc({ type: 'Anota├º├úo', description: '', date: new Date().toISOString().split('T')[0] });
      setIsAddingOccurrence(false);
    } else {
      alert('Erro ao salvar ocorr├¬ncia: ' + error?.message);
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

  const handleRegister = async (e: any) => {
    e.preventDefault();
    const regNumber = newStudent.registrationNumber || `EPD-2026-${Math.floor(1000 + Math.random() * 9000)}`;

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
      // Sa├║de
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
        console.error('Update error:', error);
        alert('Erro ao atualizar: ' + error.message);
      }
    } else {
      const { data, error } = await supabase.from('students').insert(studentData).select();
      if (!error && data) {
        setStudents([...students, data[0] as any]);
      } else {
        console.error('Insert error:', error);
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

  const generatePDF = async (student: Student) => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString('pt-BR');
    
    // Header background
    doc.setFillColor(schoolInfo.primaryColor);
    doc.rect(0, 0, 210, 45, 'F');
    
    let textX = 105;
    let textAlign: "center" | "left" = "center";

    // Logo with aspect ratio
    if (schoolInfo.logoUrl) {
      try {
        const logoImg = new Image();
        logoImg.crossOrigin = "anonymous";
        logoImg.src = schoolInfo.logoUrl;
        await new Promise((resolve) => {
          logoImg.onload = resolve;
          logoImg.onerror = resolve;
        });
        if (logoImg.complete && logoImg.naturalWidth !== 0) {
          const imgProps = (doc as any).getImageProperties(logoImg);
          const ratio = imgProps.width / imgProps.height;
          const h = 35;
          const w = h * ratio;
          doc.addImage(logoImg, 'PNG', 15, 5, w, h);
          textX = 20 + w + 10; // Margin + logo + padding
          textAlign = "left";
        }
      } catch (e) {
        console.warn("Could not load logo for PDF", e);
      }
    }
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`${schoolInfo.address}`, textX, 18, { align: textAlign });
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tel: ${schoolInfo.phone} | CNPJ: ${schoolInfo.cnpj}`, textX, 26, { align: textAlign });
    doc.text(`Email: ${schoolInfo.email}`, textX, 34, { align: textAlign });

    // Title
    doc.setTextColor(1, 87, 155); // Dark blue
    doc.setFontSize(26);
    doc.setFont('helvetica', 'bold');
    doc.text('COMPROVANTE DE MATR├ìCULA', 105, 60, { align: 'center' });
    
    // Decorative Line
    doc.setDrawColor(79, 195, 247);
    doc.setLineWidth(1);
    doc.line(40, 65, 170, 65);

    // Body
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    const startY = 85;
    const spacing = 12;

    doc.setFont('helvetica', 'bold');
    doc.text('DADOS DO ALUNO', 20, startY - 10);
    doc.setLineWidth(0.5);
    doc.line(20, startY - 7, 190, startY - 7);

    doc.setFont('helvetica', 'bold'); doc.text('Nome Completo:', 20, startY);
    doc.setFont('helvetica', 'normal'); doc.text(student.name, 60, startY);

    doc.setFont('helvetica', 'bold'); doc.text('N┬║ Matr├¡cula:', 20, startY + spacing);
    doc.setFont('helvetica', 'bold'); doc.setTextColor(216, 67, 21); // Orange accent
    doc.text((student as any).registration_number || (student as any).registrationNumber || 'GERANDO...', 60, startY + spacing);
    doc.setTextColor(60, 60, 60);

    doc.setFont('helvetica', 'bold'); doc.text('S├rie / Turma:', 20, startY + spacing * 2);
    doc.setFont('helvetica', 'normal'); doc.text(`${student.grade} ÔÇó ${student.turma}`, 60, startY + spacing * 2);

    doc.setFont('helvetica', 'bold'); doc.text('Respons├ível:', 20, startY + spacing * 3);
    doc.setFont('helvetica', 'normal'); doc.text(student.parent_name || (student as any).parentName || '---', 60, startY + spacing * 3);

    doc.setFont('helvetica', 'bold'); doc.text('Contato:', 20, startY + spacing * 4);
    doc.setFont('helvetica', 'normal'); doc.text(student.parent_contact || (student as any).parentContact || '---', 60, startY + spacing * 4);

    // Declaration
    const text = schoolInfo.contractTemplate || 'Declaro para os devidos fins que o aluno acima identificado encontra-se regularmente matriculado nesta institui├º├úo de ensino no per├¡odo letivo atual.';
    const splitText = doc.splitTextToSize(text, 170);
    doc.setFont('helvetica', 'italic');
    doc.text(splitText, 20, startY + spacing * 6);
    doc.setFont('helvetica', 'normal');

    // Date
    doc.text(`Emitido em: ${today}`, 20, 200);

    // Signature
    doc.line(60, 240, 150, 240);
    doc.setFontSize(10);
    doc.text(schoolInfo.director, 105, 245, { align: 'center' });
    doc.text('Diretoria Geral', 105, 250, { align: 'center' });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Documento gerado eletronicamente pelo Sistema EPD.', 105, 285, { align: 'center' });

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
          <h2 className="text-4xl font-semibold text-[#14192B]">Exploradores ­ƒÄÆ</h2>
          <p className="text-[#5B5F6B] font-bold">Nossa turminha de aventureiros!</p>
        </div>
        <button 
          onClick={openNewRegistration}
          className="px-8 py-4 bg-[#B5532F] text-white rounded-md font-semibold border-b border-[#9A4224] shadow-sm flex items-center gap-3 transform  transition-all"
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
            cancelText="N├âO, MANTER"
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
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-md border border-[#B5532F] p-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-sm relative"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#B5532F]/10 rounded-full translate-x-12 -translate-y-12" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-16 h-16 bg-[#E6C35C] rounded-md border border-[#B88A1E] flex items-center justify-center text-4xl shadow-inner">­ƒº</div>
                   <h3 className="text-3xl font-semibold text-[#9A4224] uppercase">{editingId ? 'Editar Aluno' : 'Nova Matr├¡cula'}</h3>
                </div>

                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Nome do Pequeno</label>
                    <input 
                      required
                      value={newStudent.name}
                      onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                      className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all"
                      placeholder="Ex: Jo├úozinho Silva"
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
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all"
                        placeholder="7"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Turma</label>
                      <select 
                        required
                        value={newStudent.class}
                        onChange={e => setNewStudent({...newStudent, class: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all appearance-none"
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
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all appearance-none"
                      >
                        <option value="">Turno...</option>
                        <option value="Matutino">ÔÿÇ´Å Matutino</option>
                        <option value="Vespertino">­ƒîñ´Å Vespertino</option>
                        <option value="Integral">­ƒòÆ Integral</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Respons├ível</label>
                    <input 
                      required
                      value={newStudent.guardian}
                      onChange={e => setNewStudent({...newStudent, guardian: e.target.value})}
                      className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all"
                      placeholder="Nome do Papai ou Mam├úe"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Endere├ºo</label>
                    <input 
                      required
                      value={newStudent.address}
                      onChange={e => setNewStudent({...newStudent, address: e.target.value})}
                      className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all"
                      placeholder="Rua, N├║mero, Bairro"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Telefone</label>
                      <input 
                        required
                        value={newStudent.phone}
                        onChange={e => setNewStudent({...newStudent, phone: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all"
                        placeholder="(00) 00000-0000"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Tel. Adicional</label>
                      <input 
                        value={newStudent.additionalPhone}
                        onChange={e => setNewStudent({...newStudent, additionalPhone: e.target.value})}
                        className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#B5532F] outline-none transition-all"
                        placeholder="(00) 00000-0000"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">G├¬nero</label>
                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => setNewStudent({...newStudent, gender: 'M'})}
                          className={`flex-1 py-3 rounded-md font-semibold border transition-all ${newStudent.gender === 'M' ? 'bg-[#ECE8DE] border-[#2B4BC4] text-[#1F3A9E]' : 'bg-gray-50 border-transparent text-gray-400'}`}
                        >
                          ­ƒæª MENINO
                        </button>
                        <button 
                          type="button"
                          onClick={() => setNewStudent({...newStudent, gender: 'F'})}
                          className={`flex-1 py-3 rounded-md font-semibold border transition-all ${newStudent.gender === 'F' ? 'bg-[#F3E0DC] border-[#B5532F] text-[#8F2A22]' : 'bg-gray-50 border-transparent text-gray-400'}`}
                        >
                          ­ƒæº MENINA
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Foto do Pequeno</label>
                      <div className="flex gap-4 items-center bg-[#F7F5EF] border border-[#ECE8DE] rounded-md p-4">
                        <div className="w-16 h-16 bg-white rounded-md border border-[#B5532F] flex items-center justify-center overflow-hidden shadow-sm">
                          {newStudent.photoUrl ? (
                            <img src={newStudent.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-2xl">­ƒô</span>
                          )}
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
                            className={`w-full py-3 rounded-md font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${isUploading ? 'bg-gray-100 text-gray-400' : 'bg-[#B5532F] text-white hover:brightness-95 border-b border-[#9A4224]'}`}
                          >
                            {isUploading ? 'ENVIANDO...' : 'UPLOAD DA FOTO'}
                          </label>
                          <p className="text-[10px] font-bold text-gray-400 mt-2 ml-1">Tamanho m├íx: 2MB</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sa├║de e Cuidados */}
                  <div className="pt-8 pb-4 border-t border-dashed border-[#ECE8DE]">
                    <h4 className="text-2xl font-semibold text-[#14192B] flex items-center gap-3">
                      <span className="bg-[#ECE8DE] p-2 rounded-md text-lg">­ƒ║</span> Sa├║de e Cuidados
                    </h4>
                    <p className="text-gray-400 font-bold text-xs mt-1 ml-12 uppercase tracking-tight">Informa├º├Áes importantes para a seguran├ºa do aluno</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
                    <div className="bg-[#F6F0DA] p-6 rounded-md border border-[#EBD3C7] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#7A4E10] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.medication} onChange={e => setNewStudent({...newStudent, medication: e.target.checked})} className="w-6 h-6 rounded accent-[#B5532F]" />
                        Medicamento Cont├¡nuo?
                      </label>
                      {newStudent.medication && (
                        <input required value={newStudent.medicationDetails} onChange={e => setNewStudent({...newStudent, medicationDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#EBD3C7] rounded-md font-bold text-sm outline-none focus:border-[#B5532F]" placeholder="Qual e dosagem?" />
                      )}
                    </div>

                    <div className="bg-[#E8E6EE] p-6 rounded-md border border-[#DCDAE6] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#3A3654] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.neurodivergent} onChange={e => setNewStudent({...newStudent, neurodivergent: e.target.checked})} className="w-6 h-6 rounded accent-[#4A4668]" />
                        Neurodivergente?
                      </label>
                      {newStudent.neurodivergent && (
                        <div className="space-y-3">
                          <select required value={newStudent.atipicidade} onChange={e => setNewStudent({...newStudent, atipicidade: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#DCDAE6] rounded-md font-bold text-sm outline-none focus:border-[#4A4668]">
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

                    <div className="bg-[#E3EBE1] p-6 rounded-md border border-[#CFDDCF] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#244A31] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.allergyMed} onChange={e => setNewStudent({...newStudent, allergyMed: e.target.checked})} className="w-6 h-6 rounded accent-[#4F7F5E]" />
                        Alergia a Medicamento?
                      </label>
                      {newStudent.allergyMed && (
                        <input required value={newStudent.allergyMedDetails} onChange={e => setNewStudent({...newStudent, allergyMedDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#CFDDCF] rounded-md font-bold text-sm outline-none focus:border-[#4F7F5E]" placeholder="Quais?" />
                      )}
                    </div>

                    <div className="bg-[#F6F0DA] p-6 rounded-md border border-[#EBD98F] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#7A5A10] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.allergyFood} onChange={e => setNewStudent({...newStudent, allergyFood: e.target.checked})} className="w-6 h-6 rounded accent-[#B88A1E]" />
                        Alergia Alimentar?
                      </label>
                      {newStudent.allergyFood && (
                        <input required value={newStudent.allergyFoodDetails} onChange={e => setNewStudent({...newStudent, allergyFoodDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#EBD98F] rounded-md font-bold text-sm outline-none focus:border-[#B88A1E]" placeholder="Quais?" />
                      )}
                    </div>

                    <div className="bg-[#E4E8F6] p-6 rounded-md border border-[#C9D2F0] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#006064] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.disability} onChange={e => setNewStudent({...newStudent, disability: e.target.checked})} className="w-6 h-6 rounded accent-[#2B4BC4]" />
                        Porta Defici├¬ncia?
                      </label>
                      {newStudent.disability && (
                        <input required value={newStudent.disabilityDetails} onChange={e => setNewStudent({...newStudent, disabilityDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#C9D2F0] rounded-md font-bold text-sm outline-none focus:border-[#2B4BC4]" placeholder="Qual?" />
                      )}
                    </div>

                    <div className="bg-[#F3E0DC] p-6 rounded-md border border-[#EBC9C3] space-y-4 shadow-sm">
                      <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#880E4F] uppercase text-xs">
                        <input type="checkbox" checked={newStudent.surgery} onChange={e => setNewStudent({...newStudent, surgery: e.target.checked})} className="w-6 h-6 rounded accent-[#8F2A22]" />
                        Fez alguma Cirurgia?
                      </label>
                      {newStudent.surgery && (
                        <input required value={newStudent.surgeryDetails} onChange={e => setNewStudent({...newStudent, surgeryDetails: e.target.value})} className="w-full px-4 py-3 bg-white border border-[#EBC9C3] rounded-md font-bold text-sm outline-none focus:border-[#8F2A22]" placeholder="Qual e quando?" />
                      )}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setIsRegistering(false)}
                      className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-md font-semibold border-b border-gray-300 active:translate-y-1 transition-all"
                    >
                      CANCELAR
                    </button>
                    <button 
                      type="submit"
                      className="flex-3 py-4 bg-[#4F7F5E] text-white rounded-md font-semibold border-b border-[#2F5D3F] active:translate-y-1 transition-all shadow-sm"
                    >
                      FINALIZAR MATR├ìCULA ­ƒÄë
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
          <div key={s.id} className="relative group">
            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-md -z-10 group-hover:translate-x-6 group-hover:translate-y-6 transition-all duration-300 bg-[#ECE8DE]" />
            <div className="bg-white p-8 rounded-md border border-[#2B4BC4] shadow-sm relative overflow-hidden flex flex-col items-center text-center">
               <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
                 <button 
                   onClick={(e) => { e.stopPropagation(); handleEdit(s); }} 
                   className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm  transition-transform cursor-pointer"
                 >
                   Ô£Å´Å
                 </button>
                 <button 
                   onClick={(e) => { e.stopPropagation(); setDeletingId(s.id); }} 
                   className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer"
                 >
                   <Trash2 className="w-5 h-5" />
                 </button>
               </div>
                <div className={`w-28 h-28 bg-[#F7F5EF] rounded-md border border-[#ECE8DE] overflow-hidden mb-6 shadow-inner relative group- transition-transform flex items-center justify-center text-5xl ${s.gender === 'F' ? 'bg-[#F7EAE7]' : ''}`}>
                   {(s.photoUrl || (s as any).photo_url) ? (
                     <img src={s.photoUrl || (s as any).photo_url} alt="" className="w-full h-full object-cover" />
                   ) : (
                     s.gender === 'F' ? '­ƒæº' : '­ƒæª'
                   )}
                </div>
               <h3 className="text-2xl font-semibold text-[#3D2F0E] mb-1">{s.name}</h3>
               <span className="bg-[#2B4BC4] px-4 py-1 rounded-full text-white font-semibold text-xs border border-[#1F3A9E] mb-6 uppercase tracking-tight">
                  {s.grade} ÔÇó {s.turma}
               </span>
               
               <div className="grid grid-cols-2 gap-4 w-full pt-6 border-t border-dashed border-gray-100 mb-6">
                  <div className="bg-[#F3EBCF] p-3 rounded-md border-b border-[#B88A1E]">
                    <p className="text-[10px] font-semibold text-[#7A5A10] opacity-60 uppercase mb-1">Presen├ºa</p>
                    <p className="text-lg font-semibold text-[#7A5A10]">98%</p>
                  </div>
                  <div className="bg-[#E3EBE1] p-3 rounded-md border-b border-[#2F5D3F]">
                    <p className="text-[10px] font-semibold text-[#2F5D3F] opacity-60 uppercase mb-1">M├dia</p>
                    <p className="text-lg font-semibold text-[#2F5D3F]">8.5</p>
                  </div>
               </div>

               <div className="w-full space-y-3">
                 <div className="flex gap-2">
                   <button 
                    onClick={() => setViewingStudent(s)}
                    className="flex-1 py-3 bg-[#E6C35C] text-[#9A4224] rounded-md font-semibold text-[10px] border-b border-[#B88A1E] flex items-center justify-center gap-2 hover:brightness-95 active:translate-y-1 transition-all"
                   >
                     VER FICHA ­ƒæü´Å
                   </button>
                   <button 
                    onClick={() => generatePDF(s)}
                    className="flex-1 py-3 bg-[#ECE8DE] text-[#1F3A9E] rounded-md font-semibold text-[10px] border-b border-[#2B4BC4] flex items-center justify-center gap-2 hover:brightness-95 active:translate-y-1 transition-all"
                   >
                    <Printer className="w-3 h-3" /> COMPROVANTE
                   </button>
                 </div>
               </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {viewingStudent && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-md border border-[#B5532F] p-10 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-sm relative"
            >
               <button onClick={() => setViewingStudent(null)} className="absolute top-6 right-6 p-2 bg-gray-100 text-gray-400 rounded-full hover:rotate-90 transition-transform">
                 <X className="w-6 h-6" />
               </button>

               <div className="flex flex-col md:flex-row gap-8 items-start mb-10">
                 <div className={`w-32 h-32 rounded-md border border-[#B5532F] overflow-hidden flex items-center justify-center text-5xl shadow-sm ${viewingStudent.gender === 'F' ? 'bg-[#F7EAE7]' : 'bg-[#F4F1EA]'}`}>
                    {viewingStudent.photo_url || viewingStudent.photoUrl ? <img src={viewingStudent.photo_url || viewingStudent.photoUrl} className="w-full h-full object-cover" /> : (viewingStudent.gender === 'F' ? '­ƒæº' : '­ƒæª')}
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
                     <span className="px-4 py-2 bg-[#ECE8DE] text-[#1F3A9E] rounded-md font-semibold text-xs border border-[#C9D2F0]">­ƒôÜ {viewingStudent.turma || '---'}</span>
                     <span className="px-4 py-2 bg-[#F3EBCF] text-[#7A5A10] rounded-md font-semibold text-xs border border-[#E6C35C]">­ƒòÆ {viewingStudent.shift || 'N├úo definido'}</span>
                     <span className="px-4 py-2 bg-[#E8E6EE] text-[#4A4668] rounded-md font-semibold text-xs border border-[#DCDAE6]">­ƒÄé {viewingStudent.age || '---'} Anos</span>
                   </div>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#B5532F] rounded-full" /> Contatos e Endere├ºo
                    </h4>
                    <div className="bg-gray-50 p-6 rounded-md space-y-4">
                      <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase">Respons├ível</p>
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
                        <p className="text-[10px] font-semibold text-gray-400 uppercase">Endere├ºo</p>
                        <p className="font-bold text-[#3D2F0E] text-sm">{viewingStudent.address || '---'}</p>
                      </div>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#4F7F5E] rounded-full" /> Ficha de Sa├║de
                    </h4>
                    <div className="bg-gray-50 p-6 rounded-md space-y-4">
                      <div className={`p-3 rounded-md border ${viewingStudent.medication ? 'bg-orange-50 border-orange-100 text-orange-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Medicamento Cont├¡nuo</p>
                        <p className="font-bold text-sm">{viewingStudent.medication ? `Sim: ${viewingStudent.medication_details || ''}` : 'N├úo'}</p>
                      </div>
                      <div className={`p-3 rounded-md border ${viewingStudent.neurodivergent ? 'bg-purple-50 border-purple-100 text-purple-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Neurodivergente</p>
                        <p className="font-bold text-sm">{viewingStudent.neurodivergent ? `Sim: ${viewingStudent.atipicidade || ''} ${viewingStudent.has_report ? '(Com Laudo)' : ''}` : 'N├úo'}</p>
                      </div>
                      <div className={`p-3 rounded-md border ${viewingStudent.allergy_med || viewingStudent.allergy_food ? 'bg-red-50 border-red-100 text-red-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Alergias</p>
                        <p className="font-bold text-sm">
                          {viewingStudent.allergy_med ? `Rem├dio: ${viewingStudent.allergy_med_details || ''}` : ''}
                          {viewingStudent.allergy_med && viewingStudent.allergy_food ? ' | ' : ''}
                          {viewingStudent.allergy_food ? `Alimento: ${viewingStudent.allergy_food_details || ''}` : (!viewingStudent.allergy_med ? 'Nenhuma' : '')}
                        </p>
                      </div>
                      <div className={`p-3 rounded-md border ${viewingStudent.surgery ? 'bg-pink-50 border-pink-100 text-pink-700' : 'bg-gray-100 border-transparent text-gray-400'}`}>
                        <p className="text-[10px] font-semibold uppercase">Cirurgias / Defici├¬ncias</p>
                        <p className="font-bold text-sm">
                          {viewingStudent.surgery ? `Cirurgia: ${viewingStudent.surgery_details || ''}` : ''}
                          {viewingStudent.surgery && viewingStudent.disability ? ' | ' : ''}
                          {viewingStudent.disability ? `Defici├¬ncia: ${viewingStudent.disability_details || ''}` : (!viewingStudent.surgery ? 'Nenhuma' : '')}
                        </p>
                      </div>
                    </div>
                 </div>
               </div>

               <div className="mt-10 pt-10 border-t-8 border-[#B5532F]/10 space-y-8">
                 <div className="flex items-center justify-between">
                    <h4 className="text-xl font-semibold text-[#3D2F0E] flex items-center gap-3">
                      <span className="text-3xl">­ƒôØ</span> Di├írio de Bordo
                    </h4>
                    <button 
                      onClick={() => setIsAddingOccurrence(!isAddingOccurrence)}
                      className="px-6 py-2 bg-[#4F7F5E] text-white rounded-md font-semibold text-xs border-b border-[#2F5D3F]  transition-all"
                    >
                      {isAddingOccurrence ? 'CANCELAR' : '+ NOVA OCORR├èNCIA'}
                    </button>
                 </div>

                 {isAddingOccurrence && (
                   <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-orange-50 p-6 rounded-md border border-dashed border-[#B5532F]/30 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <select 
                          value={newOcc.type} 
                          onChange={e => setNewOcc({...newOcc, type: e.target.value})}
                          className="px-4 py-3 bg-white rounded-md font-bold text-sm outline-none border border-orange-100 focus:border-[#B5532F]"
                        >
                          <option value="Elogio">­ƒîƒ Elogio</option>
                          <option value="Comportamento">ÔÜá´Å Comportamento</option>
                          <option value="Incidente">­ƒÜæ Incidente / Acidente</option>
                          <option value="Relat├│rio">­ƒôä Relat├│rio Pedag├│gico</option>
                          <option value="Solicita├º├úo">­ƒô¼ Solicita├º├úo</option>
                          <option value="Anota├º├úo">­ƒôØ Anota├º├úo Geral</option>
                        </select>
                        <input 
                          type="date" 
                          value={newOcc.date} 
                          onChange={e => setNewOcc({...newOcc, date: e.target.value})}
                          className="px-4 py-3 bg-white rounded-md font-bold text-sm outline-none border border-orange-100 focus:border-[#B5532F]" 
                        />
                      </div>
                      <textarea 
                        value={newOcc.description}
                        onChange={e => setNewOcc({...newOcc, description: e.target.value})}
                        placeholder="Descreva o ocorrido com detalhes..."
                        className="w-full h-32 px-4 py-4 bg-white rounded-md font-bold text-sm outline-none border border-orange-100 focus:border-[#B5532F] resize-none"
                      />
                      <button 
                        onClick={handleSaveOccurrence}
                        className="w-full py-4 bg-[#B5532F] text-white rounded-md font-semibold border-b border-[#9A4224] hover:brightness-105 transition-all"
                      >
                        SALVAR NO DI├üRIO
                      </button>
                   </motion.div>
                 )}

                 <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {occurrences.filter(o => o.student_id === viewingStudent.id).length === 0 ? (
                      <p className="text-gray-400 font-bold text-center py-10">Nenhum registro no di├írio ainda.</p>
                    ) : (
                      occurrences.filter(o => o.student_id === viewingStudent.id).map(o => (
                        <div key={o.id} className="bg-white p-6 rounded-md border border-gray-100 shadow-sm space-y-2 relative overflow-hidden group">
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
                  <button onClick={() => { setViewingStudent(null); handleEdit(viewingStudent); }} className="flex-1 py-4 bg-[#E6C35C] text-[#9A4224] rounded-md font-semibold border-b border-[#B88A1E] active:translate-y-1 transition-all flex items-center justify-center gap-2">
                    Ô£Å´Å EDITAR CADASTRO
                  </button>
                  <button onClick={() => setViewingStudent(null)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-md font-semibold border-b border-gray-300 active:translate-y-1 transition-all">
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

function ClassesView({ classes, setClasses, students }: { classes: any[], setClasses: (c: any[]) => void, students: Student[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  const [viewingClass, setViewingClass] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setDeletingId(null);
        setViewingClass(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleSave = async (data: any) => {
    const classData = { 
      name: data.name,
      teacher: data.teacher,
      icon: data.icon,
      color: data.color,
      border_color: data.border || data.border_color,
      tuition_fee: parseFloat(data.tuition_fee) || 0
    };
    if (editingClass) {
      const { error } = await supabase.from('classes').update(classData).eq('id', editingClass.id);
      if (!error) {
        setClasses(classes.map(c => c.id === editingClass.id ? { ...c, ...classData } : c));
      }
    } else {
      const { data: newData, error } = await supabase.from('classes').insert(classData).select();
      if (!error && newData) {
        setClasses([...classes, newData[0]]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('classes').delete().eq('id', id);
    if (!error) {
      setClasses(classes.filter(c => c.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Nossas Turmas ­ƒÅ½</h2>
          <p className="text-[#5B5F6B] font-bold">Gerencie as salas e turmas da escola</p>
        </div>
        <button 
          onClick={() => { setEditingClass(null); setIsModalOpen(true); }}
          className="px-8 py-4 bg-[#2B4BC4] text-white rounded-md font-semibold border-b border-[#1F3A9E] shadow-sm flex items-center gap-3 transform  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>NOVA TURMA</span>
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <MagicFormModal 
            title={editingClass ? "Editar Turma" : "Nova Turma"}
            icon="­ƒÅ½"
            fields={[
              { key: 'name', label: 'Nome da Turma', placeholder: 'Ex: G3 - Matutino' },
              { key: 'teacher', label: 'Professor(a) Respons├ível', placeholder: 'Ex: Prof┬¬. M├írcia' },
              { key: 'tuition_fee', label: 'Valor da Mensalidade (R$)', type: 'number', placeholder: 'Ex: 850.00' },
              { key: 'icon', label: '├ìcone (Emoji)', type: 'emoji' },
              { key: 'color', label: 'Cor de Fundo', type: 'color' },
              { key: 'border', label: 'Cor da Borda', type: 'color' }
            ]}
            initialData={editingClass}
            onSubmit={handleSave}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Excluir Turma?"
            message="Tem certeza que deseja remover esta turma? Os alunos continuar├úo no sistema."
            confirmText="SIM, EXCLUIR"
            cancelText="CANCELAR"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {classes.map(c => {
          const studentCount = students.filter(s => s.turma === c.name).length;
          return (
            <div key={c.id} className="bg-white p-8 rounded-md shadow-sm border-l-4 border-b relative group hover:scale-[1.02] transition-transform" style={{ borderColor: c.border_color || c.border || '#1F3A9E' }}>
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditingClass(c); setIsModalOpen(true); }} className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm transition-transform cursor-pointer">Ô£Å´Å</button>
                <button onClick={() => setDeletingId(c.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm transition-transform cursor-pointer"><Trash2 className="w-5 h-5" /></button>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-md flex items-center justify-center text-4xl shadow-inner" style={{ backgroundColor: c.color || '#ECE8DE' }}>
                  {c.icon || '­ƒÅ½'}
                </div>
                 <div>
                  <h4 className="text-2xl font-semibold text-[#3D2F0E]">{c.name}</h4>
                  <p className="text-[#1F3A9E] font-semibold text-sm uppercase tracking-tight">{c.teacher || 'Sem professor'}</p>
                  <p className="text-[10px] font-semibold text-[#4F7F5E] uppercase tracking-widest mt-1">R$ {c.tuition_fee || 0} /m├¬s</p>
                </div>
              </div>
              
              <div className="mt-8 flex items-center justify-between bg-gray-50 p-4 rounded-md border border-dashed border-gray-100">
                <div className="flex items-center gap-2">
                   <Users className="w-5 h-5 text-gray-400" />
                   <span className="font-semibold text-gray-600 uppercase text-[10px]">{studentCount} ALUNOS</span>
                </div>
                <button 
                  onClick={() => setViewingClass(c)}
                  className="px-4 py-2 bg-white text-[#1F3A9E] border border-[#ECE8DE] rounded-md font-semibold text-[10px] hover:bg-[#ECE8DE] transition-all"
                >
                  VER ALUNOS ­ƒæü´Å
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {viewingClass && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-md border p-10 max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-sm relative flex flex-col"
              style={{ borderColor: viewingClass.color || '#2B4BC4' }}
            >
               <button onClick={() => setViewingClass(null)} className="absolute top-6 right-6 p-2 bg-gray-100 text-gray-400 rounded-full hover:rotate-90 transition-transform">
                 <X className="w-6 h-6" />
               </button>

               <div className="flex items-center gap-6 mb-8">
                 <div className="w-20 h-20 rounded-md flex items-center justify-center text-4xl shadow-inner" style={{ backgroundColor: viewingClass.color || '#ECE8DE' }}>
                   {viewingClass.icon || '­ƒÅ½'}
                 </div>
                 <div>
                   <h3 className="text-3xl font-semibold text-[#3D2F0E]">{viewingClass.name}</h3>
                   <p className="text-[#1F3A9E] font-semibold uppercase tracking-widest flex items-center gap-2">
                     <span className="text-xs opacity-50">PROFESSOR(A):</span> {viewingClass.teacher || 'A DEFINIR'}
                   </p>
                 </div>
               </div>

               <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                 <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <div className="w-8 h-1 bg-gray-200 rounded-full" /> LISTA DE EXPLORADORES
                 </h4>
                 
                 {students.filter(s => s.turma === viewingClass.name).length === 0 ? (
                   <div className="bg-gray-50 rounded-md p-10 text-center border border-dashed border-gray-100">
                     <p className="text-gray-400 font-bold uppercase text-sm">Nenhum aventureiro nesta turma ainda! ­ƒÄÆ</p>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 gap-3">
                     {students
                       .filter(s => s.turma === viewingClass.name)
                       .sort((a, b) => a.name.localeCompare(b.name))
                       .map(s => (
                       <div key={s.id} className="flex items-center gap-4 p-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md hover:border-[#2B4BC4] transition-all">
                          <div className={`w-12 h-12 rounded-md border border-white shadow-sm overflow-hidden flex items-center justify-center text-xl ${s.gender === 'F' ? 'bg-[#F7EAE7]' : 'bg-[#F4F1EA]'}`}>
                            {s.photo_url || s.photoUrl ? <img src={s.photo_url || s.photoUrl} className="w-full h-full object-cover" /> : (s.gender === 'F' ? '­ƒæº' : '­ƒæª')}
                          </div>
                          <div>
                            <p className="font-semibold text-[#3D2F0E]">{s.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">RA: {(s as any).registration_number || '---'}</p>
                          </div>
                       </div>
                     ))}
                   </div>
                 )}
               </div>

               <div className="mt-8 pt-6 border-t border-dashed border-gray-100 flex justify-center">
                 <button 
                  onClick={() => setViewingClass(null)}
                  className="px-10 py-3 bg-gray-100 text-gray-500 rounded-md font-semibold text-xs hover:bg-gray-200 transition-all uppercase tracking-widest"
                 >
                   Fechar Mural
                 </button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SubjectsView({ subjects, setSubjects }: { subjects: any[], setSubjects: (s: any[]) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSave = async (data: any) => {
    const subjectData = { 
      name: data.name,
      description: data.description,
      icon: data.icon || '­ƒôÜ',
      color: data.color || '#ECE8DE',
      border_color: data.border || data.border_color || '#5E5A7A'
    };

    if (editingSubject) {
      const { error } = await supabase.from('subjects').update(subjectData).eq('id', editingSubject.id);
      if (!error) {
        setSubjects(subjects.map(s => s.id === editingSubject.id ? { ...s, ...subjectData } : s));
      }
    } else {
      const { data: newData, error } = await supabase.from('subjects').insert(subjectData).select();
      if (!error && newData) {
        setSubjects([...subjects, newData[0]]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (!error) {
      setSubjects(subjects.filter(s => s.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#4A4668]">Disciplinas ­ƒôÜ</h2>
          <p className="text-[#5B5F6B] font-bold">Gerencie o conte├║do program├ítico da escola</p>
        </div>
        <button 
          onClick={() => { setEditingSubject(null); setIsModalOpen(true); }}
          className="px-8 py-4 bg-[#5E5A7A] text-white rounded-md font-semibold border-b border-[#4A4668] shadow-sm flex items-center gap-3 transform  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>NOVA DISCIPLINA</span>
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <MagicFormModal 
            title={editingSubject ? "Editar Disciplina" : "Nova Disciplina"}
            icon="­ƒôÜ"
            fields={[
              { key: 'name', label: 'Nome da Disciplina', placeholder: 'Ex: Matem├ítica Criativa' },
              { key: 'description', label: 'Descri├º├úo / Objetivo', placeholder: 'Ex: Foco em racioc├¡nio l├│gico...' },
              { key: 'icon', label: '├ìcone (Emoji)', type: 'emoji' },
              { key: 'color', label: 'Cor de Fundo', type: 'color' },
              { key: 'border', label: 'Cor da Borda', type: 'color' }
            ]}
            initialData={editingSubject}
            onSubmit={handleSave}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingId && (
          <ConfirmationModal 
            title="Excluir Disciplina?"
            message="Tem certeza que deseja remover esta disciplina?"
            confirmText="SIM, EXCLUIR"
            cancelText="CANCELAR"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {(subjects || []).map(s => (
          <div key={s.id} className="bg-white p-8 rounded-md shadow-sm border-l-4 border-b relative group hover:scale-[1.02] transition-transform" style={{ borderColor: s.border_color || '#5E5A7A' }}>
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => { setEditingSubject(s); setIsModalOpen(true); }} className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm transition-transform cursor-pointer">Ô£Å´Å</button>
              <button onClick={() => setDeletingId(s.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm transition-transform cursor-pointer"><Trash2 className="w-5 h-5" /></button>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-md flex items-center justify-center text-4xl shadow-inner" style={{ backgroundColor: s.color || '#E8E6EE' }}>
                {s.icon || '­ƒôÜ'}
              </div>
              <div>
                <h4 className="text-2xl font-semibold text-[#3A3654]">{s.name}</h4>
                <p className="text-gray-400 font-bold text-xs uppercase tracking-tight">CONTE├ÜDO</p>
              </div>
            </div>
            
            <p className="mt-6 text-[#5B5F6B] font-medium text-sm leading-relaxed">
              {s.description || 'Sem descri├º├úo definida para esta disciplina.'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttendanceView({ students, classes }: { students: Student[], classes: any[] }) {
  const [selectedClass, setSelectedClass] = useState('Todas');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  
  const filteredStudents = students.filter(s => 
    selectedClass === 'Todas' || s.turma === selectedClass
  );

  const today = new Date().toLocaleDateString('pt-BR');

  const toggleAttendance = (id: string) => {
    setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const saveAttendance = () => {
    alert('Chamada salva com muito carinho! Ô£¿');
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Hora da Chamada! ­ƒôØ</h2>
          <p className="text-[#5B5F6B] font-bold">Quem veio brincar na escola hoje?</p>
        </div>
      <div className="flex flex-col md:flex-row items-center gap-6 bg-white p-6 rounded-md border border-[#ECE8DE] shadow-sm">
        <div className="flex-1 flex items-center gap-4 w-full">
           <div className="p-3 bg-[#ECE8DE] rounded-md">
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
           <div className="p-3 bg-[#F3EBCF] rounded-md">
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

      <div className="bg-white rounded-md border border-[#4F7F5E] shadow-sm overflow-hidden">
        <div className="p-8 bg-[#E3EBE1] border-b border-[#4F7F5E] flex items-center justify-between">
           <h3 className="text-2xl font-semibold text-[#2F5D3F] flex items-center gap-3">
             <span className="text-3xl">­ƒÄÆ</span> Lista de Alunos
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
                className="px-10 py-5 bg-[#2F5D3F] text-white rounded-md font-semibold border-b border-[#244A31] shadow-sm hover:brightness-110 active:translate-y-1 transition-all"
              >
                SALVAR CHAMADA Ô£à
              </button>
           </div>
        </div>
        
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
           {filteredStudents.length === 0 ? (
             <div className="col-span-full py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-4xl">­ƒöÄ</div>
                <p className="text-gray-400 font-bold">Nenhum aluno encontrado nesta turma.</p>
             </div>
           ) : filteredStudents.map(student => (
              <button 
                key={student.id}
                onClick={() => toggleAttendance(student.id)}
                className={`p-6 rounded-md border flex items-center gap-6 transition-all transform active:scale-95 ${
                  attendance[student.id] 
                  ? 'bg-[#E3EBE1] border-[#4F7F5E] shadow-inner' 
                  : 'bg-white border-[#ECE8DE] hover:border-[#4F7F5E]/30'
                }`}
              >
                 <div className={`w-16 h-16 rounded-md border overflow-hidden relative flex items-center justify-center text-4xl ${attendance[student.id] ? 'border-[#4F7F5E] bg-white' : 'border-[#ECE8DE] bg-[#F7F5EF]'}`}>
                    {student.photoUrl ? <img src={student.photoUrl} alt="" className="w-full h-full object-cover" /> : '­ƒæª'}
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
                      {attendance[student.id] ? 'Presente na aula!' : 'Ainda n├úo chegou'}
                    </p>
                 </div>
                 <div className={`w-10 h-10 rounded-full border flex items-center justify-center text-xl shadow-md ${
                   attendance[student.id] ? 'bg-[#2F5D3F] border-white text-white' : 'bg-gray-100 border-gray-200 text-transparent'
                 }`}>
                   Ô£ô
                 </div>
              </button>
           ))}
        </div>
      </div>
    </div>
  );
}

function TeachersView({ teachers, setTeachers, subjects }: { teachers: Teacher[], setTeachers: (t: Teacher[]) => void, subjects: any[] }) {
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
        .from('students') // Using same bucket for simplicity, or create 'teachers'
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('students')
        .getPublicUrl(filePath);

      if (data?.publicUrl) {
        setPhotoUrl(data.publicUrl);
      } else {
        throw new Error('N├úo foi poss├¡vel obter a URL da foto.');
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
    };
    
    if (editingTeacher) {
      const { error } = await supabase.from('teachers').update(teacherData).eq('id', editingTeacher.id);
      if (!error) {
        setTeachers(teachers.map(t => t.id === editingTeacher.id ? { ...t, ...teacherData, photoUrl: teacherData.photo_url } : t));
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
          title={editingTeacher ? "Editar Mestre" : "Novo Mestre"}
          icon="­ƒìÄ"
          fields={[
            { key: 'name', label: 'Nome do Mestre', placeholder: 'Ex: Prof. Jo├úo' },
            { key: 'subject', label: 'Mat├ria', type: 'select', options: (subjects || []).map(s => ({ value: s.name, label: s.name })) },
            { key: 'classes', label: 'Turmas (separadas por v├¡rgula)', placeholder: 'Ex: 1┬║ Ano A, 2┬║ Ano B' },
            { key: 'bio', label: 'Biografia / Mini Curr├¡culo', placeholder: 'Conte um pouco sobre sua trajet├│ria...' }
          ]}
          initialData={editingTeacher ? { ...editingTeacher, classes: (editingTeacher.classes || []).join(', ') } : {}}
          onSubmit={handleSave}
          onClose={() => { setIsModalOpen(false); setPhotoUrl(''); }}
          customContent={
            <div className="space-y-4 mb-6">
              <label className="text-sm font-semibold text-[#9A4224] uppercase tracking-widest ml-1">Foto do Mestre</label>
              <div className="flex items-center gap-6 p-6 bg-[#F3EBCF] rounded-md border border-[#B88A1E] border-dashed">
                <div className="w-24 h-24 rounded-md bg-white border border-[#B88A1E] overflow-hidden flex items-center justify-center text-4xl shadow-inner relative group">
                  {(photoUrl || editingTeacher?.photoUrl) ? (
                    <img src={photoUrl || editingTeacher?.photoUrl} className="w-full h-full object-cover" />
                  ) : '­ƒæ¿ÔÇì­ƒÅ½'}
                  {isUploading && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                       <div className="w-8 h-8 border border-[#B88A1E] border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-[#767A85] uppercase mb-2">Selecione uma foto bem bonita!</p>
                  <label className="inline-block px-6 py-2 bg-white text-[#7A5A10] rounded-md font-semibold text-xs border-b border-[#B88A1E] cursor-pointer hover:bg-orange-50 transition-colors">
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
            cancelText="N├âO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
       <div className="flex items-center justify-between">
        <h2 className="text-4xl font-semibold text-[#14192B]">Nossos Mestres ­ƒìÄ</h2>
        <button onClick={() => { setEditingTeacher(null); setIsModalOpen(true); }} className="px-8 py-4 bg-[#4F7F5E] text-white rounded-md font-semibold border-b border-[#2F5D3F] flex items-center gap-2 shadow-sm  transition-all">
          <PlusCircle className="w-6 h-6" />
          <span>NOVO MESTRE</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {teachers.map(t => (
          <div key={t.id} className="bg-white p-10 rounded-md shadow-sm border-r-8 border-b border-[#2B4BC4] relative group hover:scale-[1.02] transition-transform">
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
                 <button onClick={() => { setEditingTeacher(t); setIsModalOpen(true); }} className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm transition-transform cursor-pointer">Ô£Å´Å</button>
                 <button onClick={() => setDeletingId(t.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer">
                   <Trash2 className="w-5 h-5" />
                 </button>
            </div>
            <div className="absolute top-4 left-4 text-5xl opacity-20">­ƒìÅ</div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-32 h-32 bg-[#E6C35C] rounded-md border border-[#B88A1E] mb-6 flex items-center justify-center text-6xl shadow-sm overflow-hidden group- transition-transform">
                {t.photoUrl ? <img src={t.photoUrl} alt="" className="w-full h-full object-cover" /> : '­ƒæ¿ÔÇì­ƒÅ½'}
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
                  <span key={i} className="px-4 py-2 bg-[#ECE8DE] rounded-md text-[10px] font-semibold text-[#1F3A9E] border border-[#2B4BC4] shadow-sm">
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

function CommunicationView({ announcements, setAnnouncements }: { announcements: Announcement[], setAnnouncements: (a: Announcement[]) => void }) {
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
          alert('Recado atualizado com sucesso! Ô£¿');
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
          alert('Novo recado publicado no mural! ­ƒÜÇ');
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
          icon="­ƒôó"
          fields={[
            { key: 'title', label: 'T├¡tulo do Recado', placeholder: 'Ex: Reuni├úo de Pais' },
            { key: 'date', label: 'Data do Evento', type: 'date' },
            { key: 'content', label: 'Mensagem', placeholder: 'Ex: Lembramos que amanh├ú...' },
            { 
              key: 'target', 
              label: 'P├║blico Alvo', 
              type: 'select', 
              options: [
                { value: 'all', label: '­ƒôó Todos' },
                { value: 'parents', label: '­ƒæ¿ÔÇì­ƒæÔÇì­ƒæºÔÇì­ƒæª Pais e Respons├íveis' },
                { value: 'teachers', label: '­ƒìÄ Professores' },
                { value: 'students', label: '­ƒÄÆ Alunos' }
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
            cancelText="N├âO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-semibold text-[#9A4224] ">Mural de Recados ­ƒôó</h2>
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-white text-[#9A4224] rounded-md font-semibold border border-[#B5532F] shadow-md">FILTROS</button>
           <button onClick={() => { setEditingAnn(null); setIsModalOpen(true); }} className="px-6 py-3 bg-[#B5532F] text-white rounded-md font-semibold border-b border-[#9A4224] shadow-sm transition-all">NOVO RECADO</button>
        </div>
      </div>

      <div className="space-y-8">
        {announcements.map(ann => (
          <div key={ann.id} className="bg-white p-10 rounded-md border border-[#B5532F] shadow-sm relative overflow-hidden group">
             <div className="absolute top-4 right-4 flex gap-2 z-30">
                  <button onClick={() => { setEditingAnn(ann); setIsModalOpen(true); }} className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm transition-transform cursor-pointer">Ô£Å´Å</button>
                  <button onClick={() => setDeletingId(ann.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer">
                    <Trash2 className="w-5 h-5" />
                  </button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-[#B5532F]/10 rounded-full translate-x-12 -translate-y-12" />
             <div className="flex items-center gap-6 mb-6">
               <div className="w-16 h-16 bg-[#F3EBCF] rounded-md border border-[#B88A1E] flex items-center justify-center shadow-inner">
                 <span className="text-3xl">­ƒöö</span>
               </div>
                <div>
                  <h3 className="text-2xl font-semibold text-[#9A4224] capitalize">{ann.title}</h3>
                 <p className="text-xs text-[#B5532F] font-semibold uppercase tracking-widest bg-white/80 self-start px-3 py-1 rounded-full border border-[#B5532F]/20 mt-1">{ann.date} ÔÇó Para: {ann.target}</p>
               </div>
             </div>
             <p className="text-[#3D2F0E] text-lg font-medium leading-relaxed">{ann.content}</p>
             <div className="mt-8 flex items-center justify-between">
                <button className="px-8 py-3 bg-[#ECE8DE] text-[#1F3A9E] rounded-md font-semibold border-b border-[#2B4BC4] hover:brightness-110 active:translate-y-1 transition-all">Lido e Entendido! Ô£à</button>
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

function InventoryView({ items, setItems }: { items: any[], setItems: (i: any[]) => void }) {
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
      const itemData = { ...data, icon: '­ƒôª' };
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
          icon="­ƒôª"
          fields={[
            { key: 'name', label: 'Nome do Material', placeholder: 'Ex: L├ípis' },
            { key: 'stock', label: 'Quantidade Atual', type: 'number', placeholder: 'Ex: 100' },
            { key: 'min', label: 'Estoque M├¡nimo', type: 'number', placeholder: 'Ex: 20' },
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
            cancelText="N├âO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Estoque da Escola ­ƒôª</h2>
          <p className="text-[#5B5F6B] font-bold">Onde guardamos nossos materiais!</p>
        </div>
        <button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="px-8 py-4 bg-[#4F7F5E] text-white rounded-md font-semibold border-b border-[#2F5D3F] shadow-sm transition-all">NOVO ITEM</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map((item, i) => (
          <div key={item.id} className="bg-white p-8 rounded-md border border-[#ECE8DE] shadow-sm relative overflow-hidden group hover:scale-[1.02] transition-transform">
            <div className="absolute top-4 right-4 flex gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => { setEditingItem(item); setIsModalOpen(true); }} className="w-8 h-8 bg-[#E6C35C] rounded-full flex items-center justify-center text-sm border-b border-[#B88A1E] shadow-sm">Ô£Å´Å</button>
                 <button onClick={() => setDeletingId(item.id)} className="w-8 h-8 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm">
                   <Trash2 className="w-4 h-4" />
                 </button>
            </div>
            <h4 className="text-xl font-semibold text-[#3D2F0E] mb-4 flex items-center gap-2">
               <span className="text-2xl">{item.icon}</span> {item.name}
            </h4>
            <div className="flex items-end justify-between">
              <div>
                <p className={`text-5xl font-semibold ${item.stock < item.min ? 'text-[#9A4224]' : 'text-[#14192B]'}`}>{item.stock}</p>
                <p className="text-[10px] text-[#767A85] font-semibold uppercase tracking-widest">{item.unit}</p>
              </div>
              {item.stock < item.min && (
                <div className="px-3 py-1 bg-[#F3E6DF] rounded-full border border-[#B5532F] text-[10px] text-[#9A4224] font-semibold uppercase ">
                  BAIXO ÔÜá´Å
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhotosView({ albums, setAlbums }: { albums: any[], setAlbums: (a: any[]) => void }) {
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
          title={editingAlbum ? "Editar ├ülbum" : "Novo ├ülbum"}
          icon="­ƒô"
          fields={[
            { key: 'title', label: 'T├¡tulo do ├ülbum', placeholder: 'Ex: Passeio no Parque' },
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
            title="Remover ├ülbum?"
            message="Todas as fotos do ├ílbum ser├úo removidas. Continuar?"
            confirmText="SIM, REMOVER"
            cancelText="N├âO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">├ülbum de Mem├│rias ­ƒô</h2>
          <p className="text-[#5B5F6B] font-bold">Cada foto um sorriso guardado!</p>
        </div>
        <button onClick={() => { setEditingAlbum(null); setIsModalOpen(true); }} className="px-8 py-4 bg-[#B3382F] text-white rounded-md font-semibold border-b border-[#8F2A22] shadow-sm transition-all">NOVO ├üLBUM</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {albums.map((al, i) => (
          <div key={al.id} className="group relative">
             <div className="absolute top-4 right-10 flex gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => { setEditingAlbum(al); setIsModalOpen(true); }} className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm">Ô£Å´Å</button>
                 <button onClick={() => setDeletingId(al.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm">
                   <Trash2 className="w-5 h-5" />
                 </button>
            </div>
             <div className="absolute inset-0 bg-[#2B4BC4] rounded-md translate-x-4 translate-y-4 -z-10 group-hover:translate-x-6 group-hover:translate-y-6 transition-all" />
             <div className="bg-white p-6 rounded-md border border-[#ECE8DE] shadow-sm overflow-hidden relative">
                <div className="h-64 rounded-md overflow-hidden mb-6 border border-white shadow-inner relative">
                   <img src={al.cover} alt="" className="w-full h-full object-cover  transition-transform duration-700" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                      <div className="flex items-center gap-3 text-white">
                         <span className="text-2xl">­ƒû╝´Å</span>
                         <span className="font-semibold text-xl ">{al.count} fotos</span>
                      </div>
                   </div>
                </div>
                <div className="px-4">
                  <h4 className="text-2xl font-semibold text-[#3D2F0E] mb-2">{al.title}</h4>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#767A85] uppercase tracking-widest">{al.date}</p>
                    <button className="w-12 h-12 bg-[#ECE8DE] rounded-full flex items-center justify-center text-[#1F3A9E] border border-white shadow-sm hover:bg-[#2B4BC4] hover:text-white transition-all scale-100 ">
                       ÔåÆ
                    </button>
                  </div>
                </div>
             </div>
          </div>
        ))}
        <div onClick={() => { setEditingAlbum(null); setIsModalOpen(true); }} className="border border-dashed border-[#ECE8DE] rounded-md flex flex-col items-center justify-center min-h-[350px] text-[#2B4BC4] hover:bg-[#ECE8DE]/20 hover:border-[#2B4BC4] transition-all cursor-pointer group">
           <PlusCircle className="w-16 h-16 mb-4  transition-transform" />
           <p className="font-semibold text-xl uppercase tracking-widest">Criar ├ülbum</p>
        </div>
      </div>
    </div>
  );
}

const AlertCircle = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
);


function DirectiveView({ members, setMembers }: { members: DirectiveMember[], setMembers: (m: DirectiveMember[]) => void }) {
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
          icon="­ƒæö"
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
            cancelText="N├âO, MANTER"
            onConfirm={() => handleDelete(deletingId)}
            onClose={() => setDeletingId(null)}
            color="#B3382F"
          />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-[#14192B]">Corpo Diretivo ­ƒæö</h2>
          <p className="text-[#5B5F6B] font-bold">Lideran├ºa e Gest├úo da Escola M├ígica</p>
        </div>
        <button 
          onClick={() => { setEditingMember(null); setIsModalOpen(true); }} 
          className="px-8 py-4 bg-[#2B4BC4] text-white rounded-md font-semibold border-b border-[#1F3A9E] flex items-center gap-2 shadow-sm  transition-all"
        >
          <PlusCircle className="w-6 h-6" />
          <span>NOVO DIRETOR</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {members.map(m => (
          <div key={m.id} className="bg-white p-10 rounded-md shadow-sm border-l-4 border-b border-[#1F3A9E] relative group hover:scale-[1.02] transition-transform">
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
                 <button onClick={() => { setEditingMember(m); setIsModalOpen(true); }} className="w-10 h-10 bg-[#E6C35C] rounded-full flex items-center justify-center text-lg border-b border-[#B88A1E] shadow-sm transition-transform cursor-pointer">Ô£Å´Å</button>
                 <button onClick={() => setDeletingId(m.id)} className="w-10 h-10 bg-[#B3382F] rounded-full flex items-center justify-center text-white border-b border-[#8F2A22] shadow-sm  transition-transform cursor-pointer">
                   <Trash2 className="w-5 h-5" />
                 </button>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-[#ECE8DE] rounded-full border border-[#2B4BC4] mb-6 flex items-center justify-center text-6xl shadow-sm overflow-hidden group- transition-transform">
                {m.photoUrl ? <img src={m.photoUrl} alt="" className="w-full h-full object-cover" /> : '­ƒæñ'}
              </div>
              <h4 className="text-2xl font-semibold text-[#3D2F0E] mb-1">{m.name}</h4>
              <p className="text-[#1F3A9E] font-semibold text-sm mb-4 uppercase tracking-widest">{m.role}</p>
              
              <div className="w-full space-y-2 border-t-2 border-dashed border-gray-100 pt-4">
                <p className="text-xs font-bold text-gray-400 flex items-center gap-2">­ƒôº {m.email || 'N├úo informado'}</p>
                <p className="text-xs font-bold text-gray-400 flex items-center gap-2">­ƒô× {m.phone || 'N├úo informado'}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MagicFormModal({ title, icon, fields, initialData, onSubmit, onClose, customContent }: any) {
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
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-md border border-[#2B4BC4] p-10 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-sm relative"
      >
        <button onClick={onClose} type="button" className="absolute top-6 right-6 p-2 bg-[#ECE8DE] text-[#1F3A9E] rounded-full hover:rotate-90 transition-transform z-20">
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-4 mb-8">
           <div className="w-16 h-16 bg-[#E6C35C] rounded-md border border-[#B88A1E] flex items-center justify-center text-4xl shadow-inner">{icon}</div>
           <h3 className="text-3xl font-semibold text-[#14192B] uppercase">{title}</h3>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6">
          {fields.map((f: any) => (
            <div key={f.key} className="space-y-2">
              <label className="text-sm font-semibold text-[#1F3A9E] uppercase tracking-widest ml-1">{f.label}</label>
              {f.type === 'color' ? (
                <div className="grid grid-cols-5 gap-3 p-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md">
                  {['#2B4BC4', '#B5532F', '#4F7F5E', '#E6C35C', '#B3382F', '#5E5A7A', '#B5532F', '#8A8D96', '#8A8D96', '#2A2E3A'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormData({...formData, [f.key]: c})}
                      className={`w-full aspect-square rounded-md border transition-all  ${formData[f.key] === c ? 'border-white ring-4 ring-[#2B4BC4] scale-105' : 'border-transparent shadow-sm'}`}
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
                  className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#2B4BC4] outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="">Selecione uma op├º├úo...</option>
                  {f.options?.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              ) : f.type === 'emoji' ? (
                <div className="grid grid-cols-6 gap-3 p-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md">
                  {['­ƒôÜ', '­ƒº¬', '­ƒÄ¿', '­ƒº', 'ÔÜ¢', '­ƒÄÁ', '­ƒôÉ', '­ƒîì', '­ƒº¼', '­ƒÆ╗', '­ƒÄ¡', '­ƒªü', '­ƒÉÿ', 'Rex', '­ƒÉÑ', '­ƒÉ', '­ƒÉ×', '­ƒìÄ', '­ƒûì´Å', '­ƒÅ½', '­ƒæ¿ÔÇì­ƒÅ½', '­ƒæÔÇì­ƒÅ½', '­ƒôû', 'Ô£Å´Å'].map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({...formData, [f.key]: emoji})}
                      className={`w-full aspect-square bg-white rounded-md border flex items-center justify-center text-2xl transition-all  ${formData[f.key] === emoji ? 'border-[#2B4BC4] shadow-inner' : 'border-transparent shadow-sm'}`}
                    >
                      {emoji === 'Rex' ? '­ƒªû' : emoji}
                    </button>
                  ))}
                </div>
              ) : (
                <input 
                  required={f.required !== false}
                  value={formData[f.key] || ''}
                  onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                  type={f.type || 'text'}
                  className="w-full px-6 py-4 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold focus:border-[#2B4BC4] outline-none transition-all"
                  placeholder={f.placeholder}
                />
              )}
            </div>
          ))}
          
           {customContent}
          
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-md font-semibold border-b border-gray-300 active:translate-y-1 transition-all">CANCELAR</button>
            <button type="submit" className="flex-3 py-4 bg-[#4F7F5E] text-white rounded-md font-semibold border-b border-[#2F5D3F] active:translate-y-1 transition-all shadow-sm">SALVAR Ô£à</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function SettingsView({ info, setInfo }: { info: any, setInfo: (i: any) => void }) {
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
        .from('students') // Usando o mesmo bucket j├í criado
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('students')
        .getPublicUrl(fileName);

      setFormData(prev => ({ ...prev, logoUrl: publicUrl }));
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
        <h2 className="text-4xl font-semibold text-[#2A2E3A]">Configura├º├Áes ÔÜÖ´Å</h2>
        <p className="text-gray-500 font-bold">Personalize a identidade e as regras da sua escola!</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-20">
        {/* Coluna 1: Dados B├ísicos */}
        <div className="bg-white p-8 rounded-md shadow-sm border-b border-gray-200 space-y-6">
          <h3 className="text-xl font-semibold text-[#14192B] flex items-center gap-2">
            <span className="bg-[#ECE8DE] p-2 rounded-md">­ƒÅó</span> Dados Oficiais
          </h3>
          
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Nome da Escola</label>
            <input 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold outline-none focus:border-[#2B4BC4]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">CNPJ</label>
            <input 
              value={formData.cnpj} 
              onChange={e => setFormData({...formData, cnpj: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold outline-none focus:border-[#2B4BC4]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Endere├ºo</label>
            <textarea 
              rows={2}
              value={formData.address} 
              onChange={e => setFormData({...formData, address: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold outline-none focus:border-[#2B4BC4] resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Diretor(a)</label>
            <input 
              value={formData.director} 
              onChange={e => setFormData({...formData, director: e.target.value})}
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold outline-none focus:border-[#2B4BC4]"
            />
          </div>
        </div>

        {/* Coluna 2: Identidade Visual */}
        <div className="bg-white p-8 rounded-md shadow-sm border-b border-gray-200 space-y-6">
          <h3 className="text-xl font-semibold text-[#B5532F] flex items-center gap-2">
            <span className="bg-[#F3E6DF] p-2 rounded-md">­ƒÄ¿</span> Identidade Visual
          </h3>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Logo da Escola</label>
            <div className="flex gap-4 items-center bg-[#F7F5EF] border border-[#ECE8DE] rounded-md p-4">
              <div className="w-20 h-20 bg-white rounded-md border border-[#B5532F] flex items-center justify-center overflow-hidden shadow-sm">
                {formData.logoUrl ? (
                  <img src={formData.logoUrl} className="w-full h-full object-contain" />
                ) : (
                  <span className="text-3xl">­ƒÅ½</span>
                )}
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
                  className={`w-full py-3 rounded-md font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${isUploading ? 'bg-gray-100 text-gray-400' : 'bg-[#B5532F] text-white hover:brightness-95 shadow-md border-b border-[#9A4224]'}`}
                >
                  {isUploading ? 'ENVIANDO...' : 'UPLOAD DA LOGO'}
                </label>
                <p className="text-[10px] font-bold text-gray-300 mt-2 ml-1">D├¬ prefer├¬ncia a fundos transparentes (PNG).</p>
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
                className="w-16 h-16 rounded-md cursor-pointer border border-white shadow-md"
              />
              <input 
                value={formData.primaryColor} 
                onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                className="flex-1 px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold uppercase"
              />
            </div>
          </div>

          <div className="p-6 bg-blue-50 rounded-md border border-blue-100 mt-4">
            <p className="text-xs font-bold text-blue-600 leading-relaxed">
              A cor escolhida ser├í aplicada automaticamente nos documentos PDF e nos cabe├ºalhos de impress├úo.
            </p>
          </div>
        </div>

        {/* Coluna 3: Regras e Documentos */}
        <div className="bg-white p-8 rounded-md shadow-sm border-b border-gray-200 space-y-6">
          <h3 className="text-xl font-semibold text-[#4F7F5E] flex items-center gap-2">
            <span className="bg-[#E3EBE1] p-2 rounded-md">­ƒô£</span> Regras e Contratos
          </h3>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-1">Nota para Aprova├º├úo</label>
            <div className="flex gap-4 items-center">
              <input 
                type="range" min="0" max="10" step="0.5"
                value={formData.passingGrade} 
                onChange={e => setFormData({...formData, passingGrade: parseFloat(e.target.value)})}
                className="flex-1 accent-[#4F7F5E]"
              />
              <span className="w-12 h-12 bg-[#4F7F5E] text-white flex items-center justify-center rounded-md font-semibold shadow-sm">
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
              className="w-full px-5 py-3 bg-[#F7F5EF] border border-[#ECE8DE] rounded-md font-bold outline-none focus:border-[#2B4BC4] text-sm leading-relaxed"
            />
          </div>

          <button 
            type="submit" 
            disabled={isSaving}
            className={`w-full py-5 text-white rounded-md font-semibold border-b shadow-sm transition-all mt-4 flex items-center justify-center gap-3 ${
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
              <>Ô£à SALVO COM SUCESSO!</>
            ) : (
              <>SALVAR TUDO Ô£à</>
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
                As altera├º├Áes foram sincronizadas com a nuvem! Ôÿü´Å
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>
    </div>
  );
}

function ConfirmationModal({ title, message, confirmText, cancelText, onConfirm, onClose, color }: any) {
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
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-md border p-10 max-w-md w-full shadow-sm relative text-center"
        style={{ borderColor: color }}
      >
        <div className="w-20 h-20 bg-[#F3E6DF] rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-inner">
          ÔÜá´Å
        </div>
        <h3 className="text-2xl font-semibold text-[#3D2F0E] mb-4 uppercase">{title}</h3>
        <p className="text-gray-500 font-bold mb-8">{message}</p>
        
        <div className="flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-md font-semibold border-b border-gray-300 active:translate-y-1 transition-all"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 py-4 text-white rounded-md font-semibold border-b active:translate-y-1 transition-all shadow-sm"
            style={{ backgroundColor: color, borderBottomColor: '#8F2A22' }}
          >
            {confirmText}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

