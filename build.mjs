// Compiles src/ to dist/ as ES modules, one file per entry. React,
// Docusaurus and the TakeSix packages stay imports: the site bundles them.
// The viewer's CSS goes into dist/style.css together with the box styles.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as esbuild from 'esbuild'

const require = createRequire(import.meta.url)
mkdirSync('dist', { recursive: true })
await esbuild.build({
  entryPoints: ['src/TakeSix.tsx', 'src/remark.ts'],
  outdir: 'dist',
  format: 'esm',
  platform: 'neutral',
  target: 'es2020',
  jsx: 'automatic',
  bundle: true,
  packages: 'external',
  external: ['./style.css'],
  logLevel: 'info',
})
writeFileSync('dist/style.css', `${readFileSync(require.resolve('@takesix/react/style.css'), 'utf8')}\n${readFileSync('src/style.css', 'utf8')}`)
