#!/usr/bin/env node
/**
 * SuperMessage Single-File Bundler
 * Inlines all local CSS and JS referenced in src/index.html into product/SuperMessage.html
 * Zero external dependencies. Safe for file:// and Android Kiosk Mode.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const PRODUCT_DIR = path.join(ROOT, 'product');
const ENTRY_HTML = path.join(SRC_DIR, 'index.html');
const OUTPUT_HTML = path.join(PRODUCT_DIR, 'SuperMessage.html');

function build() {
  if (!fs.existsSync(ENTRY_HTML)) {
    console.error(`ERROR: Missing entry file ${ENTRY_HTML}`);
    process.exit(1);
  }

  let html = fs.readFileSync(ENTRY_HTML, 'utf8');

  // Inline <link rel="stylesheet" href="...">
  html = html.replace(
    /<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
    (match, href) => {
      const cssPath = path.resolve(SRC_DIR, href);
      if (!fs.existsSync(cssPath)) {
        throw new Error(`Missing CSS file: ${cssPath}`);
      }
      const cssContent = fs.readFileSync(cssPath, 'utf8');
      return `<style>\n/* ${href} */\n${cssContent}\n</style>`;
    }
  );

  // Inline <script ... src="..."></script>
  html = html.replace(
    /<script\s+[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi,
    (match, src) => {
      const jsPath = path.resolve(SRC_DIR, src);
      if (!fs.existsSync(jsPath)) {
        throw new Error(`Missing JS file: ${jsPath}`);
      }
      const jsContent = fs.readFileSync(jsPath, 'utf8')
        // Prevent literal </script> inside JS strings from closing the tag early
        .replace(/<\/script>/gi, '<\\/script>');
      return `<script>\n/* ${src} */\n${jsContent}\n</script>`;
    }
  );

  fs.mkdirSync(PRODUCT_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_HTML, html, 'utf8');

  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Built ${path.relative(ROOT, OUTPUT_HTML)} (${sizeKb} KB)`);
}

build();
