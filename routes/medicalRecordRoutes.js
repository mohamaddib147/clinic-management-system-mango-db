// routes/medicalRecordRoutes.js
const express = require('express');
const router = express.Router();
const {
  createMedicalRecord,
  getMedicalRecords,
  getMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
} = require('../controllers/medicalRecordController');

router.route('/').post(createMedicalRecord).get(getMedicalRecords);
router.route('/:id').get(getMedicalRecord).put(updateMedicalRecord).delete(deleteMedicalRecord);

module.exports = router;