import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_ASSETS_DIR = path.join(ROOT_DIR, 'dist', 'assets');
const OUTPUT_FILENAME = 'ManoSetu-Developmental-Screening-Complete.html';
const ROOT_OUTPUT_PATH = path.join(ROOT_DIR, OUTPUT_FILENAME);
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PUBLIC_OUTPUT_PATH = path.join(PUBLIC_DIR, OUTPUT_FILENAME);

function runViteBuildForCss() {
  console.log('1/4 Building production Tailwind CSS via Vite...');
  execSync('npx vite build', {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });

  if (!fs.existsSync(DIST_ASSETS_DIR)) {
    throw new Error(`Expected Vite build output directory at ${DIST_ASSETS_DIR}`);
  }

  const cssFiles = fs
    .readdirSync(DIST_ASSETS_DIR)
    .filter((file) => file.endsWith('.css'))
    .sort();

  if (cssFiles.length === 0) {
    throw new Error(`No compiled CSS files found in ${DIST_ASSETS_DIR}`);
  }

  const compiledCss = cssFiles
    .map((file) => fs.readFileSync(path.join(DIST_ASSETS_DIR, file), 'utf8'))
    .join('\n');

  console.log(`   -> Loaded ${cssFiles.length} compiled CSS file(s) (${(compiledCss.length / 1024).toFixed(1)} KB)`);
  return compiledCss;
}

async function bundleClassicIifeJs() {
  console.log('2/4 Bundling complete React application into classic IIFE JavaScript (file:// compatible)...');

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
    entryPoints: [path.join(ROOT_DIR, 'src', 'main.tsx')],
    bundle: true,
    format: 'iife',
    minify: true,
    sourcemap: false,
    jsx: 'automatic',
    platform: 'browser',
    target: ['chrome90', 'safari15', 'firefox90'],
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
  console.log(`   -> Bundled IIFE script (${(jsBundle.length / 1024).toFixed(1)} KB)`);
  return jsBundle;
}

function escapeForInlineStyle(css) {
  return css.replace(/<\/style/gi, '<\\/style');
}

function escapeForInlineScript(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

function assembleStandaloneHtml(cssContent, jsBundle) {
  console.log('3/4 Assembling single standalone HTML document...');
  const safeCss = escapeForInlineStyle(cssContent);
  const safeJs = escapeForInlineScript(jsBundle);

  return `<!doctype html>
<html lang="en" class="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ManoSetu - Developmental Screening Application</title>
    <meta name="description" content="ManoSetu Developmental Screening & Parent Guidance Application (Standalone Offline-Ready Build)" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
    <style>
${safeCss}
    </style>
  </head>
  <body class="bg-[#fff8f4] text-[#261907] antialiased selection:bg-[#abedff] selection:text-[#001f26]">
    <div id="root"></div>
    <script>
      window.__MANOSETU_STANDALONE__ = true;
    </script>
    <script>
${safeJs}
    </script>
  </body>
</html>
`;
}

function validateStandaloneOutput(html, rawJsBundle) {
  console.log('4/4 Running security, syntax, and offline-readiness checks...');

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

  // 3. Verify zero module scripts or external image URLs
  if (/<script[^>]+type=["']module["']/i.test(html)) {
    throw new Error('Standalone HTML must not contain <script type="module"> tags.');
  }
  if (/googleusercontent\.com/i.test(html)) {
    throw new Error('Standalone HTML must not reference external googleusercontent.com images.');
  }
  if (/src=["']\/?(assets|src)\//i.test(html)) {
    throw new Error('Standalone HTML must not reference local /assets/ or /src/ files.');
  }

  // 4. Verify embedded Base64 ManoSetu logo & standalone flag
  if (!html.includes('data:image/png;base64,')) {
    throw new Error('Embedded Base64 PNG ManoSetu logo not found in standalone HTML.');
  }
  if (!html.includes('window.__MANOSETU_STANDALONE__ = true;')) {
    throw new Error('Standalone runtime marker not found in HTML.');
  }

  console.log('   -> All security, syntax, and self-containment checks passed.');
}

async function main() {
  const compiledCss = runViteBuildForCss();
  const jsBundle = await bundleClassicIifeJs();
  const html = assembleStandaloneHtml(compiledCss, jsBundle);

  validateStandaloneOutput(html, jsBundle);

  fs.writeFileSync(ROOT_OUTPUT_PATH, html, 'utf8');
  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }
  fs.writeFileSync(PUBLIC_OUTPUT_PATH, html, 'utf8');

  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`\nStandalone HTML generated successfully:`);
  console.log(` - ${ROOT_OUTPUT_PATH} (${sizeKb} KB)`);
  console.log(` - ${PUBLIC_OUTPUT_PATH} (${sizeKb} KB)`);
}

main().catch((err) => {
  console.error('\nFailed to export standalone HTML:', err);
  process.exit(1);
});
