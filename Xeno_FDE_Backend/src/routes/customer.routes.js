const express = require('express');
const { getCustomersByTenant } = require('../controllers/customer.controller');

const router = express.Router();

router.get('/:tenantId', getCustomersByTenant);

module.exports = router;
