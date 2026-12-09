/// <reference types="cypress" />

import livroBase from '../fixtures/livro.json'

const filtros = [
    { category: 'Fantasia' },
    { author: 'George Orwell' },
]

const recusaDePermissao = 'Acesso negado. Apenas administradores podem realizar esta ação.'

function validaPermissao(response) {
    expect(response.status).to.equal(403)
    expect(response.body.message).to.equal(recusaDePermissao)
}

function geraLivro() {
    return {
        ...livroBase,
        title: `${livroBase.title} ${Date.now()}-${Cypress._.random(100000, 999999)}`,
    }
}

describe('Testes da Funcionalidade Catálogo de Livros', () => {
    // Objetivo: Verificar que a API retorna lista de livros com paginação e filtros funcionando
    // Validar que filtros por categoria e autores funcionam corretamente
    it('GET - Deve listar livros com filtros e paginação', () => {
        cy.wrap(filtros).each(filtro => {
            cy.catalogo('GET', { qs: { ...filtro, limit: 1, page: 1 } }).then(({ status, body }) => {
                expect(status).to.equal(200)
                expect(body.books).to.have.lengthOf(1)
                expect(body.books[0]).to.include(filtro)
                expect(body.pagination).to.include({
                    limit: 1,
                    currentPage: 1,
                    offset: 0,
                    showing: 1,
                })
                expect(body.pagination.total).to.be.greaterThan(1)
                expect(body.pagination.hasNext).to.equal(true)

                return cy.catalogo('GET', { qs: { ...filtro, limit: 1, page: 2 } }).then(proxima => {
                    expect(proxima.status).to.equal(200)
                    expect(proxima.body.books).to.have.lengthOf(1)
                    expect(proxima.body.books[0]).to.include(filtro)
                    expect(proxima.body.books[0].id).not.to.equal(body.books[0].id)
                    expect(proxima.body.pagination).to.include({
                        limit: 1,
                        currentPage: 2,
                        offset: 1,
                        hasPrev: true,
                    })
                })
            })
        })
    })

    // Objetivo: Validar que é possível obter detalhes de um livro específico pelo ID
    // Verificar que todos os campos do livro são retornados corretamente
    it('GET - Deve obter detalhes de um livro específico', () => {
        cy.catalogo('GET', { qs: { limit: 1 } }).then(({ status, body }) => {
            expect(status).to.equal(200)
            expect(body.books).to.have.lengthOf(1)
            const { id, title, author, description, category, isbn, total_copies, available_copies } = body.books[0]

            cy.catalogo('GET', { id }).then(detalhe => {
                expect(detalhe.status).to.equal(200)
                expect(detalhe.body.book).to.include({
                    id, title, author, description, category, isbn, total_copies, available_copies,
                })
                expect(detalhe.body.availability).to.include({
                    total_copies,
                    available_copies,
                    isAvailable: available_copies > 0,
                })
                expect(detalhe.body.statistics.total_reservations).to.be.a('number')
                expect(detalhe.body.book.recent_reviews).to.be.an('array')
            })
        })
    })

    context('Operações administrativas', () => {
        let adminToken
        let leitorToken
        let livroId

        beforeEach(() => {
            livroId = undefined
            cy.geraToken(
                Cypress.env('ADMIN_EMAIL') || 'admin@biblioteca.com',
                Cypress.env('ADMIN_PASSWORD') || 'admin123',
            ).then(token => { adminToken = token })
            cy.geraToken(
                Cypress.env('LEITOR_EMAIL') || 'usuario@teste.com',
                Cypress.env('LEITOR_PASSWORD') || 'user123',
            ).then(token => { leitorToken = token })
        })

        afterEach(() => {
            if (livroId !== undefined) {
                cy.catalogo('DELETE', { id: livroId, token: adminToken }).its('status').should('eq', 200)
            }
        })

        function cadastraLivro(livro) {
            return cy.catalogo('POST', { token: adminToken, body: livro }).then(response => {
                livroId = response.body.book?.id
                expect(response.status).to.equal(201)
                expect(livroId).to.be.a('number').and.greaterThan(0)
                return response.body
            })
        }

        // Objetivo: Validar que um novo livro é adicionado com sucesso ao catálogo
        // Verificar que apenas admin pode adicionar novos livros (validação de permissão)
        it('POST - Deve cadastrar um novo livro com sucesso', () => {
            const livro = geraLivro()
            cy.catalogo('POST', { token: leitorToken, body: livro, failOnStatusCode: false })
                .then(validaPermissao)

            cadastraLivro(livro).then(body => {
                expect(body.message).to.equal('Livro criado com sucesso.')
                const { title, author, category, total_copies, available_copies } = livro
                expect(body.book).to.include({ title, author, category, total_copies, available_copies })
                cy.catalogo('GET', { id: livroId }).then(response => {
                    expect(response.status).to.equal(200)
                    expect(response.body.book).to.include({ ...livro, id: livroId })
                })
            })
        })

        // Objetivo: Garantir que dados inválidos são rejeitados ao adicionar um livro
        // Validar mensagens de erro apropriadas para dados faltantes ou incorretos
        it('POST - Deve rejeitar livro com dados inválidos', () => {
            const casos = [
                { body: { author: livroBase.author }, campo: 'title' },
                { body: { ...geraLivro(), total_copies: 0 }, campo: 'total_copies' },
            ]

            cy.wrap(casos).each(({ body, campo }) => {
                cy.catalogo('POST', { token: adminToken, body, failOnStatusCode: false }).then(response => {
                    expect(response.status).to.equal(400)
                    expect(response.body.field).to.equal(campo)
                    expect(response.body.message).to.include(campo)
                })
            })
        })

        // Objetivo: Validar que um livro pode ser atualizado com sucesso
        // Verificar que apenas admin pode atualizar livros (validação de permissão)
        it('PUT - Deve atualizar um livro previamente cadastrado', () => {
            const livro = geraLivro()
            const alteracoes = { title: `${livro.title} atualizado`, author: livro.author }

            cadastraLivro(livro).then(() => {
                const id = livroId
                cy.catalogo('PUT', { id, token: leitorToken, body: alteracoes, failOnStatusCode: false })
                    .then(validaPermissao)
                cy.catalogo('GET', { id }).its('body.book.title').should('eq', livro.title)
                cy.catalogo('PUT', { id, token: adminToken, body: alteracoes }).then(response => {
                    expect(response.status).to.equal(200)
                    expect(response.body).to.include({
                        bookId: id,
                        message: 'Livro atualizado com sucesso.',
                    })
                    expect(response.body.updatedFields).to.include('title')
                })
                cy.catalogo('GET', { id }).then(response => {
                    expect(response.status).to.equal(200)
                    expect(response.body.book).to.include({ id, ...alteracoes, category: livro.category })
                })
            })
        })

        // Objetivo: Validar que um livro pode ser removido do catálogo
        // Verificar que apenas admin pode deletar livros (validação de permissão)
        it('DELETE - Deve deletar um livro previamente cadastrado', () => {
            const livro = geraLivro()

            cadastraLivro(livro).then(() => {
                const id = livroId
                cy.catalogo('DELETE', { id, token: leitorToken, failOnStatusCode: false })
                    .then(validaPermissao)
                cy.catalogo('GET', { id }).its('status').should('eq', 200)
                cy.catalogo('DELETE', { id, token: adminToken }).then(response => {
                    expect(response.status).to.equal(200)
                    livroId = undefined
                    expect(response.body.message).to.equal('Livro deletado com sucesso.')
                    expect(response.body.deletedBook).to.include({ id, title: livro.title })
                })
                cy.catalogo('GET', { id, failOnStatusCode: false }).then(response => {
                    expect(response.status).to.equal(404)
                    expect(response.body.message).to.equal('Livro não encontrado.')
                })
            })
        })
    })
})
