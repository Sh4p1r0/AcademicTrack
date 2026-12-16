import { useState } from 'react';
import type { CursoResponse, Perfil } from '../types/academic';
import { simular } from '../simular';
import { GradeControl, type GradeControlState } from './GradeControl';

interface MetaProps {
  curso: CursoResponse;
  perfil: Perfil;
}

function MensajeMeta({ curso, perfil }: MetaProps) {
  const { estadoMeta, notaMinimaNecesaria, pesoPendiente, notaFinalRedondeada } = curso;
  const objetivo = perfil.notaObjetivoEfectiva;
  const minima = perfil.notaMinimaAprobatoria.toFixed(perfil.decimalesFinal);
  switch (estadoMeta) {
    case 'YA_APROBADO':
      return <>Ya tienes la aprobación asegurada, incluso con la nota mínima en el {pesoPendiente}% restante.</>;
    case 'INALCANZABLE':
      return <>Necesitarías <strong>{notaMinimaNecesaria}</strong> en el {pesoPendiente}% restante. Supera el máximo de {perfil.escalaMax}.</>;
    case 'APROBADO_FINAL':
    case 'DESAPROBADO_FINAL':
      return <>{estadoMeta === 'APROBADO_FINAL' ? 'Aprobado' : 'Desaprobado'} con <strong>{notaFinalRedondeada.toFixed(perfil.decimalesFinal)}</strong>. Promedio exacto de {curso.promedioExacto}.</>;
    case 'ALCANZABLE':
      return <>Necesitas <strong>{notaMinimaNecesaria}</strong> en el <strong>{pesoPendiente}%</strong> restante para llegar a <strong>{objetivo === perfil.notaMinimaAprobatoria ? minima : `${objetivo} (${minima})`}</strong>.</>;
  }
}

export function MetaCurso({ curso, perfil }: MetaProps) {
  const { escalaMin, escalaMax, decimalesFinal } = perfil;
  const [hypothesis, setHypothesis] = useState<string | null>(null);
  const nota = hypothesis ?? String(Math.min(escalaMax, curso.notaMinimaNecesaria ?? escalaMin));
  const valor = Number(nota);
  const valida = nota !== '' && valor >= escalaMin && valor <= escalaMax && Number(valor.toFixed(2)) === valor;
  const resultado = valida ? simular(curso, perfil, valor) : null;
  const estado: GradeControlState = resultado ? (resultado.aprueba ? 'pass' : 'fail') : 'neutral';

  return (
    <section className="goal" aria-labelledby="goal-title">
      <h3 id="goal-title">¿Qué nota necesito para aprobar?</h3>
      <p><MensajeMeta curso={curso} perfil={perfil} /></p>
      {curso.pesoPendiente > 0 && (
        <div className="simulation">
          <div className="simulation-heading">
            <label htmlFor="simular">¿Qué pasa si saco…?</label>
            <span className="simulation-scale" aria-hidden="true">{escalaMin} – {escalaMax} · mín. {perfil.notaMinimaAprobatoria}</span>
          </div>
          <GradeControl
            id="simular"
            value={nota}
            onChange={setHypothesis}
            min={escalaMin}
            max={escalaMax}
            mark={perfil.notaMinimaAprobatoria}
            markLabel={`Nota mínima aprobatoria: ${perfil.notaMinimaAprobatoria}`}
            state={estado}
            ariaLabel="Nota hipotética con control deslizante"
            invalid={!valida}
          />
          <output htmlFor="simular" aria-live="polite">
            {resultado ? (
              <>
                <span>Promedio proyectado <strong>{resultado.exacto}</strong></span>
                <span>Nota final <strong>{resultado.final.toFixed(decimalesFinal)}</strong></span>
                <strong key={resultado.aprueba ? 'pass' : 'fail'} className={resultado.aprueba ? 'pass' : 'fail'}>
                  {resultado.aprueba ? 'Apruebas' : 'No apruebas'}
                </strong>
              </>
            ) : <span>Ingresa una nota de {escalaMin} a {escalaMax} con hasta dos decimales.</span>}
          </output>
        </div>
      )}
    </section>
  );
}
