import '../support/painel'

const reservas = { method: 'GET', pathname: '/api/reservations' }
const sucesso = { statusCode: 200, fixture: 'reservas.json' }

function validarReserva() {
  cy.get('#active-reservations').should('have.text', '1')
  cy.get('#latest-reservation').should('contain.text', 'O Alienista')
    .and('contain.text', 'Machado de Assis').and('contain.text', 'Ativa')
}

describe('Painel de reservas do leitor', () => {
  it('Intercept positivo: mostra a reserva ativa recebida do catálogo', () => {
    cy.intercept(reservas, sucesso).as('lista')
    cy.abrirPainelDoLeitor()
    cy.wait('@lista').its('response.statusCode').should('eq', 200)
    validarReserva()
  })

  it('Intercept negativo: permite tentar novamente após indisponibilidade', () => {
    // O Cypress avalia primeiro a última rota registrada. Só a primeira chamada falha.
    cy.intercept(reservas, sucesso).as('recuperacao')
    cy.intercept({ ...reservas, times: 1 }, { statusCode: 503 }).as('falha')
    cy.abrirPainelDoLeitor()
    cy.wait('@falha').its('response.statusCode').should('eq', 503)
    cy.get('#latest-reservation').should('contain.text', 'Erro ao carregar dados')
    cy.get('#active-reservations').should('have.text', '0')
    cy.contains('#latest-reservation button', 'Tentar Novamente').click()
    cy.wait('@recuperacao').its('response.statusCode').should('eq', 200)
    validarReserva()
    cy.get('#latest-reservation').should('not.contain.text', 'Erro ao carregar dados')
  })

  it('App Action: abre a sessão do leitor e consulta a API real', () => {
    cy.intercept(reservas).as('consultaReal')
    cy.abrirPainelDoLeitor().then(nome => {
      cy.get('#user-name').should('have.text', nome)
    })
    cy.wait('@consultaReal').then(({ response }) => {
      expect(response.statusCode).to.equal(200)
      expect(response.body.reservations).to.be.an('array')
    })
    cy.location('pathname').should('eq', '/dashboard.html')
  })
})
