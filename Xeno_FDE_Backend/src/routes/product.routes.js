const express = require('express');
const { getProductsByTenant } = require('../controllers/product.controller');

const router = express.Router();

router.get('/:tenantId', getProductsByTenant);

module.exports = router;
