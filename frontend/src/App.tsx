import { useEffect, useState } from 'react';
import { CalendarDays, LogOut } from 'lucide-react';
import { AuthForm } from './components/AuthForm';
import { Brand } from './components/Brand';
import { CicloManager, NuevoCiclo } from './components/CicloManager';
import { CursoList } from './components/CursoList';
import { ListFeedback } from './components/ListFeedback';
import { api, clearSession, getSession, SESSION_EXPIRED_EVENT } from './services/api';
import type { Session } from './types/academic';
import { useAcademicList } from './useAcademicList';
import './App.css';

function App() {
  const [session, setSession] = useState<Session | null>(getSession);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    function handleSessionExpired() {
      setExpired(true);
      setSession(null);
    }

    function syncSession() {
      setSession(getSession());
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    window.addEventListener('storage', syncSession);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
      window.removeEventListener('storage', syncSession);
    };
  }, []);

  if (!session) {
    return <AuthForm expired={expired} onAuthenticated={setSession} />;
  }

  const logout = () => {
    clearSession();
    setExpired(false);
    setSession(null);
  };

  return <Workspace key={session.email} session={session} onLogout={logout} />;
}

function Workspace({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const { data: ciclos, loading, error, refresh } = useAcademicList(api.getCiclos, 'No se pudieron cargar tus ciclos');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const active = ciclos.find((ciclo) => ciclo.activo);
  const selected = ciclos.find((ciclo) => ciclo.id === selectedId) ?? active ?? ciclos[0];
  const context = active ?? selected;
  const initials = session.nombre.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <div className="app">
      <header className="topbar">
        <Brand />
        {context && (
          <div className="cycle-context">
            <CalendarDays aria-hidden="true" />
            {active ? 'Ciclo activo' : 'Ciclo'}
            <strong title={context.nombre}>{context.nombre}</strong>
          </div>
        )}
        <div className="account">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <span className="username" title={session.email}>{session.nombre}</span>
          <button className="logout" type="button" onClick={onLogout} aria-label="Cerrar sesión" title="Cerrar sesión">
            <LogOut aria-hidden="true" /><span>Cerrar sesión</span>
          </button>
        </div>
      </header>

      <div className="app-grid">
        <CicloManager ciclos={ciclos} selected={selected} onSelect={setSelectedId}
          onNew={() => setCreating(true)} disabled={loading || !!error} />
        <main className="workspace">
          {loading || error ? (
            <ListFeedback name="ciclos" error={error} retry={refresh} />
          ) : selected ? (
            <CursoList key={selected.id} ciclo={selected} onDataChange={refresh} />
          ) : (
            <section className="first-cycle">
              <h1>Tu primer ciclo</h1>
              <p>Crea un ciclo para agrupar tus cursos y calcular tu promedio ponderado.</p>
              <NuevoCiclo onCreated={(ciclo) => { setSelectedId(ciclo.id); refresh(); }} />
            </section>
          )}
        </main>
      </div>

      {creating && (
        <NuevoCiclo onClose={() => setCreating(false)} onCreated={(ciclo) => {
          setCreating(false);
          setSelectedId(ciclo.id);
          refresh();
        }} />
      )}
    </div>
  );
}

export default App;
