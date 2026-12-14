import React, { useEffect, useState } from 'react';
import { CheckCircle2, Search, UserRound, X } from 'lucide-react';
import { api } from '../../api/axios';
import { getLocalDateInputValue } from '../../utils/date';
import type {
  CreateStaffPatientInput,
  CreateStaffPatientResponse,
  PatientOwner,
  Pet,
} from '../../types';

interface Props {
  onClose: () => void;
  onCreated: (pet: Pet) => void;
}

export const CreatePatientModal: React.FC<Props> = ({ onClose, onCreated }) => {
  const [ownerMode, setOwnerMode] = useState<'existing' | 'new'>('existing');
  const [ownerSearch, setOwnerSearch] = useState('');
  const [owners, setOwners] = useState<PatientOwner[]>([]);
  const [selectedOwner, setSelectedOwner] = useState<PatientOwner | null>(null);
  const [searchingOwners, setSearchingOwners] = useState(false);
  const [ownerSearchError, setOwnerSearchError] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [weight, setWeight] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<CreateStaffPatientResponse | null>(null);

  useEffect(() => {
    const search = ownerSearch.trim();
    if (ownerMode !== 'existing' || search.length < 2 || selectedOwner) {
      setOwners([]);
      setSearchingOwners(false);
      setOwnerSearchError('');
      return;
    }

    let active = true;
    setOwners([]);
    const timer = window.setTimeout(async () => {
      setSearchingOwners(true);
      setOwnerSearchError('');
      try {
        const response = await api.get<PatientOwner[]>('/pets/owners', {
          params: { search },
        });
        if (active) setOwners(response.data);
      } catch (requestError: any) {
        if (active) {
          setOwnerSearchError(
            requestError?.response?.data?.error ||
              requestError?.response?.data?.message ||
              'No se pudo buscar al tutor.'
          );
        }
      } finally {
        if (active) setSearchingOwners(false);
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [ownerMode, ownerSearch, selectedOwner]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const parsedWeight = weight.trim() === '' ? null : Number(weight);
    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 0)) {
      setError('El peso debe ser un número mayor o igual a cero.');
      return;
    }
    if (ownerMode === 'existing' && !selectedOwner) {
      setError('Busca y selecciona un tutor existente.');
      return;
    }
    if (ownerMode === 'new' && (!fullName.trim() || !email.trim())) {
      setError('El nombre y el correo del nuevo tutor son obligatorios.');
      return;
    }

    const payload: CreateStaffPatientInput = {
      pet: {
        name: petName.trim(),
        species: species.trim(),
        breed: breed.trim() || null,
        birthDate: birthDate || null,
        weight: parsedWeight,
        photoUrl: null,
      },
    };
    if (ownerMode === 'existing' && selectedOwner) {
      payload.ownerId = selectedOwner.id;
    } else {
      payload.newOwner = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
      };
    }

    setSaving(true);
    try {
      const response = await api.post<CreateStaffPatientResponse>('/pets/staff', payload);
      setCreated(response.data);
      onCreated(response.data.pet);
    } catch (requestError: any) {
      setError(
        requestError?.response?.data?.error ||
          requestError?.response?.data?.message ||
          'No se pudo registrar el paciente.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:p-5"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-patient-title"
        className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="create-patient-title" className="text-lg font-bold text-gray-900">
              {created ? 'Paciente registrado' : 'Nuevo paciente'}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {created ? 'La mascota quedó vinculada al tutor indicado.' : 'Registra la mascota y sus datos de tutor.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {created ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl bg-[#E8F5E9] p-4 text-petcare-green-500">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold">Se creó la ficha de {created.pet.name}.</p>
                <p className="mt-1 text-xs">
                  Tutor: {created.owner.fullName} · {created.owner.email}
                </p>
              </div>
            </div>
            {created.temporaryPassword && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">Clave temporal del nuevo cliente</p>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  Esta clave se muestra solo ahora. Compártela directamente con el tutor mediante un canal seguro.
                </p>
                <input
                  type="text"
                  readOnly
                  value={created.temporaryPassword}
                  aria-label="Clave temporal"
                  onFocus={(event) => event.currentTarget.select()}
                  className="mt-3 w-full select-all rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-sm text-gray-800"
                />
              </div>
            )}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Tutor</h3>
              <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setOwnerMode('existing');
                    setError('');
                  }}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    ownerMode === 'existing' ? 'bg-white text-petcare-green-500 shadow-xs' : 'text-gray-500'
                  }`}
                >
                  Cuenta existente
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOwnerMode('new');
                    setError('');
                  }}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    ownerMode === 'new' ? 'bg-white text-petcare-green-500 shadow-xs' : 'text-gray-500'
                  }`}
                >
                  Crear cuenta cliente
                </button>
              </div>

              {ownerMode === 'existing' ? (
                <div>
                  {selectedOwner ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#C8E6C9] bg-[#E8F5E9] p-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <UserRound className="h-4 w-4 shrink-0 text-petcare-green-500" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-gray-800">{selectedOwner.fullName}</p>
                          <p className="truncate text-[11px] text-gray-600">{selectedOwner.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOwner(null);
                          setOwnerSearch('');
                        }}
                        className="shrink-0 text-xs font-semibold text-petcare-green-500 hover:underline"
                      >
                        Cambiar
                      </button>
                    </div>
                  ) : (
                    <>
                      <label className="relative block">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                          type="search"
                          value={ownerSearch}
                          onChange={(event) => setOwnerSearch(event.target.value)}
                          placeholder="Buscar por correo o nombre (mínimo 2 caracteres)"
                          className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-xs focus:border-petcare-green-500 focus:outline-none"
                        />
                      </label>
                      {searchingOwners && <p className="mt-2 text-xs text-gray-500">Buscando tutores...</p>}
                      {ownerSearchError && <p role="alert" className="mt-2 text-xs text-red-600">{ownerSearchError}</p>}
                      {ownerSearch.trim().length >= 2 && !searchingOwners && !ownerSearchError && owners.length === 0 && (
                        <p className="mt-2 text-xs text-gray-500">No se encontraron clientes con esa búsqueda.</p>
                      )}
                      {owners.length > 0 && (
                        <ul className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-gray-100">
                          {owners.map((owner) => (
                            <li key={owner.id}>
                              <button
                                type="button"
                                onClick={() => setSelectedOwner(owner)}
                                className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-[#F8FAF9]"
                              >
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-semibold text-gray-800">{owner.fullName}</span>
                                  <span className="block truncate text-[11px] text-gray-500">{owner.email}</span>
                                </span>
                                <span className="shrink-0 text-[11px] font-semibold text-petcare-green-500">Elegir</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-gray-700">
                    Nombre completo
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                    />
                  </label>
                  <label className="text-xs font-semibold text-gray-700">
                    Correo electrónico
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                    />
                  </label>
                  <label className="text-xs font-semibold text-gray-700 sm:col-span-2">
                    Teléfono (opcional)
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                    />
                  </label>
                </div>
              )}
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Mascota</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-gray-700">
                  Nombre
                  <input
                    type="text"
                    required
                    value={petName}
                    onChange={(event) => setPetName(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                  />
                </label>
                <label className="text-xs font-semibold text-gray-700">
                  Especie
                  <input
                    type="text"
                    required
                    value={species}
                    onChange={(event) => setSpecies(event.target.value)}
                    placeholder="Perro, gato..."
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                  />
                </label>
                <label className="text-xs font-semibold text-gray-700">
                  Raza (opcional)
                  <input
                    type="text"
                    value={breed}
                    onChange={(event) => setBreed(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                  />
                </label>
                <label className="text-xs font-semibold text-gray-700">
                  Fecha de nacimiento (opcional)
                  <input
                    type="date"
                    max={getLocalDateInputValue()}
                    value={birthDate}
                    onChange={(event) => setBirthDate(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none"
                  />
                </label>
                <label className="text-xs font-semibold text-gray-700 sm:col-span-2">
                  Peso en kg (opcional)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={weight}
                    onChange={(event) => setWeight(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-petcare-green-500 focus:outline-none sm:max-w-xs"
                  />
                </label>
              </div>
            </section>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-200 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-petcare-green-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-petcare-green-600 disabled:opacity-50"
              >
                {saving ? 'Registrando...' : 'Crear paciente'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
