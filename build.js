'use strict';

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const esbuild = require('esbuild');

const ROOT = __dirname;
const RAW = 'https://raw.githubusercontent.com/futao6206/getjob-net-apply/main/dist/getjob-net-apply.user.js';
// vendor/pdfjs 所在的提交。文件一改，这里的提交号和哈希都要换成新的，否则外链对不上。
const PDFJS_COMMIT = '5cf616cc65a9c25e073b3a4ef50507930a8a53e2';
const PDFJS_SHA256 = {
  'vendor/pdfjs/pdf.worker.min.mjs': 'G6oYRMicgKWyeXyRbnWrKSVL5G2OnLU8tjZNeq2EvjY=',
  'vendor/pdfjs/pdf.min.mjs': 'J/wqBXoA+SpDNK0G4X29clmRKVTp+392QAvMpf0ZCpw=',
};

const HEADER = `// ==UserScript==
// @name         网申自动填写
// @namespace    https://github.com/futao6206/getjob-net-apply
// @version      1.1.1
// @description  在北森、大易、Moka、国聘等网申页，用本机简历填写报名表。免费，不代提交。
// @match        http://*/*
// @match        https://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @inject-into  page
// @license      MIT
// @downloadURL  ${RAW}
// @updateURL    ${RAW}
// ==/UserScript==
`;

function stripModuleExport(source) {
  return source
    .replace(/import\.meta\.url/g, '""')
    .replace(/import\.meta/g, '({})')
    .replace(/;export\{[^}]*\};?\s*$/, ';');
}

function wrapLazy(name, source) {
  return `globalThis.${name}=function(){\n${stripModuleExport(source)}\n};\n`;
}

function sha256(file) {
  const data = fs.readFileSync(path.join(ROOT, file));
  return crypto.createHash('sha256').update(data).digest('base64');
}

function pdfResourceUrl(file) {
  const hash = PDFJS_SHA256[file];
  if (sha256(file) !== hash) {
    throw new Error(`${file} 的内容和 ${PDFJS_COMMIT} 不一致，先更新提交号和哈希`);
  }
  return `https://cdn.jsdelivr.net/gh/futao6206/getjob-net-apply@${PDFJS_COMMIT}/${file}#sha256-${hash}`;
}

function greasyforkHeader() {
  const worker = pdfResourceUrl('vendor/pdfjs/pdf.worker.min.mjs');
  const lib = pdfResourceUrl('vendor/pdfjs/pdf.min.mjs');
  return `// ==UserScript==
// @name         网申自动填写
// @namespace    https://github.com/futao6206/getjob-net-apply
// @version      1.1.1
// @description  在北森、大易、Moka、国聘等网申页，用本机简历填写报名表。免费，不代提交。
// @match        http://*/*
// @match        https://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_getResourceText
// @grant        GM_addElement
// @resource     pdfWorker ${worker}
// @resource     pdfLib ${lib}
// @inject-into  page
// @license      MIT
// ==/UserScript==
`;
}

// 选择 PDF 时才把库注进页面。包一层函数，避免压缩库里的短变量落到网页上。
function greasyforkPreamble() {
  return `// pdf.js 4.10.38，Apache-2.0。Greasy Fork 不收压缩代码，所以不嵌进这个文件。
'use strict';

function gjPdfClassic(source) {
  return String(source || '')
    .replace(/import\\.meta\\.url/g, '""')
    .replace(/import\\.meta/g, '({})')
    .replace(/;export\\{[^}]*\\};?\\s*$/, ';');
}

function gjInjectPdf(name) {
  let source = '';
  try {
    if (typeof GM_getResourceText === 'function') source = GM_getResourceText(name);
  } catch (_) { /* 管理器没有把资源放出来 */ }
  const code = gjPdfClassic(source);
  if (!code) return;
  const text = '(function(){\\n' + code + '\\n})();';
  if (typeof GM_addElement === 'function') {
    GM_addElement('script', { textContent: text });
    return;
  }
  const el = document.createElement('script');
  el.textContent = text;
  (document.head || document.documentElement).appendChild(el);
}

globalThis.__gjLoadPdfWorker = function () {
  gjInjectPdf('pdfWorker');
};
globalThis.__gjLoadPdfLib = function () {
  gjInjectPdf('pdfLib');
};
`;
}

function assertClassicPdf(name, source) {
  const classic = `(function(){\n${stripModuleExport(source)}\n})();\n`;
  const file = path.join(os.tmpdir(), `gj-${name}.js`);
  fs.writeFileSync(file, classic);
  const checked = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  fs.unlinkSync(file);
  if (checked.status !== 0) {
    throw new Error(`${name} 去掉模块语法后不是合法脚本\n${checked.stderr || checked.stdout}`);
  }
}

function assertNotMinified(file, source) {
  const hit = source.split('\n').find((line) => line.length > 5000 && line.includes('function'));
  if (hit) throw new Error(`${file} 有超过 5000 字的函数行，Greasy Fork 会当成压缩代码`);
}

async function main() {
  const result = await esbuild.build({
    absWorkingDir: ROOT,
    entryPoints: [path.join(ROOT, 'src/panel.js')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    charset: 'utf8',
    minify: false,
    legalComments: 'none',
    write: false,
  });
  const worker = fs.readFileSync(path.join(ROOT, 'vendor/pdfjs/pdf.worker.min.mjs'), 'utf8');
  const lib = fs.readFileSync(path.join(ROOT, 'vendor/pdfjs/pdf.min.mjs'), 'utf8');
  assertClassicPdf('pdf.worker.min.mjs', worker);
  assertClassicPdf('pdf.min.mjs', lib);
  const app = result.outputFiles[0].text;
  const dist = path.join(ROOT, 'dist');
  fs.mkdirSync(dist, { recursive: true });

  const bundled = `${HEADER}\n${wrapLazy('__gjLoadPdfWorker', worker)}${wrapLazy('__gjLoadPdfLib', lib)}${app}\n`;
  const bundledFile = path.join(dist, 'getjob-net-apply.user.js');
  fs.writeFileSync(bundledFile, bundled);

  const greasy = `${greasyforkHeader()}\n${greasyforkPreamble()}\n${app}\n`;
  const greasyFile = path.join(dist, 'getjob-net-apply.greasyfork.user.js');
  assertNotMinified(greasyFile, greasy);
  fs.writeFileSync(greasyFile, greasy);
  console.log(`wrote ${bundledFile} (${bundled.length} bytes)`);
  console.log(`wrote ${greasyFile} (${greasy.length} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
