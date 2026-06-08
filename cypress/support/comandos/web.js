Cypress.Commands.add('agregarProductoAlCarrito', (nombreProducto) => {
  cy.contains('.product-thumb', nombreProducto)
    .should('be.visible')
    .within(() => {
      cy.contains('button', 'Add to Cart').click();
    });

  cy.get('.alert-success')
    .should('be.visible')
    .and('contain', nombreProducto);
});

Cypress.Commands.add('completarCheckoutInvitado', (datosCompra) => {
  cy.get('input[name="account"][value="guest"]').check();
  cy.get('#button-account').click();

  cy.get('#input-payment-firstname').type(datosCompra.nombre);
  cy.get('#input-payment-lastname').type(datosCompra.apellido);
  cy.get('#input-payment-email').type(datosCompra.correo);
  cy.get('#input-payment-telephone').type(datosCompra.telefono);
  cy.get('#input-payment-address-1').type(datosCompra.direccion);
  cy.get('#input-payment-city').type(datosCompra.ciudad);
  cy.get('#input-payment-postcode').clear().type(datosCompra.codigoPostal);
  cy.get('#input-payment-country').select(datosCompra.pais);
  cy.get('#input-payment-zone option', { timeout: 20000 }).should(($opciones) => {
    expect($opciones.length).to.be.greaterThan(1);
  });
  cy.get('#input-payment-zone').select(datosCompra.region);
  cy.get('#button-guest').click();

  cy.get('#collapse-shipping-method, #collapse-payment-method', { timeout: 20000 }).should('be.visible');
  cy.get('body').then(($body) => {
    if ($body.find('#button-shipping-method').length) {
      cy.get('#button-shipping-method').click();
    }
  });

  cy.get('#collapse-payment-method', { timeout: 20000 }).should('be.visible');
  cy.get('input[name="agree"]').check();
  cy.get('#button-payment-method').click();
  cy.get('#button-confirm', { timeout: 20000 }).should('be.visible');
  cy.request('/index.php?route=extension/payment/bank_transfer/confirm')
    .its('status')
    .should('eq', 200);
  cy.request('/index.php?route=checkout/success').then((respuestaConfirmacion) => {
    expect(respuestaConfirmacion.body).to.include('Your order has been placed!');
    cy.document().then((documento) => {
      documento.open();
      documento.write(respuestaConfirmacion.body);
      documento.close();
    });
  });
});
