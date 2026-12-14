import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../api/axios';
import { getLocalDateInputValue } from '../../utils/date';
import type { MedicalRecord, MedicalRecordType, Pet } from '../../types';

interface Props {
  pet: Pet | null;
  record?: MedicalRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

export const MedicalRecordModal: React.FC<Props> = ({ pet, record = null, onClose, onSaved }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<MedicalRecordType>('CONSULTATION');
  const [appliedDate, setAppliedDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [veterinarian, setVeterinarian] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pet) {
      setTitle(record?.title || '');
      setType(record?.type || 'CONSULTATION');
      setAppliedDate(record?.appliedDate.slice(0, 10) || getLocalDateInputValue());
      setDueDate(record?.dueDate?.slice(0, 10) || '');
      setVeterinarian(record?.veterinarian || '');
      setNotes(record?.notes || '');
      setError(null);
    }
  }, [pet, record]);

  if (!pet) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = {
        title: title.trim(),
        type,
        appliedDate,
        dueDate: dueDate || null,
        veterinarian: veterinarian.trim() || null,
        notes: notes.trim() || null,
      };

      if (record) {
        await api.patch<MedicalRecord>(`/medical-records/${record.id}`, payload);
      } else {
        await api.post<MedicalRecord>('/medical-records', {
          ...payload,
          petId: pet.id,
          veterinarian: veterinarian.trim() || undefined,
          notes: notes.trim() || undefined,
        });
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          'No se pudo guardar el registro médico.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              {record ? 'Editar registro clínico' : 'Nuevo registro clínico'}
            </h3>
            <p className="text-xs text-petcare-green-500 font-semibold">Paciente: {pet.name}</p>
          </div>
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
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Título / Motivo
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Vacuna séxtuple o Control general"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MedicalRecordType)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:border-petcare-green-500"
              >
                <option value="VACCINE">Vacuna</option>
                <option value="DEWORMING">Desparasitación</option>
                <option value="CONSULTATION">Consulta</option>
                <option value="SURGERY">Cirugía</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Próxima fecha (opcional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-petcare-green-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Profesional / Veterinario
            </label>
            <input
              type="text"
              value={veterinarian}
              onChange={(e) => setVeterinarian(e.target.value)}
              placeholder="Nombre del veterinario/a"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Observaciones / Notas
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Indicaciones, dosis o detalles clínicos..."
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
              {saving ? 'Guardando...' : record ? 'Guardar cambios' : 'Guardar registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};