const inventoryManager = require('../../src/inventoryManager');

describe('InventoryManager (LOR Focus)', () => {
    beforeEach(() => {
        // Reset inventory for each test if possible, or use fresh IDs
        inventoryManager.inventory.clear();
    });

    // LOR Target: if (isGeneric && stockAvailable) -> if (isGeneric || stockAvailable)
    // In our code: if (item.quantity >= quantity)

    test('should decrement stock if sufficient quantity available', () => {
        inventoryManager.addItem('D001', 'Drug A', 10, '2025-01-01', 10);
        const success = inventoryManager.decrementStock('D001', 5);
        expect(success).toBe(true);
        expect(inventoryManager.inventory.get('D001').quantity).toBe(5);
    });

    test('should fail decrement if insufficient stock', () => {
        inventoryManager.addItem('D001', 'Drug A', 10, '2025-01-01', 10);
        const success = inventoryManager.decrementStock('D001', 15);
        expect(success).toBe(false);
        expect(inventoryManager.inventory.get('D001').quantity).toBe(10);
    });

    // LOR Target: item.quantity <= this.lowStockThreshold
    test('should flag low stock when at threshold', () => {
        inventoryManager.addItem('D001', 'Drug A', 10, '2025-01-01', 10); // Threshold is 10
        const isLow = inventoryManager.checkReorderLevel('D001');
        expect(isLow).toBe(true);
    });

    test('should not flag low stock when above threshold', () => {
        inventoryManager.addItem('D001', 'Drug A', 11, '2025-01-01', 10);
        const isLow = inventoryManager.checkReorderLevel('D001');
        expect(isLow).toBe(false);
    });

    // LOR Target: expiry < today
    test('should identify expired items', () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        inventoryManager.addItem('D001', 'Drug A', 10, yesterday.toISOString(), 10);

        const isExpired = inventoryManager.isExpired('D001');
        expect(isExpired).toBe(true);
    });

    test('should identify non-expired items', () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        inventoryManager.addItem('D001', 'Drug A', 10, tomorrow.toISOString(), 10);

        const isExpired = inventoryManager.isExpired('D001');
        expect(isExpired).toBe(false);
    });

    // LOR Target: item && item.quantity >= p.quantity && !this.isExpired(p.drugId)
    test('should check availability correctly (Complex LOR)', () => {
        const futureDate = new Date();
        futureDate.setFullYear(futureDate.getFullYear() + 1);

        inventoryManager.addItem('D001', 'Drug A', 10, futureDate.toISOString(), 10);

        const result = inventoryManager.checkAvailability([{ drugId: 'D001', quantity: 5 }]);
        expect(result.available).toContain('D001');
    });

    test('should fail availability if expired', () => {
        const pastDate = new Date();
        pastDate.setFullYear(pastDate.getFullYear() - 1);

        inventoryManager.addItem('D001', 'Drug A', 10, pastDate.toISOString(), 10);

        const result = inventoryManager.checkAvailability([{ drugId: 'D001', quantity: 5 }]);
        expect(result.unavailable).toContain('D001');
    });
});
