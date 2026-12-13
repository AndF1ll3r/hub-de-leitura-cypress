# Cypress · catalogo

O [workflow](.github/workflows/cypress-ci.yml) instala as dependências com Node.js 22, inicia a aplicação da EBAC e executa os testes a cada push ou pull request. A aba [Actions](https://github.com/AndF1ll3r/hub-de-leitura-cypress/actions) guarda o XML e as evidências por 14 dias.

## Relatório de testes

Em Settings → Pages → Build and deployment, escolha GitHub Actions. Execute novamente o workflow em ci-pages ou main. Se houver restrição no ambiente github-pages, autorize a branch de publicação.

[Consultar o relatório após a publicação](https://andf1ll3r.github.io/hub-de-leitura-cypress/)

Apenas ci-pages e main publicam o HTML. Falhas nos testes mantêm a execução vermelha mesmo quando o relatório é publicado. Para recriar o HTML localmente, coloque os XMLs JUnit em reports/ e execute 6 testes · 6 aprovados · 0 falhas · 0 ignorados. Abra public/index.html.
