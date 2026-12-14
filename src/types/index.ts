export type UserRole = 'CLIENT' | 'VET' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface Veterinarian {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: 'VET';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  birthDate: string | null;
  weight: number | null;
  photoUrl: string | null;
  ownerId: string;
  owner?: {
    fullName: string;
    email: string;
    phone?: string | null;
  };
  createdAt: string;
  updatedAt: string;
  medicalRecords?: MedicalRecord[];
}

export interface CreatePetInput {
  name: string;
  species: string;
  breed?: string;
  birthDate?: string;
  weight?: number;
  photoUrl?: string;
}

export interface PatientOwner {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
}

export interface CreateStaffPatientInput {
  ownerId?: string;
  newOwner?: {
    fullName: string;
    email: string;
    phone?: string | null;
  };
  pet: {
    name: string;
    species: string;
    breed: string | null;
    birthDate: string | null;
    weight: number | null;
    photoUrl: string | null;
  };
}

export interface CreateStaffPatientResponse {
  pet: Pet;
  owner: PatientOwner;
  temporaryPassword: string | null;
}

export interface UpdatePetInput {
  name: string;
  species: string;
  breed: string | null;
  birthDate: string | null;
  weight: number | null;
  photoUrl: string | null;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Appointment {
  id: string;
  dateTime: string;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  petId: string;
  serviceId: string;
  pet: {
    name: string;
    species: string;
    breed?: string | null;
    birthDate?: string | null;
    weight?: number | null;
    photoUrl?: string | null;
  };
  service: {
    name: string;
    price: number;
    durationMinutes: number;
  };
  user?: {
    fullName: string;
    email: string;
    phone: string | null;
  };
}

export interface CreateAppointmentInput {
  petId: string;
  serviceId: string;
  dateTime: string;
}

export interface AvailableSlotsResponse {
  date: string;
  service: string;
  durationMinutes: number;
  availableSlots: string[];
}

export type MedicalRecordType = 'VACCINE' | 'DEWORMING' | 'CONSULTATION' | 'SURGERY';

export interface MedicalRecord {
  id: string;
  type: MedicalRecordType;
  title: string;
  appliedDate: string;
  dueDate: string | null;
  notes: string | null;
  veterinarian: string | null;
  createdAt: string;
  updatedAt: string;
  petId: string;
  pet?: {
    name: string;
    species: string;
  };
}
