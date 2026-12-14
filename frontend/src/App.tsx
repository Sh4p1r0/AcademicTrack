import { useState } from 'react';
import { CicloManager } from './components/CicloManager';
import { CursoList } from './components/CursoList';
import './App.css';

function App() {
  const [selectedCicloId, setSelectedCicloId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSelectCiclo = (id: number) => {
    setSelectedCicloId(id);
  };

  const handleDataChange = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AcademicTrack</h1>
        <p className="subtitle">Seguimiento académico de ciclos y cursos</p>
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