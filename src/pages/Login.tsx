import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, Heart } from 'lucide-react';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { AuthResponse } from '../types';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post<AuthResponse>('/auth/login', { email, password });
      const { token, user } = response.data;
      
      login(token, user);

      // Redirección inteligente según el rol del usuario
      if (user.role === 'ADMIN' || user.role === 'VET') {
        navigate('/admin/agenda');
      } else {
        navigate('/app/mascotas');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al iniciar sesión. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-gray-500 transition-colors hover:text-[#1B5E4B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
          <Link to="/" aria-label="PetCare inicio" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B5E4B] text-white">
              🐾
            </span>
            <span className="text-xl font-bold text-[#1B5E4B]">petcare</span>
          </Link>
        </div>

        {/* Hero Card / Ilustración */}
        <div className="bg-[#E8F5E9] rounded-2xl p-4 mb-6 relative overflow-hidden flex items-center justify-center min-h-[160px]">
          <div className="text-center z-10">
            <span className="text-5xl">🐶🐱</span>
          </div>
        </div>

        {/* Textos */}
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Su bienestar, cerca.</h1>
        <p className="text-gray-500 text-sm mb-6">Todo su cuidado, en un solo lugar.</p>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-4 border border-red-100">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="Ingresa tu contraseña"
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
          </div>

          <div className="text-right">
            <Link to="/recuperar-contrasena" className="text-xs font-semibold text-[#1B5E4B] hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1B5E4B] text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-[#154A3B] transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'Cargando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-3">
          <Link
            to="/register"
            className="block text-center w-full bg-white border border-[#1B5E4B] text-[#1B5E4B] py-3.5 rounded-xl font-semibold text-sm hover:bg-emerald-50 transition-colors"
          >
            Registrarse
          </Link>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-center gap-1.5 mt-6 text-gray-400 text-xs">
          <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
          <span>Más tranquilidad para ti. Más salud para ellos.</span>
        </div>

      </div>
    </div>
  );
};