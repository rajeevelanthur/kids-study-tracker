/**
 * Production / Demo Build Script for Kids Study Tracker
 * Copies static runtime assets to ./dist and minifies + obfuscates JS files
 * while preserving global function/class names used by inline HTML handlers.
 */

const fs = require('fs');
const path = require('path');
const { minify } = require('terser');
const JavaScriptObfuscator = require('javascript-obfuscator');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

const COPY_FILES = ['index.html', 'manifest.json'];
const COPY_DIRS = ['css', 'data', 'icons'];

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

async function processJsFile(srcPath, destPath, { obfuscate = true } = {}) {
  const source = fs.readFileSync(srcPath, 'utf8');
  const minified = await minify(source, {
    compress: {
      drop_debugger: true
    },
    mangle: {
      toplevel: false
    },
    format: {
      comments: false
    }
  });

  if (minified.error) {
    throw minified.error;
  }

  let output = minified.code;
  if (obfuscate) {
    output = JavaScriptObfuscator.obfuscate(output, {
      compact: true,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      debugProtection: false,
      disableConsoleOutput: false,
      identifierNamesGenerator: 'hexadecimal',
      renameGlobals: false,
      rotateStringArray: true,
      selfDefending: false,
      shuffleStringArray: true,
      splitStrings: false,
      stringArray: true,
      stringArrayEncoding: ['base64'],
      stringArrayThreshold: 0.75,
      transformObjectKeys: false,
      unicodeEscapeSequence: false
    }).getObfuscatedCode();
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, output, 'utf8');
  return { rawBytes: Buffer.byteLength(source, 'utf8'), outBytes: Buffer.byteLength(output, 'utf8') };
}

async function build() {
  const start = Date.now();
  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST, { recursive: true });

  for (const file of COPY_FILES) {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(DIST, file));
    }
  }

  for (const dir of COPY_DIRS) {
    copyRecursive(path.join(ROOT, dir), path.join(DIST, dir));
  }

  // Minify service worker (no obfuscation needed for SW)
  const swSrc = path.join(ROOT, 'sw.js');
  if (fs.existsSync(swSrc)) {
    await processJsFile(swSrc, path.join(DIST, 'sw.js'), { obfuscate: false });
  }

  // Minify + obfuscate all js/*.js files
  const jsDir = path.join(ROOT, 'js');
  const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort();
  let totalRaw = 0;
  let totalOut = 0;

  for (const file of jsFiles) {
    const stats = await processJsFile(
      path.join(jsDir, file),
      path.join(DIST, 'js', file),
      { obfuscate: true }
    );
    totalRaw += stats.rawBytes;
    totalOut += stats.outBytes;
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`✅ Built ./dist in ${elapsed}s (${jsFiles.length} JS files: ${(totalRaw / 1024).toFixed(1)} KB raw -> ${(totalOut / 1024).toFixed(1)} KB protected)`);
}

build().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});
