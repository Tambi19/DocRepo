import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadDocument } from '../services/documentService';
import { useAuth } from '../context/AuthContext';

const UploadPage = () => {
    const [form, setForm] = useState({ documentName: '' });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        setFile(selected);
        if (selected && !form.documentName) {
            setForm({ documentName: selected.name });
        }
        setError('');
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const dropped = e.dataTransfer.files[0];
        if (dropped) {
            setFile(dropped);
            if (!form.documentName) setForm({ documentName: dropped.name });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) { setError('Please select a file.'); return; }
        if (!form.documentName.trim()) { setError('Document name is required.'); return; }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('documentName', form.documentName.trim());

        setLoading(true);
        try {
            const res = await uploadDocument(formData);
            setSuccess(`"${res.data.document.documentName}" uploaded as version ${res.data.document.version}!`);
            setFile(null);
            setForm({ documentName: '' });
            setTimeout(() => navigate('/documents'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container page-narrow">
            <div className="page-header">
                <div>
                    <h1>Upload Document</h1>
                    <p className="page-subtitle">Add a new document or upload a new version of an existing one.</p>
                </div>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit}>
                    {/* Drop zone */}
                    <div
                        className={`drop-zone ${file ? 'drop-zone-active' : ''}`}
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                        onClick={() => document.getElementById('file-input').click()}
                    >
                        {file ? (
                            <div className="drop-zone-file">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14,2 14,8 20,8" />
                                </svg>
                                <div>
                                    <p className="file-name">{file.name}</p>
                                    <p className="file-size">{(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <polyline points="16,16 12,12 8,16" />
                                    <line x1="12" y1="12" x2="12" y2="21" />
                                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                </svg>
                                <p>Drag &amp; drop a file here, or <span className="link-text">browse</span></p>
                                <p className="text-muted-sm">Max file size: 50 MB</p>
                            </>
                        )}
                        <input
                            id="file-input"
                            type="file"
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />
                    </div>

                    <div className="form-group mt-4">
                        <label htmlFor="documentName">Document Name</label>
                        <input
                            id="documentName"
                            type="text"
                            name="documentName"
                            value={form.documentName}
                            onChange={(e) => setForm({ documentName: e.target.value })}
                            placeholder="e.g. contract.pdf"
                        />
                        <p className="form-hint">
                            Uploading a document with the same name will create a new version automatically.
                        </p>
                    </div>

                    {error && <div className="alert-error">{error}</div>}
                    {success && <div className="alert-success">{success}</div>}

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => navigate('/documents')}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? <><span className="spinner" /> Uploading...</> : 'Upload Document'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UploadPage;
