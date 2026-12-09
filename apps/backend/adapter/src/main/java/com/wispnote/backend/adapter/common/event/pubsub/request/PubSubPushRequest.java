package com.wispnote.backend.adapter.common.event.pubsub.request;

public record PubSubPushRequest(PubSubPushMessage message,
                                String subscription,
                                Integer deliveryAttempt) {
}
