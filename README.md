# LC Block Theme

Starter WordPress block theme for native Gutenberg block development with PHP-rendered blocks, Sass, and token-driven `theme.json` generation.

## Theme structure

- `functions.php` - generic bootstrapping and shared plumbing
- `inc/theme.php` - theme-specific setup, menus, block styles, shortcode-based menu output
- `src/blocks/` - source blocks
- `build/blocks/` - compiled block output for WordPress registration
- `src/sass/` - theme Sass source
- `assets/css/` - compiled theme CSS
- `theme.base.json` - hand-maintained base config
- `theme.json` - generated output used by WordPress

## NPM scripts

- `npm run start`
  - generates `theme.json`
  - watches theme Sass into `assets/css/`
  - watches block assets with `wp-scripts`

- `npm run build`
  - generates `theme.json`
  - compiles theme Sass
  - builds block assets

- `npm run generate-theme-json`
  - regenerates `theme.json` from `src/sass/theme/_tokens.scss` and `theme.base.json`

- `npm run sync-blocks`
  - regenerates block metadata for any block that contains `LC_BLOCK_META` in `render.php`

## Tokens -> theme.json

Theme design tokens live in:

- `src/sass/theme/_tokens.scss`

`generate-theme-json.js` reads CSS custom properties from the `:root` block and maps them into `theme.json`.

Current mappings:

- `--color-*` -> `settings.color.palette`
- `--font-family-*` -> `settings.typography.fontFamilies`
- `--font-size-*` -> `settings.typography.fontSizes`

If you need non-token settings, keep them in `theme.base.json`.

## Creating a new block

### Step 1: scaffold the block

```bash
./create-block.sh my-block
```

This creates:

- `src/blocks/my-block/block.json`
- `src/blocks/my-block/index.js`
- `src/blocks/my-block/edit.js`
- `src/blocks/my-block/style.scss`
- `src/blocks/my-block/editor.scss`
- `src/blocks/my-block/render.php`

### Step 2: build the PHP template

Edit `src/blocks/my-block/render.php` and build the markup you want.

### Step 3: add block metadata to `render.php`

Add an `LC_BLOCK_META` JSON block near the top of the file:

```php
/*
LC_BLOCK_META
{
  "title": "My Block",
  "category": "text",
  "icon": "block-default",
  "description": "A custom block.",
  "supports": {
    "html": false,
    "align": ["wide", "full"]
  },
  "attributes": {
    "heading": {
      "type": "string",
      "default": "Hello"
    }
  }
}
LC_BLOCK_META
*/
```

### Step 4: regenerate the block metadata

```bash
./create-block-json.sh my-block
```

This runs `sync-blocks.js` for that block and regenerates:

- `src/blocks/my-block/block.json`

If `style.scss` or `editor.scss` are missing, it also creates starter files using classes found in `render.php`.

## Block metadata sync behavior

`sync-blocks.js`:

- reads the theme text domain from `style.css`
- derives the block namespace from that text domain
- reads the block version from `package.json`
- parses `LC_BLOCK_META` from `render.php`
- writes `block.json`
- creates missing Sass placeholders based on classes found in the template markup

Blocks without `LC_BLOCK_META` are skipped when running `npm run sync-blocks` with no arguments.

## Menu setup

This theme uses classic `Appearance -> Menus` for the primary menu.

- menu locations are registered in `inc/theme.php`
- the header renders the primary menu via shortcode: `[lc_primary_menu]`
- submenu behavior is click-to-open, not hover-to-open

## Current workflow summary

### Theme work

```bash
npm run start
```

### New block work

```bash
./create-block.sh my-block
./create-block-json.sh my-block
npm run build
```
