require('./commands');

Cypress.on('uncaught:exception', (error) => {
  return !error.message.includes('pagespeed is not defined');
});
