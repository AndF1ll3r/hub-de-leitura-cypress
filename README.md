# Cypress · catalogo

O [workflow](.github/workflows/cypress-ci.yml) instala as dependências com Node.js 22, inicia a aplicação da EBAC e executa os testes a cada push ou pull request. A aba [Actions](https://github.com/AndF1ll3r/hub-de-leitura-cypress/actions) guarda o XML e as evidências por 14 dias.

## Relatório de testes

Em Settings → Pages → Build and deployment, escolha GitHub Actions. Execute novamente o workflow em ci-pages ou main. Se houver restrição no ambiente github-pages, autorize a branch de publicação.

[Consultar o relatório após a publicação](https://andf1ll3r.github.io/hub-de-leitura-cypress/)

Apenas ci-pages e main publicam o HTML. Falhas nos testes mantêm a execução vermelha mesmo quando o relatório é publicado. Para recriar o HTML localmente, coloque os XMLs JUnit em reports/ e execute 6 testes · 6 aprovados · 0 falhas · 0 ignorados. Abra public/index.html.

## Testes de catálogo com Docker

A imagem executa os seis testes de livros definidos por `npm test`. A API roda separadamente. Para reproduzir a integração em Linux com Docker Engine, execute na raiz deste projeto, com a porta 3000 livre e Node.js 22 instalado:

```bash
docker build -t testes:local .
git clone https://github.com/EBAC-QE/hub-de-leitura-api.git ../api-docker
git -C ../api-docker checkout 720eb212a9831f93784fb501f4e43a1903224f6e
npm ci --prefix ../api-docker
npm start --prefix ../api-docker
```

Em outro terminal, rode `docker run --rm --network host --shm-size=1g testes:local`. No Docker Desktop, use `docker run --rm --shm-size=1g -e CYPRESS_BASE_URL=http://host.docker.internal:3000/api/ testes:local`. Ao concluir, encerre a API com Ctrl+C.

### Publicar no Docker Hub

Crie um repositório público chamado `hub-de-leitura-cypress`. Em Settings → Secrets and variables → Actions, salve DOCKERHUB_USERNAME e DOCKERHUB_TOKEN (leitura e escrita). Em Actions → Docker Hub → Run workflow, escolha main. O workflow testa a imagem, confirma a visibilidade pública e envia as tags latest e SHA do commit. Em pushes sem credenciais, apenas a validação é feita.

Após a publicação, substitua USUARIO pelo nome da conta e execute `docker pull USUARIO/hub-de-leitura-cypress:latest`. Use esse mesmo nome de imagem no lugar de testes:local no comando de execução.

## Cypress Cloud • API

1. No Cypress Cloud, crie ou selecione o projeto hub-de-leitura-cypress. Em Settings, confirme a visibilidade pública. Revise se os dados exibidos são fictícios e desative o Test Replay caso o painel possa registrar informações sensíveis.
2. Em Settings → Secrets and variables → Actions do GitHub, salve o ID do projeto como variável CYPRESS_PROJECT_ID e a Record Key como segredo CYPRESS_RECORD_KEY. Nunca inclua a chave em commits, capturas ou argumentos.
3. Em Actions, escolha o workflow Cypress e Run workflow na branch relatorios-cypress-cloud. O disparo manual exige as duas configurações. Push e pull request continuam executando sem gravação. O workflow sobe a aplicação de aula e mantém o relatório JUnit.
4. No log, abra a URL gerada pelo Cypress Cloud. Confira em uma janela sem login se o relatório pode ser lido. Registre a URL da execução, o commit, o navegador e o total de testes aprovados, com falha, pendentes e ignorados.
5. Para gravar localmente, inicialize a aplicação em localhost:3000, instale as dependências com npm ci, defina as duas variáveis de ambiente e execute `npm test -- --record --tag EBAC,API`.

Escopo desta medição: catálogo de livros em exercicio.cy.js. A suíte usuarios.cy.js fica fora do comando npm test.
