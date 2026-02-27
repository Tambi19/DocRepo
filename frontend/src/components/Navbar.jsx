import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const roleColors = {
        Admin: '#ef4444',
        Editor: '#f59e0b',
        Viewer: '#22c55e',
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14,2 14,8 20,8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10,9 9,9 8,9" />
                </svg>
                <span>DocRepo</span>
            </div>

            {user && (
                <div className="navbar-links">
                    <Link to="/documents" className="nav-link">Documents</Link>
                    {(user.role === 'Admin' || user.role === 'Editor') && (
                        <Link to="/upload" className="nav-link">Upload</Link>
                    )}
                </div>
            )}

            {user && (
                <div className="navbar-right">
                    <div className="user-info">
                        <span className="username">{user.username}</span>
                        <span
                            className="role-badge"
                            style={{ background: roleColors[user.role] || '#6366f1' }}
                        >
                            {user.role}
                        </span>
                        <span className="tenant-chip">Tenant: {user.tenantId}</span>
                    </div>
                    <button className="btn-logout" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
