import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PawPrint } from 'lucide-react';
import { api } from '../../api/axios';
import { getLocalDateInputValue } from '../../utils/date';
import type { CreatePetInput, Pet } from '../../types';

export const AddPet: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [species, setSpecies] = useState('Perro');
  const [breed, setBreed] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const petData: CreatePetInput = {
        name,
        species,
        breed: breed || undefined,
        birthDate: birthDate || undefined,
        weight: weight ? Number(weight) : undefined,
      };
      await api.post<Pet>('/pets', petData);

      // Volver al inicio donde ya aparecerá la mascota creada
      navigate('/app/mascotas');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al registrar la mascota.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Header con botón volver */}
      <header className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Nueva Mascota</h1>
      </header>

      {/* Banner */}
      <div className="bg-[#E8F5E9] rounded-2xl p-4 mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-petcare-green-500 shrink-0">
          <PawPrint className="w-5 h-5" />
        </div>
        <p className="text-xs font-medium text-petcare-green-500">
          Completa los datos básicos para generar su carnet digital y llevar el control de sus vacunas.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-4 border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre *</label>
          <input
            type="text"
            required
            placeholder="Ej: Luna"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-petcare-green-500 text-sm"
          />
        </div>

        {/* Especie (Selector rápido estilo Figma) */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Especie *</label>
          <div className="grid grid-cols-3 gap-2">
            {['Perro', 'Gato', 'Otro'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSpecies(item)}
                className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                  species === item
                    ? 'bg-petcare-green-500 text-white border-petcare-green-500'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {item === 'Perro' ? '🐶 Perro' : item === 'Gato' ? '🐱 Gato' : '🐾 Otro'}
              </button>
            ))}
          </div>
        </div>

        {/* Raza */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Raza (opcional)</label>
          <input
            type="text"
            placeholder="Ej: Golden Retriever"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-petcare-green-500 text-sm"
          />
        </div>

        {/* Fecha de nacimiento y peso en 2 columnas */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha de nacimiento</label>
            <input
              type="date"
              max={getLocalDateInputValue()}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-petcare-green-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Peso (kg)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              placeholder="Ej: 12.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-petcare-green-500 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-petcare-green-500 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-petcare-green-600 transition-colors disabled:opacity-50 mt-4"
        >
          {loading ? 'Guardando...' : 'Guardar Mascota'}
        </button>
      </form>
    </div>
  );
};