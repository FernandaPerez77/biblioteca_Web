import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ROLES } from '../utils/constants';

export default function Perfil() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user || {});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchMe = async () => {
      try {
        const res = await api.get('/api/auth/me');
        const userData = res?.user || res;
        if (isMounted && userData) {
          setProfile(userData);
        }
      } catch {
        // Conserva los datos locales de sesión si falla
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMe();
    return () => {
      isMounted = false;
    };
  }, []);

  const nombre = profile?.nombre || user?.nombre || 'Usuario';
  const rol = String(profile?.rol || profile?.role || user?.rol || ROLES.USER).toUpperCase();

  const getInitials = (fullName) => {
    const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <main style={styles.container}>
      <section style={styles.card}>
        {/* Cabecera: solo logo BU y BIBLIOTECA UNIVERSITARIA */}
        <div style={styles.cardHeader}>
          <div style={styles.brand}>
            <div style={styles.brandBadge}>BU</div>
            <div style={styles.brandText}>
              <div>BIBLIOTECA</div>
              <div>UNIVERSITARIA</div>
            </div>
          </div>
        </div>

        {/* Avatar con iniciales */}
        <div style={styles.avatarCircle}>{getInitials(nombre)}</div>

        {/* Nombre y rol directo (ADMIN / USER) */}
        <h1 style={styles.userName}>{loading ? 'Cargando...' : nombre}</h1>
        <div style={styles.roleSubtitle}>{rol}</div>

        <hr style={styles.divider} />

        {/* Botón Cerrar sesión */}
        <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
          →  Cerrar sesión
        </button>
      </section>
    </main>
  );
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 80px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 20px',
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    color: '#111827',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    backgroundColor: '#FFFFFF',
    borderRadius: '28px',
    padding: '32px 34px 36px',
    border: '1px solid #F3F4F6',
    boxShadow: '0 10px 35px rgba(0,0,0,0.04)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  cardHeader: {
    width: '100%',
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: '28px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  brandBadge: {
    width: '38px',
    height: '38px',
    borderRadius: '11px',
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: '10.5px',
    fontWeight: '800',
    letterSpacing: '1.1px',
    lineHeight: '1.35',
    color: '#111827',
  },
  avatarCircle: {
    width: '84px',
    height: '84px',
    borderRadius: '50%',
    backgroundColor: '#E5DDD3',
    color: '#4B463F',
    fontSize: '26px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '22px',
  },
  userName: {
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '-0.4px',
    color: '#111827',
    margin: '0 0 8px 0',
    textAlign: 'center',
  },
  roleSubtitle: {
    fontSize: '12px',
    fontWeight: '800',
    letterSpacing: '2px',
    color: '#6B7280',
    marginBottom: '24px',
  },
  divider: {
    width: '100%',
    border: 'none',
    borderTop: '1px solid #F3F4F6',
    margin: '0 0 24px 0',
  },
  logoutBtn: {
    width: '100%',
    padding: '14px 20px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#FDF2F2',
    color: '#B91C1C',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
  },
};