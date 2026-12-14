import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Veterinarian } from '../../types';

interface Props {
  veterinarian: Veterinarian | null;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const VeterinarianAccessModal: React.FC<Props> = ({
  veterinarian,
  saving,
  error,
  onCancel,
  onConfirm,
}) => {
  if (!veterinarian) return null;

  const activating = !veterinarian.isActive;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!saving) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="veterinarian-access-title"
        className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`rounded-xl p-2 ${activating ? 'bg-[#E8F5E9] text-petcare-green-500' : 'bg-amber-50 text-amber-600'}`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="veterinarian-access-title" className="text-base font-bold text-gray-900">
                {activating ? 'Activar acceso' : 'Desactivar acceso'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {activating
                  ? `¿Quieres habilitar el acceso de ${veterinarian.fullName}? Podrá iniciar sesión nuevamente.`
                  : `¿Quieres deshabilitar el acceso de ${veterinarian.fullName}? Se cerrará el acceso actual y no podrá volver a iniciar sesión.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-600">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-200 disabled:opacity-50"
          >
            Volver
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50 ${
              activating
                ? 'bg-petcare-green-500 hover:bg-petcare-green-600'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {saving ? 'Actualizando...' : activating ? 'Sí, activar acceso' : 'Sí, desactivar'}
          </button>
        </div>
      </section>
    </div>
  );
};
