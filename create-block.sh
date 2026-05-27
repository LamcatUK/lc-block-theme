#!/bin/bash
# Usage: ./create-block.sh [block-name]

set -e

if [ -n "$1" ]; then
    BLOCK_TITLE="$*"
else
    printf "Block name: "
    read -r BLOCK_TITLE
fi

if [ -z "$BLOCK_TITLE" ]; then
    echo "Block name is required"
    exit 1
fi

BLOCK_NAME=$(printf '%s' "$BLOCK_TITLE" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')

if [ -z "$BLOCK_NAME" ]; then
    echo "Could not derive block slug from name"
    exit 1
fi

BLOCK_DIR="src/blocks/$BLOCK_NAME"

TEXTDOMAIN=$(grep -i '^Text Domain:' style.css | awk -F': ' '{print $2}' | tr -d '\r')
if [ -z "$TEXTDOMAIN" ]; then
    echo "Could not find Text Domain in style.css!"
    exit 1
fi

NAMESPACE=$(echo "$TEXTDOMAIN" | awk -F'-' '{print $1}')
if [ -z "$NAMESPACE" ]; then
    echo "Could not extract namespace from textdomain!"
    exit 1
fi

if [ -d "$BLOCK_DIR" ]; then
    echo "Block directory $BLOCK_DIR already exists!"
    exit 1
fi

mkdir -p "$BLOCK_DIR"

TITLE_CASE="$BLOCK_TITLE"
BLOCK_BASE_NAME="$BLOCK_NAME"
if [[ "$BLOCK_BASE_NAME" == "$NAMESPACE-"* ]]; then
    BLOCK_BASE_NAME="${BLOCK_BASE_NAME#${NAMESPACE}-}"
fi

BLOCK_CLASS="wp-block-$NAMESPACE-$BLOCK_BASE_NAME"

cat > "$BLOCK_DIR/block.json" <<EOF
{
  "\$schema": "https://schemas.wp.org/trunk/block.json",
  "apiVersion": 3,
  "name": "$NAMESPACE/$BLOCK_BASE_NAME",
  "version": "0.1.0",
  "title": "$TITLE_CASE",
  "category": "text",
  "icon": "block-default",
  "description": "A custom block.",
  "textdomain": "$TEXTDOMAIN",
  "supports": {
    "html": false,
    "align": ["wide", "full"]
  },
  "attributes": {},
  "editorScript": "file:./index.js",
  "style": "file:./style-index.css",
  "editorStyle": "file:./index.css",
  "render": "file:./render.php"
}
EOF

cat > "$BLOCK_DIR/index.js" <<EOF
import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import './style.scss';
import './editor.scss';

registerBlockType(metadata.name, {
  ...metadata,
  edit: Edit,
  save: () => null,
});
EOF

cat > "$BLOCK_DIR/edit.js" <<EOF
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';

export default function Edit() {
  const blockProps = useBlockProps({
    className: '$BLOCK_CLASS',
  });

  return (
    <div {...blockProps}>
      <p>{__('Edit $TITLE_CASE block.', '$TEXTDOMAIN')}</p>
    </div>
  );
}
EOF

cat > "$BLOCK_DIR/style.scss" <<EOF
.$BLOCK_CLASS {
  display: block;
}
EOF

cat > "$BLOCK_DIR/editor.scss" <<EOF
.$BLOCK_CLASS {
  outline: 1px dashed rgba(0, 0, 0, 0.1);
}
EOF

cat > "$BLOCK_DIR/render.php" <<EOF
<?php
/**
 * Render template for $NAMESPACE/$BLOCK_NAME block.
 *
 * @package $TEXTDOMAIN
 */

defined( 'ABSPATH' ) || exit;

\$styles = array();

\$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => '$BLOCK_NAME',
		'style' => implode( ';', $styles ),
	)
);

\$wrapper_attributes = get_block_wrapper_attributes();
?>
<section <?php echo wp_kses_data( \$wrapper_attributes ); ?>>
	<div class="$BLOCK_NAME\__content container">
	<p><?php echo esc_html__( '$TITLE_CASE block output.', '$TEXTDOMAIN' ); ?></p>
</section>
EOF

echo "Block $NAMESPACE/$BLOCK_NAME created in $BLOCK_DIR"
