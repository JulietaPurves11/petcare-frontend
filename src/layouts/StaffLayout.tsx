import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Calendar, Stethoscope, PawPrint, User, Users, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const StaffLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/admin/agenda', label: 'Agenda', icon: Calendar },
    { to: '/admin/pacientes', label: 'Pacientes', icon: PawPrint },
    ...(user?.role === 'ADMIN'
      ? [
          { to: '/admin/servicios', label: 'Servicios', icon: Stethoscope },
          { to: '/admin/veterinarios', label: 'Veterinarios', icon: Users },
        ]
      : []),
    { to: '/admin/cuenta', label: 'Mi Perfil', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white border-r border-gray-100 px-4 py-6 justify-between">
        <div>
          <div className="flex items-center gap-2.5 px-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-petcare-green-500 text-white flex items-center justify-center font-bold text-lg">
              P
            </div>
            <div>
              <span className="font-bold text-gray-900 text-base block leading-tight">
                PetCare
              </span>
              <span className="text-[11px] font-semibold text-petcare-green-500 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {user?.role === 'ADMIN' ? 'Administración' : 'Portal Veterinario'}
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#E8F5E9] text-petcare-green-500'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <div className="px-3 mb-3">
            <p className="text-xs font-bold text-gray-900 truncate">{user?.fullName || user?.email}</p>
            <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Header Móvil */}
      <header className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-petcare-green-500 text-white flex items-center justify-center font-bold text-sm">
            P
          </div>
          <div>
            <span className="font-bold text-gray-900 text-sm block leading-none">PetCare</span>
            <span className="text-[10px] font-semibold text-petcare-green-500">
              {user?.role === 'ADMIN' ? 'Admin' : 'Veterinario'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
          title="Cerrar sesión"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6">
          <Outlet />
        </div>
      </main>

      {/* Navegación Inferior Móvil */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex justify-around py-2 z-20">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-semibold ${
                  isActive                   ? 'text-petcare-green-500' : 'text-gray-400'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};