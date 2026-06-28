// server.js
//
// Entry point. Loads env vars, connects to MongoDB, wires up all middleware
// and routers, and starts listening.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// Routers - one per entity/collection
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const billingRoutes = require('./routes/billingRoutes');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');

// 1) Connect to MongoDB before anything else
connectDB();

const app = express();

// 2) Global middleware
app.use(cors());                // allow requests from any origin (fine for a learning project)
app.use(express.json());        // parse incoming JSON request bodies into req.body
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));       // log each incoming request to the console
}

// 3) Health check - useful to confirm the server is up without touching the DB
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Clinic API is running' });
});

// 4) Mount each entity's router under /api/<entity>
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/medical-records', medicalRecordRoutes);

// 5) Anything that didn't match a route above -> 404
app.use(notFound);

// 6) Central error handler - must be registered LAST
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});