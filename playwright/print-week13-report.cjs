const { chromium } = require('playwright')
const path = require('path')

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  const page = await browser.newPage()
  await page.goto(`file://${path.resolve(__dirname, '../docs/TUGAS13_LAPORAN.html')}`, { waitUntil: 'load' })
  await page.pdf({ path: path.resolve(__dirname, '../docs/TUGAS13_LAPORAN.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true })
  await browser.close()
}

main().catch(error => { console.error(error); process.exit(1) })
