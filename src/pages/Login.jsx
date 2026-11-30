import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Por favor completa tu correo universitario y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/auth/login', {
        email: email.trim(),
        password,
      });

      const token = response.token || response.accessToken;
      const userData = response.user || response.usuario || response;

      if (!token || !userData?.rol) {
        throw new Error('Respuesta inesperada del servidor al iniciar sesión.');
      }

      login(token, userData);

      if (userData.rol === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/catalogo');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Logo superior */}
      <header style={styles.topHeader}>
        <div style={styles.logoBadge}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
        </div>
        <div style={styles.brandTextGroup}>
          <span style={styles.brandTitle}>Biblioteca</span>
          <span style={styles.brandSubtitle}>UNIVERSITARIA</span>
        </div>
      </header>

      {/* Tarjeta principal */}
      <main style={styles.card}>
        <div style={styles.cardIconBox}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
        </div>

        <h1 style={styles.heading}>
          Un mundo de ideas.
          <br />
          Un lugar para ti.
        </h1>

        {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Correo universitario</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="andrea@universidad.edu"
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              style={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.submitButton, opacity: loading ? 0.7 : 1 }}
          >
            <span>{loading ? 'Ingresando...' : 'Ingresar'}</span>
            <span style={styles.arrow}>→</span>
          </button>
        </form>

        <p style={styles.registerText}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" style={styles.registerLink}>
            Regístrate
          </Link>
        </p>
      </main>
    </div>
  );
}

export default Login;

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#FAFAFA',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 16px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  topHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '28px',
  },
  logoBadge: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    backgroundColor: '#B91C1C',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  brandTitle: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#1F2937',
    lineHeight: '1.1',
  },
  brandSubtitle: {
    fontSize: '10px',
    fontWeight: '600',
    letterSpacing: '2.5px',
    color: '#6B7280',
    marginTop: '2px',
  },
  card: {
    width: '100%',
    maxWidth: '460px',
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    border: '1px solid #F3F4F6',
    padding: '40px 36px',
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.03)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  cardIconBox: {
    width: '54px',
    height: '54px',
    borderRadius: '16px',
    backgroundColor: '#FDF2F2',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '22px',
  },
  heading: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#111827',
    lineHeight: '1.2',
    textAlign: 'center',
    margin: '0 0 24px 0',
  },
  errorBanner: {
    width: '100%',
    backgroundColor: '#FEF2F2',
    border: '1px solid #FECACA',
    color: '#B91C1C',
    padding: '10px 14px',
    borderRadius: '12px',
    fontSize: '13px',
    marginBottom: '16px',
    boxSizing: 'border-box',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12.5px',
    fontWeight: '700',
    color: '#1F2937',
  },
  input: {
    width: '100%',
    padding: '13px 16px',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
    fontSize: '14px',
    color: '#111827',
    outline: 'none',
    boxSizing: 'border-box',
  },
  submitButton: {
    marginTop: '8px',
    width: '100%',
    padding: '14px 20px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    fontSize: '14.5px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
  },
  arrow: {
    fontSize: '17px',
    lineHeight: '1',
  },
  registerText: {
    fontSize: '12.5px',
    color: '#6B7280',
    marginTop: '22px',
    marginBottom: 0,
  },
  registerLink: {
    color: '#B91C1C',
    fontWeight: '700',
    textDecoration: 'none',
  },
};