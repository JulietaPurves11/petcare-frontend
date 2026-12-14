import React, { useEffect, useState } from 'react';
import { CalendarDays, FileText, Mail, PawPrint, Pencil, Phone, Plus, UserRound, X } from 'lucide-react';
import { api } from '../../api/axios';
import { getAgeInYears } from '../../utils/date';
import type { MedicalRecord, Pet } from '../../types';

interface Props {
  pet: Pet | null;
  recordsVersion: number;
  onClose: () => void;
  onAddRecord: () => void;
  onEditRecord: (record: MedicalRecord) => void;
}

const recordTypeLabels: Record<MedicalRecord['type'], string> = {
  VACCINE: 'Vacuna',
  DEWORMING: 'Desparasitación',
  CONSULTATION: 'Consulta',
  SURGERY: 'Cirugía',
};

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Fecha no disponible'
    : date.toLocaleDateString('es-AR', { timeZone: 'UTC' });
};

const Detail: React.FC<{ label: string; value?: string | number | null }> = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-medium text-gray-500">{label}</p>
    <p className="mt-0.5 break-words text-sm font-semibold text-gray-800">
      {value === null || value === undefined || value === '' ? 'No informado' : value}
    </p>
  </div>
);

export const PatientDetailsModal: React.FC<Props> = ({
  pet,
  recordsVersion,
  onClose,
  onAddRecord,
  onEditRecord,
}) => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!pet) return;

    let active = true;
    setLoading(true);
    setError('');
    setRecords([]);
    api
      .get<MedicalRecord[]>(`/medical-records/pet/${pet.id}`)
      .then(({ data }) => {
        if (active) {
          setRecords(
            [...data].sort(
              (first, second) =>
                new Date(second.appliedDate).getTime() - new Date(first.appliedDate).getTime()
            )
          );
        }
      })
      .catch((requestError: any) => {
        if (active) {
          setError(
            requestError?.response?.data?.error ||
              requestError?.response?.data?.message ||
              'No se pudo cargar el historial médico.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pet, recordsVersion]);

  if (!pet) return null;

  const age = getAgeInYears(pet.birthDate);
  const ageLabel = age === undefined ? undefined : `${age} ${age === 1 ? 'año' : 'años'}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="patient-details-title"
        className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/60 bg-[#F8FAF9] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-petcare-green-500">
              <PawPrint className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 id="patient-details-title" className="truncate text-lg font-bold text-gray-900">
                Ficha de {pet.name}
              </h2>
              <p className="text-xs text-gray-500">Datos del paciente e historial médico</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="space-y-4">
            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <PawPrint className="h-4 w-4 text-petcare-green-500" />
                <h3 className="text-sm font-bold text-gray-900">Datos del paciente</h3>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                <Detail label="Nombre" value={pet.name} />
                <Detail label="Especie" value={pet.species} />
                <Detail label="Raza" value={pet.breed} />
                <Detail label="Edad" value={ageLabel} />
                <Detail label="Fecha de nacimiento" value={pet.birthDate ? formatDate(pet.birthDate) : null} />
                <Detail label="Peso" value={pet.weight === null ? null : `${pet.weight} kg`} />
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <UserRound className="h-4 w-4 text-petcare-green-500" />
                <h3 className="text-sm font-bold text-gray-900">Datos del tutor</h3>
              </div>
              <div className="space-y-3">
                <Detail label="Nombre completo" value={pet.owner?.fullName} />
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-gray-500">Correo electrónico</p>
                    {pet.owner?.email ? (
                      <a
                        href={`mailto:${pet.owner.email}`}
                        className="mt-0.5 block break-all text-sm font-semibold text-petcare-green-500 hover:underline"
                      >
                        {pet.owner.email}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-semibold text-gray-800">No informado</p>
                    )}
                  </div>
                </div>
                {pet.owner?.phone && (
                  <div className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-gray-500">Teléfono</p>
                      <a
                        href={`tel:${pet.owner.phone}`}
                        className="mt-0.5 block text-sm font-semibold text-petcare-green-500 hover:underline"
                      >
                        {pet.owner.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-petcare-green-500" />
                <h3 className="text-sm font-bold text-gray-900">Historial médico</h3>
              </div>
              <button
                type="button"
                onClick={onAddRecord}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#E8F5E9] px-3 py-2 text-xs font-semibold text-petcare-green-500 hover:bg-emerald-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Nuevo registro
              </button>
            </div>

            {error && (
              <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-600">
                {error}
              </p>
            )}
            {loading ? (
              <div className="space-y-3">
                <div className="h-20 animate-pulse rounded-xl bg-gray-100" />
                <div className="h-20 animate-pulse rounded-xl bg-gray-100" />
              </div>
            ) : records.length === 0 && !error ? (
              <div className="rounded-xl border border-dashed border-gray-200 px-4 py-10 text-center">
                <CalendarDays className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                <p className="text-sm font-semibold text-gray-700">Sin registros médicos</p>
                <p className="mt-1 text-xs text-gray-500">El historial de este paciente aparecerá aquí.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <article key={record.id} className="rounded-xl border border-gray-100 bg-[#F8FAF9] p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#E8F5E9] px-2.5 py-1 text-[10px] font-bold text-petcare-green-500">
                            {recordTypeLabels[record.type]}
                          </span>
                          <span className="text-[11px] font-medium text-gray-500">
                            {formatDate(record.appliedDate)}
                          </span>
                        </div>
                        <h4 className="break-words text-sm font-bold text-gray-900">{record.title}</h4>
                        {record.veterinarian && (
                          <p className="mt-1 text-xs text-gray-600">Profesional: {record.veterinarian}</p>
                        )}
                        {record.dueDate && (
                          <p className="mt-1 text-xs text-gray-600">
                            Próxima fecha: {formatDate(record.dueDate)}
                          </p>
                        )}
                        {record.notes && (
                          <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-gray-600">
                            {record.notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onEditRecord(record)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-gray-600 hover:border-petcare-green-500 hover:text-petcare-green-500"
                      >
                        <Pencil className="h-3 w-3" />
                        Editar
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
};
