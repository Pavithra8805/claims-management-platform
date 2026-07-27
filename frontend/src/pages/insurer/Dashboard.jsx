import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { StatusBadge, formatCurrency, formatDate, StatCard } from '../../components/shared';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, XCircle, IndianRupee, RefreshCw } from 'lucide-react';

export default function InsurerDashboard() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, totalAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', dateFrom: '', dateTo: '', minAmount: '', maxAmount: '' });

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;
      if (filters.minAmount) params.minAmount = filters.minAmount;
      if (filters.maxAmount) params.maxAmount = filters.maxAmount;
      const [claimsRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/claims`, { params }),
        axios.get(`${API_BASE}/claims/stats`),
      ]);
      setClaims(claimsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchClaims(); }, [fetchClaims]);

  const resetFilters = () => setFilters({ status: '', dateFrom: '', dateTo: '', minAmount: '', maxAmount: '' });

  const hasFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="page-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Claims Dashboard</div>
            <div className="page-subtitle">Review and manage all patient claims</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchClaims}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        <div className="stats-grid">
          <StatCard icon={<FileText size={20} />} value={stats.total} label="Total Claims" color="var(--accent)" />
          <StatCard icon={<Clock size={20} />} value={stats.pending} label="Pending Review" color="var(--warning)" />
          <StatCard icon={<CheckCircle size={20} />} value={stats.approved} label="Approved" color="var(--success)" />
          <StatCard icon={<XCircle size={20} />} value={stats.rejected} label="Rejected" color="var(--danger)" />
          <StatCard icon={<IndianRupee size={20} />} value={formatCurrency(stats.totalAmount)} label="Total Claimed" color="#06b6d4" />
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <select id="filter-status" className="filter-select" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input id="filter-date-from" type="date" className="filter-input" value={filters.dateFrom} onChange={e => setFilters({ ...filters, dateFrom: e.target.value })} title="From Date" />
          <input id="filter-date-to" type="date" className="filter-input" value={filters.dateTo} onChange={e => setFilters({ ...filters, dateTo: e.target.value })} title="To Date" />
          <input id="filter-min" type="number" className="filter-input" placeholder="Min Amount" value={filters.minAmount} onChange={e => setFilters({ ...filters, minAmount: e.target.value })} />
          <input id="filter-max" type="number" className="filter-input" placeholder="Max Amount" value={filters.maxAmount} onChange={e => setFilters({ ...filters, maxAmount: e.target.value })} />
          {hasFilters && <button className="btn btn-secondary btn-sm" onClick={resetFilters}>Clear Filters</button>}
        </div>

        <div className="table-wrapper">
          <div className="table-header">
            <span className="table-title">
              All Claims {claims.length > 0 && <span style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 400 }}>({claims.length} results)</span>}
            </span>
          </div>
          {loading ? (
            <div className="loading-container"><div className="spinner" /> <span>Loading claims...</span></div>
          ) : claims.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No claims found</h3>
              <p>Try adjusting your filters</p>
            </div>
          ) : (
            <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Description</th>
                  <th>Claim Amount</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Approved Amount</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(claim => (
                  <tr key={claim._id} onClick={() => navigate(`/insurer/claims/${claim._id}`)}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{claim.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{claim.email}</div>
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>
                        {claim.description}
                      </div>
                    </td>
                    <td><span className="amount">{formatCurrency(claim.claimAmount)}</span></td>
                    <td><StatusBadge status={claim.status} /></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{formatDate(claim.submissionDate || claim.createdAt)}</td>
                    <td>
                      {claim.approvedAmount != null
                        ? <span className="text-success" style={{ fontWeight: 600 }}>{formatCurrency(claim.approvedAmount)}</span>
                        : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>
                      }
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <button
                        id={`btn-review-${claim._id}`}
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/insurer/claims/${claim._id}`)}
                      >
                        Review
                      </button>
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
