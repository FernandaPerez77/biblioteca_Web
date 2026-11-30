import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.rol)) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA', fontFamily: 'sans-serif' }}>
        <Navbar />
        <div style={{ maxWidth: '480px', margin: '80px auto', padding: '32px', backgroundColor: '#FFF', borderRadius: '20px', textAlign: 'center', border: '1px solid #FEE2E2' }}>
          <h2 style={{ color: '#B91C1C', margin: '0 0 8px' }}>Acceso restringido (403)</h2>
          <p style={{ color: '#6B7280', fontSize: '14px' }}>
            No tienes los permisos necesarios para visualizar esta sección.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      <Navbar />
      {children}
    </div>
  );
}

export default ProtectedRoute;