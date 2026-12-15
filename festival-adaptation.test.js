// v2.12.1 festival 页适配与回归测试
// 运行：node festival-adaptation.test.js
const assert = require('assert');
const fs = require('fs');

const SCRIPT = process.env.BCS_SCRIPT
  || `${__dirname}/bilibili-copy-subtitles.user.js`;
const src = fs.readFileSync(SCRIPT, 'utf8');

function extractFunction(name) {
  const at = src.indexOf(`function ${name}(`);
  assert(at >= 0, `未找到函数: ${name}`);
  const start = src.slice(at - 6, at) === 'async ' ? at - 6 : at;
  const paren = src.indexOf(')', at);
  let depth = 0;
  let end = -1;
  for (let i = src.indexOf('{', paren); i < src.length; i += 1) {
    if (src[i] === '{') depth += 1;
    else if (src[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  assert(end > start, `函数提取不完整: ${name}`);
  return src.slice(start, end);
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✅ ${name}`);
}

console.log('--- festival adaptation ---');

test('元数据匹配 festival 活动页', () => {
  assert(src.includes('// @match        https://www.bilibili.com/festival/*'));
});

test('统一视频路径正则包含 festival', () => {
  const m = src.match(/const BILIBILI_VIDEO_PATH_RE = \/(.+?)\/;/);
  assert(m, '未找到 BILIBILI_VIDEO_PATH_RE');
  const re = new RegExp(m[1]);
  assert(re.test('/festival/27kaoyanshangan'));
  assert(re.test('/video/BV1h84y1C7vW/'));
  assert(re.test('/bangumi/play/ep123'));
});

test('festival 页从查询参数和 videoInfo 读取 BV/aid/cid', () => {
  const code = extractFunction('getIdFromPage');
  const location = {
    pathname: '/festival/27kaoyanshangan',
    href: 'https://www.bilibili.com/festival/27kaoyanshangan?bvid=BV1BBsc6YEGj',
  };
  const state = {
    videoInfo: {
      aid: 117624927290551,
      bvid: 'BV1BBsc6YEGj',
      cid: 43648942682,
      pages: [{ cid: 43648942682, page: 1 }],
    },
  };
  const unsafeWindowOrWindow = () => ({ __INITIAL_STATE__: state });
  const fn = eval(`(${code})`);
  const result = fn();
  assert.deepStrictEqual(result, {
    bvid: 'BV1BBsc6YEGj',
    aid: 117624927290551,
    cid: 43648942682,
  });
});

test('普通视频页读取逻辑保持兼容', () => {
  const code = extractFunction('getIdFromPage');
  const location = {
    pathname: '/video/BV1h84y1C7vW/',
    href: 'https://www.bilibili.com/video/BV1h84y1C7vW/',
  };
  const state = {
    videoData: {
      aid: 605443608,
      bvid: 'BV1h84y1C7vW',
      cid: 901300866,
      pages: [{ cid: 901300866, page: 1 }],
    },
  };
  const unsafeWindowOrWindow = () => ({ __INITIAL_STATE__: state });
  const fn = eval(`(${code})`);
  assert.deepStrictEqual(fn(), {
    bvid: 'BV1h84y1C7vW',
    aid: 605443608,
    cid: 901300866,
  });
});

test('sessionStorage 标记防止跨隔离世界重复初始化', () => {
  assert(src.includes('hostWindow.__biliCopySubtitlesInstalled'));
  assert(src.includes("sessionStorage.getItem(installMarkerKey) === '1'"));
  assert(src.includes("sessionStorage.setItem(installMarkerKey, '1')"));
  assert(src.includes('if (alreadyInstalled || hostWindow.__biliCopySubtitlesInstalled) return;'));
});

test('现有巡检会补挂被重渲染摘掉的控件', () => {
  assert(src.includes('try { mountButton(); } catch (_)'));
});

test('festival 只拦截自动 scrollTo(0,273)，其他滚动透传', () => {
  const code = extractFunction('installFestivalPlayerGuards');
  const calls = [];
  const pageWindow = {
    scrollTo: (...args) => calls.push(args),
    nano: null,
    setInterval: () => 1,
    clearInterval: () => {},
  };
  const site = 'bilibili';
  const location = { pathname: '/festival/27kaoyanshangan' };
  const unsafeWindowOrWindow = () => pageWindow;
  eval(`(${code})`)();
  pageWindow.scrollTo(0, 273);
  pageWindow.scrollTo(0, 100);
  pageWindow.scrollTo({ top: 273, left: 0 });
  pageWindow.scrollTo({ top: 100 });
  assert.deepStrictEqual(calls, [[0, 100], [{ top: 100 }]]);
});

test('同视频冗余 reload 被跳过，不同视频仍透传', () => {
  const code = extractFunction('installFestivalPlayerGuards');
  const reloadCalls = [];
  const player = {
    getManifest: () => ({ aid: 1, cid: 2, bvid: 'BV1' }),
    reload: function (...args) {
      reloadCalls.push(args);
      return 'original-reload-result';
    },
  };
  const pageWindow = {
    scrollTo: () => {},
    nano: null,
    setInterval: () => 1,
    clearInterval: () => {},
  };
  const site = 'bilibili';
  const location = { pathname: '/festival/27kaoyanshangan' };
  const unsafeWindowOrWindow = () => pageWindow;
  eval(`(${code})`)();
  pageWindow.nano = { createPlayer: () => player };
  assert.strictEqual(pageWindow.nano.createPlayer({}), player);
  const sameResult = player.reload({ aid: 1, cid: 2, bvid: 'BV1' });
  assert.strictEqual(typeof sameResult.then, 'function');
  assert.strictEqual(reloadCalls.length, 0);
  const differentResult = player.reload({ aid: 1, cid: 3, bvid: 'BV1' });
  assert.strictEqual(differentResult, 'original-reload-result');
  assert.strictEqual(reloadCalls.length, 1);
  player.getManifest = () => null;
  pageWindow.__INITIAL_STATE__ = { videoInfo: { aid: 1, cid: 2, bvid: 'BV1' } };
  player.reload({ aid: 1, cid: 2, bvid: 'BV1' });
  assert.strictEqual(reloadCalls.length, 1);
});

console.log(`\n${passed} 组断言全部通过`);
