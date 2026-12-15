// v2.12.2：禁止向 B 站 Vue / Shadow DOM 受管节点注入自定义 DOM，避免整页重建。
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

console.log('--- DOM injection safety ---');

test('跨集入口只挂到脚本 controls 容器', () => {
  const code = extractFunction('mountEpisodeButton');
  assert(code.includes('document.getElementById(CONTROLS_ID)'));
  assert(code.includes('controls.appendChild(button)'));
  assert(!code.includes('.video-pod .header-top'));
});

test('评论入口只挂到脚本 controls 容器', () => {
  const code = extractFunction('mountCommentButtons');
  assert(code.includes('document.getElementById(CONTROLS_ID)'));
  assert(code.includes('controls.appendChild(commentEntrySingleton)'));
  assert(!code.includes('bili-comments-header-renderer'));
  assert(!code.includes("querySelector('#navbar')"));
});

test('不再向 B 站评论 Shadow DOM 注入 style', () => {
  const code = extractFunction('buildCommentEntry');
  assert(!code.includes('headerShadow'));
  assert(!code.includes('appendChild(style)'));
});

test('评论区入口使用脚本控件容器判断挂载状态', () => {
  const code = extractFunction('mountCommentButtons');
  assert(code.includes('attached.parentElement?.id === CONTROLS_ID'));
});

console.log(`\n${passed} 组断言全部通过`);
