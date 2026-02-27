import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as apiRegister } from '../services/authService';

const RegisterPage = () => {
    const [form, setForm] = useState({ username: '', password: '', role: 'Viewer', tenantId: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.username || !form.password || !form.tenantId) {
            setError('All fields are required.');
            return;
        }
        setLoading(true);
        try {
            await apiRegister(form);
            setSuccess('Account created! Redirecting to login...');
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-icon">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                        </svg>
                    </div>
                    <h1>Create Account</h1>
                    <p>Join DocRepo today</p>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="reg-username">Username</label>
                        <input id="reg-username" type="text" name="username" value={form.username} onChange={handleChange} placeholder="Choose a username" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-password">Password</label>
                        <input id="reg-password" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Choose a password" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-tenantId">Organization ID (TenantId)</label>
                        <input id="reg-tenantId" type="text" name="tenantId" value={form.tenantId} onChange={handleChange} placeholder="e.g. acme-corp" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-role">Role</label>
                        <select id="reg-role" name="role" value={form.role} onChange={handleChange}>
                            <option value="Admin">Admin</option>
                            <option value="Editor">Editor</option>
                            <option value="Viewer">Viewer</option>
                        </select>
                    </div>
                    {error && <div className="alert-error">{error}</div>}
                    {success && <div className="alert-success">{success}</div>}
                    <button type="submit" className="btn-primary btn-full" disabled={loading}>
                        {loading ? <span className="spinner" /> : 'Create Account'}
                    </button>
                </form>
                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
