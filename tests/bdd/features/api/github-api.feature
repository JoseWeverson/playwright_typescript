@api
Feature: GitHub Issue API
  @github_post
  Scenario: Create a new issue
    Given I create a new GitHub issue with title "Bug automation test"
    Then the response status should be 201
    Then the issue title should be "Bug automation test"

  @github_get
  Scenario: Get a GitHub issue
    Given I create a new GitHub issue with title "Issue Test - Get"
    When I get the created issue
    Then the response status should be 200
    And the issue title should be "Issue Test - Get"

  @github_delete
  Scenario: Close a GitHub issue
    Given I create a new GitHub issue with title "Issue Test - Close"
    When I close the created issue
    Then the response status should be 200
    And the issue should be closed