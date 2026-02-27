import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getDocumentById, deleteDocument } from '../services/documentService';
import { useAuth } from '../context/AuthContext';

const DocumentDetailsPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [doc, setDoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchDoc = async () => {
            try {
                const res = await getDocumentById(id);
                setDoc(res.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Document not found.');
            } finally {
                setLoading(false);
            }
        };
        fetchDoc();
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${doc.documentName}" and all versions?`)) return;
        setDeleting(true);
        try {
            await deleteDocument(id);
            navigate('/documents');
        } catch (err) {
            alert(err.response?.data?.message || 'Delete failed.');
            setDeleting(false);
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });

    if (loading) return (
        <div className="page-container">
            <div className="loading-state">
                <div className="spinner-lg" />
                <p>Loading document...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="page-container">
            <div className="alert-error">{error}</div>
            <Link to="/documents" className="btn-ghost">← Back to Documents</Link>
        </div>
    );

    return (
        <div className="page-container page-narrow">
            <div className="page-header">
                <div>
                    <Link to="/documents" className="back-link">← Back to Documents</Link>
                    <h1>{doc.documentName}</h1>
                    <p className="page-subtitle">Document details and version history</p>
                </div>
                {user?.role === 'Admin' && (
                    <button className="btn-danger" onClick={handleDelete} disabled={deleting} id="delete-doc-btn">
                        {deleting ? 'Deleting...' : 'Delete Document'}
                    </button>
                )}
            </div>

            {/* Metadata card */}
            <div className="card mb-4">
                <h2 className="card-title">Metadata</h2>
                <div className="meta-grid">
                    <div className="meta-item">
                        <span className="meta-label">Document Name</span>
                        <span className="meta-value">{doc.documentName}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Current Version</span>
                        <span className="meta-value"><span className="version-badge">v{doc.version}</span></span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Uploaded By</span>
                        <span className="meta-value">{doc.uploadedBy}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Tenant</span>
                        <span className="meta-value">{doc.tenantId}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Created At</span>
                        <span className="meta-value">{formatDate(doc.createdAt)}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Total Versions</span>
                        <span className="meta-value">{doc.versions?.length || 1}</span>
                    </div>
                </div>
            </div>

            {/* Version history */}
            <div className="card">
                <h2 className="card-title">Version History</h2>
                {doc.versions && doc.versions.length > 0 ? (
                    <div className="version-list">
                        {[...doc.versions].reverse().map((v) => (
                            <div key={v._id || v.version} className={`version-item ${v.version === doc.version ? 'version-item-current' : ''}`}>
                                <div className="version-icon">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12,6 12,12 16,14" />
                                    </svg>
                                </div>
                                <div className="version-info">
                                    <div className="version-header">
                                        <span className="version-badge">v{v.version}</span>
                                        {v.version === doc.version && <span className="current-tag">Current</span>}
                                    </div>
                                    <p className="version-meta">Uploaded by <strong>{v.uploadedBy}</strong> on {formatDate(v.createdAt)}</p>
                                    <p className="version-path">{v.filePath}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted">No version history available.</p>
                )}
            </div>
        </div>
    );
};

export default DocumentDetailsPage;
