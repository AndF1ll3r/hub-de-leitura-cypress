// Reproduz o estado que login.html grava antes de abrir o painel.
Cypress.Commands.add('abrirPainelDoLeitor', () => {
  return cy.request({
    method: 'POST',
    url: 'login',
    log: false,
    body: {
      email: Cypress.env('LEITOR_EMAIL') || 'usuario@teste.com',
      password: Cypress.env('LEITOR_PASSWORD') || 'user123',
    },
  }).then(({ body }) => {
    expect(body.token).to.be.a('string').and.not.be.empty
    expect(body.name).to.be.a('string').and.not.be.empty
    const painel = new URL('/dashboard.html', Cypress.config('baseUrl')).href
    return cy.visit(painel, {
      onBeforeLoad({ localStorage }) {
        localStorage.setItem('authToken', body.token)
        localStorage.setItem('userId', body.id)
        localStorage.setItem('userName', body.name)
        localStorage.setItem('isAdmin', body.isAdmin || false)
      },
    }).then(() => body.name)
  })
})
