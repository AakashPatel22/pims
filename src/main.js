const billingCalculator = require('./billingCalculator');
const patient = { hasInsurance: true, insuranceCoverageRate: 0.80 };
const result = billingCalculator.calculateFinalCost(10, 10, patient);
console.log(result)