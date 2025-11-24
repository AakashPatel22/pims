const prescriptionValidator = require('../../src/prescriptionValidator');
const inventoryManager = require('../../src/inventoryManager');

describe('PrescriptionValidator (ROR Focus)', () => {
    // ROR Target 1: if (patientAge >= 18) -> if (patientAge > 18)
    // Boundary Analysis: 17, 18, 19
    test('should reject controlled substance for patient under 18 (Age 17)', () => {
        const prescription = { drugId: 'D003', dosage: 10, quantity: 10, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: new Date(new Date().getFullYear() - 17, 0, 1).toISOString() }; // 17 years old

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Patient must be at least 18 for controlled substances');
    });

    test('should allow controlled substance for patient exactly 18 (Age 18)', () => {
        const prescription = { drugId: 'D003', dosage: 10, quantity: 10, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: new Date(new Date().getFullYear() - 18, 0, 1).toISOString() }; // 18 years old

        const result = prescriptionValidator.validate(prescription, patient);
        // Assuming other validations pass
        // We need to ensure other checks don't fail. 
        // D003 is controlled.
        expect(result.errors).not.toContain('Patient must be at least 18 for controlled substances');
    });

    test('should allow controlled substance for patient over 18 (Age 19)', () => {
        const prescription = { drugId: 'D003', dosage: 10, quantity: 10, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: new Date(new Date().getFullYear() - 19, 0, 1).toISOString() }; // 19 years old

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.errors).not.toContain('Patient must be at least 18 for controlled substances');
    });

    // ROR Target: prescription.dosage > this.getMaxDosage(prescription.drugId)
    test('should reject dosage exceeding limit', () => {
        const prescription = { drugId: 'D001', dosage: 501, quantity: 10, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' }; // Limit 500
        const patient = { dob: '1990-01-01' };

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.valid).toBe(false);
        expect(result.errors[0]).toMatch(/Dosage exceeds maximum limit/);
    });

    test('should accept dosage exactly at limit', () => {
        const prescription = { drugId: 'D001', dosage: 500, quantity: 10, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' }; // Limit 500
        const patient = { dob: '1990-01-01' };

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.errors).not.toContain(expect.stringMatching(/Dosage exceeds maximum limit/));
    });

    // ROR Target: prescription.quantity <= 0
    test('should reject quantity of 0', () => {
        const prescription = { drugId: 'D001', dosage: 100, quantity: 0, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: '1990-01-01' };

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Quantity must be greater than 0');
    });

    // ROR Target: prescription.quantity > 90
    test('should reject quantity > 90', () => {
        const prescription = { drugId: 'D001', dosage: 100, quantity: 91, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: '1990-01-01' };

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Cannot dispense more than 90 units at once');
    });

    test('should accept quantity = 90', () => {
        const prescription = { drugId: 'D001', dosage: 100, quantity: 90, issueDate: new Date().toISOString(), doctorLicense: 'LIC123' };
        const patient = { dob: '1990-01-01' };

        const result = prescriptionValidator.validate(prescription, patient);
        expect(result.errors).not.toContain('Cannot dispense more than 90 units at once');
    });
});
