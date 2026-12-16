import { useEffect, useState } from 'react';
import { CalendarDays, Download, LogOut, X } from 'lucide-react';
import { AuthForm } from './components/AuthForm';
import { Brand } from './components/Brand';
import { CicloManager, NuevoCiclo } from './components/CicloManager';
import { CursoList } from './components/CursoList';
import { ListFeedback } from './components/ListFeedback';
import { ThemePicker } from './components/ThemePicker';
import { api, ApiError, clearSession, getSession, SESSION_EXPIRED_EVENT } from './services/api';
import type { Perfil, Session, SistemaCalificacion } from './types/academic';
import { useAcademicList } from './useAcademicList';
import './App.css';
import './mobile.css';

const sistemas: Record<SistemaCalificacion, string> = {
  PERU_20: 'Perú 0–20',
  CHILE_7: 'Chile 1–7',
  COLOMBIA_5: 'Colombia 0–5',
  MEXICO_10: 'México 0–10',
  USA_GPA_4: 'EE. UU. 0–4',
};

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
}

function App() {
  const [install, setInstall] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    function capture(event: Event) {
      event.preventDefault();
      setInstall(event as InstallPrompt);
    }
    const clear = () => setInstall(null);
    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', clear);
    return () => {
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', clear);
    };
  }, []);

  function requestInstall() {
    setInstall(null);
    void install?.prompt().catch(() => console.warn('No se pudo abrir el instalador.'));
  }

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

  return <Workspace key={session.token} session={session} onLogout={logout} onInstall={install ? requestInstall : undefined} />;
}

interface WorkspaceProps {
  session: Session;
  onLogout: () => void;
  onInstall?: () => void;
}

function Workspace({ session, onLogout, onInstall }: WorkspaceProps) {
  const { data: ciclos, loading, error, refresh } = useAcademicList(api.getCiclos, 'No se pudieron cargar tus ciclos');
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [changing, setChanging] = useState(false);
  const [scaleError, setScaleError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.getPerfil()
      .then((data) => { if (active) setPerfil(data); })
      .catch(() => { if (active) setProfileError('No se pudo consultar tu escala de calificación.'); });
    return () => { active = false; };
  }, [retry]);

  async function changeScale(sistema: SistemaCalificacion) {
    setChanging(true);
    setScaleError(null);
    try {
      setPerfil(await api.cambiarSistema(sistema));
      refresh();
    } catch (err) {
      setScaleError(err instanceof ApiError ? err.mensaje : 'No se pudo cambiar la escala. Vuelve a intentarlo.');
    } finally {
      setChanging(false);
    }
  }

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
          {perfil && (
            <select className="scale-select" aria-label="País y escala de calificación"
              value={perfil.sistemaCalificacion} disabled={changing}
              onChange={(event) => changeScale(event.target.value as SistemaCalificacion)}>
              {Object.entries(sistemas).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          )}
          {onInstall && (
            <button type="button" className="icon-btn install-app" onClick={onInstall}
              aria-label="Instalar app" title="Instalar app">
              <Download aria-hidden="true" />
            </button>
          )}
          <ThemePicker />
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
          {scaleError && (
            <div className="error scale-error" role="alert">
              <p>{scaleError}</p>
              <button className="icon-btn" type="button" aria-label="Cerrar aviso" onClick={() => setScaleError(null)}>
                <X aria-hidden="true" />
              </button>
            </div>
          )}
          {!perfil ? (
            <ListFeedback name="perfil" error={profileError} retry={() => {
              setProfileError(null);
              setRetry(retry + 1);
            }} />
          ) : loading || error ? (
            <ListFeedback name="ciclos" error={error} retry={refresh} />
          ) : selected ? (
            <CursoList key={selected.id} ciclo={selected} perfil={perfil} onDataChange={refresh} />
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
