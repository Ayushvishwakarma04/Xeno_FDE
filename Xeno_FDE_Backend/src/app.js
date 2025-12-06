const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/health.routes');
const ingestRoutes = require('./routes/ingest.routes');
const customerRoutes = require('./routes/customer.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');

const app = express();

app.use(express.json());
app.use(cors());

app.use('/health', healthRoutes);
app.use('/ingest', ingestRoutes);
app.use('/customers', customerRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);

module.exports = app;
