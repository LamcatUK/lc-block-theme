#!/bin/bash
# Usage: ./create-block-json.sh block-name

set -e

if [ -z "$1" ]; then
    echo "Usage: $0 block-name"
    exit 1
fi

npm run sync-blocks -- "$1"
