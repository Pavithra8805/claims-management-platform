import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';

const DEMO_USERS = {
  patient: { email: 'patient@demo.com', password: 'patient123' },
  insurer: { email: 'insurer@demo.com', password: 'insurer123' },
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = () => {
    setEmail(DEMO_USERS[role].email);
    setPassword(DEMO_USERS[role].password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'patient') navigate('/patient/dashboard');
      else navigate('/insurer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-glow" />
      <div className="login-grid">
        {/* Hero Panel */}
        <div className="login-hero">
          <h1 className="login-hero-title">Claims<br />Management<br />Platform</h1>
          <p className="login-hero-sub">A seamless portal for patients to submit claims and insurers to review them — efficiently.</p>
          <div className="login-hero-features">
            {['Submit and track claims in real-time', 'Secure document upload system', 'Insurer review with comments', 'Role-based secure access'].map(f => (
              <div key={f} className="login-feature">
                <div className="login-feature-dot" />
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Form Panel */}
        <div className="login-form-panel">
          <div className="login-logo">
            <div className="icon"><ShieldCheck size={22} color="white" /></div>
            <span className="name">ClaimsPro</span>
          </div>

          <h2 className="login-heading">Welcome back</h2>
          <p className="login-sub">Sign in to access your portal</p>

          <div className="role-tabs">
            <button id="tab-patient" className={`role-tab ${role === 'patient' ? 'active' : ''}`} onClick={() => { setRole('patient'); setEmail(''); setPassword(''); }}>
              Patient
            </button>
            <button id="tab-insurer" className={`role-tab ${role === 'insurer' ? 'active' : ''}`} onClick={() => { setRole('insurer'); setEmail(''); setPassword(''); }}>
              Insurer
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input id="email" type="email" className="form-input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div className="form-group" style={{ position: 'relative' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" type={showPw ? 'text' : 'password'} className="form-input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 14, bottom: 13, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button id="btn-login" type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? <><div className="spinner" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div className="demo-credentials">
            <div className="demo-label">Demo Credentials</div>
            <div className="demo-cred">Email: <strong>{DEMO_USERS[role].email}</strong></div>
            <div className="demo-cred">Password: <strong>{DEMO_USERS[role].password}</strong></div>
            <button id="btn-fill-demo" onClick={fillDemo} className="btn btn-secondary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>
              Fill Demo Credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
