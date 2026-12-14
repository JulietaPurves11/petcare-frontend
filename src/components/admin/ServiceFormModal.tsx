import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import axios from 'axios';
import { api } from '../../api/axios';
import type { Service } from '../../types';

interface Props {
  isOpen: boolean;
  serviceToEdit: Service | null;
  onClose: () => void;
  onSaved: () => void;
}

export const ServiceFormModal: React.FC<Props> = ({
  isOpen,
  serviceToEdit,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (serviceToEdit) {
      setName(serviceToEdit.name);
      setDescription(serviceToEdit.description || '');
      setPrice(String(serviceToEdit.price));
      setDurationMinutes(String(serviceToEdit.durationMinutes));
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setDurationMinutes('30');
    }
  }, [serviceToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const parsedPrice = price.trim() === '' ? Number.NaN : Number(price);
    const parsedDuration = durationMinutes.trim() === '' ? Number.NaN : Number(durationMinutes);

    if (!name.trim()) {
      setError('El nombre del servicio es obligatorio.');
      setSaving(false);
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Ingresa un precio válido mayor o igual a cero.');
      setSaving(false);
      return;
    }

    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      setError('Ingresa una duración válida en minutos.');
      setSaving(false);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      price: parsedPrice,
      durationMinutes: parsedDuration,
    };

    try {
      if (serviceToEdit) {
        await api.put(`/services/${serviceToEdit.id}`, payload);
      } else {
        await api.post('/services', payload);
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      const apiError = axios.isAxiosError<{ error?: unknown; message?: unknown }>(err)
        ? err.response?.data?.error ?? err.response?.data?.message
        : undefined;
      setError(
        typeof apiError === 'string' ? apiError : 'No se pudo guardar el servicio.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">
            {serviceToEdit ? 'Editar servicio' : 'Nuevo servicio'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Consulta Veterinaria General"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Precio ($)</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Duración (min)
              </label>
              <input
                type="number"
                required
                min="5"
                step="5"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Descripción (opcional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 p-2.5 rounded-xl">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-petcare-green-500 hover:bg-petcare-green-600 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};