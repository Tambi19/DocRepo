import api from './api';

export const uploadDocument = (formData) =>
    api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

export const getAllDocuments = () => api.get('/documents');

export const getDocumentById = (id) => api.get(`/documents/${id}`);

export const getDocumentVersions = (id) => api.get(`/documents/${id}/versions`);

export const deleteDocument = (id) => api.delete(`/documents/${id}`);
