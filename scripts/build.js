const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');

const ROOT_DIR = path.join(__dirname, '..');
const DATA_PATH = path.join(ROOT_DIR, 'data', 'landing-page.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BLOCKS_DIR = path.join(ROOT_DIR, 'modules', 'blocks');

// Register all block partials
function registerBlockPartials() {
  const files = fs.readdirSync(BLOCKS_DIR);
  files.forEach(file => {
    if (file.endsWith('.hbs')) {
      const name = path.basename(file, '.hbs');
      const template = fs.readFileSync(path.join(BLOCKS_DIR, file), 'utf8');
      Handlebars.registerPartial(`blocks/${name}`, template);
    }
  });
}

function renderModule(mod) {
  const modPath = path.join(ROOT_DIR, 'modules', mod.type, `${mod.type}.hbs`);
  if (!fs.existsSync(modPath)) {
    console.warn(`[WARN] Missing template for type="${mod.type}"`);
    return '';
  }
  const tpl = fs.readFileSync(modPath, 'utf8');
  const compile = Handlebars.compile(tpl);
  return compile(mod);
}

function build() {
  try {
    // Register block partials
    registerBlockPartials();
    // Read and parse JSON with better error handling
    const jsonContent = fs.readFileSync(DATA_PATH, 'utf8');
    let data;
    try {
      data = JSON.parse(jsonContent);
    } catch (err) {
      console.error('\n❌ JSON Parse Error in landing-page.json:');
      console.error(err.message);
      process.exit(1);
    }

    // Build the HTML
    let body = '';
    (data.modules || []).forEach(mod => { body += '\n' + renderModule(mod); });

    const basePath = path.join(__dirname, '..', 'modules', 'layout', 'base.hbs');
    const baseTpl = Handlebars.compile(fs.readFileSync(basePath, 'utf8'));
    const html = baseTpl({ body });

    // Write the output
    if (!fs.existsSync(DIST_DIR)) fs.mkdirSync(DIST_DIR, { recursive: true });
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html);
    fs.copyFileSync(path.join(__dirname, 'nav.js'), path.join(DIST_DIR, 'nav.js'));
    console.log('✅ Built dist/index.html and copied nav.js');
  } catch (err) {
    console.error('\n❌ Build Error:');
    console.error(err.message);
    process.exit(1);
  }
}

build();
