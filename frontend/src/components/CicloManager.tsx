import { useRef, useState } from 'react';
import { CalendarDays, ChevronDown, Plus } from 'lucide-react';
import { handleFormKeyDown } from '../formKeys';
import { api, ApiError } from '../services/api';
import type { CicloResponse } from '../types/academic';
import { useRevealOnOpen } from '../useRevealOnOpen';
import { AnimatedNumber } from './AnimatedNumber';
import { Dialog } from './Dialog';

interface CicloManagerProps {
  ciclos: CicloResponse[];
  selected?: CicloResponse;
  onSelect: (id: number) => void;
  onNew: () => void;
  disabled: boolean;
}

export function CicloManager({ ciclos, selected, onSelect, onNew, disabled }: CicloManagerProps) {
  const [expanded, setExpanded] = useState(false);
  const switchRef = useRef<HTMLButtonElement>(null);
  const cyclesListRef = useRef<HTMLUListElement>(null);
  useRevealOnOpen(cyclesListRef, expanded);

  function handleSidebarKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault();
      setExpanded(false);
      switchRef.current?.focus();
    }
  }

  return (
    <aside className="sidebar" aria-label="Gestor de ciclos" onKeyDown={handleSidebarKeyDown}>
      <div className="cycles-heading">
        <h2>Mis ciclos</h2>
        {selected && (
          <>
            <button ref={switchRef} type="button" className="cycle-switch" aria-expanded={expanded}
              aria-controls="cycles" onClick={() => setExpanded(!expanded)}>
              <CalendarDays aria-hidden="true" />
              Mis ciclos
              <ChevronDown aria-hidden="true" />
            </button>
            <button className="icon-btn new-cycle" type="button" onClick={() => { setExpanded(false); onNew(); }}
              disabled={disabled} aria-label="Nuevo ciclo" title="Nuevo ciclo">
              <Plus aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {selected ? (
        <ul ref={cyclesListRef} className="cycles" id="cycles" data-expanded={expanded}>
          {ciclos.map((ciclo) => (
            <li key={ciclo.id}>
              <button type="button" aria-current={selected.id === ciclo.id ? 'true' : undefined}
                onClick={() => { onSelect(ciclo.id); setExpanded(false); }}>
                <CalendarDays aria-hidden="true" />
                <span className="cycle-info">
                  <strong>{ciclo.nombre}</strong>
                  <span>{ciclo.promedioPonderado == null ? "Sin notas" : <>Promedio <AnimatedNumber value={ciclo.promedioPonderado} /></>}</span>
                </span>
                {ciclo.activo && <span className="active-cycle">Activo</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        !disabled && <p className="no-cycles">Aquí aparecerán tus ciclos y sus promedios.</p>
      )}
    </aside>
  );
}

interface NuevoCicloProps {
  onClose?: () => void;
  onCreated: (ciclo: CicloResponse) => void;
}

export function NuevoCiclo({ onClose, onCreated }: NuevoCicloProps) {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!nombre.trim()) {
      setError('Escribe el nombre del ciclo');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const created = await api.createCiclo({ nombre: nombre.trim() });
      onCreated(created);
    } catch (err) {
      setError(err instanceof ApiError ? err.mensaje : 'No se pudo crear el ciclo');
      setSubmitting(false);
    }
  };

  const form = (
    <form className="entry-form" onSubmit={handleSubmit}
      onKeyDown={(event) => handleFormKeyDown(event, { onCancel: onClose, busy: submitting })}>
      <div className="field">
        <label htmlFor="ciclo-nombre">Nombre del ciclo</label>
        <input id="ciclo-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)}
          placeholder="Por ejemplo, 2026-II" disabled={submitting} required />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        {onClose && <button type="button" className="btn" onClick={onClose} disabled={submitting}>Cancelar</button>}
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Creando…' : 'Crear ciclo'}
        </button>
      </div>
    </form>
  );

  return onClose
    ? <Dialog title="Nuevo ciclo" onClose={onClose} busy={submitting}>{form}</Dialog>
    : form;
}
