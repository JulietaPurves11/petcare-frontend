import React, { useEffect, useState } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { api } from '../../api/axios';
import { formatLocalTime, getLocalDateInputValue } from '../../utils/date';
import type { Appointment, AvailableSlotsResponse, Pet, Service } from '../../types';

interface Props {
  onClose: () => void;
  onCreated: (appointment: Appointment) => void;
}

export const StaffAppointmentModal: React.FC<Props> = ({ onClose, onCreated }) => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedPetId, setSelectedPetId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedDate, setSelectedDate] = useState(getLocalDateInputValue());
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const todayStr = getLocalDateInputValue(now);
  const activeServices = services.filter((service) => service.isActive);
  const visibleSlots =
    selectedDate === todayStr
      ? availableSlots.filter((slot) => new Date(slot).getTime() > now.getTime())
      : availableSlots;

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [petsResponse, servicesResponse] = await Promise.all([
          api.get<Pet[]>('/pets'),
          api.get<Service[]>('/services'),
        ]);
        setPets(petsResponse.data);
        setServices(servicesResponse.data);
      } catch (requestError: any) {
        setError(
          requestError?.response?.data?.error ||
            requestError?.response?.data?.message ||
            'No se pudieron cargar pacientes y servicios.'
        );
      } finally {
        setLoadingData(false);
      }
    };

    fetchOptions();
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setSelectedDate((currentDate) => (currentDate < todayStr ? todayStr : currentDate));
  }, [todayStr]);

  useEffect(() => {
    if (!selectedServiceId || !selectedDate) {
      setAvailableSlots([]);
      setSelectedSlot(null);
      setLoadingSlots(false);
      return;
    }

    let active = true;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot(null);
      setError('');
      try {
        const response = await api.get<AvailableSlotsResponse>(
          '/appointments/available-slots',
          { params: { date: selectedDate, serviceId: selectedServiceId } }
        );
        if (active) setAvailableSlots(response.data.availableSlots);
      } catch (requestError: any) {
        if (active) {
          setAvailableSlots([]);
          setError(
            requestError?.response?.data?.error ||
              requestError?.response?.data?.message ||
              'No se pudieron consultar los horarios disponibles.'
          );
        }
      } finally {
        if (active) setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => {
      active = false;
    };
  }, [selectedDate, selectedServiceId]);

  useEffect(() => {
    if (selectedSlot && new Date(selectedSlot).getTime() <= now.getTime()) {
      setSelectedSlot(null);
    }
  }, [now, selectedSlot]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedPetId || !selectedServiceId || !selectedSlot) {
      setError('Selecciona un paciente, un servicio, una fecha y un horario.');
      return;
    }
    if (new Date(selectedSlot).getTime() <= Date.now()) {
      setSelectedSlot(null);
      setError('Ese horario ya pasó. Selecciona otro horario disponible.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const response = await api.post<Appointment>('/appointments/staff', {
        petId: selectedPetId,
        serviceId: selectedServiceId,
        dateTime: selectedSlot,
      });
      onCreated(response.data);
      onClose();
    } catch (requestError: any) {
      setError(
        requestError?.response?.data?.error ||
          requestError?.response?.data?.message ||
          'No se pudo crear el turno.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-appointment-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 id="staff-appointment-title" className="text-lg font-bold text-gray-900">
              Nuevo turno
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">Agenda una visita para un paciente.</p>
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

        {loadingData ? (
          <p className="py-8 text-center text-sm text-gray-500">Cargando pacientes y servicios...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-xs font-semibold text-gray-700">
              Paciente
              <select
                required
                value={selectedPetId}
                onChange={(event) => setSelectedPetId(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
              >
                <option value="">Selecciona una mascota</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name} · {pet.species}
                    {pet.owner?.fullName ? ` — ${pet.owner.fullName}` : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-gray-700">
              Servicio
              <select
                required
                value={selectedServiceId}
                onChange={(event) => setSelectedServiceId(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
              >
                <option value="">Selecciona un servicio</option>
                {activeServices.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} · {service.durationMinutes} min
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-gray-700">
              Fecha
              <span className="relative mt-1 block">
                <input
                  type="date"
                  min={todayStr}
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                />
              </span>
            </label>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <CalendarDays className="h-4 w-4 text-petcare-green-500" />
                Horarios disponibles
              </p>
              {loadingSlots ? (
                <p className="py-5 text-center text-xs text-gray-400">Buscando horarios...</p>
              ) : visibleSlots.length === 0 ? (
                <p className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-center text-xs text-gray-500">
                  {selectedServiceId
                    ? 'No hay horarios disponibles para esta fecha.'
                    : 'Elige un servicio para consultar horarios.'}
                </p>
              ) : (
                <div className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
                  {visibleSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        if (new Date(slot).getTime() > Date.now()) setSelectedSlot(slot);
                      }}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                        selectedSlot === slot
                          ? 'border-petcare-green-500 bg-petcare-green-500 text-white'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-petcare-green-500'
                      }`}
                    >
                      {formatLocalTime(slot)}
                    </button>
                  ))}
                </div>
              )}
            </div>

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
                disabled={saving || loadingSlots || !selectedSlot}
                className="rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600 disabled:opacity-50"
              >
                {saving ? 'Agendando...' : 'Agendar turno'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
