import React, { useEffect, useMemo, useState } from 'react';
import { Search, PawPrint, FilePlus2, Pencil, Eye, Plus } from 'lucide-react';
import { api } from '../../api/axios';
import type { MedicalRecord, Pet } from '../../types';
import { MedicalRecordModal } from '../../components/admin/MedicalRecordModal';
import { PatientDetailsModal } from '../../components/admin/PatientDetailsModal';
import { CreatePatientModal } from '../../components/admin/CreatePatientModal';
import { PetEditModal } from '../../components/pets/PetEditModal';

export const Patients: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [recordPet, setRecordPet] = useState<Pet | null>(null);
  const [recordToEdit, setRecordToEdit] = useState<MedicalRecord | null>(null);
  const [patientDetails, setPatientDetails] = useState<Pet | null>(null);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [showCreatePatient, setShowCreatePatient] = useState(false);
  const [recordsVersion, setRecordsVersion] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchPets = async () => {
    try {
      const res = await api.get<Pet[]>('/pets');
      setPets(res.data);
    } catch (err) {
      console.error('Error al cargar pacientes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, []);

  const filteredPets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pets;
    return pets.filter((pet) => {
      const owner = [pet.owner?.fullName, pet.owner?.email].filter(Boolean).join(' ').toLowerCase();
      return (
        pet.name.toLowerCase().includes(q) ||
        (pet.species || '').toLowerCase().includes(q) ||
        owner.includes(q)
      );
    });
  }, [pets, query]);

  return (
    <div>
      <header className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pacientes</h1>
            <p className="mt-0.5 text-xs text-gray-500">
              Busca mascotas y registra consultas, vacunas o tratamientos
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setShowCreatePatient(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600"
          >
            <Plus className="h-4 w-4" />
            Nuevo paciente
          </button>
        </div>
      </header>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs mb-5">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre de mascota, especie o tutor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-petcare-green-500"
          />
        </div>
      </div>

      {feedback && (
        <div className="mb-4 p-3 rounded-xl bg-[#E8F5E9] text-petcare-green-500 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
          <div className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
        </div>
      ) : filteredPets.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
          <PawPrint className="w-9 h-9 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-700">No se encontraron pacientes</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPets.map((pet) => {
            const ownerName = pet.owner?.fullName || pet.owner?.email;
            return (
              <div
                key={pet.id}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-gray-900 truncate">{pet.name}</h3>
                  <p className="text-xs text-gray-500 truncate">
                    {[pet.species, pet.breed].filter(Boolean).join(' • ') || 'Mascota'}
                  </p>
                  {ownerName && (
                    <p className="text-[11px] text-petcare-green-500 font-semibold mt-0.5 truncate">
                      Tutor: {ownerName}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setRecordPet(pet);
                      setRecordToEdit(null);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E8F5E9] px-3 py-2 text-xs font-semibold text-petcare-green-500 hover:bg-emerald-100"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    <span>Nuevo registro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatientDetails(pet)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Ver ficha</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPet(pet)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Editar datos</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MedicalRecordModal
        pet={recordPet}
        record={recordToEdit}
        onClose={() => {
          setRecordPet(null);
          setRecordToEdit(null);
        }}
        onSaved={() => {
          setFeedback('Registro clínico guardado correctamente.');
          setRecordsVersion((version) => version + 1);
        }}
      />
      <PatientDetailsModal
        pet={patientDetails}
        recordsVersion={recordsVersion}
        onClose={() => setPatientDetails(null)}
        onAddRecord={() => {
          if (!patientDetails) return;
          setRecordPet(patientDetails);
          setRecordToEdit(null);
        }}
        onEditRecord={(record) => {
          if (!patientDetails) return;
          setRecordPet(patientDetails);
          setRecordToEdit(record);
        }}
      />
      {showCreatePatient && (
        <CreatePatientModal
          onClose={() => setShowCreatePatient(false)}
          onCreated={(createdPet) => {
            setPets((currentPets) => [createdPet, ...currentPets]);
            setFeedback('Paciente registrado correctamente.');
          }}
        />
      )}
      <PetEditModal
        pet={editingPet}
        onClose={() => setEditingPet(null)}
        onSaved={(updatedPet) => {
          setPets((currentPets) =>
            currentPets.map((pet) =>
              pet.id === updatedPet.id ? { ...pet, ...updatedPet } : pet
            )
          );
          setFeedback('Datos de la mascota actualizados correctamente.');
        }}
      />
    </div>
  );
};