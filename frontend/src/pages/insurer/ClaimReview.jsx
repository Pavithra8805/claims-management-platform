import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { StatusBadge, formatCurrency, formatDate } from '../../components/shared';
import { ArrowLeft, CheckCircle, XCircle, FileDown, User, Mail, Calendar, IndianRupee } from 'lucide-react';

export default function ClaimReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ status: '', approvedAmount: '', insurerComments: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API_BASE}/claims/${id}`)
      .then(r => {
        setClaim(r.data);
        setForm({
          status: r.data.status || 'Pending',
          approvedAmount: r.data.approvedAmount ?? '',
          insurerComments: r.data.insurerComments || '',
        });
      })
      .catch(() => toast.error('Failed to load claim'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (newStatus) => {
    if (newStatus === 'Approved' && (!form.approvedAmount || Number(form.approvedAmount) < 0)) {
      setError('Approved amount is required when approving a claim');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        status: newStatus,
        insurerComments: form.insurerComments || null,
        ...(newStatus === 'Approved' ? { approvedAmount: Number(form.approvedAmount) } : {}),
      };
      const res = await axios.patch(`${API_BASE}/claims/${id}`, payload);
      setClaim(res.data);
      setForm(f => ({ ...f, status: newStatus }));
      toast.success(`Claim ${newStatus.toLowerCase()} successfully!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="loading-container"><div className="spinner" /><span>Loading claim...</span></div>
      </main>
    </div>
  );

  if (!claim) return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="empty-state"><h3>Claim not found</h3></div>
      </main>
    </div>
  );

  const isResolved = claim.status !== 'Pending';

  return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <button className="btn btn-secondary btn-sm" style={{ marginBottom: 12 }} onClick={() => navigate('/insurer/dashboard')}>
              <ArrowLeft size={15} /> Back to Dashboard
            </button>
            <div className="page-title">Claim Review</div>
            <div className="page-subtitle">Claim ID: <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: 13 }}>{id}</span></div>
          </div>
          <StatusBadge status={claim.status} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>
          {/* Claim Details */}
          <div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 28, marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Claim Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <div className="detail-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Patient Name</div>
                  <div className="detail-value">{claim.name}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label"><Mail size={12} style={{ display: 'inline', marginRight: 4 }} />Email</div>
                  <div className="detail-value">{claim.email}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label"><IndianRupee size={12} style={{ display: 'inline', marginRight: 4 }} />Claim Amount</div>
                  <div className="detail-value amount">{formatCurrency(claim.claimAmount)}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label"><Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />Submitted On</div>
                  <div className="detail-value">{formatDate(claim.submissionDate || claim.createdAt)}</div>
                </div>
                <div className="detail-item detail-full">
                  <div className="detail-label">Description</div>
                  <div className="detail-value" style={{ lineHeight: 1.7, fontSize: 14 }}>{claim.description}</div>
                </div>
              </div>
            </div>

            {/* Document */}
            {claim.documentPath && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Supporting Document</h3>
                <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${claim.documentPath}`} target="_blank" rel="noopener noreferrer" className="doc-link">
                  <FileDown size={16} />
                  {claim.documentName || 'View Document'}
                </a>
              </div>
            )}

            {/* Previous Decision */}
            {isResolved && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginTop: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Decision</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <div className="detail-label">Status</div>
                    <div className="detail-value"><StatusBadge status={claim.status} /></div>
                  </div>
                  {claim.approvedAmount != null && (
                    <div className="detail-item">
                      <div className="detail-label">Approved Amount</div>
                      <div className="detail-value text-success" style={{ fontWeight: 700 }}>{formatCurrency(claim.approvedAmount)}</div>
                    </div>
                  )}
                  {claim.insurerComments && (
                    <div className="detail-item detail-full">
                      <div className="detail-label">Comments</div>
                      <div className="detail-value" style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>"{claim.insurerComments}"</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Panel */}
          <div className="review-panel" style={{ position: 'sticky', top: 32 }}>
            <h3 className="review-title">
              {isResolved ? 'Update Decision' : 'Make a Decision'}
            </h3>

            {error && <div className="alert alert-error">{error}</div>}

            {isResolved && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Current status: </span>
                <StatusBadge status={claim.status} />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="approved-amount">Approved Amount (₹)</label>
              <input
                id="approved-amount"
                type="number"
                className="form-input"
                placeholder="Enter approved amount"
                value={form.approvedAmount}
                onChange={e => setForm({ ...form, approvedAmount: e.target.value })}
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="insurer-comments">Comments / Reason</label>
              <textarea
                id="insurer-comments"
                className="form-input"
                rows={4}
                placeholder="Add notes or reason for the decision..."
                value={form.insurerComments}
                onChange={e => setForm({ ...form, insurerComments: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                id="btn-approve"
                className="btn btn-success"
                style={{ justifyContent: 'center' }}
                disabled={submitting}
                onClick={() => handleUpdate('Approved')}
              >
                {submitting ? <div className="spinner" /> : <CheckCircle size={16} />}
                Approve Claim
              </button>
              <button
                id="btn-reject"
                className="btn btn-danger"
                style={{ justifyContent: 'center' }}
                disabled={submitting}
                onClick={() => handleUpdate('Rejected')}
              >
                {submitting ? <div className="spinner" /> : <XCircle size={16} />}
                Reject Claim
              </button>
            </div>

            <div className="divider" />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              ⚠️ Once a decision is made, the patient will be able to see the updated status on their dashboard.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
