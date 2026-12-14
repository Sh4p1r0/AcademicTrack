import { academicNumber, formatNumber } from '../academicNumber';
import { useState, useEffect } from 'react';
import { api, ApiError } from '../services/api';
import type { EvaluacionResponse } from '../types/academic';

interface EvaluacionManagerProps {
  cursoId: number;
  cursoNombre: string;
  onDataChange: () => void;
}

export function EvaluacionManager({ cursoId, cursoNombre, onDataChange }: EvaluacionManagerProps) {
  const [evaluaciones, setEvaluaciones] = useState<EvaluacionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    pesoPorcentaje: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNota, setEditNota] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [savingNota, setSavingNota] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const busy = submitting || savingNota || deletingId !== null;

  // El peso reservado incluye las evaluaciones pendientes de nota.
  const pesoCentesimas = evaluaciones.reduce(
    (sum, ev) => sum + Math.round(academicNumber(ev.pesoPorcentaje) * 100), 0
  );
  const totalPeso = pesoCentesimas / 100;
  const pesoRestante = Math.max(0, 10000 - pesoCentesimas) / 100;

  useEffect(() => {
    let active = true;
    api.getEvaluaciones(cursoId)
      .then((data) => {
        if (!active) return;
        setEvaluaciones(data);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.mensaje : 'Error al cargar evaluaciones');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [cursoId]);

  const handleCreateEvaluacion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formData.nombre.trim()) {
      setFormError('El nombre es obligatorio');
      return;
    }
    const peso = Number(formData.pesoPorcentaje);
    if (!Number.isFinite(peso) || peso < 0.01 || peso > 100) {
      setFormError('El peso debe estar entre 0.01 y 100');
      return;
    }
    if (peso > pesoRestante) {
      setFormError(`El peso excede el límite. Peso disponible: ${formatNumber(pesoRestante)}%`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createEvaluacion(cursoId, {
        nombre: formData.nombre.trim(),
        pesoPorcentaje: peso,
      });
      setEvaluaciones((prev) => [...prev, created]);
      setFormData({ nombre: '', pesoPorcentaje: '' });
      setShowForm(false);
      onDataChange();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.mensaje);
      } else {
        setFormError('Error al crear evaluación');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateNota = async (evaluacionId: number, nota: string) => {
    setEditError(null);
    const notaNum = Number(nota);
    if (!nota.trim() || !Number.isFinite(notaNum) || notaNum < 0 || notaNum > 20) {
      setEditError('La nota debe estar entre 0 y 20');
      return;
    }

    setSavingNota(true);
    try {
      const updated = await api.updateNota(evaluacionId, { nota: Number(formatNumber(notaNum)) });
      setEvaluaciones((prev) => prev.map((ev) => ev.id === evaluacionId ? updated : ev));
      setEditingId(null);
      onDataChange();
    } catch (err) {
      if (err instanceof ApiError) {
        setEditError(err.mensaje);
      } else {
        setEditError('Error al actualizar nota');
      }
    } finally {
      setSavingNota(false);
    }
  };

  const handleDeleteEvaluacion = async (evaluacionId: number) => {
    setDeletingId(evaluacionId);
    try {
      await api.deleteEvaluacion(evaluacionId);
      setEvaluaciones((prev) => prev.filter((ev) => ev.id !== evaluacionId));
      setConfirmDeleteId(null);
      onDataChange();
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.mensaje);
      } else {
        alert('Error al eliminar evaluación');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const startEditNota = (evaluacion: EvaluacionResponse) => {
    setEditingId(evaluacion.id);
    setEditNota(String(evaluacion.nota ?? ''));
    setConfirmDeleteId(null);
    setEditError(null);
  };

  const cancelEditNota = () => {
    setEditingId(null);
    setEditError(null);
  };

  if (loading) {
    return <div className="evaluacion-manager loading">Cargando evaluaciones...</div>;
  }

  return (
    <div className="evaluacion-manager">
      <div className="evaluacion-header">
        <h4>Evaluaciones - {cursoNombre}</h4>
        <div className="peso-progress-container">
          <div className="peso-progress-label">
            <span>Peso acumulado: {formatNumber(totalPeso)}%</span>
            <span>Restante: {formatNumber(pesoRestante)}%</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(totalPeso, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <button
        className="btn btn-secondary btn-sm"
        onClick={() => setShowForm(!showForm)}
        disabled={busy || !!error}
        aria-expanded={showForm}
      >
        {showForm ? 'Cancelar' : 'Nueva Evaluación'}
      </button>

      {showForm && (
        <form className="evaluacion-form" onSubmit={handleCreateEvaluacion}>
          <h4>Registrar Evaluación</h4>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="eval-nombre">Nombre</label>
              <input
                id="eval-nombre"
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej: Parcial 1, Proyecto Final"
                disabled={submitting}
              />
            </div>
            <div className="form-group">
              <label htmlFor="eval-peso">Peso (%)</label>
              <input
                id="eval-peso"
                type="number"
                step="0.01"
                min="0.01"
                max="100"
                value={formData.pesoPorcentaje}
                onChange={(e) => setFormData({ ...formData, pesoPorcentaje: e.target.value })}
                placeholder="Ej: 25"
                disabled={submitting}
              />
            </div>
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {submitting ? 'Guardando...' : 'Guardar Evaluación'}
            </button>
          </div>
        </form>
      )}

      {evaluaciones.length === 0 ? (
        <p className="empty-state">No hay evaluaciones registradas.</p>
      ) : (
        <div className="evaluacion-table-container">
          <table className="evaluacion-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Peso</th>
                <th>Nota</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {evaluaciones.map((evaluacion) => (
                <tr key={evaluacion.id}>
                  <td>{evaluacion.nombre}</td>
                  <td>{formatNumber(evaluacion.pesoPorcentaje)}%</td>
                  <td>
                    {editingId === evaluacion.id ? (
                      <div className="inline-edit">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="20"
                          value={editNota}
                          disabled={savingNota}
                          onChange={(e) => setEditNota(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleUpdateNota(evaluacion.id, editNota);
                            if (e.key === 'Escape') cancelEditNota();
                          }}
                          className="edit-input"
                          autoFocus
                          aria-label="Editar nota"
                        />
                        {editError && <span className="edit-error">{editError}</span>}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={`nota-display-btn ${evaluacion.nota == null ? '' : academicNumber(evaluacion.nota) >= 10.5 ? 'aprobado' : 'desaprobado'}`}
                        disabled={busy}
                        onClick={() => startEditNota(evaluacion)}
                        aria-label={`Editar nota: ${evaluacion.nota == null ? 'Sin nota' : formatNumber(evaluacion.nota)}`}
                        title="Click para editar la nota"
                      >
                        <span className="nota-value">{evaluacion.nota == null ? 'Sin nota' : formatNumber(evaluacion.nota)}</span>
                        <span className="edit-icon" aria-hidden="true">✎</span>
                      </button>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {editingId === evaluacion.id ? (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleUpdateNota(evaluacion.id, editNota)}
                            disabled={busy || !editNota.trim()}
                          >
                            Guardar
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            disabled={savingNota}
                            onClick={cancelEditNota}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : confirmDeleteId === evaluacion.id ? (
                        <>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteEvaluacion(evaluacion.id)}
                            disabled={busy}
                          >
                            {deletingId === evaluacion.id ? 'Eliminando...' : 'Confirmar borrado'}
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={busy}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setConfirmDeleteId(evaluacion.id)}
                          disabled={busy}
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}