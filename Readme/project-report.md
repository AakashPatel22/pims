**Project Report**

**Pharmacy Inventory and Prescription Management System (PIMS)**

**Submitted by:**

- **Harsh Shah** (Roll No. MT2024136)

- **Aakash Patel** (Roll No. MT2024109)

**1. Abstract**

This project implements a modular backend system for a pharmacy,
designed using Node.js. The system manages prescription validation,
inventory tracking, and billing calculations. The primary objective of
this project was not only to implement core business logic but to
rigorously evaluate the quality of the test suite using **Mutation
Testing**. By employing **Stryker Mutator** alongside the **Jest**
testing framework, we analyzed the resilience of our tests against
specific classes of code faults (mutants).

**2. Project Structure**

The project follows a standard Node.js directory structure, separating
source logic, unit tests, and integration tests.
```
PIMS/

src/

billingCalculator.js \# Financial calculations logic

inventoryManager.js \# Stock management logic

prescriptionValidator.js \# Business rules for prescriptions

utilityHelpers.js \# Helper functions (sanitization, formatting)

main.js \# Entry point (example usage)

test/

integration/

integration.test.js \# End-to-end flow & argument manipulation tests

unit/

billingCalculator.test.js \# Unit tests for AOR

inventoryManager.test.js \# Unit tests for LOR

prescriptionValidator.test.js \# Unit tests for ROR

reports/

mutation/ \# Stryker mutation reports (HTML/JSON)

jest.config.js \# Jest configuration

stryker.conf.js \# Stryker Mutator configuration

package.json \# Dependencies and scripts

README.txt \# Project documentation
```

**3. Modules and Functionalities**

**A. Prescription Validator (prescriptionValidator.js)**

This module acts as the gatekeeper for dispensing medication, ensuring
safety and compliance.

- **Age Verification:** Enforces strict age restrictions (e.g., patients
  must be 18+ for controlled substances).

- **Dosage Safety:** Validates that prescribed dosages do not exceed the
  maximum safe limits defined for specific drugs.

- **Drug Interactions:** Checks for harmful interactions between the new
  prescription and the patient\'s current medications.

- **Refill Logic:** Prevents refills if the request is made too soon
  (e.g., \< 25 days for a 30-day supply).

**B. Inventory Manager (inventoryManager.js)**

This module manages the physical state of the pharmacy\'s stock.

- **Stock Tracking:** Handles the addition of new items and decrements
  stock quantities upon dispensing.

- **Expiration Management:** Identifies expired items and prevents them
  from being dispensed.

- **Re-order Alerts:** automatically flags items when stock levels fall
  below a defined threshold (e.g., 10 units).

**C. Billing Calculator (billingCalculator.js)**

This module handles the financial aspects of the transaction.

- **Cost Calculation:** Computes gross totals based on unit price and
  quantity.

- **Insurance Logic:** Calculates patient liability by applying
  insurance coverage rates (e.g., 80% coverage).

- **Discounts & Tax:** Applies conditional discounts (e.g., Senior
  Citizen, Coupon Codes) and adds tax to the final total.

**D. Utility Helpers (utilityHelpers.js)**

A support library providing reusable functions such as ID generation,
date formatting, and string sanitization.

**4. Testing Strategy (Methodology)**

The testing strategy was designed to target specific mutation operators
to prove the robustness of the test suite.

**4.1 Unit Testing Strategy**

We employed **Jest** to target three specific mutation types, as
outlined in our strategy document:

1.  **Relational Operator Replacement (ROR):**

    - **Target Module:** prescriptionValidator.js

    - **Approach:** We focused on boundary analysis. For example, to
      protect the logic if (age \< 18), we wrote tests specifically for
      age 17 (reject) and age 18 (accept). This ensures that if a mutant
      changes \< to \<=, the test fails, killing the mutant.

2.  **Logical Operator Replacement (LOR):**

    - **Target Module:** inventoryManager.js

    - **Approach:** We verified complex boolean conditions. For
      checkAvailability, we ensured that stock is confirmed only if the
      item exists **AND** sufficient quantity is available **AND** it is
      not expired. This prevents mutants from surviving if they change
      && (AND) to \|\| (OR).

3.  **Arithmetic Operator Replacement (AOR):**

    - **Target Module:** billingCalculator.js

    - **Approach:** We verified mathematical precision. In cost
      calculations (grossTotal = subtotal + dispensingFee), we asserted
      exact values (e.g., 105.00). If a mutant changed the operator to -
      or \*, the result would deviate, causing the test to fail.

**4.2 Integration Testing Strategy**

We tested the interaction between modules to catch interface errors:

- **Argument Swapping:** We attempted to swap arguments (e.g.,
  decrementStock(quantity, drugId) instead of (drugId, quantity)) to
  ensure the system rejects invalid types or lookups.

- **Argument Removal:** We tested functions with missing optional
  arguments (e.g., missing patient object in billing) to ensure defaults
  were applied correctly or errors were thrown.

**5. Testing Results & Analysis**

**5.1 Mutation Score Overview**

The project achieved a strong mutation score in the targeted areas,
though some peripheral code remains uncovered.

![alt text](image.png)

![alt text](image-1.png)

  ------------------------------------------------------------------------------
  **Module**       **Targeted     **Status**
                   Operator**     
  ---------------- -------------- ----------------------------------------------
  **Prescription   **ROR**        **High Efficacy.** The test suite successfully
  Validator**      (Relational)   killed mutants altering age boundaries (\< 18)
                                  and dosage limits (\> max), proving the
                                  boundary tests were effective.

  **Inventory      **LOR**        **Moderate Efficacy.** Logic regarding
  Manager**        (Logical)      availability (&& operators) was well tested.
                                  However, input validation logic (checking for
                                  null IDs) often survived because the
                                  integration tests always provided valid
                                  inputs.

  **Billing        **AOR**        **High Efficacy.** Core math for totals, tax,
  Calculator**     (Arithmetic)   and insurance was rigorously tested. Mutants
                                  changing + to - were consistently killed.
  ------------------------------------------------------------------------------


![alt text](image3.png)


![alt text](image4.png)


![alt text](image5.png)

![alt text](image-2.png)

### 5.2 Key Findings

1.  **Boundary Checks are Solid:** The strategy of testing
    \"off-by-one\" errors (e.g., testing age 17, 18, and 19) resulted in
    a very high kill rate for Relational Operator mutants.

2.  **Input Guarding requires \"Negative Testing\":** Many \"Survived\"
    mutants were found in the input validation blocks (e.g., if
    (quantity \<= 0)). These survived because our test suite focused on
    the \"happy path\" (valid business logic) and rarely sent invalid
    data (like negative numbers) to trigger these specific guards.

3.  **Helper Code Coverage:** The utilityHelpers.js module and several
    auxiliary methods in inventoryManager.js (like
    removeDiscontinuedItems) had low coverage. This was an expected
    outcome as the primary focus was on the core business logic
    algorithms.

## 6. Conclusion

The PIMS project successfully demonstrates a reliable backend
architecture for pharmacy management. By utilizing Mutation Testing, we
moved beyond simple code coverage metrics and verified the **quality**
of our assertions. The high kill rate for ROR, LOR, and AOR mutants
confirms that the critical business rules---dispensing safety, stock
accuracy, and billing precision---are robustly protected against
regression.
