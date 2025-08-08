const esbuild = require('esbuild');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load environment variables
dotenv.config();

// Clean and create dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true });
}
fs.mkdirSync('dist', { recursive: true });

// Bundle TypeScript files with environment variables
esbuild.buildSync({
  entryPoints: ['src/service_worker.ts', 'src/sidepanel.ts', 'src/selector.ts'],
  bundle: true,
  outdir: 'dist',
  format: 'esm',
  target: 'es2022',
  define: {
    'process.env.OPENAI_API_KEY': JSON.stringify(process.env.OPENAI_API_KEY || ''),
  },
  external: ['chrome'], // Chrome APIs are external
});

// Copy static assets
const assets = ['manifest.json', 'sidepanel.html', 'style.css'];
assets.forEach(asset => {
  fs.copyFileSync(asset, path.join('dist', asset));
});

console.log('✅ Build complete!');
