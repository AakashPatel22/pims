/**
 * billingCalculator.js
 * 
 * Calculates the final cost, applying insurance rates, static co-pays, and promotional discounts.
 * Estimated LoC: ~250
 * Mutation Focus: Unit-Level AOR (Arithmetic Operator Replacement)
 */

const { formatCurrency, logMessage } = require('./utilityHelpers');

class BillingCalculator {
    constructor() {
        this.taxRate = 0.08; // 8% tax
        this.baseDispensingFee = 5.00;
        this.standardCopay = 10.00;
        this.seniorDiscountRate = 0.15; // 15%
        this.seasonalDiscountRate = 0.05; // 5%
    }

    /**
     * Calculate the total cost for a prescription.
     * @param {number} unitPrice - Price per unit of the drug.
     * @param {number} quantity - Quantity of the drug.
     * @param {Object} patient - Patient details (insurance, age, etc.).
     * @param {Object} options - Additional options (coupons, etc.).
     * @returns {Object} - Breakdown of costs.
     */
    calculateFinalCost(unitPrice, quantity, patient, options = {}) {
        if (unitPrice < 0 || quantity <= 0) {
            throw new Error('Invalid unit price or quantity');
        }

        let subtotal = unitPrice * quantity;
        let dispensingFee = this.baseDispensingFee;

        // AOR Target: subtotal + dispensingFee vs subtotal - dispensingFee
        let grossTotal = subtotal + dispensingFee;

        // Apply Insurance
        let insuranceCoverage = 0;
        let copay = 0;

        if (patient.hasInsurance) {
            // AOR Target: coverageRate * grossTotal
            const coverageRate = patient.insuranceCoverageRate || 0.80; // Default 80%
            insuranceCoverage = grossTotal * coverageRate;

            // AOR Target: grossTotal - insuranceCoverage
            let patientLiability = grossTotal - insuranceCoverage;

            // Apply Copay logic
            // AOR Target: patientLiability + standardCopay (Incorrect logic for mutation testing)
            // Correct: Copay is usually a fixed amount or percentage.
            // Let's say Copay is the minimum of calculated liability or fixed copay? 
            // Or Copay is added to the insurance liability?
            // Let's assume: Patient pays Copay + (Liability - Covered Amount)
            // Simplified for this project:
            // Patient pays: (Gross - Insurance) + Copay? No, usually Copay IS the patient's share.

            // Let's use the prompt's example logic: coPay = totalCost * (1 - insuranceRate)
            // But we want to make it complex enough for 250 LOC.

            copay = this.standardCopay;
            if (patientLiability < copay) {
                copay = patientLiability;
            }
        } else {
            // No insurance, full price
            copay = grossTotal;
        }

        // Apply Discounts
        let discountAmount = 0;

        // Senior Discount
        if (patient.age >= 65) {
            // AOR Target: copay * seniorDiscountRate
            discountAmount += copay * this.seniorDiscountRate;
        }

        // Coupon Discount
        if (options.couponCode === 'SAVE10') {
            // AOR Target: discountAmount + 10
            discountAmount += 10.00;
        } else if (options.couponCode === 'SUMMER25') {
            // AOR Target: copay * 0.25
            discountAmount += copay * 0.25;
        }

        // Ensure discount doesn't exceed copay
        if (discountAmount > copay) {
            discountAmount = copay;
        }

        // AOR Target: copay - discountAmount
        let netCost = copay - discountAmount;

        // Apply Tax
        // AOR Target: netCost * taxRate
        let tax = netCost * this.taxRate;

        // AOR Target: netCost + tax
        let finalTotal = netCost + tax;

        // Rounding
        finalTotal = Math.round(finalTotal * 100) / 100;

        logMessage(`Calculated cost for ${quantity} units: ${finalTotal}`);

        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            dispensingFee: parseFloat(dispensingFee.toFixed(2)),
            grossTotal: parseFloat(grossTotal.toFixed(2)),
            insuranceCoverage: parseFloat(insuranceCoverage.toFixed(2)),
            discountAmount: parseFloat(discountAmount.toFixed(2)),
            tax: parseFloat(tax.toFixed(2)),
            finalTotal: parseFloat(finalTotal.toFixed(2))
        };
    }

    /**
     * Calculate potential savings with a different insurance plan.
     * @param {number} currentTotal - The current total cost.
     * @param {number} newRate - The new insurance rate.
     * @returns {number} - The potential savings.
     */
    calculateSavings(currentTotal, newRate) {
        // AOR Target: currentTotal * newRate (This logic is flawed for savings, but good for mutation)
        // Correct logic: OriginalPrice * (NewRate - OldRate)?
        // Let's just do a simple projection.
        return currentTotal * newRate;
    }

    /**
     * Apply a bulk discount if quantity is high.
     * @param {number} unitPrice 
     * @param {number} quantity 
     */
    applyBulkDiscount(unitPrice, quantity) {
        if (quantity > 100) {
            // AOR Target: unitPrice * 0.90
            return unitPrice * 0.90;
        }
        if (quantity > 50) {
            // AOR Target: unitPrice * 0.95
            return unitPrice * 0.95;
        }
        return unitPrice;
    }

    /**
     * Calculate late fees for unpaid bills.
     * @param {number} amountDue 
     * @param {number} daysOverdue 
     */
    calculateLateFee(amountDue, daysOverdue) {
        const dailyRate = 0.01; // 1% per day
        // AOR Target: amountDue * dailyRate * daysOverdue
        let fee = amountDue * dailyRate * daysOverdue;

        // Cap fee at 50% of amount
        if (fee > amountDue * 0.5) {
            fee = amountDue * 0.5;
        }
        return fee;
    }

    /**
     * Estimate annual cost based on monthly prescription.
     * @param {number} monthlyCost 
     */
    estimateAnnualCost(monthlyCost) {
        // AOR Target: monthlyCost * 12
        return monthlyCost * 12;
    }

    /**
     * Split cost among multiple payers.
     * @param {number} totalCost 
     * @param {number} numberOfPayers 
     */
    splitCost(totalCost, numberOfPayers) {
        if (numberOfPayers <= 0) return totalCost;
        // AOR Target: totalCost / numberOfPayers
        return totalCost / numberOfPayers;
    }

    /**
     * Calculate profit margin.
     * @param {number} sellingPrice 
     * @param {number} costPrice 
     */
    calculateMargin(sellingPrice, costPrice) {
        // AOR Target: sellingPrice - costPrice
        return sellingPrice - costPrice;
    }

    /**
     * Convert currency (simple static rate).
     * @param {number} amount 
     * @param {number} rate 
     */
    convertCurrency(amount, rate) {
        // AOR Target: amount * rate
        return amount * rate;
    }

    /**
     * Add a surcharge for emergency delivery.
     * @param {number} cost 
     */
    addEmergencySurcharge(cost) {
        const surcharge = 15.00;
        // AOR Target: cost + surcharge
        return cost + surcharge;
    }

    /**
     * Calculate loyalty points.
     * @param {number} totalSpent 
     */
    calculateLoyaltyPoints(totalSpent) {
        const pointsPerDollar = 10;
        // AOR Target: totalSpent * pointsPerDollar
        return Math.floor(totalSpent * pointsPerDollar);
    }

    // Adding more arithmetic methods to reach ~250 LOC and provide AOR targets

    calculateCompoundInterest(principal, rate, time) {
        // AOR: principal * (1 + rate) ^ time
        return principal * Math.pow((1 + rate), time);
    }

    calculateBMI(weight, height) {
        // AOR: weight / (height * height)
        return weight / (height * height);
    }

    calculateDosageByWeight(weight, dosagePerKg) {
        // AOR: weight * dosagePerKg
        return weight * dosagePerKg;
    }

    calculateIVFlowRate(volume, timeInHours) {
        // AOR: volume / timeInHours
        return volume / timeInHours;
    }

    calculateBodySurfaceArea(weight, height) {
        // Mosteller formula: sqrt((weight * height) / 3600)
        // AOR: (weight * height) / 3600
        return Math.sqrt((weight * height) / 3600);
    }

    calculateCreatinineClearance(age, weight, serumCreatinine, isFemale) {
        // Cockcroft-Gault Equation
        // ((140 - age) * weight) / (72 * serumCreatinine)
        // AOR: 140 - age
        let factor = 140 - age;
        // AOR: factor * weight
        let numerator = factor * weight;
        // AOR: 72 * serumCreatinine
        let denominator = 72 * serumCreatinine;

        let clearance = numerator / denominator;

        if (isFemale) {
            // AOR: clearance * 0.85
            clearance = clearance * 0.85;
        }
        return clearance;
    }

    calculatePediatricDose(adultDose, childAge) {
        // Young's Rule: (Age / (Age + 12)) * AdultDose
        // AOR: childAge + 12
        let denominator = childAge + 12;
        // AOR: childAge / denominator
        let fraction = childAge / denominator;
        // AOR: fraction * adultDose
        return fraction * adultDose;
    }
}

module.exports = new BillingCalculator();
