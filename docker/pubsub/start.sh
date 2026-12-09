#!/usr/bin/env bash
set -e

PROJECT=wispnote-local
BASE=http://localhost:8085/v1/projects/$PROJECT
ANALYZER_PUSH_BASE_URL=${ANALYZER_PUSH_BASE_URL:-http://analyzer:8096}
BACKEND_PUSH_BASE_URL=${BACKEND_PUSH_BASE_URL:-http://backend:8090}

gcloud beta emulators pubsub start --project=$PROJECT --host-port=0.0.0.0:8085 &
EMULATOR_PID=$!
trap 'kill $EMULATOR_PID' TERM INT

until curl -fs http://localhost:8085 >/dev/null; do sleep 1; done

put() {
  curl -fs -X PUT "$BASE/$1" -H 'Content-Type: application/json' -d "$2" >/dev/null
}

# retainAckedMessages is on here so a subscription can be rewound with seek while developing.
# Production subscriptions keep it off because retained messages are billed.
# Turn it on there for one subscription only when a seek is needed.
create_subscription() {
  topic=$1
  consumer=$2
  push_endpoint=$3
  subscription=$topic-$consumer
  dead=$subscription-dead

  put "topics/$dead" '{}'
  put "subscriptions/$dead-pull" "{\"topic\":\"projects/$PROJECT/topics/$dead\"}"
  put "subscriptions/$subscription" "{
    \"topic\":\"projects/$PROJECT/topics/$topic\",
    \"pushConfig\":{\"pushEndpoint\":\"$push_endpoint\"},
    \"ackDeadlineSeconds\":600,
    \"retainAckedMessages\":true,
    \"retryPolicy\":{\"minimumBackoff\":\"10s\",\"maximumBackoff\":\"600s\"},
    \"deadLetterPolicy\":{\"deadLetterTopic\":\"projects/$PROJECT/topics/$dead\",\"maxDeliveryAttempts\":10}
  }"
}

put "topics/wispnote-notes" '{}'
put "topics/wispnote-automations" '{}'

create_subscription wispnote-notes analyzer "$ANALYZER_PUSH_BASE_URL/pubsub/notes"
create_subscription wispnote-automations analyzer "$ANALYZER_PUSH_BASE_URL/pubsub/automations"
create_subscription wispnote-notes embedding "$BACKEND_PUSH_BASE_URL/pubsub/note-embeddings"

touch /tmp/ready
wait $EMULATOR_PID
