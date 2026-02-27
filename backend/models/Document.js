const mongoose = require('mongoose');

const versionEntrySchema = new mongoose.Schema({
    version: { type: Number, required: true },
    filePath: { type: String, required: true },
    uploadedBy: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

const documentSchema = new mongoose.Schema(
    {
        tenantId: { type: String, required: true, index: true },
        documentName: { type: String, required: true },
        filePath: { type: String, required: true },
        version: { type: Number, required: true, default: 1 },
        uploadedBy: { type: String, required: true },
        versions: [versionEntrySchema],
    },
    { timestamps: true }
);

// Compound index to prevent collision and speed up tenant-scoped queries
documentSchema.index({ tenantId: 1, documentName: 1 });

module.exports = mongoose.model('Document', documentSchema);
