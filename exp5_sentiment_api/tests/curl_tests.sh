#!/usr/bin/env bash
# cURL tests for the sentiment API (start it first: python app.py)
BASE="${BASE:-http://127.0.0.1:5000}"

req() {  # usage: req METHOD PATH [JSON_BODY]
  local method="$1" path="$2" body="$3"
  if [ -z "$body" ]; then
    echo "\$ curl -s -i -X $method $BASE$path"
    curl -s -i -X "$method" "$BASE$path"
  else
    echo "\$ curl -s -i -X $method $BASE$path -H 'Content-Type: application/json' -d '$body'"
    curl -s -i -X "$method" "$BASE$path" -H "Content-Type: application/json" -d "$body"
  fi
  echo; echo
}

req GET /
req GET /health
for t in "I really enjoyed this product." "I love this application." \
         "The service was excellent." "This product is wonderful." \
         "The application is very useful." "I am very disappointed." \
         "The application is terrible." "I hate this product." \
         "The service was very poor." "I am extremely unhappy with this service." \
         "The meeting is scheduled for 3 pm."; do
  req POST /predict "{\"text\": \"$t\"}"
done
req POST /predict '{}'
req POST /predict '{"text": "   "}'
req POST /predict '{"text": 42}'
req POST /predict 'not json'
req GET /predict
