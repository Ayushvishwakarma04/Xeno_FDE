const prisma = require('../db/prisma');

const getOrdersByTenant = async (req, res) => {
  try {
    const tenantId = parseInt(req.params.tenantId);
    
    const orders = await prisma.order.findMany({
      where: { tenantId },
      include: {
        customer: true,
      },
    });

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error.message);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getOrdersByTenant,
};
