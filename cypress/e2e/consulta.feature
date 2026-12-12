# language: pt
Funcionalidade: Consulta de livros no catálogo
  Como leitor, quero consultar os detalhes de um livro pelo código
  para confirmar se encontrei a obra desejada.

  Cenário: Consultar um livro cadastrado
    Dado que o catálogo contém o livro "1984"
    Quando consulto os detalhes pelo código encontrado
    Então recebo a ficha de "1984" de "George Orwell"

  Cenário: Consultar um código inexistente
    Quando consulto o código inexistente 99999999
    Então o catálogo informa "Livro não encontrado." sem apresentar uma ficha
