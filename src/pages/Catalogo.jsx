import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import SolicitarPrestamoModal from '../components/SolicitarPrestamoModal';

export default function Catalogo() {
  const { logout } = useAuth();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('TODAS');
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const [booksRes, catsRes] = await Promise.all([
        api.get('/api/books'),
        api.get('/api/books/categories').catch(() => []),
      ]);

      const booksList = Array.isArray(booksRes) ? booksRes : [];
      setBooks(booksList);

      const derivedCats = booksList
        .map((b) => b.categoria)
        .filter(Boolean);
      const allCats = Array.from(
        new Set([...(Array.isArray(catsRes) ? catsRes : []), ...derivedCats])
      );
      setCategories(allCats);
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
    loadCatalog();
  }, []);

  const handleLoanSuccess = (book) => {
    setSelectedBook(null);
    setFeedback({
      type: 'success',
      text: `Préstamo solicitado para "${book.titulo}".`,
    });
    loadCatalog();
  };

  const filteredBooks = books.filter((book) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (book.titulo || '').toLowerCase().includes(query) ||
      (book.autor || '').toLowerCase().includes(query) ||
      (book.isbn || '').toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === 'TODAS' || book.categoria === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main style={styles.container}>
      <div style={styles.topControls}>
        <input
          type="text"
          placeholder="Buscar por título, autor o ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />

        <div style={styles.chipsRow}>
          <button
            type="button"
            onClick={() => setSelectedCategory('TODAS')}
            style={{
              ...styles.chipBtn,
              ...(selectedCategory === 'TODAS' ? styles.chipBtnActive : {}),
            }}
          >
            Todas las categorías
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                ...styles.chipBtn,
                ...(selectedCategory === cat ? styles.chipBtnActive : {}),
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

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

      <div style={styles.sectionHeader}>
        <h1 style={styles.pageTitle}>
          Catálogo disponible{' '}
          <span style={styles.countBadge}>{filteredBooks.length}</span>
        </h1>
      </div>

      {loading ? (
        <p style={styles.emptyText}>Cargando catálogo...</p>
      ) : filteredBooks.length === 0 ? (
        <p style={styles.emptyText}>
          No se encontraron libros con los filtros seleccionados.
        </p>
      ) : (
        <div style={styles.grid}>
          {filteredBooks.map((book) => {
            const availableCount = Number(book.stockDisponible) || 0;
            const isAvailable = availableCount > 0;

            return (
              <article key={book.id} style={styles.card}>
                <div style={styles.cardTopRow}>
                  <span style={styles.categoryTag}>
                    {(book.categoria || 'GENERAL').toUpperCase()}
                  </span>
                  <span
                    style={
                      isAvailable
                        ? styles.availBadge
                        : styles.unavailBadge
                    }
                  >
                    {isAvailable
                      ? `${availableCount} DISPONIBLES`
                      : 'AGOTADO'}
                  </span>
                </div>

                <h2 style={styles.bookTitle}>{book.titulo}</h2>
                <p style={styles.bookAuthor}>{book.autor}</p>
                <p style={styles.bookIsbn}>ISBN · {book.isbn}</p>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    setFeedback({ type: '', text: '' });
                    setSelectedBook(book);
                  }}
                  style={
                    !isAvailable
                      ? styles.disabledBtn
                      : styles.requestBtn
                  }
                >
                  {isAvailable
                    ? 'Solicitar préstamo  →'
                    : 'Sin ejemplares disponibles'}
                </button>
              </article>
            );
          })}
        </div>
      )}

      <SolicitarPrestamoModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onSuccess={handleLoanSuccess}
        onUnauthorized={logout}
      />
    </main>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '28px 24px 64px',
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    color: '#111827',
  },
  topControls: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    marginBottom: '26px',
  },
  searchInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px 20px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    fontSize: '13.5px',
    color: '#111827',
    outline: 'none',
    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
  },
  chipsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  chipBtn: {
    padding: '8px 16px',
    borderRadius: '999px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#4B5563',
    fontSize: '12.5px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  chipBtnActive: {
    backgroundColor: '#B91C1C',
    borderColor: '#B91C1C',
    color: '#FFFFFF',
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
  sectionHeader: {
    marginBottom: '20px',
  },
  pageTitle: {
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '-0.4px',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  countBadge: {
    fontSize: '12px',
    fontWeight: '700',
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    padding: '3px 10px',
    borderRadius: '999px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '22px',
    border: '1px solid #F3F4F6',
    padding: '22px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.025)',
    display: 'flex',
    flexDirection: 'column',
  },
  cardTopRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '14px',
  },
  categoryTag: {
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.8px',
    color: '#9CA3AF',
  },
  availBadge: {
    fontSize: '9.5px',
    fontWeight: '800',
    letterSpacing: '0.6px',
    backgroundColor: '#ECFDF5',
    color: '#059669',
    padding: '4px 10px',
    borderRadius: '999px',
  },
  unavailBadge: {
    fontSize: '9.5px',
    fontWeight: '800',
    letterSpacing: '0.6px',
    backgroundColor: '#FEF2F2',
    color: '#B91C1C',
    padding: '4px 10px',
    borderRadius: '999px',
  },
  bookTitle: {
    fontSize: '16.5px',
    fontWeight: '800',
    color: '#111827',
    margin: '0 0 4px 0',
  },
  bookAuthor: {
    fontSize: '13px',
    color: '#4B5563',
    margin: '0 0 6px 0',
  },
  bookIsbn: {
    fontSize: '11.5px',
    color: '#9CA3AF',
    margin: '0 0 20px 0',
  },
  requestBtn: {
    marginTop: 'auto',
    width: '100%',
    padding: '11px 16px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    fontSize: '12.5px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  disabledBtn: {
    marginTop: 'auto',
    width: '100%',
    padding: '11px 16px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#F3F4F6',
    color: '#9CA3AF',
    fontSize: '12.5px',
    fontWeight: '600',
    cursor: 'not-allowed',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    padding: '48px 0',
    fontSize: '14px',
  },
};