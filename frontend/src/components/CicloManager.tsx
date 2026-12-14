import { formatNumber } from '../academicNumber';
import { useState, useEffect } from 'react';
import { api, ApiError } from '../services/api';
import type { CicloResponse } from '../types/academic';

interface CicloManagerProps {
  selectedCicloId: number | null;
  onSelectCiclo: (id: number) => void;
  refreshKey: number;
  onDataChange: () => void;
}

export function CicloManager({ selectedCicloId, onSelectCiclo, refreshKey, onDataChange }: CicloManagerProps) {
  const [ciclos, setCiclos] = useState<CicloResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formNombre, setFormNombre] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api.getCiclos()
      .then((data) => {
        if (!active) return;
        setCiclos(data);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.mensaje : 'Error al cargar ciclos');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [refreshKey]);

  const handleCreateCiclo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formNombre.trim()) {
      setFormError('El nombre es obligatorio');
      return;
    }
    setSubmitting(true);
    try {
      await api.createCiclo({ nombre: formNombre.trim() });
      setFormNombre('');
      setShowForm(false);
      onDataChange();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.mensaje);
      } else {
        setFormError('Error al crear ciclo');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectCiclo = (id: number) => {
    onSelectCiclo(id);
  };

  if (loading) {
    return <div className="ciclo-manager loading">Cargando ciclos...</div>;
  }

  return (
    <section className="ciclo-manager">
      <header className="section-header">
        <h2>Gestor de Ciclos</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
          aria-expanded={showForm}
        >
          {showForm ? 'Cancelar' : 'Nuevo Ciclo'}
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <form className="ciclo-form" onSubmit={handleCreateCiclo}>
          <h3>Crear Nuevo Ciclo</h3>
          <div className="form-group">
            <label htmlFor="ciclo-nombre">Nombre del ciclo</label>
            <input
              id="ciclo-nombre"
              type="text"
              value={formNombre}
              onChange={(e) => setFormNombre(e.target.value)}
              placeholder="Ej: 2024-1, Segundo Semestre 2024"
              disabled={submitting}
            />
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creando...' : 'Crear Ciclo'}
            </button>
          </div>
        </form>
      )}

      <div className="ciclo-list">
        {ciclos.length === 0 ? (
          <p className="empty-state">No hay ciclos registrados. Crea tu primer ciclo.</p>
        ) : (
          <ul className="ciclo-items">
            {ciclos.map((ciclo) => (
              <li
                key={ciclo.id}
                className={`ciclo-item ${ciclo.id === selectedCicloId ? 'active' : ''} ${ciclo.activo ? 'activo' : ''}`}
                onClick={() => handleSelectCiclo(ciclo.id)}
              >
                <div className="ciclo-info">
                  <span className="ciclo-nombre">{ciclo.nombre}</span>
                  <span className="ciclo-promedio">Promedio: {formatNumber(ciclo.promedioPonderado)}</span>
                </div>
                <div className="ciclo-badges">
                  {ciclo.activo && <span className="badge badge-activo">Activo</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}