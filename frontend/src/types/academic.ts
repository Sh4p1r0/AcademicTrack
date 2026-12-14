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
  estado: string;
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

export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
}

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