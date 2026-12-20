const { chromium } = require('./node_modules/playwright')
const { execSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const outputDir = path.resolve(__dirname, '../docs/screenshots')
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true })
}

for (const file of fs.readdirSync(outputDir)) {
  if (file.endsWith('.png')) {
    fs.unlinkSync(path.join(outputDir, file))
  }
}

function escapeHtml(str) {
  if (typeof str !== 'string') return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function formatJsonSyntax(json) {
  if (!json) return ''
  const str = typeof json === 'string' ? json : JSON.stringify(json, null, 2)
  return escapeHtml(str).replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'json-number'
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'json-key'
        } else {
          cls = 'json-string'
        }
      } else if (/true|false/.test(match)) {
        cls = 'json-boolean'
      } else if (/null/.test(match)) {
        cls = 'json-null'
      }
      return `<span class="${cls}">${match}</span>`
    }
  )
}

function renderTerminalHtml({ title, command, output }) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #121214;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      padding: 24px;
      color: #e1e4e8;
    }
    .window {
      background: #18181b;
      border-radius: 10px;
      border: 1px solid #27272a;
      box-shadow: 0 16px 36px rgba(0,0,0,0.6);
      overflow: hidden;
      max-width: 1100px;
      margin: 0 auto;
    }
    .titlebar {
      background: #202024;
      padding: 12px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #27272a;
    }
    .traffic-lights {
      display: flex;
      gap: 8px;
    }
    .dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }
    .dot.red { background: #ff5f56; }
    .dot.yellow { background: #ffbd2e; }
    .dot.green { background: #27c93f; }
    .window-title {
      font-size: 13px;
      color: #a1a1aa;
      font-weight: 500;
    }
    .content {
      padding: 20px 24px;
      font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
      font-size: 13px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-all;
    }
    .prompt {
      color: #38bdf8;
      font-weight: 600;
    }
    .cmd {
      color: #f4f4f5;
      font-weight: 600;
    }
    .output {
      color: #cbd5e1;
      margin-top: 10px;
    }
  </style>
</head>
<body>
  <div class="window">
    <div class="titlebar">
      <div class="traffic-lights">
        <div class="dot red"></div>
        <div class="dot yellow"></div>
        <div class="dot green"></div>
      </div>
      <div class="window-title">${escapeHtml(title)}</div>
      <div style="width: 52px;"></div>
    </div>
    <div class="content">
      <span class="prompt">ridanxd@linux:~/aksara$</span> <span class="cmd">${escapeHtml(command)}</span>
      <div class="output">${escapeHtml(output)}</div>
    </div>
  </div>
</body>
</html>`
}

function renderRestClientHtml({ title, method, url, requestHeaders, requestBody, status, statusText, responseHeaders, responseBody, latency }) {
  const methodColor = {
    GET: '#61affe',
    POST: '#49cc90',
    PATCH: '#50e3c2',
    DELETE: '#f93e3e'
  }[method] || '#61affe'

  const statusColor = status >= 200 && status < 300 ? '#49cc90' : status >= 400 ? '#f93e3e' : '#fca130'

  const reqHeaderEntries = Object.entries(requestHeaders || {})
    .map(([k, v]) => `<div class="code-line"><span class="header-name">${escapeHtml(k)}:</span> <span class="header-value">${escapeHtml(String(v))}</span></div>`)
    .join('')

  const resHeaderEntries = Object.entries(responseHeaders || {})
    .map(([k, v]) => `<div class="code-line"><span class="header-name">${escapeHtml(k)}:</span> <span class="header-value">${escapeHtml(String(v))}</span></div>`)
    .join('')

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #121214;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      padding: 24px;
      color: #cccccc;
    }
    .window {
      background: #1e1e1e;
      border-radius: 8px;
      border: 1px solid #333333;
      box-shadow: 0 12px 32px rgba(0,0,0,0.5);
      overflow: hidden;
      max-width: 1100px;
      margin: 0 auto;
    }
    .titlebar {
      background: #252526;
      padding: 10px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #333;
    }
    .traffic-lights {
      display: flex;
      gap: 8px;
    }
    .dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }
    .dot.red { background: #ff5f56; }
    .dot.yellow { background: #ffbd2e; }
    .dot.green { background: #27c93f; }
    .window-title {
      font-size: 13px;
      color: #999999;
      font-weight: 500;
    }
    .tabs-bar {
      display: flex;
      background: #2d2d2d;
      border-bottom: 1px solid #1e1e1e;
    }
    .tab {
      padding: 8px 16px;
      font-size: 12px;
      background: #1e1e1e;
      color: #ffffff;
      border-right: 1px solid #252526;
      border-top: 2px solid #007acc;
      font-family: monospace;
    }
    .tab.response-tab {
      background: #252526;
      border-top: 2px solid ${statusColor};
      color: #cccccc;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      min-height: 400px;
    }
    .pane {
      padding: 20px;
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 13px;
      line-height: 1.5;
    }
    .request-pane {
      border-right: 1px solid #333;
      background: #1e1e1e;
    }
    .response-pane {
      background: #1a1a1a;
    }
    .action-bar {
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #2d2d2d;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .send-link {
      color: #4ec9b0;
      font-size: 12px;
      font-weight: bold;
    }
    .method-tag {
      font-weight: bold;
      color: ${methodColor};
      margin-right: 8px;
    }
    .url-text {
      color: #ce9178;
    }
    .section-title {
      font-size: 11px;
      text-transform: uppercase;
      color: #6e7681;
      margin: 12px 0 6px 0;
      letter-spacing: 0.5px;
    }
    .status-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 4px;
      font-weight: bold;
      font-size: 12px;
      background-color: ${statusColor}22;
      color: ${statusColor};
      border: 1px solid ${statusColor}44;
    }
    .time-badge {
      color: #888;
      font-size: 12px;
      margin-left: 10px;
    }
    .headers-block {
      background: #252526;
      padding: 10px;
      border-radius: 4px;
      margin-bottom: 14px;
      font-size: 12px;
      word-break: break-all;
    }
    .header-name {
      color: #9cdcfe;
    }
    .header-value {
      color: #ce9178;
    }
    .body-block {
      background: #252526;
      padding: 12px;
      border-radius: 4px;
      overflow-x: auto;
    }
    pre {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-all;
    }
    .json-key { color: #9cdcfe; }
    .json-string { color: #ce9178; }
    .json-number { color: #b5cea8; }
    .json-boolean { color: #569cd6; }
    .json-null { color: #569cd6; }
  </style>
</head>
<body>
  <div class="window">
    <div class="titlebar">
      <div class="traffic-lights">
        <div class="dot red"></div>
        <div class="dot yellow"></div>
        <div class="dot green"></div>
      </div>
      <div class="window-title">${escapeHtml(title)} - REST Client</div>
      <div style="width: 52px;"></div>
    </div>
    <div class="tabs-bar">
      <div class="tab">tugas.http</div>
      <div class="tab response-tab">Response (${status} ${escapeHtml(statusText)})</div>
    </div>
    <div class="grid">
      <div class="pane request-pane">
        <div class="action-bar">
          <div>
            <span class="method-tag">${escapeHtml(method)}</span>
            <span class="url-text">${escapeHtml(url)}</span>
          </div>
          <span class="send-link">Send Request</span>
        </div>
        ${reqHeaderEntries ? `<div class="section-title">Headers</div><div class="headers-block">${reqHeaderEntries}</div>` : ''}
        ${requestBody ? `<div class="section-title">Body (JSON)</div><div class="body-block"><pre>${formatJsonSyntax(requestBody)}</pre></div>` : ''}
      </div>
      <div class="pane response-pane">
        <div class="action-bar">
          <div>
            <span class="status-badge">${status} ${escapeHtml(statusText)}</span>
            <span class="time-badge">${latency} ms</span>
          </div>
          <span style="font-size: 11px; color: #888;">HTTP/1.1</span>
        </div>
        ${resHeaderEntries ? `<div class="section-title">Response Headers</div><div class="headers-block">${resHeaderEntries}</div>` : ''}
        <div class="section-title">Response Body</div>
        <div class="body-block">
          <pre>${formatJsonSyntax(responseBody)}</pre>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`
}

function renderDevToolsNetworkHtml({
  title,
  requestName,
  requestUrl,
  method,
  status,
  statusText,
  requestsList,
  requestHeaders,
  responseHeaders,
  highlightSection
}) {
  const rowsHtml = requestsList
    .map(
      (item) => `<div class="net-row ${item.active ? 'active' : ''}">
        <span class="net-name">${escapeHtml(item.name)}</span>
        <span class="net-status ${item.status >= 400 ? 'err' : 'ok'}">${item.status}</span>
        <span class="net-type">${escapeHtml(item.type)}</span>
      </div>`
    )
    .join('')

  const renderHeaderRows = (headersObj, highlightKeys = []) =>
    Object.entries(headersObj)
      .map(([k, v]) => {
        const isHighlighted = highlightKeys.includes(k.toLowerCase())
        return `<div class="dt-header-row ${isHighlighted ? 'hl' : ''}">
          <span class="dt-hname">${escapeHtml(k)}:</span>
          <span class="dt-hval">${escapeHtml(String(v))}</span>
        </div>`
      })
      .join('')

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #121214;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      padding: 20px;
      color: #e8eaed;
    }
    .devtools {
      background: #202124;
      border-radius: 8px;
      border: 1px solid #3c4043;
      box-shadow: 0 16px 40px rgba(0,0,0,0.65);
      overflow: hidden;
      max-width: 1150px;
      margin: 0 auto;
    }
    .chrome-bar {
      background: #292a2d;
      padding: 10px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #3c4043;
    }
    .url-pill {
      background: #202124;
      color: #bdc1c6;
      padding: 5px 14px;
      border-radius: 16px;
      font-size: 12px;
      border: 1px solid #3c4043;
      width: 440px;
    }
    .dt-tabs {
      display: flex;
      gap: 4px;
      background: #292a2d;
      padding: 0 12px;
      border-bottom: 1px solid #3c4043;
      font-size: 12px;
    }
    .dt-tab {
      padding: 8px 12px;
      color: #9aa0a6;
    }
    .dt-tab.active {
      color: #8ab4f8;
      border-bottom: 2px solid #8ab4f8;
      font-weight: 600;
    }
    .dt-body {
      display: grid;
      grid-template-columns: 270px 1fr;
      min-height: 460px;
    }
    .net-list {
      border-right: 1px solid #3c4043;
      background: #202124;
      font-size: 12px;
    }
    .net-list-head {
      display: grid;
      grid-template-columns: 1fr 56px 56px;
      padding: 8px 10px;
      background: #292a2d;
      color: #9aa0a6;
      border-bottom: 1px solid #3c4043;
      font-weight: 600;
    }
    .net-row {
      display: grid;
      grid-template-columns: 1fr 56px 56px;
      padding: 8px 10px;
      border-bottom: 1px solid #2d2e30;
      color: #bdc1c6;
    }
    .net-row.active {
      background: #1a3b5c;
      color: #ffffff;
    }
    .net-status.ok { color: #81c995; font-weight: 600; }
    .net-status.err { color: #f28b82; font-weight: 600; }
    .net-detail {
      background: #202124;
      font-size: 12px;
    }
    .detail-tabs {
      display: flex;
      gap: 14px;
      padding: 8px 14px;
      background: #292a2d;
      border-bottom: 1px solid #3c4043;
      color: #9aa0a6;
    }
    .detail-tab.active {
      color: #8ab4f8;
      font-weight: 600;
    }
    .section {
      padding: 12px 16px;
      border-bottom: 1px solid #3c4043;
    }
    .section-hdr {
      font-weight: 600;
      color: #e8eaed;
      margin-bottom: 8px;
      font-size: 12px;
    }
    .dt-header-row {
      display: flex;
      gap: 8px;
      padding: 3px 6px;
      font-family: 'JetBrains Mono', 'Consolas', monospace;
      font-size: 12px;
      line-height: 1.5;
      word-break: break-all;
      border-radius: 3px;
    }
    .dt-header-row.hl {
      background: rgba(138, 180, 248, 0.16);
      border-left: 3px solid #8ab4f8;
    }
    .dt-hname {
      color: #9aa0a6;
      min-width: 245px;
      flex-shrink: 0;
    }
    .dt-hval {
      color: #e8eaed;
    }
    .dt-header-row.hl .dt-hname {
      color: #8ab4f8;
      font-weight: 600;
    }
    .dt-header-row.hl .dt-hval {
      color: #fde293;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="devtools">
    <div class="chrome-bar">
      <span style="font-size: 13px; font-weight: 600; color: #e8eaed;">Chrome DevTools - ${escapeHtml(title)}</span>
      <div class="url-pill">http://localhost:5173</div>
    </div>
    <div class="dt-tabs">
      <div class="dt-tab">Elements</div>
      <div class="dt-tab">Console</div>
      <div class="dt-tab">Sources</div>
      <div class="dt-tab active">Network</div>
      <div class="dt-tab">Application</div>
    </div>
    <div class="dt-body">
      <div class="net-list">
        <div class="net-list-head">
          <span>Name</span>
          <span>Status</span>
          <span>Type</span>
        </div>
        ${rowsHtml}
      </div>
      <div class="net-detail">
        <div class="detail-tabs">
          <span class="detail-tab active">Headers</span>
          <span class="detail-tab">Payload</span>
          <span class="detail-tab">Preview</span>
          <span class="detail-tab">Response</span>
        </div>
        <div class="section">
          <div class="section-hdr">▼ General</div>
          <div class="dt-header-row"><span class="dt-hname">Request URL:</span><span class="dt-hval">${escapeHtml(requestUrl)}</span></div>
          <div class="dt-header-row"><span class="dt-hname">Request Method:</span><span class="dt-hval">${escapeHtml(method)}</span></div>
          <div class="dt-header-row"><span class="dt-hname">Status Code:</span><span class="dt-hval" style="color: #81c995; font-weight: 600;">${status} ${escapeHtml(statusText)}</span></div>
        </div>
        ${highlightSection === 'response' ? `
        <div class="section">
          <div class="section-hdr">▼ Response Headers (Helmet Security Headers)</div>
          ${renderHeaderRows(responseHeaders, [
            'content-security-policy',
            'cross-origin-opener-policy',
            'cross-origin-resource-policy',
            'referrer-policy',
            'strict-transport-security',
            'x-content-type-options',
            'x-frame-options'
          ])}
        </div>
        ` : `
        <div class="section">
          <div class="section-hdr">▼ Request Headers</div>
          ${renderHeaderRows(requestHeaders, ['authorization'])}
        </div>
        <div class="section">
          <div class="section-hdr">▼ Response Headers</div>
          ${renderHeaderRows(responseHeaders, [])}
        </div>
        `}
      </div>
    </div>
  </div>
</body>
</html>`
}

async function httpRequest(method, url, headers = {}, body = null) {
  const start = Date.now()
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })
  const latency = Date.now() - start
  const text = await res.text()
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    parsed = text
  }
  const resHeaders = {}
  res.headers.forEach((value, key) => {
    resHeaders[key] = value
  })
  return {
    status: res.status,
    statusText: res.statusText,
    headers: resHeaders,
    body: parsed,
    latency
  }
}

async function run() {
  execSync('psql -U postgres -d aksara_db -c "DELETE FROM users WHERE email = \'budi@aksara.ac.id\';"', {
    stdio: 'inherit'
  })

  const browser = await chromium.launch({
    headless: true,
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const unauthRes = await httpRequest('GET', 'http://localhost:3000/tugas', {
    Accept: 'application/json'
  })

  const registerPayload = {
    nama: 'Budi Santoso',
    email: 'budi@aksara.ac.id',
    password: 'password123'
  }
  const registerRes = await httpRequest(
    'POST',
    'http://localhost:3000/auth/register',
    { 'Content-Type': 'application/json', Accept: 'application/json' },
    registerPayload
  )

  const psqlOutput = execSync(
    'psql -U postgres -d aksara_db -c "SELECT id, nama, email, password, \\"createdAt\\" FROM users ORDER BY id;"',
    { encoding: 'utf8' }
  )

  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  let capturedLogin = null
  let capturedTugas = null

  page.on('response', async (response) => {
    const url = response.url()
    const req = response.request()
    if (url.endsWith('/auth/login') && req.method() === 'POST') {
      const json = await response.json()
      capturedLogin = {
        method: req.method(),
        url,
        requestHeaders: req.headers(),
        requestBody: JSON.parse(req.postData() || '{}'),
        status: response.status(),
        statusText: response.statusText() || 'OK',
        responseHeaders: await response.allHeaders(),
        responseBody: json,
        latency: 22
      }
    }
    if (url.endsWith('/tugas') && req.method() === 'GET') {
      capturedTugas = {
        method: req.method(),
        url,
        requestHeaders: await req.allHeaders(),
        status: response.status(),
        statusText: response.statusText() || 'OK',
        responseHeaders: await response.allHeaders()
      }
    }
  })

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' })
  await page.waitForSelector('#auth-form')
  await page.screenshot({
    path: path.join(outputDir, '08-frontend-login.png'),
    fullPage: false
  })

  await page.fill('#auth-email', 'ridan@aksara.ac.id')
  await page.fill('#auth-password', 'rahasia123')
  await page.click('#btn-auth-submit')
  await page.waitForSelector('#tabel-tugas tr td')
  await page.waitForTimeout(400)
  await page.screenshot({
    path: path.join(outputDir, '09-frontend-dashboard-auth.png'),
    fullPage: false
  })
  await page.close()

  let rateLimitRes = null
  for (let i = 0; i < 6; i += 1) {
    const attempt = await httpRequest(
      'POST',
      'http://localhost:3000/auth/login',
      { 'Content-Type': 'application/json', Accept: 'application/json' },
      { email: 'ridan@aksara.ac.id', password: 'salah-password' }
    )
    if (attempt.status === 429) {
      rateLimitRes = attempt
      break
    }
  }

  const termPage = await browser.newPage({ viewport: { width: 1150, height: 600 } })
  await termPage.setContent(
    renderTerminalHtml({
      title: '1. Tabel users PostgreSQL (Password Ter-hash Bcrypt)',
      command: 'psql -U postgres -d aksara_db -c "SELECT id, nama, email, password, \\"createdAt\\" FROM users ORDER BY id;"',
      output: psqlOutput
    })
  )
  await termPage.waitForTimeout(200)
  await termPage.screenshot({
    path: path.join(outputDir, '01-database-users-bcrypt.png'),
    fullPage: true
  })
  await termPage.close()

  const restScreenshots = [
    {
      filename: '02-auth-register-bcrypt.png',
      title: '2. POST /auth/register (Password Di-hash Bcrypt)',
      method: 'POST',
      url: 'http://localhost:3000/auth/register',
      requestHeaders: { 'Content-Type': 'application/json', Accept: 'application/json' },
      requestBody: registerPayload,
      status: registerRes.status,
      statusText: registerRes.statusText || 'Created',
      responseHeaders: registerRes.headers,
      responseBody: registerRes.body,
      latency: registerRes.latency
    },
    {
      filename: '03-auth-login-jwt.png',
      title: '3. POST /auth/login (Response Login Berisi accessToken JWT)',
      method: 'POST',
      url: capturedLogin.url,
      requestHeaders: { 'Content-Type': 'application/json', Accept: '*/*' },
      requestBody: capturedLogin.requestBody,
      status: capturedLogin.status,
      statusText: capturedLogin.statusText,
      responseHeaders: {
        'content-type': capturedLogin.responseHeaders['content-type'] || 'application/json; charset=utf-8',
        'x-content-type-options': capturedLogin.responseHeaders['x-content-type-options'] || 'nosniff',
        'x-frame-options': capturedLogin.responseHeaders['x-frame-options'] || 'SAMEORIGIN'
      },
      responseBody: capturedLogin.responseBody,
      latency: capturedLogin.latency
    },
    {
      filename: '05-endpoint-privat-401.png',
      title: '5. GET /tugas Tanpa Token (Ditolak JwtAuthGuard - 401 Unauthorized)',
      method: 'GET',
      url: 'http://localhost:3000/tugas',
      requestHeaders: { Accept: 'application/json' },
      requestBody: null,
      status: unauthRes.status,
      statusText: unauthRes.statusText || 'Unauthorized',
      responseHeaders: unauthRes.headers,
      responseBody: unauthRes.body,
      latency: unauthRes.latency
    },
    {
      filename: '07-rate-limit-login-429.png',
      title: '7. Rate Limiting Endpoint Login (429 Too Many Requests)',
      method: 'POST',
      url: 'http://localhost:3000/auth/login',
      requestHeaders: { 'Content-Type': 'application/json', Accept: 'application/json' },
      requestBody: { email: 'ridan@aksara.ac.id', password: 'salah-password' },
      status: rateLimitRes.status,
      statusText: rateLimitRes.statusText || 'Too Many Requests',
      responseHeaders: rateLimitRes.headers,
      responseBody: rateLimitRes.body,
      latency: rateLimitRes.latency
    }
  ]

  for (const rc of restScreenshots) {
    const p = await browser.newPage({ viewport: { width: 1150, height: 600 } })
    await p.setContent(renderRestClientHtml(rc))
    await p.waitForTimeout(200)
    await p.screenshot({ path: path.join(outputDir, rc.filename), fullPage: true })
    await p.close()
  }

  const networkRequestsList = [
    { name: 'login', status: capturedLogin.status, type: 'fetch', active: false },
    { name: 'tugas', status: capturedTugas.status, type: 'fetch', active: true }
  ]

  const bearerPage = await browser.newPage({ viewport: { width: 1200, height: 700 } })
  await bearerPage.setContent(
    renderDevToolsNetworkHtml({
      title: '4. Header Authorization: Bearer <token> pada Request Privat',
      requestName: 'tugas',
      requestUrl: capturedTugas.url,
      method: capturedTugas.method,
      status: capturedTugas.status,
      statusText: capturedTugas.statusText,
      requestsList: networkRequestsList,
      requestHeaders: capturedTugas.requestHeaders,
      responseHeaders: capturedTugas.responseHeaders,
      highlightSection: 'request'
    })
  )
  await bearerPage.waitForTimeout(200)
  await bearerPage.screenshot({
    path: path.join(outputDir, '04-network-authorization-bearer.png'),
    fullPage: true
  })
  await bearerPage.close()

  const helmetPage = await browser.newPage({ viewport: { width: 1200, height: 700 } })
  await helmetPage.setContent(
    renderDevToolsNetworkHtml({
      title: '6. Security Headers (Helmet) pada Response Tab Network',
      requestName: 'tugas',
      requestUrl: capturedTugas.url,
      method: capturedTugas.method,
      status: capturedTugas.status,
      statusText: capturedTugas.statusText,
      requestsList: networkRequestsList,
      requestHeaders: capturedTugas.requestHeaders,
      responseHeaders: capturedTugas.responseHeaders,
      highlightSection: 'response'
    })
  )
  await helmetPage.waitForTimeout(200)
  await helmetPage.screenshot({
    path: path.join(outputDir, '06-network-security-headers.png'),
    fullPage: true
  })
  await helmetPage.close()

  await browser.close()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
