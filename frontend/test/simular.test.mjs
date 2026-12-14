import assert from 'node:assert/strict';
import test from 'node:test';
import { simular } from '../src/simular.ts';

test('Perú exige 13.40 en el 30% restante sin redondeos intermedios', () => {
  const curso = { promedioExacto: 7.48, pesoPendiente: 30 };
  const perfil = { decimalesFinal: 0, notaObjetivoEfectiva: 11.5 };
  assert.deepEqual(simular(curso, perfil, 13.4), { exacto: 11.5, final: 12, aprueba: true });
  assert.deepEqual(simular(curso, perfil, 13.39), { exacto: 11.497, final: 11, aprueba: false });
});

test('Chile conserva las seis cifras de un aporte con peso fraccionario', () => {
  const curso = { promedioExacto: 2.75012, pesoPendiente: 33.33 };
  const perfil = { decimalesFinal: 1, notaObjetivoEfectiva: 3.95 };
  assert.deepEqual(simular(curso, perfil, 3.6), { exacto: 3.95, final: 4, aprueba: true });
  assert.deepEqual(simular(curso, perfil, 3.59), { exacto: 3.946667, final: 3.9, aprueba: false });
});

test('GPA separa el objetivo efectivo de 2.00 del redondeo a dos decimales', () => {
  const curso = { promedioExacto: 1, pesoPendiente: 50 };
  const perfil = { decimalesFinal: 2, notaObjetivoEfectiva: 2 };
  assert.deepEqual(simular(curso, perfil, 1.99), { exacto: 1.995, final: 2, aprueba: false });
  assert.deepEqual(simular(curso, perfil, 2), { exacto: 2, final: 2, aprueba: true });
});
