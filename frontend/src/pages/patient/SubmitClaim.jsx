import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth, API_BASE } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { Upload, FileText, CheckCircle, ArrowLeft } from 'lucide-react';

export default function SubmitClaim() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', claimAmount: '', description: '' });
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (!form.claimAmount || Number(form.claimAmount) <= 0) e.claimAmount = 'Enter a valid amount';
    if (!form.description.trim()) e.description = 'Description is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (file) data.append('document', file);
      await axios.post(`${API_BASE}/claims`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Claim submitted successfully!');
      navigate('/patient/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit claim');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  }, []);

  return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <button className="btn btn-secondary btn-sm" style={{ marginBottom: 12 }} onClick={() => navigate('/patient/dashboard')}>
              <ArrowLeft size={15} /> Back to Dashboard
            </button>
            <div className="page-title">Submit a Claim</div>
            <div className="page-subtitle">Fill in the details below and upload your supporting document</div>
          </div>
        </div>

        <div style={{ maxWidth: 680 }}>
          <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32 }}>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="claim-name">Full Name</label>
                <input id="claim-name" className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Alice Johnson" />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="claim-email">Email Address</label>
                <input id="claim-email" type="email" className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="alice@example.com" />
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="claim-amount">Claim Amount (₹)</label>
              <input id="claim-amount" type="number" className="form-input" value={form.claimAmount} onChange={e => setForm({ ...form, claimAmount: e.target.value })} placeholder="e.g. 25000" min="1" />
              {errors.claimAmount && <div className="form-error">{errors.claimAmount}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="claim-desc">Description</label>
              <textarea id="claim-desc" className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your claim — reason for the expense, treatment details, etc." rows={4} />
              {errors.description && <div className="form-error">{errors.description}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Supporting Document</label>
              <label
                htmlFor="claim-doc"
                className={`upload-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
              >
                <input id="claim-doc" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={e => setFile(e.target.files[0])} style={{ display: 'none' }} />
                {file ? (
                  <>
                    <CheckCircle size={28} color="var(--success)" style={{ margin: '0 auto 8px' }} />
                    <div className="upload-text" style={{ color: 'var(--success)', fontWeight: 600 }}>{file.name}</div>
                    <div className="upload-hint">{(file.size / 1024).toFixed(1)} KB — click to change</div>
                  </>
                ) : (
                  <>
                    <Upload size={28} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                    <div className="upload-text">Drop your document here or <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>browse</span></div>
                    <div className="upload-hint">PDF, JPG, PNG, DOC up to 10MB</div>
                  </>
                )}
              </label>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/patient/dashboard')}>Cancel</button>
              <button id="btn-submit-claim" type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><div className="spinner" /> Submitting...</> : <><FileText size={16} /> Submit Claim</>}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
