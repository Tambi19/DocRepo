const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');
const { createDocumentRecord } = require('../services/documentService');

// POST /api/documents/upload
const uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }

        const { documentName } = req.body;
        if (!documentName) {
            return res.status(400).json({ message: 'documentName is required.' });
        }

        const { tenantId, username } = req.user;
        const filePath = req.file.path.replace(/\\/g, '/'); // Normalize path

        const doc = await createDocumentRecord({
            tenantId,
            documentName,
            filePath,
            uploadedBy: username,
        });

        res.status(201).json({ message: 'Document uploaded successfully.', document: doc });
    } catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ message: 'Server error during upload.', error: err.message });
    }
};

// GET /api/documents — all documents for tenant
const getAllDocuments = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const documents = await Document.find({ tenantId }).sort({ createdAt: -1 });
        res.json(documents);
    } catch (err) {
        console.error('Get all docs error:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

// GET /api/documents/:id — single document with version history
const getDocumentById = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const doc = await Document.findOne({ _id: req.params.id, tenantId });
        if (!doc) return res.status(404).json({ message: 'Document not found.' });
        res.json(doc);
    } catch (err) {
        console.error('Get doc by ID error:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

// GET /api/documents/:id/versions — version history only
const getDocumentVersions = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const doc = await Document.findOne({ _id: req.params.id, tenantId }, 'documentName versions');
        if (!doc) return res.status(404).json({ message: 'Document not found.' });
        res.json({ documentName: doc.documentName, versions: doc.versions });
    } catch (err) {
        console.error('Get versions error:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

// DELETE /api/documents/:id — admin only
const deleteDocument = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const doc = await Document.findOne({ _id: req.params.id, tenantId });
        if (!doc) return res.status(404).json({ message: 'Document not found.' });

        // Remove all version files from disk
        const filesToDelete = doc.versions.map((v) => v.filePath);
        filesToDelete.forEach((filePath) => {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });

        await Document.deleteOne({ _id: req.params.id, tenantId });
        res.json({ message: 'Document and all versions deleted successfully.' });
    } catch (err) {
        console.error('Delete error:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

module.exports = {
    uploadDocument,
    getAllDocuments,
    getDocumentById,
    getDocumentVersions,
    deleteDocument,
};
