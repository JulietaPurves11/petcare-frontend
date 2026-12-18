import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Landing } from './pages/Landing';
import { PasswordRecovery } from './pages/PasswordRecovery';
import { ClientLayout } from './layouts/ClientLayout';
import { MyPets } from './pages/client/MyPets';
import { AddPet } from './pages/client/AddPet';
import { PetDetail } from './pages/client/PetDetail';
import { BookAppointment } from './pages/client/BookAppointment';
import { MyAppointments } from './pages/client/MyAppointments';
import { MyAccount } from './pages/client/MyAccount';
import { StaffLayout } from './layouts/StaffLayout';
import {Agenda} from './pages/admin/Agenda';
import {Services} from './pages/admin/Services';
import { Patients } from './pages/admin/Patients';
import { StaffProfile } from './pages/admin/StaffProfile';
import { Veterinarians } from './pages/admin/Veterinarians';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-gray-500">Cargando...</div>;
  return token ? <>{children}</> : <Navigate to="/login" />;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/recuperar-contrasena" element={<PasswordRecovery />} />

          {/* Rutas protegidas del Cliente envueltas en ClientLayout */}
          <Route
            path="/app" element={ <PrivateRoute> <ClientLayout /> </PrivateRoute> }
          >
            <Route index element={<Navigate to="/app/mascotas" replace />} />
            <Route path="mascotas" element={<MyPets />} />
            <Route path="mascotas/nueva" element={<AddPet />} />
            <Route path="mascotas/:id" element={<PetDetail />} />
            <Route path="reservar" element={<BookAppointment />} />
            <Route path="turnos" element={<MyAppointments />} />
            <Route path="cuenta" element={<MyAccount />} />
          </Route>

          <Route
            path="/admin" element={<StaffRoute> <StaffLayout /> </StaffRoute>} 
          >
            <Route index element={<Navigate to="agenda" replace />} />
            <Route path="agenda" element={<Agenda />} />
            <Route
              path="pacientes"
              element={<Patients />} />
            <Route path="servicios" element={<AdminRoute><Services /></AdminRoute>} />
            <Route
              path="veterinarios"
              element={<AdminRoute><Veterinarians /></AdminRoute>}
            />
            <Route path="cuenta" element={<StaffProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

const StaffRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN' && user.role !== 'VET') {
    return <Navigate to="/app/mascotas" replace />;
  }

  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (user?.role === 'ADMIN') return <>{children}</>;
  if (user?.role === 'VET') return <Navigate to="/admin/agenda" replace />;
  return <Navigate to="/login" replace />;
};

export default App;