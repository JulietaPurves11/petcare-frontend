import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Plus, ChevronRight, HeartHandshake } from 'lucide-react';
import { api } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import type { Pet, Appointment } from '../../types';
import { formatLocalTime, getAgeInYears } from '../../utils/date';

export const MyPets: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [nextAppointment, setNextAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [petsResult, appointmentsResult] = await Promise.allSettled([
          api.get<Pet[]>('/pets'),
          api.get<Appointment[]>('/appointments/my-appointments'),
        ]);

        // 1. Procesar mascotas
        if (petsResult.status === 'fulfilled') {
          setPets(petsResult.value.data);
        } else {
          console.error('Error al cargar mascotas:', petsResult.reason);
        }

        // 2. Procesar próximo turno
        if (appointmentsResult.status === 'fulfilled') {
          const upcoming = appointmentsResult.value.data
            .filter(
              (app: Appointment) =>
                (app.status === 'PENDING' || app.status === 'CONFIRMED') &&
                new Date(app.dateTime) >= new Date()
            )
            .sort(
              (a: Appointment, b: Appointment) =>
                new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
            );

          if (upcoming.length > 0) {
            setNextAppointment(upcoming[0]);
          }
        } else {
          console.error('Error al cargar turnos:', appointmentsResult.reason);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Obtener solo el primer nombre para el saludo cálido
  const firstName = user?.fullName.split(' ')[0] || 'Cliente';

  return (
    <div>
      {/* Header superior */}
      <header className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-1.5">
            Hola, {firstName} <span>☀️</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Qué bueno cuidar juntos.</p>
        </div>
        <button className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 shadow-xs">
          <Bell className="w-5 h-5" />
        </button>
      </header>

      {/* Sección Mis Mascotas */}
      <section className="mb-7">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-gray-900">Mis Mascotas</h2>
          <span className="text-xs text-gray-400 font-medium">
            {pets.length} {pets.length === 1 ? 'mascota' : 'mascotas'}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-44 bg-gray-100 rounded-2xl animate-pulse" />
            <div className="h-44 bg-gray-100 rounded-2xl animate-pulse" />
          </div>
        ) : pets.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-6 text-center">
            <p className="text-sm text-gray-600 font-medium mb-1">Aún no registraste mascotas</p>
            <p className="text-xs text-gray-400">Agrega a tu compañero para llevar su carnet digital.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pets.map((pet) => (
              <div
                key={pet.id}
                onClick={() => navigate(`/app/mascotas/${pet.id}`)}
                className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs cursor-pointer hover:border-petcare-green-500 transition-all"
              >
                {/* Avatar / Imagen de la mascota */}
                <div className="w-full h-24 rounded-xl bg-[#E8F5E9] mb-2.5 flex items-center justify-center overflow-hidden">
                  {pet.photoUrl ? (
                    <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">
                      {pet.species.toLowerCase().includes('gato') ? '🐱' : '🐶'}
                    </span>
                  )}
                </div>

                {/* Datos de la mascota */}
                <div className="flex justify-between items-baseline">
                  <h3 className="font-bold text-gray-900 text-sm truncate">{pet.name}</h3>
                  {getAgeInYears(pet.birthDate) !== undefined && (
                    <span className="text-[11px] text-gray-400">{getAgeInYears(pet.birthDate)} años</span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 truncate mb-2">
                  {pet.breed || pet.species}
                </p>

                {/* Etiqueta de estado */}
                <span className="inline-block bg-petcare-green-50 text-petcare-green-500 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                  Carnet activo
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sección Tu próximo turno */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-bold text-gray-900">Tu próximo turno</h2>
          <Link to="/app/turnos" className="text-xs font-semibold text-petcare-green-500 hover:underline">
            Ver todos
          </Link>
        </div>

        {nextAppointment ? (
          <div
            onClick={() => navigate('/app/turnos')}
            className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-petcare-green-500 transition-colors"
          >
            {/* Caja de fecha */}
            <div className="bg-petcare-green-50 text-petcare-green-500 rounded-xl w-12 h-14 flex flex-col items-center justify-center shrink-0">
              <span className="text-[10px] font-bold uppercase">
                {new Date(nextAppointment.dateTime).toLocaleDateString('es-AR', {
                  month: 'short',
                })}
              </span>
              <span className="text-lg font-extrabold leading-none mt-0.5">
                {new Date(nextAppointment.dateTime).toLocaleDateString('es-AR', {
                  day: 'numeric',
                })}
              </span>
            </div>

            {/* Detalle del turno */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-gray-900 truncate">
                {nextAppointment.service.name} · {nextAppointment.pet.name}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {formatLocalTime(nextAppointment.dateTime)}
              </p>
            </div>

            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
            <p className="text-xs text-gray-500">No tienes turnos programados próximamente.</p>
          </div>
        )}
      </section>

      {/* Frase motivacional */}
      <div className="bg-white rounded-xl p-3 border border-gray-100 flex items-center gap-2.5 mb-6">
        <HeartHandshake className="w-4 h-4 text-petcare-green-500 shrink-0" />
        <p className="text-[11px] text-gray-600">
          Un pequeño control hoy, mucha tranquilidad mañana.
        </p>
      </div>

      {/* Botón Agregar Mascota */}
      <div className="flex justify-end">
        <Link
          to="/app/mascotas/nueva"
          className="inline-flex items-center gap-2 bg-petcare-green-500 text-white px-5 py-3.5 rounded-full font-semibold text-sm shadow-md hover:bg-petcare-green-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Mascota</span>
        </Link>
      </div>
    </div>
  );
};