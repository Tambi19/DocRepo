# DocRepo – Document Repository Management System

A full-stack, multi-tenant document repository with **Role-Based Access Control (RBAC)** and **document versioning**, built with React, Node.js/Express, and MongoDB.

---

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                     │
│  (Vite + React Router + Axios + Context API)        │
└────────────────────┬────────────────────────────────┘
                     │ HTTP/REST (JWT Bearer Token)
┌────────────────────▼────────────────────────────────┐
│              Node.js / Express Backend               │
│                                                     │
│  Routes → RBAC Middleware → Controllers → Services  │
│                                                     │
│  File Storage: /uploads (via multer)                │
└────────────────────┬────────────────────────────────┘
                     │ Mongoose ODM
┌────────────────────▼────────────────────────────────┐
│                  MongoDB                             │
│  Collections: users, documents                      │
└─────────────────────────────────────────────────────┘
```

All documents are stored in a **single central repository service** (`/backend`). The React frontend and any future modules access documents exclusively through the REST API.

---

## Multi-Tenant Strategy

- Every user belongs to a **tenantId** (e.g., `acme-corp`, `tenant1`).
- The tenantId is embedded in the **JWT token** at login.
- Every API query is **automatically scoped** by `tenantId` — users from one tenant cannot see or modify documents from another tenant, even with a valid token.
- Data isolation is enforced at the **service layer**, not the application layer.

---

## RBAC Design

| Permission           | Admin | Editor | Viewer |
|----------------------|:-----:|:------:|:------:|
| Upload document      | ✅    | ✅     | ❌     |
| View documents       | ✅    | ✅     | ✅     |
| Delete document      | ✅    | ❌     | ❌     |
| View version history | ✅    | ✅     | ✅     |

### How It Works

1. User logs in → receives a **JWT** containing `{ userId, username, role, tenantId }`.
2. Every protected request passes the token as `Authorization: Bearer <token>`.
3. `middleware/auth.js` decodes and validates the token, attaching `req.user`.
4. `middleware/rbac.js` exposes `authorize(["Admin", "Editor"])` — a factory that returns Express middleware checking `req.user.role` against the allowed list.

```js
// Example usage in routes
router.delete('/:id', authenticate, authorize(['Admin']), deleteDocument);
```

---

## Versioning Approach

When a document with the **same name** is uploaded by a user in the **same tenant**:

1. The system queries MongoDB for the latest `version` of that document name.
2. It increments the version number (`v1 → v2 → v3...`).
3. A **new MongoDB document** is created (not an update) with the new file path and version number.
4. Each document record contains a `versions[]` array storing all historical entries:
   ```json
   {
     "documentName": "contract.pdf",
     "version": 3,
     "versions": [
       { "version": 1, "filePath": "...", "uploadedBy": "alice", "createdAt": "..." },
       { "version": 2, "filePath": "...", "uploadedBy": "bob",   "createdAt": "..." },
       { "version": 3, "filePath": "...", "uploadedBy": "alice", "createdAt": "..." }
     ]
   }
   ```

---

## API Documentation

### Auth Endpoints

| Method | Endpoint              | Description           | Auth Required |
|--------|-----------------------|-----------------------|:-------------:|
| POST   | `/api/auth/register`  | Register a new user   | No            |
| POST   | `/api/auth/login`     | Login and get JWT     | No            |

**Register body:**
```json
{ "username": "alice", "password": "pass123", "role": "Admin", "tenantId": "acme-corp" }
```

**Login body:**
```json
{ "username": "alice", "password": "pass123" }
```

**Login response:**
```json
{
  "token": "<jwt>",
  "user": { "userId": "...", "username": "alice", "role": "Admin", "tenantId": "acme-corp" }
}
```

---

### Document Endpoints

All document endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint                       | Roles Allowed         | Description                    |
|--------|--------------------------------|-----------------------|--------------------------------|
| POST   | `/api/documents/upload`        | Admin, Editor         | Upload a document              |
| GET    | `/api/documents`               | Admin, Editor, Viewer | List all documents (tenant)    |
| GET    | `/api/documents/:id`           | Admin, Editor, Viewer | Get document + version history |
| GET    | `/api/documents/:id/versions`  | Admin, Editor, Viewer | Get version history only       |
| DELETE | `/api/documents/:id`           | Admin only            | Delete document + all versions |

**Upload request (multipart/form-data):**
```
file:          <binary file>
documentName:  "contract.pdf"
```

**Document schema (response):**
```json
{
  "_id": "...",
  "tenantId": "acme-corp",
  "documentName": "contract.pdf",
  "filePath": "backend/uploads/contract-1709000000.pdf",
  "version": 2,
  "uploadedBy": "alice",
  "createdAt": "2024-02-27T05:38:31.000Z",
  "versions": [
    { "version": 1, "filePath": "...", "uploadedBy": "alice", "createdAt": "..." },
    { "version": 2, "filePath": "...", "uploadedBy": "alice", "createdAt": "..." }
  ]
}
```

---

## Project Structure

```
Legal buddy/
├── backend/
│   ├── controllers/
│   │   ├── authController.js       # Register, login
│   │   └── documentController.js   # Upload, list, get, delete
│   ├── middleware/
│   │   ├── auth.js                 # JWT authentication
│   │   └── rbac.js                 # Role-based access control
│   ├── models/
│   │   ├── Document.js             # Document + versions schema
│   │   └── User.js                 # User schema with bcrypt
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── documentRoutes.js
│   ├── services/
│   │   └── documentService.js      # Versioning logic
│   ├── uploads/                    # Stored files (auto-created)
│   ├── .env
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DocumentListPage.jsx
    │   │   ├── UploadPage.jsx
    │   │   └── DocumentDetailsPage.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   └── documentService.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    └── index.html
```

---

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port 27017

### 1. Start MongoDB

Make sure your local MongoDB instance is running:
```bash
# Windows (if installed as service) – it may already be running
# Or start manually:
mongod --dbpath "C:/data/db"
```

### 2. Start the Backend

```bash
cd backend
npm install       # if not already done
npm run dev
```

Server starts at: **http://localhost:5000**

### 3. Start the Frontend

```bash
cd frontend
npm install       # if not already done
npm run dev
```

App opens at: **http://localhost:5173**

### 4. Create Your First Users

Use the **Register** page in the UI (or curl):

```bash
# Admin user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123","role":"Admin","tenantId":"my-company"}'

# Editor user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"editor","password":"editor123","role":"Editor","tenantId":"my-company"}'

# Viewer user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"viewer","password":"viewer123","role":"Viewer","tenantId":"my-company"}'
```

### 5. Test Document Versioning

1. Login as Admin or Editor.
2. Upload a file named `contract.pdf` → version 1.
3. Upload the same document name again → version 2.
4. Click the document to see version history.

---

## Environment Variables (backend/.env)

| Variable      | Default                              | Description                    |
|---------------|--------------------------------------|--------------------------------|
| `PORT`        | `5000`                               | Express server port            |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/docrepo`  | MongoDB connection string      |
| `JWT_SECRET`  | `super_secret_jwt_key_2024`          | Secret key for signing JWTs    |

> **Note:** Change `JWT_SECRET` to a strong random value in production.
