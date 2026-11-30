import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const EMPTY_BOOK = {
  isbn: '',
  titulo: '',
  autor: '',
  categoria: 'Diseño',
  stockTotal: 1,
};

export default function Admin() {
  const { logout } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formulario Registrar / Editar libro
  const [editingBook, setEditingBook] = useState(null);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK);
  const [savingBook, setSavingBook] = useState(false);

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadBooks = async () => {
    setLoading(true);
    try {
      const booksRes = await api.get('/api/books');
      setBooks(Array.isArray(booksRes) ? booksRes : []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo cargar el catálogo.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleSelectEdit = (book) => {
    setFeedback({ type: '', text: '' });
    setEditingBook(book);
    setBookForm({
      isbn: book.isbn || '',
      titulo: book.titulo || '',
      autor: book.autor || '',
      categoria: book.categoria || 'Diseño',
      stockTotal: book.stockTotal ?? book.stockDisponible ?? 1,
    });
  };

  const handleCancelEdit = () => {
    setEditingBook(null);
    setBookForm(EMPTY_BOOK);
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSavingBook(true);

    const stockNum = Number(bookForm.stockTotal) || 0;
    const payload = {
      isbn: bookForm.isbn.trim(),
      titulo: bookForm.titulo.trim(),
      autor: bookForm.autor.trim(),
      categoria: bookForm.categoria.trim() || 'General',
      stockTotal: stockNum,
      stockDisponible: editingBook
        ? Math.min(Number(editingBook.stockDisponible ?? stockNum), stockNum)
        : stockNum,
    };

    try {
      if (editingBook) {
        await api.put(`/api/books/${editingBook.id}`, payload);
        setFeedback({
          type: 'success',
          text: `Libro "${payload.titulo}" actualizado.`,
        });
      } else {
        await api.post('/api/books', payload);
        setFeedback({
          type: 'success',
          text: `Libro "${payload.titulo}" registrado en el catálogo.`,
        });
      }

      handleCancelEdit();
      loadBooks();
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo guardar el libro.',
      });
    } finally {
      setSavingBook(false);
    }
  };

  const handleDeleteBook = async (book) => {
    if (!window.confirm(`¿Eliminar "${book.titulo}" del catálogo?`)) return;
    setFeedback({ type: '', text: '' });

    try {
      await api.delete(`/api/books/${book.id}`);
      setFeedback({
        type: 'success',
        text: `Libro "${book.titulo}" eliminado del catálogo.`,
      });
      if (editingBook?.id === book.id) handleCancelEdit();
      loadBooks();
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFeedback({
        type: 'error',
        text: err.message || 'No se pudo eliminar el libro.',
      });
    }
  };

  const existingCategories = Array.from(
    new Set([
      'Diseño',
      'Tecnología',
      'Software',
      'Literatura',
      'Matemáticas',
      'Redes',
      'Bases de Datos',
      'Programación Web',
      ...books.map((b) => b.categoria).filter(Boolean),
    ])
  );

  return (
    <main style={styles.container}>
      <h1 style={styles.pageTitle}>Todo bajo control.</h1>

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

      {loading ? (
        <p style={styles.emptyText}>Cargando catálogo registrado...</p>
      ) : (
        <div style={styles.booksGrid}>
          {/* Izquierda: Registrar / Editar libro */}
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>
              {editingBook ? 'Editar libro' : 'Registrar libro'}
            </h2>

            <form onSubmit={handleSaveBook} style={styles.form}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>ISBN</label>
                <input
                  type="text"
                  required
                  placeholder="978-0-00-000000-0"
                  value={bookForm.isbn}
                  onChange={(e) =>
                    setBookForm({ ...bookForm, isbn: e.target.value })
                  }
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Título</label>
                <input
                  type="text"
                  required
                  placeholder="Título del libro"
                  value={bookForm.titulo}
                  onChange={(e) =>
                    setBookForm({ ...bookForm, titulo: e.target.value })
                  }
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Autor</label>
                <input
                  type="text"
                  required
                  placeholder="Nombre del autor"
                  value={bookForm.autor}
                  onChange={(e) =>
                    setBookForm({ ...bookForm, autor: e.target.value })
                  }
                  style={styles.input}
                />
              </div>

              <div style={styles.twoCols}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Categoría</label>
                  <select
                    value={bookForm.categoria}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, categoria: e.target.value })
                    }
                    style={styles.input}
                  >
                    {existingCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Stock total</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={bookForm.stockTotal}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, stockTotal: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.submitRow}>
                {editingBook && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    style={styles.cancelBtn}
                  >
                    Cancelar
                  </button>
                )}

                <button
                  type="submit"
                  disabled={savingBook}
                  style={styles.primaryBtn}
                >
                  {savingBook
                    ? 'Guardando...'
                    : editingBook
                    ? 'Guardar cambios'
                    : '+  Registrar libro'}
                </button>
              </div>
            </form>
          </section>

          {/* Derecha: Catálogo registrado (sin imágenes) */}
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>
              Catálogo registrado{' '}
              <span style={styles.countPill}>{books.length}</span>
            </h2>

            <div style={styles.listStack}>
              {books.map((book, idx) => (
                <div
                  key={book.id}
                  style={{
                    ...styles.listRow,
                    borderBottom:
                      idx === books.length - 1 ? 'none' : '1px solid #F3F4F6',
                  }}
                >
                  <div>
                    <div style={styles.catLabel}>
                      {(book.categoria || 'GENERAL').toUpperCase()}
                    </div>
                    <div style={styles.rowTitle}>{book.titulo}</div>
                    <div style={styles.rowSub}>
                      {book.autor} · ISBN {book.isbn}
                    </div>
                    <span style={styles.stockChip}>
                      Disponibles: {Number(book.stockDisponible) || 0} /{' '}
                      {Number(book.stockTotal) || 0}
                    </span>
                  </div>

                  <div style={styles.rowActions}>
                    <button
                      type="button"
                      onClick={() => handleSelectEdit(book)}
                      style={styles.editBtn}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBook(book)}
                      style={styles.deleteBtn}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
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
  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(300px, 370px) 1fr',
    gap: '24px',
    alignItems: 'start',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    padding: '28px',
    border: '1px solid #F3F4F6',
    boxShadow: '0 4px 20px rgba(0,0,0,0.025)',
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
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  twoCols: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  label: {
    fontSize: '11.5px',
    fontWeight: '700',
    color: '#1F2937',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
    fontSize: '13px',
    color: '#111827',
    outline: 'none',
  },
  submitRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '8px',
  },
  primaryBtn: {
    padding: '11px 22px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    fontSize: '12.5px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  cancelBtn: {
    padding: '11px 18px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#4B5563',
    fontSize: '12.5px',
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
    gap: '16px',
    padding: '18px 0',
  },
  catLabel: {
    fontSize: '9.5px',
    fontWeight: '700',
    letterSpacing: '0.8px',
    color: '#9CA3AF',
    marginBottom: '4px',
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
    marginBottom: '6px',
  },
  stockChip: {
    display: 'inline-block',
    fontSize: '10.5px',
    fontWeight: '600',
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    padding: '3px 10px',
    borderRadius: '999px',
  },
  rowActions: {
    display: 'flex',
    gap: '8px',
  },
  editBtn: {
    padding: '8px 16px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#374151',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deleteBtn: {
    padding: '8px 16px',
    borderRadius: '999px',
    border: '1px solid #FECACA',
    backgroundColor: '#FEF2F2',
    color: '#B91C1C',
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