#!/bin/bash
# Usage: ./rm-block.sh

set -euo pipefail

BLOCKS_DIR="src/blocks"
BUILD_DIR="build/blocks"

if [ ! -d "$BLOCKS_DIR" ]; then
    echo "No blocks directory found at $BLOCKS_DIR"
    exit 1
fi

mapfile -t BLOCKS < <(find "$BLOCKS_DIR" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort)

if [ "${#BLOCKS[@]}" -eq 0 ]; then
    echo "No blocks found."
    exit 0
fi

echo "Defined blocks:"
for i in "${!BLOCKS[@]}"; do
    printf "%d. %s\n" "$((i + 1))" "${BLOCKS[$i]}"
done

printf "Select block to delete: "
read -r SELECTION

if ! [[ "$SELECTION" =~ ^[0-9]+$ ]]; then
    echo "Invalid selection"
    exit 1
fi

INDEX=$((SELECTION - 1))

if [ "$INDEX" -lt 0 ] || [ "$INDEX" -ge "${#BLOCKS[@]}" ]; then
    echo "Selection out of range"
    exit 1
fi

BLOCK_NAME="${BLOCKS[$INDEX]}"

printf "Delete '%s'? [y/N]: " "$BLOCK_NAME"
read -r CONFIRM

case "$CONFIRM" in
    y|Y|yes|YES)
        rm -rf "$BLOCKS_DIR/$BLOCK_NAME"
        rm -rf "$BUILD_DIR/$BLOCK_NAME"
        echo "Deleted block: $BLOCK_NAME"
        ;;
    *)
        echo "Cancelled"
        ;;
esac
