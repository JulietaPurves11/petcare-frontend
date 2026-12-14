import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyRound, Plus, Stethoscope, UserRound, Users } from 'lucide-react';
import axios from 'axios';
import { api } from '../../api/axios';
import type { Veterinarian } from '../../types';
import { VeterinarianAccessModal } from '../../components/admin/VeterinarianAccessModal';
import { VeterinarianModal } from '../../components/admin/VeterinarianModal';

const getApiError = (error: unknown, fallback: string) => {
  const message = axios.isAxiosError<{ error?: unknown; message?: unknown }>(error)
    ? error.response?.data?.error ?? error.response?.data?.message
    : undefined;
  return typeof message === 'string' ? message : fallback;
};

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Fecha no disponible'
    : date.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const Veterinarians: React.FC = () => {
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogMode, setDialogMode] = useState<'create' | 'password' | null>(null);
  const [selectedVeterinarian, setSelectedVeterinarian] = useState<Veterinarian | null>(null);
  const [accessTarget, setAccessTarget] = useState<Veterinarian | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [updatingAccess, setUpdatingAccess] = useState(false);

  const loadVeterinarians = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Veterinarian[]>('/users/veterinarians');
      setVeterinarians(response.data);
    } catch (requestError) {
      setError(getApiError(requestError, 'No se pudo cargar el equipo veterinario.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVeterinarians();
  }, [loadVeterinarians]);

  const activeCount = useMemo(
    () => veterinarians.filter((veterinarian) => veterinarian.isActive).length,
    [veterinarians]
  );

  const openPasswordModal = (veterinarian: Veterinarian) => {
    setSelectedVeterinarian(veterinarian);
    setDialogMode('password');
  };

  const closeVeterinarianModal = () => {
    setDialogMode(null);
    setSelectedVeterinarian(null);
  };

  const confirmAccessChange = async () => {
    if (!accessTarget) return;

    setUpdatingAccess(true);
    setAccessError(null);
    try {
      const response = await api.patch<Veterinarian>(
        `/users/veterinarians/${accessTarget.id}/access`,
        { isActive: !accessTarget.isActive }
      );
      setVeterinarians((current) =>
        current.map((veterinarian) =>
          veterinarian.id === response.data.id ? response.data : veterinarian
        )
      );
      setAccessTarget(null);
    } catch (requestError) {
      setAccessError(getApiError(requestError, 'No se pudo actualizar el acceso.'));
    } finally {
      setUpdatingAccess(false);
    }
  };

  return (
    <div>
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Veterinarios</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Administra las cuentas y el acceso del equipo veterinario
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDialogMode('create')}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-petcare-green-600"
        >
          <Plus className="h-4 w-4" />
          Agregar veterinario
        </button>
      </header>

      <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5E9] text-petcare-green-500">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Veterinarios registrados</p>
            <p className="text-lg font-bold text-gray-900">{veterinarians.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5E9] text-petcare-green-500">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Con acceso activo</p>
            <p className="text-lg font-bold text-gray-900">{activeCount}</p>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => void loadVeterinarians()} className="shrink-0 font-bold underline">
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
        </div>
      ) : veterinarians.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
          <UserRound className="mx-auto mb-2 h-9 w-9 text-gray-300" />
          <p className="text-sm font-semibold text-gray-700">Aún no hay veterinarios registrados</p>
          <p className="mt-1 text-xs text-gray-500">Agrega una cuenta para que pueda acceder al panel clínico.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {veterinarians.map((veterinarian) => (
            <article
              key={veterinarian.id}
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-sm font-bold text-petcare-green-500">
                  {veterinarian.fullName.trim().charAt(0).toUpperCase() || <UserRound className="h-5 w-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-sm font-bold text-gray-900">{veterinarian.fullName}</h2>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        veterinarian.isActive
                          ? 'bg-[#E8F5E9] text-petcare-green-500'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {veterinarian.isActive ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <p className="mt-1 break-all text-xs text-gray-500">{veterinarian.email}</p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    En el equipo desde {formatDate(veterinarian.createdAt)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => openPasswordModal(veterinarian)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Cambiar contraseña
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccessError(null);
                    setAccessTarget(veterinarian);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                    veterinarian.isActive
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-[#E8F5E9] text-petcare-green-500 hover:bg-emerald-100'
                  }`}
                >
                  {veterinarian.isActive ? 'Desactivar acceso' : 'Activar acceso'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {dialogMode && (
        <VeterinarianModal
          mode={dialogMode}
          veterinarian={selectedVeterinarian}
          onClose={closeVeterinarianModal}
          onSaved={() => void loadVeterinarians()}
        />
      )}
      <VeterinarianAccessModal
        veterinarian={accessTarget}
        saving={updatingAccess}
        error={accessError}
        onCancel={() => {
          if (!updatingAccess) setAccessTarget(null);
        }}
        onConfirm={() => void confirmAccessChange()}
      />
    </div>
  );
};
