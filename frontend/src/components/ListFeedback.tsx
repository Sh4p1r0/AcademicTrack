import { RefreshCw } from 'lucide-react';

interface ListFeedbackProps {
  error: string | null;
  retry: () => void;
  name: string;
}

export function ListFeedback({ error, retry, name }: ListFeedbackProps) {
  if (!error) return <p className="loading" role="status">Cargando {name}…</p>;
  return (
    <div className="load-error">
      <p className="error" role="alert">{error}</p>
      <button className="btn" type="button" onClick={retry}>
        <RefreshCw aria-hidden="true" /> Reintentar
      </button>
    </div>
  );
}
