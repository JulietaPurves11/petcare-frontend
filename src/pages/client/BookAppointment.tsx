import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../../api/axios';
import { Step1Service } from '../../components/booking/Step1Service';
import { Step2Pet } from '../../components/booking/Step2Pet';
import { Step3DateTime } from '../../components/booking/Step3DateTime';
import type { CreateAppointmentInput, Service, Pet } from '../../types';

export const BookAppointment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const requestedPetId = new URLSearchParams(location.search).get('petId');
  
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Estados de datos
  const [services, setServices] = useState<Service[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Selecciones del usuario
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedPetId, setSelectedPetId] = useState<string>('');
  const [loadingConfirm, setLoadingConfirm] = useState(false);
  const [error, setError] = useState<string>('');

  // Cargar servicios y mascotas al montar
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, petsRes] = await Promise.all([
          api.get<Service[]>('/services'),
          api.get<Pet[]>('/pets'),
        ]);

        setServices(servicesRes.data);
        setPets(petsRes.data);
      } catch (err) {
        console.error('Error al cargar datos para la reserva:', err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const preselectedPet = pets.find((pet) => pet.id === requestedPetId);
    setSelectedPetId(preselectedPet?.id ?? '');
  }, [requestedPetId, pets]);

  const handleConfirmAppointment = async (dateTime: string) => {
    if (!selectedService || !selectedPetId) return;
    setError('');
    setLoadingConfirm(true);

    try {
      const appointmentData: CreateAppointmentInput = {
        serviceId: selectedService.id,
        petId: selectedPetId,
        dateTime,
      };
      await api.post('/appointments', appointmentData);

      // Redirigir a Mis Turnos tras el éxito
      navigate('/app/turnos');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al confirmar el turno.');
      setLoadingConfirm(false);
    }
  };

  if (loadingData) {
    return <div className="p-8 text-center text-gray-500">Cargando opciones de reserva...</div>;
  }

  const currentPet = pets.find((p) => p.id === selectedPetId) || null;
  const hasPreselectedPet = Boolean(
    requestedPetId && pets.some((pet) => pet.id === requestedPetId)
  );
  const totalSteps = hasPreselectedPet ? 2 : 3;
  const displayedStep = hasPreselectedPet && step === 3 ? 2 : step;

  const handleBack = () => {
    if (step === 3) {
      setStep(hasPreselectedPet ? 1 : 2);
      return;
    }
    if (step === 2) {
      setStep(1);
      return;
    }

    navigate(hasPreselectedPet ? `/app/mascotas/${selectedPetId}` : '/app/mascotas');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col">
      {/* Barra superior con indicador de pasos */}
      <header className="flex items-center justify-between mb-6">
        <button
          onClick={handleBack}
          className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          Paso {displayedStep} de {totalSteps}
        </span>
        <div className="w-9" />
      </header>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-4 border border-red-100">
          {error}
        </div>
      )}

      {/* Renderizado condicional según el paso */}
      <div className="flex-1 flex flex-col">
        {step === 1 && (
          <Step1Service
            services={services}
            selectedServiceId={selectedService?.id || ''}
            onSelect={(service) => setSelectedService(service)}
            onNext={() => setStep(hasPreselectedPet ? 3 : 2)}
          />
        )}

        {step === 2 && (
          <Step2Pet
            pets={pets}
            selectedService={selectedService}
            selectedPetId={selectedPetId}
            onSelectPet={(id) => setSelectedPetId(id)}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            onAddPetRedirect={() => navigate('/app/mascotas/nueva')}
          />
        )}

        {step === 3 && (
          <Step3DateTime
            selectedService={selectedService}
            selectedPet={currentPet}
            onBack={() => setStep(hasPreselectedPet ? 1 : 2)}
            backLabel={hasPreselectedPet ? 'Cambiar servicio' : 'Cambiar mascota'}
            onConfirm={handleConfirmAppointment}
            loadingConfirm={loadingConfirm}
          />
        )}
      </div>
    </div>
  );
};
