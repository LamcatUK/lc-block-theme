const fs = require('fs');
const path = require('path');

const tokensFile = path.join(__dirname, 'src/sass/theme/_tokens.scss');
const themeBaseFile = path.join(__dirname, 'theme.base.json');
const themeJsonFile = path.join(__dirname, 'theme.json');

function parseCssVariables(content) {
  const rootBlockMatch = content.match(/:root\s*{([\s\S]*?)}/);

  if (!rootBlockMatch) {
    return {};
  }

  const rootContent = rootBlockMatch[1];
  const varRegex = /--([\w-]+):\s*([^;]+);/g;
  const tokens = {};
  let match;

  while ((match = varRegex.exec(rootContent)) !== null) {
    tokens[match[1]] = match[2].trim();
  }

  return tokens;
}

function formatName(slug) {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function buildPalette(tokens) {
  return Object.entries(tokens)
    .filter(([key]) => key.startsWith('color-'))
    .map(([key, value]) => ({
      color: value,
      name: formatName(key.replace('color-', '')),
      slug: key.replace('color-', ''),
    }));
}

function buildFontFamilies(tokens) {
  return Object.entries(tokens)
    .filter(([key]) => key.startsWith('font-family-'))
    .map(([key, value]) => ({
      fontFamily: value,
      name: formatName(key.replace('font-family-', '')),
      slug: key.replace('font-family-', ''),
    }));
}

function buildFontSizes(tokens) {
  return Object.entries(tokens)
    .filter(([key]) => key.startsWith('font-size-'))
    .map(([key, value]) => ({
      name: formatName(key.replace('font-size-', '')),
      size: value,
      slug: key.replace('font-size-', ''),
    }));
}

function main() {
  if (!fs.existsSync(tokensFile)) {
    throw new Error(`Tokens file not found: ${tokensFile}`);
  }

  if (!fs.existsSync(themeBaseFile)) {
    throw new Error(`Theme base file not found: ${themeBaseFile}`);
  }

  const tokens = parseCssVariables(fs.readFileSync(tokensFile, 'utf8'));
  const themeBase = JSON.parse(fs.readFileSync(themeBaseFile, 'utf8'));

  themeBase.settings = themeBase.settings || {};
  themeBase.settings.color = themeBase.settings.color || {};
  themeBase.settings.typography = themeBase.settings.typography || {};

  themeBase.settings.color.palette = buildPalette(tokens);
  themeBase.settings.typography.fontFamilies = buildFontFamilies(tokens);
  themeBase.settings.typography.fontSizes = buildFontSizes(tokens);

  fs.writeFileSync(themeJsonFile, JSON.stringify(themeBase, null, 2) + '\n');
  console.log('theme.json generated successfully.');
}

main();
