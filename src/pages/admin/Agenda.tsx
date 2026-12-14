import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CheckCheck,
  Mail,
  Phone,
  Plus,
  UserRound,
  X,
} from 'lucide-react';
import { api } from '../../api/axios';
import type { Appointment } from '../../types';
import { formatLocalTime } from '../../utils/date';
import { StaffAppointmentModal } from '../../components/admin/StaffAppointmentModal';

type StatusFilter = 'ALL' | Appointment['status'];

interface PendingAction {
  appointment: Appointment;
  nextStatus: Appointment['status'];
  label: string;
}

export const Agenda: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const fetchAppointments = async () => {
    try {
      const response = await api.get<Appointment[]>('/appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error al cargar la agenda de turnos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const openConfirmModal = (
    appointment: Appointment,
    nextStatus: Appointment['status'],
    label: string
  ) => {
    setActionError(null);
    setPendingAction({ appointment, nextStatus, label });
  };

  const handleConfirmStatusChange = async () => {
    if (!pendingAction) return;

    const { appointment, nextStatus } = pendingAction;
    setUpdatingId(appointment.id);
    setActionError(null);

    try {
      await api.patch(`/appointments/${appointment.id}/status`, { status: nextStatus });
      await fetchAppointments();
      setPendingAction(null);
      setSelectedAppointment(null);
    } catch (error: any) {
      const message =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        'No se pudo actualizar el estado del turno. Intenta nuevamente.';
      setActionError(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAppointments = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return appointments.filter((app) => {
      if (statusFilter !== 'ALL' && app.status !== statusFilter) {
        return false;
      }
      if (!normalizedQuery) return true;

      const petName = app.pet?.name?.toLowerCase() || '';
      const serviceName = app.service?.name?.toLowerCase() || '';
      const ownerDetails = [app.user?.fullName, app.user?.email, app.user?.phone]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return (
        petName.includes(normalizedQuery) ||
        serviceName.includes(normalizedQuery) ||
        ownerDetails.includes(normalizedQuery)
      );
    });
  }, [appointments, statusFilter, searchQuery]);

  const upcomingAppointments = useMemo(
    () =>
      filteredAppointments
        .filter(
          (appointment) =>
            appointment.status !== 'CANCELLED' &&
            new Date(appointment.dateTime).getTime() >= now.getTime()
        )
        .sort(
          (first, second) =>
            new Date(first.dateTime).getTime() - new Date(second.dateTime).getTime()
        ),
    [filteredAppointments, now]
  );
  const previousAppointments = useMemo(
    () =>
      filteredAppointments
        .filter(
          (appointment) =>
            appointment.status === 'CANCELLED' ||
            new Date(appointment.dateTime).getTime() < now.getTime()
        )
        .sort(
          (first, second) =>
            new Date(second.dateTime).getTime() - new Date(first.dateTime).getTime()
        ),
    [filteredAppointments, now]
  );

  const formatDate = (dateTimeStr: string) => {
    const d = new Date(dateTimeStr);
    return d.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateTimeStr: string) => {
    return formatLocalTime(dateTimeStr);
  };

  const closeDetails = () => {
    if (updatingId) return;
    setSelectedAppointment(null);
    setPendingAction(null);
    setActionError(null);
  };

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
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full">
            <CheckCheck className="w-3 h-3" /> Completado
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

  const filterOptions: { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Todos' },
    { value: 'PENDING', label: 'Pendientes' },
    { value: 'CONFIRMED', label: 'Confirmados' },
    { value: 'COMPLETED', label: 'Completados' },
    { value: 'CANCELLED', label: 'Cancelados' },
  ];

  const renderAppointmentCards = (items: Appointment[]) => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((app) => (
        <button
          key={app.id}
          type="button"
          onClick={() => {
            setSelectedAppointment(app);
            setPendingAction(null);
            setActionError(null);
          }}
          className="w-full rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-xs transition-colors hover:border-petcare-green-300 focus:outline-none focus:ring-2 focus:ring-petcare-green-500"
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-gray-900">{app.service.name}</h3>
              <p className="mt-0.5 truncate text-xs font-semibold text-petcare-green-500">
                Paciente: {app.pet.name}
              </p>
              {app.user?.fullName && (
                <p className="mt-0.5 truncate text-[11px] text-gray-400">
                  Tutor: {app.user.fullName}
                </p>
              )}
            </div>
            {getStatusBadge(app.status)}
          </div>

          <div className="flex items-center gap-4 border-t border-gray-50 pt-3 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-gray-400" />
              {formatDate(app.dateTime)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gray-400" />
              {formatTime(app.dateTime)}
            </span>
          </div>
          <span className="mt-3 block text-right text-[11px] font-semibold text-petcare-green-500">
            Ver detalle
          </span>
        </button>
      ))}
    </div>
  );

  const renderAppointmentSection = (title: string, items: Appointment[]) => (
    <section className="space-y-3">
      <h2 className="text-sm font-bold text-gray-800">
        {title} <span className="text-xs font-medium text-gray-400">({items.length})</span>
      </h2>
      {items.length > 0 ? (
        renderAppointmentCards(items)
      ) : (
        <p className="rounded-2xl border border-gray-100 bg-white p-5 text-center text-xs text-gray-400">
          No hay turnos en esta sección con los filtros seleccionados.
        </p>
      )}
    </section>
  );

  return (
    <div>
      {/* Encabezado */}
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agenda Global</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Administra los turnos de la clínica y actualiza su estado
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-petcare-green-500 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-petcare-green-600 sm:px-4"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo turno</span>
        </button>
      </header>

      {/* Buscador y Filtros por Estado */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs mb-5 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por mascota, servicio o tutor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-petcare-green-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filterOptions.map((option) => {
            const active = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatusFilter(option.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-petcare-green-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200/70'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Turnos separados por fecha/hora */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
          <Calendar className="mx-auto mb-2 h-10 w-10 text-gray-300" />
          <p className="mb-1 text-sm font-semibold text-gray-700">
            No se encontraron turnos con ese filtro
          </p>
          <p className="text-xs text-gray-400">
            Probá cambiando el estado seleccionado o limpiando la búsqueda.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {renderAppointmentSection('Próximos y vigentes', upcomingAppointments)}
          {renderAppointmentSection('Anteriores', previousAppointments)}
        </div>
      )}

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
          onClick={closeDetails}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-detail-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-petcare-green-500">
                  Detalle del turno
                </p>
                <h2 id="appointment-detail-title" className="mt-1 text-lg font-bold text-gray-900">
                  {selectedAppointment.service.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDetails}
                disabled={updatingId !== null}
                aria-label="Cerrar detalle"
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            {pendingAction ? (
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <h3 className="text-sm font-bold text-gray-900">{pendingAction.label}</h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">
                  ¿Confirmas el cambio de estado del turno de{' '}
                  <strong>{pendingAction.appointment.pet.name}</strong> para{' '}
                  <strong>{pendingAction.appointment.service.name}</strong>?
                </p>
                {actionError && (
                  <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-600">
                    {actionError}
                  </p>
                )}
                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={updatingId !== null}
                    onClick={() => {
                      setPendingAction(null);
                      setActionError(null);
                    }}
                    className="rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  >
                    Volver al detalle
                  </button>
                  <button
                    type="button"
                    disabled={updatingId !== null}
                    onClick={handleConfirmStatusChange}
                    className={`rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                      pendingAction.nextStatus === 'CANCELLED'
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-petcare-green-500 hover:bg-petcare-green-600'
                    }`}
                  >
                    {updatingId !== null ? 'Guardando...' : 'Confirmar cambio'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8FAF9] p-4">
                  <div>
                    <p className="text-xs text-gray-500">Fecha y hora local</p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800">
                      <CalendarDays className="h-4 w-4 text-petcare-green-500" />
                      {formatDate(selectedAppointment.dateTime)}
                      <Clock className="ml-1 h-4 w-4 text-petcare-green-500" />
                      {formatTime(selectedAppointment.dateTime)}
                    </p>
                  </div>
                  {getStatusBadge(selectedAppointment.status)}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <section className="rounded-2xl border border-gray-100 p-4">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                      Mascota
                    </h3>
                    {selectedAppointment.pet.photoUrl && (
                      <img
                        src={selectedAppointment.pet.photoUrl}
                        alt={selectedAppointment.pet.name}
                        className="mb-3 h-28 w-full rounded-xl object-cover"
                      />
                    )}
                    <p className="text-sm font-bold text-gray-900">{selectedAppointment.pet.name}</p>
                    <p className="mt-1 text-xs text-gray-600">
                      {[selectedAppointment.pet.species, selectedAppointment.pet.breed]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {selectedAppointment.pet.weight !== null &&
                      selectedAppointment.pet.weight !== undefined && (
                        <p className="mt-1 text-xs text-gray-500">
                          Peso: {selectedAppointment.pet.weight} kg
                        </p>
                      )}
                    {selectedAppointment.pet.birthDate && (
                      <p className="mt-1 text-xs text-gray-500">
                        Nacimiento:{' '}
                        {new Date(selectedAppointment.pet.birthDate).toLocaleDateString('es-AR', {
                          timeZone: 'UTC',
                        })}
                      </p>
                    )}
                  </section>

                  <section className="rounded-2xl border border-gray-100 p-4">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                      Tutor / dueño
                    </h3>
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <UserRound className="h-4 w-4 shrink-0 text-petcare-green-500" />
                      <span>{selectedAppointment.user?.fullName || 'Nombre no disponible'}</span>
                    </div>
                    <div className="mb-2 flex items-center gap-2 text-xs text-gray-600">
                      <Mail className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="break-all">
                        {selectedAppointment.user?.email || 'Correo no disponible'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                      <span>{selectedAppointment.user?.phone || 'Teléfono no informado'}</span>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-gray-100 p-4 sm:col-span-2">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                      Servicio
                    </h3>
                    <p className="text-sm font-bold text-gray-900">{selectedAppointment.service.name}</p>
                    <p className="mt-1 text-xs text-gray-600">
                      {selectedAppointment.service.durationMinutes} min · $
                      {selectedAppointment.service.price}
                    </p>
                  </section>
                  {selectedAppointment.notes && (
                    <section className="rounded-2xl border border-gray-100 p-4 sm:col-span-2">
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                        Notas del turno
                      </h3>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-gray-700">
                        {selectedAppointment.notes}
                      </p>
                    </section>
                  )}
                </div>

                <div className="mt-5 flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={closeDetails}
                    className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-200"
                  >
                    Cerrar
                  </button>
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                    {selectedAppointment.status === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirmModal(selectedAppointment, 'CONFIRMED', 'Confirmar turno')
                        }
                        className="rounded-xl bg-[#E8F5E9] px-4 py-2.5 text-xs font-semibold text-petcare-green-500 hover:bg-emerald-100"
                      >
                        Confirmar
                      </button>
                    )}
                    {selectedAppointment.status === 'CONFIRMED' && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirmModal(
                            selectedAppointment,
                            'COMPLETED',
                            'Marcar como completado'
                          )
                        }
                        className="rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600"
                      >
                        Marcar completado
                      </button>
                    )}
                    {(selectedAppointment.status === 'PENDING' ||
                      selectedAppointment.status === 'CONFIRMED') && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirmModal(selectedAppointment, 'CANCELLED', 'Cancelar turno')
                        }
                        className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {showCreateModal && (
        <StaffAppointmentModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            void fetchAppointments();
          }}
        />
      )}
    </div>
  );
};