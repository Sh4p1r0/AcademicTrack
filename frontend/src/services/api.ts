import type {
  AuthResponse,
  CicloRequest,
  CicloResponse,
  CursoRequest,
  CursoResponse,
  EvaluacionRequest,
  EvaluacionResponse,
  LoginRequest,
  NotaUpdateRequest,
  RegisterRequest,
  Session,
  Perfil,
  SistemaCalificacion,
  ApiErrorResponse,
} from '../types/academic';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '') + '/api/v1';

const TOKEN_KEY = 'academictrack.token';
const USER_KEY = 'academictrack.usuario';

export const SESSION_EXPIRED_EVENT = 'academictrack:session-expired';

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

/**
 * Devuelve la sesión guardada en localStorage, si existe y es válida.
 */
export function getSession(): Session | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUsuario = localStorage.getItem(USER_KEY);
    if (!token || !rawUsuario) {
      return null;
    }

    const usuario = JSON.parse(rawUsuario) as { nombre?: string; email?: string };
    if (!usuario || !usuario.email) {
      return null;
    }

    return {
      token,
      nombre: usuario.nombre || usuario.email,
      email: usuario.email,
    };
  } catch {
    return null;
  }
}

/**
 * Guarda el token y los datos del usuario autenticado.
 */
export function saveSession(auth: AuthResponse): Session {
  const session: Session = {
    token: auth.token,
    nombre: auth.nombre,
    email: auth.email,
  };
  localStorage.setItem(TOKEN_KEY, session.token);
  localStorage.setItem(USER_KEY, JSON.stringify({ nombre: session.nombre, email: session.email }));
  return session;
}

/**
 * Elimina la sesión local. Si `notify` es true, avisa a la aplicación para que
 * vuelva a la pantalla de autenticación (usado ante un 401).
 */
export function clearSession(notify = false): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  if (notify) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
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

interface RequestOptions {
  method?: string;
  body?: unknown;
  authenticated?: boolean;
}

/**
 * Ejecuta una petición a la API adjuntando el token JWT cuando corresponde y
 * cerrando la sesión automáticamente si el backend responde 401.
 */
async function request<T>(
  path: string,
  { method = 'GET', body, authenticated = true }: RequestOptions = {}
): Promise<T> {
  const headers = new Headers();
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (authenticated) {
    const session = getSession();
    if (session) {
      headers.set('Authorization', `Bearer ${session.token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 401 && authenticated) {
    clearSession(true);
  }

  return handleResponse<T>(response);
}

export const api = {
  // Autenticación
  async registrar(data: RegisterRequest): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: data,
      authenticated: false,
    });
  },

  async iniciarSesion(data: LoginRequest): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: data,
      authenticated: false,
    });
  },

  getPerfil() {
    return request<Perfil>('/auth/me');
  },

  cambiarSistema(sistemaCalificacion: SistemaCalificacion) {
    return request<Perfil>('/auth/sistema', { method: 'PATCH', body: { sistemaCalificacion } });
  },

  // Ciclos
  async getCiclos(): Promise<CicloResponse[]> {
    return request<CicloResponse[]>('/ciclos');
  },

  async getCiclo(id: number): Promise<CicloResponse> {
    return request<CicloResponse>(`/ciclos/${id}`);
  },

  async createCiclo(data: CicloRequest): Promise<CicloResponse> {
    return request<CicloResponse>('/ciclos', { method: 'POST', body: data });
  },

  // Cursos
  async getCursos(cicloId: number): Promise<CursoResponse[]> {
    return request<CursoResponse[]>(`/ciclos/${cicloId}/cursos`);
  },

  async getCurso(cicloId: number, cursoId: number): Promise<CursoResponse> {
    return request<CursoResponse>(`/ciclos/${cicloId}/cursos/${cursoId}`);
  },

  async createCurso(cicloId: number, data: CursoRequest): Promise<CursoResponse> {
    return request<CursoResponse>(`/ciclos/${cicloId}/cursos`, { method: 'POST', body: data });
  },

  // Evaluaciones
  async getEvaluaciones(cursoId: number): Promise<EvaluacionResponse[]> {
    return request<EvaluacionResponse[]>(`/cursos/${cursoId}/evaluaciones`);
  },

  async createEvaluacion(cursoId: number, data: EvaluacionRequest): Promise<EvaluacionResponse> {
    return request<EvaluacionResponse>(`/cursos/${cursoId}/evaluaciones`, { method: 'POST', body: data });
  },

  async updateNota(evaluacionId: number, data: NotaUpdateRequest): Promise<EvaluacionResponse> {
    return request<EvaluacionResponse>(`/evaluaciones/${evaluacionId}/nota`, { method: 'PUT', body: data });
  },

  async deleteEvaluacion(evaluacionId: number): Promise<void> {
    return request<void>(`/evaluaciones/${evaluacionId}`, { method: 'DELETE' });
  },
};

export type { ApiErrorResponse };
