const prescriptionValidator = require('../../src/prescriptionValidator');
const inventoryManager = require('../../src/inventoryManager');
const billingCalculator = require('../../src/billingCalculator');

describe('Integration Tests (Argument Manipulation Focus)', () => {
    beforeEach(() => {
        inventoryManager.inventory.clear();
    });

    // 1. Argument Order Swapping: inventoryManager.decrementStock(drugId, quantity)
    // Mutated to: decrementStock(quantity, drugId)
    // Since drugId is string and quantity is number, this might just fail or do nothing if types don't match map keys.
    // But if we had two strings, it would be more obvious.
    // Let's test the flow: Validator -> Inventory -> Billing

    test('Full Flow: Validate -> Decrement -> Bill', () => {
        // Setup Inventory
        inventoryManager.addItem('D001', 'Drug A', 100, '2026-01-01', 10.00);

        // 1. Validate
        const prescription = { drugId: 'D001', dosage: 100, quantity: 10, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: '1990-01-01', hasInsurance: true, insuranceCoverageRate: 0.8 };

        const validation = prescriptionValidator.validate(prescription, patient);
        expect(validation.valid).toBe(true);

        // 2. Decrement Stock
        // If arguments swapped: decrementStock(10, 'D001') -> '10' not found in map -> throws or returns false
        const stockResult = inventoryManager.decrementStock(prescription.drugId, prescription.quantity);
        expect(stockResult).toBe(true);
        expect(inventoryManager.inventory.get('D001').quantity).toBe(90);

        // 3. Calculate Bill
        const bill = billingCalculator.calculateFinalCost(10.00, prescription.quantity, patient);
        expect(bill.finalTotal).toBeGreaterThan(0);
    });

    // 2. Argument Removal: billingCalculator.calculateFinalCost(unitPrice, quantity, patient, options)
    // Mutated: remove 'patient' -> patient becomes undefined -> throws error or wrong calc
    test('Billing Integration: Missing Patient Argument Detection', () => {
        // If patient is missing, code throws "Cannot read properties of undefined (reading 'hasInsurance')"
        // Or if we handle it, it defaults to full price.
        // We want to ensure the test fails if the argument is removed.

        const patient = { hasInsurance: true, insuranceCoverageRate: 0.8 }; // High coverage
        const bill = billingCalculator.calculateFinalCost(10.00, 10, patient);

        // With insurance: 100 + 5 = 105. 80% covered -> 21 patient share.
        // Without insurance (arg removed): 105 patient share.

        expect(bill.insuranceCoverage).toBeGreaterThan(0);
        expect(bill.grossTotal).not.toBe(bill.finalTotal); // Should have some coverage
    });

    // 3. Argument Modification: applyCoupon(cost, 0.15) -> applyCoupon(cost, 0.05)
    // We simulate this by checking specific coupon logic in billing
    test('Billing Integration: Coupon Application', () => {
        const patient = { hasInsurance: false };
        const options = { couponCode: 'SUMMER25' }; // 25% off

        const bill = billingCalculator.calculateFinalCost(10.00, 10, patient, options);

        // Gross 105. Discount 25% = 26.25.
        // If mutated to different rate or code ignored, discount will be wrong.
        expect(bill.discountAmount).toBe(26.25);
    });
});
