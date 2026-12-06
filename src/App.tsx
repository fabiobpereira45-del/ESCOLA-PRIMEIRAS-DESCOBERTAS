/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Teacher, Announcement, DirectiveMember, FinancialRecord, User, Class } from './types';
import FinanceView from './components/FinanceView';
import LibraryView from './components/LibraryView';
import GradesView from './components/GradesView';
import CarneView from './components/CarneView';
import EADPortal from './components/EADPortal';
import LoginView from './components/LoginView';
import SubjectsView from './components/SubjectsView';
import AttendanceView from './components/AttendanceView';
import TeachersView from './components/TeachersView';
import CommunicationView from './components/CommunicationView';
import StudentsView from './components/StudentsView';
import ClassesView from './components/ClassesView';
import InventoryView from './components/InventoryView';
import PhotosView from './components/PhotosView';
import DirectiveView from './components/DirectiveView';
import SettingsView from './components/SettingsView';
import ExamsView from './components/ExamsView';
import { supabase } from './lib/supabase';

type View = 'dashboard' | 'students' | 'classes' | 'subjects' | 'attendance' | 'teachers' | 'grades' | 'exams' | 'communication' | 'library' | 'financial' | 'carne' | 'ead' | 'inventory' | 'photos' | 'directive' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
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
    primaryColor: '#4FC3F7',
    passingGrade: 7.0,
    contractTemplate: 'Declaramos para os devidos fins que o(a) aluno(a) acima identificado(a) encontra-se devidamente matriculado(a) nesta instituição de ensino para o ano letivo corrente.'
  });
  const [directiveMembers, setDirectiveMembers] = useState<DirectiveMember[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [classes, setClasses] = useState<Class[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>([]);
  const [libraryBooks, setLibraryBooks] = useState<any[]>([]);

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

      const { data: subData } = await supabase.from('subjects').select('*');
      if (subData) setSubjects(subData as any);

      const { data: occData } = await supabase.from('student_occurrences').select('*').order('date', { ascending: false });
      if (occData) setOccurrences(occData as any);

      const { data: schoolData } = await supabase.from('school_info').select('*').single();
      if (schoolData) {
        setSchoolInfo({
          ...schoolData,
          logoUrl: schoolData.logo_url || '/logo.png',
          primaryColor: schoolData.primary_color || '#4FC3F7',
          passingGrade: schoolData.passing_grade || 7.0,
          contractTemplate: schoolData.contract_template || '...'
        } as any);
      }
    }
    loadData();
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Visão Geral' },
    { id: 'students', label: 'Alunos' },
    { id: 'classes', label: 'Turmas' },
    { id: 'subjects', label: 'Disciplinas' },
    { id: 'attendance', label: 'Chamada' },
    { id: 'teachers', label: 'Professores' },
    { id: 'grades', label: 'Notas' },
    { id: 'exams', label: 'Provas/IA' },
    { id: 'communication', label: 'Recados' },
    { id: 'library', label: 'Biblioteca' },
    { id: 'financial', label: 'Financeiro' },
    { id: 'carne', label: 'Gerar Carnê' },
    { id: 'ead', label: 'EAD' },
    { id: 'inventory', label: 'Estoque' },
    { id: 'photos', label: 'Fotos' },
    { id: 'directive', label: 'Diretoria' },
    { id: 'settings', label: 'Configurações' },
  ];

  const filteredMenuItems = menuItems.filter(item => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'teacher') {
      return ['dashboard', 'attendance', 'grades', 'exams', 'communication', 'library', 'photos', 'directive'].includes(item.id);
    }
    if (currentUser.role === 'student') {
      return ['dashboard', 'ead', 'grades', 'library', 'communication'].includes(item.id);
    }
    return false;
  });

  if (!currentUser) {
    return <LoginView onLogin={setCurrentUser} />;
  }

  const roleLabel: Record<string, string> = { admin: 'Direção', teacher: 'Professor', student: 'Aluno' };
  const currentLabel = menuItems.find(m => m.id === currentView)?.label ?? '';
  const initials = currentUser.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="h-screen flex bg-paper text-ink font-sans overflow-hidden print:block print:h-auto print:bg-white">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ink focus:text-paper focus:p-3">Pular para o conteúdo</a>
      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {isSidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 248, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="bg-ink text-paper flex flex-col z-20 shrink-0 overflow-hidden print:hidden"
          >
            <div className="w-[248px] flex flex-col h-full">
              <div className="px-6 pt-7 pb-6 border-b border-paper/15">
                <p className="label-mono !text-paper/50">Escola</p>
                <h1 className="font-display text-[26px] leading-none mt-2 tracking-tight">Primeiras<br /><em className="font-normal text-[#9FB0F2]">Descobertas</em></h1>
              </div>

              <nav aria-label="Menu principal" className="flex-1 overflow-y-auto py-4">
                {filteredMenuItems.map((item, idx) => {
                  const active = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentView(item.id as View)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-baseline gap-4 px-6 py-2.5 text-left text-[14px] transition-colors border-l-2 ${
                        active ? 'border-[#9FB0F2] bg-paper/10 text-white font-semibold' : 'border-transparent text-paper/70 hover:text-white hover:bg-paper/5'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-paper/40 w-5">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="px-6 py-5 border-t border-paper/15">
                <div className="flex justify-between label-mono !text-paper/50"><span>Ocupação</span><span>{students.length}/220</span></div>
                <div className="h-[3px] bg-paper/15 mt-2"><div className="h-full bg-[#9FB0F2]" style={{ width: `${Math.min(100, (students.length / 220) * 100)}%` }} /></div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0 print:block print:overflow-visible">
        <header className="h-16 px-6 lg:px-10 flex items-center justify-between gap-4 border-b border-rule bg-paper shrink-0 print:hidden">
          <div className="flex items-center gap-5 min-w-0">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} aria-label={isSidebarOpen ? 'Recolher menu' : 'Abrir menu'}
              className="label-mono !text-ink border border-ink px-3 py-2 hover:bg-ink hover:text-paper transition-colors">
              {isSidebarOpen ? 'Menu −' : 'Menu +'}
            </button>
            <span className="label-mono hidden md:inline truncate">/ {currentLabel}</span>
          </div>

          <div className="flex items-center gap-3">
            <label className="sr-only" htmlFor="busca">Buscar</label>
            <input id="busca" type="search" placeholder="Buscar aluno…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="hidden sm:block w-56 bg-transparent border-0 border-b border-ink/40 py-1.5 text-sm outline-none focus:border-accent placeholder:text-ink/40 rounded-none" />
            <button onClick={() => setCurrentView('communication')} className="hidden md:block text-sm font-medium underline underline-offset-4 decoration-1 hover:text-accent px-2">Mural</button>
            <button onClick={() => setCurrentView('financial')} className="hidden md:block text-sm font-medium underline underline-offset-4 decoration-1 hover:text-accent px-2">Caixa</button>
            <div className="flex items-center gap-3 pl-4 border-l border-rule">
              <div aria-hidden="true" className="w-9 h-9 bg-ink text-paper flex items-center justify-center font-mono text-xs">{initials}</div>
              <div className="leading-tight hidden sm:block">
                <p className="label-mono !text-[9.5px]">{roleLabel[currentUser.role] ?? currentUser.role}</p>
                <p className="text-sm font-semibold">{currentUser.name}</p>
              </div>
              <button onClick={() => setCurrentUser(null)} className="label-mono !text-ink ml-2 px-2 py-2 hover:text-[#8F2A22]">Sair ↗</button>
            </div>
          </div>
        </header>

        <div id="conteudo" className="flex-1 overflow-y-auto p-6 lg:p-12 print:p-0 print:overflow-visible">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {currentView === 'dashboard' && <Dashboard students={students} announcements={announcements} financialRecords={financialRecords} userRole={currentUser.role} />}
              {currentView === 'subjects' && <SubjectsView subjects={subjects} setSubjects={setSubjects} />}
              {currentView === 'attendance' && <AttendanceView students={students} classes={classes} />}
              {currentView === 'teachers' && <TeachersView teachers={teachers} setTeachers={setTeachers} subjects={subjects} />}
              {currentView === 'communication' && <CommunicationView announcements={announcements} setAnnouncements={setAnnouncements} />}
              {currentView === 'grades' && <GradesView currentUser={currentUser} />}
              {currentView === 'exams' && <ExamsView currentUser={currentUser} />}

              {currentView === 'students' && <StudentsView students={students} setStudents={setStudents} schoolInfo={schoolInfo} searchQuery={searchQuery} classes={classes} occurrences={occurrences} setOccurrences={setOccurrences} />}
              {currentView === 'classes' && <ClassesView classes={classes} setClasses={setClasses} students={students} />}
              {currentView === 'library' && <LibraryView books={libraryBooks} setBooks={setLibraryBooks} />}
              {currentView === 'financial' && <FinanceView currentUser={currentUser} records={financialRecords} setRecords={setFinancialRecords} students={students} teachers={teachers} classes={classes} />}
              {currentView === 'carne' && <CarneView students={students} financialRecords={financialRecords} schoolInfo={schoolInfo} />}
              {currentView === 'ead' && (
                <EADPortal 
                  studentRecords={financialRecords.filter(r => r.studentId === currentUser.studentId)} 
                />
              )}
              {currentView === 'inventory' && <InventoryView items={inventory} setItems={setInventory} />}
              {currentView === 'photos' && <PhotosView albums={albums} setAlbums={setAlbums} />}
              {currentView === 'directive' && <DirectiveView members={directiveMembers} setMembers={setDirectiveMembers} />}
              {currentView === 'settings' && <SettingsView info={schoolInfo} setInfo={setSchoolInfo} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function Dashboard({ students, announcements, financialRecords, userRole }: { students: Student[], announcements: Announcement[], financialRecords: FinancialRecord[], userRole: string }) {
  const pendingPayments = financialRecords.filter(r => r.status === 'pending').length;
  const overduePayments = financialRecords.filter(r => r.status === 'overdue').length;
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const stats = [
    { label: 'Alunos matriculados', value: students.length, note: 'Matrículas ativas' },
    { label: 'Frequência média', value: '96%', note: 'Mês corrente' },
    { label: 'Mensalidades em aberto', value: pendingPayments + overduePayments, note: `${overduePayments} em atraso`, alert: overduePayments > 0 },
    { label: 'Avisos no mural', value: announcements.length, note: 'Publicados' },
  ];

  return (
    <div className="max-w-[1280px]">
      <header className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-ink">
        <div>
          <p className="label-mono mb-4">Visão geral · {userRole === 'admin' ? 'Direção' : userRole === 'teacher' ? 'Corpo docente' : 'Aluno'}</p>
          <h2 className="font-display text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.035em]">Resumo <em className="font-normal text-accent">escolar</em></h2>
        </div>
        <p className="label-mono capitalize text-right">{today}</p>
      </header>

      {userRole !== 'student' && (
        <dl className="grid grid-cols-2 lg:grid-cols-4 border-b border-rule">
          {stats.map((s, i) => (
            <div key={s.label} className={`py-8 px-0 lg:px-6 first:lg:pl-0 ${i > 0 ? 'lg:border-l border-rule' : ''} ${i % 2 === 1 ? 'pl-6 border-l lg:pl-6' : ''}`}>
              <dt className="label-mono">{s.label}</dt>
              <dd className={`font-display text-6xl mt-4 tabular-nums ${s.alert ? 'text-[#8F2A22]' : ''}`}>{s.value}</dd>
              <p className="text-xs text-ink-2 mt-2">{s.note}</p>
            </div>
          ))}
        </dl>
      )}

      <div className="grid lg:grid-cols-12 gap-x-16 gap-y-12 pt-12">
        <section className="lg:col-span-8" aria-labelledby="mural">
          <div className="flex items-baseline justify-between border-b border-ink pb-3">
            <h3 id="mural" className="font-display text-3xl">Mural de avisos</h3>
            <span className="label-mono">{announcements.length} registros</span>
          </div>
          {announcements.length === 0 && <p className="py-8 text-ink-2 text-sm">Nenhum aviso publicado.</p>}
          <ol>
            {announcements.slice(0, 5).map((ann, i) => (
              <li key={ann.id} className="grid grid-cols-[3rem_1fr_auto] gap-4 py-5 border-b border-rule group">
                <span className="font-mono text-xs text-ink-2 pt-1">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h4 className="font-semibold text-lg leading-snug capitalize group-hover:text-accent transition-colors">{ann.title}</h4>
                  <p className="text-sm text-ink-2 mt-1 max-w-[60ch]">{ann.content}</p>
                </div>
                <time className="label-mono pt-1 whitespace-nowrap">{ann.date}</time>
              </li>
            ))}
          </ol>
        </section>

        <aside className="lg:col-span-4" aria-labelledby="alunos-recentes">
          <div className="flex items-baseline justify-between border-b border-ink pb-3">
            <h3 id="alunos-recentes" className="font-display text-3xl">Matrículas recentes</h3>
          </div>
          <ul>
            {students.slice(0, 6).map(s => (
              <li key={s.id} className="flex items-baseline justify-between gap-4 py-3 border-b border-rule">
                <span className="font-medium text-sm">{s.name}</span>
                <span className="label-mono whitespace-nowrap">{s.turma}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
