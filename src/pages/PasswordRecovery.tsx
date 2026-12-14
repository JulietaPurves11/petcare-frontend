import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, Lock, Mail } from 'lucide-react';
import axios from 'axios';
import { api } from '../api/axios';

const genericRequestMessage =
  'Si el correo corresponde a una cuenta activa, recibirás un enlace para restablecer la contraseña.';

const getApiError = (error: unknown, fallback: string) => {
  const message = axios.isAxiosError<{ error?: unknown; message?: unknown }>(error)
    ? error.response?.data?.error ?? error.response?.data?.message
    : undefined;
  return typeof message === 'string' ? message : fallback;
};

const readResetToken = () => {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token') || '';
  if (token) {
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}`
    );
  }
  return token;
};

export const PasswordRecovery: React.FC = () => {
  const [token, setToken] = useState(readResetToken);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requested, setRequested] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/password/forgot', { email: email.trim() });
      setRequested(true);
    } catch (requestError) {
      setError(getApiError(requestError, 'No se pudo procesar la solicitud. Intenta nuevamente.'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
      setError('La contraseña debe tener al menos 8 caracteres y no superar 72 bytes.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/password/reset', { token, password });
      setCompleted(true);
      setToken('');
      setPassword('');
      setConfirmPassword('');
    } catch (requestError) {
      setError(getApiError(requestError, 'No se pudo restablecer la contraseña.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF9] p-4">
      <main className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B5E4B] text-sm font-bold text-white">
            P
          </div>
          <span className="text-xl font-bold text-[#1B5E4B]">PetCare</span>
        </div>

        {completed ? (
          <div>
            <h1 className="text-xl font-bold text-gray-900">Contraseña actualizada</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Ya puedes iniciar sesión con tu nueva contraseña.
            </p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-xl bg-[#1B5E4B] py-3 text-center text-sm font-semibold text-white hover:bg-[#154A3B]"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        ) : token ? (
          <div>
            <h1 className="text-xl font-bold text-gray-900">Crea una nueva contraseña</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Elige una contraseña de al menos 8 caracteres.
            </p>

            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={handleReset} className="mt-5 space-y-4">
              <label className="block text-xs font-semibold text-gray-700">
                Nueva contraseña
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm focus:border-[#1B5E4B] focus:outline-none"
                  />
                </div>
              </label>
              <label className="block text-xs font-semibold text-gray-700">
                Confirmar contraseña
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm focus:border-[#1B5E4B] focus:outline-none"
                  />
                </div>
              </label>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#1B5E4B] py-3.5 text-sm font-semibold text-white hover:bg-[#154A3B] disabled:opacity-50"
              >
                {loading ? 'Actualizando...' : 'Guardar nueva contraseña'}
              </button>
            </form>
          </div>
        ) : requested ? (
          <div>
            <h1 className="text-xl font-bold text-gray-900">Revisa tu correo</h1>
            <p role="status" className="mt-2 text-sm leading-relaxed text-gray-500">
              {genericRequestMessage}
            </p>
            <p className="mt-3 break-all text-sm font-semibold text-gray-700">{email}</p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1B5E4B] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio de sesión
            </Link>
          </div>
        ) : (
          <div>
            <h1 className="text-xl font-bold text-gray-900">¿Olvidaste tu contraseña?</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Ingresa el correo de tu cuenta y, si está registrada, te enviaremos un enlace para crear una nueva.
            </p>

            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={handleRequest} className="mt-5 space-y-4">
              <label className="block text-xs font-semibold text-gray-700">
                Correo electrónico
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@email.com"
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm focus:border-[#1B5E4B] focus:outline-none"
                  />
                </div>
              </label>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#1B5E4B] py-3.5 text-sm font-semibold text-white hover:bg-[#154A3B] disabled:opacity-50"
              >
                {loading ? 'Enviando...' : 'Enviar enlace'}
              </button>
            </form>

            <Link
              to="/login"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1B5E4B] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio de sesión
            </Link>
          </div>
        )}

        <div className="mt-7 flex items-center justify-center gap-1.5 text-xs text-gray-400">
          <Heart className="h-3.5 w-3.5 fill-red-400 text-red-400" />
          <span>Más tranquilidad para ti. Más salud para ellos.</span>
        </div>
      </main>
    </div>
  );
};
