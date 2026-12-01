import React, { useEffect, useState } from 'react';
import { getUsers, updateUserRole, updateUserStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Usuarios() {
  const { user: currentUser, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadUsers = async (query = search) => {
    setLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const data = await getUsers(query ? { search: query.trim() } : {});
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo cargar la lista de usuarios.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers('');
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadUsers(search);
  };

  const handleRoleChange = async (usuario, nuevoRol) => {
    if (usuario.rol === nuevoRol) return;
    setActionId(usuario.id);
    setFeedback({ type: '', text: '' });

    try {
      await updateUserRole(usuario.id, nuevoRol);
      setUsers((prev) =>
        prev.map((u) => (u.id === usuario.id ? { ...u, rol: nuevoRol } : u))
      );
      setFeedback({
        type: 'success',
        text: `Rol de "${usuario.nombre}" actualizado a ${nuevoRol}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo actualizar el rol.',
      });
    } finally {
      setActionId(null);
    }
  };

  const handleToggleStatus = async (usuario) => {
    const nuevoEstado = !usuario.activo;
    const accion = nuevoEstado ? 'reactivar' : 'dar de baja';
    if (!window.confirm(`¿Seguro que deseas ${accion} a ${usuario.nombre}?`)) return;

    setActionId(usuario.id);
    setFeedback({ type: '', text: '' });

    try {
      await updateUserStatus(usuario.id, nuevoEstado);
      setUsers((prev) =>
        prev.map((u) => (u.id === usuario.id ? { ...u, activo: nuevoEstado } : u))
      );
      setFeedback({
        type: 'success',
        text: nuevoEstado
          ? `Usuario "${usuario.nombre}" reactivado.`
          : `Usuario "${usuario.nombre}" dado de baja.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo actualizar el estatus del usuario.',
      });
    } finally {
      setActionId(null);
    }
  };

  return (
    <main style={styles.container}>
      <h1 style={styles.pageTitle}>Comunidad universitaria.</h1>

      {feedback.text && (
        <div
          style={
            feedback.type === 'success'
              ? styles.successBanner
              : styles.errorBanner
          }
        >
          {feedback.text}
        </div>
      )}

      <section style={styles.card}>
        <div style={styles.headerRow}>
          <h2 style={styles.cardTitle}>
            Gestión de usuarios{' '}
            <span style={styles.countPill}>{users.length}</span>
          </h2>
        </div>

        {/* Barra de búsqueda única */}
        <form onSubmit={handleSearchSubmit} style={styles.filterBar}>
          <input
            type="text"
            placeholder="Buscar por nombre, matrícula o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />

          <button type="submit" style={styles.searchBtn}>
            Buscar
          </button>
        </form>

        {loading ? (
          <p style={styles.emptyText}>Cargando usuarios...</p>
        ) : users.length === 0 ? (
          <p style={styles.emptyText}>No se encontraron usuarios.</p>
        ) : (
          <div style={styles.listStack}>
            {users.map((u, idx) => {
              const isSelf = currentUser?.id === u.id;
              const isBusy = actionId === u.id;

              return (
                <div
                  key={u.id}
                  style={{
                    ...styles.listRow,
                    borderBottom:
                      idx === users.length - 1 ? 'none' : '1px solid #F3F4F6',
                    opacity: u.activo ? 1 : 0.72,
                  }}
                >
                  <div>
                    <div style={styles.metaLine}>
                      <span style={styles.matriculaLabel}>{u.matricula}</span>
                      <span
                        style={
                          u.activo ? styles.activeBadge : styles.inactiveBadge
                        }
                      >
                        {u.activo ? 'ACTIVO' : 'BAJA'}
                      </span>
                      {isSelf && <span style={styles.selfBadge}>TÚ</span>}
                    </div>
                    <div style={styles.rowTitle}>{u.nombre}</div>
                    <div style={styles.rowSub}>{u.email}</div>
                  </div>

                  <div style={styles.rowActions}>
                    <select
                      value={u.rol}
                      disabled={isSelf || isBusy}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                      title={
                        isSelf
                          ? 'No puedes cambiar tu propio rol'
                          : 'Cambiar rol'
                      }
                      style={styles.roleSelect}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>

                    <button
                      type="button"
                      disabled={isSelf || isBusy}
                      onClick={() => handleToggleStatus(u)}
                      style={
                        u.activo ? styles.deactivateBtn : styles.activateBtn
                      }
                    >
                      {u.activo ? 'Dar de baja' : 'Reactivar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '32px 24px 64px',
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    color: '#111827',
  },
  pageTitle: {
    fontSize: '30px',
    fontWeight: '800',
    letterSpacing: '-0.6px',
    margin: '0 0 26px 0',
    color: '#111827',
  },
  successBanner: {
    backgroundColor: '#ECFDF5',
    border: '1px solid #A7F3D0',
    color: '#059669',
    padding: '12px 18px',
    borderRadius: '14px',
    fontSize: '13.5px',
    fontWeight: '600',
    marginBottom: '22px',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    border: '1px solid #FECACA',
    color: '#B91C1C',
    padding: '12px 18px',
    borderRadius: '14px',
    fontSize: '13.5px',
    fontWeight: '600',
    marginBottom: '22px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    padding: '28px',
    border: '1px solid #F3F4F6',
    boxShadow: '0 4px 20px rgba(0,0,0,0.025)',
  },
  headerRow: {
    marginBottom: '16px',
  },
  cardTitle: {
    fontSize: '17px',
    fontWeight: '800',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#111827',
  },
  countPill: {
    fontSize: '12px',
    fontWeight: '700',
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    padding: '2px 9px',
    borderRadius: '999px',
  },
  filterBar: {
    display: 'flex',
    gap: '10px',
    marginBottom: '18px',
  },
  searchInput: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
    fontSize: '12.5px',
    color: '#111827',
    outline: 'none',
  },
  searchBtn: {
    padding: '10px 20px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  listStack: {
    display: 'flex',
    flexDirection: 'column',
  },
  listRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
    padding: '18px 0',
  },
  metaLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
  },
  matriculaLabel: {
    fontSize: '10.5px',
    fontWeight: '700',
    letterSpacing: '0.6px',
    color: '#6B7280',
  },
  activeBadge: {
    fontSize: '9.5px',
    fontWeight: '700',
    backgroundColor: '#ECFDF5',
    color: '#059669',
    padding: '2px 8px',
    borderRadius: '999px',
  },
  inactiveBadge: {
    fontSize: '9.5px',
    fontWeight: '700',
    backgroundColor: '#FEF2F2',
    color: '#B91C1C',
    padding: '2px 8px',
    borderRadius: '999px',
  },
  selfBadge: {
    fontSize: '9.5px',
    fontWeight: '700',
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    padding: '2px 8px',
    borderRadius: '999px',
  },
  rowTitle: {
    fontSize: '15px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '2px',
  },
  rowSub: {
    fontSize: '12px',
    color: '#6B7280',
  },
  rowActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  roleSelect: {
    padding: '8px 14px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#374151',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deactivateBtn: {
    padding: '8px 16px',
    borderRadius: '999px',
    border: '1px solid #FECACA',
    backgroundColor: '#FEF2F2',
    color: '#B91C1C',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  activateBtn: {
    padding: '8px 16px',
    borderRadius: '999px',
    border: '1px solid #A7F3D0',
    backgroundColor: '#ECFDF5',
    color: '#059669',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    padding: '36px 0',
    fontSize: '13.5px',
  },
};