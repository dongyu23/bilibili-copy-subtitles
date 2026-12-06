// 性能根因回归：设置缓存、ASR 字节预算、字幕淘汰、内存字节帽、会话断点
// 运行：node perf-regression.test.js
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(process.env.BCS_SCRIPT
  || path.join(__dirname, 'bilibili-copy-subtitles.user.js'), 'utf8');

function extractFn(name) {
  const at = src.indexOf('function ' + name + '(');
  if (at < 0) throw new Error('未找到函数: ' + name);
  const start = src.slice(at - 6, at) === 'async ' ? at - 6 : at;
  const paren = src.indexOf(')', at);
  const bodyStart = src.indexOf('{', paren);
  let depth = 0;
  for (let i = bodyStart; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  throw new Error('函数体未闭合: ' + name);
}

function makeStorage() {
  const map = new Map();
  return {
    map,
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
  };
}

let pass = 0;
let fail = 0;
function t(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? '  ✅ ' : '  ❌ ') + name
    + (ok ? '' : `\n       got : ${JSON.stringify(got)}\n       want: ${JSON.stringify(want)}`));
  ok ? pass++ : fail++;
}

console.log('--- 启动时序 ---');
t('脚本在 document-start 执行', /@run-at\s+document-start/.test(src), true);
t('时间戳定位早于 UI 初始化', src.indexOf('installUrlTimestampSeek();') < src.indexOf('function initUi()'), true);

console.log('--- 设置读取缓存 ---');
{
  let gmReads = 0;
  const getCommentCopyEnabled = new Function('GM_getValue', 'COMMENT_COPY_SETTING',
    'let commentCopyEnabledCache = null;\n' + extractFn('getCommentCopyEnabled')
    + '\nreturn getCommentCopyEnabled;')(
    () => { gmReads++; return false; }, 'comment-setting');
  t('评论开关首次读取', getCommentCopyEnabled(), false);
  t('评论开关第二次读取', getCommentCopyEnabled(), false);
  t('评论开关只穿一次 GM 桥', gmReads, 1);
}
{
  let gmReads = 0;
  const options = [{ value: 0 }, { value: 3600000 }];
  const getCacheTtlMs = new Function('GM_getValue', 'CACHE_TTL_SETTING', 'CACHE_TTL_OPTIONS',
    'let cacheTtlMsCache = null;\n' + extractFn('getCacheTtlMs')
    + '\nreturn getCacheTtlMs;')(
    () => { gmReads++; return 3600000; }, 'ttl-setting', options);
  t('TTL 首次读取', getCacheTtlMs(), 3600000);
  t('TTL 第二次读取', getCacheTtlMs(), 3600000);
  t('TTL 只穿一次 GM 桥', gmReads, 1);
}

console.log('\n--- ASR 字节预算 ---');
(async () => {
  for (const [budget, expectedMax] of [[15, 1], [25, 2]]) {
    let active = 0;
    let maxActive = 0;
    const mapWithBudget = new Function('ASR_CONCURRENCY', 'setTimeout',
      extractFn('mapWithBudget') + '\nreturn mapWithBudget;')(2, setTimeout);
    const iter = (async function* () {
      for (let i = 0; i < 5; i++) yield { total: 10, materialize: () => new Uint8Array(10) };
    })();
    const out = await mapWithBudget(iter, async item => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise(resolve => setTimeout(resolve, 5));
      active--;
      return item.total;
    }, budget);
    t(`预算 ${budget} 时输出完整`, out, [10, 10, 10, 10, 10]);
    t(`预算 ${budget} 时并发受控`, maxActive, expectedMax);
  }

  console.log('\n--- Range 防整文件误下载 ---');
  {
    const makeRange = (status, headers) => new Function('GM_xmlhttpRequest', 'fetch',
      'describeRequestError', 'URL', 'console',
      'let gmRangeUsable = true;\n' + extractFn('gmRangeRequest') + '\nreturn gmRangeRequest;')(
      options => options.onload({ status, responseHeaders: headers, response: new ArrayBuffer(8) }),
      async () => ({ status: 200, ok: true, headers: { get: () => '' }, arrayBuffer: async () => new ArrayBuffer(8) }),
      error => error, URL, { warn() {} });
    let rejected = '';
    try { await makeRange(200, '')('https://api.bilibili.com/x/player/playurl', 0, 1023); }
    catch (error) { rejected = error.message; }
    t('CDN 返回 200 时拒绝整文件', rejected.includes('206'), true);
    const ok = await makeRange(206, 'bytes 0-7/100')('https://api.bilibili.com/x/player/playurl', 0, 7);
    t('合法 206 正常返回', [ok.bytes.length, ok.total], [8, 100]);
  }
})().then(() => {
  console.log('\n--- 字幕行淘汰不走 GM ---');
  {
    const storage = makeStorage();
    let gmDeletes = 0;
    const memoryCache = new Map();
    const pruneSubtitleLinesCache = new Function(
      'sessionStorage', 'memoryCache', 'GM_deleteValue',
      'SUBTITLE_LINES_INDEX_KEY', 'SUBTITLE_LINES_MAX_ENTRIES',
      'const deleteMemoryCache = key => memoryCache.delete(key);\n'
      + extractFn('pruneSubtitleLinesCache') + '\nreturn pruneSubtitleLinesCache;')(
      storage, memoryCache, () => { gmDeletes++; },
      'video-subtitle-lines-v1:__order__', 2);
    storage.setItem('video-subtitle-lines-v1:a', 'a');
    storage.setItem('video-subtitle-lines-v1:b', 'b');
    storage.setItem('video-subtitle-lines-v1:c', 'c');
    pruneSubtitleLinesCache('video-subtitle-lines-v1:a');
    pruneSubtitleLinesCache('video-subtitle-lines-v1:b');
    pruneSubtitleLinesCache('video-subtitle-lines-v1:c');
    t('字幕行淘汰不调用 GM_deleteValue', gmDeletes, 0);
    t('字幕行仍受条目帽约束', storage.map.has('video-subtitle-lines-v1:a'), false);
    t('最新字幕行保留', storage.map.has('video-subtitle-lines-v1:c'), true);
  }

  console.log('\n--- 内存字节帽 ---');
  {
    const start = src.indexOf('  const MEMORY_CACHE_MAX =');
    const end = src.indexOf('  const playerApiUrls =', start);
    if (start < 0 || end < 0) throw new Error('未找到内存缓存实现');
    const api = new Function(src.slice(start, end)
      + '\nreturn { setMemoryCache, has: k => memoryCache.has(k), total: () => memoryCacheTotalBytes, max: MEMORY_CACHE_MAX_BYTES };')();
    api.setMemoryCache('a', { value: 'a' }, 10 * 1024 * 1024);
    api.setMemoryCache('b', { value: 'b' }, 10 * 1024 * 1024);
    t('超字节预算时淘汰最旧条目', api.has('a'), false);
    t('最新条目保留', api.has('b'), true);
    t('总字节不超过预算', api.total() <= api.max, true);
  }

  console.log('\n--- 断点使用会话存储 ---');
  {
    const storage = makeStorage();
    let gmCalls = 0;
    const names = ['checkpointKey', 'loadCheckpointOrder', 'saveCheckpointOrder',
      'evictOldestCheckpoints', 'readCheckpoint', 'writeCheckpoint'];
    const api = new Function('sessionStorage', 'GM_getValue', 'GM_setValue',
      'CHECKPOINT_PREFIX', 'CHECKPOINT_MAX_AGE_MS', 'CHECKPOINT_INDEX_KEY',
      'CHECKPOINT_MAX_ENTRIES', 'serializedSizeBytes',
      'let checkpointOrderCache = null;\n' + names.map(extractFn).join('\n')
      + `\nreturn { writeCheckpoint, readCheckpoint, checkpointKey, storage: () => checkpointOrderCache };`)(
      storage,
      () => { gmCalls++; return ''; },
      () => { gmCalls++; },
      'asr-checkpoint-v2:', 7 * 24 * 3600 * 1000, 'asr-checkpoint-v2:__order__', 128,
      str => str.length * 2);
    const key = api.checkpointKey('BV1:c1', 'full', 0, 1);
    api.writeCheckpoint(key, '识别文本');
    t('断点写入 sessionStorage', storage.map.has(key), true);
    t('断点可读回', api.readCheckpoint(key), '识别文本');
    t('断点路径不调用 GM', gmCalls, 0);
    t('断点顺序索引已更新', api.storage(), [key]);
  }

  console.log(`\n结果: ${pass} 通过, ${fail} 失败`);
  process.exit(fail ? 1 : 0);
}).catch(error => {
  console.error(error);
  process.exit(1);
});
