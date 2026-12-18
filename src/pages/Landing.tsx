import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ClipboardPlus,
  Heart,
  Mail,
  PawPrint,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: CalendarDays,
    title: 'Turnos online',
    description: 'Encuentra horarios disponibles y agenda en pocos pasos.',
  },
  {
    icon: ClipboardPlus,
    title: 'Carnet digital',
    description: 'Vacunas e historial clínico de tus mascotas, siempre a mano.',
  },
  {
    icon: Mail,
    title: 'Recordatorios por correo',
    description: 'Recibe confirmaciones y novedades importantes de tus turnos.',
  },
];

export const Landing: React.FC = () => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Cargando...</div>;
  }

  if (token) {
    if (user?.role === 'ADMIN' || user?.role === 'VET') {
      return <Navigate to="/admin/agenda" replace />;
    }
    if (user?.role === 'CLIENT') {
      return <Navigate to="/app/mascotas" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#F8FAF9] text-gray-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" aria-label="PetCare inicio" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1B5E4B] text-white">
            <PawPrint className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-[#1B5E4B]">PetCare</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-xl px-3 py-2 text-sm font-semibold text-[#1B5E4B] transition-colors hover:bg-[#E8F5E9]"
          >
            Iniciar sesión
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-[#1B5E4B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#154A3B]"
          >
            Registrarse
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D5E9DE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B5E4B] shadow-sm">
              <Heart className="h-3.5 w-3.5 fill-[#1B5E4B]" />
              Cuidado simple, en un solo lugar
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Su bienestar,
              <span className="block text-[#1B5E4B]">cerca de ti.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
              PetCare te ayuda a gestionar turnos veterinarios, consultar el carnet de vacunación
              digital y mantener el historial clínico de tus mascotas siempre organizado.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B5E4B] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#154A3B]"
              >
                Iniciar sesión
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-xl border border-[#1B5E4B]/25 bg-white px-6 py-3.5 text-sm font-semibold text-[#1B5E4B] transition-colors hover:bg-[#E8F5E9]"
              >
                Registrarse
              </Link>
            </div>
            <p className="mt-4 text-xs text-gray-400">
              Más tranquilidad para ti. Más salud para ellos.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-10 -top-8 h-40 w-40 rounded-full bg-[#E8F5E9] blur-2xl" />
            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-[#D9EEE2] blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white bg-[#E8F5E9] p-5 shadow-sm sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1B5E4B]/65">
                    Su cuidado, organizado
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-[#1B5E4B]">Todo en un lugar</h2>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  🐾
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#1B5E4B]">
                    <CalendarDays className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-800">Próximo turno</p>
                    <p className="mt-0.5 text-xs text-gray-500">Agenda clara y sencilla</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#1B5E4B]" />
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#1B5E4B]">
                    <ClipboardPlus className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-800">Carnet e historial</p>
                    <p className="mt-0.5 text-xs text-gray-500">La información de salud a mano</p>
                  </div>
                  <Heart className="h-4 w-4 fill-[#1B5E4B] text-[#1B5E4B]" />
                </div>
              </div>
              <p className="mt-5 text-center text-xs font-medium text-[#1B5E4B]/75">
                Para cada etapa de su vida.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-gray-100 bg-white/70">
          <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="mb-7 max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E4B]">
                PetCare contigo
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Lo importante, más fácil.
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#1B5E4B]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-sm font-bold text-gray-900">{feature.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-gray-400 sm:flex-row sm:px-8">
        <span className="font-semibold text-[#1B5E4B]">PetCare</span>
        <span>Más tranquilidad para ti. Más salud para ellos.</span>
      </footer>
    </div>
  );
};
