/**
 * @type {import('@stryker-mutator/api/core').StrykerOptions}
 */
module.exports = {
    _comment:
        "This config was generated using a preset. Please see the handbook for more information: https://stryker-mutator.io/docs/stryker-js/guides/angular",
    mutate: ["src/**/*.js"],
    testRunner: "jest",
    reporters: ["progress", "clear-text", "html"],
    coverageAnalysis: "perTest",
    jest: {
        projectType: "custom",
        configFile: "jest.config.js",
        enableFindRelatedTests: true,
    },
    timeoutMS: 60000,
};
