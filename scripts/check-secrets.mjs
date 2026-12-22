import { spawnSync } from 'node:child_process'
import process from 'node:process'

// Scan the index after lint-staged finishes. Keep findings out of terminal logs.
const scan = spawnSync('gitleaks', ['git', '--staged', '--redact=100', '--no-banner'], {
  stdio: 'inherit',
})
if (scan.error?.code === 'ENOENT') {
  console.warn('Secret scan skipped. Install Gitleaks v8.19+ to enable pre-commit scans.')
} else {
  if (scan.error) console.error(scan.error.message)
  process.exitCode = scan.status ?? 1
}
