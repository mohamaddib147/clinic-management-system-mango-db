// routes/billingRoutes.js
const express = require('express');
const router = express.Router();
const {
  createBilling,
  getBillings,
  getBilling,
  updateBilling,
  deleteBilling,
} = require('../controllers/billingController');

router.route('/').post(createBilling).get(getBillings);
router.route('/:id').get(getBilling).put(updateBilling).delete(deleteBilling);

module.exports = router;