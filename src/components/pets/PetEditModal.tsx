import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../api/axios';
import { getLocalDateInputValue } from '../../utils/date';
import type { Pet, UpdatePetInput } from '../../types';

interface Props {
  pet: Pet | null;
  onClose: () => void;
  onSaved: (updatedPet: Pet) => void;
}

export const PetEditModal: React.FC<Props> = ({ pet, onClose, onSaved }) => {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [weight, setWeight] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!pet) return;
    setName(pet.name);
    setSpecies(pet.species);
    setBreed(pet.breed || '');
    setBirthDate(pet.birthDate?.slice(0, 10) || '');
    setWeight(pet.weight === null ? '' : String(pet.weight));
    setPhotoUrl(pet.photoUrl || '');
    setError('');
  }, [pet]);

  if (!pet) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !species.trim()) {
      setError('El nombre y la especie son obligatorios.');
      return;
    }

    const parsedWeight = weight.trim() === '' ? null : Number(weight);
    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 0)) {
      setError('El peso debe ser un número mayor o igual a cero.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload: UpdatePetInput = {
        name: name.trim(),
        species: species.trim(),
        breed: breed.trim() || null,
        birthDate: birthDate || null,
        weight: parsedWeight,
        photoUrl: photoUrl.trim() || null,
      };
      const response = await api.patch<Pet>(`/pets/${pet.id}`, payload);
      onSaved(response.data);
      onClose();
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          'No se pudieron guardar los datos de la mascota.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-pet-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 id="edit-pet-title" className="text-base font-bold text-gray-900">
              Editar mascota
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-petcare-green-500">{pet.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-gray-700">
              Nombre
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-gray-700">
              Especie
              <input
                type="text"
                required
                value={species}
                onChange={(event) => setSpecies(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-gray-700">
            Raza
            <input
              type="text"
              value={breed}
              onChange={(event) => setBreed(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-gray-700">
              Fecha de nacimiento
              <input
                type="date"
                max={getLocalDateInputValue()}
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-gray-700">
              Peso (kg)
              <input
                type="number"
                min="0"
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-gray-700">
            URL de foto
            <input
              type="text"
              value={photoUrl}
              onChange={(event) => setPhotoUrl(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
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
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
