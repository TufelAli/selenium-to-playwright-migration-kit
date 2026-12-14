Feature: CIB Cash Management Wire & Nostro Portal

  @SM-01
  Scenario: Valid operator login displays Nostro balances
    Given the operator is on the Cash Management login page
    When the operator signs in with "operator01" and "CashOps!2026"
    Then the dashboard displays "USD-NOSTRO-01" and "EUR-NOSTRO-02"

  @SM-02
  Scenario: Invalid operator credentials show inline alert
    Given the operator is on the Cash Management login page
    When the operator signs in with "operator01" and "WrongPass"
    Then an authentication alert "Invalid operator credentials" is shown

  @SM-03
  Scenario: Submit USD wire payment transitions to PENDING_RELEASE
    Given the operator is signed in to Cash Management
    When the operator submits a wire of 15000.00 from "USD-NOSTRO-01" to "Northwind Clearing LLC"
    Then the wire status message contains "PENDING_RELEASE"
    And the dashboard table shows beneficiary "Northwind Clearing LLC"

  @SM-04
  Scenario: Reject wire payment exceeding single-wire limit
    Given the operator is signed in to Cash Management
    When the operator submits a wire of 6000000.00 from "USD-NOSTRO-01" to "Oversized Wire Corp"
    Then a wire rejection alert containing "single-wire limit" is shown
