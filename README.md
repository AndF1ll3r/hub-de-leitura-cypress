# Hub de Leitura — consulta de livros com BDD

Os [cenários em Gherkin](cypress/e2e/consulta.feature) descrevem a consulta de uma obra pelo código. Os [passos do Cucumber](cypress/e2e/consulta.js) reutilizam o comando Cypress `cy.catalogo` para consultar a API real.

| Cenário | Resultado esperado |
| --- | --- |
| Consultar uma obra cadastrada | HTTP 200 com o código encontrado na busca, o título 1984 e o autor George Orwell |
| Consultar o código inexistente 99999999 | HTTP 404 com a mensagem “Livro não encontrado.”, o código consultado e nenhuma ficha |

Os cenários são independentes e não alteram o acervo. Use a base de demonstração da EBAC com os dados originais.

## Execução local

Use Node.js 22 e npm. Em um terminal separado, inicie a mesma versão da API usada no GitHub Actions.

```sh
git clone https://github.com/EBAC-QE/hub-de-leitura-api.git
cd hub-de-leitura-api
git checkout 720eb212a9831f93784fb501f4e43a1903224f6e
npm ci
npm start
```

Com a API disponível em `http://localhost:3000/api/`, abra outro terminal na raiz deste projeto de testes.

```sh
npm ci
npm run test:bdd
```

Use `npm test` para executar os testes de catálogo, os de usuários e os cenários BDD, como na integração contínua. Para acompanhar pelo navegador, use `npm run cypress:open`, escolha E2E Testing e abra `consulta.feature`.
