import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Clock, Stethoscope } from 'lucide-react';
import axios from 'axios';
import { api } from '../../api/axios';
import type { Service } from '../../types';
import { ServiceFormModal } from '../../components/admin/ServiceFormModal';

export const Services: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadServices = async () => {
    try {
      const res = await api.get<Service[]>('/services');
      setServices(res.data);
    } catch (err) {
      console.error('Error al cargar servicios:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleCreateClick = () => {
    setEditingService(null);
    setModalOpen(true);
  };

  const handleEditClick = (service: Service) => {
    setEditingService(service);
    setModalOpen(true);
  };

  const handleToggleActive = async (service: Service) => {
    try {
      setError(null);
      await api.patch(`/services/${service.id}`, { isActive: !service.isActive });
      await loadServices();
    } catch (err: unknown) {
      console.error('Error al actualizar disponibilidad del servicio:', err);
      const apiError = axios.isAxiosError<{ error?: unknown; message?: unknown }>(err)
        ? err.response?.data?.error ?? err.response?.data?.message
        : undefined;
      setError(
        typeof apiError === 'string'
          ? apiError
          : 'No se pudo actualizar la disponibilidad del servicio.'
      );
    }
  };

  return (
    <div>
      <header className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Servicios Clínicos</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Gestiona consultas, precios y duración de turnos
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateClick}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-petcare-green-500 text-white hover:bg-petcare-green-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo servicio</span>
        </button>
      </header>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
          <div className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
          <Stethoscope className="w-9 h-9 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-700">No hay servicios cargados</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => {
            const isActive = service.isActive;

            return (
              <div
                key={service.id}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex flex-col justify-between"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">{service.name}</h3>
                    {service.description && (
                      <p className="text-xs text-gray-500 mt-1">{service.description}</p>
                    )}
                  </div>
                  <span className="text-sm font-bold text-petcare-green-500 shrink-0">
                    ${service.price}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {service.durationMinutes} min
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(service)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        isActive
                          ? 'bg-[#E8F5E9] text-petcare-green-500'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {isActive ? 'Activo' : 'Inactivo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditClick(service)}
                      className="p-1.5 text-gray-500 hover:text-petcare-green-500 hover:bg-gray-50 rounded-lg"
                      title="Editar servicio"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ServiceFormModal
        isOpen={modalOpen}
        serviceToEdit={editingService}
        onClose={() => setModalOpen(false)}
        onSaved={loadServices}
      />
    </div>
  );
};