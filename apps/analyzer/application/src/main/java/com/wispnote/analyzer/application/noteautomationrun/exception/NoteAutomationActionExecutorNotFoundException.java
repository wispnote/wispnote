package com.wispnote.analyzer.application.noteautomationrun.exception;

import com.wispnote.analyzer.application.automation.enums.AutomationActionType;
import com.wispnote.analyzer.application.common.exception.BusinessException;

public class NoteAutomationActionExecutorNotFoundException extends BusinessException {
    public NoteAutomationActionExecutorNotFoundException(AutomationActionType actionType) {
        super("errors.noteAutomationRun.actionExecutorNotFound", actionType.name());
    }
}
