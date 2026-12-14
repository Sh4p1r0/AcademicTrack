import type { CursoResponse, Perfil } from './types/academic';

export function simular(
  curso: Pick<CursoResponse, 'promedioExacto' | 'pesoPendiente'>,
  perfil: Pick<Perfil, 'decimalesFinal' | 'notaObjetivoEfectiva'>,
  nota: number,
) {
  // Nota y peso admiten centésimas. El aporte dividido por 100 tiene hasta seis decimales.
  const aporte = Math.round(nota * 100) * Math.round(curso.pesoPendiente * 100);
  const total = Math.round(curso.promedioExacto * 1_000_000) + aporte;
  const factor = 10 ** perfil.decimalesFinal;
  return {
    exacto: total / 1_000_000,
    final: Math.round(total / (1_000_000 / factor)) / factor,
    aprueba: total >= Math.round(perfil.notaObjetivoEfectiva * 1_000_000),
  };
}
