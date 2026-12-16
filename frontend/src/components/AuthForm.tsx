import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import campus from '../assets/campus.webp';
import { Brand } from './Brand';
import { handleFormKeyDown } from '../formKeys';
import { api, ApiError, saveSession } from '../services/api';
import type { AuthResponse } from '../types/academic';
import './AuthForm.css';

type AuthMode = 'login' | 'registro';

interface AuthFormProps {
  expired: boolean;
  onAuthenticated: (auth: AuthResponse) => void;
}

export function AuthForm({ onAuthenticated, expired }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(
    expired ? 'Tu sesión venció. Vuelve a iniciar sesión para continuar.' : null
  );
  const [submitting, setSubmitting] = useState(false);
  const registering = mode === 'registro';

  const cambiarModo = (nuevoModo: AuthMode) => {
    if (submitting || nuevoModo === mode) return;
    setMode(nuevoModo);
    setPassword('');
    setConfirmPassword('');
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
    <main className="auth-screen">
      <div className="auth-story">
        <Brand />
        <div className="story-copy">
          <p className="story-title">Tu progreso,<br /><span>ciclo a ciclo</span></p>
          <p>Organiza tus cursos, registra tus notas y consulta tu promedio ponderado en un solo lugar.</p>
        </div>
        <img className="campus" src={campus} width="1774" height="887"
          alt="Grabado de una biblioteca universitaria al pie de los Andes" />
      </div>

      <section className="auth-access" aria-labelledby="access-title">
        <div className="access-content">
          <header aria-live="polite">
            <div key={mode} className="auth-mode-copy">
              <h1 id="access-title">{registering ? 'Registrarse' : 'Iniciar sesión'}</h1>
              <p>{registering ? 'Crea una cuenta para organizar tus ciclos' : 'Accede a tus cursos y evaluaciones'}</p>
            </div>
          </header>

          <form className="auth-form" onSubmit={handleSubmit}
            onKeyDown={(event) => handleFormKeyDown(event, { busy: submitting })}>
            {registering && (
              <div className="field auth-field-enter">
                <label htmlFor="auth-nombre">Nombre completo</label>
                <div className="input-icon">
                  <UserRound aria-hidden="true" />
                  <input id="auth-nombre" name="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ana Torres" autoComplete="name" disabled={submitting} required />
                </div>
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-email">Correo electrónico</label>
              <div className="input-icon">
                <Mail aria-hidden="true" />
                <input id="auth-email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="nombre@correo.com" autoComplete="email" disabled={submitting} required />
              </div>
            </div>
            <PasswordField key={mode} label="Contraseña" id="auth-password"
              value={password} onChange={setPassword} disabled={submitting}
              placeholder={registering ? 'Mínimo 6 caracteres' : 'Ingresa tu contraseña'} newPassword={registering} />
            {registering && (
              <PasswordField className="auth-field-enter" label="Confirmar contraseña" id="auth-password-confirm"
                value={confirmPassword} onChange={setConfirmPassword} disabled={submitting}
                placeholder="Repite tu contraseña" newPassword />
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? 'Procesando…' : registering ? 'Crear cuenta' : 'Entrar'}
              <ArrowRight aria-hidden="true" />
            </button>
          </form>

          <p className="access-switch">
            {registering ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button type="button" disabled={submitting} onClick={() => cambiarModo(registering ? 'login' : 'registro')}>
              {registering ? 'Inicia sesión' : 'Regístrate'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  newPassword: boolean;
  disabled: boolean;
  className?: string;
}

function PasswordField({ id, label, placeholder, value, onChange, newPassword, disabled, className }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const action = visible ? 'Ocultar' : 'Mostrar';
  return (
    <div className={className ? `field ${className}` : 'field'}>
      <label htmlFor={id}>{label}</label>
      <div className="input-icon">
        <LockKeyhole aria-hidden="true" />
        <input id={id} name={id} type={visible ? 'text' : 'password'} value={value}
          onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          autoComplete={newPassword ? 'new-password' : 'current-password'} disabled={disabled} required />
        <button type="button" className="icon-btn" disabled={disabled}
          aria-label={`${action} ${id === 'auth-password' ? 'contraseña' : 'confirmación de contraseña'}`}
          onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
