// 字幕时间戳解析、播放器 seek 与 URL 时间戳定位回归测试
// 运行：node subtitle-seek.test.js
const fs = require('fs');
const path = require('path');

const SCRIPT = process.env.BCS_SCRIPT
  || path.join(__dirname, 'bilibili-copy-subtitles.user.js');
const src = fs.readFileSync(SCRIPT, 'utf8');

function extract(name) {
  const at = src.indexOf('function ' + name + '(');
  if (at < 0) throw new Error('未找到函数: ' + name);
  const paren = src.indexOf(')', at);
  const bodyStart = src.indexOf('{', paren);
  let depth = 0;
  for (let i = bodyStart; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) return src.slice(at, i + 1);
    }
  }
  throw new Error('函数体未闭合: ' + name);
}

const FUNCTION_NAMES = [
  'getBilibiliPlayer',
  'findVisibleVideo',
  'getActiveVideoElement',
  'getPlayerCurrentTime',
  'clampSeekTarget',
  'seekActivePlayerOnce',
  'seekPlayer',
  'parseTimestampValue',
  'getUrlTimestamp',
  'cancelUrlTimestampSeek',
  'scheduleUrlTimestampTick',
  'tickUrlTimestampSeek',
  'scheduleUrlTimestampSeek',
  'installUrlTimestampSeek',
];

function makeHarness(options = {}) {
  let currentPlayer = options.player || null;
  let currentVideo = options.video || null;
  let now = options.now || 1000;
  let timerId = 0;
  const timers = new Map();
  const listeners = new Map();
  const location = { href: options.href || 'https://www.bilibili.com/video/BV1xx/' };
  Object.defineProperties(location, {
    pathname: { get: () => new URL(location.href).pathname },
    search: { get: () => new URL(location.href).search },
    hash: { get: () => new URL(location.href).hash },
  });
  const document = {
    querySelectorAll(selector) {
      return selector === 'video' && currentVideo ? [currentVideo] : [];
    },
  };
  const window = {
    setTimeout(fn) {
      const id = ++timerId;
      timers.set(id, fn);
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
  };
  const history = {
    pushState() {},
    replaceState() {},
  };
  const context = {
    window,
    document,
    history,
    location,
    unsafeWindowOrWindow: () => ({ player: currentPlayer }),
    Date: { now: () => now },
    URL,
    Number,
    Math,
  };
  const code = `let seekRequestSeq = 0;
let seekRetryTimer = 0;
let activeVideoCache = null;
let urlTimestampHandledKey = '';
let urlTimestampState = null;
let urlTimestampCacheHref = '';
let urlTimestampCache = null;
${FUNCTION_NAMES.map(extract).join('\n')}
return { ${FUNCTION_NAMES.join(', ')}, getUrlTimestampState: () => urlTimestampState };`;
  const api = new Function(...Object.keys(context), code)(...Object.values(context));
  return {
    ...api,
    history,
    setPlayer(player) { currentPlayer = player; },
    setVideo(video) { currentVideo = video; },
    setHref(href) { location.href = href; },
    advance(ms) { now += ms; },
    flushOne() {
      const first = timers.entries().next().value;
      if (!first) return false;
      timers.delete(first[0]);
      first[1]();
      return true;
    },
    flushAll(limit = 100) {
      let n = 0;
      while (timers.size && n++ < limit) this.flushOne();
      return n;
    },
    emit(type) {
      for (const fn of [...(listeners.get(type) || [])]) fn();
    },
    listenerCount(type) { return listeners.get(type)?.size || 0; },
    timerCount() { return timers.size; },
    getState() { return api.getUrlTimestampState(); },
  };
}

function makeVideo(overrides = {}) {
  return {
    currentTime: 0,
    duration: 100,
    readyState: 1,
    offsetWidth: 640,
    offsetHeight: 360,
    getClientRects() { return [{}]; },
    ...overrides,
  };
}

function makePlayer(video, overrides = {}) {
  return {
    mediaElement: () => video,
    getCurrentTime: () => video.currentTime,
    getDuration: () => video.duration,
    seek(seconds) { video.currentTime = seconds; },
    ...overrides,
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

console.log('--- parseTimestampValue ---');
const parseTimestampValue = new Function(extract('parseTimestampValue') + '\nreturn parseTimestampValue;')();
t('秒数', parseTimestampValue('90'), 90);
t('小数秒', parseTimestampValue('90.5'), 90.5);
t('分:秒', parseTimestampValue('01:30'), 90);
t('时:分:秒', parseTimestampValue('1:02:03'), 3723);
t('首尾空白', parseTimestampValue(' 2:03 '), 123);
t('非法文本', parseTimestampValue('abc'), null);
t('分钟越界', parseTimestampValue('1:60'), null);
t('负数', parseTimestampValue('-1'), null);
t('段数过多', parseTimestampValue('1:2:3:4'), null);
t('空值', parseTimestampValue(''), null);

console.log('\n--- getUrlTimestamp ---');
{
  const h = makeHarness({ href: 'https://www.bilibili.com/video/BV1xx/?p=2&t=01:30' });
  t('query t= 解析为秒', h.getUrlTimestamp().seconds, 90);
  h.setHref('https://www.bilibili.com/video/BV1xx/#t=1:02:03');
  t('hash #t= 解析为秒', h.getUrlTimestamp().seconds, 3723);
  h.setHref('https://www.bilibili.com/video/BV1xx/?t=bad#t=42');
  t('query 无效时回退 hash', h.getUrlTimestamp().seconds, 42);
  h.setHref('https://www.bilibili.com/video/BV1xx/');
  t('无时间戳返回 null', h.getUrlTimestamp(), null);
}

console.log('\n--- seekActivePlayerOnce ---');
{
  const video = makeVideo();
  let playerSeeks = 0;
  const player = makePlayer(video, { seek(seconds) { playerSeeks++; video.currentTime = seconds; } });
  const h = makeHarness({ player, video });
  t('优先调用 player.seek', h.seekActivePlayerOnce(60), true);
  t('player.seek 收到秒数', playerSeeks, 1);
  t('player.seek 更新进度', video.currentTime, 60);
}
{
  const video = makeVideo();
  const h = makeHarness({ video, player: makePlayer(video, { getDuration: () => 101 }) });
  t('超出时长仍返回成功', h.seekActivePlayerOnce(120), true);
  t('超出时长定位到结尾前 1 秒', video.currentTime, 99);
  h.seekActivePlayerOnce(100);
  t('正好结尾也避开 ended 状态', video.currentTime, 99);
}
{
  const video = makeVideo();
  const player = makePlayer(video, { seek() { throw new Error('not ready'); } });
  const h = makeHarness({ player, video });
  t('player.seek 抛错时回退 video', h.seekActivePlayerOnce(42), true);
  t('video.currentTime 已更新', video.currentTime, 42);
}
{
  const video = makeVideo({ readyState: 0, duration: NaN });
  const h = makeHarness({ video });
  t('无元数据时延迟定位', h.seekActivePlayerOnce(42), false);
}

console.log('\n--- seekPlayer 重试 ---');
{
  const video = makeVideo({ readyState: 0, duration: NaN });
  const h = makeHarness({ video });
  t('首次未就绪返回 false', h.seekPlayer(42), false);
  t('已安排重试', h.timerCount(), 1);
  video.readyState = 1;
  video.duration = 100;
  h.flushAll();
  t('元数据就绪后完成定位', video.currentTime, 42);
}

console.log('\n--- URL 时间戳定位 ---');
{
  const video = makeVideo();
  const h = makeHarness({ href: 'https://www.bilibili.com/video/BV1xx/?t=60' });
  h.scheduleUrlTimestampSeek();
  t('播放器未出现时等待', h.timerCount(), 1);
  h.setPlayer(makePlayer(video));
  h.flushAll();
  t('播放器出现后定位到 60 秒', video.currentTime, 60);
  video.currentTime = 65; // 模拟正常播放继续向前
  h.advance(3000);
  h.flushAll();
  t('稳定后停止轮询', h.getState(), null);
}
{
  const video = makeVideo();
  const h = makeHarness({
    href: 'https://www.bilibili.com/video/BV1xx/?t=120',
    player: makePlayer(video),
  });
  h.scheduleUrlTimestampSeek();
  t('URL 时间戳越界时定位到结尾前 1 秒', video.currentTime, 99);
  video.currentTime = 100;
  video.ended = true;
  h.flushOne();
  t('播放器晚重置到结尾时再次纠正', video.currentTime, 99);
}
{
  const video = makeVideo();
  const h = makeHarness({
    href: 'https://www.bilibili.com/video/BV1xx/?t=60',
    player: makePlayer(video),
  });
  h.scheduleUrlTimestampSeek();
  t('已注册用户操作监听', h.listenerCount('pointerdown'), 1);
  h.emit('pointerdown');
  t('目标未到达前点播放不取消定位', h.getState() !== null, true);
  h.flushOne();
  h.emit('pointerdown');
  t('已经定位后用户可接管', h.getState(), null);
  t('取消后移除事件监听', h.listenerCount('pointerdown'), 0);
}
{
  const video = makeVideo();
  const h = makeHarness({
    href: 'https://www.bilibili.com/video/BV1xx/?t=75',
    player: makePlayer(video),
  });
  h.installUrlTimestampSeek();
  t('初始化即定位', video.currentTime, 75);
  h.setHref('https://www.bilibili.com/video/BV1xx/?t=90');
  h.history.pushState({}, '', '/video/BV1xx/?t=90');
  h.flushAll();
  t('SPA pushState 后重新定位', video.currentTime, 90);
}
{
  const video = makeVideo({ readyState: 0, duration: NaN });
  const h = makeHarness({ href: 'https://www.bilibili.com/video/BV1xx/?t=60' });
  h.scheduleUrlTimestampSeek();
  h.scheduleUrlTimestampTick(0);
  h.scheduleUrlTimestampTick(0);
  h.scheduleUrlTimestampTick(0);
  t('媒体事件与轮询共用同一个定时器', h.timerCount(), 1);
}

console.log(`\n结果: ${pass} 通过, ${fail} 失败`);
process.exit(fail ? 1 : 0);
