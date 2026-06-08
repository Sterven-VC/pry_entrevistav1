const { defineConfig } = require('cypress');

module.exports = defineConfig({
  allowCypressEnv: false,
  reporter: 'junit',
  reporterOptions: {
    mochaFile: 'cypress/reports/resultados-[hash].xml'
  },
  video: true,
  screenshotsFolder: 'cypress/screenshots',
  videosFolder: 'cypress/videos',
  e2e: {
    baseUrl: 'https://opencart.abstracta.us',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    defaultCommandTimeout: 12000,
    pageLoadTimeout: 120000,
    requestTimeout: 20000,
    responseTimeout: 30000,
    retries: {
      runMode: 1,
      openMode: 0
    }
  }
});
