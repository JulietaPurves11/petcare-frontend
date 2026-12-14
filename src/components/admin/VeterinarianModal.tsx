import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import axios from 'axios';
import { api } from '../../api/axios';
import type { Veterinarian } from '../../types';

interface Props {
  mode: 'create' | 'password';
  veterinarian: Veterinarian | null;
  onClose: () => void;
  onSaved: () => void;
}

const getApiError = (error: unknown, fallback: string) => {
  const message = axios.isAxiosError<{ error?: unknown; message?: unknown }>(error)
    ? error.response?.data?.error ?? error.response?.data?.message
    : undefined;
  return typeof message === 'string' ? message : fallback;
};

export const VeterinarianModal: React.FC<Props> = ({
  mode,
  veterinarian,
  onClose,
  onSaved,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
  }, [mode, veterinarian]);

  const handleSubmit = async (event: React.FormEvent) => {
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
    setSaving(true);
    try {
      if (mode === 'create') {
        await api.post<Veterinarian>('/users/veterinarians', {
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });
      } else if (veterinarian) {
        await api.patch(`/users/veterinarians/${veterinarian.id}/password`, { password });
      } else {
        return;
      }

      onSaved();
      onClose();
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          mode === 'create'
            ? 'No se pudo crear el veterinario.'
            : 'No se pudo cambiar la contraseña.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="veterinarian-modal-title"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="veterinarian-modal-title" className="text-base font-bold text-gray-900">
              {mode === 'create' ? 'Agregar veterinario' : 'Cambiar contraseña'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {mode === 'create'
                ? 'Crea una cuenta profesional para el equipo.'
                : `Nueva clave para ${veterinarian?.fullName || 'el veterinario'}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'create' && (
            <>
              <label className="block text-xs font-semibold text-gray-700">
                Nombre completo
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs font-semibold text-gray-700">
                Correo electrónico
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                />
              </label>
            </>
          )}

          <label className="block text-xs font-semibold text-gray-700">
            {mode === 'create' ? 'Contraseña inicial' : 'Nueva contraseña'}
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-gray-700">
            Confirmar contraseña
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-200 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600 disabled:opacity-50"
            >
              {saving
                ? 'Guardando...'
                : mode === 'create'
                  ? 'Crear veterinario'
                  : 'Cambiar contraseña'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
