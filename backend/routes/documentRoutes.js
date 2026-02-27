const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const {
    uploadDocument,
    getAllDocuments,
    getDocumentById,
    getDocumentVersions,
    deleteDocument,
} = require('../controllers/documentController');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = path.extname(file.originalname);
        cb(null, `${path.basename(file.originalname, ext)}-${uniqueSuffix}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
});

// Routes
router.post('/upload', authenticate, authorize(['Admin', 'Editor']), upload.single('file'), uploadDocument);
router.get('/', authenticate, getAllDocuments);
router.get('/:id', authenticate, getDocumentById);
router.get('/:id/versions', authenticate, getDocumentVersions);
router.delete('/:id', authenticate, authorize(['Admin']), deleteDocument);

module.exports = router;
