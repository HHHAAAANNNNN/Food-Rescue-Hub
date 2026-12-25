import { existsSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from '@playwright/test'

const findOperaGxPath = () => {
  if (process.env.OPERA_GX_PATH && existsSync(process.env.OPERA_GX_PATH)) {
    return process.env.OPERA_GX_PATH
  }
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Opera GX', 'opera.exe'),
    'C:\\Program Files\\Opera GX\\opera.exe',
    'C:\\Program Files (x86)\\Opera GX\\opera.exe',
  ]
  return candidates.find((p) => p && existsSync(p))
}

const operaGxPath = process.env.CI ? undefined : findOperaGxPath()

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://127.0.0.1:4173/Food-Rescue-Hub/',
    browserName: 'chromium',
    headless: true,
    launchOptions: {
      ...(operaGxPath ? { executablePath: operaGxPath } : {}),
    },
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/Food-Rescue-Hub/',
    timeout: 60_000,
    reuseExistingServer: !process.env.CI,
  },
})
