import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function SolicitarPrestamoModal({
  book,
  onClose,
  onSuccess,
  onUnauthorized,
}) {
  const [estimatedDate, setEstimatedDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!book) return;
    setError('');
    const defaultDue = new Date();
    defaultDue.setDate(defaultDue.getDate() + 7);
    setEstimatedDate(defaultDue.toISOString().split('T')[0]);
  }, [book]);

  if (!book) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!estimatedDate) {
      setError('La fecha de devolución estimada es obligatoria.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.post('/api/loans/books', {
        bookId: book.id,
        libroId: book.id,
        fechaDevolucionEstimada: estimatedDate,
      });

      onSuccess(book);
    } catch (err) {
      if (err.status === 401 && onUnauthorized) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'No se pudo solicitar el préstamo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={handleClose}>
      <div style={styles.modalBox} onClick={(e) => e.stopPropagation()}>
        {/* Cabecera */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Solicitud de préstamo</h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            style={styles.closeBtn}
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Detalles del libro */}
        <div style={styles.metaRow}>
          <span>{(book.categoria || 'GENERAL').toUpperCase()}</span>
          {book.anioPublicacion && <span>· {book.anioPublicacion}</span>}
        </div>

        <h3 style={styles.bookTitle}>{book.titulo}</h3>
        <p style={styles.bookAuthor}>{book.autor}</p>

        <div style={styles.statusPill}>● Disponible</div>

        {(book.descripcion || book.sinopsis) && (
          <div style={styles.synopsisBlock}>
            <div style={styles.synopsisHeading}>Entre sus páginas</div>
            <p style={styles.synopsisText}>
              {book.descripcion || book.sinopsis}
            </p>
          </div>
        )}

        <div style={styles.specsRow}>
          <div>
            <div style={styles.specLabel}>ISBN</div>
            <div style={styles.specValue}>{book.isbn || '—'}</div>
          </div>
          {book.anioPublicacion && (
            <div>
              <div style={styles.specLabel}>AÑO DE PUBLICACIÓN</div>
              <div style={styles.specValue}>{book.anioPublicacion}</div>
            </div>
          )}
        </div>

        {error && <div style={styles.errorBanner}>{error}</div>}

        {/* Formulario de confirmación */}
        <form onSubmit={handleConfirm} style={styles.form}>
          <label style={styles.dateLabel}>Fecha de devolución estimada</label>
          <input
            type="date"
            required
            min={todayStr}
            value={estimatedDate}
            onChange={(e) => setEstimatedDate(e.target.value)}
            style={styles.dateInput}
          />

          <button
            type="submit"
            disabled={submitting || !estimatedDate}
            style={
              !estimatedDate ? styles.confirmBtnDisabled : styles.confirmBtn
            }
          >
            {submitting
              ? 'Confirmando solicitud...'
              : 'Confirmar solicitud  →'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 1000,
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  modalBox: {
    width: '100%',
    maxWidth: '500px',
    backgroundColor: '#FFFFFF',
    borderRadius: '26px',
    padding: '30px 32px',
    boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '22px',
    paddingBottom: '16px',
    borderBottom: '1px solid #F3F4F6',
  },
  title: {
    fontSize: '19px',
    fontWeight: '800',
    margin: 0,
    color: '#111827',
  },
  closeBtn: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    fontSize: '20px',
    lineHeight: '1',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    display: 'flex',
    gap: '8px',
    fontSize: '10.5px',
    fontWeight: '700',
    letterSpacing: '0.8px',
    color: '#9CA3AF',
    marginBottom: '6px',
  },
  bookTitle: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#111827',
    margin: '0 0 4px 0',
    letterSpacing: '-0.4px',
  },
  bookAuthor: {
    fontSize: '13.5px',
    color: '#6B7280',
    margin: '0 0 14px 0',
  },
  statusPill: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '700',
    color: '#059669',
    backgroundColor: '#ECFDF5',
    padding: '4px 12px',
    borderRadius: '999px',
    marginBottom: '18px',
  },
  synopsisBlock: {
    marginBottom: '18px',
  },
  synopsisHeading: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '6px',
  },
  synopsisText: {
    fontSize: '13px',
    lineHeight: '1.55',
    color: '#4B5563',
    margin: 0,
  },
  specsRow: {
    display: 'flex',
    gap: '32px',
    paddingTop: '14px',
    paddingBottom: '16px',
    borderTop: '1px solid #F3F4F6',
    borderBottom: '1px solid #F3F4F6',
    marginBottom: '18px',
  },
  specLabel: {
    fontSize: '9.5px',
    fontWeight: '700',
    letterSpacing: '0.8px',
    color: '#9CA3AF',
    marginBottom: '4px',
  },
  specValue: {
    fontSize: '12.5px',
    fontWeight: '700',
    color: '#1F2937',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    border: '1px solid #FECACA',
    color: '#B91C1C',
    padding: '10px 14px',
    borderRadius: '12px',
    fontSize: '12.5px',
    fontWeight: '600',
    marginBottom: '14px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  dateLabel: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#1F2937',
  },
  dateInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
    fontSize: '13.5px',
    color: '#111827',
    outline: 'none',
    marginBottom: '8px',
  },
  confirmBtn: {
    width: '100%',
    padding: '13px 20px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    fontSize: '13.5px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  confirmBtnDisabled: {
    width: '100%',
    padding: '13px 20px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#E5A5A5',
    color: '#FFFFFF',
    fontSize: '13.5px',
    fontWeight: '600',
    cursor: 'not-allowed',
  },
};