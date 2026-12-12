import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'

function consultar(id) {
  cy.wrap(id).as('codigo')
  cy.catalogo('GET', { id, failOnStatusCode: false }).as('resposta')
}

Given('que o catálogo contém o livro {string}', (titulo) => {
  cy.catalogo('GET', { qs: { search: titulo } }).then(({ status, body }) => {
    expect(status).to.equal(200)
    const livro = body.books.find(item => item.title === titulo)
    expect(livro, titulo).to.have.property('id').that.is.a('number')
    cy.wrap(livro.id).as('livroId')
  })
})

When('consulto os detalhes pelo código encontrado', () => {
  cy.get('@livroId').then(consultar)
})

When('consulto o código inexistente {int}', consultar)

Then('recebo a ficha de {string} de {string}', function (title, author) {
  expect(this.resposta.status).to.equal(200)
  expect(this.resposta.body.book).to.include({ id: this.codigo, title, author })
})

Then('o catálogo informa {string} sem apresentar uma ficha', function (message) {
  expect(this.resposta.status).to.equal(404)
  expect(this.resposta.body).to.include({ message, bookId: this.codigo })
  expect(this.resposta.body).not.to.have.property('book')
})
