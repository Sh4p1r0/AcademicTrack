import type {
  CicloRequest,
  CicloResponse,
  CursoRequest,
  CursoResponse,
  EvaluacionRequest,
  EvaluacionResponse,
  NotaUpdateRequest,
  ApiErrorResponse,
} from '../types/academic';

const API_BASE_URL = 'http://localhost:8080/api/v1';

export class ApiError extends Error {
  status: number;
  error: string;
  mensaje: string;
  detalles?: string;
  detallesMap?: Record<string, string>;

  constructor(
    status: number,
    error: string,
    mensaje: string,
    detalles?: string,
    detallesMap?: Record<string, string>
  ) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.error = error;
    this.mensaje = mensaje;
    this.detalles = detalles;
    this.detallesMap = detallesMap;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiErrorResponse;
    try {
      errorData = await response.json();
    } catch {
      throw new ApiError(
        response.status,
        'Error',
        `Error HTTP ${response.status}: ${response.statusText}`
      );
    }
    throw new ApiError(
      errorData.status,
      errorData.error,
      errorData.mensaje,
      errorData.detalles,
      errorData.detallesMap
    );
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export const api = {
  // Ciclos
  async getCiclos(): Promise<CicloResponse[]> {
    const response = await fetch(`${API_BASE_URL}/ciclos`);
    return handleResponse<CicloResponse[]>(response);
  },

  async getCiclo(id: number): Promise<CicloResponse> {
    const response = await fetch(`${API_BASE_URL}/ciclos/${id}`);
    return handleResponse<CicloResponse>(response);
  },

  async createCiclo(data: CicloRequest): Promise<CicloResponse> {
    const response = await fetch(`${API_BASE_URL}/ciclos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<CicloResponse>(response);
  },

  // Cursos
  async getCursos(cicloId: number): Promise<CursoResponse[]> {
    const response = await fetch(`${API_BASE_URL}/ciclos/${cicloId}/cursos`);
    return handleResponse<CursoResponse[]>(response);
  },

  async getCurso(cicloId: number, cursoId: number): Promise<CursoResponse> {
    const response = await fetch(`${API_BASE_URL}/ciclos/${cicloId}/cursos/${cursoId}`);
    return handleResponse<CursoResponse>(response);
  },

  async createCurso(cicloId: number, data: CursoRequest): Promise<CursoResponse> {
    const response = await fetch(`${API_BASE_URL}/ciclos/${cicloId}/cursos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<CursoResponse>(response);
  },

  // Evaluaciones
  async getEvaluaciones(cursoId: number): Promise<EvaluacionResponse[]> {
    const response = await fetch(`${API_BASE_URL}/cursos/${cursoId}/evaluaciones`);
    return handleResponse<EvaluacionResponse[]>(response);
  },

  async createEvaluacion(cursoId: number, data: EvaluacionRequest): Promise<EvaluacionResponse> {
    const response = await fetch(`${API_BASE_URL}/cursos/${cursoId}/evaluaciones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<EvaluacionResponse>(response);
  },

  async updateNota(evaluacionId: number, data: NotaUpdateRequest): Promise<EvaluacionResponse> {
    const response = await fetch(`${API_BASE_URL}/evaluaciones/${evaluacionId}/nota`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<EvaluacionResponse>(response);
  },

  async deleteEvaluacion(evaluacionId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/evaluaciones/${evaluacionId}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },
};

export type { ApiErrorResponse };