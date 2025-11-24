/**
 * prescriptionValidator.js
 * 
 * Core business logic for verifying prescription details (dosage limits, patient age, drug interactions, prescription expiry).
 * Estimated LoC: ~400
 * Mutation Focus: Unit-Level ROR (Relational Operator Replacement)
 */

const { calculateAge, logMessage } = require('./utilityHelpers');
const inventoryManager = require('./inventoryManager');

class PrescriptionValidator {
    constructor() {
        this.maxDosageLimits = {
            'D001': 500, // mg
            'D002': 1000,
            'D003': 50
        };
        this.controlledSubstances = ['D003', 'D005'];
        this.drugInteractions = {
            'D001': ['D002', 'D004'],
            'D002': ['D001'],
            'D003': ['D005']
        };
    }

    /**
     * Validate a prescription.
     * @param {Object} prescription 
     * @param {Object} patient 
     * @returns {Object} - { valid: boolean, errors: [] }
     */
    validate(prescription, patient) {
        const errors = [];

        // 1. Validate Patient Age
        const age = calculateAge(patient.dob);
        // ROR Target: age < 0
        if (age < 0) {
            errors.push('Invalid date of birth');
        }

        // ROR Target: age < 18 && this.isControlledSubstance(prescription.drugId)
        if (age < 18 && this.isControlledSubstance(prescription.drugId)) {
            errors.push('Patient must be at least 18 for controlled substances');
        }

        // 2. Validate Dosage
        // ROR Target: prescription.dosage > this.getMaxDosage(prescription.drugId)
        if (prescription.dosage > this.getMaxDosage(prescription.drugId)) {
            errors.push(`Dosage exceeds maximum limit of ${this.getMaxDosage(prescription.drugId)}`);
        }

        // 3. Validate Expiry
        const issueDate = new Date(prescription.issueDate);
        const expiryDate = new Date(issueDate);
        expiryDate.setFullYear(expiryDate.getFullYear() + 1); // Valid for 1 year
        const today = new Date();

        // ROR Target: today > expiryDate
        if (today > expiryDate) {
            errors.push('Prescription has expired');
        }

        // 4. Validate Drug Interactions
        if (patient.currentMedications && patient.currentMedications.length > 0) {
            for (const medId of patient.currentMedications) {
                if (this.checkInteraction(prescription.drugId, medId)) {
                    errors.push(`Interaction detected with current medication: ${medId}`);
                }
            }
        }

        // 5. Validate Quantity
        // ROR Target: prescription.quantity <= 0
        if (prescription.quantity <= 0) {
            errors.push('Quantity must be greater than 0');
        }
        // ROR Target: prescription.quantity > 90 (Max 3 month supply rule)
        if (prescription.quantity > 90) {
            errors.push('Cannot dispense more than 90 units at once');
        }

        // 6. Validate Doctor Authority (Mock)
        // ROR Target: !prescription.doctorLicense
        if (!prescription.doctorLicense) {
            errors.push('Missing doctor license');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Check if drug is controlled.
     * @param {string} drugId 
     */
    isControlledSubstance(drugId) {
        return this.controlledSubstances.includes(drugId);
    }

    /**
     * Get max dosage for a drug.
     * @param {string} drugId 
     */
    getMaxDosage(drugId) {
        return this.maxDosageLimits[drugId] || 2000; // Default max
    }

    /**
     * Check for interactions.
     * @param {string} newDrugId 
     * @param {string} existingDrugId 
     */
    checkInteraction(newDrugId, existingDrugId) {
        const interactions = this.drugInteractions[newDrugId];
        // ROR Target: interactions && interactions.includes(existingDrugId)
        if (interactions && interactions.includes(existingDrugId)) {
            return true;
        }
        return false;
    }

    /**
     * Validate refill eligibility.
     * @param {Object} prescription 
     */
    validateRefill(prescription) {
        // ROR Target: prescription.refillsRemaining <= 0
        if (prescription.refillsRemaining <= 0) {
            return { valid: false, reason: 'No refills remaining' };
        }

        const lastRefill = new Date(prescription.lastRefillDate);
        const today = new Date();
        const diffTime = Math.abs(today - lastRefill);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // ROR Target: diffDays < 25 (Too soon for 30 day supply)
        if (diffDays < 25) {
            return { valid: false, reason: 'Refill requested too soon' };
        }

        return { valid: true };
    }

    /**
     * Check if patient is eligible for senior benefits.
     * @param {Object} patient 
     */
    isSenior(patient) {
        const age = calculateAge(patient.dob);
        // ROR Target: age >= 65
        return age >= 65;
    }

    /**
     * Validate insurance coverage for drug.
     * @param {string} drugId 
     * @param {Object} insurancePlan 
     */
    validateInsurance(drugId, insurancePlan) {
        if (!insurancePlan || !insurancePlan.formulary) return false;
        // ROR Target: insurancePlan.formulary.includes(drugId)
        return insurancePlan.formulary.includes(drugId);
    }

    /**
     * Check pediatric safety.
     * @param {string} drugId 
     * @param {number} age 
     * @param {number} weight 
     */
    checkPediatricSafety(drugId, age, weight) {
        // ROR Target: age < 12
        if (age < 12) {
            // ROR Target: weight < 10
            if (weight < 10) {
                // High risk for low weight
                return false;
            }
            // Check specific drugs unsafe for kids
            // ROR Target: drugId === 'D005'
            if (drugId === 'D005') return false;
        }
        return true;
    }

    /**
     * Validate prescription signature (Mock).
     * @param {string} signature 
     */
    validateSignature(signature) {
        // ROR Target: signature.length > 10
        return signature && signature.length > 10;
    }

    /**
     * Check if dosage needs adjustment for renal function.
     * @param {number} creatinineClearance 
     */
    needsRenalAdjustment(creatinineClearance) {
        // ROR Target: creatinineClearance < 30
        if (creatinineClearance < 30) {
            return true;
        }
        // ROR Target: creatinineClearance < 60
        if (creatinineClearance < 60) {
            return 'MONITOR';
        }
        return false;
    }

    /**
     * Validate DEA number format.
     * @param {string} deaNumber 
     */
    validateDEANumber(deaNumber) {
        // Format: 2 letters, 7 digits
        const regex = /^[A-Z]{2}[0-9]{7}$/;
        // ROR Target: regex.test(deaNumber)
        if (!regex.test(deaNumber)) return false;

        // Checksum logic (Mock)
        // ROR Target: deaNumber.length === 9
        return deaNumber.length === 9;
    }

    /**
     * Check duplicate therapy.
     * @param {string} drugClass 
     * @param {Array} currentMedications 
     */
    checkDuplicateTherapy(drugClass, currentMedications) {
        // Mock class check
        for (const med of currentMedications) {
            // ROR Target: med.class === drugClass
            if (med.class === drugClass) {
                return true;
            }
        }
        return false;
    }

    /**
     * Validate state license.
     * @param {string} state 
     * @param {string} licenseState 
     */
    validateStateLicense(state, licenseState) {
        // ROR Target: state === licenseState
        return state === licenseState;
    }

    /**
     * Check pregnancy category safety.
     * @param {string} category 
     * @param {boolean} isPregnant 
     */
    checkPregnancySafety(category, isPregnant) {
        if (!isPregnant) return true;
        // ROR Target: category === 'X' || category === 'D'
        if (category === 'X' || category === 'D') {
            return false;
        }
        return true;
    }

    /**
     * Validate duration of therapy.
     * @param {number} days 
     * @param {boolean} isAcute 
     */
    validateDuration(days, isAcute) {
        if (isAcute) {
            // ROR Target: days > 14
            if (days > 14) return false;
        } else {
            // ROR Target: days > 365
            if (days > 365) return false;
        }
        return true;
    }

    /**
     * Check allergy.
     * @param {string} drugId 
     * @param {Array} allergies 
     */
    checkAllergy(drugId, allergies) {
        // ROR Target: allergies.includes(drugId)
        return allergies.includes(drugId);
    }

    /**
     * Validate script origin (e-prescribe vs paper).
     * @param {string} origin 
     */
    validateOrigin(origin) {
        const validOrigins = ['ELECTRONIC', 'FAX', 'PAPER', 'PHONE'];
        // ROR Target: validOrigins.includes(origin)
        return validOrigins.includes(origin);
    }

    /**
     * Check for high dose alert.
     * @param {number} dailyDose 
     * @param {number} threshold 
     */
    isHighDose(dailyDose, threshold) {
        // ROR Target: dailyDose >= threshold
        return dailyDose >= threshold;
    }

    /**
     * Validate patient identity.
     * @param {Object} provided 
     * @param {Object} onFile 
     */
    validatePatientIdentity(provided, onFile) {
        // ROR Target: provided.dob === onFile.dob && provided.lastName === onFile.lastName
        return provided.dob === onFile.dob && provided.lastName === onFile.lastName;
    }

    /**
     * Check if drug requires REMS (Risk Evaluation and Mitigation Strategy).
     * @param {string} drugId 
     */
    requiresREMS(drugId) {
        const remsDrugs = ['D005', 'D008'];
        // ROR Target: remsDrugs.includes(drugId)
        return remsDrugs.includes(drugId);
    }

    /**
     * Validate NPI number.
     * @param {string} npi 
     */
    validateNPI(npi) {
        // Luhn algorithm check (Mock)
        // ROR Target: npi.length === 10
        return npi.length === 10;
    }
}

module.exports = new PrescriptionValidator();
