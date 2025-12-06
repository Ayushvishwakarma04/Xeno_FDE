const prisma = require('../db/prisma');

const getCustomersByTenant = async (req, res) => {
  try {
    const tenantId = parseInt(req.params.tenantId);
    
    const customers = await prisma.customer.findMany({
      where: { tenantId },
    });

    res.json(customers);
  } catch (error) {
    console.error('Error fetching customers:', error.message);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getCustomersByTenant,
};
