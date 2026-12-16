import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  title: string;
  onClose: () => void;
  busy?: boolean;
  children: ReactNode;
}

export function Dialog({ title, onClose, busy, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    const frame = requestAnimationFrame(() => {
      (dialog.querySelector('form') ?? dialog).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => {
      cancelAnimationFrame(frame);
      dialog.close();
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}>
      <header className="dialog-header">
        <h2 id={titleId}>{title}</h2>
        <button className="icon-btn" type="button" aria-label="Cerrar" disabled={busy} onClick={onClose}>
          <X aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
