import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Shield, LogOut, PawPrint, Calendar, Save } from 'lucide-react';
import axios from 'axios';
import { api } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import type { User as UserProfile } from '../../types';

export const MyAccount: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [phoneSaved, setPhoneSaved] = useState(false);

  useEffect(() => {
    setPhone(user?.phone || '');
  }, [user?.phone]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePhoneSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPhoneError('');
    setPhoneSaved(false);

    const normalizedPhone = phone.trim();
    const digitCount = normalizedPhone.replace(/\D/g, '').length;
    if (
      normalizedPhone &&
      (normalizedPhone.length > 25 ||
        !/^\+?[0-9\s().-]+$/.test(normalizedPhone) ||
        digitCount < 7 ||
        digitCount > 15)
    ) {
      setPhoneError('Ingresa un teléfono válido con entre 7 y 15 dígitos.');
      return;
    }

    setSavingPhone(true);
    try {
      const response = await api.patch<UserProfile>('/auth/me', {
        phone: normalizedPhone || null,
      });
      updateUser(response.data);
      setPhoneSaved(true);
    } catch (requestError: unknown) {
      const apiError = axios.isAxiosError<{ error?: unknown; message?: unknown }>(requestError)
        ? requestError.response?.data?.error ?? requestError.response?.data?.message
        : undefined;
      setPhoneError(
        typeof apiError === 'string' ? apiError : 'No se pudo actualizar el teléfono.'
      );
    } finally {
      setSavingPhone(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mi Cuenta</h1>
        <p className="text-xs text-gray-500 mt-0.5">Información de tu perfil y sesión</p>
      </header>

      {/* Tarjeta de perfil principal */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs flex items-center gap-4 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-[#E8F5E9] text-petcare-green-500 flex items-center justify-center font-bold text-xl shrink-0">
          {user.fullName ? user.fullName.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-gray-900 truncate">{user.fullName}</h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#E8F5E9] text-petcare-green-500 px-2.5 py-0.5 rounded-full mt-1">
            <Shield className="w-3 h-3" />
            {user.role === 'CLIENT' ? 'Cliente PetCare' : user.role}
          </span>
        </div>
      </div>

      {/* Datos de contacto */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3.5 mb-5">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Datos personales</h3>

        <div className="flex items-center gap-3 text-sm">
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400">Correo electrónico</p>
            <p className="text-xs font-semibold text-gray-800 truncate">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handlePhoneSubmit} className="border-t border-gray-50 pt-3.5">
          <label className="mb-1.5 block text-[11px] text-gray-400" htmlFor="account-phone">
            Teléfono
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                id="account-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setPhoneSaved(false);
                }}
                placeholder="Ej: +54 11 1234 5678"
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-xs font-medium text-gray-800 focus:border-petcare-green-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingPhone}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {savingPhone ? 'Guardando...' : 'Guardar teléfono'}
            </button>
          </div>
          {phoneError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">{phoneError}</p>
          )}
          {phoneSaved && (
            <p role="status" className="mt-2 text-xs font-medium text-petcare-green-500">
              Perfil actualizado correctamente.
            </p>
          )}
        </form>
      </div>

      {/* Accesos rápidos */}
      <div className="bg-white rounded-2xl p-2 border border-gray-100 shadow-xs mb-6">
        <button
          type="button"
          onClick={() => navigate('/app/mascotas')}
          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <PawPrint className="w-4 h-4 text-petcare-green-500" />
            <span className="text-xs font-semibold text-gray-700">Mis Mascotas</span>
          </div>
          <span className="text-xs text-gray-400">→</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/app/turnos')}
          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors text-left border-t border-gray-50"
        >
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-petcare-green-500" />
            <span className="text-xs font-semibold text-gray-700">Historial de Turnos</span>
          </div>
          <span className="text-xs text-gray-400">→</span>
        </button>
      </div>

      {/* Botón Cerrar Sesión */}
      <button
        type="button"
        onClick={handleLogout}
        className="w-full py-3.5 rounded-xl border border-red-200 bg-red-50 text-red-600 font-semibold text-xs hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        <span>Cerrar sesión</span>
      </button>
    </div>
  );
};