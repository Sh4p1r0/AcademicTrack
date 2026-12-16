import { useCallback, useRef, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { academicNumber, formatNumber } from '../academicNumber';
import { handleFormKeyDown } from '../formKeys';
import { api, ApiError } from '../services/api';
import type { CursoResponse, Perfil } from '../types/academic';
import { useAcademicList } from '../useAcademicList';
import { useRevealOnOpen } from '../useRevealOnOpen';
import { MetaCurso } from './MetaCurso';
import { AnimatedNumber } from './AnimatedNumber';
import { Dialog } from './Dialog';
import { GradeControl, type GradeControlState } from './GradeControl';
import { ListFeedback } from './ListFeedback';
import './EvaluacionManager.css';

interface EvaluacionManagerProps {
  curso: CursoResponse;
  perfil: Perfil;
  onDataChange: () => void;
  onClose?: () => void;
}

type Action =
  | { type: 'create' }
  | { type: 'grade' | 'delete'; id: number };

export function EvaluacionManager({ curso, perfil, onDataChange, onClose }: EvaluacionManagerProps) {
  const load = useCallback(() => api.getEvaluaciones(curso.id), [curso.id]);
  const { data: evaluaciones, setData, loading, error, refresh } =
    useAcademicList(load, 'No se pudieron cargar las evaluaciones');
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [gradeValue, setGradeValue] = useState('');
  const actionFormRef = useRef<HTMLFormElement>(null);
  useRevealOnOpen(actionFormRef, action !== null);

  // Trabajar en centésimas evita que el redondeo deje peso disponible al llegar al 100%.
  let assigned = 0;
  let graded = 0;
  for (const evaluation of evaluaciones) {
    const weight = Math.round(academicNumber(evaluation.pesoPorcentaje) * 100);
    assigned += weight;
    if (evaluation.nota != null) graded += weight;
  }
  const remaining = Math.max(0, 10000 - assigned) / 100;

  function changeAction(next: Action | null) {
    setAction(next);
    setFormError(null);
    setNotice('');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !action) return;

    const fields = new FormData(event.currentTarget);
    setFormError(null);
    setBusy(true);
    try {
      if (action.type === 'create') {
        const nombre = String(fields.get('nombre') ?? '').trim();
        const peso = Number(fields.get('peso'));
        if (!nombre) {
          setFormError('Escribe el nombre de la evaluación');
          return;
        }
        if (!Number.isFinite(peso) || peso < 0.01 || peso > 100) {
          setFormError('El peso debe estar entre 0.01 y 100');
          return;
        }
        if (peso > remaining) {
          setFormError(`El peso supera el ${formatNumber(remaining)}% disponible`);
          return;
        }
        const created = await api.createEvaluacion(curso.id, { nombre, pesoPorcentaje: peso });
        setData((items) => [...items, created]);
        setNotice('Evaluación creada');
      } else if (action.type === 'grade') {
        const nota = String(fields.get('nota') ?? '').trim();
        const value = Number(nota);
        if (!nota || !Number.isFinite(value) || value < perfil.escalaMin || value > perfil.escalaMax) {
          setFormError(`La nota debe estar entre ${perfil.escalaMin} y ${perfil.escalaMax}`);
          return;
        }
        const updated = await api.updateNota(action.id, { nota: Number(formatNumber(value)) });
        setData((items) => items.map((item) => item.id === updated.id ? updated : item));
        setNotice('Nota guardada');
      } else {
        await api.deleteEvaluacion(action.id);
        setData((items) => items.filter((item) => item.id !== action.id));
        setNotice('Evaluación eliminada');
      }
      setAction(null);
      onDataChange();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.mensaje : 'No se pudo guardar el cambio. Vuelve a intentarlo.');
    } finally {
      setBusy(false);
    }
  }

  const editing = action?.type === 'grade';
  const deleting = action?.type === 'delete';
  const formActions = (
    <>
      {formError && <p className="error" role="alert">{formError}</p>}
      <div className="form-actions">
        <button type="button" className="btn" autoFocus={deleting} onClick={() => changeAction(null)} disabled={busy}>Cancelar</button>
        <button type="submit" className={`btn ${deleting ? 'danger' : 'primary'}`} disabled={busy}>
          {deleting ? (busy ? 'Eliminando…' : 'Eliminar') : (busy ? 'Guardando…' : 'Guardar')}
        </button>
      </div>
    </>
  );

  function handleFormKeys(event: React.KeyboardEvent<HTMLFormElement>) {
    handleFormKeyDown(event, { onCancel: () => changeAction(null), busy });
  }

  const content = (
    <div className="evaluation-content">
      <p className="evaluation-course">{curso.nombre}</p>
      {loading || error ? (
        <ListFeedback name="evaluaciones" error={error} retry={refresh} />
      ) : (
        <>
          <WeightOverview assigned={assigned / 100} graded={graded / 100} remaining={remaining} />
          <MetaCurso key={perfil.sistemaCalificacion} curso={curso} perfil={perfil} />
          {action?.type === 'create' ? (
            <form ref={actionFormRef} className="entry-form evaluation-form" onSubmit={handleSubmit} onKeyDown={handleFormKeys}>
              <h3>Nueva evaluación</h3>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="eval-nombre">Nombre</label>
                  <input autoFocus id="eval-nombre" name="nombre" placeholder="Examen parcial" disabled={busy} required />
                </div>
                <div className="field">
                  <label htmlFor="eval-peso">Peso (%)</label>
                  <input id="eval-peso" name="peso" type="number" inputMode="decimal" step="0.01"
                    min="0.01" max="100" placeholder="25" disabled={busy} required />
                </div>
              </div>
              {formActions}
            </form>
          ) : (
            <div className="evaluation-tools">
              {remaining > 0 ? (
                <button type="button" className="btn add-evaluation" disabled={busy || !!action}
                  onClick={() => changeAction({ type: 'create' })}>
                  <Plus aria-hidden="true" /> Nueva evaluación
                </button>
              ) : (
                <span>Ya asignaste el 100% del peso</span>
              )}
              <span role="status">{notice ? <span key={notice} className="evaluation-notice">{notice}</span> : null}</span>
            </div>
          )}

          {evaluaciones.length === 0 ? (
            !action && <p className="empty-evaluations">Aún no hay evaluaciones. Agrega la primera con su peso y registra la nota cuando la tengas.</p>
          ) : (
            <table className="evaluations" aria-label={`Evaluaciones de ${curso.nombre}`}>
              <thead>
                <tr>
                  <th scope="col">Evaluación</th>
                  <th scope="col">Peso</th>
                  <th scope="col">Nota</th>
                  <th scope="col"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {evaluaciones.map((item) => {
                  if ((editing || deleting) && action.id === item.id) {
                    const draftNumber = Number(gradeValue);
                    const draftValid = gradeValue.trim() !== '' && Number.isFinite(draftNumber)
                      && draftNumber >= perfil.escalaMin && draftNumber <= perfil.escalaMax;
                    const draftState: GradeControlState = draftValid
                      ? (draftNumber >= perfil.notaObjetivoEfectiva ? 'pass' : 'fail')
                      : 'neutral';
                    return (
                      <tr key={item.id}>
                        <td colSpan={4}>
                          <form ref={actionFormRef} className="entry-form row-form" onSubmit={handleSubmit} onKeyDown={handleFormKeys}>
                            {editing ? (
                              <div className="field">
                                <label htmlFor="nota">Nota de {item.nombre} ({perfil.escalaMin} a {perfil.escalaMax}) · mín. {perfil.notaMinimaAprobatoria}</label>
                                <GradeControl
                                  id="nota"
                                  name="nota"
                                  value={gradeValue}
                                  onChange={setGradeValue}
                                  min={perfil.escalaMin}
                                  max={perfil.escalaMax}
                                  mark={perfil.notaMinimaAprobatoria}
                                  markLabel={`Nota mínima aprobatoria: ${perfil.notaMinimaAprobatoria}`}
                                  state={draftState}
                                  ariaLabel={`Nota de ${item.nombre} con control deslizante`}
                                  disabled={busy}
                                  required
                                  autoFocus
                                />
                              </div>
                            ) : (
                              <p>¿Eliminar <strong>{item.nombre}</strong> y su nota?</p>
                            )}
                            {formActions}
                          </form>
                        </td>
                      </tr>
                    );
                  }

                  const grade = item.nota == null ? 'Sin nota' : formatNumber(item.nota);
                  const result = item.nota == null ? '' : academicNumber(item.nota) >= perfil.notaObjetivoEfectiva ? 'passed' : 'failed';
                  return (
                    <tr key={item.id}>
                      <th scope="row">{item.nombre}</th>
                      <td>{formatNumber(item.pesoPorcentaje)}%</td>
                      <td>
                        <button className={`grade ${result}`} type="button" disabled={busy || !!action}
                          aria-label={`Editar nota de ${item.nombre}, ${grade}`} title="Editar nota"
                          onClick={() => {
                            setGradeValue(item.nota == null ? String(perfil.notaMinimaAprobatoria) : String(item.nota));
                            changeAction({ type: 'grade', id: item.id });
                          }}>
                          {grade}<Pencil aria-hidden="true" />
                        </button>
                      </td>
                      <td>
                        <button className="icon-btn remove" type="button" disabled={busy || !!action}
                          aria-label={`Eliminar ${item.nombre}`} title="Eliminar evaluación"
                          onClick={() => changeAction({ type: 'delete', id: item.id })}>
                          <Trash2 aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );

  if (onClose) {
    return <Dialog title="Evaluaciones" onClose={onClose} busy={busy}>{content}</Dialog>;
  }
  return (
    <section className="evaluation-panel" aria-label="Evaluaciones">
      <h2>Evaluaciones</h2>
      {content}
    </section>
  );
}

function WeightOverview({ assigned, graded, remaining }: { assigned: number; graded: number; remaining: number }) {
  const pending = assigned - graded;
  return (
    <div className="weights">
      <div className="weight-total">Peso asignado <strong><AnimatedNumber value={assigned} suffix="%" /></strong></div>
      <div className="weight-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, graded / 100))})` }} />
        <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, assigned / 100))})` }} />
      </div>
      <dl>
        <div><dt>Con nota</dt><dd><AnimatedNumber value={graded} suffix="%" /></dd></div>
        <div><dt>Sin nota</dt><dd><AnimatedNumber value={pending} suffix="%" /></dd></div>
        <div><dt>Disponible</dt><dd><AnimatedNumber value={remaining} suffix="%" /></dd></div>
      </dl>
    </div>
  );
}
