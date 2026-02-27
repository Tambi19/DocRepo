const Document = require('../models/Document');

/**
 * Get the next version number for a document with the same name in the same tenant.
 * Returns 1 if no previous document exists.
 */
const getNextVersion = async (tenantId, documentName) => {
    const existing = await Document.findOne({ tenantId, documentName }).sort({ version: -1 });
    if (!existing) return 1;
    return existing.version + 1;
};

/**
 * Create a new document record.
 * Populates the `versions` array with the new version entry.
 */
const createDocumentRecord = async ({ tenantId, documentName, filePath, uploadedBy }) => {
    const version = await getNextVersion(tenantId, documentName);

    const doc = new Document({
        tenantId,
        documentName,
        filePath,
        version,
        uploadedBy,
        versions: [
            {
                version,
                filePath,
                uploadedBy,
                createdAt: new Date(),
            },
        ],
    });

    await doc.save();
    return doc;
};

module.exports = { getNextVersion, createDocumentRecord };
