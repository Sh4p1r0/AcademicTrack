import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { BookOpen, ChevronRight, Plus } from 'lucide-react';
import { handleFormKeyDown } from '../formKeys';
import { api, ApiError } from '../services/api';
import type { CicloResponse, CursoResponse, Perfil } from '../types/academic';
import { useAcademicList } from '../useAcademicList';
import { AnimatedNumber } from './AnimatedNumber';
import { Dialog } from './Dialog';
import { EvaluacionManager } from './EvaluacionManager';
import { ListFeedback } from './ListFeedback';
import './CursoList.css';

interface CursoListProps {
  ciclo: CicloResponse;
  perfil: Perfil;
  onDataChange: () => void;
}

function resumen(curso: CursoResponse, perfil: Perfil) {
  if (curso.promedioActual == null) return 'Registra tu primera nota';
  const final = curso.notaFinalRedondeada.toFixed(perfil.decimalesFinal);
  switch (curso.estadoMeta) {
    case 'ALCANZABLE': return `Necesitas ${curso.notaMinimaNecesaria} en el ${curso.pesoPendiente}%`;
    case 'YA_APROBADO': return 'Aprobación asegurada';
    case 'INALCANZABLE': return 'Meta inalcanzable';
    case 'APROBADO_FINAL': return `Aprobado con ${final}`;
    case 'DESAPROBADO_FINAL': return `Desaprobado con ${final}`;
  }
}

const compactView = window.matchMedia('(max-width: 1139px)');

export function CursoList({ ciclo, perfil, onDataChange }: CursoListProps) {
  const load = useCallback(() => api.getCursos(ciclo.id), [ciclo.id]);
  const { data: cursos, loading, error, refresh } = useAcademicList(load, 'No se pudieron cargar tus cursos', perfil.sistemaCalificacion);
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [compact, setCompact] = useState(compactView.matches);
  const selected = cursos.find((curso) => curso.id === selectedId) ?? (compact ? null : cursos[0]);
  const credits = cursos.reduce((total, curso) => total + curso.creditos, 0);

  useEffect(() => {
    const handleResize = () => setCompact(compactView.matches);
    compactView.addEventListener('change', handleResize);
    return () => compactView.removeEventListener('change', handleResize);
  }, []);

  function refreshGrades() {
    refresh();
    onDataChange();
  }

  if (loading || error) return <ListFeedback name="cursos" error={error} retry={refresh} />;

  return (
    <>
      <header className="workspace-heading">
        <div>
          <h1>{ciclo.nombre}</h1>
          <p>{cursos.length === 1 ? '1 curso' : `${cursos.length} cursos`} · {credits === 1 ? '1 crédito' : `${credits} créditos`}</p>
        </div>
        {cursos.length > 0 && (
          <>
            <div className="cycle-average">
              <span>Promedio ponderado</span>
              {ciclo.promedioPonderado == null ? <span>Sin notas</span> : (
                <strong><AnimatedNumber value={ciclo.promedioPonderado} /> <span>/ {perfil.escalaMax}</span></strong>
              )}
            </div>
            <button type="button" className="btn primary" onClick={() => setCreating(true)}>
              <Plus aria-hidden="true" /> Nuevo curso
            </button>
          </>
        )}
      </header>

      {cursos.length === 0 ? (
        <section className="no-courses">
          <BookOpen aria-hidden="true" />
          <h2>Agrega tu primer curso</h2>
          <p>Indica su código, nombre y créditos. Después podrás registrar las evaluaciones y sus pesos.</p>
          <button className="btn primary" type="button" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" /> Nuevo curso
          </button>
        </section>
      ) : (
        <div className="course-grid">
          <section aria-label="Cursos del ciclo">
            <ul className="courses">
              {cursos.map((curso, index) => (
                <li key={curso.id} style={{ '--stagger': index } as CSSProperties}>
                  <button className="course-card" type="button"
                    aria-pressed={compact ? undefined : selected?.id === curso.id}
                    aria-haspopup={compact ? 'dialog' : undefined}
                    onClick={() => setSelectedId(curso.id)}>
                    <span className="course-meta">
                      <span>{curso.codigo} · {curso.creditos === 1 ? '1 crédito' : `${curso.creditos} créditos`}</span>
                    </span>
                    <strong className="course-title">{curso.nombre}<ChevronRight aria-hidden="true" /></strong>
                    <span className="course-numbers">
                      {curso.promedioActual == null ? <strong>Sin notas</strong> : (
                        <span>Promedio <strong><AnimatedNumber value={curso.promedioActual} /></strong></span>
                      )}
                      <span>{curso.pesoEvaluado}% evaluado</span>
                    </span>
                    <span className="grade-progress" aria-hidden="true">
                      <span style={{ width: curso.pesoEvaluado + '%' }} />
                    </span>
                    <span className="course-status" data-status={curso.estadoMeta}>{resumen(curso, perfil)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {selected && (
            <EvaluacionManager key={selected.id} curso={selected} perfil={perfil} onDataChange={refreshGrades}
              onClose={compact ? () => setSelectedId(null) : undefined} />
          )}
        </div>
      )}

      {creating && (
        <NuevoCurso cicloId={ciclo.id} onClose={() => setCreating(false)}
          onCreated={(curso) => {
            setCreating(false);
            setSelectedId(curso.id);
            refreshGrades();
          }} />
      )}
    </>
  );
}

interface NuevoCursoProps {
  cicloId: number;
  onCreated: (curso: CursoResponse) => void;
  onClose: () => void;
}

function NuevoCurso({ cicloId, onCreated, onClose }: NuevoCursoProps) {
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [creditos, setCreditos] = useState('3');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!codigo.trim() || !nombre.trim()) {
      setError('Escribe el código y el nombre del curso');
      return;
    }
    const creditCount = Number(creditos);
    if (!Number.isInteger(creditCount) || creditCount < 1 || creditCount > 10) {
      setError('Los créditos deben estar entre 1 y 10');
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createCurso(cicloId, {
        codigo: codigo.trim(), nombre: nombre.trim(), creditos: creditCount,
      });
      onCreated(created);
    } catch (err) {
      setError(err instanceof ApiError ? err.mensaje : 'No se pudo crear el curso');
      setSubmitting(false);
    }
  };

  return (
    <Dialog title="Nuevo curso" onClose={onClose} busy={submitting}>
      <form className="entry-form" onSubmit={handleSubmit}
        onKeyDown={(event) => handleFormKeyDown(event, { onCancel: onClose, busy: submitting })}>
        <div className="field">
          <label htmlFor="curso-nombre">Nombre del curso</label>
          <input id="curso-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)}
            placeholder="Cálculo diferencial" disabled={submitting} required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="curso-codigo">Código</label>
            <input id="curso-codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)}
              placeholder="MAT101" disabled={submitting} required />
          </div>
          <div className="field">
            <label htmlFor="curso-creditos">Créditos</label>
            <input id="curso-creditos" type="number" min="1" max="10" value={creditos}
              onChange={(e) => setCreditos(e.target.value)} disabled={submitting} required />
          </div>
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn" disabled={submitting} onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? 'Creando…' : 'Crear curso'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
