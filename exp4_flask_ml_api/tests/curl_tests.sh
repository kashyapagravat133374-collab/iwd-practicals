#!/usr/bin/env bash
# Manual API tests with cURL (the command-line equivalent of the Postman steps).
# Start the server first:  python app.py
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
req GET /model-info
req POST /predict '{"features": [5.1, 3.5, 1.4, 0.2]}'
req POST /predict '{"features": [6.0, 2.9, 4.5, 1.5]}'
req POST /predict '{"features": [6.7, 3.0, 5.2, 2.3]}'
req POST /predict '{"features": [5.9, 3.0, 5.1, 1.8]}'
req POST /predict '{"features": [5.7, 2.8, 4.1, 1.3]}'
req POST /predict '{"features": [5.1, 3.5]}'
req POST /predict '{"features": [5.1, 3.5, 1.4, "abc"]}'
req POST /predict '{"features": [5.1, 3.5, 1.4, -1]}'
req GET /predict
