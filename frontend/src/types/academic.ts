export interface CicloRequest {
  nombre: string;
}

export interface CicloResponse {
  id: number;
  nombre: string;
  activo: boolean;
  promedioPonderado: number | null;
}

export interface CursoRequest {
  codigo: string;
  nombre: string;
  creditos: number;
}

export interface CursoResponse {
  id: number;
  codigo: string;
  nombre: string;
  creditos: number;
  promedioActual: number | null;
  porcentajeEvaluado: number | null;
  estado: EstadoCurso;
  promedioExacto: number;
  notaFinalRedondeada: number;
  pesoEvaluado: number;
  pesoPendiente: number;
  notaMinimaNecesaria: number | null;
  estadoMeta: 'YA_APROBADO' | 'ALCANZABLE' | 'INALCANZABLE' | 'APROBADO_FINAL' | 'DESAPROBADO_FINAL';
}

export interface EvaluacionRequest {
  nombre: string;
  pesoPorcentaje: number;
}

export interface EvaluacionResponse {
  id: number;
  nombre: string;
  pesoPorcentaje: number | null;
  nota: number | null;
}

export interface NotaUpdateRequest {
  nota: number;
}

export interface RegisterRequest {
  nombre: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export type SistemaCalificacion = 'PERU_20' | 'CHILE_7' | 'COLOMBIA_5' | 'MEXICO_10' | 'USA_GPA_4';

export interface Perfil {
  nombre: string;
  email: string;
  sistemaCalificacion: SistemaCalificacion;
  escalaMin: number;
  escalaMax: number;
  notaMinimaAprobatoria: number;
  notaObjetivoEfectiva: number;
  decimalesFinal: number;
}

export type AuthResponse = Perfil & { token: string };

export interface Session {
  token: string;
  nombre: string;
  email: string;
}

export type EstadoCurso = 'APROBADO' | 'EN_RIESGO' | 'DESAPROBADO';

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  mensaje: string;
  detalles: string;
  detallesMap?: Record<string, string>;
}
