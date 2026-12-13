// 浏览器 AI 可读字幕节点：复用现有字幕/ASR 缓存，不新增请求或定时器。
// 运行：node ai-subtitle-dom.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const SCRIPT = process.env.BCS_SCRIPT
  || path.join(__dirname, 'bilibili-copy-subtitles.user.js');
const src = fs.readFileSync(SCRIPT, 'utf8');

function extract(name) {
  const markers = [`async function ${name}(`, `function ${name}(`];
  let at = -1;
  for (const marker of markers) {
    at = src.indexOf(marker);
    if (at >= 0) break;
  }
  assert(at >= 0, `未找到函数 ${name}`);
  const sigEnd = src.indexOf(')', at);
  const bodyStart = src.indexOf('{', sigEnd);
  let depth = 0;
  for (let i = bodyStart; i < src.length; i += 1) {
    if (src[i] === '{') depth += 1;
    else if (src[i] === '}') {
      depth -= 1;
      if (depth === 0) return src.slice(at, i + 1);
    }
  }
  throw new Error(`函数体未闭合 ${name}`);
}

class FakeElement {
  constructor(tagName = 'div') {
    this.tagName = tagName;
    this.dataset = {};
    this.style = { cssText: '' };
    this.children = [];
    this.parentNode = null;
    this._text = '';
  }
  set textContent(value) {
    this._text = String(value);
    this.children = [];
  }
  get textContent() {
    return this._text + this.children.map(child => child.textContent).join('');
  }
  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  remove() {
    if (!this.parentNode) return;
    this.parentNode.children = this.parentNode.children.filter(child => child !== this);
    this.parentNode = null;
  }
}

function createHarness({ pathname = '/video/BV1TEST', cached = {}, fetchedLines = null, storageKeys = [] } = {}) {
  const body = new FakeElement('body');
  const select = new FakeElement('select');
  select.value = 'auto';
  const document = {
    body,
    getElementById(id) {
      if (id === 'bili-copy-all-subtitles-language') return select;
      const walk = node => {
        if (node.id === id) return node;
        for (const child of node.children) {
          const found = walk(child);
          if (found) return found;
        }
        return null;
      };
      return walk(body);
    },
    createElement(tag) { return new FakeElement(tag); },
  };
  const sessionStorage = {};
  for (const key of storageKeys) sessionStorage[key] = '';
  const context = vm.createContext({
    console,
    document,
    sessionStorage,
    location: { pathname },
    site: 'bilibili',
    AI_SUBTITLE_HOST_ID: 'bili-ai-readable-subtitle',
    AI_SUBTITLE_PATH_RE: /\/video\/|\/list\/|\/bangumi\/play\/|\/medialist\/play\//,
    SELECT_ID: 'bili-copy-all-subtitles-language',
    SUBTITLE_LINES_PREFIX: 'video-subtitle-lines-v1:',
    BODY_CACHE_PREFIX: 'video-subtitles-body-v6:',
    currentVideo: { site: 'bilibili', bvid: 'BV1TEST', aid: 1, cid: 100 },
    resolveCurrentVideo() { return context.currentVideo; },
    readCache(prefix, key) { return cached[prefix + key]; },
    normalizeSubtitleLines(value) { return Array.isArray(value) ? value : []; },
    normalizeSubtitle(lines) { return lines.map(line => line.content).join(' '); },
    writeCache() {},
    pruneSubtitleLinesCache() {},
    encodeSubtitleLines(lines) { return lines; },
    fetchSubtitleMeta: async () => [{ lan: 'zh-CN', subtitle_url: 'https://example.test/sub.json' }],
    chooseSubtitle: subtitles => subtitles[0],
    fetchSubtitleBodyFresh: async () => fetchedLines,
  });
  vm.runInContext(`
    let aiSubtitleCacheAttemptKey = '';
    ${extract('videoCacheKey')}
    ${extract('clearAiSubtitleDom')}
    ${extract('publishAiSubtitle')}
    ${extract('findCachedPlatformLines')}
    ${extract('hydrateAiSubtitleFromCache')}
    ${extract('loadSubtitleLines')}
  `, context);
  return { context, body, document, select };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✅ ${name}`);
}

console.log('--- AI 可读字幕 DOM ---');

test('B站字幕写成完整纯文本并带来源/视频标识', () => {
  const { context, document } = createHarness();
  assert.strictEqual(context.publishAiSubtitle(context.currentVideo, '第一句 第二句', 'platform'), true);
  const host = document.getElementById('bili-ai-readable-subtitle');
  assert(host);
  assert(host.textContent.includes('来源：B站原有字幕'));
  assert(host.textContent.includes('视频标识：BV1TEST:100'));
  assert(host.textContent.endsWith('第一句 第二句'));
});

test('语音识别结果走同一出口并标记来源', () => {
  const { context, document } = createHarness();
  context.publishAiSubtitle(context.currentVideo, '识别文本', 'asr');
  const host = document.getElementById('bili-ai-readable-subtitle');
  assert(host.textContent.includes('来源：语音识别字幕'));
  assert(host.textContent.includes('识别文本'));
});

test('节点视觉离屏但保持 DOM 可见属性', () => {
  const { context, document } = createHarness();
  context.publishAiSubtitle(context.currentVideo, '文本', 'platform');
  const css = document.getElementById('bili-ai-readable-subtitle').style.cssText;
  assert(css.includes('left:-10000px'));
  assert(css.includes('display:block'));
  assert(css.includes('visibility:visible'));
  assert(css.includes('opacity:1'));
  assert(!/display:none|visibility:hidden|opacity:0|aria-hidden/.test(css));
});

test('重复发布复用单例节点，不累积 DOM', () => {
  const { context, document, body } = createHarness();
  context.publishAiSubtitle(context.currentVideo, '第一版', 'platform');
  context.publishAiSubtitle(context.currentVideo, '第二版', 'platform');
  assert.strictEqual(body.children.length, 1);
  assert.strictEqual(document.getElementById('bili-ai-readable-subtitle').textContent.endsWith('第二版'), true);
});

test('异步旧视频结果不会覆盖当前视频', () => {
  const { context, document } = createHarness();
  context.publishAiSubtitle(context.currentVideo, '当前视频字幕', 'platform');
  const before = document.getElementById('bili-ai-readable-subtitle').textContent;
  const oldVideo = { site: 'bilibili', bvid: 'BV1OLD', aid: 2, cid: 200 };
  assert.strictEqual(context.publishAiSubtitle(oldVideo, '旧视频字幕', 'platform'), false);
  assert.strictEqual(document.getElementById('bili-ai-readable-subtitle').textContent, before);
});

test('字幕文本按 textContent 写入，不解释 HTML', () => {
  const { context, document } = createHarness();
  const payload = '<img src=x onerror=alert(1)> & 正文';
  context.publishAiSubtitle(context.currentVideo, payload, 'platform');
  const host = document.getElementById('bili-ai-readable-subtitle');
  assert(host.textContent.includes(payload));
  assert.strictEqual(host.children.length, 0);
});

test('刷新后优先从平台字幕缓存恢复', () => {
  const key = 'BV1TEST:100:auto';
  const { context, document } = createHarness({
    cached: { ['video-subtitle-lines-v1:' + key]: [{ content: '缓存字幕' }] },
  });
  context.hydrateAiSubtitleFromCache();
  assert(document.getElementById('bili-ai-readable-subtitle').textContent.includes('缓存字幕'));
});

test('刷新后可恢复非默认语言字幕缓存', () => {
  const storageKey = 'video-subtitle-lines-v1:BV1TEST:100:en-US';
  const { context, document } = createHarness({
    storageKeys: [storageKey],
    cached: { [storageKey]: [{ content: 'English cached subtitle' }] },
  });
  context.hydrateAiSubtitleFromCache();
  const text = document.getElementById('bili-ai-readable-subtitle').textContent;
  assert(text.includes('English cached subtitle'));
});

test('SPA 切到无缓存视频时移除上一集字幕', () => {
  const { context, document } = createHarness();
  context.publishAiSubtitle(context.currentVideo, '第一集字幕', 'platform');
  context.currentVideo = { site: 'bilibili', bvid: 'BV1TEST', aid: 1, cid: 200 };
  context.hydrateAiSubtitleFromCache();
  assert.strictEqual(document.getElementById('bili-ai-readable-subtitle'), null);
});

test('没有平台字幕时从 ASR 正文缓存恢复', () => {
  const { context, document } = createHarness({
    cached: { 'video-subtitles-body-v6:BV1TEST:100:asr-v3:full': '缓存识别文本' },
  });
  context.hydrateAiSubtitleFromCache();
  const text = document.getElementById('bili-ai-readable-subtitle').textContent;
  assert(text.includes('来源：语音识别字幕'));
  assert(text.includes('缓存识别文本'));
});

test('没有缓存时不创建空节点', () => {
  const { context, document } = createHarness();
  context.hydrateAiSubtitleFromCache();
  assert.strictEqual(document.getElementById('bili-ai-readable-subtitle'), null);
});

test('同一视频的巡检回填只尝试一次', () => {
  const { context } = createHarness();
  let reads = 0;
  context.readCache = () => { reads += 1; return null; };
  context.hydrateAiSubtitleFromCache();
  context.hydrateAiSubtitleFromCache();
  assert.strictEqual(reads, 3); // 一次平台 lines，一次 ASR lines，一次 ASR body
});

test('离开视频页时清除旧节点，避免首页读到旧字幕', () => {
  const { context, document } = createHarness();
  context.publishAiSubtitle(context.currentVideo, '字幕', 'platform');
  context.location.pathname = '/';
  context.hydrateAiSubtitleFromCache();
  assert.strictEqual(document.getElementById('bili-ai-readable-subtitle'), null);
});

test('loadSubtitleLines 命中缓存时自动发布', async () => {
  const { context, document } = createHarness({
    cached: { 'video-subtitle-lines-v1:BV1TEST:100:auto': [{ content: '平台字幕' }] },
  });
  const result = await context.loadSubtitleLines(context.currentVideo);
  assert.strictEqual(result.lines.length, 1);
  assert(document.getElementById('bili-ai-readable-subtitle').textContent.includes('平台字幕'));
});

test('loadSubtitleLines 新获取时自动发布', async () => {
  const { context, document } = createHarness({ fetchedLines: [{ content: '新字幕' }] });
  await context.loadSubtitleLines(context.currentVideo);
  assert(document.getElementById('bili-ai-readable-subtitle').textContent.includes('新字幕'));
});

test('跨集复制可把选定语言传入现有字幕链路', async () => {
  const storageKey = 'video-subtitle-lines-v1:BV1TEST:100:en-US';
  const { context, document } = createHarness({
    cached: { [storageKey]: [{ content: 'Selected language' }] },
  });
  const result = await context.loadSubtitleLines(context.currentVideo, 'en-US');
  assert.strictEqual(result.lang, 'en-US');
  assert(document.getElementById('bili-ai-readable-subtitle').textContent.includes('Selected language'));
});

test('ASR 章节模式不会覆盖完整字幕节点', () => {
  const start = src.indexOf('async function copyAllSubtitles()');
  const end = src.indexOf('async function copyTingwuTranscript()', start);
  const block = src.slice(start, end);
  assert(block.includes("if (selection.mode === 'full') publishAiSubtitle(video, text, 'asr');"));
});

test('AI 输出模块本身不含请求、定时器或 Observer', () => {
  const start = src.indexOf('// ===== 浏览器 AI 可读字幕');
  const end = src.indexOf('// ===== 字幕元数据 =====', start);
  const block = src.slice(start, end);
  assert(!/\bfetch\s*\(|setInterval\s*\(|MutationObserver\s*\(/.test(block));
});

console.log(`\n${passed} 项测试全部通过。`);
