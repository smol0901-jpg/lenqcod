const fs = require('fs');
const path = require('path');

/**
 * Simple JSON-based database for storing orders
 * In production, consider using a proper database like MongoDB, PostgreSQL, etc.
 */

const DB_PATH = path.join(__dirname, '../../data/orders.json');

/**
 * Initialize database file if it doesn't exist
 */
function initDB() {
    const dir = path.dirname(DB_PATH);
    
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
    }
}

/**
 * Read all orders from database
 */
function getAllOrders() {
    initDB();
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
}

/**
 * Save new order to database
 */
function saveOrder(orderData) {
    initDB();
    
    const orders = getAllOrders();
    
    const newOrder = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        ...orderData
    };
    
    orders.push(newOrder);
    
    fs.writeFileSync(DB_PATH, JSON.stringify(orders, null, 2));
    
    return newOrder;
}

/**
 * Get order by ID
 */
function getOrderById(id) {
    const orders = getAllOrders();
    return orders.find(order => order.id === id);
}

/**
 * Get orders by date range
 */
function getOrdersByDateRange(startDate, endDate) {
    const orders = getAllOrders();
    return orders.filter(order => {
        const orderDate = new Date(order.timestamp);
        return orderDate >= startDate && orderDate <= endDate;
    });
}

/**
 * Get orders by business type
 */
function getOrdersByBusinessType(businessType) {
    const orders = getAllOrders();
    return orders.filter(order => order.businessType === businessType);
}

/**
 * Update order status
 */
function updateOrderStatus(id, status, notes = '') {
    const orders = getAllOrders();
    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
        throw new Error('Order not found');
    }
    
    orders[orderIndex].status = status;
    orders[orderIndex].notes = notes;
    orders[orderIndex].updatedAt = new Date().toISOString();
    
    fs.writeFileSync(DB_PATH, JSON.stringify(orders, null, 2));
    
    return orders[orderIndex];
}

/**
 * Delete order by ID
 */
function deleteOrder(id) {
    const orders = getAllOrders();
    const filteredOrders = orders.filter(order => order.id !== id);
    
    if (filteredOrders.length === orders.length) {
        throw new Error('Order not found');
    }
    
    fs.writeFileSync(DB_PATH, JSON.stringify(filteredOrders, null, 2));
    
    return true;
}

/**
 * Get statistics
 */
function getStatistics() {
    const orders = getAllOrders();
    
    const stats = {
        total: orders.length,
        byBusinessType: {},
        byContactMethod: {},
        byMonth: {}
    };
    
    orders.forEach(order => {
        // By business type
        const bt = order.businessType || 'unknown';
        stats.byBusinessType[bt] = (stats.byBusinessType[bt] || 0) + 1;
        
        // By contact method
        const cm = order.contactMethod || 'unknown';
        stats.byContactMethod[cm] = (stats.byContactMethod[cm] || 0) + 1;
        
        // By month
        const month = new Date(order.timestamp).toISOString().slice(0, 7);
        stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
    });
    
    return stats;
}

// Export functions
module.exports = {
    initDB,
    getAllOrders,
    saveOrder,
    getOrderById,
    getOrdersByDateRange,
    getOrdersByBusinessType,
    updateOrderStatus,
    deleteOrder,
    getStatistics
};
