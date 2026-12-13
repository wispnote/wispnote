package com.wispnote.backend.application.automation.model;

import java.util.UUID;

public record AutomationFilter(Boolean enabled, UUID requiredGroupId) {
}
