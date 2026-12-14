import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { PawPrint, Calendar, User } from 'lucide-react';

export const ClientLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8FAF9]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-gray-100 bg-white md:flex md:flex-col">
        <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-petcare-green-500 text-white">
            <PawPrint className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-petcare-green-500">PetCare</span>
        </div>
        <nav className="space-y-2 p-4">
          <NavLink
            to="/app/mascotas"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                isActive ? 'bg-[#E8F5E9] text-petcare-green-500' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`
            }
          >
            <PawPrint className="h-5 w-5" />
            <span>Mis Mascotas</span>
          </NavLink>
          <NavLink
            to="/app/turnos"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                isActive ? 'bg-[#E8F5E9] text-petcare-green-500' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`
            }
          >
            <Calendar className="h-5 w-5" />
            <span>Mis Turnos</span>
          </NavLink>
          <NavLink
            to="/app/cuenta"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                isActive ? 'bg-[#E8F5E9] text-petcare-green-500' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`
            }
          >
            <User className="h-5 w-5" />
            <span>Mi Cuenta</span>
          </NavLink>
        </nav>
      </aside>

      <main className="min-w-0 pb-24 md:ml-64 md:pb-0">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-6">
          <Outlet />
        </div>
      </main>

      <nav className="fixed bottom-0 z-20 flex w-full items-center justify-around border-t border-gray-100 bg-white px-6 py-3 md:hidden">
        <NavLink
          to="/app/mascotas"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-xs font-medium transition-colors ${
              isActive ? 'text-petcare-green-500' : 'text-gray-400 hover:text-gray-600'
            }`
          }
        >
          <PawPrint className="h-5 w-5" />
          <span>Mis Mascotas</span>
        </NavLink>
        <NavLink
          to="/app/turnos"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-xs font-medium transition-colors ${
              isActive ? 'text-petcare-green-500' : 'text-gray-400 hover:text-gray-600'
            }`
          }
        >
          <Calendar className="h-5 w-5" />
          <span>Mis Turnos</span>
        </NavLink>
        <NavLink
          to="/app/cuenta"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-xs font-medium transition-colors ${
              isActive ? 'text-petcare-green-500' : 'text-gray-400 hover:text-gray-600'
            }`
          }
        >
          <User className="h-5 w-5" />
          <span>Mi Cuenta</span>
        </NavLink>
      </nav>
    </div>
  );
};
