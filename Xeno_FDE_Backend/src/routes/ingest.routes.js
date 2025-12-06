const express = require('express');
const { ingestData } = require('../controllers/ingest.controller');

const router = express.Router();

router.post('/:tenantId', ingestData);

module.exports = router;
