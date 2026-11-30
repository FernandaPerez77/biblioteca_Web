import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  ROLES,
  LOAN_STATUS,
  DEFAULT_CATEGORY,
  RETURN_OBSERVATION,
} from '../utils/constants';

export default function MisPrestamos() {
  const { user, logout } = useAuth();
  const [loans, setLoans] = useState([]);
  const [booksMap, setBooksMap] = useState({});
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [returningId, setReturningId] = useState(null);

  const roleStr = String(user?.rol || user?.role || '').toUpperCase();
  const isAdmin = roleStr === ROLES.ADMIN;

  const getLoanId = (loan) =>
    loan?.id ?? loan?.loanId ?? loan?.idPrestamo ?? loan?._id;

  const getBookId = (loan) =>
    loan?.bookId ??
    loan?.libroId ??
    loan?.book_id ??
    loan?.libro_id ??
    loan?.book?.id ??
    loan?.libro?.id;

  const getUserId = (loan) =>
    loan?.userId ??
    loan?.usuarioId ??
    loan?.user_id ??
    loan?.usuario_id ??
    loan?.user?.id ??
    loan?.usuario?.id;

  const isReturned = (loan) =>
    loan.estado === LOAN_STATUS.RETURNED ||
    loan.status === LOAN_STATUS.RETURNED ||
    Boolean(loan.fechaDevolucion || loan.fecha_devolucion || loan.returnedAt);

  const loadData = async () => {
    setLoading(true);
    try {
      const [loansData, booksData, usersData] = await Promise.all([
        api.get('/api/loans/books'),
        api.get('/api/books').catch(() => []),
        isAdmin ? api.get('/api/users').catch(() => []) : Promise.resolve([]),
      ]);

      setLoans(Array.isArray(loansData) ? loansData : []);

      const bMap = {};
      if (Array.isArray(booksData)) {
        booksData.forEach((b) => {
          if (b?.id !== undefined) bMap[String(b.id)] = b;
        });
      }
      setBooksMap(bMap);

      const uMap = {};
      if (Array.isArray(usersData)) {
        usersData.forEach((u) => {
          if (u?.id !== undefined) uMap[String(u.id)] = u;
        });
      }
      setUsersMap(uMap);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudieron cargar los préstamos.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkReturned = async (loan) => {
    const loanId = getLoanId(loan);
    if (!loanId) {
      setFeedback({
        type: 'error',
        text: 'No se encontró el identificador del préstamo.',
      });
      return;
    }

    setReturningId(loanId);
    setFeedback({ type: '', text: '' });

    try {
      await api.patch(`/api/loans/books/${loanId}/return`, {
        observaciones: RETURN_OBSERVATION,
      });

      setFeedback({
        type: 'success',
        text: 'Ejemplar marcado como devuelto.',
      });
      loadData();
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo marcar como devuelto.',
      });
    } finally {
      setReturningId(null);
    }
  };

  const activeLoans = loans.filter((l) => !isReturned(l));

  const formatDateLong = (dateStr) => {
    if (!dateStr) return 'próxima entrega';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'long',
    });
  };

  return (
    <main style={styles.container}>
      <h1 style={styles.pageTitle}>Conocimiento en movimiento.</h1>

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

      <section style={styles.listCard}>
        <div style={styles.listHeader}>
          <h2 style={styles.cardTitle}>
            Préstamos vigentes{' '}
            <span style={styles.countPill}>{activeLoans.length}</span>
          </h2>
        </div>

        {loading ? (
          <p style={styles.emptyText}>Cargando préstamos vigentes...</p>
        ) : activeLoans.length === 0 ? (
          <p style={styles.emptyText}>
            No hay préstamos vigentes en este momento.
          </p>
        ) : (
          <div style={styles.loansStack}>
            {activeLoans.map((loan, idx) => {
              const loanId = getLoanId(loan);
              const bookId = getBookId(loan);
              const userId = getUserId(loan);

              const catalogBook =
                bookId !== undefined && bookId !== null
                  ? booksMap[String(bookId)] || {}
                  : {};
              const book = loan.book || loan.libro || catalogBook;

              const catalogUser =
                userId !== undefined && userId !== null
                  ? usersMap[String(userId)] || {}
                  : {};
              const usuario = loan.user || loan.usuario || catalogUser;

              const titulo =
                book.titulo ||
                catalogBook.titulo ||
                loan.titulo ||
                loan.bookTitle ||
                `Libro #${bookId ?? ''}`;
              const categoria = (
                book.categoria ||
                catalogBook.categoria ||
                loan.categoria ||
                DEFAULT_CATEGORY
              ).toUpperCase();
              const estudiante =
                usuario.nombre ||
                catalogUser.nombre ||
                loan.usuarioNombre ||
                loan.userName ||
                user?.nombre ||
                'Estudiante';
              const fechaDev = formatDateLong(
                loan.fechaDevolucionEstimada ||
                  loan.fecha_devolucion_estimada ||
                  loan.fechaLimite ||
                  loan.dueDate ||
                  loan.fechaPrestamo ||
                  loan.createdAt
              );

              return (
                <div
                  key={loanId ?? idx}
                  style={{
                    ...styles.loanRow,
                    borderBottom:
                      idx === activeLoans.length - 1
                        ? 'none'
                        : '1px solid #F3F4F6',
                  }}
                >
                  <div>
                    <div style={styles.metaTopRow}>
                      <span style={styles.catLabel}>{categoria}</span>
                      <span style={styles.prestadoBadge}>
                        {LOAN_STATUS.ACTIVE}
                      </span>
                    </div>

                    <div style={styles.bookTitle}>{titulo}</div>
                    <div style={styles.studentName}>{estudiante}</div>
                    <div style={styles.dueText}>
                      Devolver antes del {fechaDev}
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      disabled={returningId === loanId}
                      onClick={() => handleMarkReturned(loan)}
                      style={styles.markReturnedBtn}
                    >
                      {returningId === loanId
                        ? 'Procesando'
                        : 'Marcar devuelto'}
                    </button>
                  )}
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
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    padding: '28px',
    border: '1px solid #F3F4F6',
    boxShadow: '0 4px 20px rgba(0,0,0,0.025)',
  },
  listHeader: {
    marginBottom: '6px',
  },
  cardTitle: {
    fontSize: '17px',
    fontWeight: '800',
    margin: '0 0 4px 0',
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
  loansStack: {
    display: 'flex',
    flexDirection: 'column',
  },
  loanRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    padding: '20px 0',
  },
  metaTopRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
  },
  catLabel: {
    fontSize: '9.5px',
    fontWeight: '700',
    letterSpacing: '0.8px',
    color: '#9CA3AF',
  },
  prestadoBadge: {
    fontSize: '9.5px',
    fontWeight: '800',
    letterSpacing: '0.6px',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    padding: '2px 8px',
    borderRadius: '999px',
  },
  bookTitle: {
    fontSize: '15px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '2px',
  },
  studentName: {
    fontSize: '12px',
    color: '#6B7280',
    marginBottom: '4px',
  },
  dueText: {
    fontSize: '11.5px',
    fontWeight: '600',
    color: '#B45309',
  },
  markReturnedBtn: {
    padding: '9px 18px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#111827',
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