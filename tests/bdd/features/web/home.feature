@web @smoke
Feature: Página Inicial BTG

  @load
  Scenario: Validar carregamento da home
    Given que acesso a página inicial
    Then devo visualizar o header
    When devo visualizar o footer

  @abrir_conta @regressivo
  Scenario Outline: Abertura de conta com múltiplos usuários
    Given que acesso a página inicial
    When clico em Abra sua conta aqui
    When clico no menu Investimentos
    And preencho o nome "<nome>"
    And preencho o email "<email>"
    And preencho o CPF "<cpf>"
    And preencho o telefone "<telefone>"
    And seleciono o país "<pais>"
    Then o formulário deve estar preenchido corretamente

    Examples:
      | nome              | email           | cpf         | telefone     | pais           |
      | novo usuário BTG  | teste@gmail.com | 11832147665 | 11 977667799 | Estados Unidos |