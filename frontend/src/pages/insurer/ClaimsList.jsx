import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { StatusBadge, formatCurrency, formatDate } from '../../components/shared';
import { Eye } from 'lucide-react';

export default function InsurerClaimsList() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_BASE}/claims`, { params: { status: 'Pending' } })
      .then(r => setClaims(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Review Queue</div>
            <div className="page-subtitle">Claims pending your review</div>
          </div>
        </div>
        <div className="table-wrapper">
          <div className="table-header">
            <span className="table-title">Pending Claims ({claims.length})</span>
          </div>
          {loading ? (
            <div className="loading-container"><div className="spinner" /><span>Loading...</span></div>
          ) : claims.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <h3>All caught up!</h3>
              <p>No pending claims to review</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Claim Amount</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(c => (
                  <tr key={c._id} onClick={() => navigate(`/insurer/claims/${c._id}`)}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.email}</div>
                    </td>
                    <td><span className="amount">{formatCurrency(c.claimAmount)}</span></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{formatDate(c.submissionDate || c.createdAt)}</td>
                    <td onClick={e => e.stopPropagation()}>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate(`/insurer/claims/${c._id}`)}>
                        <Eye size={14} /> Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
