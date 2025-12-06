const express = require('express');
const { getOrdersByTenant } = require('../controllers/order.controller');

const router = express.Router();

router.get('/:tenantId', getOrdersByTenant);

module.exports = router;
