describe('Compra como invitado en OpenCart', () => {
  it('agrega dos productos y finaliza la compra', () => {
    cy.fixture('web/datos_compra').then((datosCompra) => {
      cy.intercept('GET', '**/bitnami/banner.js', { statusCode: 204, body: '' });
      cy.intercept('GET', '**/bitnami/images/**', { statusCode: 204, body: '' });
      cy.intercept('POST', '**/mod_pagespeed_beacon**', { statusCode: 204, body: '' });
      cy.visit('/index.php?route=product/category&path=20');

      datosCompra.productos.forEach((producto) => {
        cy.agregarProductoAlCarrito(producto);
      });

      cy.visit('/index.php?route=checkout/cart', { timeout: 120000 });
      cy.url().should('include', 'route=checkout/cart');
      cy.contains('.breadcrumb', 'Shopping Cart').should('be.visible');
      cy.get('.alert-danger').should('not.exist');

      datosCompra.productos.forEach((producto) => {
        cy.get('.table-responsive').contains('a', producto).should('be.visible');
      });

      cy.contains('a', 'Checkout').click();
      cy.url().should('include', 'route=checkout/checkout');

      cy.completarCheckoutInvitado(datosCompra);

      cy.contains('h1', 'Your order has been placed!', { timeout: 30000 })
        .should('be.visible')
        .then(($mensaje) => {
          const evidenciaWeb = {
            flujo: 'Compra como invitado',
            productos: datosCompra.productos,
            mensajeFinal: $mensaje.text().trim(),
            fechaEjecucion: new Date().toISOString()
          };

          cy.writeFile('evidencias/web/confirmacion_compra.json', evidenciaWeb);
        });

      cy.screenshot('confirmacion-compra-open-cart');
    });
  });
});
