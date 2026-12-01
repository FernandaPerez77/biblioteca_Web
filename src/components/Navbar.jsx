import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const isAdmin = user?.role === ROLES.ADMIN || user?.rol === ROLES.ADMIN;
  const roleLabel = isAdmin ? 'ADMIN' : 'USER';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={styles.header}>
      <div style={styles.inner}>
        {/* Marca izquierda (si es Admin redirige a Préstamos, si es User a Catálogo) */}
        <Link to={isAdmin ? '/mis-prestamos' : '/catalogo'} style={styles.brand}>
          <div style={styles.brandBadge}>BU</div>
          <div>
            <div style={styles.brandTitle}>Biblioteca</div>
            <div style={styles.brandSub}>UNIVERSITARIA</div>
          </div>
        </Link>

        {/* Navegación central */}
        <nav style={styles.navLinks}>
          {!isAdmin && (
            <NavLink
              to="/catalogo"
              style={({ isActive }) => ({
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
              })}
            >
              Catálogo
            </NavLink>
          )}

          <NavLink
            to="/mis-prestamos"
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            Préstamos
          </NavLink>

          {isAdmin && (
            <>
              <NavLink
                to="/admin"
                style={({ isActive }) => ({
                  ...styles.navItem,
                  ...(isActive ? styles.navItemActive : {}),
                })}
              >
                Administración
              </NavLink>

              <NavLink
                to="/usuarios"
                style={({ isActive }) => ({
                  ...styles.navItem,
                  ...(isActive ? styles.navItemActive : {}),
                })}
              >
                Usuarios
              </NavLink>
            </>
          )}
        </nav>

        {/* Usuario clicable hacia /perfil + Salir */}
        <div style={styles.userSection}>
          <Link to="/perfil" style={styles.profileLink} title="Ver credencial">
            <span style={styles.userName}>{user.nombre || 'Usuario'}</span>
            <span style={styles.rolePill}>{roleLabel}</span>
          </Link>

          <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #F3F4F6',
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  inner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '14px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    flexWrap: 'wrap',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none',
    color: '#111827',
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
  brandTitle: {
    fontSize: '15px',
    fontWeight: '800',
    lineHeight: '1.1',
    color: '#111827',
  },
  brandSub: {
    fontSize: '8.5px',
    fontWeight: '700',
    letterSpacing: '1.2px',
    color: '#6B7280',
    marginTop: '2px',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  navItem: {
    padding: '9px 18px',
    borderRadius: '999px',
    textDecoration: 'none',
    fontSize: '13.5px',
    fontWeight: '600',
    color: '#374151',
  },
  navItemActive: {
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  profileLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    padding: '6px 10px',
    borderRadius: '999px',
  },
  userName: {
    fontSize: '13.5px',
    fontWeight: '600',
    color: '#111827',
  },
  rolePill: {
    fontSize: '10px',
    fontWeight: '800',
    letterSpacing: '0.6px',
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    padding: '4px 9px',
    borderRadius: '999px',
  },
  logoutBtn: {
    padding: '8px 18px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#B91C1C',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};