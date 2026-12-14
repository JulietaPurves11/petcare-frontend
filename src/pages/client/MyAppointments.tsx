import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Plus, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../api/axios';
import type { Appointment } from '../../types';
import { formatLocalTime } from '../../utils/date';

type AppointmentFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

export const MyAppointments: React.FC = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<AppointmentFilter>('upcoming');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [cancelError, setCancelError] = useState('');

  const fetchAppointments = async () => {
    try {
      const response = await api.get<Appointment[]>('/appointments/my-appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error al cargar tus turnos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelAppointment = async () => {
    if (!selectedAppointment) return;

    const id = selectedAppointment.id;
    setCancelError('');
    setCancellingId(id);
    try {
      await api.patch(`/appointments/${id}/status`, { status: 'CANCELLED' });
      await fetchAppointments();
      setSelectedAppointment(null);
    } catch (error) {
      console.error('Error al cancelar el turno:', error);
      setCancelError('No se pudo cancelar el turno. Intenta nuevamente.');
    } finally {
      setCancellingId(null);
    }
  };

  const closeCancellationModal = () => {
    if (cancellingId) return;
    setSelectedAppointment(null);
    setCancelError('');
  };

  const now = new Date();
  const isUpcoming = (app: Appointment) =>
    (app.status === 'PENDING' || app.status === 'CONFIRMED') &&
    new Date(app.dateTime) >= now;
  
  const upcomingAppointments = appointments
    .filter(isUpcoming)
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const completedAppointments = appointments
    .filter((app) => app.status === 'COMPLETED')
    .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());

  const cancelledAppointments = appointments
    .filter((app) => app.status === 'CANCELLED')
    .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());

  const allAppointments = [...appointments].sort(
    (a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
  );
  const filterOptions: { id: AppointmentFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Todos', count: appointments.length },
    { id: 'upcoming', label: 'Próximos', count: upcomingAppointments.length },
    { id: 'completed', label: 'Completados', count: completedAppointments.length },
    { id: 'cancelled', label: 'Cancelados', count: cancelledAppointments.length },
  ];
  const displayedList = {
    all: allAppointments,
    upcoming: upcomingAppointments,
    completed: completedAppointments,
    cancelled: cancelledAppointments,
  }[activeFilter];

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#E8F5E9] text-petcare-green-500 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3 h-3" /> Confirmado
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full">
            <AlertCircle className="w-3 h-3" /> Pendiente
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
            Completado
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-red-50 text-red-600 px-2.5 py-1 rounded-full">
            <XCircle className="w-3 h-3" /> Cancelado
          </span>
        );
    }
  };

  return (
    <div>
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Turnos</h1>
          <p className="text-xs text-gray-500 mt-0.5">Gestiona tus próximas visitas</p>
        </div>
        <button
          onClick={() => navigate('/app/reservar')}
          className="bg-petcare-green-500 text-white p-2.5 rounded-full shadow-sm hover:bg-petcare-green-600 transition-colors"
          title="Nuevo Turno"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      {/* Filtros de turnos */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 sm:grid-cols-4">
        {filterOptions.map((filter) => (
          <button
            key={filter.id}
            type="button"
            onClick={() => setActiveFilter(filter.id)}
            className={`rounded-lg py-2 text-xs font-bold transition-all ${
              activeFilter === filter.id
                ? 'bg-white text-petcare-green-500 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {filter.label} ({filter.count})
          </button>
        ))}
      </div>

      {/* Listado */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-28 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-28 animate-pulse rounded-2xl bg-gray-100" />
        </div>
      ) : displayedList.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
          <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-700 mb-1">
            {{
              all: 'Aún no tienes turnos',
              upcoming: 'No tienes turnos próximos',
              completed: 'No tienes turnos completados',
              cancelled: 'No tienes turnos cancelados',
            }[activeFilter]}
          </p>
          <p className="text-xs text-gray-400 mb-4">
            {activeFilter === 'upcoming'
              ? 'Agenda una consulta o vacuna para tu mascota.'
              : 'Cuando haya turnos en esta categoría, aparecerán aquí.'}
          </p>
          {(activeFilter === 'upcoming' || activeFilter === 'all') && (
            <button
              onClick={() => navigate('/app/reservar')}
              className="bg-petcare-green-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-petcare-green-600 transition-colors"
            >
              Reservar ahora
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {displayedList.map((app) => {
            const dateObj = new Date(app.dateTime);
            return (
              <div
                key={app.id}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">{app.service.name}</h3>
                    <p className="text-xs text-petcare-green-500 font-semibold mt-0.5">
                      🐾 {app.pet.name}
                    </p>
                  </div>
                  {getStatusBadge(app.status)}
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 border-t border-gray-50 pt-3">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {dateObj.toLocaleDateString('es-AR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {formatLocalTime(app.dateTime)}
                  </span>
                </div>

                {/* Acción de cancelar solo en turnos próximos */}
                {isUpcoming(app) && (
                  <div className="mt-3 pt-2.5 border-t border-gray-50 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedAppointment(app);
                        setCancelError('');
                      }}
                      disabled={cancellingId === app.id}
                      className="text-xs font-semibold text-red-500 hover:text-red-700 disabled:opacity-50"
                    >
                      {cancellingId === app.id ? 'Cancelando...' : 'Cancelar turno'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeCancellationModal}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-appointment-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-appointment-title" className="text-lg font-bold text-gray-900">
              ¿Cancelar este turno?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Se cancelará el turno de <strong>{selectedAppointment.service.name}</strong> para{' '}
              <strong>{selectedAppointment.pet.name}</strong>.
            </p>

            {cancelError && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {cancelError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCancellationModal}
                disabled={cancellingId !== null}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={handleCancelAppointment}
                disabled={cancellingId !== null}
                className="rounded-xl bg-petcare-green-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-petcare-green-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cancellingId === selectedAppointment.id ? 'Cancelando...' : 'Sí, cancelar turno'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};