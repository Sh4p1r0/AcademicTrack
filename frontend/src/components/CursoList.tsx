import { formatNumber } from '../academicNumber';
import { useState, useEffect } from 'react';
import { api, ApiError } from '../services/api';
import type { CursoResponse, CursoRequest } from '../types/academic';
import { EvaluacionManager } from './EvaluacionManager';

interface CursoListProps {
  cicloId: number | null;
  refreshKey: number;
  onDataChange: () => void;
}

export function CursoList({ cicloId, refreshKey, onDataChange }: CursoListProps) {
  const [cursos, setCursos] = useState<CursoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<CursoRequest>({
    codigo: '',
    nombre: '',
    creditos: 3,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [expandedCursoId, setExpandedCursoId] = useState<number | null>(null);

  useEffect(() => {
    if (cicloId === null) return;
    let active = true;
    api.getCursos(cicloId)
      .then((data) => {
        if (!active) return;
        setCursos(data);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.mensaje : 'Error al cargar cursos');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [cicloId, refreshKey]);

  const handleCreateCurso = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formData.codigo.trim() || !formData.nombre.trim()) {
      setFormError('Código y nombre son obligatorios');
      return;
    }
    if (formData.creditos < 1 || formData.creditos > 10) {
      setFormError('Los créditos deben estar entre 1 y 10');
      return;
    }
    if (!cicloId) return;

    setSubmitting(true);
    try {
      await api.createCurso(cicloId, formData);
      setFormData({ codigo: '', nombre: '', creditos: 3 });
      setShowForm(false);
      onDataChange();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.mensaje);
      } else {
        setFormError('Error al crear curso');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleExpand = (cursoId: number) => {
    setExpandedCursoId(expandedCursoId === cursoId ? null : cursoId);
  };

  const getEstadoClass = (estado: string) => {
    switch (estado) {
      case 'APROBADO':
        return 'badge-aprobado';
      case 'EN_RIESGO':
        return 'badge-riesgo';
      case 'DESAPROBADO':
        return 'badge-desaprobado';
      default:
        return '';
    }
  };

  if (!cicloId) {
    return <div className="curso-list">Selecciona un ciclo para ver sus cursos</div>;
  }

  if (loading) {
    return <div className="curso-list loading">Cargando cursos...</div>;
  }

  return (
    <section className="curso-list">
      <header className="section-header">
        <h2>Cursos del Ciclo</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
          aria-expanded={showForm}
        >
          {showForm ? 'Cancelar' : 'Nuevo Curso'}
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <form className="curso-form" onSubmit={handleCreateCurso}>
          <h3>Agregar Nuevo Curso</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="curso-codigo">Código</label>
              <input
                id="curso-codigo"
                type="text"
                value={formData.codigo}
                onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                placeholder="Ej: CS101"
                disabled={submitting}
              />
            </div>
            <div className="form-group">
              <label htmlFor="curso-creditos">Créditos</label>
              <input
                id="curso-creditos"
                type="number"
                value={formData.creditos}
                onChange={(e) => setFormData({ ...formData, creditos: parseInt(e.target.value) || 0 })}
                min="1"
                max="10"
                disabled={submitting}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="curso-nombre">Nombre</label>
            <input
              id="curso-nombre"
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej: Introducción a la Programación"
              disabled={submitting}
            />
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creando...' : 'Crear Curso'}
            </button>
          </div>
        </form>
      )}

      {cursos.length === 0 ? (
        <p className="empty-state">No hay cursos en este ciclo. Agrega tu primer curso.</p>
      ) : (
        <div className="curso-grid">
          {cursos.map((curso) => (
            <article
              key={curso.id}
              className={`curso-card ${expandedCursoId === curso.id ? 'expanded' : ''}`}
            >
              <div className="curso-header" onClick={() => handleToggleExpand(curso.id)}>
                <div className="curso-main-info">
                  <span className="curso-codigo">{curso.codigo}</span>
                  <h3 className="curso-nombre">{curso.nombre}</h3>
                </div>
                <div className="curso-meta">
                  <span className="curso-creditos">{curso.creditos} créditos</span>
                  <span className={`badge ${getEstadoClass(curso.estado)}`}>{curso.estado}</span>
                </div>
              </div>
              <div className="curso-details">
                <div className="curso-stats">
                  <div className="stat">
                    <span className="stat-label">Promedio</span>
                    <span className="stat-value">{formatNumber(curso.promedioActual)}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Evaluado</span>
                    <span className="stat-value">{formatNumber(curso.porcentajeEvaluado)}%</span>
                  </div>
                </div>
              </div>
              {expandedCursoId === curso.id && (
                <EvaluacionManager
                  cursoId={curso.id}
                  cursoNombre={curso.nombre}
                  onDataChange={onDataChange}
                />
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}