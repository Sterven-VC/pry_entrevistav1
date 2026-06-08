describe('Gestion de usuario en PetStore', () => {
  it('crea, consulta, actualiza y elimina un usuario', () => {
    cy.fixture('api/usuario_petstore').then((plantillaUsuario) => {
      const apiUrl = 'https://petstore.swagger.io/v2';
      const marcaTiempo = Date.now();
      const username = `${plantillaUsuario.usernameBase}_${marcaTiempo}`;
      const usuarioPrueba = {
        ...plantillaUsuario,
        id: marcaTiempo,
        username
      };
      const usuarioActualizado = {
        ...usuarioPrueba,
        firstName: plantillaUsuario.actualizacion.firstName,
        email: plantillaUsuario.actualizacion.email
      };
      const evidencias = {
        usuarioInicial: usuarioPrueba,
        usuarioActualizado,
        respuestas: {}
      };

      delete usuarioPrueba.usernameBase;
      delete usuarioPrueba.actualizacion;
      delete usuarioActualizado.usernameBase;
      delete usuarioActualizado.actualizacion;

      cy.request('POST', `${apiUrl}/user`, usuarioPrueba).then((respuestaCreacion) => {
        expect(respuestaCreacion.status).to.eq(200);
        expect(respuestaCreacion.body.message).to.eq(String(usuarioPrueba.id));
        evidencias.respuestas.creacion = respuestaCreacion.body;
      });

      cy.request('GET', `${apiUrl}/user/${username}`).then((respuestaBusqueda) => {
        expect(respuestaBusqueda.status).to.eq(200);
        expect(respuestaBusqueda.body.username).to.eq(username);
        expect(respuestaBusqueda.body.email).to.eq(usuarioPrueba.email);
        evidencias.respuestas.busquedaInicial = respuestaBusqueda.body;
      });

      cy.request('PUT', `${apiUrl}/user/${username}`, usuarioActualizado).then((respuestaActualizacion) => {
        expect(respuestaActualizacion.status).to.eq(200);
        expect(respuestaActualizacion.body.message).to.eq(String(usuarioActualizado.id));
        evidencias.respuestas.actualizacion = respuestaActualizacion.body;
      });

      cy.request('GET', `${apiUrl}/user/${username}`).then((respuestaBusquedaActualizada) => {
        expect(respuestaBusquedaActualizada.status).to.eq(200);
        expect(respuestaBusquedaActualizada.body.firstName).to.eq(usuarioActualizado.firstName);
        expect(respuestaBusquedaActualizada.body.email).to.eq(usuarioActualizado.email);
        evidencias.respuestas.busquedaActualizada = respuestaBusquedaActualizada.body;
      });

      cy.request('DELETE', `${apiUrl}/user/${username}`).then((respuestaEliminacion) => {
        expect(respuestaEliminacion.status).to.eq(200);
        expect(respuestaEliminacion.body.message).to.eq(username);
        evidencias.respuestas.eliminacion = respuestaEliminacion.body;
      });

      cy.request({
        method: 'GET',
        url: `${apiUrl}/user/${username}`,
        failOnStatusCode: false
      }).then((respuestaBusquedaEliminada) => {
        expect(respuestaBusquedaEliminada.status).to.eq(404);
        evidencias.respuestas.busquedaEliminada = respuestaBusquedaEliminada.body;
        evidencias.fechaEjecucion = new Date().toISOString();
        cy.writeFile('evidencias/api/gestion_usuario_petstore.json', evidencias);
      });
    });
  });
});
