@api
Feature: Login via API
  @gera_token
  Scenario: Login e validação da home
    Given que eu faço login via API
    When eu acesso a API com o token
    Then devo receber um token válido

  @consultar_user
  Scenario: Login via login_token e acessar lista de usuários
    #Given que eu obtenho o token via token_
    When que eu obtenho o token via token
    Then devo receber a lista de usuários

  @teste_falha
  Scenario: Falha proposital para Allure
    #Given eu tento acessar um token inválido
    When eu valido o token
    Then deve falhar e registrar no Allure
  
  @severity:minor
  Scenario: bloquear proposital para Allure
    When eu valido o token_
    Then deve bloquear e registrar no Allure

  @severity:UNKNOWN
  Scenario: Teste com step indefinido
    Given eu chamo um step que nao existe

  @skip
  Scenario: Cenário que será pulado
    Given eu pulo esse cenário_
  
  @consultar_user_por_id
  Scenario: Login via login_token e acessar lista usuário por id
    #Given que eu obtenho o token via token_ valido
    When que eu obtenho o token via token no header
    Then devo receber o usuário valido com id especifico
  
  Scenario: Criar
    Given que eu tenho um novo usuário para criar
    When eu envio a requisição de criação do usuário
    Then o usuário deve ser criado com sucesso

  Scenario: atualizar usuário
    Given que eu tenho alterações para o usuário
    When eu envio a requisição de atualização do usuário_
    Then o usuário deve ser atualizado com sucesso

  Scenario: deletar usuário
    When eu envio a requisição para deletar o usuário_
    Then o usuário deve ser removido com sucesso_