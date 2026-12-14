import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle2 } from 'lucide-react';
import { api } from '../../api/axios';
import { formatLocalTime, getLocalDateInputValue } from '../../utils/date';
import type { AvailableSlotsResponse, Service, Pet } from '../../types';

interface Step3Props {
  selectedService: Service | null;
  selectedPet: Pet | null;
  onBack: () => void;
  backLabel?: string;
  onConfirm: (dateTime: string) => void;
  loadingConfirm: boolean;
}

export const Step3DateTime: React.FC<Step3Props> = ({
  selectedService,
  selectedPet,
  onBack,
  backLabel = 'Cambiar mascota',
  onConfirm,
  loadingConfirm,
}) => {
  // Obtener fecha actual en formato YYYY-MM-DD para el input date por defecto
  const todayStr = getLocalDateInputValue();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [now, setNow] = useState(() => new Date());
  
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setSelectedDate((currentDate) => (currentDate < todayStr ? todayStr : currentDate));
  }, [todayStr]);

  // Cada vez que cambie la fecha o el servicio, consultamos los horarios disponibles al backend
  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedDate || !selectedService?.id) return;
      setLoadingSlots(true);
      setSelectedSlot(null);
      try {
        const response = await api.get<AvailableSlotsResponse>('/appointments/available-slots', {
          params: {
            date: selectedDate,
            serviceId: selectedService.id,
          },
        });

        setAvailableSlots(response.data.availableSlots);
      } catch (error) {
        console.error('Error al cargar horarios disponibles:', error);
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDate, selectedService?.id]);

  useEffect(() => {
    if (
      selectedSlot &&
      selectedDate === todayStr &&
      new Date(selectedSlot).getTime() <= now.getTime()
    ) {
      setSelectedSlot(null);
    }
  }, [now, selectedDate, selectedSlot, todayStr]);

  const handleConfirmBooking = () => {
    if (!selectedSlot) return;
    onConfirm(selectedSlot);
  };

  const visibleSlots =
    selectedDate === todayStr
      ? availableSlots.filter((slot) => new Date(slot).getTime() > now.getTime())
      : availableSlots;

  const openDatePicker = (event: React.MouseEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        event.preventDefault();
      } catch (error) {
        console.warn('No se pudo abrir el selector nativo; se usará la interacción del navegador.', error);
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Cabecera */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="text-xs font-semibold text-petcare-green-500 flex items-center gap-1 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> {backLabel}
        </button>
        {selectedPet && (
          <span className="text-xs bg-[#E8F5E9] text-petcare-green-500 font-semibold px-2.5 py-1 rounded-lg">
            🐾 {selectedPet.name}
          </span>
        )}
      </div>

      <h2 className="text-xl font-bold text-gray-900 mb-1">Fecha y Horario</h2>
      <p className="text-xs text-gray-500 mb-4">Selecciona cuándo te gustaría asistir.</p>

      {/* Selector de Fecha */}
      <div className="mb-5">
        <label
          htmlFor="appointment-date"
          className="text-xs font-semibold text-gray-700 mb-1.5 block cursor-pointer"
        >
          Día de la consulta
        </label>
        <div className="relative">
          <input
            id="appointment-date"
            type="date"
            min={todayStr}
            value={selectedDate}
            onClick={openDatePicker}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-3 pr-12 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-petcare-green-500 text-sm font-medium text-gray-800 cursor-pointer"
          />
        </div>
      </div>

      {/* Selector de Horarios */}
      <div className="flex-1 mb-5">
        <label className="block text-xs font-semibold text-gray-700 mb-1.5 items-center gap-1.5">
          <Clock className="w-4 h-4 text-petcare-green-500" /> Horarios disponibles
        </label>

        {loadingSlots ? (
          <div className="text-center py-8 text-xs text-gray-400">Buscando horarios libres...</div>
        ) : visibleSlots.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center">
            <p className="text-xs text-gray-500">No hay turnos disponibles para esta fecha.</p>
            <p className="text-[11px] text-gray-400 mt-1">Por favor, prueba seleccionando otro día.</p>
          </div>
        ) : (
<div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {visibleSlots.map((slot) => {
              const isSelected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    if (new Date(slot).getTime() <= Date.now()) return;
                    setSelectedSlot(slot);
                  }}
                  className={`py-3 rounded-xl text-xs font-bold border transition-all ${
                    isSelected
                      ? 'bg-petcare-green-500 text-white border-petcare-green-500 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-petcare-green-500'
                  }`}
                >
                  {formatLocalTime(slot)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Resumen final previo a confirmar */}
      {selectedService && selectedPet && selectedSlot && (
        <div className="bg-petcare-green-50 rounded-2xl p-4 border border-emerald-100 mb-5">
          <h4 className="text-xs font-bold text-petcare-green-500 uppercase tracking-wider mb-2">Resumen de reserva</h4>
          <div className="text-xs space-y-1 text-gray-600">
            <p><strong>Servicio:</strong> {selectedService.name} (${selectedService.price})</p>
            <p><strong>Paciente:</strong> {selectedPet.name}</p>
            <p><strong>Fecha y Hora:</strong> {selectedDate} a las {formatLocalTime(selectedSlot)} </p>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!selectedSlot || loadingConfirm}
        onClick={handleConfirmBooking}
        className="w-full bg-petcare-green-500 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-petcare-green-600 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
      >
        {loadingConfirm ? (
          'Confirmando turno...'
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirmar Turno</span>
          </>
        )}
      </button>
    </div>
  );
};