package com.wispnote.analyzer.application.noteautomationrun.service;

import com.wispnote.analyzer.application.automation.port.AutomationPort;
import com.wispnote.analyzer.application.noteautomationrun.model.RunnableAutomation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class RunnableAutomationResolverService {
    private final AutomationPort automationPort;

    public List<RunnableAutomation> resolve(UUID memberId) {
        var automations = automationPort.findAllEnabledByMemberId(memberId);

        var runnableAutomations = automations.stream()
                .map(RunnableAutomation::of)
                .flatMap(Optional::stream)
                .toList();

        log.info("Runnable automations resolved {} {} {}",
                kv("memberId", memberId),
                kv("enabledCount", automations.size()),
                kv("runnableCount", runnableAutomations.size()));
        return runnableAutomations;
    }
}
