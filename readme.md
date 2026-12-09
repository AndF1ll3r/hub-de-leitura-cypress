# Testes de API com Cypress — Hub de Leitura

Este projeto é um exercício do curso de Qualidade de Software da EBAC. A ideia foi pegar os testes do catálogo de livros que estavam no [Postman](https://github.com/AndF1ll3r/hub-de-leitura-postman) e passar para o Cypress.

## O que foi testado

Os seis cenários estão no arquivo [exercicio.cy.js](cypress/e2e/exercicio.cy.js).

- **GET:** listar livros com filtros por categoria e autor, conferir a paginação e consultar um livro pelo ID.
- **POST:** cadastrar um livro e verificar o erro ao enviar dados inválidos, como título ausente ou zero exemplares.
- **PUT:** alterar o título e consultar o livro de novo para ver se a mudança foi salva.
- **DELETE:** excluir um livro de teste e conferir se a próxima consulta retorna `404`.

Também tem uma verificação de permissão no cadastro, na alteração e na exclusão. A conta de leitor recebe `403` e a conta de administrador consegue fazer essas operações. Os testes usam livros temporários com títulos diferentes a cada execução.

## Como rodar

Use Node.js 22 e deixe a [API do Hub de Leitura](https://github.com/EBAC-QE/hub-de-leitura-api) rodando com os dados iniciais. No terminal da API, rode `npm install` na primeira vez e depois `npm start`. Deixe esse terminal aberto.

Em outro terminal, na pasta deste projeto:

```bash
npm ci
npm test
```

O Cypress usa `http://localhost:3000/api/` por padrão. Se a API estiver na porta `3100`, rode assim no PowerShell:

```powershell
$env:CYPRESS_BASE_URL = 'http://localhost:3100/api/'
npm test
```

Para rodar pela interface do Cypress, use `npm run cypress:open` e selecione `exercicio.cy.js`. O resultado esperado é **6 passing**.

A suíte usa as contas de teste da API local. Se precisar trocar essas contas, configure `CYPRESS_ADMIN_EMAIL`, `CYPRESS_ADMIN_PASSWORD`, `CYPRESS_LEITOR_EMAIL` e `CYPRESS_LEITOR_PASSWORD`.

## GitHub Actions

O [workflow](.github/workflows/cypress-ci.yml) roda a cada push e pull request. Ele baixa a API da EBAC, sobe o servidor no runner e espera o catálogo responder antes de executar `npm test`. Assim dá para rodar os mesmos seis casos sem precisar deixar a API aberta no meu computador.

Para ver o resultado, abra a aba **Actions** e clique na execução de **Testes Cypress**. Se algum caso falhar, abra a etapa dos testes para ver a asserção que falhou.
