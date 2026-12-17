package com.tufel.legacy.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class LegacyLoginPage {
    private final WebDriver driver;
    private final By usernameInput = By.xpath("//input[@id='operator-id']");
    private final By passwordInput = By.xpath("//input[@id='passcode']");
    private final By submitButton = By.xpath("//button[@type='submit']");
    private final By errorAlert = By.id("login-error");

    public LegacyLoginPage(WebDriver driver) {
        this.driver = driver;
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/login");
    }

    public void signIn(String operatorId, String passcode) {
        driver.findElement(usernameInput).sendKeys(operatorId);
        driver.findElement(passwordInput).sendKeys(passcode);
        driver.findElement(submitButton).click();
    }

    public boolean isErrorDisplayed() {
        return driver.findElement(errorAlert).isDisplayed();
    }

    public String getErrorText() {
        return driver.findElement(errorAlert).getText();
    }
}
