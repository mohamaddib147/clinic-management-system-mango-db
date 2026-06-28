// routes/departmentRoutes.js
const express = require('express');
const router = express.Router();
const {
  createDepartment,
  getDepartments,
  getDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');

router.route('/').post(createDepartment).get(getDepartments);
router.route('/:id').get(getDepartment).put(updateDepartment).delete(deleteDepartment);

module.exports = router;