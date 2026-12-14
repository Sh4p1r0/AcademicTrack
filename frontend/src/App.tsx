import { useEffect, useState } from 'react';
import { AuthForm } from './components/AuthForm';
import { CicloManager } from './components/CicloManager';
import { CursoList } from './components/CursoList';
import { clearSession, getSession, SESSION_EXPIRED_EVENT } from './services/api';
import type { AuthResponse, Session } from './types/academic';
import './App.css';

function App() {
  const [session, setSession] = useState<Session | null>(() => getSession());
  const [selectedCicloId, setSelectedCicloId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const handleSessionExpired = () => {
      setSession(null);
      setSelectedCicloId(null);
      setRefreshKey((k) => k + 1);
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  const handleAuthenticated = (auth: AuthResponse) => {
    setSession({ token: auth.token, nombre: auth.nombre, email: auth.email });
    setSelectedCicloId(null);
    setRefreshKey((k) => k + 1);
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setSelectedCicloId(null);
    setRefreshKey((k) => k + 1);
  };

  const handleSelectCiclo = (id: number) => {
    setSelectedCicloId(id);
  };

  const handleDataChange = () => {
    setRefreshKey((k) => k + 1);
  };

  if (!session) {
    return <AuthForm onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-main">
          <h1>AcademicTrack</h1>
          <p className="subtitle">Seguimiento académico de ciclos y cursos</p>
        </div>
        <div className="app-user">
          <span className="app-user-name" title={session.email}>
            {session.nombre}
          </span>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="layout">
          <aside className="sidebar">
            <CicloManager
              selectedCicloId={selectedCicloId}
              onSelectCiclo={handleSelectCiclo}
              onDataChange={handleDataChange}
              refreshKey={refreshKey}
            />
          </aside>
          <section className="content">
            <CursoList
              cicloId={selectedCicloId}
              onDataChange={handleDataChange}
              refreshKey={refreshKey}
              key={selectedCicloId}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
