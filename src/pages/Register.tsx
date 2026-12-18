import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, ArrowLeft, PawPrint } from 'lucide-react';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { AuthResponse } from '../types';

export const Register: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError('Debes aceptar los Términos y Condiciones.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await api.post<AuthResponse>('/auth/register', {
        fullName,
        email,
        password,
      });

      const { token, user } = response.data;
      login(token, user);
      navigate('/app/mascotas');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al registrar la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative">
        
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-gray-500 transition-colors hover:text-[#1B5E4B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
          <Link to="/" aria-label="PetCare inicio" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B5E4B] text-white">
              <PawPrint className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold text-[#1B5E4B]">PetCare</span>
          </Link>
        </div>

        {/* Encabezado */}
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Un buen comienzo.</h1>
        <p className="text-gray-500 text-sm mb-4">Crea tu cuenta y cuida de quienes más quieres.</p>

        {/* Banner informativo */}
        <div className="bg-[#E8F5E9] rounded-2xl p-4 mb-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#1B5E4B]">
            🐾
          </div>
          <p className="text-xs font-medium text-[#1B5E4B]">
            Sus vacunas, sus turnos y su historia. Siempre contigo.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-4 border border-red-100">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre</label>
            <div className="relative">
              <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="Tu nombre y apellido"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1B5E4B] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1B5E4B] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Contraseña</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Crea una contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1B5E4B] text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Al menos 8 caracteres, una letra y un número.</p>
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <input
              type="checkbox"
              id="terms"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 rounded text-[#1B5E4B] focus:ring-[#1B5E4B]"
            />
            <label htmlFor="terms" className="text-xs text-gray-600 leading-tight">
              Acepto los <span className="font-semibold text-[#1B5E4B]">Términos y Condiciones</span> y la <span className="font-semibold text-[#1B5E4B]">Política de Privacidad</span>.
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1B5E4B] text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-[#154A3B] transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-500 mt-6">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login" className="font-bold text-[#1B5E4B] hover:underline">
            Iniciar Sesión
          </Link>
        </p>

      </div>
    </div>
  );
};