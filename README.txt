# Node.js Pharmacy Inventory and Prescription Management (PIMS) - Mutation Testing Project

## Project Overview
This project implements a modular Node.js backend for a Pharmacy Inventory and Prescription Management System (PIMS). The core goal is to demonstrate the effectiveness of a comprehensive test suite using mutation testing with Stryker Mutator.

## Team Members
- [Team Member 1 Name & Roll No]
- [Team Member 2 Name & Roll No]

## Modules
1. **prescriptionValidator.js**: Core business logic for verifying prescription details (dosage, age, interactions).
2. **inventoryManager.js**: Manages stock levels, expiry checks, and re-order flagging.
3. **billingCalculator.js**: Calculates final costs, insurance coverage, and discounts.
4. **utilityHelpers.js**: Helper functions for sanitization, ID generation, and formatting.

## Tools Used
- **Runtime**: Node.js
- **Testing Framework**: Jest
- **Mutation Testing**: Stryker Mutator

## Setup & Usage

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Unit & Integration Tests**:
   ```bash
   npm test
   ```

3. **Run Mutation Tests**:
   ```bash
   npx stryker run
   ```

## Mutation Strategy
The test suite is designed to target specific mutation operators:
- **Unit Level**: ROR (Relational Operator Replacement), LOR (Logical Operator Replacement), AOR (Arithmetic Operator Replacement).
- **Integration Level**: Argument Swapping, Removal, and Modification.

## Results
After running Stryker, an HTML report is generated in the `reports/mutation/html` directory. Open `index.html` to view the detailed mutation score and killed mutants.
