import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllDocuments, deleteDocument } from '../services/documentService';
import { useAuth } from '../context/AuthContext';

const DocumentListPage = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(null);
    const { user } = useAuth();

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const res = await getAllDocuments();
            setDocuments(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch documents.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}" and all its versions?`)) return;
        setDeleting(id);
        try {
            await deleteDocument(id);
            setDocuments((prev) => prev.filter((d) => d._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete document.');
        } finally {
            setDeleting(null);
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
        });

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>Documents</h1>
                    <p className="page-subtitle">
                        {documents.length} document{documents.length !== 1 ? 's' : ''} in <strong>{user?.tenantId}</strong>
                    </p>
                </div>
                {(user?.role === 'Admin' || user?.role === 'Editor') && (
                    <Link to="/upload" className="btn-primary">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Upload Document
                    </Link>
                )}
            </div>

            {loading && (
                <div className="loading-state">
                    <div className="spinner-lg" />
                    <p>Loading documents...</p>
                </div>
            )}

            {error && <div className="alert-error">{error}</div>}

            {!loading && !error && documents.length === 0 && (
                <div className="empty-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14,2 14,8 20,8" />
                    </svg>
                    <h3>No documents yet</h3>
                    <p>Upload your first document to get started.</p>
                </div>
            )}

            {!loading && documents.length > 0 && (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Document Name</th>
                                <th>Version</th>
                                <th>Uploaded By</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {documents.map((doc) => (
                                <tr key={doc._id}>
                                    <td>
                                        <div className="doc-name-cell">
                                            <div className="doc-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                    <polyline points="14,2 14,8 20,8" />
                                                </svg>
                                            </div>
                                            <span>{doc.documentName}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="version-badge">v{doc.version}</span>
                                    </td>
                                    <td className="text-muted">{doc.uploadedBy}</td>
                                    <td className="text-muted">{formatDate(doc.createdAt)}</td>
                                    <td>
                                        <div className="action-btns">
                                            <Link to={`/documents/${doc._id}`} className="btn-sm btn-ghost">
                                                View
                                            </Link>
                                            {user?.role === 'Admin' && (
                                                <button
                                                    className="btn-sm btn-danger"
                                                    onClick={() => handleDelete(doc._id, doc.documentName)}
                                                    disabled={deleting === doc._id}
                                                    id={`delete-${doc._id}`}
                                                >
                                                    {deleting === doc._id ? '...' : 'Delete'}
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DocumentListPage;
