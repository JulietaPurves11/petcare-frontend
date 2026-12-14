import React from 'react';
import { Stethoscope, Syringe, HeartPulse, Shield, MapPin } from 'lucide-react';
import type { Service } from '../../types';

interface Step1Props {
  services: Service[];
  selectedServiceId: string;
  onSelect: (service: Service) => void;
  onNext: () => void;
}

export const Step1Service: React.FC<Step1Props> = ({
  services,
  selectedServiceId,
  onSelect,
  onNext,
}) => {
  const getIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('vacuna')) return <Syringe className="w-5 h-5 text-petcare-green-500" />;
    if (lower.includes('control') || lower.includes('preventivo')) return <HeartPulse className="w-5 h-5 text-petcare-green-500" />;
    if (lower.includes('desparasit')) return <Shield className="w-5 h-5 text-petcare-green-500" />;
    return <Stethoscope className="w-5 h-5 text-petcare-green-500" />;
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-bold text-gray-900 mb-1">Seleccionar Servicio</h2>
      <p className="text-xs text-gray-500 mb-5">¿Qué cuidado necesita tu mascota?</p>

      <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {services.map((service) => {
          const isSelected = service.id === selectedServiceId;
          return (
            <div
              key={service.id}
              onClick={() => onSelect(service)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                isSelected
                  ? 'border-petcare-green-500 bg-petcare-green-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] flex items-center justify-center shrink-0">
                  {getIcon(service.name)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{service.name}</h3>
                  <p className="text-xs text-gray-500">
                    {service.description || 'Atención profesional'} · {service.durationMinutes} min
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
      </div>

      {/* Info de clínica (estilo Figma) */}
      <div className="flex items-center gap-2.5 text-gray-500 my-5 px-1">
        <MapPin className="w-4 h-4 text-petcare-green-500 shrink-0" />
        <div className="text-xs">
          <p className="font-semibold text-gray-800">Clínica PetCare Central</p>
          <p className="text-[11px]">Red Veterinaria Asociada</p>
        </div>
      </div>

      <button
        type="button"
        disabled={!selectedServiceId}
        onClick={onNext}
        className="w-full bg-petcare-green-500 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-petcare-green-600 transition-colors disabled:opacity-40"
      >
        Continuar →
      </button>
    </div>
  );
};