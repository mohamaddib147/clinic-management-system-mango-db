# Clinic Management System — MongoDB + Express.js REST API

This is a NoSQL rebuild of the original relational **Clinic Management System** (the
`clinic_db.sql` project: patients, doctors, departments, appointments, billing, and
medical records). Same system, same entities and relationships — re-implemented as a
MongoDB database with a full Express.js REST API on top.

If you're new to this stack, read the **"How everything fits together"** section near
the bottom before you start changing things — it walks through what each folder does.

---

## 1. Project Description

A clinic needs to track patients, doctors, departments, appointments, billing, and
medical records. This API exposes full CRUD (Create, Read, Update, Delete) for all six
of those entities over HTTP, backed by MongoDB.

**Entities (→ MongoDB collections):**

| Collection         | What it stores                                      | References                          |
|---------------------|------------------------------------------------------|--------------------------------------|
| `patients`          | Patient identity & contact info                      | —                                     |
| `doctors`           | Doctor identity, specialty, contact info              | → `departments` (department)         |
| `departments`       | Department name & location                            | → `doctors` (head_doctor)            |
| `appointments`      | A booked visit                                        | → `patients`, `doctors`              |
| `billing`           | A bill tied to a visit                                 | → `appointments`, `patients`         |
| `medical_records`   | Diagnosis/treatment notes tied to a visit               | → `appointments`                      |

This mirrors the original SQL foreign keys exactly, just expressed as Mongoose
`ObjectId` references instead of SQL foreign keys — see [SQL → Mongo mapping](#5-sql--mongodb-schema-mapping)
below for the full field-by-field breakdown.

---

## 2. Technologies Used

| Tool | Purpose |
|---|---|
| **Node.js** | JavaScript runtime the server runs on |
| **Express.js** | Web framework — handles routing, middleware, requests/responses |
| **MongoDB** | NoSQL database — stores the actual data, as documents in collections |
| **Mongoose** | ODM (Object Data Modeling) library — defines schemas, validation, and gives us `.find()`, `.create()`, etc. on top of the raw MongoDB driver |
| **dotenv** | Loads config (DB connection string, port) from a `.env` file instead of hardcoding it |
| **cors** | Allows the API to be called from a browser running on a different origin |
| **morgan** | Logs each incoming HTTP request to the console (handy while developing) |
| **nodemon** | Auto-restarts the server when you save a file change (dev only) |
| **Postman** | Used to manually test every endpoint — collection included |

---

## 3. Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or later installed
- A MongoDB database — either:
  - **MongoDB Atlas** (cloud, free tier) — what these instructions assume, or
  - A local MongoDB server (`mongod`) if you'd rather run it on your own machine

### Steps

1. **Clone the repository and install dependencies**
   ```bash
   git clone <your-repo-url>
   cd clinic-mongo-api
   npm install
   ```

2. **Create your `.env` file**

   Copy the example file and fill in your own values:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set `MONGO_URI` to your real connection string. If you're using
   MongoDB Atlas:
   - In Atlas, go to your cluster → **Connect** → **Drivers** → copy the connection string
   - It looks like: `mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority`
   - Replace `<password>` with your actual database user password
   - Add a database name right after the `.net/` and before the `?`, e.g.:
     `...mongodb.net/clinic_db?retryWrites=true&w=majority`
     (MongoDB creates the database automatically the first time something is written to it —
     you don't need to create it manually in Atlas first.)

   **Never commit your real `.env` file** — it's already in `.gitignore`. If a password
   ever ends up somewhere public (a screenshot, a commit, a chat log), rotate it in
   Atlas under **Database Access → (your user) → Edit Password**.

3. **Load sample data (optional, but recommended the first time)**
   ```bash
   npm run seed
   ```
   This wipes the 6 collections and inserts a small, consistent sample dataset
   (cleaned up from the original `clinic_db.sql` data — see comments at the top of
   `seed/seed.js` for the few small fixes that were made along the way).

4. **Start the server**
   ```bash
   npm run dev      # auto-restarts on file changes (recommended while developing)
   # or
   npm start        # plain node, no auto-restart
   ```
   You should see:
   ```
   MongoDB connected: <your-cluster-host>/clinic_db
   Server running in development mode on port 5000
   ```

5. **Confirm it's alive**

   Visit `http://localhost:5000/` in a browser, or run:
   ```bash
   curl http://localhost:5000/
   ```
   You should get back `{"success":true,"message":"Clinic API is running"}`.

6. **Test the endpoints with Postman**

   Import `postman_collection.json` (Postman → **Import** → select the file). It
   includes a `baseUrl` variable already set to `http://localhost:5000/api` and a
   ready-made request for every CRUD operation on every entity. Create requests
   automatically save the new document's `_id` into a collection variable, so the
   matching Get/Update/Delete requests below them work immediately without you
   copy-pasting IDs around.

---

## 4. API Endpoints

Base URL: `http://localhost:5000/api`

Every entity below supports the same 5 operations. `<entity>` is one of: `patients`,
`doctors`, `departments`, `appointments`, `billing`, `medical-records`.

| Method | Endpoint | Description |
|---|---|---|
| `POST`   | `/api/<entity>`      | Create a new record |
| `GET`    | `/api/<entity>`      | Get all records (paginated) |
| `GET`    | `/api/<entity>/:id`  | Get one record by its Mongo `_id` |
| `PUT`    | `/api/<entity>/:id`  | Update a record |
| `DELETE` | `/api/<entity>/:id`  | Delete a record |

### Pagination (all "get all" endpoints)
```
GET /api/patients?page=1&limit=10
```
- `page` (default `1`)
- `limit` (default `10`, capped at `100`)

Response shape:
```json
{
  "success": true,
  "total": 4,
  "page": 1,
  "limit": 10,
  "pages": 1,
  "data": [ ... ]
}
```

### Bonus filtering (optional query params)
| Entity | Extra query params |
|---|---|
| `patients` | `?search=sara` (matches first or last name) |
| `doctors` | `?specialty=cardio`, `?department=<departmentId>`, `?search=lina` |
| `departments` | `?search=neuro` |
| `appointments` | `?status=scheduled`, `?doctor=<doctorId>`, `?patient=<patientId>` |
| `billing` | `?payment_status=paid`, `?patient=<patientId>` |
| `medical-records` | `?appointment=<appointmentId>` |

### Sample request bodies

**POST /api/patients**
```json
{
  "first_name": "Sara",
  "last_name": "Ali",
  "date_of_birth": "1998-04-12",
  "gender": "Female",
  "phone": "70123456",
  "email": "sara@example.com"
}
```

**POST /api/doctors**
```json
{
  "first_name": "Omar",
  "last_name": "Hassan",
  "specialty": "Cardiology",
  "department": "<departmentId>",
  "phone": "71111222",
  "email": "omar@example.com",
  "hire_date": "2020-01-15"
}
```

**POST /api/departments**
```json
{
  "name": "Cardiology",
  "location": "Building A",
  "head_doctor": "<doctorId>"
}
```

**POST /api/appointments**
```json
{
  "patient": "<patientId>",
  "doctor": "<doctorId>",
  "appointment_date": "2026-06-25T10:00:00Z",
  "status": "scheduled",
  "notes": "First consultation"
}
```

**POST /api/billing**
```json
{
  "appointment": "<appointmentId>",
  "patient": "<patientId>",
  "total_amount": 150.00,
  "paid_amount": 150.00,
  "payment_status": "paid",
  "bill_date": "2025-07-01"
}
```

**POST /api/medical-records**
```json
{
  "appointment": "<appointmentId>",
  "diagnosis": "Common cold",
  "treatment": "Rest and fluids",
  "prescription": "Paracetamol 500mg",
  "follow_up_date": "2026-07-01"
}
```

### Error response shape
Every error (validation, not found, bad ID, etc.) comes back in the same shape:
```json
{
  "success": false,
  "status": "fail",
  "message": "Patient not found with id 64f1a2b3c4d5e6f7a8b9c0d1"
}
```

| Status | Meaning |
|---|---|
| `400` | Bad request — validation failed, invalid ID format, or a referenced document doesn't exist |
| `404` | Not found — no document with that ID, or an unmatched route |
| `409` | Conflict — duplicate value on a unique field (e.g. an email already in use) |
| `500` | Unexpected server error |

---

## 5. SQL → MongoDB Schema Mapping

| SQL (`clinic_db.sql`) | MongoDB equivalent | Notes |
|---|---|---|
| `patients.patient_id` (PK) | `Patient._id` | Auto-generated by MongoDB |
| `doctors.department_id` (FK) | `Doctor.department` | `ObjectId` ref → `Department` |
| `departments.head_doctor_id` (FK, nullable) | `Department.head_doctor` | `ObjectId` ref → `Doctor`, optional |
| `appointments.patient_id` / `doctor_id` (FK) | `Appointment.patient` / `Appointment.doctor` | `ObjectId` refs |
| `appointments.STATUS` (varchar, default `'scheduled'`) | `Appointment.status` | Mongoose `enum`: `scheduled`, `completed`, `cancelled` |
| `billing.appointment_id` / `patient_id` (FK) | `Billing.appointment` / `Billing.patient` | `ObjectId` refs |
| `billing.payment_status` (varchar, default `'pending'`) | `Billing.payment_status` | Mongoose `enum`: `pending`, `partial`, `paid` |
| `medical_records.appointment_id` (FK) | `MedicalRecord.appointment` | `ObjectId` ref |
| every table's `created_at` (timestamp) | `created_at` | Set automatically via Mongoose `timestamps` option |

**Why no SQL JOINs?** MongoDB doesn't have JOINs. Instead, each "get" endpoint uses
Mongoose's `.populate()` to follow the `ObjectId` reference(s) and embed the related
document directly in the response — e.g. `GET /api/appointments` returns each
appointment with the patient's and doctor's name already filled in, the same
information a SQL `JOIN` would have given you.

---

## 6. How Everything Fits Together (project structure)

```
clinic-mongo-api/
├── config/
│   └── db.js                  # Connects to MongoDB using MONGO_URI
├── models/                    # One Mongoose schema per collection
│   ├── Patient.js
│   ├── Doctor.js
│   ├── Department.js
│   ├── Appointment.js
│   ├── Billing.js
│   └── MedicalRecord.js
├── controllers/                # The actual logic for each CRUD operation
│   ├── patientController.js
│   ├── doctorController.js
│   ├── departmentController.js
│   ├── appointmentController.js
│   ├── billingController.js
│   └── medicalRecordController.js
├── routes/                    # Maps HTTP method + URL -> controller function
│   ├── patientRoutes.js
│   ├── doctorRoutes.js
│   ├── departmentRoutes.js
│   ├── appointmentRoutes.js
│   ├── billingRoutes.js
│   └── medicalRecordRoutes.js
├── middleware/
│   ├── errorHandler.js        # The ONE place that formats every error response
│   └── notFound.js            # Catches requests to URLs that don't exist
├── utils/
│   ├── AppError.js            # Custom error class (message + HTTP status code)
│   ├── asyncHandler.js        # Wraps controllers so thrown errors reach errorHandler
│   └── paginate.js            # Shared page/limit/skip math for "get all" endpoints
├── seed/
│   └── seed.js                # Populates the database with sample data
├── server.js                  # Entry point - wires everything together and listens
├── .env.example                # Template for your own .env (never commit the real one)
├── postman_collection.json     # Import into Postman to test every endpoint
└── package.json
```

**Request lifecycle, end to end** (example: `GET /api/patients/:id`):

1. `server.js` receives the request and matches it to `app.use('/api/patients', patientRoutes)`
2. `routes/patientRoutes.js` matches `GET /:id` and calls `getPatient` from the controller
3. `controllers/patientController.js` → `getPatient`:
   - checks the `:id` is a valid Mongo ObjectId
   - calls `Patient.findById(id)` (defined by `models/Patient.js`)
   - if nothing is found, calls `next(new AppError('Patient not found...', 404))`
   - if found, sends `res.status(200).json({ success: true, data: patient })`
4. If an error was passed to `next()`, Express skips straight to
   `middleware/errorHandler.js`, which formats it into the standard error JSON shape
   and sends the right HTTP status code.

### Validation — where it actually happens
All input validation lives in the **Mongoose schemas** (`models/*.js`):
- **Required fields** → `required: [true, '...']`
- **Data types** → the schema `type` itself (`String`, `Number`, `Date`, `ObjectId`) —
  Mongoose rejects the wrong type automatically
- **Format rules** → `match: [/regex/, '...']` for email/phone, `enum: [...]` for
  status/gender fields, `min`/`max`/`maxlength` for numeric and string limits

Controllers add one more layer on top: before saving a document that references
another collection (e.g. an appointment's `patient` field), they check the referenced
ID is both a valid ObjectId *and* actually exists in the database — so you can't
create an appointment pointing at a patient that doesn't exist.

### Error handling — where it actually happens
- Controllers either throw nothing (success path) or call `next(new AppError(msg, code))`
- `utils/asyncHandler.js` makes sure any *unexpected* thrown error (a bug, a dropped DB
  connection, etc.) also reaches `next()` instead of crashing the server
- `middleware/errorHandler.js` is the single place that turns any error — expected or
  not — into the same consistent JSON response shape

---

## 7. Known data fixes (vs. the original SQL dump)

While converting the data, a couple of small issues from the original `clinic_db.sql`
seed data were cleaned up (documented in detail in `seed/seed.js`):

- The SQL dump had duplicate doctor/department rows (ids 5, 6, 7 were exact copies of
  2, 3, 4) — these look like leftover test inserts and were not carried over.
- `gender` values were inconsistent (`'Female'`, `'F'`, `'M'`) — normalized to
  `Male` / `Female` / `Other` to match a clean validation `enum`.
- Billing record 3 referenced `appointment_id = 2`, which belongs to patient 1 (Sara
  Ali) in the `appointments` table, but the billing row itself listed `patient_id = 2`
  — an inconsistency in the original dump. The seed data fixes this so the bill's
  patient always matches its appointment's patient.

---

## 8. Possible Next Steps (bonus features, not yet implemented)

- **JWT authentication** — protect write operations (`POST`/`PUT`/`DELETE`) behind a
  login system
- **Swagger / OpenAPI docs** — auto-generated, interactive API documentation
- **Advanced filtering** — date ranges on appointments, amount ranges on billing, etc.

---

