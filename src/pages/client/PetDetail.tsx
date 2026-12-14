import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Calendar, FileText, Pencil } from 'lucide-react';
import { api } from '../../api/axios';
import type { Pet, MedicalRecord } from '../../types';
import { getAgeInYears } from '../../utils/date';
import { PetEditModal } from '../../components/pets/PetEditModal';

const recordTypeLabels: Record<MedicalRecord['type'], string> = {
  VACCINE: 'Vacuna',
  DEWORMING: 'Desparasitación',
  CONSULTATION: 'Consulta',
  SURGERY: 'Cirugía',
};

export const PetDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [pet, setPet] = useState<Pet | null>(null);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'vacunas' | 'historial'>('vacunas');
  const [editingPet, setEditingPet] = useState(false);

  useEffect(() => {
    const fetchPetDetails = async () => {
      try {
        const [petRes, recordsRes] = await Promise.all([
          api.get<Pet>(`/pets/${id}`),
          api.get<MedicalRecord[]>(`/medical-records/pet/${id}`),
        ]);
        setPet(petRes.data);
        setMedicalRecords(recordsRes.data);
      } catch (error) {
        console.error('Error al cargar detalles de la mascota:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPetDetails();
  }, [id]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Cargando carnet digital...</div>;
  }

  if (!pet) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-600 mb-4">No se encontró la mascota.</p>
        <button
          onClick={() => navigate('/app/mascotas')}
          className="bg-petcare-green-500 text-white px-4 py-2 rounded-xl text-sm"
        >
          Volver a Mis Mascotas
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header con botón volver */}
      <header className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/app/mascotas')}
          className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-gray-900">Perfil de Mascota</h1>
        <button
          type="button"
          onClick={() => setEditingPet(true)}
          aria-label="Editar mascota"
          title="Editar mascota"
          className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-petcare-green-500 hover:bg-[#E8F5E9]"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </header>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
        <div>
          {/* Info principal de la mascota */}
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-[#E8F5E9] flex items-center justify-center overflow-hidden shrink-0">
              {pet.photoUrl ? (
                <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl">
                  {pet.species.toLowerCase().includes('gato') ? '🐱' : '🐶'}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{pet.name}</h2>
              <p className="text-xs text-gray-500">
                {pet.breed || pet.species} · {getAgeInYears(pet.birthDate) !== undefined ? `${getAgeInYears(pet.birthDate)} años` : ''} {pet.weight !== null ? `· ${pet.weight} kg` : ''}
              </p>
            </div>
          </div>

          {/* Carnet Digital Card (Estilo Figma) */}
          <div className="bg-petcare-green-500 text-white rounded-2xl p-5 mb-6 relative overflow-hidden shadow-md">
            <div className="absolute right-3 top-3 opacity-10">
              <ShieldCheck className="w-24 h-24" />
            </div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div>
                <span className="text-[10px] tracking-wider uppercase font-semibold text-emerald-200 block mb-0.5">
                  Carnet Digital
                </span>
                <h3 className="text-lg font-bold">
                  {pet.name} · <span className="font-mono text-xs text-emerald-200">#VT-{pet.id.slice(0, 6)}</span>
                </h3>
              </div>
              <ShieldCheck className="w-6 h-6 text-emerald-200" />
            </div>
            <p className="text-xs text-emerald-100 relative z-10">
              Historial verificado por la Red PetCare. Tu carnet está siempre actualizado.
            </p>
          </div>
        </div>

        <section>
          {/* Solapas / Tabs */}
          <div className="flex border-b border-gray-200 mb-4">
            <button
              onClick={() => setActiveTab('vacunas')}
              className={`flex-1 pb-3 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'vacunas'
                  ? 'border-petcare-green-500 text-petcare-green-500'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Historial Médico y Vacunas
            </button>
          </div>

          {/* Contenido de la solapa */}
          {activeTab === 'vacunas' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Registros clínicos</h3>
                <span className="text-xs text-gray-400">{medicalRecords.length} registros</span>
              </div>

              {medicalRecords.length === 0 ? (
                <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center">
                  <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Aún no hay registros médicos cargados para esta mascota.</p>
                </div>
              ) : (
                medicalRecords.map((record) => (
                  <div key={record.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{record.title}</h4>
                        <p className="text-[11px] text-gray-500">{recordTypeLabels[record.type]}</p>
                      </div>
                      <span className="text-[10px] font-medium text-gray-400 bg-gray-50 px-2 py-0.5 rounded-md">
                        {new Date(record.appliedDate).toLocaleDateString('es-AR', { timeZone: 'UTC' })}
                      </span>
                    </div>
                    {record.notes && (
                      <p className="text-xs text-gray-600 mb-2">
                        <strong className="text-gray-700">Notas:</strong> {record.notes}
                      </p>
                    )}
                    {record.veterinarian && (
                      <p className="text-[11px] text-petcare-green-500 font-medium">
                        Atendido por: {record.veterinarian}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>

      {/* Botón Reservar Turno */}
      <div className="mt-8">
        <button
          onClick={() => navigate(`/app/reservar?petId=${pet.id}`)}
          className="w-full bg-petcare-green-500 text-white py-3.5 rounded-xl font-semibold text-sm shadow-md hover:bg-petcare-green-600 transition-colors flex items-center justify-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          <span>Reservar Turno</span>
        </button>
      </div>

      <PetEditModal
        pet={editingPet ? pet : null}
        onClose={() => setEditingPet(false)}
        onSaved={setPet}
      />
    </div>
  );
};