@api
Feature: API de Usuários crud

  Scenario: Criar um novo usuário com sucesso
    Given que eu possuo um usuário
    When eu crio o usuário via API
    Then o usuário deve ser criado com sucesso na base

  Scenario: Atualizar usuário existente com sucesso
    Given que existe um usuário cadastrado para update
    When eu atualizo o usuário
    Then o usuário deve ser atualizado com sucesso__

  Scenario: Deletar usuário existente com sucesso
    Given que existe um usuário para exclusão
    When eu deleto o usuário
    Then o usuário não deve mais existir
