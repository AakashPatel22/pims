const billingCalculator = require('../../src/billingCalculator');

describe('BillingCalculator (AOR Focus)', () => {
    // AOR Target: coPay = totalCost * (1 - insuranceRate) vs coPay = totalCost + (1 - insuranceRate)
    // In our code: insuranceCoverage = grossTotal * coverageRate
    // And: patientLiability = grossTotal - insuranceCoverage

    test('should calculate correct insurance coverage (AOR check)', () => {
        // Unit Price 10, Qty 10 -> Subtotal 100
        // Dispensing Fee 5 -> Gross 105
        // Insurance 80% -> Coverage 84
        // Liability 21
        const patient = { hasInsurance: true, insuranceCoverageRate: 0.80 };
        const result = billingCalculator.calculateFinalCost(10, 10, patient);

        expect(result.grossTotal).toBe(105.00);
        expect(result.insuranceCoverage).toBe(84.00); // 105 * 0.8
        // If mutated to +, it would be 105 + 0.8 = 105.8
    });

    test('should calculate correct net cost after discount', () => {
        // Gross 105, No Insurance -> Copay 105
        // Coupon SAVE10 -> Discount 10
        // Net 95
        // Tax 8% -> 7.6
        // Total 102.6
        const patient = { hasInsurance: false };
        const options = { couponCode: 'SAVE10' };
        const result = billingCalculator.calculateFinalCost(10, 10, patient, options);

        expect(result.discountAmount).toBe(10.00);
        expect(result.finalTotal).toBe(102.60);
    });

    test('should calculate senior discount correctly', () => {
        // Gross 105, No Insurance -> Copay 105
        // Senior (Age 65) -> 15% discount -> 15.75
        // Net 89.25
        // Tax 8% -> 7.14
        // Total 96.39
        const patient = { hasInsurance: false, age: 65 };
        const result = billingCalculator.calculateFinalCost(10, 10, patient);

        expect(result.discountAmount).toBe(15.75);
        expect(result.finalTotal).toBe(96.39);
    });

    // AOR Target: unitPrice * 0.90 (Bulk Discount)
    test('should apply bulk discount for qty > 100', () => {
        const price = billingCalculator.applyBulkDiscount(10, 101);
        expect(price).toBe(9.00); // 10 * 0.9
    });

    // AOR Target: unitPrice * 0.95 (Bulk Discount)
    test('should apply bulk discount for qty > 50', () => {
        const price = billingCalculator.applyBulkDiscount(10, 51);
        expect(price).toBe(9.50); // 10 * 0.95
    });

    // AOR Target: amountDue * dailyRate * daysOverdue
    test('should calculate late fee correctly', () => {
        const fee = billingCalculator.calculateLateFee(100, 10);
        // 100 * 0.01 * 10 = 10
        expect(fee).toBe(10.00);
    });
});
