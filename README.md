# Cypress avançado no Hub de Leitura

Os [testes do painel](cypress/e2e/painel.cy.js) usam a interface real do Hub de Leitura integrado.

| Cenário | Como o teste verifica o comportamento |
| --- | --- |
| Intercept positivo | Simula HTTP 200 com uma [reserva ativa](cypress/fixtures/reservas.json) e verifica título, autor, estado e contador. |
| Intercept negativo | Simula HTTP 503 uma vez, verifica o erro e clica em “Tentar Novamente”. Confirma que a reserva aparece e o erro desaparece. |
| App Action | Faz login pela API e prepara o armazenamento local antes de abrir o painel. Verifica o nome do leitor e a resposta real das reservas. |

A [App Action](cypress/support/painel.js) cria uma sessão independente em cada cenário. Os testes aguardam a requisição pelo apelido, sem pausas fixas. Use apenas uma base local de testes. As variáveis opcionais `CYPRESS_LEITOR_EMAIL` e `CYPRESS_LEITOR_PASSWORD` substituem a conta de demonstração.

Execute `npm run test:bdd` para rodar somente os cenários do exercício anterior.

## Hub de Leitura — consulta de livros com BDD

Os [cenários em Gherkin](cypress/e2e/consulta.feature) descrevem a consulta de uma obra pelo código. Os [passos do Cucumber](cypress/e2e/consulta.js) reutilizam o comando Cypress `cy.catalogo` para consultar a API real.

| Cenário | Resultado esperado |
| --- | --- |
| Consultar uma obra cadastrada | HTTP 200 com o código encontrado na busca, o título 1984 e o autor George Orwell |
| Consultar o código inexistente 99999999 | HTTP 404 com a mensagem “Livro não encontrado.”, o código consultado e nenhuma ficha |

Os cenários são independentes e não alteram o acervo. Use a base de demonstração da EBAC com os dados originais.

## Execução local

Use Node.js 22 e npm. Em um terminal separado, inicie a mesma versão da API usada no GitHub Actions.

```sh
git clone https://github.com/EBAC-QE/hub-de-leitura-integrado.git
cd hub-de-leitura-integrado
git checkout 5b69f92b763e50e3404778fb56c9c359793d37cb
npm ci
npm start
```

Com a API disponível em `http://localhost:3000/api/`, abra outro terminal na raiz deste projeto de testes.

```sh
npm ci
npm run test:avancado
```

Use `npm test` para executar toda a suíte, incluindo o painel, catálogo, usuários e BDD, como na integração contínua. Para acompanhar pelo navegador, use `npm run cypress:open`, escolha E2E Testing e abra `painel.cy.js`.
