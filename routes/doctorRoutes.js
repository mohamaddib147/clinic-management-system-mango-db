// routes/doctorRoutes.js
const express = require('express');
const router = express.Router();
const {
  createDoctor,
  getDoctors,
  getDoctor,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');

router.route('/').post(createDoctor).get(getDoctors);
router.route('/:id').get(getDoctor).put(updateDoctor).delete(deleteDoctor);

module.exports = router;