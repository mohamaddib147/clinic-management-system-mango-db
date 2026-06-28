// routes/patientRoutes.js
const express = require('express');
const router = express.Router();
const {
  createPatient,
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');

router.route('/').post(createPatient).get(getPatients);
router.route('/:id').get(getPatient).put(updatePatient).delete(deletePatient);

module.exports = router;