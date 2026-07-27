import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../../context/AuthContext';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { StatusBadge, formatCurrency, formatDate, StatCard } from '../../components/shared';
import { FilePlus, FileText, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_BASE}/claims/my`)
      .then(r => setClaims(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: claims.length,
    pending: claims.filter(c => c.status === 'Pending').length,
    approved: claims.filter(c => c.status === 'Approved').length,
    rejected: claims.filter(c => c.status === 'Rejected').length,
  };

  return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">My Claims</div>
            <div className="page-subtitle">Welcome back, {user?.name}! Track all your submitted claims here.</div>
          </div>
          <button id="btn-new-claim" className="btn btn-primary" onClick={() => navigate('/patient/submit')}>
            <FilePlus size={16} /> New Claim
          </button>
        </div>

        <div className="stats-grid">
          <StatCard icon={<FileText size={20} />} value={stats.total} label="Total Claims" color="var(--accent)" />
          <StatCard icon={<Clock size={20} />} value={stats.pending} label="Pending" color="var(--warning)" />
          <StatCard icon={<CheckCircle size={20} />} value={stats.approved} label="Approved" color="var(--success)" />
          <StatCard icon={<XCircle size={20} />} value={stats.rejected} label="Rejected" color="var(--danger)" />
        </div>

        <div className="table-wrapper">
          <div className="table-header">
            <span className="table-title">Submitted Claims</span>
          </div>
          {loading ? (
            <div className="loading-container"><div className="spinner" /> <span>Loading claims...</span></div>
          ) : claims.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No claims yet</h3>
              <p>Submit your first claim to get started</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/patient/submit')}>
                <FilePlus size={15} /> Submit Claim
              </button>
            </div>
          ) : (
            <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Claim Details</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Submission Date</th>
                  <th>Approved Amount</th>
                  <th>Comments</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(claim => (
                  <tr key={claim._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{claim.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{claim.email}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{claim.description}</div>
                    </td>
                    <td><span className="amount">{formatCurrency(claim.claimAmount)}</span></td>
                    <td><StatusBadge status={claim.status} /></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(claim.submissionDate || claim.createdAt)}</td>
                    <td>
                      {claim.approvedAmount != null
                        ? <span className="text-success" style={{ fontWeight: 600 }}>{formatCurrency(claim.approvedAmount)}</span>
                        : <span className="text-muted">—</span>
                      }
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      {claim.insurerComments
                        ? <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{claim.insurerComments}"</span>
                        : <span className="text-muted">—</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
