import { useState } from 'react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';
import { User, UserRole } from '../types';

interface LoginViewProps {
  onLogin: (user: User) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [role, setRole] = useState<UserRole>('admin');
  const [identifier, setIdentifier] = useState(''); // Email, Name or Registration Number
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (role === 'admin') {
        // Admin Mock - In a real app use Supabase Auth
        if (identifier === 'admin' && password === 'admin123') {
          // Usa o nome da direção cadastrado em Configurações (school_info.director)
          const { data: info } = await supabase.from('school_info').select('director').limit(1).maybeSingle();
          onLogin({ id: 'admin', name: info?.director?.trim() || 'Direção', role: 'admin' });
        } else {
          setError('Credenciais de administrador inválidas.');
        }
      } else if (role === 'teacher') {
        // Nome (sem curingas) + senha = 6 primeiros dígitos do CPF
        const nameQuery = identifier.trim().replace(/[\\%_]/g, m => '\\' + m);
        const code = password.replace(/\D/g, '');
        const { data: rows, error: fetchError } = await supabase
          .from('teachers')
          .select('id,name,access_code')
          .ilike('name', nameQuery);

        const candidates = (rows || []);
        if (fetchError || candidates.length === 0) {
          setError('Professor não encontrado.');
        } else if (!candidates.some(t => t.access_code)) {
          setError('Senha ainda não cadastrada. Procure a direção da escola.');
        } else {
          const match = candidates.find(t => t.access_code && t.access_code === code);
          if (!match) setError('Senha incorreta. Use os 6 primeiros dígitos do seu CPF.');
          else onLogin({ id: match.id, name: match.name, role: 'teacher', teacherId: match.id });
        }
      } else if (role === 'student') {
        const { data, error: fetchError } = await supabase
          .from('students')
          .select('*')
          .eq('registration_number', identifier)
          .single();

        if (fetchError || !data) {
          setError('Matrícula não encontrada.');
        } else {
          onLogin({ id: data.id, name: data.name, role: 'student', studentId: data.id });
        }
      }
    } catch (err) {
      setError('Ocorreu um erro ao tentar entrar.');
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    { id: 'admin', label: 'Direção', n: '01' },
    { id: 'teacher', label: 'Professor', n: '02' },
    { id: 'student', label: 'Aluno', n: '03' },
  ] as const;
  const field = "w-full bg-transparent border-0 border-b border-ink/40 py-3 text-lg text-ink outline-none focus:border-accent focus:border-b-2 placeholder:text-ink/30 rounded-none";

  return (
    <div className="min-h-screen bg-paper grid lg:grid-cols-12">
      <aside className="lg:col-span-7 bg-ink text-paper p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden min-h-[260px]">
        <div className="label-mono !text-paper/60 flex justify-between">
          <span>Secretaria digital</span>
          <span>Ano letivo 2026</span>
        </div>
        <div>
          <p className="label-mono !text-paper/60 mb-6">Escola</p>
          <h1 className="font-display text-[clamp(3rem,9vw,8.5rem)] leading-[0.88] tracking-[-0.04em]">
            Primeiras<br /><em className="font-normal text-[#9FB0F2]">Descobertas</em>
          </h1>
        </div>
        <p className="label-mono !text-paper/50 hidden lg:block">Matrículas · Turmas · Notas · Frequência · Financeiro</p>
      </aside>

      <main className="lg:col-span-5 flex items-center p-8 lg:p-16">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-8">
          <div>
            <p className="label-mono mb-3">Acesso ao sistema</p>
            <div role="tablist" aria-label="Perfil de acesso" className="grid grid-cols-3 border border-ink">
              {roles.map(r => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={role === r.id}
                  onClick={() => { setRole(r.id); setIdentifier(''); setPassword(''); setError(''); }}
                  className={`py-3 px-2 text-left transition-colors border-r border-ink last:border-r-0 ${role === r.id ? 'bg-ink text-paper' : 'hover:bg-paper-2'}`}
                >
                  <span className="font-mono text-[10px] opacity-60 block">{r.n}</span>
                  <span className="text-sm font-semibold">{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="border-l-2 border-[#B3382F] bg-[#F3E0DC] text-[#8F2A22] px-4 py-3 text-sm">{error}</p>
          )}

          <div>
            <label htmlFor="ident" className="label-mono">
              {role === 'admin' ? 'Usuário' : role === 'teacher' ? 'Nome do professor' : 'Matrícula (RA)'}
            </label>
            <input id="ident" type="text" value={identifier} onChange={e => setIdentifier(e.target.value)}
              placeholder={role === 'admin' ? 'admin' : role === 'teacher' ? 'Ex.: Carlos Oliveira' : 'Ex.: 2024001'}
              className={field} required />
          </div>

          {(role === 'admin' || role === 'teacher') && (
            <div>
              <label htmlFor="pwd" className="label-mono">{role === 'teacher' ? 'Senha (6 primeiros dígitos do CPF)' : 'Senha'}</label>
              <input id="pwd" type="password" inputMode={role === 'teacher' ? 'numeric' : undefined} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" className={field} required />
            </div>
          )}

          <button type="submit" disabled={isLoading}
            className="w-full bg-accent text-white py-4 px-5 flex items-center justify-between font-semibold hover:bg-accent-deep active:translate-y-px disabled:opacity-60 transition-colors">
            <span>{isLoading ? 'Verificando…' : 'Entrar no sistema'}</span>
            <span aria-hidden="true" className="text-xl">→</span>
          </button>

          {role === 'student' && (
            <p className="text-xs text-ink-2 leading-relaxed">
              Use o RA entregue na secretaria para acessar o ambiente de estudos e o financeiro.
            </p>
          )}
        </form>
      </main>
    </div>
  );
}
