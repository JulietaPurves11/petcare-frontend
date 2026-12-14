import React from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import type { Pet, Service } from '../../types';
import { getAgeInYears } from '../../utils/date';

interface Step2Props {
  pets: Pet[];
  selectedService: Service | null;
  selectedPetId: string;
  onSelectPet: (petId: string) => void;
  onBack: () => void;
  onNext: () => void;
  onAddPetRedirect: () => void;
}

export const Step2Pet: React.FC<Step2Props> = ({
  pets,
  selectedService,
  selectedPetId,
  onSelectPet,
  onBack,
  onNext,
  onAddPetRedirect,
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Cabecera del paso con botón para cambiar servicio */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="text-xs font-semibold text-petcare-green-500 flex items-center gap-1 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Cambiar servicio
        </button>
        {selectedService && (
          <span className="text-xs bg-[#E8F5E9] text-petcare-green-500 font-semibold px-2.5 py-1 rounded-lg">
            {selectedService.name} · {selectedService.durationMinutes} min
          </span>
        )}
      </div>

      <h2 className="text-xl font-bold text-gray-900 mb-1">Elegir Mascota</h2>
      <p className="text-xs text-gray-500 mb-5">¿Para quién reservamos el turno?</p>

      <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {pets.map((pet) => {
          const isSelected = pet.id === selectedPetId;
          return (
            <div
              key={pet.id}
              onClick={() => onSelectPet(pet.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                isSelected
                  ? 'border-petcare-green-500 bg-petcare-green-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] flex items-center justify-center overflow-hidden shrink-0">
                  {pet.photoUrl ? (
                    <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">
                      {pet.species.toLowerCase().includes('gato') ? '🐱' : '🐶'}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{pet.name}</h3>
                  <p className="text-xs text-gray-500">
                    {pet.breed || pet.species} {getAgeInYears(pet.birthDate) !== undefined ? `· ${getAgeInYears(pet.birthDate)} años` : ''}
                  </p>
                </div>
              </div>

              {/* Radio visual */}
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  isSelected ? 'border-petcare-green-500' : 'border-gray-300'
                }`}
              >
                {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-petcare-green-500" />}
              </div>
            </div>
          );
        })}

        {/* Botón rápido para agregar otra mascota */}
        <button
          type="button"
          onClick={onAddPetRedirect}
          className="w-full py-3.5 rounded-2xl border border-dashed border-gray-300 text-gray-600 hover:border-petcare-green-500 hover:text-petcare-green-500 text-xs font-semibold flex items-center justify-center gap-2 transition-colors bg-white md:col-span-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar otra mascota</span>
        </button>
      </div>

      <div className="my-5 bg-gray-50 p-3 rounded-xl border border-gray-100 text-[11px] text-gray-500">
        💡 Reserva un turno por mascota. Así podremos dedicarle a cada una el tiempo que necesita.
      </div>

      <button
        type="button"
        disabled={!selectedPetId}
        onClick={onNext}
        className="w-full bg-petcare-green-500 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-petcare-green-600 transition-colors disabled:opacity-40"
      >
        Continuar →
      </button>
    </div>
  );
};