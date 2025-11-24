/**
 * inventoryManager.js
 * 
 * Manages current stock levels, handles decrements upon dispensing, and flags items below the re-order point or near expiry.
 * Estimated LoC: ~350
 * Mutation Focus: Unit-Level LOR (Logical Operator Replacement)
 */

const { formatDate, logMessage, deepClone } = require('./utilityHelpers');

class InventoryManager {
    constructor() {
        this.inventory = new Map();
        this.lowStockThreshold = 10;
        this.expiryWarningDays = 30;
        this.batchTracking = new Map(); // Track batches for each drug
    }

    /**
     * Add a new item to inventory or update existing stock.
     * @param {string} drugId 
     * @param {string} name 
     * @param {number} quantity 
     * @param {string} expiryDate 
     * @param {number} price 
     */
    addItem(drugId, name, quantity, expiryDate, price) {
        if (!drugId || !name || quantity < 0 || !expiryDate || price < 0) {
            throw new Error('Invalid item details');
        }

        const existingItem = this.inventory.get(drugId);

        if (existingItem) {
            // Update existing item
            existingItem.quantity += quantity;
            existingItem.price = price;
            // Keep the earliest expiry date if multiple batches mixed (simplified)
            // LOR Target: new Date(expiryDate) < new Date(existingItem.expiryDate)
            if (new Date(expiryDate) < new Date(existingItem.expiryDate)) {
                existingItem.expiryDate = expiryDate;
            }
        } else {
            // Add new item
            this.inventory.set(drugId, {
                id: drugId,
                name: name,
                quantity: quantity,
                expiryDate: expiryDate,
                price: price,
                isControlled: false,
                requiresRefrigeration: false
            });
        }
        logMessage(`Added/Updated stock for ${name} (${drugId}). New Qty: ${this.inventory.get(drugId).quantity}`);
    }

    /**
     * Decrement stock for a drug.
     * @param {string} drugId 
     * @param {number} quantity 
     * @returns {boolean} - True if successful, false otherwise.
     */
    decrementStock(drugId, quantity) {
        if (!this.inventory.has(drugId)) {
            throw new Error('Drug not found in inventory');
        }

        const item = this.inventory.get(drugId);

        // LOR Target: item.quantity >= quantity
        if (item.quantity >= quantity) {
            item.quantity -= quantity;
            logMessage(`Dispensed ${quantity} of ${item.name}. Remaining: ${item.quantity}`);

            // Check for re-order
            this.checkReorderLevel(drugId);
            return true;
        } else {
            logMessage(`Insufficient stock for ${item.name}. Requested: ${quantity}, Available: ${item.quantity}`, 'WARN');
            return false;
        }
    }

    /**
     * Check if an item needs re-ordering.
     * @param {string} drugId 
     * @returns {boolean}
     */
    checkReorderLevel(drugId) {
        const item = this.inventory.get(drugId);
        if (!item) return false;

        // LOR Target: item.quantity <= this.lowStockThreshold
        if (item.quantity <= this.lowStockThreshold) {
            logMessage(`LOW STOCK WARNING: ${item.name} is below threshold.`, 'WARN');
            return true;
        }
        return false;
    }

    /**
     * Check if an item is near expiry.
     * @param {string} drugId 
     * @returns {boolean}
     */
    isNearExpiry(drugId) {
        const item = this.inventory.get(drugId);
        if (!item) return false;

        const today = new Date();
        const expiry = new Date(item.expiryDate);
        const diffTime = Math.abs(expiry - today);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // LOR Target: diffDays <= this.expiryWarningDays && expiry > today
        if (diffDays <= this.expiryWarningDays && expiry > today) {
            logMessage(`EXPIRY WARNING: ${item.name} expires in ${diffDays} days.`, 'WARN');
            return true;
        }
        return false;
    }

    /**
     * Check if an item is expired.
     * @param {string} drugId 
     * @returns {boolean}
     */
    isExpired(drugId) {
        const item = this.inventory.get(drugId);
        if (!item) return false;

        const today = new Date();
        const expiry = new Date(item.expiryDate);

        // LOR Target: expiry < today
        return expiry < today;
    }

    /**
     * Get stock status report.
     * @returns {Object}
     */
    getStockReport() {
        const report = {
            totalItems: 0,
            lowStockItems: [],
            expiredItems: [],
            nearExpiryItems: [],
            totalValue: 0
        };

        for (const [id, item] of this.inventory) {
            report.totalItems++;
            report.totalValue += item.quantity * item.price;

            // LOR Target: item.quantity <= this.lowStockThreshold
            if (item.quantity <= this.lowStockThreshold) {
                report.lowStockItems.push(item.name);
            }

            if (this.isExpired(id)) {
                report.expiredItems.push(item.name);
            } else if (this.isNearExpiry(id)) {
                // LOR Target: !this.isExpired(id) && this.isNearExpiry(id) (Implicit in else if)
                report.nearExpiryItems.push(item.name);
            }
        }
        return report;
    }

    /**
     * Check availability of a list of drugs.
     * @param {Array} prescriptions 
     * @returns {Object} - { available: [], unavailable: [] }
     */
    checkAvailability(prescriptions) {
        const result = {
            available: [],
            unavailable: []
        };

        for (const p of prescriptions) {
            const item = this.inventory.get(p.drugId);
            // LOR Target: item && item.quantity >= p.quantity && !this.isExpired(p.drugId)
            if (item && item.quantity >= p.quantity && !this.isExpired(p.drugId)) {
                result.available.push(p.drugId);
            } else {
                result.unavailable.push(p.drugId);
            }
        }
        return result;
    }

    /**
     * Update item properties.
     * @param {string} drugId 
     * @param {Object} updates 
     */
    updateItemDetails(drugId, updates) {
        const item = this.inventory.get(drugId);
        if (!item) return false;

        // LOR Target: updates.isControlled !== undefined
        if (updates.isControlled !== undefined) {
            item.isControlled = updates.isControlled;
        }
        // LOR Target: updates.requiresRefrigeration !== undefined
        if (updates.requiresRefrigeration !== undefined) {
            item.requiresRefrigeration = updates.requiresRefrigeration;
        }
        return true;
    }

    /**
     * Process a shipment of new stock.
     * @param {Array} shipmentItems 
     */
    processShipment(shipmentItems) {
        let successCount = 0;
        for (const item of shipmentItems) {
            try {
                // LOR Target: item.drugId && item.quantity > 0
                if (item.drugId && item.quantity > 0) {
                    this.addItem(item.drugId, item.name, item.quantity, item.expiryDate, item.price);
                    successCount++;
                }
            } catch (e) {
                logMessage(`Failed to process item ${item.drugId}: ${e.message}`, 'ERROR');
            }
        }
        return successCount;
    }

    /**
     * Remove discontinued items.
     * @param {Array} drugIds 
     */
    removeDiscontinuedItems(drugIds) {
        let removedCount = 0;
        for (const id of drugIds) {
            // LOR Target: this.inventory.has(id)
            if (this.inventory.delete(id)) {
                removedCount++;
            }
        }
        return removedCount;
    }

    /**
     * Search inventory by name.
     * @param {string} query 
     */
    searchInventory(query) {
        const results = [];
        for (const [id, item] of this.inventory) {
            // LOR Target: item.name.toLowerCase().includes(query.toLowerCase()) || id.includes(query)
            if (item.name.toLowerCase().includes(query.toLowerCase()) || id.includes(query)) {
                results.push(item);
            }
        }
        return results;
    }

    /**
     * Get value of inventory for a specific category (mocked by prefix).
     * @param {string} categoryPrefix 
     */
    getCategoryValue(categoryPrefix) {
        let value = 0;
        for (const [id, item] of this.inventory) {
            // LOR Target: id.startsWith(categoryPrefix)
            if (id.startsWith(categoryPrefix)) {
                value += item.quantity * item.price;
            }
        }
        return value;
    }

    /**
     * Validate storage conditions.
     * @param {string} drugId 
     * @param {number} currentTemp 
     */
    validateStorage(drugId, currentTemp) {
        const item = this.inventory.get(drugId);
        if (!item) return true; // Unknown item, assume safe?

        // LOR Target: item.requiresRefrigeration && (currentTemp < 2 || currentTemp > 8)
        if (item.requiresRefrigeration && (currentTemp < 2 || currentTemp > 8)) {
            logMessage(`Temperature excursion for ${item.name}!`, 'ERROR');
            return false;
        }
        return true;
    }

    /**
     * Check if drug interacts with another (Mock logic).
     * @param {string} drugId1 
     * @param {string} drugId2 
     */
    checkInteraction(drugId1, drugId2) {
        // Mock interaction logic
        // LOR Target: (drugId1 === 'D001' && drugId2 === 'D002') || (drugId1 === 'D002' && drugId2 === 'D001')
        if ((drugId1 === 'D001' && drugId2 === 'D002') || (drugId1 === 'D002' && drugId2 === 'D001')) {
            return true;
        }
        return false;
    }

    /**
     * Transfer stock between locations (Mock).
     * @param {string} drugId 
     * @param {number} quantity 
     * @param {string} fromLocation 
     * @param {string} toLocation 
     */
    transferStock(drugId, quantity, fromLocation, toLocation) {
        // LOR Target: !fromLocation || !toLocation
        if (!fromLocation || !toLocation) {
            throw new Error('Invalid locations');
        }

        // LOR Target: this.decrementStock(drugId, quantity)
        if (this.decrementStock(drugId, quantity)) {
            logMessage(`Transferred ${quantity} of ${drugId} from ${fromLocation} to ${toLocation}`);
            return true;
        }
        return false;
    }

    /**
     * Audit inventory count.
     * @param {string} drugId 
     * @param {number} actualCount 
     */
    auditStock(drugId, actualCount) {
        const item = this.inventory.get(drugId);
        if (!item) return { status: 'MISSING', difference: 0 };

        const difference = actualCount - item.quantity;

        // LOR Target: difference === 0
        if (difference === 0) {
            return { status: 'MATCH', difference: 0 };
        } else if (difference < 0) {
            // LOR Target: difference < 0
            return { status: 'SHORTAGE', difference: difference };
        } else {
            return { status: 'SURPLUS', difference: difference };
        }
    }

    /**
     * Purge expired items.
     * @returns {number} Count of purged items.
     */
    purgeExpired() {
        let count = 0;
        for (const [id, item] of this.inventory) {
            // LOR Target: this.isExpired(id)
            if (this.isExpired(id)) {
                this.inventory.delete(id);
                count++;
                logMessage(`Purged expired item: ${item.name}`);
            }
        }
        return count;
    }

    /**
     * Reserve stock for a pending order.
     * @param {string} drugId 
     * @param {number} quantity 
     */
    reserveStock(drugId, quantity) {
        const item = this.inventory.get(drugId);
        // LOR Target: item && item.quantity >= quantity
        if (item && item.quantity >= quantity) {
            item.reserved = (item.reserved || 0) + quantity;
            item.quantity -= quantity; // Temporarily reduce available stock
            return true;
        }
        return false;
    }

    /**
     * Release reserved stock (cancel order).
     * @param {string} drugId 
     * @param {number} quantity 
     */
    releaseReservation(drugId, quantity) {
        const item = this.inventory.get(drugId);
        // LOR Target: item && item.reserved >= quantity
        if (item && item.reserved >= quantity) {
            item.reserved -= quantity;
            item.quantity += quantity;
            return true;
        }
        return false;
    }
}

module.exports = new InventoryManager();
