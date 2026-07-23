/**
 * Build script - bundles the calculator app with the arithmetic package
 * into a distributable dist/ folder.
 */
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src');
const distDir = path.join(__dirname, '..', 'dist');
const nodeModulesDir = path.join(__dirname, '..', 'node_modules');

// Create dist directory
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Resolve the arithmetic package
let arithmeticCode = '';
const pkgPath = path.join(nodeModulesDir, 'ado-github-integration-lab');

if (fs.existsSync(pkgPath)) {
  const pkgJson = JSON.parse(
    fs.readFileSync(path.join(pkgPath, 'package.json'), 'utf-8')
  );
  const entryPoint = pkgJson.main || 'index.js';
  const entryFile = path.join(pkgPath, entryPoint);

  if (fs.existsSync(entryFile)) {
    arithmeticCode = fs.readFileSync(entryFile, 'utf-8');
    console.log(`[build] Loaded arithmetic package from: ${entryFile}`);
  } else {
    console.warn(`[build] WARNING: Entry file not found: ${entryFile}`);
    arithmeticCode = getStubCode();
  }
} else {
  console.warn('[build] WARNING: ado-github-integration-lab not installed, using stub');
  arithmeticCode = getStubCode();
}

function getStubCode() {
  return `
// Stub arithmetic module (package not available at build time)
window.arithmetic = {
  add: function(a, b) { return a + b; },
  subtract: function(a, b) { return a - b; },
  multiply: function(a, b) { return a * b; },
  divide: function(a, b) { return b === 0 ? 'Error' : a / b; }
};
`;
}

// Read calculator source
const calculatorCode = fs.readFileSync(path.join(srcDir, 'calculator.js'), 'utf-8');

// Bundle: arithmetic library + calculator logic
const bundledJs = `// Bundled by web-calculator-app build
// Arithmetic: ado-github-integration-lab
(function() {
${arithmeticCode}
})();

// Calculator application
${calculatorCode}
`;

// Copy HTML with updated references
const htmlContent = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf-8');
const outputHtml = htmlContent.replace('calculator.js', 'bundle.js');

// Copy CSS
const cssContent = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf-8');

// Write output files
fs.writeFileSync(path.join(distDir, 'index.html'), outputHtml);
fs.writeFileSync(path.join(distDir, 'styles.css'), cssContent);
fs.writeFileSync(path.join(distDir, 'bundle.js'), bundledJs);

console.log('[build] Build complete!');
console.log('[build] Output files:');
console.log('  dist/index.html');
console.log('  dist/styles.css');
console.log('  dist/bundle.js');
