import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, LogOut, Mail, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

const roleLabels: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  VET: 'Veterinario',
  CLIENT: 'Cliente',
};

export const StaffProfile: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="mt-0.5 text-xs text-gray-500">Información de tu perfil profesional</p>
      </header>

      <section className="mb-5 flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-xl font-bold text-petcare-green-500">
          {user.fullName ? user.fullName.charAt(0).toUpperCase() : <User className="h-6 w-6" />}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-gray-900">{user.fullName}</h2>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E8F5E9] px-2.5 py-0.5 text-[11px] font-semibold text-petcare-green-500">
            <Shield className="h-3 w-3" />
            {roleLabels[user.role]}
          </span>
        </div>
      </section>

      <section className="mb-6 space-y-3.5 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Información profesional
        </h3>

        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
            <Mail className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400">Correo electrónico</p>
            <p className="truncate text-xs font-semibold text-gray-800">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400">Clínica / espacio de trabajo</p>
            <p className="text-xs font-semibold text-gray-800">Clínica PetCare Central</p>
            <p className="text-[11px] text-gray-500">Red Veterinaria Asociada</p>
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100"
      >
        <LogOut className="h-4 w-4" />
        <span>Cerrar sesión</span>
      </button>
    </div>
  );
};
