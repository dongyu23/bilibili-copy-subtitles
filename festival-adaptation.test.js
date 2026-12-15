// v2.12.0 festival 页适配与回归测试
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

test('主世界安装标记防止重复初始化', () => {
  assert(src.includes('hostWindow.__biliCopySubtitlesInstalled'));
  assert(src.includes('if (hostWindow.__biliCopySubtitlesInstalled) return;'));
});

test('现有巡检会补挂被重渲染摘掉的控件', () => {
  assert(src.includes('try { mountButton(); } catch (_)'));
});

test('festival 顶栏守护存在且只在 festival 生效', () => {
  assert(src.includes("location.pathname.startsWith('/festival/')"));
  assert(src.includes("header.style.setProperty('display', 'block', 'important')"));
  assert(src.includes("header.style.setProperty('visibility', 'visible', 'important')"));
  assert(src.includes("header.style.setProperty('opacity', '1', 'important')"));
});

console.log(`\n${passed} 组断言全部通过`);
