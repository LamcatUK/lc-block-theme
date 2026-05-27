const fs = require('fs');
const path = require('path');

const themeRoot = __dirname;
const styleCssFile = path.join(themeRoot, 'style.css');
const packageJsonFile = path.join(themeRoot, 'package.json');
const blocksRoot = path.join(themeRoot, 'src', 'blocks');

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + '\n');
}

function getTextDomain() {
  const styleCss = readFile(styleCssFile);
  const match = styleCss.match(/^Text Domain:\s*(.+)$/im);

  if (!match) {
    throw new Error('Could not find Text Domain in style.css');
  }

  return match[1].trim();
}

function getNamespace(textDomain) {
  const namespace = textDomain.split('-')[0];

  if (!namespace) {
    throw new Error(`Could not derive namespace from text domain: ${textDomain}`);
  }

  return namespace;
}

function getVersion() {
  return JSON.parse(readFile(packageJsonFile)).version || '0.1.0';
}

function titleCase(value) {
  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getBlockName(slug, namespace) {
  const prefix = `${namespace}-`;

  if (slug.startsWith(prefix)) {
    return slug.slice(prefix.length);
  }

  return slug;
}

function getBlockDirectories() {
  if (!fs.existsSync(blocksRoot)) {
    return [];
  }

  return fs
    .readdirSync(blocksRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(blocksRoot, entry.name));
}

function getRequestedBlocks(argument) {
  if (!argument) {
    return getBlockDirectories();
  }

  return [path.join(blocksRoot, argument)];
}

function parseMetadata(renderPhp) {
  const match = renderPhp.match(/LC_BLOCK_META\s*(\{[\s\S]*?\})\s*LC_BLOCK_META/);

  if (!match) {
    throw new Error('Missing LC_BLOCK_META JSON block in render.php');
  }

  return JSON.parse(match[1]);
}

function createBlockJson({ slug, textDomain, namespace, version, metadata }) {
  const blockName = getBlockName(slug, namespace);

  return {
    $schema: 'https://schemas.wp.org/trunk/block.json',
    apiVersion: metadata.apiVersion || 3,
    name: `${namespace}/${blockName}`,
    version,
    title: metadata.title || titleCase(slug),
    category: metadata.category || 'text',
    icon: metadata.icon || 'block-default',
    description: metadata.description || 'A custom block.',
    textdomain: textDomain,
    supports: metadata.supports || {
      html: false,
      align: ['wide', 'full'],
    },
    attributes: metadata.attributes || {},
    editorScript: 'file:./index.js',
    style: 'file:./style-index.css',
    editorStyle: 'file:./index.css',
    render: 'file:./render.php',
  };
}

function ensureFile(filePath, content) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
  }
}

function extractClasses(renderPhp) {
  const classNames = new Set();
  const htmlClassRegex = /class\s*=\s*(["'])(.*?)\1/g;
  const phpClassRegex = /['"]class['"]\s*=>\s*['"]([^'"]+)['"]/g;
  const ignoredClasses = new Set([
    'container',
    'alignwide',
    'alignfull',
    'wp-block-group__inner-container',
    'wp-block-cover__inner-container',
  ]);

  function addClasses(rawValue) {
    rawValue
      .split(/\s+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        if (
          item.includes('<?') ||
          item.includes('$') ||
          item.includes('(') ||
          item.includes(')') ||
          item.includes('.') ||
          item.includes(':') ||
          item === 'className' ||
          ignoredClasses.has(item) ||
          item.startsWith('wp-block-') ||
          item.startsWith('has-') ||
          item.startsWith('is-')
        ) {
          return;
        }

        classNames.add(item);
      });
  }

  for (const match of renderPhp.matchAll(htmlClassRegex)) {
    addClasses(match[2]);
  }

  for (const match of renderPhp.matchAll(phpClassRegex)) {
    addClasses(match[1]);
  }

  return [...classNames];
}

function buildStyleScss(rootSelector, classes) {
  const blocks = [`${rootSelector} {\n  display: block;\n}`];

  classes.forEach((className) => {
    blocks.push(`.${className} {\n}`);
  });

  return `${blocks.join('\n\n')}\n`;
}

function buildEditorScss(rootSelector, classes) {
  const blocks = [
    `${rootSelector} {\n  outline: 1px dashed rgba(0, 0, 0, 0.1);\n}`,
  ];

  classes.forEach((className) => {
    blocks.push(`${rootSelector} .${className} {\n}`);
  });

  return `${blocks.join('\n\n')}\n`;
}

function syncBlock(blockDirectory, context) {
  const slug = path.basename(blockDirectory);
  const blockName = getBlockName(slug, context.namespace);
  const renderPhpFile = path.join(blockDirectory, 'render.php');

  if (!fs.existsSync(renderPhpFile)) {
    throw new Error(`Missing render.php for block: ${slug}`);
  }

  const metadata = parseMetadata(readFile(renderPhpFile));
  const blockJson = createBlockJson({
    slug,
    textDomain: context.textDomain,
    namespace: context.namespace,
    version: context.version,
    metadata,
  });

  writeJson(path.join(blockDirectory, 'block.json'), blockJson);

  const selector = `.wp-block-${context.namespace}-${blockName}`;
  const renderPhp = readFile(renderPhpFile);
  const classes = extractClasses(renderPhp);

  ensureFile(path.join(blockDirectory, 'style.scss'), buildStyleScss(selector, classes));
  ensureFile(path.join(blockDirectory, 'editor.scss'), buildEditorScss(selector, classes));

  console.log(`Synced ${slug}`);
}

function main() {
  const requestedBlock = process.argv[2];
  const textDomain = getTextDomain();
  const namespace = getNamespace(textDomain);
  const version = getVersion();

  getRequestedBlocks(requestedBlock).forEach((blockDirectory) => {
    if (!fs.existsSync(blockDirectory)) {
      throw new Error(`Block directory not found: ${path.basename(blockDirectory)}`);
    }

    const renderPhpFile = path.join(blockDirectory, 'render.php');

    if (!fs.existsSync(renderPhpFile)) {
      throw new Error(`Missing render.php for block: ${path.basename(blockDirectory)}`);
    }

    const renderPhp = readFile(renderPhpFile);

    if (!renderPhp.includes('LC_BLOCK_META')) {
      if (requestedBlock) {
        throw new Error(`Missing LC_BLOCK_META JSON block in ${path.basename(blockDirectory)}/render.php`);
      }

      console.warn(`Skipping ${path.basename(blockDirectory)}: no LC_BLOCK_META block found.`);
      return;
    }

    syncBlock(blockDirectory, { textDomain, namespace, version });
  });

  console.log('Block metadata synced successfully.');
}

main();
