'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, ShoppingBag, DollarSign, TrendingUp, Award, RefreshCw, Moon, Sun } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_BASE = 'http://localhost:4000';
const TENANT_ID = 1;

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [customersRes, ordersRes, productsRes] = await Promise.all([
        axios.get(`${API_BASE}/customers/${TENANT_ID}`),
        axios.get(`${API_BASE}/orders/${TENANT_ID}`),
        axios.get(`${API_BASE}/products/${TENANT_ID}`),
      ]);
      
      setCustomers(customersRes.data);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const savedMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedMode);
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) {
      document.body.style.backgroundColor = '#1a1a1a';
    } else {
      document.body.style.backgroundColor = '#f5f7fa';
    }
  }, [darkMode]);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorBox}>
          <h2>⚠️ Error</h2>
          <p>{error}</p>
          <button style={styles.retryButton} onClick={fetchData}>
            <RefreshCw size={18} />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const totalCustomers = customers.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.totalPrice || 0), 0).toFixed(2);

  // Show each order as a separate point
  const revenueData = orders
    .filter(order => order.createdAt)
    .map((order, index) => ({
      order: `Order ${index + 1}`,
      revenue: parseFloat(order.totalPrice || 0),
      date: new Date(order.createdAt).toLocaleString(),
      orderId: order.shopifyId,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Aggregate customer spend
  const customerSpend = {};
  orders.forEach(order => {
    if (order.customer) {
      const customerId = order.customer.id;
      
      if (!customerSpend[customerId]) {
        const name = order.customer.firstName && order.customer.lastName
          ? `${order.customer.firstName} ${order.customer.lastName}`
          : order.customer.email || `Customer #${order.customer.shopifyId}`;
        
        customerSpend[customerId] = { 
          name, 
          email: order.customer.email || 'N/A', 
          spend: 0 
        };
      }
      customerSpend[customerId].spend += parseFloat(order.totalPrice || 0);
    }
  });

  const topCustomers = Object.values(customerSpend)
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 5);

  const theme = darkMode ? darkTheme : lightTheme;

  return (
    <div style={{...styles.container, ...theme.container}}>
      <div style={styles.headerSection}>
        <h1 style={{...styles.header, ...theme.text}}>Shopify Insights Dashboard</h1>
        <div style={styles.buttonGroup}>
          <button 
            style={{...styles.darkModeButton, ...theme.darkModeButton}} 
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button style={styles.refreshButton} onClick={fetchData}>
            <RefreshCw size={20} />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>
      
      <div style={styles.metricsGrid}>
        <div style={{...styles.metricCard, ...theme.card}}>
          <div style={{...styles.metricIcon, backgroundColor: '#10b981'}}>
            <Users size={32} color="white" />
          </div>
          <div style={styles.metricContent}>
            <p style={styles.metricLabel}>Total Customers</p>
            <p style={{...styles.metricValue, ...theme.text}}>{totalCustomers}</p>
          </div>
        </div>

        <div style={{...styles.metricCard, ...theme.card}}>
          <div style={{...styles.metricIcon, backgroundColor: '#3b82f6'}}>
            <ShoppingBag size={32} color="white" />
          </div>
          <div style={styles.metricContent}>
            <p style={styles.metricLabel}>Total Orders</p>
            <p style={{...styles.metricValue, ...theme.text}}>{totalOrders}</p>
          </div>
        </div>

        <div style={{...styles.metricCard, ...theme.card}}>
          <div style={{...styles.metricIcon, backgroundColor: '#10b981'}}>
            <DollarSign size={32} color="white" />
          </div>
          <div style={styles.metricContent}>
            <p style={styles.metricLabel}>Total Revenue</p>
            <p style={{...styles.metricValue, ...theme.text}}>${totalRevenue}</p>
          </div>
        </div>
      </div>

      <div style={{...styles.chartCard, ...theme.card}}>
        <div style={styles.cardHeader}>
          <TrendingUp size={24} color="#10b981" />
          <h2 style={{...styles.cardTitle, ...theme.text}}>Revenue Over Time</h2>
        </div>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
            <XAxis 
              dataKey="order" 
              stroke={darkMode ? '#9ca3af' : '#6b7280'}
            />
            <YAxis stroke={darkMode ? '#9ca3af' : '#6b7280'} />
            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? '#2d3748' : 'white',
                border: `1px solid ${darkMode ? '#4a5568' : '#e5e7eb'}`,
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                color: darkMode ? '#f7fafc' : '#1f2937'
              }}
              formatter={(value, name) => {
                if (name === 'revenue') return [`$${value.toFixed(2)}`, 'Order Amount'];
                return [value, name];
              }}
              labelFormatter={(label, payload) => {
                if (payload && payload[0]) {
                  return `${label} - ${payload[0].payload.date}`;
                }
                return label;
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              name="Order Amount"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 6 }}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{...styles.tableCard, ...theme.card}}>
        <div style={styles.cardHeader}>
          <Award size={24} color="#10b981" />
          <h2 style={{...styles.cardTitle, ...theme.text}}>Top 5 Customers by Spend</h2>
        </div>
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={{...styles.th, ...theme.th}}>Rank</th>
                <th style={{...styles.th, ...theme.th}}>Customer</th>
                <th style={{...styles.th, ...theme.th}}>Email</th>
                <th style={{...styles.th, ...theme.th}}>Total Spend</th>
              </tr>
            </thead>
            <tbody>
              {topCustomers.map((customer, idx) => (
                <tr key={idx} style={{...styles.tr, ...theme.tr}}>
                  <td style={{...styles.td, ...theme.text}}>
                    <span style={styles.rank}>#{idx + 1}</span>
                  </td>
                  <td style={{...styles.td, ...theme.text}}>{customer.name}</td>
                  <td style={{...styles.td, ...theme.text}}>{customer.email || 'N/A'}</td>
                  <td style={styles.tdAmount}>${customer.spend.toFixed(2)}</td>
                </tr>
              ))}
              {topCustomers.length === 0 && (
                <tr>
                  <td colSpan="4" style={styles.noData}>
                    No customer data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const lightTheme = {
  container: {},
  card: {
    backgroundColor: 'white',
    border: '1px solid #f3f4f6',
  },
  text: {
    color: '#1f2937',
  },
  th: {
    backgroundColor: '#f9fafb',
    color: '#6b7280',
  },
  tr: {
    borderBottom: '1px solid #f3f4f6',
  },
  darkModeButton: {
    backgroundColor: '#e5e7eb',
    color: '#1f2937',
  },
};

const darkTheme = {
  container: {},
  card: {
    backgroundColor: '#2d3748',
    border: '1px solid #4a5568',
  },
  text: {
    color: '#f7fafc',
  },
  th: {
    backgroundColor: '#1a202c',
    color: '#cbd5e0',
  },
  tr: {
    borderBottom: '1px solid #4a5568',
  },
  darkModeButton: {
    backgroundColor: '#4a5568',
    color: '#f7fafc',
  },
};

const styles = {
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
  },
  headerSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '40px',
    flexWrap: 'wrap',
    gap: '20px',
  },
  header: {
    fontSize: '42px',
    fontWeight: '700',
    color: '#1f2937',
  },
  darkModeButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    width: '48px',
    height: '48px',
  },
  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
  },
  retryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '20px',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    gap: '20px',
  },
  spinner: {
    width: '60px',
    height: '60px',
    border: '6px solid #e5e7eb',
    borderTop: '6px solid #10b981',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#4b5563',
    fontSize: '20px',
    fontWeight: '500',
  },
  errorContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '20px',
  },
  errorBox: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '500px',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
    marginBottom: '40px',
  },
  metricCard: {
    borderRadius: '16px',
    padding: '28px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  },
  metricIcon: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricContent: {
    flex: 1,
  },
  metricLabel: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '8px',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  metricValue: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#1f2937',
  },
  chartCard: {
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    marginBottom: '40px',
  },
  tableCard: {
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  cardTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '16px',
    fontWeight: '600',
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '2px solid #e5e7eb',
  },
  tr: {
    transition: 'background-color 0.2s ease',
  },
  td: {
    padding: '16px',
    fontSize: '15px',
  },
  tdAmount: {
    padding: '16px',
    color: '#10b981',
    fontSize: '18px',
    fontWeight: '700',
    textAlign: 'right',
  },
  rank: {
    display: 'inline-block',
    backgroundColor: '#10b981',
    color: 'white',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  noData: {
    padding: '40px',
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '16px',
  },
};
