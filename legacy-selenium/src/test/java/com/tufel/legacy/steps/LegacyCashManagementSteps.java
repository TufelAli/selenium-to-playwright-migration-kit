package com.tufel.legacy.steps;

import com.tufel.legacy.pages.LegacyLoginPage;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Representative sequential Selenium/Cucumber step definitions prior to Playwright migration.
 * Notice explicit sleeps, sequential browser startup per scenario, and brittle XPath/ID selectors.
 */
public class LegacyCashManagementSteps {
    private static final String BASE_URL = System.getProperty("baseUrl", "http://127.0.0.1:4173");
    private WebDriver driver;
    private LegacyLoginPage loginPage;

    @Given("the operator is on the Cash Management login page")
    public void openLoginPage() {
        driver = new ChromeDriver();
        loginPage = new LegacyLoginPage(driver);
        loginPage.open(BASE_URL);
    }

    @Given("the operator is signed in to Cash Management")
    public void signedIn() {
        openLoginPage();
        signIn("operator01", "CashOps!2026");
        new WebDriverWait(driver, Duration.ofSeconds(10))
            .until(d -> d.getCurrentUrl().contains("/dashboard"));
    }

    @When("the operator signs in with {string} and {string}")
    public void signIn(String user, String pass) {
        loginPage.signIn(user, pass);
    }

    @Then("the dashboard displays {string} and {string}")
    public void verifyAccounts(String firstAccount, String secondAccount) {
        new WebDriverWait(driver, Duration.ofSeconds(10))
            .until(d -> d.getCurrentUrl().contains("/dashboard"));
        String body = driver.findElement(By.tagName("body")).getText();
        assertTrue(body.contains(firstAccount));
        assertTrue(body.contains(secondAccount));
    }

    @Then("an authentication alert {string} is shown")
    public void verifyLoginAlert(String expected) {
        new WebDriverWait(driver, Duration.ofSeconds(5))
            .until(d -> d.findElement(By.id("login-error")).isDisplayed());
        assertTrue(loginPage.getErrorText().contains(expected));
    }

    @When("the operator submits a wire of {double} from {string} to {string}")
    public void submitWire(double amount, String sourceAccount, String beneficiary) throws InterruptedException {
        driver.findElement(By.cssSelector("[data-testid='new-wire-link']")).click();
        new Select(driver.findElement(By.id("source-account"))).selectByValue(sourceAccount);
        driver.findElement(By.id("beneficiary")).sendKeys(beneficiary);
        driver.findElement(By.id("amount")).sendKeys(String.valueOf(amount));
        driver.findElement(By.cssSelector("[data-testid='submit-wire']")).click();
        // Legacy pattern: fixed wait for async backend settlement simulation
        Thread.sleep(500);
    }

    @Then("the wire status message contains {string}")
    public void verifyWireStatus(String expectedStatus) {
        String text = driver.findElement(By.id("wire-status")).getText();
        assertTrue(text.contains(expectedStatus));
    }

    @Then("the dashboard table shows beneficiary {string}")
    public void verifyDashboardBeneficiary(String beneficiary) {
        driver.findElement(By.cssSelector("[data-testid='back-to-dashboard']")).click();
        String tableText = driver.findElement(By.id("payments-table-body")).getText();
        assertTrue(tableText.contains(beneficiary));
    }

    @Then("a wire rejection alert containing {string} is shown")
    public void verifyWireRejection(String expectedError) {
        String text = driver.findElement(By.id("wire-error")).getText();
        assertTrue(text.contains(expectedError));
    }

    @After
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}
