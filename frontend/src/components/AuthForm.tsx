import { useState } from 'react';
import { api, ApiError, saveSession } from '../services/api';
import type { AuthResponse } from '../types/academic';

type AuthMode = 'login' | 'registro';

interface AuthFormProps {
  onAuthenticated: (auth: AuthResponse) => void;
}

export function AuthForm({ onAuthenticated }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cambiarModo = (nuevoModo: AuthMode) => {
    if (submitting || nuevoModo === mode) return;
    setMode(nuevoModo);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailLimpio = email.trim().toLowerCase();

    if (!emailLimpio || !password) {
      setError('Completa el correo y la contraseña');
      return;
    }

    if (mode === 'registro') {
      if (!nombre.trim()) {
        setError('El nombre es obligatorio');
        return;
      }
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden');
        return;
      }
    }

    setSubmitting(true);
    try {
      const auth = mode === 'login'
        ? await api.iniciarSesion({ email: emailLimpio, password })
        : await api.registrar({ nombre: nombre.trim(), email: emailLimpio, password });

      saveSession(auth);
      onAuthenticated(auth);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.mensaje);
      } else {
        setError('No se pudo conectar con el servidor');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-screen">
      <section className="auth-card" aria-label="Autenticación de AcademicTrack">
        <header className="auth-header">
          <h1>AcademicTrack</h1>
          <p>Seguimiento académico de ciclos y cursos</p>
        </header>

        <div className="auth-tabs" role="tablist" aria-label="Modo de acceso">
          <button
            type="button"
            role="tab"
            id="tab-login"
            aria-selected={mode === 'login'}
            aria-controls="auth-panel"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => cambiarModo('login')}
            disabled={submitting}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            role="tab"
            id="tab-registro"
            aria-selected={mode === 'registro'}
            aria-controls="auth-panel"
            className={`auth-tab ${mode === 'registro' ? 'active' : ''}`}
            onClick={() => cambiarModo('registro')}
            disabled={submitting}
          >
            Registrarse
          </button>
        </div>

        <form
          id="auth-panel"
          className="auth-form"
          role="tabpanel"
          aria-labelledby={mode === 'login' ? 'tab-login' : 'tab-registro'}
          onSubmit={handleSubmit}
        >
          {mode === 'registro' && (
            <div className="form-group">
              <label htmlFor="auth-nombre">Nombre completo</label>
              <input
                id="auth-nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Ana Torres"
                autoComplete="name"
                disabled={submitting}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Correo electrónico</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              autoComplete="email"
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Contraseña</label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              disabled={submitting}
              required
            />
          </div>

          {mode === 'registro' && (
            <div className="form-group">
              <label htmlFor="auth-password-confirm">Confirmar contraseña</label>
              <input
                id="auth-password-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
                disabled={submitting}
                required
              />
            </div>
          )}

          {error && <div className="alert alert-error auth-alert" role="alert">{error}</div>}

          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting
              ? 'Procesando...'
              : mode === 'login'
                ? 'Entrar'
                : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-hint">
          {mode === 'login'
            ? '¿Aún no tienes cuenta? Regístrate para empezar a organizar tus ciclos.'
            : 'Tus ciclos, cursos y evaluaciones quedan separados de los demás estudiantes.'}
        </p>
      </section>
    </div>
  );
}
