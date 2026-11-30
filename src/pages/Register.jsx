import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const { nombre, matricula, email, password, confirmPassword } = formData;
    if (!nombre.trim() || !matricula.trim() || !email.trim() || !password) {
      setErrorMsg('Todos los campos son obligatorios.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }
  };

  return (
    <div style={styles.page}>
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

      <main style={styles.card}>
        <h1 style={styles.heading}>Crea tu cuenta</h1>

        {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Nombre completo</label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ana Pérez"
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Matrícula</label>
            <input
              type="text"
              name="matricula"
              value={formData.matricula}
              onChange={handleChange}
              placeholder="UTR22001"
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Correo universitario</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ana@utr.edu.mx"
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Mínimo 6 caracteres"
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Confirmar contraseña</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repite tu contraseña"
              style={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.submitButton, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Registrando...' : 'Crear cuenta →'}
          </button>
        </form>

        <p style={styles.registerText}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" style={styles.registerLink}>
            Inicia sesión
          </Link>
        </p>
      </main>
    </div>
  );
}

export default Register;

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
    marginBottom: '24px',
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
    padding: '36px',
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.03)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  heading: {
    fontSize: '26px',
    fontWeight: '800',
    color: '#111827',
    margin: '0 0 8px 0',
    textAlign: 'center',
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
    whiteSpace: 'pre-line',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  label: {
    fontSize: '12.5px',
    fontWeight: '700',
    color: '#1F2937',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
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
  },
  registerText: {
    fontSize: '12.5px',
    color: '#6B7280',
    marginTop: '20px',
    marginBottom: 0,
  },
  registerLink: {
    color: '#B91C1C',
    fontWeight: '700',
    textDecoration: 'none',
  },
};