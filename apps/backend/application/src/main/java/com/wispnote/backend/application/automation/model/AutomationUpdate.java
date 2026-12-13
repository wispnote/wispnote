package com.wispnote.backend.application.automation.model;

public record AutomationUpdate(String ruleText, String condition, Boolean enabled) {
}
