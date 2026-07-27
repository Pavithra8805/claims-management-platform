import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, FilePlus, LogOut, ShieldCheck, FileText } from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isPatient = user?.role === 'patient';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <ShieldCheck size={20} color="white" />
        </div>
        <span className="logo-text">ClaimsPro</span>
      </div>

      <div className="nav-section">Navigation</div>

      {isPatient ? (
        <>
          <NavLink to="/patient/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={17} /> My Claims
          </NavLink>
          <NavLink to="/patient/submit" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <FilePlus size={17} /> Submit Claim
          </NavLink>
        </>
      ) : (
        <>
          <NavLink to="/insurer/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={17} /> All Claims
          </NavLink>
          <NavLink to="/insurer/claims" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <FileText size={17} /> Review Queue
          </NavLink>
        </>
      )}

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button className="nav-item" onClick={handleLogout} style={{ color: 'var(--danger)', marginTop: 8 }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}
