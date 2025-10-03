const chokidar = require('chokidar');
const path = require('path');
const fs = require('fs');
const sass = require('sass');
const Handlebars = require('handlebars');

const ROOT_DIR = path.join(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_PATH = path.join(ROOT_DIR, 'data', 'landing-page.json');
const BLOCKS_DIR = path.join(ROOT_DIR, 'modules', 'blocks');

const buildCSS = async () => {
  try {
    const result = sass.compile(path.join(ROOT_DIR, 'styles', 'main.scss'));
    if (!fs.existsSync(DIST_DIR)) {
      fs.mkdirSync(DIST_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(DIST_DIR, 'styles.css'), result.css);
    console.log('✅ CSS built successfully');
  } catch (error) {
    console.error('❌ CSS build failed:', error.message);
    throw error;
  }
};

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

const buildHTML = async () => {
  try {
    // Register block partials so templates using {{> blocks/<name>}} resolve during dev
    try {
      const files = fs.readdirSync(BLOCKS_DIR);
      files.forEach(file => {
        if (file.endsWith('.hbs')) {
          const name = path.basename(file, '.hbs');
          const template = fs.readFileSync(path.join(BLOCKS_DIR, file), 'utf8');
          Handlebars.registerPartial(`blocks/${name}`, template);
        }
      });
    } catch (e) {
      // Ignore if blocks directory is missing or unreadable; buildHTML will warn via missing module templates if needed
    }

    const jsonContent = fs.readFileSync(DATA_PATH, 'utf8');
    let data;
    try {
      data = JSON.parse(jsonContent);
    } catch (err) {
      console.error('\n❌ JSON Parse Error in landing-page.json:');
      console.error(err.message);
      throw err;
    }

    let body = '';
    (data.modules || []).forEach(mod => { 
      body += '\\n' + renderModule(mod); 
    });

    const basePath = path.join(ROOT_DIR, 'modules', 'layout', 'base.hbs');
    const baseTpl = Handlebars.compile(fs.readFileSync(basePath, 'utf8'));
    const html = baseTpl({ body });

    if (!fs.existsSync(DIST_DIR)) {
      fs.mkdirSync(DIST_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(DIST_DIR, 'preview.html'), html);
    
    fs.copyFileSync(path.join(__dirname, 'nav.js'), path.join(DIST_DIR, 'nav.js'));
    console.log('✅ HTML preview updated successfully');
  } catch (error) {
    console.error('❌ HTML build failed:', error.message);
    throw error;
  }
};

let timeout;
const debounce = (func, wait) => {
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
};

// Handle file changes
const handleChange = debounce(async (filePath) => {
  const relativePath = path.relative(process.cwd(), filePath);
  console.log(`\n🔄 File changed: ${relativePath}`);
  
  try {
    console.log('⚙️  Rebuilding...');
    
    // Determine what type of file changed
    if (filePath.endsWith('.scss')) {
      await buildCSS();
      console.log('CSS rebuild complete');
    } else {
      // For all other files (json, hbs, js) rebuild HTML
      await buildHTML();
      console.log('HTML rebuild complete');
    }
    
    console.log('✅ Build complete!\n');
  } catch (error) {
    console.error('❌ Build failed:', error.message);
  }
}, 100); // Reduced to 100ms for faster feedback

// Initial build
(async () => {
  try {
    console.log('📦 Performing initial build...');
    await buildCSS();
    await buildHTML();
    console.log('✅ Initial build complete!\n');
  } catch (error) {
    console.error('❌ Initial build failed:', error.message);
    process.exit(1);
  }
})();

// Watch for changes in modules, data, and scripts directories
const watcher = chokidar.watch([
  'modules/**/*.hbs',
  'data/**/*.json',
  'scripts/**/*.js',
  'styles/**/*.scss'
], {
  ignored: /(^|[\/\\])\../, // ignore dotfiles
  persistent: true,
  ignoreInitial: true,
  awaitWriteFinish: {
    stabilityThreshold: 100,
    pollInterval: 100
  }
});

// Add event listeners
watcher
  .on('ready', () => console.log('👀 Watching for file changes...\n'))
  .on('change', handleChange)
  .on('add', handleChange)
  .on('unlink', handleChange);

// Handle process termination
process.on('SIGINT', () => {
  watcher.close().then(() => process.exit(0));
});