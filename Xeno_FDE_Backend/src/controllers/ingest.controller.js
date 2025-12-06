const axios = require('axios');
const TenantModel = require('../models/tenant.model');
const CustomerModel = require('../models/customer.model');
const ProductModel = require('../models/product.model');
const OrderModel = require('../models/order.model');

const ingestData = async (req, res) => {
  try {
    const tenantId = parseInt(req.params.tenantId);
    
    const tenant = await TenantModel.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const apiVersion = '2024-04';
    const baseURL = `https://${tenant.domain}/admin/api/${apiVersion}/`;
    const headers = {
      'X-Shopify-Access-Token': tenant.apiToken,
    };

    // Fetch and upsert customers
    const customersResponse = await axios.get(`${baseURL}customers.json?limit=250`, { headers });
    const customers = customersResponse.data.customers || [];
    
    for (const customer of customers) {
      await CustomerModel.upsert(customer.id.toString(), {
        email: customer.email,
        firstName: customer.first_name,
        lastName: customer.last_name,
        tenantId: tenantId,
      });
    }

    // Fetch and upsert products
    const productsResponse = await axios.get(`${baseURL}products.json?limit=250`, { headers });
    const products = productsResponse.data.products || [];
    
    for (const product of products) {
      const price = product.variants && product.variants[0] ? product.variants[0].price : null;
      await ProductModel.upsert(product.id.toString(), {
        title: product.title,
        price: price,
        tenantId: tenantId,
      });
    }

    // Fetch and upsert orders
    const ordersResponse = await axios.get(`${baseURL}orders.json?limit=250&status=any`, { headers });
    const orders = ordersResponse.data.orders || [];
    
    for (const order of orders) {
      let customerId = null;
      if (order.customer && order.customer.id) {
        const customer = await CustomerModel.findByShopifyId(order.customer.id.toString());
        if (customer) {
          customerId = customer.id;
        }
      }
      
      await OrderModel.upsert(order.id.toString(), {
        totalPrice: order.total_price,
        createdAt: order.created_at ? new Date(order.created_at) : null,
        customerId: customerId,
        tenantId: tenantId,
      });
    }

    res.json({
      success: true,
      ingested: {
        customers: customers.length,
        products: products.length,
        orders: orders.length,
      },
    });
  } catch (error) {
    console.error('Ingestion error:', error.message);
    if (error.response) {
      console.error('Shopify response:', error.response.status, error.response.data);
    }
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  ingestData,
};
