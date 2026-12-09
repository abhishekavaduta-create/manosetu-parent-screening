import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { build as viteBuild } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TEMP_ENTRY_HTML = path.join(ROOT_DIR, '.mobile-standalone-entry.html');
const TEMP_OUT_DIR = path.join(ROOT_DIR, '.dist-mobile-tmp');
const OUTPUT_FILENAME = 'manosetu-mobile-screening.html';
const ROOT_OUTPUT_PATH = path.join(ROOT_DIR, OUTPUT_FILENAME);
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PUBLIC_OUTPUT_PATH = path.join(PUBLIC_DIR, OUTPUT_FILENAME);

async function buildMobileCssViaVite() {
  console.log('1/4 Compiling mobile-first Tailwind CSS via Vite...');

  const entryHtml = `<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /></head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/mobile/main.tsx"></script>
  </body>
</html>`;

  fs.writeFileSync(TEMP_ENTRY_HTML, entryHtml, 'utf8');

  try {
    await viteBuild({
      root: ROOT_DIR,
      configFile: false,
      logLevel: 'warn',
      plugins: [react(), tailwindcss()],
      resolve: {
        alias: {
          '@': ROOT_DIR,
        },
      },
      build: {
        outDir: TEMP_OUT_DIR,
        emptyOutDir: true,
        cssCodeSplit: false,
        minify: 'esbuild',
        rollupOptions: {
          input: TEMP_ENTRY_HTML,
        },
      },
    });

    const assetsDir = path.join(TEMP_OUT_DIR, 'assets');
    if (!fs.existsSync(assetsDir)) {
      throw new Error(`Expected compiled assets directory at ${assetsDir}`);
    }

    const cssFiles = fs
      .readdirSync(assetsDir)
      .filter((file) => file.endsWith('.css'))
      .sort();

    if (cssFiles.length === 0) {
      throw new Error(`No compiled CSS files found in ${assetsDir}`);
    }

    const compiledCss = cssFiles
      .map((file) => fs.readFileSync(path.join(assetsDir, file), 'utf8'))
      .join('\n');

    console.log(
      `   -> Compiled ${cssFiles.length} mobile CSS file(s) (${(compiledCss.length / 1024).toFixed(1)} KB)`
    );
    return compiledCss;
  } finally {
    if (fs.existsSync(TEMP_ENTRY_HTML)) {
      fs.unlinkSync(TEMP_ENTRY_HTML);
    }
    if (fs.existsSync(TEMP_OUT_DIR)) {
      fs.rmSync(TEMP_OUT_DIR, { recursive: true, force: true });
    }
  }
}

async function bundleMobileIifeJs() {
  console.log('2/4 Bundling mobile-only React app into classic IIFE JavaScript...');

  const ignoreCssPlugin = {
    name: 'ignore-css-imports',
    setup(build) {
      build.onResolve({ filter: /\.css$/ }, (args) => ({
        path: args.path,
        namespace: 'ignore-css',
      }));
      build.onLoad({ filter: /.*/, namespace: 'ignore-css' }, () => ({
        contents: '',
        loader: 'js',
      }));
    },
  };

  const result = await esbuild.build({
    entryPoints: [path.join(ROOT_DIR, 'src', 'mobile', 'main.tsx')],
    bundle: true,
    format: 'iife',
    minify: true,
    sourcemap: false,
    jsx: 'automatic',
    platform: 'browser',
    target: ['chrome90', 'safari15'],
    charset: 'utf8',
    write: false,
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    alias: {
      '@': ROOT_DIR,
    },
    plugins: [ignoreCssPlugin],
  });

  if (!result.outputFiles || result.outputFiles.length === 0) {
    throw new Error('esbuild produced no JavaScript output.');
  }

  const jsBundle = result.outputFiles[0].text;
  console.log(`   -> Bundled mobile IIFE script (${(jsBundle.length / 1024).toFixed(1)} KB)`);
  return jsBundle;
}

function escapeForInlineStyle(css) {
  return css.replace(/<\/style/gi, '<\\/style');
}

function escapeForInlineScript(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

function assembleMobileStandaloneHtml(cssContent, jsBundle) {
  console.log('3/4 Assembling standalone mobile HTML document...');
  const safeCss = escapeForInlineStyle(cssContent);
  const safeJs = escapeForInlineScript(jsBundle);

  return `<!doctype html>
<html lang="en" class="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#fff8f4" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="format-detection" content="telephone=no" />
    <title>ManoSetu – Mobile Developmental Screening</title>
    <meta name="description" content="ManoSetu Mobile Developmental Screening & Parent Guidance Application (Standalone HTML)" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
${safeCss}
    </style>
  </head>
  <body class="bg-[#fff8f4] text-[#261907] antialiased selection:bg-[#abedff] selection:text-[#001f26]">
    <div id="root"></div>
    <script>
      window.__MANOSETU_STANDALONE__ = true;
      window.__MANOSETU_MOBILE_ONLY__ = true;
    </script>
    <script>
${safeJs}
    </script>
  </body>
</html>
`;
}

function validateMobileStandaloneHtml(html, rawJsBundle) {
  console.log('4/4 Running security, syntax, mobile-readiness, and offline-safety checks...');

  // 1. Verify bundled JS parses cleanly
  try {
    // eslint-disable-next-line no-new-func
    new Function(rawJsBundle);
  } catch (err) {
    throw new Error(`Bundled JS syntax validation failed: ${err.message}`);
  }

  // 2. Verify zero secrets / private credentials leaked
  const forbiddenSecrets = [
    /GEMINI_API_KEY/i,
    /AIzaSy[0-9A-Za-z_-]{20,}/,
    /BEGIN PRIVATE KEY/,
    /sk-proj-[0-9A-Za-z_-]{10,}/,
  ];
  for (const pattern of forbiddenSecrets) {
    if (pattern.test(html)) {
      throw new Error(`Security check failed: forbidden pattern matched (${pattern})`);
    }
  }

  // 3. Verify zero module scripts, external images, or local asset dependencies
  if (/<script[^>]+type=["']module["']/i.test(html)) {
    throw new Error('Standalone HTML must not contain <script type="module"> tags.');
  }
  if (/googleusercontent\.com/i.test(html)) {
    throw new Error('Standalone HTML must not reference external googleusercontent.com images.');
  }
  if (/src=["']\/?(assets|src)\//i.test(html)) {
    throw new Error('Standalone HTML must not reference local /assets/ or /src/ files.');
  }
  if (/Material\+Symbols/i.test(html)) {
    throw new Error('Mobile standalone HTML should use inline SVGs without Material Symbols font CDN.');
  }

  // 4. Verify mobile safe-area viewport, embedded Base64 logo, real store URLs, and runtime flags
  if (!html.includes('viewport-fit=cover')) {
    throw new Error('Mobile viewport-fit=cover meta directive is missing.');
  }
  if (!html.includes('data:image/png;base64,')) {
    throw new Error('Embedded Base64 PNG ManoSetu logo not found in standalone mobile HTML.');
  }
  if (!html.includes('window.__MANOSETU_STANDALONE__ = true;')) {
    throw new Error('Standalone runtime marker missing.');
  }
  if (!html.includes('window.__MANOSETU_MOBILE_ONLY__ = true;')) {
    throw new Error('Mobile-only runtime marker missing.');
  }
  if (!html.includes('https://play.google.com/store/apps/details?id=org.manosetu.parent')) {
    throw new Error('Google Play URL missing in standalone mobile HTML.');
  }
  if (!html.includes('https://apps.apple.com/in/app/manosetu/id6819169751')) {
    throw new Error('Apple App Store URL missing in standalone mobile HTML.');
  }

  console.log('   -> All security, syntax, mobile safe-area, and offline checks passed.');
}

async function main() {
  const compiledCss = await buildMobileCssViaVite();
  const jsBundle = await bundleMobileIifeJs();
  const html = assembleMobileStandaloneHtml(compiledCss, jsBundle);

  validateMobileStandaloneHtml(html, jsBundle);

  fs.writeFileSync(ROOT_OUTPUT_PATH, html, 'utf8');
  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }
  fs.writeFileSync(PUBLIC_OUTPUT_PATH, html, 'utf8');

  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log('\nMobile standalone HTML generated successfully:');
  console.log(` - ${ROOT_OUTPUT_PATH} (${sizeKb} KB)`);
  console.log(` - ${PUBLIC_OUTPUT_PATH} (${sizeKb} KB)`);
}

main().catch((err) => {
  console.error('\nFailed to export mobile standalone HTML:', err);
  process.exit(1);
});
