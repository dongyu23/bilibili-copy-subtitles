// ==UserScript==
// @name         一键复制视频全部字幕（B站 / YouTube / 视频号）
// @namespace    https://github.com/dongyu23/bilibili-copy-subtitles
// @version      2.12.1
// @description  v2.12.1 修复 B 站 festival 活动页重复 reload 与顶栏被自动滚动移出视口的问题，并增强防重复初始化；一键复制 Bilibili / YouTube / 微信视频号 / 通义听悟的纯文字内容，去除时间戳和字幕边界并保留正文标点；无字幕视频可回退到 StepFun 语音识别（视频号经元宝解析直链后整包送识别），支持上传本地音视频文件转文字，Key 图形化配置、端点与调试设置、识别进度、耗时统计与缓存留存时间。v2 新增章节选择、流式分段识别、断点续传与独立工作标签页隔离，超长视频不再撑爆渲染进程；v2.2 起有字幕且带章节的 B 站视频同样支持按章节勾选复制，输出带【章节名】分隔；字幕直链过期（CDN 403）时自动换链重试；v2.3 新增跨集复制：多分P（按选集分段而非按章节分段）的视频可在右侧“视频选集”旁一键勾选集数，逐集获取字幕并按 【Pn】【标题】 分段拼接复制；v2.4 起跨集复制中无字幕的集自动回退 StepFun 语音识别（与单视频链路同缓存键，识别结果按集留存，重复复制不重复计费），平台有字幕的集一律原样使用平台数据；v2.5.1 修复行拼接空格：西文行间与标点后不再粘字；v2.5.2 起无标点字幕的每两条之间也保留一个基础空格（字幕逐条轮番出现，条与条即自然断句点；已有标点的边界不重复加），让 AI 字幕等无标点文本也有清晰的句间边界。v2.6 新增通义听悟转写页适配：/doc/transcripts、/discover/transcripts、/doc/share 三种路由一键复制转写纯文字。v2.6.1 加固请求层：全部 8 处 fetch 均有兜底与错误分类，浏览器请求失败自动回退油猴通道，底层网络错误翻译为可操作的中文提示（区分代理/扩展/@connect/超时），服务端错误不再被误报成连接问题。v2.7 新增字幕检索：B 站视频页按 Ctrl/Cmd+F 弹出检索框，索引当前分P字幕，命中项带时间点，可上下切换并跳转播放进度，检索词跨开关保留；同时修复字幕直链过期时仅 403 才换链的问题（传输层失败也会换新链重试）。v2.7.1 检索面板新增「全部字幕」模式：不输入关键字也可逐条点击字幕跳转；缓存改为以原始字幕行为唯一来源，整篇/章节/检索/跨集四方共用一份，章节复制不再重复拉取与重复占用。v2.7.2 降低长视频字幕卡顿：命中列表改为与全量字幕同一套窗口化渲染（按 200 条一批滚动续载，实测高频词「的」919 命中从一次性建 919 行降到 200 行）；持久层缓存写入延后到空闲帧，不再占点击/按键的关键路径。v2.7.3 缩小字幕缓存体积并设条目上限：字幕行改为制表符分隔的紧凑文本（落盘体积约为 JSON 数组的 0.57，实测 296 条 15KB→9KB），条目数上限 8、超额按写入顺序淘汰，避免看过的视频一多把 sessionStorage/GM 存储撑爆。v2.7.4 修复生产环境输入延迟：字幕行缓存不再写入 GM 持久层（其 chrome.storage 写入是同步桥接，延后到空闲帧执行时会阻塞主线程数百毫秒，正好落在悬停进度条/按播放暂停的时刻，已实测复现 703ms 阻塞并修复）；另修 sessionStorage 配额满时淘汰失效的问题。v2.7.5 主控件新增清除缓存按钮（🗑，与齿轮并列，带确认）；启动时自动清理旧版写入的 GM 字幕行残留，无需手动操作。v2.8.0 跨集复制支持合集（ugc_season）：合集视频右侧同样是“视频选集”面板但每集是独立 BV，此前入口不显示；现在合集视频同样挂出「跨集复制」，集数列表按合集小节分组、标记当前集，逐集以各自 bvid+cid 走 WBI 签名接口取字幕（与单视频链路同缓存键），无字幕集同样回退 StepFun 语音识别，输出仍按 【Pn】【标题】 分段；合集面板小节头带「全选本节/取消本节」整节勾选，与全部选集、单集勾选三方联动；选集缓存键升级 video-pages-v2（旧缓存把合集存成了“仅 1 个分P”，会挡住合集分支）；同时整理左下角主控件：统一盒模型消除右缘参差，齿轮与清缓存合并为一行，间距与内边距统一。v2.9.0 新增评论复制（默认关闭，设置里勾选开启）：开启后 B 站视频页评论区标题旁出现「复制评论区 / 复制评论和字幕」两个按钮（评论区组件 Shadow DOM 内，巡检自动重建），按热度/时间抓取评论为纯文本，置顶评论置前标注，UP 主及 UP 主赞过有标记，可选包含楼中楼（缩进显示）与抓取上限（前100/300/1000/全部），组合模式输出【字幕】【评论】两段（无字幕时先自动语音识别生成字幕段——与单视频同链路同缓存不重复计费，未配置 Key 或取消识别则仅评论并注明原因），访客可用按热度排序，按时间排序需登录；访客态评论接口每页仅放行前 3 条（登录后可获取更多，脚本会明示截断）；置顶评论不占抓取额度且自动去重；评论翻页具备按页容错与单线程楼中楼翻页上限。字幕检索面板打开即展示全部字幕列表——输入关键字自动筛选、清空自动回全量（无模式开关），已语音识别过的视频打开面板自动回填识别结果（免点按钮），左下角新增「字幕列表」按钮一键打开全量字幕视图。字幕跨集与评论抓取的页/集间停顿全部改为随机抖动（200–500ms），无固定节拍特征。油猴菜单新增「复制评论区」入口。v2.9.7 修复批量复制时多个无字幕集只识别第一个、其余全部失败：音轨接口改走 WBI 签名 playurl（未签名接口连续请求易被 412 风控，为主因），获取失败 1.2 秒后自动重试一次，语音识别集之间加 2.5 秒冷却（识别期间的几十个 CDN 请求让下一集 playurl 易触发瞬时风控），失败集在结果提示中注明具体原因。v2.9.8 修复点击带时间戳的 B 站链接时播放器从 0 起播的问题：加载/SPA 路由变化后等待播放器就绪并复核定位，同时字幕检索跳转优先使用播放器 API 并在元数据未就绪时重试。v2.9.9 修复时间戳超出视频时长时定位到 exact duration 导致按播放从头开始的问题，改为定位到结尾前 1 秒并提示。v2.10.0 性能根治：脚本提前到 document-start 抢占时间戳定位、UI 延后初始化；评论开关/TTL/隐藏状态改为内存缓存，B 站巡检降为 3 秒且跳过隐藏页；URL 时间戳媒体事件与轮询共用单定时器；内存缓存增加 16MB 字节帽，字幕淘汰不再穿同步 GM 桥；ASR 修复描述符字节预算失效并改为 8MB 分片/3 并发，Range 强制 206 防止 CDN 忽略范围时整文件物化，章节切换即时收束音频，SSE 超时覆盖整个 body，断点改存 sessionStorage。v2.9.6 三路静态复审后 P1/P2 全量落地：检索面板 ↑↓ 改增量更新且修当前项>200 条丢失（focusIndex 起批+ensureRendered）；GM 持久层帽补全 pages/chapters 前缀并整体下沉 idle（写缓存同步段不再枚举 GM 全键）；体积判断改真实字节（中文 UTF-16 length 低估约 3 倍）；ASR 断点加 256KB 帽+启动过期清扫；整文件退化路径分片改惰性物化（6.9h 视频峰值 0.8-1.2GB 减半）+ 超大文件前置提示；上传转文字重采样搬进 OfflineAudioContext（主线程 90 分钟约 7s 冻结归零）+去 500MB 白拷+Float32→Int16 分块让出；Ctrl+F 离开视频页放行原生查找；两个章节面板分支均加等待提示；BODY/会话帽两段合并为 enforceSessionCap（配额恢复删到帽-1）；清除缓存 idle 加 2s 兜底+文案如实；内存命中补 TTL 检查；base64 按 3 倍数分块（消 16MB 中间串）；进度面板 timer 挂面板元素（双 ASR 流互不干扰）+自清；mountButton observer 挂载即断开；听悟按钮离开转写页摘除；设置面板关闭动画窗口重开闪没修复；播放器 URL 捕获加 bilibili.com 预筛；巡检按 site 门控；章节归桶双指针化；评论区入口改单例重附+委托点击+style 注入 hover（重渲染零分配）。v2.11.0 新增浏览器 AI 可读字幕：复用现有 B 站字幕与语音识别结果，在用户复制/检索后把完整纯文本写入屏幕外的可见 DOM 节点，用户不可见、不遮挡视频，依赖整页 DOM 的 AI 助手可直接读取；不新增请求、定时器或 Observer，切换分 P 自动隔离，刷新后可从现有缓存恢复。v2.9.5 卡顿根修（三路子智能体审计）：字幕拼接 O(n²) 二次方修复（cons-string+正则 $ 锚每轮 flatten，实测 3.2 万行 3.9s→9.5ms，约 400 倍，输出逐字节等价——长课程视频点复制时主线程被烧穿的主因）；合集切集后 bvid/cid 错配修复（原先 100% 触发 10 秒空等，“多次回退后按按钮卡死”的主因），播放器 URL 等待从 10 秒缩到 3 秒；GM 持久层加 120 条帽+空闲写入去掉 5 秒强制超时+清除缓存分批 idle 删除（同步 GM 桥随历史累积阻塞交互帧的主因）；识别全文的会话缓存 24→8 条（防撑爆配额后缓存静默失效）；评论区巡检同值不写样式；修正 WBI 签名 md5 字节序（10 组向量全错→全对，B 站服务端宽容未暴露）、WBI key 内存缓存类型错误、配额恢复幽灵键；移除检索词跨面板保留。v2.9.4 性能修复（越用越卡）：字幕等待轮询不再每轮全量重扫资源表（原先 100 轮×每轮几百次 URL 解析，正好烧在悬停进度条/播放操作时刻）；内存缓存加 48 条 LRU 上限（长会话 SPA 看视频不再无限驻留）；sessionStorage 的字幕列表/识别结果条目加 24 条上限（防逼近配额后每次写大 JSON 卡顿）。v2.9.2 设置面板重新设计：Shadow DOM 隔离、左导航四分区（语音识别/视频号/功能开关/字幕缓存）、所有设置即时生效（无保存按钮，文本 400ms 防抖自动存）、checkbox 升级为开关、高级项与长说明默认折叠、Esc/遮罩/✕ 关闭、开合动画、跟随系统暗色。
// @author       dongyu23
// @homepageURL  https://github.com/dongyu23/bilibili-copy-subtitles
// @supportURL   https://github.com/dongyu23/bilibili-copy-subtitles/issues
// @match        https://www.bilibili.com/video/*
// @match        https://www.bilibili.com/festival/*
// @match        https://www.bilibili.com/list/*
// @match        https://www.bilibili.com/bangumi/play/*
// @match        https://www.bilibili.com/medialist/play/*
// @match        https://www.youtube.com/watch*
// @match        https://channels.weixin.qq.com/*
// @match        https://yuanbao.tencent.com/*
// @match        https://tingwu.aliyun.com/*
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_cookie
// @grant        unsafeWindow
// @connect      api.bilibili.com
// @connect      aisubtitle.hdslb.com
// @connect      *.hdslb.com
// @connect      *.bilivideo.com
// @connect      *.bilivideo.cn
// @connect      *.akamaized.net
// @connect      api.stepfun.com
// @connect      www.youtube.com
// @connect      *.googlevideo.com
// @connect      channels.weixin.qq.com
// @connect      yuanbao.tencent.com
// @connect      finder.video.qq.com
// @connect      tingwu.aliyun.com
// @run-at       document-start
// @license      MIT
// @downloadURL  https://raw.githubusercontent.com/dongyu23/bilibili-copy-subtitles/main/bilibili-copy-subtitles.user.js
// @updateURL    https://raw.githubusercontent.com/dongyu23/bilibili-copy-subtitles/main/bilibili-copy-subtitles.user.js
// ==/UserScript==

(function () {
  'use strict';

  // ScriptCat 在部分 SPA 页面可能重复注入同一脚本；sessionStorage 在同一标签页的
  // 不同隔离世界间共享，比单纯主世界 expando 更可靠，避免重复注册观察器和定时器。
  const hostWindow = typeof unsafeWindow === 'undefined' ? window : unsafeWindow;
  const installMarkerKey = '__biliCopySubtitlesInstalled';
  let alreadyInstalled = false;
  try { alreadyInstalled = sessionStorage.getItem(installMarkerKey) === '1'; } catch (_) { /* 存储不可用时退回主世界标记 */ }
  if (alreadyInstalled || hostWindow.__biliCopySubtitlesInstalled) return;
  try { sessionStorage.setItem(installMarkerKey, '1'); } catch (_) { /* 忽略 */ }
  hostWindow.__biliCopySubtitlesInstalled = true;
  window.addEventListener('pagehide', () => {
    try { sessionStorage.removeItem(installMarkerKey); } catch (_) { /* 忽略 */ }
  }, { once: true });

  const BUTTON_ID = 'bili-copy-all-subtitles-button';
  const SELECT_ID = 'bili-copy-all-subtitles-language';
  const CONTROLS_ID = 'bili-copy-all-subtitles-controls';
  const TOAST_ID = 'bili-copy-all-subtitles-toast';
  const HIDDEN_KEY = 'bili-copy-subtitles-button-hidden';
  const WX_BUTTON_ID = 'bili-copy-wxchannels-button';
  const SETTINGS_BUTTON_ID = 'bili-copy-settings-button';
  const CLEAR_CACHE_BUTTON_ID = 'bili-copy-clear-cache-button';
  const COMMENT_PANEL_HOST_ID = 'bili-sub-comment-host';
  // 评论区标题旁的入口容器（挂在 bili-comments 头部渲染器的 #navbar 里，Shadow DOM 内）
  const COMMENT_ENTRY_ID = 'bili-copy-comment-entry';
  // 左下角竖条的「字幕列表」按钮：直接打开检索面板的「全部字幕」视图
  const FIND_LIST_BUTTON_ID = 'bili-copy-subtitle-list-button';
  // v6 起缓存带留存时间；仅本次会话的缓存走 sessionStorage，跨会话走 Tampermonkey 存储。
  const META_CACHE_PREFIX = 'video-subtitles-meta-v6:';
  const BODY_CACHE_PREFIX = 'video-subtitles-body-v6:';
  // 字幕检索专用缓存：BODY_CACHE_PREFIX 存的是 normalizeSubtitle 之后的拼接字符串，
  // 时间戳已被丢弃，无法用于"跳转到第几分几秒"，所以另开一份存原始 [{from,to,content}]。
  const SUBTITLE_LINES_PREFIX = 'video-subtitle-lines-v1:';
  // 写入顺序索引（key 带同一前缀，「清除缓存」时能一起清掉）
  const SUBTITLE_LINES_INDEX_KEY = `${SUBTITLE_LINES_PREFIX}__order__`;
  // 字幕行缓存条目上限。长视频一集就上百 KB，看过的视频一多会把 sessionStorage
  // （浏览器配额约 5MB）撑爆，超额时按写入顺序淘汰最早的条目。
  const SUBTITLE_LINES_MAX_ENTRIES = 8;
  const FIND_PANEL_HOST_ID = 'bili-subtitle-find-host';
  // 浏览器 AI 助手通过整页可见 DOM 文本读取字幕。节点视觉上放在屏幕左侧远处，
  // 但保持 display/visibility/opacity 可见，避免被 DOM 文本提取器过滤。
  const AI_SUBTITLE_HOST_ID = 'bili-ai-readable-subtitle';
  const BILIBILI_VIDEO_PATH_RE = /\/video\/|\/list\/|\/bangumi\/play\/|\/medialist\/play\/|\/festival\//;
  const AI_SUBTITLE_PATH_RE = BILIBILI_VIDEO_PATH_RE;
  // 上次的检索词：关掉面板再按 Ctrl+F 时恢复，与浏览器原生查找栏的体验一致。
  // 内存缓存同时按条目数与真实近似字节封顶（LRU）。长视频字幕/ASR 全文单条
  // 可能数百 KB，只限 48 条仍可能长期驻留数十 MB，造成 GC 停顿。
  const MEMORY_CACHE_MAX = 48;
  const MEMORY_CACHE_MAX_BYTES = 16 * 1024 * 1024;
  const MEMORY_CACHE_MAX_VALUE_BYTES = 4 * 1024 * 1024;
  const memoryCache = new Map();
  const memoryCacheBytes = new Map();
  let memoryCacheTotalBytes = 0;
  const touchMemoryCache = fullKey => {
    const hit = memoryCache.get(fullKey);
    if (hit !== undefined && fullKey !== memoryCache.keys().next().value) {
      memoryCache.delete(fullKey);
      memoryCache.set(fullKey, hit);
    }
  };
  const deleteMemoryCache = fullKey => {
    memoryCacheTotalBytes -= memoryCacheBytes.get(fullKey) || 0;
    memoryCacheBytes.delete(fullKey);
    memoryCache.delete(fullKey);
  };
  const setMemoryCache = (fullKey, entry, bytes) => {
    const size = Math.max(0, Number(bytes) || 0);
    memoryCacheTotalBytes += size - (memoryCacheBytes.get(fullKey) || 0);
    memoryCacheBytes.set(fullKey, size);
    memoryCache.delete(fullKey);
    memoryCache.set(fullKey, entry);
    evictMemoryCache();
  };
  const clearMemoryCache = () => {
    memoryCache.clear();
    memoryCacheBytes.clear();
    memoryCacheTotalBytes = 0;
  };
  const evictMemoryCache = () => {
    while (memoryCache.size > MEMORY_CACHE_MAX || memoryCacheTotalBytes > MEMORY_CACHE_MAX_BYTES) {
      const oldest = memoryCache.keys().next().value;
      if (oldest === undefined) break;
      deleteMemoryCache(oldest);
    }
  };
  const playerApiUrls = [];
  const playerPlayApiUrls = [];
  let asrConsentGiven = false;

  // 站点识别与 YouTube 接口。
  const YOUTUBE_INNERTUBE_KEY = 'AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8';
  const YOUTUBE_PLAYER_API = videoId => `https://www.youtube.com/youtubei/v1/player?key=${encodeURIComponent(YOUTUBE_INNERTUBE_KEY)}&prettyPrint=false`;
  const YOUTUBE_CLIENT = { clientName: 'ANDROID', clientVersion: '20.10.38' };

  // 视频号（微信 Channels）转文字：元宝解析分享链接 → finder 接口取直链 → 整包送 StepFun。
  const YUANBAO_PARSE_API = 'https://yuanbao.tencent.com/api/weixin/get_parse_result';
  const YUANBAO_HOME = 'https://yuanbao.tencent.com/chat/';
  const WXCHANNELS_FEED_API = 'https://channels.weixin.qq.com/finder-preview/api/feed/get_feed_info';
  const YUANBAO_COOKIE_SETTING = 'bili-copy-subtitles-yuanbao-cookie-v1';
  const ASR_ENDPOINT_SETTING = 'bili-copy-subtitles-asr-endpoint-v1';
  const ASR_LANGUAGE_SETTING = 'bili-copy-subtitles-asr-language-v1';
  const DEBUG_SETTING = 'bili-copy-subtitles-debug-v1';
  // 评论复制（v2.9.0）：默认关闭的功能开关，开启后才在视频页挂入口。
  const COMMENT_COPY_SETTING = 'bili-copy-subtitles-comment-copy-v1';
  const WX_PANEL_ID = 'bili-copy-wxchannels-panel';
  // 小于该体积的视频整包按 m4a 送识别；超过则浏览器内解码提取 16k 单声道 WAV 后分片送。
  const WX_MAX_WHOLE_BYTES = 20 * 1024 * 1024;
  const WX_WAV_CHUNK_BYTES = 10 * 1024 * 1024;
  // 上传转文字：本地文件整体读入内存后再走识别，过大的文件先拦住避免页面崩溃。
  const UPLOAD_PANEL_ID = 'bili-copy-upload-panel';
  const UPLOAD_BUTTON_ID = 'bili-copy-upload-button';
  const UPLOAD_MAX_BYTES = 500 * 1024 * 1024;

  function detectSite() {
    const host = location.hostname;
    if (host.endsWith('bilibili.com')) return 'bilibili';
    if (host.endsWith('youtube.com')) return 'youtube';
    if (host.endsWith('channels.weixin.qq.com')) return 'wxchannels';
    if (host.endsWith('yuanbao.tencent.com')) return 'yuanbao';
    if (host.endsWith('tingwu.aliyun.com')) return 'tingwu';
    return '';
  }
  const site = detectSite();

  // 无字幕视频的语音识别兜底（Step Plan）。
  const ASR_SSE_ENDPOINT = 'https://api.stepfun.com/step_plan/v1/audio/asr/sse';
  const ASR_MODELS_ENDPOINT = 'https://api.stepfun.com/v1/models';
  const ASR_MODEL = 'stepaudio-2.5-asr';
  const ASR_LANGUAGE = 'zh';
  const ASR_API_KEY_SETTING = 'bili-copy-subtitles-asr-key-v1';
  const ASR_HISTORY_KEY = 'bili-copy-subtitles-asr-history-v1';
  // 默认不内置 Key：首次使用无字幕视频时会自动弹出配置面板，Key 仅保存在浏览器本地。
  const DEFAULT_ASR_API_KEY = '';
  // B 站 DASH 音轨为自包含 fMP4（ftyp+moov+sidx+moof/mdat），按 moof 边界分片后每片都可独立识别。
  const MAX_AUDIO_CHUNK_BYTES = 8 * 1024 * 1024;
  // 分片之间无依赖，可并行送识别；StepFun 未公布单 Key 并发上限，保守取 3，触发限流再调低。
  const ASR_CONCURRENCY = 3;
  const ASR_REQUEST_TIMEOUT_MS = 4 * 60 * 1000;
  const MAX_WHOLE_AUDIO_BYTES = 512 * 1024 * 1024;

  // ===== Fork v2：章节选择 / 流式分段下载 / 断点续传 / 独立工作标签页 =====
  const CHAPTER_CACHE_PREFIX = 'video-chapters-v1:';
  const PAGES_CACHE_PREFIX = 'video-pages-v2:';
  const CHECKPOINT_PREFIX = 'asr-checkpoint-v2:';
  const CHECKPOINT_MAX_AGE_MS = 7 * 24 * 3600 * 1000;
  const AUDIO_WINDOW_BYTES = 8 * 1024 * 1024;    // 流式下载滑动窗口（本页执行取小值控制峰值内存）
  const ASR_INFLIGHT_BUDGET = 24 * 1024 * 1024;  // 在途分片总字节上限（控制并发瞬态）
  const LONG_VIDEO_WARN_S = 3600;                // 超过 1 小时给出提示

  const PROGRESS_PANEL_ID = 'bili-copy-asr-progress';
  const KEY_PANEL_ID = 'bili-copy-asr-key-panel';

  // 缓存留存时间（毫秒）；0 = 仅本次会话，-1 = 永久。
  const CACHE_TTL_SETTING = 'bili-copy-subtitles-cache-ttl-v1';
  const CACHE_TTL_OPTIONS = [
    { label: '仅本次会话（刷新保留，关闭标签页清除）', value: 0 },
    { label: '1 小时', value: 60 * 60 * 1000 },
    { label: '24 小时', value: 24 * 60 * 60 * 1000 },
    { label: '7 天', value: 7 * 24 * 60 * 60 * 1000 },
    { label: '30 天', value: 30 * 24 * 60 * 60 * 1000 },
    { label: '永久', value: -1 },
  ];

  let cacheTtlMsCache = null;
  function getCacheTtlMs() {
    if (cacheTtlMsCache !== null) return cacheTtlMsCache;
    const value = Number(GM_getValue(CACHE_TTL_SETTING, 0));
    cacheTtlMsCache = CACHE_TTL_OPTIONS.some(option => option.value === value) ? value : 0;
    return cacheTtlMsCache;
  }
  function setCacheTtlMs(value) {
    const num = Number(value);
    cacheTtlMsCache = CACHE_TTL_OPTIONS.some(option => option.value === num) ? num : 0;
    GM_setValue(CACHE_TTL_SETTING, cacheTtlMsCache);
  }

  // ===== 可配置项：识别端点 / 语言 / 调试 / 元宝 Cookie =====

  function getAsrEndpoint() {
    return String(GM_getValue(ASR_ENDPOINT_SETTING, ASR_SSE_ENDPOINT) || ASR_SSE_ENDPOINT).trim() || ASR_SSE_ENDPOINT;
  }

  function getAsrLanguage() {
    const value = String(GM_getValue(ASR_LANGUAGE_SETTING, ASR_LANGUAGE) || ASR_LANGUAGE).trim();
    return value || ASR_LANGUAGE;
  }

  function getDebugEnabled() {
    return GM_getValue(DEBUG_SETTING, false) === true;
  }

  let commentCopyEnabledCache = null;
  function getCommentCopyEnabled() {
    if (commentCopyEnabledCache === null) {
      commentCopyEnabledCache = GM_getValue(COMMENT_COPY_SETTING, false) === true;
    }
    return commentCopyEnabledCache;
  }
  function setCommentCopyEnabled(value) {
    commentCopyEnabledCache = value === true;
    GM_setValue(COMMENT_COPY_SETTING, commentCopyEnabledCache);
    if (site === 'bilibili') mountCommentButtons();
  }

  function getYuanbaoCookie() {
    return String(GM_getValue(YUANBAO_COOKIE_SETTING, '') || '').trim();
  }

  function debugLog(...args) {
    if (getDebugEnabled()) console.log('[复制字幕][调试]', ...args);
  }

  // GM_cookie 是回调式 API（个别版本返回 Promise），统一包成 Promise。
  function gmCookieList(details) {
    return new Promise((resolve, reject) => {
      if (typeof GM_cookie === 'undefined' || typeof GM_cookie.list !== 'function') {
        reject(new Error('当前脚本管理器不支持 GM_cookie'));
        return;
      }
      const maybe = GM_cookie.list(details, cookies => resolve(cookies || []));
      if (maybe && typeof maybe.then === 'function') maybe.then(resolve, reject);
    });
  }

  // 统计/追踪类 Cookie 对接口解析没有用处，读取时过滤掉，只保留有效字段。
  const COOKIE_NOISE_PATTERN = /^(_qimei|_ga|_gid|_gat|_gtag|_TDID|_gcl|_fbp|_hj|_paq)/i;

  // 通过油猴特权读取元宝域下全部 Cookie（含 HttpOnly，网页本身读不到），过滤后拼成 Cookie 头。
  async function readYuanbaoCookieAutomatically() {
    const cookies = await gmCookieList({ url: YUANBAO_HOME, domain: 'yuanbao.tencent.com' });
    const useful = (cookies || []).filter(cookie => cookie && cookie.name && !COOKIE_NOISE_PATTERN.test(cookie.name));
    if (useful.length === 0) {
      throw new Error('未读取到元宝 Cookie，请先点「打开元宝」并登录');
    }
    const cookieString = useful.map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
    debugLog('自动读取元宝 Cookie', { total: (cookies || []).length, useful: useful.length });
    return { cookieString, total: (cookies || []).length, useful: useful.length };
  }

  // 用占位链接调用解析接口验证登录态：401/403 即 Cookie 失效，能拿到 JSON 响应即登录态有效
  // （占位链接本身解析失败不影响判断，此处只关心请求是否被认证接受）。
  async function testYuanbaoCookie(cookie) {
    if (!cookie) return '尚未填写元宝 Cookie';
    if (typeof GM_xmlhttpRequest !== 'function') return '当前脚本管理器不支持 GM_xmlhttpRequest，无法测试';
    try {
      await gmRequest(YUANBAO_PARSE_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
          Referer: YUANBAO_HOME,
          cookie,
        },
        data: JSON.stringify({ type: 'video_channel_url', url: 'https://example.com/', scene: 1 }),
        timeout: 15000,
      });
      return 'Cookie 有效（元宝登录态正常）';
    } catch (error) {
      if (error && (error.status === 401 || error.status === 403)) {
        return 'Cookie 已失效，请重新登录元宝后「一键读取 Cookie」';
      }
      return `测试失败：${error.message || error}`;
    }
  }

  function rememberPlayerApiUrl(value) {
    // 预筛：hostname 必含 bilibili.com，其余站点（YouTube 每秒多次分片请求）的
    // 资源在字符串比较处挡掉，免付每次 2 次 new URL 的解析成本。
    if (typeof value === 'string' && value.indexOf('bilibili.com') < 0) return;
    try {
      const url = new URL(value, location.href);
      if (url.hostname !== 'api.bilibili.com' || url.pathname !== '/x/player/wbi/v2') return;
      const href = url.href;
      const previousIndex = playerApiUrls.indexOf(href);
      if (previousIndex >= 0) playerApiUrls.splice(previousIndex, 1);
      playerApiUrls.push(href);
      if (playerApiUrls.length > 30) playerApiUrls.splice(0, playerApiUrls.length - 30);
    } catch (_) {
      // Ignore malformed resource URLs.
    }
  }

  // 播放器自身发出的音频地址请求，与字幕请求分开存放，避免互相干扰。
  function rememberPlayerPlayApiUrl(value) {
    if (typeof value === 'string' && value.indexOf('bilibili.com') < 0) return;
    try {
      const url = new URL(value, location.href);
      if (url.hostname !== 'api.bilibili.com') return;
      if (url.pathname !== '/x/player/playurl' && url.pathname !== '/x/player/wbi/playurl') return;
      const href = url.href;
      const previousIndex = playerPlayApiUrls.indexOf(href);
      if (previousIndex >= 0) playerPlayApiUrls.splice(previousIndex, 1);
      playerPlayApiUrls.push(href);
      if (playerPlayApiUrls.length > 30) playerPlayApiUrls.splice(0, playerPlayApiUrls.length - 30);
    } catch (_) {
      // Ignore malformed resource URLs.
    }
  }

  performance.getEntriesByType('resource').forEach(entry => {
    rememberPlayerApiUrl(entry.name);
    rememberPlayerPlayApiUrl(entry.name);
  });
  new PerformanceObserver(list => {
    list.getEntries().forEach(entry => {
      rememberPlayerApiUrl(entry.name);
      rememberPlayerPlayApiUrl(entry.name);
    });
  }).observe({ type: 'resource', buffered: true });

  GM_addStyle(`
    #${CONTROLS_ID} {
      position: fixed;
      z-index: 100001;
      left: 8px;
      bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      align-items: stretch;
      width: 124px;
    }
    /* 统一盒模型：带 1px 边框的次级按钮/下拉才不会比无边框的主按钮宽出 2px，
       右缘参差是旧版“看着乱”的主因。 */
    #${CONTROLS_ID} > *, #${CONTROLS_ID} .tools-row > button { box-sizing: border-box; }
    #${BUTTON_ID} {
      width: 100%;
      min-height: 44px;
      padding: 8px 7px;
      border: 0;
      border-radius: 6px;
      color: #fff;
      background: #00aeec;
      box-shadow: 0 4px 14px rgba(0, 0, 0, .18);
      font: 13px/1.35 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      letter-spacing: 0;
      cursor: pointer;
      transition: background .18s ease, transform .18s ease, opacity .18s ease;
    }
    #${BUTTON_ID}:hover { background: #009bd3; transform: translateY(-2px); }
    #${BUTTON_ID}:disabled { cursor: wait; opacity: .72; transform: none; }
    #${CONTROLS_ID}[data-hidden="true"] { display: none; }
    /* 视频号入口：次级样式，不抢主按钮视觉。 */
    #${WX_BUTTON_ID} {
      width: 100%;
      min-height: 30px;
      padding: 5px 8px;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 6px;
      color: #61666d;
      background: rgba(255, 255, 255, .92);
      font: 12px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      transition: background .18s ease, color .18s ease;
    }
    #${WX_BUTTON_ID}:hover { background: #fff; color: #00aeec; }
    /* 上传入口：与视频号入口同级。 */
    #${UPLOAD_BUTTON_ID} {
      width: 100%;
      min-height: 30px;
      padding: 5px 8px;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 6px;
      color: #61666d;
      background: rgba(255, 255, 255, .92);
      font: 12px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      transition: background .18s ease, color .18s ease;
    }
    #${UPLOAD_BUTTON_ID}:hover { background: #fff; color: #00aeec; }
    /* 字幕列表入口：与上传/视频号同级，打开检索面板的「全部字幕」视图。 */
    #${FIND_LIST_BUTTON_ID} {
      width: 100%;
      min-height: 30px;
      padding: 5px 8px;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 6px;
      color: #61666d;
      background: rgba(255, 255, 255, .92);
      font: 12px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      transition: background .18s ease, color .18s ease;
    }
    #${FIND_LIST_BUTTON_ID}:hover { background: #fff; color: #00aeec; }
    /* 评论复制入口挂在评论区标题旁的 Shadow DOM 里，页面级 CSS 够不着，
       全部用内联样式（见 mountCommentButtons），这里不再需要样式规则。 */
    /* 工具行：齿轮与清缓存并排一行（旧版各占一整行，两个小图标竖着叠显得零散）。 */
    #${CONTROLS_ID} .tools-row {
      display: flex;
      gap: 6px;
      align-items: stretch;
    }
    /* 设置入口：刻意弱化的齿轮，平时不显眼；淡底保证暗色主题下也找得到。 */
    #${SETTINGS_BUTTON_ID} {
      flex: 1;
      min-height: 26px;
      padding: 0;
      border: 0;
      border-radius: 5px;
      color: #9499a0;
      background: rgba(127, 127, 127, .14);
      font: 13px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      opacity: .6;
      transition: opacity .18s ease, color .18s ease, background .18s ease;
    }
    #${SETTINGS_BUTTON_ID}:hover { opacity: 1; color: #61666d; background: rgba(127, 127, 127, .26); }
    /* 清除缓存：与齿轮并列的次级按钮，比滚到设置面板底部好找 */
    #${CLEAR_CACHE_BUTTON_ID} {
      flex: 1;
      min-height: 26px;
      padding: 0;
      border: 0;
      border-radius: 5px;
      color: #9499a0;
      background: rgba(127, 127, 127, .14);
      font: 13px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      opacity: .6;
      transition: opacity .18s ease, color .18s ease, background .18s ease;
    }
    #${CLEAR_CACHE_BUTTON_ID}:hover { opacity: 1; color: #e8112d; background: rgba(232, 17, 45, .12); }
    #${WX_PANEL_ID} {
      position: fixed;
      z-index: 100002;
      left: 8px;
      bottom: 16px;
      width: 300px;
      max-width: calc(100vw - 24px);
      padding: 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, .97);
      box-shadow: 0 6px 24px rgba(0, 0, 0, .22);
      display: flex;
      flex-direction: column;
      gap: 8px;
      font: 12px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #18191c;
    }
    #${WX_PANEL_ID}[data-hidden="true"] { display: none; }
    #${WX_PANEL_ID} .wx-title { font-size: 13px; font-weight: 600; }
    #${WX_PANEL_ID} .wx-input {
      width: 100%;
      box-sizing: border-box;
      padding: 7px 9px;
      border: 1px solid rgba(0, 0, 0, .15);
      border-radius: 6px;
      font: 12px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace;
      word-break: break-all;
    }
    #${WX_PANEL_ID} .wx-row { display: flex; gap: 8px; }
    #${WX_PANEL_ID} .wx-row button {
      flex: 1;
      padding: 6px 0;
      border: 0;
      border-radius: 6px;
      color: #fff;
      background: #00aeec;
      cursor: pointer;
      font: 12px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    #${WX_PANEL_ID} .wx-row button:hover { background: #009bd3; }
    #${WX_PANEL_ID} .wx-row button.ghost { background: #e3e5e7; color: #18191c; }
    #${WX_PANEL_ID} .wx-row button.ghost:hover { background: #d7d9dc; }
    #${WX_PANEL_ID} .wx-row button:disabled { cursor: wait; opacity: .6; }
    #${WX_PANEL_ID} .wx-status { min-height: 16px; color: #61666d; font-size: 11px; word-break: break-all; }
    #${WX_PANEL_ID} .wx-result {
      width: 100%;
      box-sizing: border-box;
      min-height: 120px;
      max-height: 260px;
      padding: 8px;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 6px;
      font: 12px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      resize: vertical;
      word-break: break-all;
    }
    #${UPLOAD_PANEL_ID} {
      position: fixed;
      z-index: 100002;
      left: 8px;
      bottom: 16px;
      width: 300px;
      max-width: calc(100vw - 24px);
      padding: 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, .97);
      box-shadow: 0 6px 24px rgba(0, 0, 0, .22);
      display: flex;
      flex-direction: column;
      gap: 8px;
      font: 12px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #18191c;
    }
    #${UPLOAD_PANEL_ID}[data-hidden="true"] { display: none; }
    #${UPLOAD_PANEL_ID} .up-title { font-size: 13px; font-weight: 600; }
    #${UPLOAD_PANEL_ID} .up-file {
      min-height: 16px;
      color: #61666d;
      font-size: 11px;
      word-break: break-all;
    }
    #${UPLOAD_PANEL_ID} .up-row { display: flex; gap: 8px; }
    #${UPLOAD_PANEL_ID} .up-row button {
      flex: 1;
      padding: 6px 0;
      border: 0;
      border-radius: 6px;
      color: #fff;
      background: #00aeec;
      cursor: pointer;
      font: 12px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    #${UPLOAD_PANEL_ID} .up-row button:hover { background: #009bd3; }
    #${UPLOAD_PANEL_ID} .up-row button.ghost { background: #e3e5e7; color: #18191c; }
    #${UPLOAD_PANEL_ID} .up-row button.ghost:hover { background: #d7d9dc; }
    #${UPLOAD_PANEL_ID} .up-row button:disabled { cursor: wait; opacity: .6; }
    #${UPLOAD_PANEL_ID} .up-status { min-height: 16px; color: #61666d; font-size: 11px; word-break: break-all; }
    #${UPLOAD_PANEL_ID} .up-result {
      width: 100%;
      box-sizing: border-box;
      min-height: 120px;
      max-height: 260px;
      padding: 8px;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 6px;
      font: 12px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      resize: vertical;
      word-break: break-all;
    }
    #${SELECT_ID} {
      width: 100%;
      min-height: 30px;
      padding: 5px 8px;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 6px;
      color: #18191c;
      background: #fff;
      font: 12px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    #${TOAST_ID} {
      position: fixed;
      z-index: 100006;
      left: 50%;
      top: 72px;
      max-width: min(560px, calc(100vw - 40px));
      padding: 11px 18px;
      border-radius: 6px;
      color: #fff;
      background: rgba(20, 20, 20, .9);
      box-shadow: 0 5px 20px rgba(0, 0, 0, .2);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      letter-spacing: 0;
      text-align: center;
      transform: translateX(-50%);
      pointer-events: none;
    }
    /* 设置面板（v2.9.2 起）为 Shadow DOM，样式内联在 openSettingsPanel 里，这里无页面级规则 */
    #${PROGRESS_PANEL_ID} {
      position: fixed;
      z-index: 100004;
      left: 8px;
      bottom: 76px;
      width: 232px;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(20, 20, 20, .92);
      color: #fff;
      box-shadow: 0 5px 20px rgba(0, 0, 0, .25);
      font: 12px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    #${PROGRESS_PANEL_ID} .stage { font-weight: 600; }
    #${PROGRESS_PANEL_ID} .bar {
      height: 6px;
      border-radius: 3px;
      overflow: hidden;
      background: rgba(255, 255, 255, .18);
    }
    #${PROGRESS_PANEL_ID} .fill {
      height: 100%;
      width: 0;
      border-radius: 3px;
      background: #00aeec;
      transition: width .2s ease;
    }
    #${PROGRESS_PANEL_ID} .fill.indeterminate {
      width: 100%;
      background: linear-gradient(90deg, #00aeec 0%, #8fe3ff 50%, #00aeec 100%);
      background-size: 200% 100%;
      animation: bili-asr-slide 1.2s linear infinite;
    }
    @keyframes bili-asr-slide {
      from { background-position: 100% 0; }
      to { background-position: -100% 0; }
    }
    #${PROGRESS_PANEL_ID} .detail { color: rgba(255, 255, 255, .75); font-size: 11px; }
    @media (max-width: 760px) {
      #${CONTROLS_ID} { left: 6px; bottom: 76px; width: 118px; }
      #${PROGRESS_PANEL_ID} { left: 6px; bottom: 136px; width: 206px; }
    }
  `);

  function requestJsonByGM(url) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        timeout: 15000,
        onload(response) {
          try {
            if (response.status < 200 || response.status >= 300) {
              const error = new Error(`油猴请求返回 HTTP ${response.status}`);
              error.status = response.status;
              throw error;
            }
            resolve(JSON.parse(response.responseText));
          } catch (error) {
            reject(error);
          }
        },
        ontimeout: () => reject(new Error('油猴请求超时')),
        onerror: response => {
          // 传输层失败时个别管理器也会带上 status，照原样透传，
          // 否则调用方按 403 走换链重试的分支会失效。
          const error = new Error(`油猴请求失败${response?.status ? `（HTTP ${response.status}）` : ''}`);
          if (response && response.status) error.status = response.status;
          reject(error);
        },
      });
    });
  }

  // ===== 请求错误分类 =====
  // fetch 抛出的 TypeError 信息量极低（浏览器里统一是 "Failed to fetch"），
  // 但成因有很多种：CORS 被拒、DNS 解析失败、连接被拒、代理拦截、扩展阻止。
  // 不分类的话用户只看到一句 "Failed to fetch"，完全无法自查。
  // twoWayFailed = 浏览器与油猴两条通道都失败了。
  function describeRequestError(error, url, twoWayFailed = false) {
    const host = (() => {
      try { return new URL(url, location.href).host; } catch (_) { return '未知地址'; }
    })();
    const message = String((error && error.message) || error || '未知错误');
    const name = error && error.name;
    if (name === 'AbortError' || name === 'TimeoutError') {
      return new Error(`请求 ${host} 超时（已等待超过时限，可重试或换网络）`);
    }
    // 带了 HTTP 状态码的以状态码为准——调用方还要靠 error.status 走换链重试等分支，
    // 这里不能把 403 之类改写成"无法连接"。
    if (error && error.status) {
      return new Error(`${host} 返回 HTTP ${error.status}`);
    }
    // 双通道都失败时，浏览器那一路必然是网络层错误（否则不会去试油猴），
    // 油猴自己的错误信息降级为细节，主体给可操作建议。
    // 单通道时也要认 Firefox 的 NetworkError、Safari 的 load failed 等措辞。
    if (twoWayFailed || /Failed to fetch|NetworkError|load failed|fetch failed|network error/i.test(message)) {
      const detail = twoWayFailed ? `（油猴通道：${message}）` : '';
      return new Error(
        `无法连接 ${host}（${twoWayFailed ? '浏览器与油猴两条请求通道都失败了' : '浏览器请求失败'}）${detail}。` +
        `通常是：① 代理/VPN 把该域名路由到了失效节点——请关闭代理或把 ${host} 设为直连；` +
        `② 浏览器扩展（广告拦截/隐私类）阻止了请求——请用无痕窗口试验；` +
        `③ 脚本管理器的 @connect 未授权该域名。`
      );
    }
    return new Error(`${host} 请求失败：${message}`);
  }

  async function requestJson(url, options = {}) {
    const credentials = options.credentials || 'include';
    let fetchError;
    try {
      const response = await fetch(url, {
        method: 'GET',
        credentials,
        cache: 'no-store',
      });
      if (!response.ok) {
        const error = new Error(`浏览器请求返回 HTTP ${response.status}`);
        error.status = response.status;
        throw error;
      }
      return await response.json();
    } catch (error) {
      fetchError = error;
    }

    try {
      return await requestJsonByGM(url);
    } catch (gmError) {
      const error = describeRequestError(gmError, url, true);
      // 透传 HTTP 状态码，调用方才能按 403 等状态走换链重试等分支。
      error.status = gmError.status || fetchError?.status;
      throw error;
    }
  }

  // 文本响应（YouTube 字幕为 XML）。
  async function requestText(url) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error(`浏览器请求返回 HTTP ${response.status}`);
      return await response.text();
    } catch (_) {
      // 浏览器请求失败，转入油猴通道；两条都失败时由 describeRequestError 分类。
    }

    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        timeout: 20000,
        onload(response) {
          if (response.status < 200 || response.status >= 300) {
            reject(new Error(`油猴请求返回 HTTP ${response.status}`));
            return;
          }
          resolve(response.responseText);
        },
        ontimeout: () => reject(new Error('油猴请求超时')),
        onerror: response => reject(
          new Error(`油猴请求失败${response?.status ? `（HTTP ${response.status}）` : ''}`)
        ),
      });
    }).catch(error => {
      throw describeRequestError(error, url, true);
    });
  }

  async function requestJsonPost(url, body) {
    const payload = JSON.stringify(body);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(`接口返回 HTTP ${response.status}`);
      return response.json();
    } catch (fetchError) {
      // 与 requestJson 一致：浏览器失败时回退油猴通道，两条都失败才分类抛出。
      if (typeof GM_xmlhttpRequest !== 'function' || /HTTP \d/.test(fetchError?.message || '')) {
        throw describeRequestError(fetchError, url);
      }
      try {
        return await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: 'POST',
            url,
            headers: { 'Content-Type': 'application/json' },
            data: payload,
            timeout: 30000,
            onload(response) {
              if (response.status < 200 || response.status >= 300) {
                reject(new Error(`接口返回 HTTP ${response.status}`));
                return;
              }
              try { resolve(JSON.parse(response.responseText)); }
              catch (_) { reject(new Error('接口返回非 JSON')); }
            },
            ontimeout: () => reject(new Error('接口请求超时')),
            onerror: () => reject(new Error('接口请求失败')),
          });
        });
      } catch (gmError) {
        throw describeRequestError(gmError, url, true);
      }
    }
  }

  // ===== 缓存（带留存时间） =====

  function readCache(prefix, key) {
    const fullKey = `${prefix}${key}`;
    const memory = memoryCache.get(fullKey);
    if (memory) {
      // 内存命中也查 TTL：短 TTL 设置下同一会话内不再返回已过期值
      //（原先只有 GM 层做过期检查，内存层放行）。
      const ttl = getCacheTtlMs();
      if (ttl > 0 && Date.now() - Date.parse(memory.cachedAt) > ttl) {
        deleteMemoryCache(fullKey);
        return null;
      }
      touchMemoryCache(fullKey);
      return memory.value;
    }
    try {
      const raw = sessionStorage.getItem(fullKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Object.prototype.hasOwnProperty.call(parsed, 'value')) {
          const ttl = getCacheTtlMs();
          if (ttl > 0 && Date.now() - Date.parse(parsed.cachedAt) > ttl) {
            sessionStorage.removeItem(fullKey);
            deleteMemoryCache(fullKey);
            return null;
          }
          setMemoryCache(fullKey, parsed, raw.length * 2);
          return parsed.value;
        }
      }
    } catch (_) {
      // 忽略存储异常
    }

    // 仅会话级前缀：内存与 sessionStorage 都没有就是没有，不去读 GM 层。
    if (SESSION_ONLY_PREFIXES.indexOf(prefix) >= 0) return null;
    const ttl = getCacheTtlMs();
    if (ttl === 0) return null; // 仅本次会话，不读持久层
    try {
      const raw = GM_getValue(fullKey, '');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Object.prototype.hasOwnProperty.call(parsed, 'value')) return null;
      if (ttl > 0 && Date.now() - Date.parse(parsed.cachedAt) > ttl) return null; // 已过期
      setMemoryCache(fullKey, parsed, raw.length * 2);
      return parsed.value;
    } catch (_) {
      return null;
    }
  }

  // GM 持久层（chrome.storage.local）的写入是同步桥接，大值会阻塞主线程数百毫秒；
  // 且这个写入是延后到空闲帧执行的，正好落在用户悬停进度条、按播放/暂停的时刻，
  // 表现为莫名的输入延迟（已实测复现 700ms 级主线程阻塞）。
  //
  // 字幕行缓存按前缀直接禁止落盘：它体积大（长视频上百 KB）、写入频繁（每切一个
  // 视频/分P 就写一次），而重新获取只是一次接口调用——为它承受阻塞不值得。
  // ASR 识别结果（BODY_CACHE_PREFIX）相反：写入是一次性的、用户本来就在等识别，
  // 而重跑要真金白银计费，所以保留持久化。
  const SESSION_ONLY_PREFIXES = [SUBTITLE_LINES_PREFIX];
  // 其余前缀的体积兜底：超出也不落盘，避免异常大的值把主线程堵死。
  // sessionStorage 同前缀条目帽：BODY（识别全文，单条数百 KB）收紧到 8 条，
  // 其余前缀 24 条；按 cachedAt 删最旧并同步清内存层。字幕行（LINES）有独立的
  // 8 条 + __order__ 索引机制（pruneSubtitleLinesCache），跳过以免双轨淘汰留死索引。
  function enforceSessionCap(prefix, fullKey) {
    if (prefix === SUBTITLE_LINES_PREFIX) return;
    const cap = prefix === BODY_CACHE_PREFIX ? 8 : 24;
    const siblings = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(prefix) && k !== fullKey) siblings.push(k);
    }
    if (siblings.length < cap) return;
    const stamped = siblings.map(k => {
      let at = 0;
      try { at = Date.parse(JSON.parse(sessionStorage.getItem(k) || '{}').cachedAt) || 0; } catch (_) {}
      return { k, at };
    }).sort((a, b) => a.at - b.at);
    for (let i = 0; i < stamped.length - (cap - 1); i += 1) {
      sessionStorage.removeItem(stamped[i].k);
      deleteMemoryCache(stamped[i].k);
    }
  }

  const GM_PERSIST_MAX_BYTES = 128 * 1024;
  const GM_PERSIST_MAX_ENTRIES = 120; // GM 持久层条目帽（meta/body/pages/chapters 合计）
  const gmPersistQueue = new Map();
  let gmPersistScheduled = false;
  // 真实字节数（UTF-8）：超长串先快速拒绝，避免为了判断体积再构造一个大 Blob。
  const serializedSizeBytes = str => {
    if (str.length > GM_PERSIST_MAX_BYTES) return str.length * 2;
    try { return new Blob([str]).size; } catch (_) { return str.length * 2; }
  };

  function drainGmPersist(deadline) {
    gmPersistScheduled = false;
    let writes = 0;
    // 同步 GM 桥每次都可能阻塞；每帧最多 2 次，并给页面主线程留出余量。
    while (gmPersistQueue.size && writes < 2 && (!deadline || deadline.timeRemaining() > 2)) {
      const item = gmPersistQueue.entries().next().value;
      gmPersistQueue.delete(item[0]);
      try { GM_setValue(item[0], item[1]); } catch (_) { /* 忽略存储异常 */ }
      writes++;
    }
    if (gmPersistQueue.size) { scheduleGmPersist(); return; }
    try {
      if (typeof GM_listValues === 'function' && typeof GM_deleteValue === 'function') {
        const keys = GM_listValues().filter(k => CACHE_PREFIXES.some(pref => k.startsWith(pref)));
        if (keys.length >= GM_PERSIST_MAX_ENTRIES) {
          const stamped = keys.map(k => {
            let at = 0;
            try { at = Date.parse(JSON.parse(GM_getValue(k, '{}')).cachedAt) || 0; } catch (_) {}
            return { k, at };
          }).sort((a, b) => a.at - b.at);
          for (let i = 0; i < stamped.length - (GM_PERSIST_MAX_ENTRIES - 1); i += 1) {
            if (deadline && deadline.timeRemaining() <= 2) break;
            try { GM_deleteValue(stamped[i].k); } catch (_) { /* ignore */ }
          }
        }
      }
    } catch (_) { /* GM 不可用时跳过 */ }
  }
  function scheduleGmPersist() {
    if (gmPersistScheduled || !gmPersistQueue.size) return;
    gmPersistScheduled = true;
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(drainGmPersist);
    else window.setTimeout(drainGmPersist, 0);
  }

  function writeCache(prefix, key, value) {
    const fullKey = `${prefix}${key}`;
    const entry = { value, cachedAt: new Date().toISOString() };
    let serialized;
    try { serialized = JSON.stringify(entry); } catch (_) { return; }
    const approxBytes = serialized.length * 2;
    // 超大值不进入内存/会话缓存，避免一次复制把整页堆到数百 MB。
    if (approxBytes > MEMORY_CACHE_MAX_VALUE_BYTES) {
      deleteMemoryCache(fullKey);
      return;
    }
    setMemoryCache(fullKey, entry, approxBytes);
    try {
      sessionStorage.setItem(fullKey, serialized);
    } catch (error) {
      if (error && error.name === 'QuotaExceededError') {
        try { enforceSessionCap(prefix, fullKey); } catch (_) { /* 忽略 */ }
        try { sessionStorage.setItem(fullKey, serialized); } catch (_) { /* 内存缓存仍可用 */ }
      }
      // storage 不可用时保留内存缓存，不影响本次使用。
    }
    try { enforceSessionCap(prefix, fullKey); } catch (_) { /* 存储异常不影响主流程 */ }
    if (getCacheTtlMs() === 0) return;
    if (SESSION_ONLY_PREFIXES.indexOf(prefix) >= 0) return;              // 仅会话级前缀
    // 体积兜底：量真实字节而非 UTF-16 length——中文内容 1 字符 = 3 字节，
    // 原判断对中文识别全文放行约 3 倍体积（43K 中文字符“过关”、实际 ~130KB 落盘，
    // 单次同步 GM 写可回到数百毫秒级）。
    if (serializedSizeBytes(serialized) > GM_PERSIST_MAX_BYTES) return;
    // GM 持久化进入真正的队列：连续写多个 key 不丢值，每次 idle 最多处理 2 次
    // 同步桥调用，避免把播放器操作拖进长任务。
    gmPersistQueue.set(fullKey, serialized);
    scheduleGmPersist();
  }

  // v2.7.4 起字幕行缓存改为仅会话级（不写 GM 持久层）——GM 的 chrome.storage 写入是
  // 同步桥接，大值会阻塞主线程，且延后到空闲帧执行，正好落在悬停进度栏/按播放暂停的
  // 时刻。更早版本可能已经往 GM 里写了大值字幕行，这里在启动时顺手清掉，
  // 用户不需要手动操作。读 GM 层同样是阻塞的，所以不能留着。
  function migrateStaleGmLinesCache() {
    if (typeof GM_listValues !== 'function' || typeof GM_deleteValue !== 'function') return;
    const run = () => {
      let keys = [];
      try { keys = GM_listValues(); } catch (_) { return; }
      const stale = keys.filter(key => key.startsWith(SUBTITLE_LINES_PREFIX));
      for (const key of stale) {
        try { GM_deleteValue(key); } catch (_) { /* 忽略存储异常 */ }
      }
      if (stale.length) {
        debugLog('已清理旧版写入的 GM 字幕行缓存', stale.length, '条');
      }
    };
    // 延后到空闲帧，避免拖慢启动
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 5000 });
    } else {
      window.setTimeout(run, 0);
    }
  }

  // 字幕相关缓存前缀：meta（字幕列表）+ lines（原始字幕行）+ body（识别结果/视频号转写）。
  // pages/chapters 同样落 GM 持久层且每视频 +1，必须与 meta/body 共享帽与清理，
  // 否则“越用越卡”只堵一半、“清除全部缓存”名不副实。
  const CACHE_PREFIXES = [META_CACHE_PREFIX, SUBTITLE_LINES_PREFIX, BODY_CACHE_PREFIX, PAGES_CACHE_PREFIX, CHAPTER_CACHE_PREFIX];
  const isCacheKey = key => CACHE_PREFIXES.some(prefix => key.startsWith(prefix));

  function listCacheKeys() {
    if (typeof GM_listValues !== 'function') return [];
    try {
      return GM_listValues().filter(isCacheKey);
    } catch (_) {
      return [];
    }
  }

  // 清理 GM 持久层：每次 idle 批删 5 键，避免 N 次同步 GM_deleteValue 连环阻塞
  //（条目随使用历史增长，几百条时点 🗑 就是数秒冻结）。
  function clearAllCaches() {
    clearAiSubtitleDom();
    clearMemoryCache();
    gmPersistQueue.clear();
    gmPersistScheduled = false;
    try {
      for (const key of Object.keys(sessionStorage)) {
        if (isCacheKey(key)) sessionStorage.removeItem(key);
      }
    } catch (_) {
      // 忽略存储异常
    }
    // GM 删除分批 idle 执行：同步连环删在条目多时是数秒级冻结。
    const gmKeys = listCacheKeys();
    let index = 0;
    const drain = () => {
      const until = Math.min(index + 5, gmKeys.length);
      for (; index < until; index += 1) {
        try { GM_deleteValue(gmKeys[index]); } catch (_) { /* 忽略存储异常 */ }
      }
      if (index < gmKeys.length) {
        // timeout 兜底：持续繁忙页面上无限期 idle 意味着 GM 层迟迟不删，而
        // toast 已宣布清完——readCache 会穿透命中旧值。2s 强制执行一批 5 次
        // 小删除（毫秒级），远好于永不执行。
        if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(drain, { timeout: 2000 });
        else window.setTimeout(drain, 0);
      }
    };
    if (gmKeys.length) {
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(drain, { timeout: 2000 });
      else window.setTimeout(drain, 0);
    }
  }

  // ===== Fork：章节 / 流式分段 / 断点 =====

  function concatU8(a, b) {
    if (!a.length) return b;
    if (!b.length) return a;
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function readU32(bytes, off) {
    return ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
  }
  function readU64(bytes, off) {
    return readU32(bytes, off) * 0x100000000 + readU32(bytes, off + 4);
  }
  function boxTypeAt(bytes, off) {
    return String.fromCharCode(bytes[off + 4], bytes[off + 5], bytes[off + 6], bytes[off + 7]);
  }
  function walkBoxes(bytes, start, end) {
    const boxes = [];
    let off = start;
    while (off + 8 <= end) {
      const size = readU32(bytes, off);
      if (size < 8 || off + size > end) break; // 半包，留给下一轮补窗口
      boxes.push({ type: boxTypeAt(bytes, off), start: off, size });
      off += size;
    }
    return boxes;
  }
  const CONTAINER_BOXES = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'moof', 'traf', 'mvex', 'edts', 'moof']);
  function collectBoxes(bytes, start, end, type, out = [], depth = 0) {
    if (depth > 6) return out;
    for (const box of walkBoxes(bytes, start, end)) {
      if (box.type === type) out.push(box);
      if (CONTAINER_BOXES.has(box.type)) {
        collectBoxes(bytes, box.start + 8, Math.min(box.start + box.size, end), type, out, depth + 1);
      }
    }
    return out;
  }
  function parseTimescale(bytes, start, end) {
    const mdhd = collectBoxes(bytes, start, end, 'mdhd')[0];
    if (!mdhd) return 1000;
    const version = bytes[mdhd.start + 8];
    return version === 1 ? readU32(bytes, mdhd.start + 28) : readU32(bytes, mdhd.start + 20);
  }
  function parseMoofTimeMs(bytes, moofStart, timescale) {
    const moofSize = readU32(bytes, moofStart);
    const tfdt = collectBoxes(bytes, moofStart + 8, moofStart + moofSize, 'tfdt')[0];
    if (!tfdt) return null;
    const version = bytes[tfdt.start + 8];
    const raw = version === 1 ? readU64(bytes, tfdt.start + 12) : readU32(bytes, tfdt.start + 12);
    return (raw / timescale) * 1000;
  }

  // 带 Range 的请求；CDN 忽略 Range 返回 200 全量时直接拒绝（调用方走兜底）
  let gmRangeUsable = true;

  async function gmRangeRequest(url, start, end) {
    const rangeValue = end == null ? `bytes=${start}-` : `bytes=${start}-${end}`;
    let host = url;
    try { host = new URL(url).host; } catch (_) { /* ignore */ }
    const span = (end == null ? 0 : end - start) + 1;
    const timeoutMs = span <= 256 * 1024 ? 20000 : span <= 2 * 1024 * 1024 ? 45000 : 180000;
    // 优先油猴特权请求（无跨域限制）；传输层失败一次即熔断，后续全部直接走页面 fetch
    if (gmRangeUsable) {
      try {
        return await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: 'GET',
            url,
            headers: { Range: rangeValue },
            responseType: 'arraybuffer',
            timeout: timeoutMs,
            onload: r => {
              if (r.status !== 206) { reject(new Error(`CDN 未返回 206（HTTP ${r.status}，${host}）`)); return; }
              const m = /bytes\s+(\d+)-(\d+)\/(\d+)/i.exec(r.responseHeaders || '');
              if (!m || Number(m[1]) !== start) { reject(new Error('CDN 返回的 Content-Range 不匹配')); return; }
              if (end != null && Number(m[2]) > end) { reject(new Error('CDN 返回了超出请求范围的数据')); return; }
              const bytes = new Uint8Array(r.response || []);
              resolve({ bytes, total: Number(m[3]) });
            },
            onerror: () => { gmRangeUsable = false; reject(new Error(`油猴请求失败（${host}）`)); },
            ontimeout: () => { gmRangeUsable = false; reject(new Error(`请求超时（${host}）`)); },
          });
        });
      } catch (gmError) {
        console.warn('[复制字幕] 油猴 Range 请求失败，本次起改走页面 fetch', gmError.message);
      }
    }
    // 油猴通道失败后的页面兜底：这一步若再抛 TypeError，同样要走错误分类，
    // 否则上层只会看到一句没有信息量的 "Failed to fetch"。
    let resp;
    try {
      resp = await fetch(url, { headers: { Range: rangeValue }, cache: 'no-store' });
    } catch (error) {
      throw describeRequestError(error, url);
    }
    if (resp.status !== 206) throw new Error(`CDN 未返回 206（HTTP ${resp.status}，${host}）`);
    const m = /bytes\s+(\d+)-(\d+)\/(\d+)/i.exec(resp.headers.get('Content-Range') || '');
    if (!m || Number(m[1]) !== start) throw new Error('CDN 返回的 Content-Range 不匹配');
    if (end != null && Number(m[2]) > end) throw new Error('CDN 返回了超出请求范围的数据');
    const bytes = new Uint8Array(await resp.arrayBuffer());
    return { bytes, total: Number(m[3]) };
  }

  // 取音频头部（ftyp+moov+sidx）与 timescale
  async function fetchAudioHeader(url) {
    let size = 1024 * 1024;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { bytes, total } = await gmRangeRequest(url, 0, size - 1);
      const boxes = walkBoxes(bytes, 0, bytes.length);
      const firstMoof = boxes.find(b => b.type === 'moof');
      if (firstMoof) {
        return {
          header: bytes.slice(0, firstMoof.start),
          headerEnd: firstMoof.start,
          timescale: parseTimescale(bytes, 0, firstMoof.start),
          total,
        };
      }
      size *= 8;
    }
    throw new Error('音频头部解析失败（未找到 moof，可能不是 fMP4/DASH 音轨）');
  }

  // 顺序流式走完整条音轨：逐分片（moof+mdat）产出其起始时间与数据，不做任何字节定位探测
  async function* streamWholeFile(url, headerInfo, totalSize, onProgress, stopAfterMs, refreshTrack) {
    let curUrl = url;
    let pos = 0;
    let buf = new Uint8Array(0);
    let eof = false;
    let refreshAttempts = 0;
    while (!eof) {
      while (buf.length < AUDIO_WINDOW_BYTES && pos + buf.length < totalSize) {
        const start = pos + buf.length;
        const want = Math.min(AUDIO_WINDOW_BYTES - buf.length, totalSize - start);
        try {
          const r = await gmRangeRequest(curUrl, start, start + want - 1);
          if (!r.bytes.length) { eof = true; break; }
          buf = concatU8(buf, r.bytes);
        } catch (error) {
          if (refreshTrack && refreshAttempts < 2) {
            refreshAttempts++;
            try {
              const t = await refreshTrack();
              if (t && t.url) { curUrl = t.url; continue; }
            } catch (_) { /* 交给外层抛出 */ }
          }
          throw error;
        }
      }
      let off = 0;
      let fragStart = -1;
      let fragTime = null;
      let consumed = 0;
      while (off + 8 <= buf.length) {
        const size = readU32(buf, off);
        if (size < 8 || off + size > buf.length) break;
        const type = boxTypeAt(buf, off);
        if (type === 'moof') {
          if (fragStart >= 0) {
            yield { timeMs: fragTime, data: buf.slice(fragStart, off) };
            if (stopAfterMs != null && fragTime != null && fragTime > stopAfterMs) return;
          }
          fragStart = off;
          fragTime = parseMoofTimeMs(buf, off, headerInfo.timescale);
        }
        off += size;
        consumed = off;
      }
      pos += consumed;
      if (consumed) buf = buf.slice(consumed);
      if (onProgress) {
        try { onProgress(Math.min(1, pos / Math.max(1, totalSize))); } catch (_) { /* ignore */ }
      }
      const canFill = buf.length < AUDIO_WINDOW_BYTES && pos + buf.length < totalSize;
      if (!consumed && !canFill) {
        eof = true;
        if (fragStart >= 0 && fragStart < buf.length) {
          yield { timeMs: fragTime, data: buf.slice(fragStart) };
        }
      }
    }
  }

  // 把若干分片与文件头拼成一个可独立解码的完整分片文件
  function concatChunk(header, parts) {
    let total = header.length;
    for (const p of parts) total += p.length;
    const chunk = new Uint8Array(total);
    chunk.set(header, 0);
    let c = header.length;
    for (const p of parts) { chunk.set(p, c); c += p.length; }
    return chunk;
  }

  // 断点改存 sessionStorage：GM_getValue/GM_setValue 是同步扩展桥，每片识别都
  // 穿一次会在长视频 ASR 期间周期性卡主线程。会话层仍可在刷新后续传，且天然
  // 受浏览器约 5MB 配额约束；这里再用条目帽和顺序索引控制增长。
  const CHECKPOINT_INDEX_KEY = `${CHECKPOINT_PREFIX}__order__`;
  const CHECKPOINT_MAX_ENTRIES = 128;
  let checkpointOrderCache = null;
  function checkpointKey(videoKey, selHash, rangeIdx, chunkIdx) {
    return `${CHECKPOINT_PREFIX}${videoKey}|${selHash}|${rangeIdx}|${chunkIdx}`;
  }
  function loadCheckpointOrder() {
    if (Array.isArray(checkpointOrderCache)) return checkpointOrderCache;
    try {
      const parsed = JSON.parse(sessionStorage.getItem(CHECKPOINT_INDEX_KEY) || '[]');
      checkpointOrderCache = Array.isArray(parsed) ? parsed.filter(k => typeof k === 'string') : [];
    } catch (_) { checkpointOrderCache = []; }
    return checkpointOrderCache;
  }
  function saveCheckpointOrder(order) {
    checkpointOrderCache = order;
    try { sessionStorage.setItem(CHECKPOINT_INDEX_KEY, JSON.stringify(order)); } catch (_) { /* ignore */ }
  }
  function evictOldestCheckpoints(count) {
    const order = loadCheckpointOrder();
    const dropped = order.splice(0, Math.max(0, count));
    for (const key of dropped) {
      try { sessionStorage.removeItem(key); } catch (_) { /* ignore */ }
    }
    saveCheckpointOrder(order);
  }
  function readCheckpoint(key) {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || Date.now() - Date.parse(parsed.cachedAt) > CHECKPOINT_MAX_AGE_MS) return null;
      return parsed.value;
    } catch (_) { return null; }
  }
  function writeCheckpoint(key, value) {
    let serialized;
    try { serialized = JSON.stringify({ value, cachedAt: new Date().toISOString() }); } catch (_) { return; }
    if (serializedSizeBytes(serialized) > 256 * 1024) return;
    try {
      sessionStorage.setItem(key, serialized);
    } catch (_) {
      // 配额满时先淘汰最旧几片再重试，仍失败就放弃该片断点（不影响识别结果）。
      evictOldestCheckpoints(5);
      try { sessionStorage.setItem(key, serialized); } catch (_) { return; }
    }
    const order = loadCheckpointOrder().filter(k => k !== key);
    order.push(key);
    while (order.length > CHECKPOINT_MAX_ENTRIES) {
      const dropped = order.shift();
      try { sessionStorage.removeItem(dropped); } catch (_) { /* ignore */ }
    }
    saveCheckpointOrder(order);
  }

  function sweepExpiredCheckpoints() {
    const run = () => {
      let order = loadCheckpointOrder();
      if (!order.length) {
        // 兼容没有索引的旧会话数据：只扫描一次。
        try {
          for (let i = 0; i < sessionStorage.length; i += 1) {
            const key = sessionStorage.key(i);
            if (key && key.startsWith(CHECKPOINT_PREFIX) && key !== CHECKPOINT_INDEX_KEY) order.push(key);
          }
        } catch (_) { /* 存储不可用时跳过 */ }
      }
      const stale = order.filter(key => {
        try { return Date.now() - Date.parse(JSON.parse(sessionStorage.getItem(key) || '{}').cachedAt) > CHECKPOINT_MAX_AGE_MS; }
        catch (_) { return true; }
      });
      let index = 0;
      const drain = () => {
        const until = Math.min(index + 5, stale.length);
        for (; index < until; index += 1) {
          try { sessionStorage.removeItem(stale[index]); } catch (_) { /* ignore */ }
        }
        const staleSet = new Set(stale);
        saveCheckpointOrder(loadCheckpointOrder().filter(k => !staleSet.has(k)));
        if (index < stale.length) window.requestIdleCallback(drain, { timeout: 2000 });
      };
      if (stale.length) drain();
    };
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 5000 });
    else window.setTimeout(run, 0);
  }
  function clearCheckpointsFor(videoKey, selHash) {
    const prefix = `${CHECKPOINT_PREFIX}${videoKey}|${selHash}|`;
    const dropped = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(prefix)) dropped.push(key);
    }
    for (const key of dropped) {
      try { sessionStorage.removeItem(key); } catch (_) { /* ignore */ }
    }
    const droppedSet = new Set(dropped);
    saveCheckpointOrder(loadCheckpointOrder().filter(k => !droppedSet.has(k)));
  }
  function clearAllCheckpoints() {
    let count = 0;
    for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(CHECKPOINT_PREFIX) && key !== CHECKPOINT_INDEX_KEY) {
        try { sessionStorage.removeItem(key); count++; } catch (_) { /* ignore */ }
      }
    }
    saveCheckpointOrder([]);
    // 兼容清理旧版本仍写在 GM 里的断点。
    if (typeof GM_listValues === 'function' && typeof GM_deleteValue === 'function') {
      try {
        for (const key of GM_listValues()) {
          if (key.startsWith(CHECKPOINT_PREFIX)) {
            try { GM_deleteValue(key); count++; } catch (_) { /* ignore */ }
          }
        }
      } catch (_) { /* ignore */ }
    }
    return count;
  }

  // ===== 本页执行的性能护栏：确保识别不会拖死页面 =====
  function heapInfo() {
    try {
      const m = performance.memory;
      return m ? { used: m.usedJSHeapSize, limit: m.jsHeapSizeLimit } : null;
    } catch (_) { return null; }
  }
  const sleep0 = () => new Promise(r => setTimeout(r, 0));
  async function heapGuard(stageText) {
    const h = heapInfo();
    if (!h || !h.limit) return;
    const ratio = h.used / h.limit;
    if (ratio > 0.8) {
      throw new Error(`内存占用已达上限的 ${Math.round(ratio * 100)}%，为保护页面已中止识别；重试时会自动跳过已完成的分片`);
    }
    if (ratio > 0.6) {
      updateProgress('内存偏高，暂停 2 秒等待回收…', null, stageText || '');
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  // 有界并发：在途总字节不超过预算，顺序由 index 保证
  async function mapWithBudget(iter, fn, budgetBytes) {
    const out = [];
    const running = new Set();
    let inflight = 0;
    let index = 0;
    let pullDone = false;
    let error = null;
    let pendingItem = null;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    while ((!pullDone && !error) || running.size) {
      // 单调度器 + 单项预取：先拿到描述符的 total，再决定是否发任务，避免
      // 两个 worker 同时 await iter.next() 后在计数前一起冲出预算。
      if (!pendingItem && !pullDone && !error) {
        const item = await iter.next();
        if (item.done) pullDone = true;
        else pendingItem = { value: item.value, idx: index++ };
      }
      if (pendingItem && running.size < ASR_CONCURRENCY) {
        const size = Math.max(0, Number(pendingItem.value?.total) || 0);
        if (inflight + size <= budgetBytes || running.size === 0) {
          const item = pendingItem;
          pendingItem = null;
          inflight += size;
          let task;
          task = Promise.resolve()
            .then(() => fn(item.value, item.idx))
            .then(value => { out[item.idx] = value; })
            .catch(caught => { error = caught; })
            .finally(() => {
              inflight -= size;
              running.delete(task);
            });
          running.add(task);
          continue;
        }
      }
      if (running.size) await Promise.race(running);
      else if (!pullDone && !error) await sleep(60);
    }
    if (error) throw error;
    return out;
  }

  async function fetchVideoChapters(video) {
    if (video.site !== 'bilibili') return null;
    try {
      const params = new URLSearchParams({ cid: String(video.cid) });
      if (video.bvid) params.set('bvid', video.bvid);
      else if (video.aid) params.set('aid', String(video.aid));
      const result = await requestJson(`https://api.bilibili.com/x/player/v2?${params.toString()}`);
      if (!result || result.code !== 0) return null;
      const raw = Array.isArray(result.data && result.data.view_points) ? result.data.view_points : [];
      const points = raw.filter(p => p && Number.isFinite(Number(p.from)) && Number.isFinite(Number(p.to)) && Number(p.to) > Number(p.from));
      if (points.length < 2) return null; // 0/1 个点等于没有章节
      return points.map((p, i) => ({
        id: `ch-${i}-${Number(p.from)}`,
        title: String(p.content || `章节 ${i + 1}`).slice(0, 60),
        startMs: Number(p.from) * 1000,
        endMs: Number(p.to) * 1000,
      }));
    } catch (error) {
      console.warn('[复制字幕] 章节获取失败，按无章节处理', error);
      return null;
    }
  }

  // 章节读取统一入口：先读缓存，未命中再请求接口；无章节（含非 B 站站点）返回空数组。
  // 否定结果按空数组缓存——readCache 对 null 一律视为未命中，不缓存会导致每次点击都重新请求。
  async function loadVideoChapters(video, videoKey) {
    let chapters = readCache(CHAPTER_CACHE_PREFIX, videoKey);
    if (chapters === null || chapters === undefined) {
      chapters = await fetchVideoChapters(video);
      writeCache(CHAPTER_CACHE_PREFIX, videoKey, Array.isArray(chapters) ? chapters : []);
    }
    return Array.isArray(chapters) ? chapters : [];
  }

  function selectionHash(selection) {
    if (!selection || selection.mode === 'full') return 'full';
    return 'ch:' + selection.ranges.map(r => r.id || r.startMs).join(',');
  }
  function selectionDurationMs(selection, totalMs) {
    if (!selection || selection.mode === 'full') return totalMs;
    return selection.ranges.reduce((sum, r) => sum + Math.max(0, r.endMs - r.startMs), 0);
  }
  function fmtClock(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return (h ? `${h}:${String(m).padStart(2, '0')}` : `${m}`) + `:${String(ss).padStart(2, '0')}`;
  }

  // options：title/hint/okText 供字幕复制等场景复用同一面板，缺省为语音识别文案。
  function showChapterPanel(chapters, track, options = {}) {
    return new Promise(resolve => {
      console.log('[复制字幕] 章节数据', chapters);
      const totalMs = (track && track.duration ? track.duration : 0) * 1000;
      // shadow DOM 承载，页面自身 CSS 无法穿透，杜绝样式干扰
      const host = document.createElement('div');
      host.id = 'bili-sub-chapter-host';
      host.style.cssText = 'position:fixed;inset:0;z-index:2147483646';
      const root = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = `
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:14px/1.5 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#222}
        .panel{background:#fff;color:#222;border-radius:10px;box-shadow:0 8px 40px rgba(0,0,0,.35);width:min(430px,92vw);max-height:80vh;display:flex;flex-direction:column}
        .title{font-size:16px;font-weight:600;padding:14px 16px 4px;color:#222}
        .hint{font-size:12px;color:#888;padding:0 16px 8px;display:flex;justify-content:space-between;align-items:center;gap:8px}
        .hint button.link{border:none;background:none;color:#00aeec;cursor:pointer;font-size:12px;padding:0;flex:none}
        .list{overflow-y:auto;padding:4px 16px;flex:1}
        .row{display:flex;align-items:center;gap:8px;padding:7px 6px;border-radius:6px;cursor:pointer;color:#222;font-size:14px}
        .row:hover{background:#f2f3f5}
        .row input{width:15px;height:15px;cursor:pointer;flex:none;margin:0}
        .row.dim{opacity:.45}
        .full{font-weight:600;border-bottom:1px solid #eee;margin-bottom:4px}
        .actions{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #eee}
        .actions button{border:1px solid #d9d9d9;background:#fff;border-radius:6px;padding:6px 16px;cursor:pointer;font-size:13px;color:#222}
        .actions button.ok{background:#00aeec;border-color:#00aeec;color:#fff}
      `;
      root.appendChild(style);
      const overlay = document.createElement('div');
      overlay.className = 'overlay';
      const panel = document.createElement('div');
      panel.className = 'panel';
      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = options.title || '选择识别范围';
      const hint = document.createElement('div');
      hint.className = 'hint';
      const hintText = document.createElement('span');
      hintText.textContent = options.hint || '默认全篇；取消“全篇”后可自由勾选章节，仅识别所选内容。';
      hint.appendChild(hintText);
      // 全选/清空：章节多的视频一键勾选或取消，避免逐个点击。
      const toggleAllBtn = document.createElement('button');
      toggleAllBtn.type = 'button';
      toggleAllBtn.className = 'link';
      toggleAllBtn.textContent = '全选/清空';
      toggleAllBtn.addEventListener('click', () => {
        const anyUnchecked = boxes.some(b => !b.cb.checked);
        for (const b of boxes) b.cb.checked = anyUnchecked;
        fullCb.checked = !anyUnchecked;
        syncMode();
      });
      hint.appendChild(toggleAllBtn);
      const list = document.createElement('div');
      list.className = 'list';

      const fullRow = document.createElement('label');
      fullRow.className = 'row full';
      const fullCb = document.createElement('input');
      fullCb.type = 'checkbox';
      fullCb.checked = true;
      const fullText = document.createElement('span');
      fullText.textContent = totalMs ? `全篇（${fmtClock(totalMs)}）` : '全篇（不分章）';
      fullRow.appendChild(fullCb);
      fullRow.appendChild(fullText);
      list.appendChild(fullRow);

      const boxes = [];
      chapters.forEach((ch, i) => {
        const row = document.createElement('label');
        row.className = 'row dim';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = false;
        const span = document.createElement('span');
        // 渲染期兜底：标题为空也显示“章节 N”，绝不留空行
        span.textContent = `${ch.title || `章节 ${i + 1}`}（${fmtClock(ch.startMs)} - ${fmtClock(ch.endMs)}）`;
        span.title = JSON.stringify(ch);
        row.appendChild(cb);
        row.appendChild(span);
        list.appendChild(row);
        boxes.push({ cb, row });
      });

      const syncMode = () => {
        const full = fullCb.checked;
        for (const b of boxes) b.row.classList.toggle('dim', full);
      };
      fullCb.addEventListener('change', () => {
        if (fullCb.checked) for (const b of boxes) b.cb.checked = false;
        syncMode();
      });
      for (const b of boxes) {
        b.cb.addEventListener('change', () => {
          if (b.cb.checked) fullCb.checked = false;
          syncMode();
        });
      }

      const actions = document.createElement('div');
      actions.className = 'actions';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.textContent = '取消';
      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.textContent = options.okText || '开始识别';
      okBtn.className = 'ok';
      actions.appendChild(cancelBtn);
      actions.appendChild(okBtn);

      const close = result => {
        window.removeEventListener('keydown', onKey);
        host.remove();
        resolve(result);
      };
      const onKey = e => { if (e.key === 'Escape') close(null); };
      cancelBtn.addEventListener('click', () => close(null));
      okBtn.addEventListener('click', () => {
        if (fullCb.checked) { close({ mode: 'full' }); return; }
        const picked = chapters.filter((_, i) => boxes[i].cb.checked);
        if (!picked.length) { showToast('请至少勾选一个章节，或保持全篇'); return; }
        close({ mode: 'chapters', ranges: picked });
      });
      overlay.addEventListener('click', e => { if (e.target === overlay) close(null); });
      window.addEventListener('keydown', onKey);

      panel.appendChild(title);
      panel.appendChild(hint);
      panel.appendChild(list);
      panel.appendChild(actions);
      overlay.appendChild(panel);
      root.appendChild(overlay);
      document.body.appendChild(host);
    });
  }

  // ===== 字幕检索（Ctrl+F）=====
  // 在 B 站视频页按 Ctrl/Cmd+F 弹出检索框，索引当前分P的字幕，
  // 命中项带时间点，可上下切换并跳转播放进度。

  // 纯函数：把字幕行拆成命中列表。一行内多次出现算多个命中，
  // 这样计数准确，上下切换也能逐个走完同一行里的所有出现位置。
  function buildSubtitleMatches(lines, query) {
    const q = String(query == null ? '' : query).trim();
    if (!q || !Array.isArray(lines)) return [];
    const needle = q.toLowerCase();
    const matches = [];
    for (let i = 0; i < lines.length; i++) {
      const item = lines[i];
      if (!item || typeof item !== 'object') continue;
      const content = String(item.content ?? '');
      if (!content) continue;
      const haystack = content.toLowerCase();
      let from = 0;
      for (;;) {
        const at = haystack.indexOf(needle, from);
        if (at < 0) break;
        matches.push({
          index: i,
          from: Number(item.from) || 0,
          to: Number(item.to) || 0,
          content,
          matchStart: at,
          matchLength: needle.length,
        });
        from = at + Math.max(1, needle.length);
      }
    }
    return matches;
  }

  // 跳转播放进度。B 站新版播放器会异步重建 <video>，且窗口上提供了统一的
  // player.seek()；只写第一次 querySelector 到的 currentTime 常在元数据加载前
  // 被丢弃，随后又回到 0。这里优先走播放器 API，并在播放器就绪后复核/重试。
  function getBilibiliPlayer() {
    try {
      const player = unsafeWindowOrWindow().player;
      return player && (typeof player === 'object' || typeof player === 'function') ? player : null;
    } catch (_) {
      return null;
    }
  }

  function findVisibleVideo(root) {
    if (!root) return null;
    try {
      for (const video of root.querySelectorAll('video')) {
        if (video.offsetWidth || video.offsetHeight || video.getClientRects().length) return video;
      }
      // 防御新播放器把 video 放进 Shadow DOM 的情况；普通页面第一轮就能命中。
      for (const el of root.querySelectorAll('*')) {
        if (!el.shadowRoot) continue;
        const video = findVisibleVideo(el.shadowRoot);
        if (video) return video;
      }
    } catch (_) { /* 播放器重渲染时节点可能已脱离，忽略本次探测 */ }
    return null;
  }

  let activeVideoCache = null;
  function getActiveVideoElement() {
    const player = getBilibiliPlayer();
    if (player && typeof player.mediaElement === 'function') {
      try {
        const video = player.mediaElement();
        if (video && typeof video.currentTime === 'number') return video;
      } catch (_) { /* 继续走 DOM 兜底 */ }
    }
    // 播放器重渲染会换 video；旧节点脱离文档后才重新扫 DOM，避免时间戳等待
    // 轮询在高 churn 页面反复遍历整棵树。
    if (activeVideoCache && activeVideoCache.isConnected !== false) return activeVideoCache;
    activeVideoCache = findVisibleVideo(document);
    return activeVideoCache;
  }

  function getPlayerCurrentTime() {
    const player = getBilibiliPlayer();
    if (player && typeof player.getCurrentTime === 'function') {
      try {
        const value = player.getCurrentTime();
        if (Number.isFinite(value)) return value;
      } catch (_) { /* 继续读 video */ }
    }
    const video = getActiveVideoElement();
    return video && Number.isFinite(video.currentTime) ? video.currentTime : null;
  }

  function clampSeekTarget(seconds) {
    const target = Math.max(0, Number(seconds) || 0);
    const player = getBilibiliPlayer();
    const video = getActiveVideoElement();
    let duration = NaN;
    // player.getDuration() 有时比真实 media duration 多约 1 秒；取两者较小值，
    // 否则减 1 秒后仍可能正好落在 video.duration 上，播放时依旧触发 ended。
    if (video) {
      const value = Number(video.duration);
      if (Number.isFinite(value) && value > 0) duration = value;
    }
    if (player && typeof player.getDuration === 'function') {
      try {
        const value = Number(player.getDuration());
        if (Number.isFinite(value) && value > 0 && (!Number.isFinite(duration) || value < duration)) {
          duration = value;
        }
      } catch (_) { /* 忽略 */ }
    }
    // 不落到 exact duration：B 站此时会把 video 标记为 ended，用户再点播放
    // 会直接从 0 重头开始（例如 t=19590 但视频实际只有 19289 秒）。
    return Number.isFinite(duration) && duration > 0
      ? Math.min(target, Math.max(0, duration - 1))
      : target;
  }

  function seekActivePlayerOnce(seconds) {
    const target = clampSeekTarget(seconds);
    const player = getBilibiliPlayer();
    if (player && typeof player.seek === 'function') {
      try {
        player.seek(target);
        return true;
      } catch (_) { /* 播放器尚未初始化时退回 video */ }
    }
    const video = getActiveVideoElement();
    if (!video || typeof video.currentTime !== 'number') return false;
    try {
      // readyState=0 时 B 站也可能已经拿到 duration；完全没有元数据则等下一次重试。
      if (video.readyState === 0 && !Number.isFinite(video.duration)) return false;
      video.currentTime = target;
      return true;
    } catch (_) {
      return false;
    }
  }

  let seekRequestSeq = 0;
  let seekRetryTimer = 0;
  function seekPlayer(seconds) {
    window.clearTimeout(seekRetryTimer);
    const requestId = ++seekRequestSeq;
    const target = clampSeekTarget(seconds);
    const deadline = Date.now() + 5000;
    let stableSince = 0;
    const tick = () => {
      if (requestId !== seekRequestSeq) return false;
      const current = getPlayerCurrentTime();
      const near = current !== null
        && Math.abs(current - target) <= Math.max(1.5, target * 0.02);
      if (near) {
        if (!stableSince) stableSince = Date.now();
        if (Date.now() - stableSince >= 600) return true;
      } else {
        stableSince = 0;
        seekActivePlayerOnce(target);
      }
      if (Date.now() >= deadline) return false;
      seekRetryTimer = window.setTimeout(tick, 200);
      return false;
    };
    return tick();
  }

  // URL 时间戳：B 站部分入口只认 ?t=秒数，且要等播放器开始加载后才应用；
  // 新标签页或 SPA 跳转时偶尔会直接从 0 起播。这里在页面加载/路由变化后补一次定位。
  function parseTimestampValue(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return null;
    if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
    const parts = text.split(':');
    if (parts.length < 2 || parts.length > 3) return null;
    if (parts.some(part => !/^\d+(?:\.\d+)?$/.test(part))) return null;
    const values = parts.map(Number);
    if (values.slice(1).some(value => value >= 60)) return null;
    return values.reduce((total, value) => total * 60 + value, 0);
  }

  let urlTimestampCacheHref = '';
  let urlTimestampCache = null;
  function getUrlTimestamp() {
    const href = location.href;
    if (href === urlTimestampCacheHref) return urlTimestampCache;
    urlTimestampCacheHref = href;
    urlTimestampCache = null;
    try {
      const url = new URL(href);
      const hashMatch = url.hash.match(/(?:^#|[&?])t=([^&]+)/);
      const candidates = [url.searchParams.get('t'), hashMatch && hashMatch[1]];
      for (const raw of candidates) {
        const seconds = parseTimestampValue(raw);
        if (seconds !== null && seconds > 0) {
          urlTimestampCache = { key: `${location.pathname}${url.search}${url.hash}`, seconds };
          return urlTimestampCache;
        }
      }
    } catch (_) { /* 非标准 URL 环境忽略 */ }
    return null;
  }

  let urlTimestampHandledKey = '';
  let urlTimestampState = null;
  function cancelUrlTimestampSeek() {
    if (!urlTimestampState) return;
    window.clearTimeout(urlTimestampState.timer);
    window.removeEventListener('pointerdown', urlTimestampState.onInteract, true);
    window.removeEventListener('keydown', urlTimestampState.onInteract, true);
    window.removeEventListener('touchstart', urlTimestampState.onInteract, true);
    urlTimestampState = null;
  }

  function scheduleUrlTimestampTick(delay = 500) {
    const state = urlTimestampState;
    if (!state) return;
    window.clearTimeout(state.timer);
    state.timer = window.setTimeout(tickUrlTimestampSeek, delay);
  }

  function tickUrlTimestampSeek() {
    const state = urlTimestampState;
    if (!state) return;
    const info = getUrlTimestamp();
    if (!info || info.key !== state.key) {
      cancelUrlTimestampSeek();
      return;
    }
    const video = getActiveVideoElement();
    // 冷启动时 B 站可能只创建了空 video（readyState=0），此时反复调 seek()
    // 反而会干扰播放器初始化。等元数据/可播放状态就绪后再定位；用户点播放时
    // 也会由 play/canplay 事件立即唤醒，不必等下一个轮询周期。
    if (!video || video.readyState < 1) {
      if (Date.now() >= state.deadline) cancelUrlTimestampSeek();
      else scheduleUrlTimestampTick(500);
      return;
    }
    const target = clampSeekTarget(state.seconds);
    const duration = Number(video.duration);
    if (Number.isFinite(duration) && duration > 0 && state.seconds > duration && !state.notified) {
      state.notified = true;
      if (typeof showToast === 'function') showToast('时间戳超出视频时长，已定位到结尾');
    }
    const current = getPlayerCurrentTime();
    // 播放器正常播放时 currentTime 会不断向前走，不能用绝对差值判断“稳定”，
    // 否则会把正在播放的画面反复拽回目标点。只要不早于目标点（留一点误差）就
    // 视为已命中；若播放器晚一点把进度重置回 0，则会再次进入下面的重试分支。
    const outOfRange = Number.isFinite(duration) && duration > 0 && state.seconds > duration;
    const atEnd = outOfRange && (video.ended || (current !== null && current >= duration - 0.05));
    const near = current !== null
      && current >= target - Math.max(1.5, target * 0.02)
      && !atEnd;
    if (near) {
      if (!state.stableSince) state.stableSince = Date.now();
    } else {
      state.stableSince = 0;
      if (!video.seeking) seekActivePlayerOnce(target);
    }
    // 连续稳定一小段时间才收工，避免播放器晚一点又把进度重置回 0。
    if (near && Date.now() - state.stableSince >= 2500) {
      cancelUrlTimestampSeek();
      return;
    }
    if (Date.now() >= state.deadline) {
      cancelUrlTimestampSeek();
      return;
    }
    scheduleUrlTimestampTick(500);
  }

  function scheduleUrlTimestampSeek() {
    const info = getUrlTimestamp();
    if (!info) {
      urlTimestampHandledKey = '';
      cancelUrlTimestampSeek();
      return;
    }
    if (info.key === urlTimestampHandledKey) return;
    urlTimestampHandledKey = info.key;
    cancelUrlTimestampSeek();
    // 尚未到达目标时间时用户点「播放」是正常操作，不能取消定位；只有已经
    // 定位成功后才允许用户随时接管，避免和手动跳转打架。
    const onInteract = () => {
      if (urlTimestampState && urlTimestampState.stableSince) cancelUrlTimestampSeek();
    };
    urlTimestampState = {
      key: info.key,
      seconds: info.seconds,
      deadline: Date.now() + 60000,
      stableSince: 0,
      notified: false,
      timer: 0,
      onInteract,
    };
    window.addEventListener('pointerdown', onInteract, true);
    window.addEventListener('keydown', onInteract, true);
    window.addEventListener('touchstart', onInteract, true);
    tickUrlTimestampSeek();
  }

  function installUrlTimestampSeek() {
    window.addEventListener('popstate', scheduleUrlTimestampSeek);
    window.addEventListener('hashchange', scheduleUrlTimestampSeek);
    for (const type of ['play', 'loadedmetadata', 'canplay', 'seeked', 'ended']) {
      window.addEventListener(type, () => {
        if (urlTimestampState) scheduleUrlTimestampTick(0);
      }, true);
    }
    for (const method of ['pushState', 'replaceState']) {
      const original = history[method];
      if (typeof original !== 'function') continue;
      history[method] = function (...args) {
        const result = original.apply(this, args);
        window.setTimeout(scheduleUrlTimestampSeek, 0);
        return result;
      };
    }
    scheduleUrlTimestampSeek();
  }

  // festival 活动页有两个站内问题：
  // 1. onActivityKey() 在 initPlayer() 后又以相同 aid/cid/bvid 调一次 player.reload()，
  //    造成同视频二次加载；这里只跳过参数完全相同的冗余 reload。
  // 2. wideHandler() 自动执行 scrollTo(0, 273)，而顶栏 disableSticky=true，滚出视口后
  //    看起来像消失；这里只拦截这一处自动滚动，不影响用户手动滚动。
  function installFestivalPlayerGuards() {
    if (site !== 'bilibili' || !location.pathname.startsWith('/festival/')) return;
    const pageWindow = unsafeWindowOrWindow();
    const originalScrollTo = pageWindow.scrollTo;
    if (typeof originalScrollTo === 'function') {
      pageWindow.scrollTo = function (...args) {
        const [x, y] = args;
        const isAutoWideScroll = (args.length === 2 && Number(x) === 0 && Number(y) === 273)
          || (args.length === 1 && x && typeof x === 'object'
            && Number(x.top) === 273 && (x.left === undefined || Number(x.left) === 0));
        if (isAutoWideScroll) return;
        return originalScrollTo.apply(this, args);
      };
    }

    const patchPlayer = player => {
      if (!player || typeof player.reload !== 'function' || player.reload.__bcsNoopReloadPatched) return player;
      const originalReload = player.reload;
      const wrappedReload = function (...args) {
        const config = args[0];
        let manifest = null;
        try { manifest = typeof this.getManifest === 'function' ? this.getManifest() : null; } catch (_) { /* 忽略 */ }
        let reference = manifest;
        if (!reference) {
          const state = pageWindow.__INITIAL_STATE__ || {};
          reference = state.videoInfo || state.videoData || null;
        }
        const sameVideo = reference && config
          && config.aid != null && reference.aid != null && Number(config.aid) === Number(reference.aid)
          && config.cid != null && reference.cid != null && Number(config.cid) === Number(reference.cid)
          && (!config.bvid || !reference.bvid || config.bvid === reference.bvid);
        if (sameVideo) return Promise.resolve();
        return originalReload.apply(this, args);
      };
      wrappedReload.__bcsNoopReloadPatched = true;
      player.reload = wrappedReload;
      return player;
    };

    const patchNano = nano => {
      if (!nano || typeof nano.createPlayer !== 'function' || nano.createPlayer.__bcsCreatePlayerPatched) return nano;
      const originalCreatePlayer = nano.createPlayer;
      const wrappedCreatePlayer = function (...args) {
        return patchPlayer(originalCreatePlayer.apply(this, args));
      };
      wrappedCreatePlayer.__bcsCreatePlayerPatched = true;
      nano.createPlayer = wrappedCreatePlayer;
      return nano;
    };

    let nanoValue = pageWindow.nano;
    if (nanoValue) patchNano(nanoValue);
    try {
      Object.defineProperty(pageWindow, 'nano', {
        configurable: true,
        enumerable: true,
        get: () => nanoValue,
        set: value => { nanoValue = patchNano(value); },
      });
    } catch (_) {
      // 极端页面禁止重定义 window.nano 时，短轮询兜底，不改变任何业务逻辑。
      let attempts = 0;
      const timer = pageWindow.setInterval(() => {
        attempts += 1;
        if (pageWindow.nano) patchNano(pageWindow.nano);
        if (attempts >= 100) pageWindow.clearInterval(timer);
      }, 50);
    }
  }

  // 数据层：复用既有字幕链路，结果按 视频:分P:语言 缓存（换 P 自然隔离）。
  // ===== 字幕行的紧凑序列化 =====
  // JSON 数组里 {from,to,content} 三个键名对每条重复一遍，2356 条就要多出几十 KB
  // 纯键名。改成制表符分隔的纯文本，实测体积约为 JSON 的 1/3（203KB → 66KB），
  // 直接减轻 sessionStorage 与 GM 存储的占用。
  // content 里的 \ 和 \t、\n 先转义，避免与分隔符冲突；解析用快路径（无转义直返）。
  const escapeSubtitleText = s => {
    return String(s ?? '')
      .replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t');
  };
  const unescapeSubtitleText = s => {
    if (s.indexOf('\\') < 0) return s;
    let out = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\\' && i + 1 < s.length) {
        const next = s[i + 1];
        if (next === 'n') { out += '\n'; i += 1; continue; }
        if (next === 't') { out += '\t'; i += 1; continue; }
        if (next === '\\') { out += '\\'; i += 1; continue; }
      }
      out += s[i];
    }
    return out;
  };
  function encodeSubtitleLines(lines) {
    return lines.map(l =>
      `${Number(l?.from) || 0}\t${Number(l?.to) || 0}\t${escapeSubtitleText(l?.content)}`
    ).join('\n');
  }
  function decodeSubtitleLines(text) {
    if (typeof text !== 'string' || !text) return [];
    const out = [];
    for (const line of text.split('\n')) {
      const i = line.indexOf('\t');
      if (i < 0) continue;
      const j = line.indexOf('\t', i + 1);
      if (j < 0) continue;
      out.push({
        from: Number(line.slice(0, i)) || 0,
        to: Number(line.slice(i + 1, j)) || 0,
        content: unescapeSubtitleText(line.slice(j + 1)),
      });
    }
    return out;
  }
  // 缓存里 value 为字符串 = 紧凑格式；为数组 = v2.7.2 及更早的 JSON 数组（兼容读取）。
  function normalizeSubtitleLines(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return decodeSubtitleLines(value);
    return [];
  }

  // 字幕行缓存淘汰：超额时按写入顺序丢最早的，避免把 sessionStorage 撑爆。
  function pruneSubtitleLinesCache(freshKey) {
    let order = [];
    try { order = JSON.parse(sessionStorage.getItem(SUBTITLE_LINES_INDEX_KEY) || '[]'); } catch (_) { /* 忽略 */ }
    if (!Array.isArray(order)) order = [];
    order = order.filter(key => key !== freshKey);
    order.push(freshKey);
    const dropped = [];
    while (order.length > SUBTITLE_LINES_MAX_ENTRIES) {
      const key = order.shift();
      if (key && key !== freshKey) dropped.push(key);
    }
    try { sessionStorage.setItem(SUBTITLE_LINES_INDEX_KEY, JSON.stringify(order)); } catch (_) { /* 忽略 */ }
    for (const key of dropped) {
      try { sessionStorage.removeItem(key); } catch (_) { /* 忽略 */ }
      // 字幕行自 v2.7.4 起只存会话层；旧 GM 残留由启动迁移统一清理，
      // 不在播放/复制热路径里再穿一次同步 GM 桥。
      deleteMemoryCache(key);
    }
  }

  // 字幕行的唯一缓存源。整篇、章节、检索三条链路都从这里取原始 [{from,to,content}]，
  // 各自在内存里派生——避免"整篇一份字符串 + 每个章节组合各一份字符串"的重复占用，
  // 也避免整篇取过之后章节还要再拉一次。ASR 结果没有时间戳，仍走 BODY_CACHE_PREFIX。

  // ASR 纯文本 → 带"伪时间点"的字幕行：识别结果没有时间戳，按句末标点/换行切句
  // 后把总时长均摊到每句，让检索/列表至少能跳到大致进度。检索面板内识别与
  // “回填已识别结果”两条路径共用这一份逻辑。
  function buildPseudoSubtitleLines(text, totalSeconds) {
    const chunks = String(text).split(/(?<=[。！？!?\n])/);
    const total = Math.max(1, Number(totalSeconds) || 0);
    return chunks
      .map((c, i) => ({ from: (i / chunks.length) * total, to: ((i + 1) / chunks.length) * total, content: c.trim() }))
      .filter(x => x.content);
  }

  async function loadSubtitleLines(videoArg, languageArg) {
    const video = videoArg || resolveCurrentVideo();
    const videoKey = videoCacheKey(video);
    const lang = languageArg || document.getElementById(SELECT_ID)?.value || 'auto';
    const cacheKey = `${videoKey}:${lang}`;
    const cached = readCache(SUBTITLE_LINES_PREFIX, cacheKey);
    if (cached != null) {
      const lines = normalizeSubtitleLines(cached);
      publishAiSubtitle(video, normalizeSubtitle(lines), 'platform');
      return { lines, lang, videoKey };
    }
    const subtitles = await fetchSubtitleMeta(video);
    const subtitle = chooseSubtitle(subtitles, lang);
    if (!subtitle?.subtitle_url) return null;
    const lines = await fetchSubtitleBodyFresh(video, subtitle, lang);
    if (Array.isArray(lines) && lines.length) {
      writeCache(SUBTITLE_LINES_PREFIX, cacheKey, encodeSubtitleLines(lines));
      pruneSubtitleLinesCache(`${SUBTITLE_LINES_PREFIX}${cacheKey}`);
    }
    const normalizedLines = Array.isArray(lines) ? lines : [];
    publishAiSubtitle(video, normalizeSubtitle(normalizedLines), 'platform');
    return { lines: normalizedLines, lang, videoKey };
  }

  // 面板。Shadow DOM 骨架沿用 showChapterPanel，避免被页面 CSS 穿透。
  // v2.9.0：无模式开关——输入框有字列命中、没字列全部字幕，视图由输入内容决定。
  function openSubtitleFind() {
    if (document.getElementById(FIND_PANEL_HOST_ID)) {
      // 已打开则聚焦输入框并全选，不开第二个
      const host = document.getElementById(FIND_PANEL_HOST_ID);
      const input = host.shadowRoot?.querySelector('.q');
      if (input) { input.focus(); input.select(); }
      return;
    }

    const host = document.createElement('div');
    host.id = FIND_PANEL_HOST_ID;
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483646';
    const root = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = `
      .overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding-top:9vh;font:14px/1.5 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#222}
      .panel{background:#fff;color:#222;border-radius:10px;box-shadow:0 8px 40px rgba(0,0,0,.35);width:min(560px,92vw);max-height:74vh;display:flex;flex-direction:column}
      .top{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #eee}
      .q{flex:1;border:1px solid #d9d9d9;border-radius:6px;padding:8px 10px;font-size:14px;color:#222;outline:none;min-width:0}
      .q:focus{border-color:#00aeec}
      .count{font-size:12px;color:#888;flex:none;white-space:nowrap}
      .count b{color:#00aeec;font-weight:600}
      .x{border:none;background:none;color:#999;cursor:pointer;font-size:18px;line-height:1;padding:2px 6px;flex:none}
      .x:hover{color:#333}
      .list{overflow-y:auto;padding:6px 0;flex:1;min-height:60px}
      .row{display:flex;align-items:baseline;gap:10px;padding:8px 14px;cursor:pointer;color:#222;font-size:14px}
      .row:hover{background:#f2f3f5}
      .row.cur{background:#e6f7ff}
      .t{flex:none;font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;color:#00aeec;background:#f0faff;border-radius:4px;padding:2px 6px}
      .txt{flex:1;word-break:break-word}
      .txt mark{background:#ffe58f;color:inherit;border-radius:2px;padding:0 1px}
      .row.cur .txt mark{background:#ffa39e}
      .empty{padding:26px 16px;text-align:center;color:#888;font-size:13px;line-height:1.7}
      .empty .asr{margin-top:12px;border:1px solid #00aeec;background:#00aeec;color:#fff;border-radius:6px;padding:7px 16px;cursor:pointer;font-size:13px}
      .empty .asr[disabled]{opacity:.55;cursor:default}
      .foot{display:flex;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid #eee}
      .nav{border:1px solid #d9d9d9;background:#fff;border-radius:6px;width:30px;height:28px;cursor:pointer;font-size:13px;color:#222;flex:none}
      .nav:hover:not([disabled]){border-color:#00aeec;color:#00aeec}
      .nav[disabled]{opacity:.4;cursor:default}
      .tip{font-size:12px;color:#999;flex:1}
    `;
    root.appendChild(style);

    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    const panel = document.createElement('div');
    panel.className = 'panel';

    const top = document.createElement('div');
    top.className = 'top';
    const input = document.createElement('input');
    input.className = 'q';
    input.type = 'text';
    input.spellcheck = false;
    const count = document.createElement('span');
    count.className = 'count';
    // v2.9.0：不再有「全部字幕/返回命中」模式开关——输入框有字就筛选、
    // 没字就展示全部，视图完全由输入内容决定。
    input.placeholder = '输入关键字筛选，留空显示全部字幕…';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'x';
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.title = '关闭（Esc）';
    top.append(input, count, closeBtn);

    const list = document.createElement('div');
    list.className = 'list';

    const foot = document.createElement('div');
    foot.className = 'foot';
    const prevBtn = document.createElement('button');
    prevBtn.className = 'nav';
    prevBtn.type = 'button';
    prevBtn.textContent = '↑';
    prevBtn.title = '上一个（Shift+Enter）';
    const nextBtn = document.createElement('button');
    nextBtn.className = 'nav';
    nextBtn.type = 'button';
    nextBtn.textContent = '↓';
    nextBtn.title = '下一个（Enter）';
    const tip = document.createElement('div');
    tip.className = 'tip';
    tip.textContent = 'Enter/↓ 下一个 · Shift+Enter/↑ 上一个 · Esc 关闭';
    foot.append(prevBtn, nextBtn, tip);

    panel.append(top, list, foot);
    overlay.appendChild(panel);
    root.appendChild(overlay);
    document.body.appendChild(host);
    input.focus();

    // ---- 状态 ----
    let lines = null;          // null = 尚未加载
    let matches = [];
    let cur = -1;              // 当前命中下标
    let loadFailed = null;
    let asrBusy = false;

    // 单遍字符类 + 映射表转义：原先 4 条链式 replace（每行 12 次正则，
    // 命中视图 200 行/次按键 = 2400 次正则）降为每行 3 次单遍扫描。
    const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
    const escapeHtml = s => String(s).replace(/[&<>"]/g, ch => ESCAPE_MAP[ch]);

    // 把一行文本按命中位置切片，命中包 <mark> 高亮。
    const renderLine = m => {
      const before = escapeHtml(m.content.slice(0, m.matchStart));
      const hit = escapeHtml(m.content.slice(m.matchStart, m.matchStart + m.matchLength));
      const after = escapeHtml(m.content.slice(m.matchStart + m.matchLength));
      return `${before}<mark>${hit}</mark>${after}`;
    };

    const renderEmpty = text => {
      list.replaceChildren();
      const box = document.createElement('div');
      box.className = 'empty';
      box.textContent = text;
      list.appendChild(box);
      return box;
    };

    // 窗口化列表渲染：命中列表与全量字幕共用。
    // 长视频里一个高频词可能命中上千条（实测「的」919 条），一次性建满 DOM 会触发
    // 大面积布局重绘，在 B 站这种重页面上就是肉眼可见的卡顿。改成按批渲染 +
    // 滚动续载，首屏成本与列表总长脱钩。
    const ROW_BATCH = 200;
    // focusIndex：首屏以它为中心起批（回绕到第 N 条命中时当前项仍可见——原先
    // 恒从 0 起批，cur ≥ 200 时当前项既不在首批也不被渲染，高亮行直接消失）。
    // 返回 ensureRendered(upto)：把渲染推进到指定下标，供 go() 增量更新使用。
    const renderWindowed = (buildRow, total, focusIndex = 0) => {
      list.onscroll = null;
      list.replaceChildren();
      if (!total) return () => {};
      let rendered = 0;
      const appendTo = end => {
        end = Math.min(total, end);
        if (end <= rendered) return;
        const frag = document.createDocumentFragment();
        for (let i = rendered; i < end; i++) frag.appendChild(buildRow(i));
        list.appendChild(frag);
        rendered = end;
      };
      appendTo(Math.max(ROW_BATCH, Math.min(total, focusIndex + (ROW_BATCH >> 1) + 1)));
      const ensureRendered = upto => appendTo(upto + 1);
      if (rendered < total) {
        list.onscroll = () => {
          if (rendered >= total) { list.onscroll = null; return; }
          if (list.scrollTop + list.clientHeight >= list.scrollHeight - 240) appendTo(rendered + ROW_BATCH);
        };
      }
      return ensureRendered;
    };

    // 全量字幕列表：不输入关键字也能逐条点击跳转。
    const renderAll = () => {
      const total = lines.length;
      count.textContent = `全部 ${total} 条字幕`;
      prevBtn.disabled = nextBtn.disabled = true;
      if (!total) { renderEmpty('没有可显示的字幕'); return; }
      renderWindowed(i => {
        const item = lines[i];
        const row = document.createElement('div');
        row.className = 'row';
        const t = document.createElement('span');
        t.className = 't';
        t.textContent = fmtClock((Number(item.from) || 0) * 1000);
        const txt = document.createElement('span');
        txt.className = 'txt';
        txt.textContent = String(item.content ?? '');
        row.append(t, txt);
        row.addEventListener('click', () => seekPlayer(Number(item.from) || 0));
        return row;
      }, total);
    };

    const render = () => {
      list.onscroll = null;
      if (loadFailed) {
        const box = renderEmpty(loadFailed);
        return;
      }
      if (lines === null) {
        renderEmpty('正在读取字幕…');
        count.textContent = '';
        prevBtn.disabled = nextBtn.disabled = true;
        return;
      }
      if (!lines.length) {
        // 无字幕：给说明 + 可选的语音识别入口（不自动触发、不产生意外计费）
        const box = renderEmpty('当前视频没有字幕，无法检索。');
        if (getAsrApiKey()) {
          const btn = document.createElement('button');
          btn.className = 'asr';
          btn.type = 'button';
          btn.textContent = asrBusy ? '识别中…' : '语音识别后检索';
          btn.disabled = asrBusy;
          btn.addEventListener('click', () => startAsrThenFind());
          box.appendChild(btn);
        } else {
          const p = document.createElement('div');
          p.style.marginTop = '8px';
          p.textContent = '配置 StepFun API Key 后可语音识别生成文字再检索。';
          box.appendChild(p);
        }
        count.textContent = '';
        prevBtn.disabled = nextBtn.disabled = true;
        return;
      }
      // 视图由输入内容决定：没字列全部字幕，有字列命中。
      if (!input.value.trim()) { renderAll(); return; }
      if (!matches.length) {
        renderEmpty('没有匹配的字幕');
        count.textContent = '0 命中';
        prevBtn.disabled = nextBtn.disabled = true;
        return;
      }

      count.textContent = '';
      count.replaceChildren();
      const b = document.createElement('b');
      b.textContent = String(cur + 1);
      count.append(b, document.createTextNode(` / ${matches.length} 命中`));

      // 与全量字幕共用同一套窗口化渲染：高频词可能命中上千条，
      // 一次建满会卡；首屏以当前项为中心起批。
      ensureHitsRendered = renderWindowed(i => {
        const m = matches[i];
        const row = document.createElement('div');
        row.className = 'row' + (i === cur ? ' cur' : '');
        const t = document.createElement('span');
        t.className = 't';
        t.textContent = fmtClock(m.from * 1000);
        const txt = document.createElement('span');
        txt.className = 'txt';
        txt.innerHTML = renderLine(m);
        row.append(t, txt);
        row.addEventListener('click', () => { go(i, true); });
        return row;
      }, matches.length, cur);
      prevBtn.disabled = nextBtn.disabled = matches.length < 2;
      const curRow = list.children[Math.min(Math.max(cur, 0), list.children.length - 1)];
      if (curRow) curRow.scrollIntoView({ block: 'nearest' });
    };

    let ensureHitsRendered = null; // 命中视图的续渲染器（render 命中分支时更新）

    const runSearch = () => {
      matches = buildSubtitleMatches(lines || [], input.value);
      cur = matches.length ? 0 : -1;
      render();
    };

    // ↑↓/Enter 的唯一入口：增量更新而非全量重建——只切 .cur、重写受影响两行
    // （mark 高亮随 cur 移动），补渲染到新 cur 后滚动定位。渲染器失配时退回全量。
    const go = (i, seek) => {
      if (!matches.length) return;
      const prev = cur;
      cur = (i + matches.length) % matches.length;
      if (prev === cur) return;
      if (!ensureHitsRendered || !input.value.trim()) {
        render();
      } else {
        ensureHitsRendered(cur);
        const rows = list.children;
        if (rows[prev]) {
          rows[prev].classList.remove('cur');
          const txt = rows[prev].querySelector('.txt');
          if (txt) txt.innerHTML = renderLine(matches[prev]);
        }
        const row = rows[cur];
        if (row) {
          row.classList.add('cur');
          const txt = row.querySelector('.txt');
          if (txt) txt.innerHTML = renderLine(matches[cur]);
          row.scrollIntoView({ block: 'nearest' });
        } else {
          render(); // 兜底：渲染器与状态失配（如全量视图占了列表）
        }
      }
      if (seek) seekPlayer(matches[cur].from);
    };

    // 无字幕 → 语音识别 → 用识别结果继续检索
    const startAsrThenFind = async () => {
      if (asrBusy) return;
      asrBusy = true;
      render();
      try {
        const video = resolveCurrentVideo();
        const track = await fetchAudioTrack(video);
        if (!asrConsentGiven && !window.confirm(
          `当前视频没有字幕，将下载音频（约 ${formatAudioDuration(track.duration)}）`
          + '并通过 StepFun 语音识别生成文字，会产生费用并上传音频。是否继续？'
        )) { asrBusy = false; render(); return; }
        asrConsentGiven = true;
        const videoKey = videoCacheKey(video);
        const selHash = 'full';
        const asrCacheKey = `${videoKey}:asr-v3:${selHash}`;
        let text = readCache(BODY_CACHE_PREFIX, asrCacheKey);
        if (!text) {
          showProgressPanel();
          try {
            const result = await transcribeVideoAudio(video, track, { mode: 'full' }, {
              onDownloadProgress: f => updateProgress('正在下载音频', f, ''),
              onChunkDelta: () => updateProgress('正在识别', null, ''),
              refreshTrack: () => fetchAudioTrack(video),
            });
            text = result.text;
          } finally {
            hideProgressPanel();
          }
        }
        if (!text) { showToast('识别结果为空'); asrBusy = false; render(); return; }
        publishAiSubtitle(video, text, 'asr');
        // 识别结果无时间戳，切成带"伪时间点"的行（共享分句逻辑，见 buildPseudoSubtitleLines）。
        lines = buildPseudoSubtitleLines(text, track.duration);
        if (!lines.length) { showToast('识别结果为空'); asrBusy = false; render(); return; }
        const asrLinesKey = `${SUBTITLE_LINES_PREFIX}${videoKey}:asr`;
        writeCache(SUBTITLE_LINES_PREFIX, `${videoKey}:asr`, encodeSubtitleLines(lines));
        pruneSubtitleLinesCache(asrLinesKey);
        asrBusy = false;
        showToast('识别完成，可以开始检索');
        // 必须 runSearch 而不是 render：matches 还是打开面板时对空 lines 算的 []，
        // 有历史检索词时 render 会走“没有匹配”分支，与 toast 矛盾。
        runSearch();
        input.focus();
      } catch (error) {
        console.error('[复制字幕][检索]', error);
        showToast(`识别失败：${error.message || error}`);
        asrBusy = false;
        render();
      }
    };

    // ---- 事件 ----
    let debounce = 0;
    input.addEventListener('input', () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(runSearch, 120);
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); go(cur + (e.shiftKey ? -1 : 1), true); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    prevBtn.addEventListener('click', () => go(cur - 1, true));
    nextBtn.addEventListener('click', () => go(cur + 1, true));
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

    // 面板打开期间，↑↓ 一律用于切换命中项（与 Enter/Shift+Enter 等价）。
    // 输入框内要调整光标位置请用 Home/End 或点击——否则刚打完字光标在末尾，
    // ↑ 会先被光标吃掉，行为不可预期。
    // 注意：真实按键穿过 shadow 边界后 e.target 会被 retarget 到 host，
    // 所以这里只依赖 window 上的监听，不去比对 e.target。
    const onKey = e => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      go(cur + (e.key === 'ArrowUp' ? -1 : 1), true);
    };
    window.addEventListener('keydown', onKey);

    function close() {
      window.clearTimeout(debounce);
      window.removeEventListener('keydown', onKey);
      host.remove();
    }

    // ---- 加载字幕 ----
    render();
    loadSubtitleLines()
      .then(async res => {
        lines = res ? res.lines : [];
        // 平台没有字幕、但之前识别过（正文缓存在 BODY_CACHE_PREFIX）：直接回填
        // 成伪时间行，Ctrl+F 一开就能检索，不必再点「语音识别后检索」。
        if (!lines.length) {
          try {
            const video = resolveCurrentVideo();
            const videoKey = videoCacheKey(video);
            const cachedLines = readCache(SUBTITLE_LINES_PREFIX, `${videoKey}:asr`);
            if (cachedLines) {
              lines = normalizeSubtitleLines(cachedLines);
            } else {
              const text = readCache(BODY_CACHE_PREFIX, `${videoKey}:asr-v3:full`);
              if (text) {
                // 时长优先取播放器（零请求），拿不到再问一次音频接口。
                const playerDuration = Number(document.querySelector('video')?.duration) || 0;
                const total = playerDuration > 0
                  ? playerDuration
                  : (Number((await fetchAudioTrack(video).catch(() => null))?.duration) || 0);
                lines = buildPseudoSubtitleLines(text, total);
                if (lines.length) {
                  writeCache(SUBTITLE_LINES_PREFIX, `${videoKey}:asr`, encodeSubtitleLines(lines));
                  pruneSubtitleLinesCache(`${SUBTITLE_LINES_PREFIX}${videoKey}:asr`);
                }
              }
            }
          } catch (error) {
            console.warn('[复制字幕][检索] 回填识别结果失败', error);
          }
        }
        // 渲染由输入内容决定：没字列全部，有字（恢复的上次检索词）列命中。
        runSearch();
      })
      .catch(error => {
        console.error('[复制字幕][检索]', error);
        loadFailed = `读取字幕失败：${error.message || error}`;
        render();
      });
  }

  // ===== 无字幕视频的语音识别兜底 =====

  function getAsrApiKey() {
    return String(GM_getValue(ASR_API_KEY_SETTING, DEFAULT_ASR_API_KEY) || '').trim();
  }

  function setAsrApiKey(key) {
    GM_setValue(ASR_API_KEY_SETTING, String(key || '').trim());
  }

  function readAsrHistory() {
    try {
      const list = JSON.parse(GM_getValue(ASR_HISTORY_KEY, '[]'));
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function pushAsrHistory(record) {
    const history = readAsrHistory();
    history.push(record);
    while (history.length > 20) history.shift();
    GM_setValue(ASR_HISTORY_KEY, JSON.stringify(history));
  }

  // 历史平均：每 1 分钟音频的识别耗时（毫秒），用于开始前预估。
  function estimateAsrSeconds(audioSeconds) {
    const ratios = readAsrHistory()
      .filter(item => item && item.audioSeconds > 30 && item.elapsedMs > 1000)
      .map(item => item.elapsedMs / (item.audioSeconds / 60));
    if (ratios.length === 0) return 0;
    const avg = ratios.reduce((sum, value) => sum + value, 0) / ratios.length;
    return (avg * (audioSeconds / 60)) / 1000;
  }

  function formatAudioDuration(seconds) {
    if (!seconds || seconds <= 0) return '未知时长';
    const total = Math.round(seconds);
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return minutes > 0 ? `${minutes} 分 ${rest} 秒` : `${rest} 秒`;
  }

  function formatElapsed(ms) {
    const seconds = ms / 1000;
    if (seconds < 60) return `${seconds.toFixed(1)} 秒`;
    return `${Math.floor(seconds / 60)} 分 ${Math.round(seconds % 60)} 秒`;
  }

  function formatMB(bytes) {
    if (!bytes) return '0 MB';
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  // 测试 Key 连通性：优先浏览器请求，失败时回退油猴请求（不受跨域限制）。
  async function testAsrKeyConnection(apiKey) {
    try {
      const response = await fetch(ASR_MODELS_ENDPOINT, {
        headers: { Authorization: `Bearer ${apiKey}` },
        cache: 'no-store',
      });
      if (response.ok) return '连接成功，Key 可用';
      if (response.status === 401 || response.status === 403) return `连接失败：Key 无效（HTTP ${response.status}）`;
      return `连接异常：HTTP ${response.status}`;
    } catch (error) {
      if (typeof GM_xmlhttpRequest !== 'function') {
        return `连接失败：${error.message || error}`;
      }
      try {
        const status = await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: 'GET',
            url: ASR_MODELS_ENDPOINT,
            timeout: 15000,
            headers: { Authorization: `Bearer ${apiKey}` },
            onload: response => resolve(response.status),
            ontimeout: () => reject(new Error('油猴请求超时')),
            onerror: () => reject(new Error('油猴请求失败')),
          });
        });
        if (status >= 200 && status < 300) return '连接成功，Key 可用';
        if (status === 401 || status === 403) return `连接失败：Key 无效（HTTP ${status}）`;
        return `连接异常：HTTP ${status}`;
      } catch (gmError) {
        return `连接失败：${gmError.message || gmError}`;
      }
    }
  }

  // 设置面板（v2.9.2 重设计）：Shadow DOM 隔离 + 左导航分区 + 即时保存。
  // 交互模型：所有设置改动即时生效——开关/下拉 change 即存、文本输入 400ms
  // 防抖即存，没有「保存」按钮，也就不存在“改了没保存被关闭丢掉”的路径。
  // Esc / ✕ / 点遮罩均可关闭；打开/关闭有缩放淡入淡出动画；跟随系统暗色。
  function openSettingsPanel(focusKey = true) {
    const existingHost = document.getElementById(KEY_PANEL_ID);
    if (existingHost && existingHost.dataset.closing !== '1') {
      if (focusKey) existingHost.shadowRoot?.querySelector('.key-input')?.focus();
      return;
    }
    if (existingHost) existingHost.remove(); // 关闭动画未走完的重开：立即移除重建
    const host = document.createElement('div');
    host.id = KEY_PANEL_ID;
    const root = host.attachShadow({ mode: 'open' });

    const mkEl = (tag, className, text) => {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text != null) el.textContent = text;
      return el;
    };

    // ---- 状态与控件 ----
    const current = getAsrApiKey();
    const status = mkEl('span', 'badge');
    const syncKeyStatus = value => {
      status.textContent = value ? '已配置 ' + value.slice(0, 4) + '****' + value.slice(-4) : '未配置 Key';
      status.classList.toggle('ok', !!value);
    };
    syncKeyStatus(current);

    const input = mkEl('input', 'key-input');
    // 视觉遮罩：text + CSS 打点，避免触发浏览器“保存密码”提示。
    input.type = 'text';
    input.placeholder = '粘贴 StepFun API Key';
    input.value = current || '';
    input.autocomplete = 'off';
    input.spellcheck = false;

    const endpointInput = mkEl('input', 'text-input');
    endpointInput.type = 'text';
    endpointInput.placeholder = '默认 ' + ASR_SSE_ENDPOINT + '（留空使用默认）';
    endpointInput.value = getAsrEndpoint();
    endpointInput.spellcheck = false;

    const langSelect = mkEl('select', 'text-input');
    [['zh', '中文（默认）'], ['en', '英文'], ['ja', '日文']].forEach(([value, label]) => {
      const item = mkEl('option', null, label);
      item.value = value;
      langSelect.appendChild(item);
    });
    langSelect.value = getAsrLanguage();

    const testResult = mkEl('div', 'test-result');
    const cookieTestResult = mkEl('div', 'test-result');

    const cookieInput = mkEl('textarea', 'cookie-input');
    cookieInput.placeholder = '粘贴 yuanbao.tencent.com 的完整 Cookie（含 HttpOnly 项）';
    cookieInput.value = getYuanbaoCookie();
    cookieInput.spellcheck = false;

    const ttlSelect = mkEl('select', 'text-input');
    CACHE_TTL_OPTIONS.forEach(option => {
      const item = mkEl('option', null, option.label);
      item.value = String(option.value);
      ttlSelect.appendChild(item);
    });
    ttlSelect.value = String(getCacheTtlMs());

    const cacheInfo = mkEl('span');
    const refreshCacheLine = () => {
      const count = listCacheKeys().length;
      const sessionCount = (() => {
        try {
          return Object.keys(sessionStorage).filter(isCacheKey).length;
        } catch (_) {
          return 0;
        }
      })();
      cacheInfo.textContent = '已缓存 ' + (count + sessionCount) + ' 条字幕/识别结果';
    };
    refreshCacheLine();

    // ---- 即时保存：文本防抖 400ms，开关/下拉 change 即存 ----
    const saveSoon = fn => {
      let timer = 0;
      return () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(fn, 400);
      };
    };
    const input2asr = saveSoon(() => { setAsrApiKey(input.value); syncKeyStatus(getAsrApiKey()); });
    const input2endpoint = saveSoon(() => GM_setValue(ASR_ENDPOINT_SETTING, endpointInput.value.trim()));
    const input2cookie = saveSoon(() => GM_setValue(YUANBAO_COOKIE_SETTING, cookieInput.value.trim()));
    input.addEventListener('input', input2asr);
    endpointInput.addEventListener('input', input2endpoint);
    cookieInput.addEventListener('input', input2cookie);
    langSelect.addEventListener('change', () => GM_setValue(ASR_LANGUAGE_SETTING, langSelect.value));
    ttlSelect.addEventListener('change', () => {
      setCacheTtlMs(Number(ttlSelect.value));
      refreshCacheLine();
      showToast('缓存留存时间已更新');
    });

    // ---- 分区：StepFun 语音识别 ----
    const mkRow = buttons => {
      const row = mkEl('div', 'btn-row');
      buttons.forEach(b => row.appendChild(b));
      return row;
    };
    const mkGhostBtn = (text, onClick) => {
      const btn = mkEl('button', 'ghost', text);
      btn.type = 'button';
      btn.addEventListener('click', onClick);
      return btn;
    };
    const testButton = mkGhostBtn('测试连接', async () => {
      const value = input.value.trim();
      if (!value) { showToast('请先输入 Key'); return; }
      testButton.disabled = true;
      testButton.textContent = '测试中…';
      testResult.textContent = '正在测试连接…';
      testResult.style.color = 'var(--muted)';
      try {
        const message = await testAsrKeyConnection(value);
        testResult.textContent = message;
        testResult.style.color = /成功/.test(message) ? 'var(--ok)' : 'var(--err)';
        showToast(message);
      } finally {
        testButton.disabled = false;
        testButton.textContent = '测试连接';
      }
    });
    const clearButton = mkGhostBtn('清除 Key', () => {
      setAsrApiKey('');
      input.value = '';
      testResult.textContent = '';
      syncKeyStatus('');
      showToast('已清除 StepFun API Key，无字幕视频将不再自动识别');
    });

    const asrPane = mkEl('div', 'pane');
    asrPane.append(
      mkEl('div', 'f-label', 'StepFun API Key（无字幕视频自动识别用）'),
      input,
      mkRow([testButton, clearButton]),
      testResult,
    );
    const asrAdvanced = mkEl('details', 'adv');
    const asrSummary = mkEl('summary', null, '高级：接口端点 / 识别语言');
    const advBody = mkEl('div', 'adv-body');
    advBody.append(
      mkEl('div', 'f-label', '识别接口端点（SSE，留空用默认）'),
      endpointInput,
      mkEl('div', 'f-label', '识别语言'),
      langSelect,
    );
    asrAdvanced.append(asrSummary, advBody);
    asrPane.append(asrAdvanced, mkEl('div', 'hint', 'Key 与各配置仅保存在浏览器本地，不会上传到其他服务器。'));

    // ---- 分区：视频号 · 元宝 Cookie ----
    const wxPane = mkEl('div', 'pane');
    const openYuanbaoButton = mkGhostBtn('打开元宝', () => {
      if (typeof window.open === 'function') window.open(YUANBAO_HOME, '_blank', 'noopener');
      showToast('已打开元宝，登录后点「一键读取 Cookie」');
    });
    const readCookieButton = mkGhostBtn('一键读取 Cookie', async () => {
      readCookieButton.disabled = true;
      readCookieButton.textContent = '读取中…';
      try {
        const { cookieString, useful } = await readYuanbaoCookieAutomatically();
        cookieInput.value = cookieString;
        GM_setValue(YUANBAO_COOKIE_SETTING, cookieString);
        showToast('已读取并保存 ' + useful + ' 个 Cookie 字段（已过滤统计类）');
      } catch (error) {
        showToast('自动读取失败：' + (error.message || error) + '，请按提示用 F12 手动复制');
      } finally {
        readCookieButton.disabled = false;
        readCookieButton.textContent = '一键读取 Cookie';
      }
    });
    const testCookieButton = mkGhostBtn('测试 Cookie', async () => {
      const cookie = cookieInput.value.trim() || getYuanbaoCookie();
      testCookieButton.disabled = true;
      testCookieButton.textContent = '测试中…';
      cookieTestResult.textContent = '正在测试元宝登录态…';
      cookieTestResult.style.color = 'var(--muted)';
      try {
        const message = await testYuanbaoCookie(cookie);
        cookieTestResult.textContent = message;
        cookieTestResult.style.color = /有效/.test(message) ? 'var(--ok)' : 'var(--err)';
        showToast(message);
      } finally {
        testCookieButton.disabled = false;
        testCookieButton.textContent = '测试 Cookie';
      }
    });
    const clearCookieButton = mkGhostBtn('清空 Cookie', () => {
      cookieInput.value = '';
      GM_setValue(YUANBAO_COOKIE_SETTING, '');
      cookieTestResult.textContent = '';
      showToast('已清空元宝 Cookie');
    });
    const wxGrid = mkEl('div', 'btn-row grid2');
    wxGrid.append(openYuanbaoButton, readCookieButton, testCookieButton, clearCookieButton);
    wxPane.append(
      mkEl('div', 'f-label', 'yuanbao.tencent.com 的 Cookie（视频号解析用）'),
      cookieInput,
      wxGrid,
      cookieTestResult,
    );
    const wxHelp = mkEl('details', 'adv');
    wxHelp.append(
      mkEl('summary', null, 'Cookie 获取方式'),
      mkEl('div', 'hint adv-body', '先在元宝登录（点「打开元宝」扫码），再点「一键读取 Cookie」自动填入（自动过滤统计类字段）；若自动读取不可用，按 F12 → Application → Cookies → yuanbao.tencent.com 全选复制（需含 HttpOnly 项）。Cookie 过期后需重新获取。'),
    );
    wxPane.append(wxHelp);

    // ---- 分区：功能开关（toggle switch） ----
    const mkSwitchRow = (title, desc, checked, onChange) => {
      const row = mkEl('label', 'switch-row');
      const txt = mkEl('span', 'txt');
      const b = mkEl('b', null, title);
      const small = mkEl('small', null, desc);
      txt.append(b, small);
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = checked;
      const knob = mkEl('span', 'knob');
      const sw = mkEl('span', 'switch');
      sw.append(box, knob);
      box.addEventListener('change', () => onChange(box.checked));
      row.append(txt, sw);
      return row;
    };
    const togglesPane = mkEl('div', 'pane');
    const debugRow = mkSwitchRow('调试日志', '在浏览器控制台输出详细日志（排查接口问题时开启）', getDebugEnabled(), checked => {
      GM_setValue(DEBUG_SETTING, checked === true);
      showToast(checked ? '调试日志已开启' : '调试日志已关闭');
    });
    const commentRow = mkSwitchRow('评论复制', '在 B 站视频页评论区标题旁显示「复制评论区 / 复制评论和字幕」按钮（关闭后立即消失）', getCommentCopyEnabled(), checked => {
      setCommentCopyEnabled(checked === true);
      // 入口挂在评论区组件的 Shadow DOM 里，由 mountCommentButtons 的 3s 巡检
      // 按设置自动挂载/摘除，这里只存值即可，无需手动处理 DOM。
      showToast(checked ? '评论复制已开启：滚动到评论区，标题旁出现「复制评论区 / 复制评论和字幕」' : '评论复制已关闭');
    });
    togglesPane.append(debugRow, commentRow);

    // ---- 分区：字幕缓存 ----
    const cachePane = mkEl('div', 'pane');
    const cacheLine = mkEl('div', 'cache-line');
    const clearCacheButton = mkEl('button', 'danger', '清除缓存');
    clearCacheButton.type = 'button';
    clearCacheButton.addEventListener('click', () => {
      clearAllCaches();
      refreshCacheLine();
      showToast('已清除会话缓存，持久缓存后台清理中');
    });
    cacheLine.append(cacheInfo, clearCacheButton);
    cachePane.append(
      mkEl('div', 'f-label', '字幕/识别结果留存时间'),
      ttlSelect,
      cacheLine,
      mkEl('div', 'hint', '缓存按 视频:分P:语言 隔离；留存在浏览器本地，清空后已复制/识别过的内容需要重新获取。'),
    );

    // ---- 布局：页头 + 左导航 + 内容区 ----
    const panes = [
      { id: 'asr', nav: '语音识别', icon: '🎙', pane: asrPane },
      { id: 'wx', nav: '视频号', icon: '💬', pane: wxPane },
      { id: 'toggles', nav: '功能开关', icon: '⚙', pane: togglesPane },
      { id: 'cache', nav: '字幕缓存', icon: '🗂', pane: cachePane },
    ];
    const overlay = mkEl('div', 'overlay');
    const panel = mkEl('div', 'panel');
    const head = mkEl('div', 'head');
    const title = mkEl('div', 'title', '设置');
    const autoNote = mkEl('span', 'autosave', '更改即时生效');
    const closeButton = mkEl('button', 'x', '✕');
    closeButton.type = 'button';
    closeButton.title = '关闭（Esc）';
    closeButton.setAttribute('aria-label', '关闭设置');
    closeButton.addEventListener('click', closeSettingsPanel);
    head.append(title, status, autoNote, closeButton);

    const body = mkEl('div', 'body');
    const side = mkEl('nav', 'side');
    const content = mkEl('div', 'content');
    const navButtons = new Map();
    panes.forEach(({ id, nav, icon, pane }) => {
      const navBtn = mkEl('button', 'nav-item', icon + ' ' + nav);
      navBtn.type = 'button';
      navBtn.addEventListener('click', () => {
        navButtons.forEach((btn, key) => {
          btn.classList.toggle('active', key === id);
          panes.find(x => x.id === key).pane.classList.toggle('active', key === id);
        });
        const first = pane.querySelector('input, select, textarea');
        if (first) first.focus({ preventScroll: true });
      });
      navButtons.set(id, navBtn);
      side.appendChild(navBtn);
      content.appendChild(pane);
    });
    navButtons.get('asr').classList.add('active');
    asrPane.classList.add('active');

    panel.append(head, body);
    body.append(side, content);
    overlay.appendChild(panel);

    const style = document.createElement('style');
    style.textContent = [
      ':host { all: initial }',
      ':host { font: 13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }',
      // 主题变量必须挂在 :host 上——shadow 内 :root 不匹配任何元素。
      ':host {',
      '  --bg: #ffffff; --bg-soft: #f6f7f9; --line: #e7e9ec; --text: #18191c; --text2: #61666d;',
      '  --muted: #9499a0; --accent: #00aeec; --accent-weak: rgba(0,174,236,.14);',
      '  --ok: #23c343; --err: #f53f3f; --track: #d4d7dc; --danger-bg: #fdecec; --danger: #f53f3f;',
      '}',
      '@media (prefers-color-scheme: dark) { :host { --bg: #232527; --bg-soft: #1d1f21; --line: #33363a; --text: #e2e4e8; --text2: #a8adb5; --muted: #7d838c; --accent: #23ade5; --accent-weak: rgba(35,173,229,.18); --track: #45494f; --danger-bg: #3a2626; } }',
      '.overlay { position: fixed; inset: 0; z-index: 2147483646; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.45); backdrop-filter: blur(2px); color: var(--text); animation: fadein .15s ease-out; }',
      '.overlay.closing { animation: fadeout .12s ease-in forwards; }',
      '.panel { width: 600px; max-width: calc(100vw - 32px); height: 440px; max-height: calc(100vh - 40px); background: var(--bg); border-radius: 14px; box-shadow: 0 16px 48px rgba(0,0,0,.28), 0 0 0 1px var(--line); display: flex; flex-direction: column; overflow: hidden; animation: pop .18s cubic-bezier(.2,.9,.3,1.2); }',
      '.overlay.closing .panel { animation: popout .12s ease-in forwards; }',
      '.head { flex: none; display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--line); }',
      '.title { font-size: 15px; font-weight: 700; letter-spacing: .5px; display: flex; align-items: center; gap: 8px; }',
      '.title::before { content: ""; width: 4px; height: 15px; border-radius: 2px; background: var(--accent); }',
      '.badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px; background: var(--bg-soft); color: var(--text2); font-size: 11px; max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      '.badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--muted); flex: none; }',
      '.badge.ok::before { background: var(--ok); }',
      '.autosave { font-size: 11px; color: var(--muted); margin-left: auto; }',
      '.x { border: none; background: none; font-size: 15px; line-height: 1; color: var(--muted); cursor: pointer; padding: 4px 6px; border-radius: 6px; flex: none; }',
      '.x:hover { color: var(--text); background: var(--bg-soft); }',
      '.body { flex: 1; display: flex; min-height: 0; }',
      '.side { flex: none; width: 128px; border-right: 1px solid var(--line); padding: 10px 8px; display: flex; flex-direction: column; gap: 2px; background: var(--bg); }',
      '.nav-item { border: none; background: none; text-align: left; padding: 8px 10px; border-radius: 8px; font-size: 13px; line-height: 1.4; font-family: inherit; color: var(--text2); cursor: pointer; }',
      '.nav-item:hover { background: var(--bg-soft); color: var(--text); }',
      '.nav-item.active { background: var(--accent-weak); color: var(--accent); font-weight: 600; }',
      '.content { flex: 1; overflow: auto; padding: 14px 16px; }',
      '.content::-webkit-scrollbar { width: 6px; }',
      '.content::-webkit-scrollbar-thumb { background: var(--track); border-radius: 3px; }',
      '.pane { display: none; flex-direction: column; gap: 10px; }',
      '.pane.active { display: flex; }',
      '.f-label { font-size: 12px; font-weight: 600; color: var(--text2); }',
      '.key-input, .text-input, .cookie-input { width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-soft); color: var(--text); font: 12px/1.5 ui-monospace, SFMono-Regular, Consolas, monospace; transition: border-color .15s, box-shadow .15s, background .15s; }',
      '.text-input { font-family: inherit; }',
      '.key-input { font-size: 13px; -webkit-text-security: disc; }',
      '.cookie-input { min-height: 72px; resize: vertical; word-break: break-all; font-size: 11px; }',
      '.key-input:hover, .text-input:hover, .cookie-input:hover { border-color: var(--muted); }',
      '.key-input:focus, .text-input:focus, .cookie-input:focus { outline: none; border-color: var(--accent); background: var(--bg); box-shadow: 0 0 0 3px var(--accent-weak); }',
      '.btn-row { display: flex; gap: 8px; }',
      '.btn-row.grid2 { display: grid; grid-template-columns: 1fr 1fr; }',
      '.btn-row button { flex: 1; padding: 7px 0; border: 0; border-radius: 8px; color: var(--text); background: var(--bg-soft); box-shadow: inset 0 0 0 1px var(--line); cursor: pointer; font-size: 12.5px; line-height: 1.4; font-family: inherit; white-space: nowrap; transition: color .15s, box-shadow .15s, background .15s; }',
      '.btn-row button:hover { box-shadow: inset 0 0 0 1px var(--accent); color: var(--accent); }',
      '.btn-row button:active { transform: translateY(1px); }',
      '.btn-row button:disabled { cursor: wait; opacity: .55; }',
      '.test-result { min-height: 16px; font-size: 12px; color: var(--muted); word-break: break-all; }',
      '.hint { color: var(--muted); font-size: 11.5px; line-height: 1.6; }',
      'details.adv { border: 1px solid var(--line); border-radius: 8px; }',
      'details.adv summary { padding: 8px 10px; font-size: 12px; color: var(--text2); cursor: pointer; user-select: none; list-style: none; display: flex; align-items: center; justify-content: space-between; }',
      'details.adv summary::-webkit-details-marker { display: none; }',
      'details.adv summary::after { content: "▸"; transition: transform .15s; }',
      'details.adv[open] summary::after { transform: rotate(90deg); }',
      'details.adv .adv-body { padding: 0 10px 10px; display: flex; flex-direction: column; gap: 8px; }',
      '.switch-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; cursor: pointer; }',
      '.switch-row:hover { border-color: var(--muted); }',
      '.switch-row .txt { flex: 1; min-width: 0; }',
      '.switch-row b { display: block; font-size: 13px; color: var(--text); margin-bottom: 2px; }',
      '.switch-row small { color: var(--muted); font-size: 11.5px; line-height: 1.5; display: block; }',
      '.switch { position: relative; width: 40px; height: 22px; flex: none; }',
      '.switch input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }',
      '.switch .knob { position: absolute; inset: 0; border-radius: 999px; background: var(--track); transition: background .18s; pointer-events: none; }',
      '.switch .knob::after { content: ""; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.25); transition: transform .18s; }',
      '.switch input:checked + .knob { background: var(--accent); }',
      '.switch input:checked + .knob::after { transform: translateX(18px); }',
      '.switch input:focus-visible + .knob { outline: 2px solid var(--accent); outline-offset: 2px; }',
      '.cache-line { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text2); }',
      '.danger { margin-left: auto; padding: 5px 14px; border: 0; border-radius: 6px; color: var(--danger); background: var(--danger-bg); cursor: pointer; font-size: 12px; line-height: 1.4; font-family: inherit; }',
      '.danger:hover { filter: brightness(.96); }',
      '@keyframes fadein { from { opacity: 0 } }',
      '@keyframes fadeout { to { opacity: 0 } }',
      '@keyframes pop { from { opacity: 0; transform: scale(.96) } }',
      '@keyframes popout { to { opacity: 0; transform: scale(.96) } }',
      '@media (max-width: 520px) { .body { flex-direction: column } .side { width: auto; flex-direction: row; border-right: 0; border-bottom: 1px solid var(--line); overflow-x: auto } .nav-item { flex: none; } }',
    ].join('\n');
    root.append(style, overlay);
    document.body.appendChild(host);

    // Esc 关闭：监听器随面板生命周期增删（closeSettingsPanel 负责移除）。
    settingsKeydownHandler = e => { if (e.key === 'Escape') closeSettingsPanel(); };
    window.addEventListener('keydown', settingsKeydownHandler);
    overlay.addEventListener('click', event => { if (event.target === overlay) closeSettingsPanel(); });
    if (focusKey) input.focus();
  }

  let settingsKeydownHandler = null;

  function closeSettingsPanel() {
    const host = document.getElementById(KEY_PANEL_ID);
    if (!host || host.dataset.closing === '1') return;
    // 标记关闭中：120ms 动画窗口内重开时，openSettingsPanel 的守卫不能把
    // 这个"将死"的 host 当成已打开（否则 focus 完 120ms 后被动画定时器移除，
    // 面板从眼前消失）。
    host.dataset.closing = '1';
    if (settingsKeydownHandler) {
      window.removeEventListener('keydown', settingsKeydownHandler);
      settingsKeydownHandler = null;
    }
    // 关闭动画：overlay 加 .closing，120ms 后整体移除。
    const overlay = host.shadowRoot?.querySelector('.overlay');
    if (overlay) overlay.classList.add('closing');
    window.setTimeout(() => host.remove(), 120);
  }

  let progressTimer = 0;
  let progressStartedAt = 0;

  function showProgressPanel() {
    hideProgressPanel();
    const panel = document.createElement('div');
    panel.id = PROGRESS_PANEL_ID;
    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.textContent = '准备中';
    const bar = document.createElement('div');
    bar.className = 'bar';
    const fill = document.createElement('div');
    fill.className = 'fill';
    bar.appendChild(fill);
    const detail = document.createElement('div');
    detail.className = 'detail';
    detail.textContent = '已用 0.0 秒';
    panel.appendChild(stage);
    panel.appendChild(bar);
    panel.appendChild(detail);
    document.body.appendChild(panel);
    progressStartedAt = Date.now();
    // timer 挂在面板元素上而非模块级单例：两条 ASR 流并发时（视频页复制中又开
    // 视频号面板），单例会被后开的面板顶掉、先开流的 finally 再把后流的 timer
    // 清了——各管各的。回调自清：面板被外部移除（非 hideProgressPanel 路径）时
    // 不再永久空转。
    const timer = window.setInterval(() => {
      if (!panel.isConnected) {
        window.clearInterval(timer);
        if (progressTimer === timer) progressTimer = 0;
        return;
      }
      const detailEl = panel.querySelector('.detail');
      if (!detailEl) return;
      const extra = detailEl.dataset.extra || '';
      detailEl.textContent = `${extra ? `${extra} · ` : ''}已用 ${formatElapsed(Date.now() - progressStartedAt)}`;
    }, 250);
    panel._timer = timer;
    progressTimer = timer;
    return panel;
  }

  // fraction 为 null 时展示不确定态动画（例如无法获取进度的下载）。
  function updateProgress(stageText, fraction, extra) {
    const panel = document.getElementById(PROGRESS_PANEL_ID);
    if (!panel) return;
    const stageEl = panel.querySelector('.stage');
    const fillEl = panel.querySelector('.fill');
    const detailEl = panel.querySelector('.detail');
    if (stageEl && stageText) stageEl.textContent = stageText;
    if (fillEl) {
      if (fraction === null || fraction === undefined) {
        fillEl.classList.add('indeterminate');
      } else {
        fillEl.classList.remove('indeterminate');
        fillEl.style.width = `${(Math.max(0, Math.min(1, fraction)) * 100).toFixed(1)}%`;
      }
    }
    if (detailEl) {
      detailEl.dataset.extra = extra || '';
      const elapsed = formatElapsed(Date.now() - progressStartedAt);
      detailEl.textContent = `${extra ? `${extra} · ` : ''}已用 ${elapsed}`;
    }
  }

  function hideProgressPanel() {
    const panel = document.getElementById(PROGRESS_PANEL_ID);
    if (panel && panel._timer) window.clearInterval(panel._timer);
    clearInterval(progressTimer);
    progressTimer = 0;
    document.getElementById(PROGRESS_PANEL_ID)?.remove();
  }

  // ===== 视频信息 =====

  function getIdFromPage() {
    const state = unsafeWindowOrWindow().__INITIAL_STATE__ || {};
    const playInfo = unsafeWindowOrWindow().__playinfo__?.data || {};
    // 普通视频页是 videoData；活动/festival 页是 videoInfo，且 BV 号只在查询参数里。
    const videoData = state.videoData || state.videoInfo || {};
    const epInfo = state.epInfo || {};
    const urlBvid = location.pathname.match(/BV[\w]+/i)?.[0]
      || new URL(location.href).searchParams.get('bvid')
      || '';
    const pageNumber = Math.max(1, Number(new URL(location.href).searchParams.get('p')) || Number(state.p) || 1);
    // 合集切集：URL 的 BV 已是新视频，但 __INITIAL_STATE__ 仍是旧的——此时
    // 旧视频 pages 里按序号取到的 cid 是错配（幽灵缓存键 + 播放器捕获表
    // 永不命中 → 原先要空等 10 秒）。BV 不一致时不信任 pages，cid 优先取
    // 播放器实时信息。
    const stateMatchesUrl = !urlBvid || !videoData.bvid || urlBvid === videoData.bvid;
    const currentPage = stateMatchesUrl
      ? videoData.pages?.find(page => Number(page.page) === pageNumber)
      : null;

    return {
      // URL 和当前播放信息在 B 站单页切换时通常比旧的 INITIAL_STATE 更快更新。
      bvid: urlBvid || playInfo.bvid || videoData.bvid || state.bvid || '',
      aid: playInfo.aid || videoData.aid || state.aid || epInfo.aid || 0,
      // 选集切换后 URL 的 p 参数对应 pages，优先使用该分 P 的 cid；其余状态可能仍停留在上一集。
      cid: currentPage?.cid || playInfo.cid || epInfo.cid || videoData.cid || state.cid || 0,
    };
  }

  function getYouTubeVideoId() {
    const fromUrl = new URL(location.href).searchParams.get('v');
    if (fromUrl) return fromUrl;
    const fromState = unsafeWindowOrWindow().ytInitialPlayerResponse?.videoDetails?.videoId;
    return fromState || '';
  }

  function unsafeWindowOrWindow() {
    return typeof unsafeWindow === 'undefined' ? window : unsafeWindow;
  }

  function resolveCurrentVideo() {
    if (site === 'youtube') {
      const videoId = getYouTubeVideoId();
      if (videoId) return { site: 'youtube', bvid: videoId, aid: 0, cid: 0 };
      throw new Error('没有识别到当前 YouTube 视频，请刷新页面后重试');
    }
    const pageIds = getIdFromPage();
    if (pageIds.cid && (pageIds.bvid || pageIds.aid)) return { site: 'bilibili', ...pageIds };
    throw new Error('没有从当前播放器识别到视频编号，请刷新页面后重试');
  }

  function videoCacheKey(video) {
    return `${video.bvid || `av${video.aid}`}:${video.cid}`;
  }

  // ===== 浏览器 AI 可读字幕（复用现有字幕/识别结果，不新增请求或定时器）=====

  let aiSubtitleCacheAttemptKey = '';

  function clearAiSubtitleDom() {
    document.getElementById(AI_SUBTITLE_HOST_ID)?.remove();
    aiSubtitleCacheAttemptKey = '';
  }

  function publishAiSubtitle(video, text, source) {
    if (site !== 'bilibili' || !video?.cid) return false;
    const body = String(text || '').trim();
    if (!body) return false;
    let current;
    try { current = resolveCurrentVideo(); } catch (_) { return false; }
    const videoKey = videoCacheKey(video);
    // 异步取字幕期间可能已经切集：绝不把旧视频内容写到当前页。
    if (videoCacheKey(current) !== videoKey) return false;

    let host = document.getElementById(AI_SUBTITLE_HOST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = AI_SUBTITLE_HOST_ID;
      host.dataset.aiSubtitle = 'true';
      // 不能用 display:none / visibility:hidden / opacity:0 / aria-hidden，
      // 否则依赖可见 DOM 的 AI 读取通道会过滤掉它。left:-10000px 只移出视口，
      // 不改变布局可见性，也不会出现横向滚动条或遮挡视频。
      host.style.cssText = 'position:fixed!important;left:-10000px!important;top:0!important;'
        + 'width:800px!important;height:auto!important;max-height:none!important;'
        + 'overflow:visible!important;display:block!important;visibility:visible!important;'
        + 'opacity:1!important;pointer-events:none!important;user-select:none!important;'
        + 'white-space:pre-wrap!important;';
      document.body.appendChild(host);
    }
    const sourceLabel = source === 'asr' ? '语音识别字幕' : 'B站原有字幕';
    const content = `=== 浏览器 AI 可读完整字幕 ===\n来源：${sourceLabel}\n视频标识：${videoKey}\n\n${body}`;
    if (host.dataset.videoKey !== videoKey || host.dataset.source !== sourceLabel
        || host.textContent !== content) {
      host.dataset.videoKey = videoKey;
      host.dataset.source = sourceLabel;
      host.textContent = content;
    }
    aiSubtitleCacheAttemptKey = videoKey;
    return true;
  }

  // 字幕行只存会话层；刷新后主控件语言会重置为 auto，因此除精确语言外，
  // 再按当前视频前缀找一次已有字幕行，避免英文等非默认语言缓存无法恢复。
  function findCachedPlatformLines(videoKey, preferredLanguage) {
    const exact = normalizeSubtitleLines(readCache(SUBTITLE_LINES_PREFIX, `${videoKey}:${preferredLanguage}`));
    if (exact.length) return { lines: exact, language: preferredLanguage };
    const prefix = `${SUBTITLE_LINES_PREFIX}${videoKey}:`;
    let keys = [];
    try { keys = Object.keys(sessionStorage); } catch (_) { /* 存储不可用时只查精确键 */ }
    for (const key of keys) {
      if (!key.startsWith(prefix)) continue;
      const language = key.slice(prefix.length);
      if (!language || language === 'asr') continue;
      const lines = normalizeSubtitleLines(readCache(SUBTITLE_LINES_PREFIX, `${videoKey}:${language}`));
      if (lines.length) return { lines, language };
    }
    return { lines: [], language: preferredLanguage };
  }

  // 仅在现有 3 秒 B 站巡检里调用；每个视频最多尝试一次缓存回填，不轮询、不请求。
  // 用户先点一次复制/检索（或跨集复制到当前集）后，刷新页面也能直接恢复 AI 节点。
  function hydrateAiSubtitleFromCache() {
    if (site !== 'bilibili') return;
    if (!AI_SUBTITLE_PATH_RE.test(location.pathname)) {
      clearAiSubtitleDom();
      return;
    }
    let video;
    try { video = resolveCurrentVideo(); } catch (_) { return; }
    const videoKey = videoCacheKey(video);
    const existing = document.getElementById(AI_SUBTITLE_HOST_ID);
    // SPA 切到新视频后先移除旧内容，避免无缓存的新视频继续读到上一集字幕。
    if (existing && existing.dataset.videoKey !== videoKey) existing.remove();
    if (aiSubtitleCacheAttemptKey === videoKey) return;
    aiSubtitleCacheAttemptKey = videoKey;

    const language = document.getElementById(SELECT_ID)?.value || 'auto';
    const platform = findCachedPlatformLines(videoKey, language);
    if (platform.lines.length) {
      publishAiSubtitle(video, normalizeSubtitle(platform.lines), 'platform');
      return;
    }
    // 与现有检索回填一致：优先伪时间字幕行，再回退 ASR 正文缓存。
    const asrLines = normalizeSubtitleLines(readCache(SUBTITLE_LINES_PREFIX, `${videoKey}:asr`));
    if (asrLines.length) {
      publishAiSubtitle(video, normalizeSubtitle(asrLines), 'asr');
      return;
    }
    const asrText = readCache(BODY_CACHE_PREFIX, `${videoKey}:asr-v3:full`);
    if (asrText) publishAiSubtitle(video, asrText, 'asr');
  }

  // ===== 字幕元数据 =====

  function findPlayerSubtitleApiUrl(video) {
    // 播放器 URL 由启动扫描 + PerformanceObserver 实时喂入（见 rememberPlayerApiUrl），
    // 这里不再每轮全量重扫 resource entries——waitFor 轮询最多 100 轮，重扫等于
    // 每轮几百次 new URL 解析白烧 CPU（正是悬停进度条/播放操作时的卡顿突刺源）。
    for (let index = playerApiUrls.length - 1; index >= 0; index -= 1) {
      try {
        const url = new URL(playerApiUrls[index]);
        if (Number(url.searchParams.get('cid')) !== Number(video.cid)) continue;
        if (video.aid && Number(url.searchParams.get('aid')) !== Number(video.aid)) continue;
        return url.href;
      } catch (_) {
        // Ignore non-URL performance entries.
      }
    }
    return '';
  }

  // 播放器侧音频地址请求兜底：无签名直连被风控时，直接复用播放器已经拿到的带签名链接。
  function findCapturedPlayApiUrl(video) {
    // 同 findPlayerSubtitleApiUrl：不再每轮全量重扫（observer 已实时喂）。
    for (let index = playerPlayApiUrls.length - 1; index >= 0; index -= 1) {
      try {
        const url = new URL(playerPlayApiUrls[index]);
        if (Number(url.searchParams.get('cid')) !== Number(video.cid)) continue;
        if (video.aid && Number(url.searchParams.get('aid')) !== Number(video.aid)) continue;
        return url.href;
      } catch (_) {
        // Ignore non-URL performance entries.
      }
    }
    return '';
  }

  async function waitForPlayerSubtitleApiUrl(video) {
    // 30 轮 × 100ms = 最多 3 秒（原 100 轮 10 秒——合集切集后 cid 错配时
    // 100% 等满，主观就是“按了没反应”；配合 getIdFromPage 的错配修复，
    // 正常场景 1-2 轮即命中）。
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const url = findPlayerSubtitleApiUrl(video);
      if (url) return url;
      await new Promise(resolve => window.setTimeout(resolve, 100));
    }
    throw new Error('播放器字幕信息尚未加载，请等待视频开始播放后重试');
  }

  async function fetchLegacySubtitleMeta(video) {
    const query = new URLSearchParams({ cid: String(video.cid) });
    if (video.bvid) query.set('bvid', video.bvid);
    else query.set('aid', String(video.aid));
    const result = await requestJson(`https://api.bilibili.com/x/player/v2?${query}`);
    if (result.code !== 0) throw new Error(result.message || '无法读取字幕列表');
    return Array.isArray(result.data?.subtitle?.subtitles) ? result.data.subtitle.subtitles : [];
  }

  // YouTube：ANDROID 客户端的 innertube player 响应，字幕 URL 无需 po token 且音频为直链。
  async function fetchYouTubePlayerData(video) {
    return requestJsonPost(YOUTUBE_PLAYER_API(video.bvid), {
      context: { client: YOUTUBE_CLIENT },
      videoId: video.bvid,
    });
  }

  function mapYouTubeCaptionTracks(playerData) {
    const renderer = playerData?.captions?.playerCaptionsTracklistRenderer;
    const tracks = renderer?.captionTracks;
    if (!Array.isArray(tracks)) return [];
    return tracks.map(track => {
      const name = track.name?.simpleText
        || (track.name?.runs || []).map(run => run.text).join('')
        || track.languageCode;
      return {
        lan: track.languageCode || '',
        lan_doc: name,
        subtitle_url: track.baseUrl || '',
        isAsr: track.kind === 'asr',
      };
    }).filter(track => track.subtitle_url);
  }

  async function fetchYouTubeSubtitleMeta(video) {
    const playerData = await fetchYouTubePlayerData(video);
    const playability = playerData?.playabilityStatus?.status;
    if (playability && playability !== 'OK') {
      throw new Error(playerData?.playabilityStatus?.reason || '视频不可播放');
    }
    return mapYouTubeCaptionTracks(playerData);
  }

  async function fetchSubtitleMeta(video, options = {}) {
    const cacheKey = videoCacheKey(video);
    // force：绕过缓存重新拉取，用于直链过期后换新链接（见 fetchSubtitleBodyFresh）。
    if (!options.force) {
      const cached = readCache(META_CACHE_PREFIX, cacheKey);
      if (cached) return cached;
    }
    let subtitles;
    if (video.site === 'youtube') {
      subtitles = await fetchYouTubeSubtitleMeta(video);
    } else {
      try {
        const playerApiUrl = await waitForPlayerSubtitleApiUrl(video);
        const result = await requestJson(playerApiUrl);
        if (result.code !== 0) throw new Error(result.message || '无法读取播放器字幕列表');
        subtitles = result.data?.subtitle?.subtitles;
      } catch (error) {
        // SPA 切换分 P 时播放器可能暂时不重发签名请求，使用当前 cid 的兼容接口兜底。
        console.warn('[复制字幕] 当前选集播放器请求未出现，尝试按当前 cid 读取', error);
        subtitles = await fetchLegacySubtitleMeta(video);
      }
    }
    if (!Array.isArray(subtitles) || subtitles.length === 0) return [];
    writeCache(META_CACHE_PREFIX, cacheKey, subtitles);
    return subtitles;
  }

  function subtitleLanguageLabel(subtitle) {
    return subtitle.lan_doc || subtitle.lan || '未知语言';
  }

  function isChineseSubtitle(subtitle) {
    return /^(zh|ai-zh)/i.test(subtitle?.lan || '') || /中文|汉语|简体|繁体/.test(subtitle?.lan_doc || '');
  }

  function isGeneratedSubtitle(subtitle) {
    return /ai-/.test(subtitle?.lan || '') || !!subtitle?.isAsr;
  }

  function chooseSubtitle(subtitles, selectedLanguage = 'auto') {
    if (!Array.isArray(subtitles) || subtitles.length === 0) return null;
    if (selectedLanguage && selectedLanguage !== 'auto') {
      const exact = subtitles.find(subtitle => subtitle.lan === selectedLanguage);
      if (exact) return exact;
    }
    return subtitles.find(isChineseSubtitle)
      || subtitles.find(subtitle => !isGeneratedSubtitle(subtitle))
      || subtitles[0];
  }

  function populateLanguageSelect(subtitles, videoKey) {
    const select = document.getElementById(SELECT_ID);
    if (!select) return;
    const previous = select.dataset.videoKey === videoKey ? (select.value || 'auto') : 'auto';
    select.replaceChildren();
    const autoOption = document.createElement('option');
    autoOption.value = 'auto';
    autoOption.textContent = '中文（默认）';
    select.appendChild(autoOption);
    subtitles.forEach((subtitle, index) => {
      const option = document.createElement('option');
      option.value = subtitle.lan || `index:${index}`;
      option.textContent = subtitleLanguageLabel(subtitle);
      select.appendChild(option);
    });
    select.value = [...select.options].some(option => option.value === previous) ? previous : 'auto';
    select.dataset.videoKey = videoKey;
  }

  // YouTube 字幕 XML 解析（兼容 <p t= d=> 与 <text start= dur=> 两种格式）。
  function decodeXmlEntities(text) {
    return text
      .replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#0*39;/g, "'")
      .replace(/&hellip;/g, '…')
      .replace(/&amp;/g, '&')
      .replace(/&#(\d+);/g, (match, code) => String.fromCharCode(Number(code)))
      .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCharCode(parseInt(code, 16)));
  }

  function parseYouTubeTranscriptXml(xml) {
    const body = [];
    const push = (startMs, durationMs, rawText) => {
      const content = decodeXmlEntities(rawText).replace(/\s*\n\s*/g, '\n').trim();
      if (!content) return;
      body.push({ from: startMs / 1000, to: (startMs + durationMs) / 1000, content });
    };
    const pPattern = /<p\s+t="(\d+)"\s+d="(\d+)"[^>]*>([\s\S]*?)<\/p>/g;
    const textPattern = /<text\s+start="([\d.]+)"(?:\s+dur="([\d.]+)")?[^>]*>([\s\S]*?)<\/text>/g;
    let match;
    while ((match = pPattern.exec(xml)) !== null) {
      push(Number(match[1]), Number(match[2]), match[3]);
    }
    while ((match = textPattern.exec(xml)) !== null) {
      const startSeconds = Number(match[1]) * 1000;
      const durationSeconds = (Number(match[2]) || 0) * 1000;
      push(startSeconds, durationSeconds, match[3]);
    }
    body.sort((a, b) => a.from - b.from);
    return body;
  }

  async function fetchSubtitleBody(video, subtitle) {
    if (video.site === 'youtube') {
      const xml = await requestText(subtitle.subtitle_url);
      return parseYouTubeTranscriptXml(xml);
    }
    const subtitleData = await requestJson(subtitle.subtitle_url, { credentials: 'omit' });
    return subtitleData.body;
  }

  // 字幕直链带 auth_key 有效期：页面开太久或切 P 后直链过期，CDN 会返回 403。
  // 此时重新拉取字幕列表换取新直链重试；仍失败则给出可操作的中文提示，
  // 不把原始 HTTP 403 抛给用户（细节打在 console）。
  async function fetchSubtitleBodyFresh(video, subtitle, selectedLanguage) {
    const hint = '字幕下载被拒绝：直链可能已过期，或当前网络/代理拦截了字幕 CDN。'
      + '请刷新页面后重试；使用代理时请放行 *.hdslb.com';
    try {
      return await fetchSubtitleBody(video, subtitle);
    } catch (error) {
      // 不限于 403：直链带 auth_key、有效期很短，而 meta 缓存的留存时间可设为"永久"，
      // 过期后 CDN 既可能回 403 也可能直接断连（传输层失败）。两者都值得换一条新直链重试。
      const isExpired = error?.status === 403
        || /无法连接|请求失败|Failed to fetch|NetworkError|load failed/i.test(String(error?.message || ''));
      if (!isExpired) throw error;
      console.warn('[复制字幕] 字幕直链不可用，尝试换取新直链', error?.status || error?.message);
      let subtitles = [];
      try {
        subtitles = await fetchSubtitleMeta(video, { force: true });
      } catch (metaError) {
        console.warn('[复制字幕] 刷新字幕列表失败', metaError);
      }
      // 优先按原语言选轨，避免刷新后选到另一条字幕。
      const fresh = (subtitle.lan && subtitles.find(s => s.lan === subtitle.lan))
        || chooseSubtitle(subtitles, selectedLanguage);
      if (!fresh?.subtitle_url || fresh.subtitle_url === subtitle.subtitle_url) {
        throw new Error(hint);
      }
      try {
        return await fetchSubtitleBody(video, fresh);
      } catch (retryError) {
        if (retryError?.status !== 403
            && !/无法连接|请求失败|Failed to fetch|NetworkError|load failed/i.test(String(retryError?.message || ''))) {
          throw retryError;
        }
        throw new Error(hint);
      }
    }
  }

  // 句末标点集合（与下一行是否加空格的判断用）。原先用 /…$/.test(累计串) 的正则，
  // cons-string 每轮被 flatten → O(n²)：实测 1 万行 0.6s、2 万行 2.9s、3.2 万行
  // 4~11s（长课程视频字幕上万行，点复制时主线程被烧穿——“网页未响应”主因之一）。
  // 改为只看末字符 + 数组收集，输出逐字节等价（20 组边界用例验证），快约 1000 倍。
  const SUBTITLE_END_PUNCT = new Set(['。', '，', '、', '；', '：', '！', '？', '…', '—', ',', '.', '!', '?', ';', ':', '”', '’', '」', '』', '）', ')']);
  const SUBTITLE_START_PUNCT = new Set(['。', '，', '、', '；', '：', '！', '？', '…', '—', ',', '.', '!', '?', ';', ':', '“', '‘', '「', '『', '（', '(']);
  const isAsciiAlnum = ch => (ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9');

  function joinSubtitleLines(lines) {
    const parts = [];
    for (const line of lines) {
      if (!parts.length) {
        parts.push(line);
        continue;
      }
      // 保留基础空格：字幕逐条轮番出现，两条之间就是自然断句点。带标点的
      // 字幕在标点处已有边界，不再加空格；无标点字幕（如 B 站 AI 字幕）依靠
      // 这个空格保持句间边界。下一行以标点开头时也不加。
      const prev = parts[parts.length - 1];
      const prevEndsPunct = SUBTITLE_END_PUNCT.has(prev.slice(-1));
      const first = line.slice(0, 1);
      const lineStartsPunct = SUBTITLE_START_PUNCT.has(first);
      const lineStartsLatin = isAsciiAlnum(first);
      const needsSpace = !lineStartsPunct && (lineStartsLatin || !prevEndsPunct);
      parts.push(needsSpace ? ` ${line}` : line);
    }
    return parts.join('')
      .replace(/[ \t]*\n[ \t]*/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function normalizeSubtitle(body) {
    const lines = (Array.isArray(body) ? body : [])
      .map(item => String(item?.content ?? ''))
      .map(line => line.replace(/\\N/gi, '\n').replace(/\r/g, '').trim())
      .filter(Boolean);
    return joinSubtitleLines(lines);
  }

  // 按章节拆分字幕：先用完整章节表把每条字幕归到“起始时间不晚于它的最后一个章节”
  // （章前/章后的残余内容并入首/末章，全选时不丢文字），再只输出所选章节。
  // 输出格式与语音识别章节模式一致：【章节名】单独成行，章节间空行分隔。
  function buildChapterSubtitleText(body, chapters, pickedChapters) {
    const items = (Array.isArray(body) ? body : [])
      .map(item => ({
        fromMs: Number(item?.from) * 1000,
        line: String(item?.content ?? '').replace(/\\N/gi, '\n').replace(/\r/g, '').trim(),
      }))
      .filter(item => Number.isFinite(item.fromMs) && item.line)
      .sort((a, b) => a.fromMs - b.fromMs);
    const ordered = (Array.isArray(chapters) ? chapters : [])
      .slice()
      .sort((a, b) => a.startMs - b.startMs);
    const picked = (Array.isArray(pickedChapters) ? pickedChapters : [])
      .slice()
      .sort((a, b) => a.startMs - b.startMs);
    if (!items.length || !ordered.length || !picked.length) return '';
    const buckets = new Map(picked.map(ch => [ch.id, []]));
    // 双指针：items 与 ordered 均按时间升序，owner 下标随 item 单调前进——
    // 原先每个 item 都从 ordered[0] 线性找 owner，O(行数×章节数)。
    let ownerIndex = 0;
    for (const item of items) {
      while (ownerIndex + 1 < ordered.length && ordered[ownerIndex + 1].startMs <= item.fromMs) {
        ownerIndex += 1;
      }
      const bucket = buckets.get(ordered[ownerIndex].id);
      if (bucket) bucket.push(item.line);
    }
    const sections = [];
    for (const ch of picked) {
      const text = joinSubtitleLines(buckets.get(ch.id) || []);
      if (text) sections.push(`【${ch.title}】\n${text}`);
    }
    return sections.join('\n');
  }

  // ===== 音频获取 =====

  async function fetchBilibiliAudioTrack(video) {
    const isBangumi = location.pathname.startsWith('/bangumi');
    const endpoint = isBangumi
      ? 'https://api.bilibili.com/pgc/player/web/playurl'
      : 'https://api.bilibili.com/x/player/playurl';
    const query = new URLSearchParams({
      cid: String(video.cid),
      qn: '16',
      otype: 'json',
      fourk: '1',
      fnver: '0',
      fnval: '4048',
    });
    if (video.aid) query.set('avid', String(video.aid));
    if (video.bvid) query.set('bvid', video.bvid);

    let data = null;
    // 普通视频优先 WBI 签名接口（批量跨集时未签名 playurl 连续请求易被 412 风控，
    // 表现为"只识别第一集、其余全部失败"）；失败退回未签名，再退回播放器捕获表。
    if (!isBangumi) {
      try {
        const result = await requestJson(await buildWbiPlayUrl(video));
        if (result.code === 0) data = result.data;
        else console.warn('[复制字幕] WBI 播放接口返回异常', result.code, result.message);
      } catch (error) {
        console.warn('[复制字幕] WBI 播放接口请求失败，退回未签名接口', error);
      }
    }
    if (!data?.dash) {
      try {
        const result = await requestJson(`${endpoint}?${query}`);
        if (result.code === 0) data = result.data;
        else console.warn('[复制字幕] 播放接口返回异常', result.code, result.message);
      } catch (error) {
        console.warn('[复制字幕] 播放接口请求失败，尝试复用播放器请求', error);
      }
    }
    if (!data?.dash) {
      const captured = findCapturedPlayApiUrl(video);
      if (captured) {
        try {
          const result = await requestJson(captured);
          if (result.code === 0) data = result.data;
        } catch (error) {
          console.warn('[复制字幕] 复用播放器音频请求失败', error);
        }
      }
    }

    const audioList = data?.dash?.audio;
    if (!Array.isArray(audioList) || audioList.length === 0) {
      throw new Error('未获取到音频流（可能需要登录，或等待视频开始播放后重试）');
    }
    // 普通 AAC 音轨按最高码率选择；杜比/FLAC 音轨需要会员，兜底场景不使用。
    const best = audioList
      .slice()
      .sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0))[0];
    let url = (best.baseUrl || best.base_url || '').replace('http:', 'https:');
    let backups = (best.backupUrl || best.backup_url || [])
      .filter(Boolean)
      .map(item => item.replace('http:', 'https:'));
    // 优先常规 CDN（*.bilivideo.com）：mcdn/pcdn 节点常带非常规端口与 .cn 域，
    // 既不在油猴 @connect 白名单内，页面 fetch 也易被跨域拦截
    const isStdCdn = u => /\.bilivideo\.com([/:]|$)/.test(u);
    if (url && !isStdCdn(url)) {
      const stdBackup = backups.find(isStdCdn);
      if (stdBackup) {
        const old = url;
        url = stdBackup;
        backups = [old, ...backups.filter(b => b !== stdBackup)];
      }
    }
    if (!url) throw new Error('音频流地址为空');
    return {
      url,
      backups,
      duration: Number(data.dash?.duration) || 0,
      bandwidth: best.bandwidth || 0,
    };
  }

  async function fetchYouTubeAudioTrack(video) {
    const playerData = await fetchYouTubePlayerData(video);
    const audioList = ((playerData?.streamingData?.adaptiveFormats) || [])
      .filter(format => (format.mimeType || '').startsWith('audio/mp4') && format.url);
    if (audioList.length === 0) {
      throw new Error('未获取到音频流（该视频可能只有 opus 格式或需要登录）');
    }
    // 语音识别不需要高码率，选体积最小的 m4a 以控制请求体大小；其余地址作为备用 CDN。
    const sorted = audioList.slice().sort((a, b) => (a.bitrate || 0) - (b.bitrate || 0));
    const best = sorted[0];
    const backups = [...new Set(sorted.slice(1).map(format => format.url))];
    return {
      url: best.url,
      backups,
      duration: Number(playerData?.videoDetails?.lengthSeconds) || 0,
      bandwidth: best.bitrate || 0,
    };
  }

  async function fetchAudioTrack(video) {
    if (video.site === 'youtube') return fetchYouTubeAudioTrack(video);
    return fetchBilibiliAudioTrack(video);
  }

  function downloadByGM(url, onProgress) {
    return new Promise((resolve, reject) => {
      let request;
      request = GM_xmlhttpRequest({
        method: 'GET',
        url,
        timeout: 300000,
        responseType: 'arraybuffer',
        onprogress: event => {
          onProgress?.(event.loaded || 0, event.total || 0);
          if ((event.loaded || 0) > MAX_WHOLE_AUDIO_BYTES) {
            try { request.abort(); } catch (_) { /* ignore */ }
            reject(new Error('音频超过 512MB，已停止整片下载以避免内存溢出'));
          }
        },
        onload(response) {
          if (response.status < 200 || response.status >= 300) {
            reject(new Error(`油猴请求返回 HTTP ${response.status}`));
            return;
          }
          if ((response.response?.byteLength || 0) > MAX_WHOLE_AUDIO_BYTES) {
            reject(new Error('音频超过 512MB，已停止整片下载以避免内存溢出'));
            return;
          }
          resolve(new Uint8Array(response.response));
        },
        ontimeout: () => reject(new Error('音频下载超时')),
        onerror: response => reject(
          new Error(`音频下载失败${response?.status ? `（HTTP ${response.status}）` : ''}`)
        ),
      });
    });
  }

  async function downloadByFetch(url) {
    let response;
    try {
      response = await fetch(url, { cache: 'no-store' });
    } catch (error) {
      // 下载链路会在多个 CDN 地址间重试，这里保持原始错误对象，
      // 由外层统一分类，避免每条备用地址各报一遍同样的底层错误。
      error.described = describeRequestError(error, url).message;
      throw error;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const declared = Number(response.headers.get('Content-Length')) || 0;
    if (declared > MAX_WHOLE_AUDIO_BYTES) throw new Error('音频超过 512MB，已停止整片下载以避免内存溢出');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > MAX_WHOLE_AUDIO_BYTES) throw new Error('音频超过 512MB，已停止整片下载以避免内存溢出');
    return bytes;
  }

  // 优先油猴请求（可获取下载进度），失败后回退浏览器 fetch；每个地址都有备用 CDN。
  // 所有地址都失败时，直链可能已过期或被 CDN 节点拒绝，重新拉取播放数据换取新地址再试。
  async function downloadAudioBytes(track, onProgress, refreshTrack) {
    let lastError = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      for (const candidate of [track.url, ...track.backups]) {
        let bytes = null;
        if (typeof GM_xmlhttpRequest === 'function') {
          try {
            bytes = await downloadByGM(candidate, onProgress);
          } catch (error) {
            lastError = error;
            console.warn('[复制字幕] 油猴下载失败，尝试浏览器下载', candidate, error);
          }
        }
        if (!bytes) {
          try {
            bytes = await downloadByFetch(candidate);
          } catch (error) {
            lastError = error;
            console.warn('[复制字幕] 音频下载失败，尝试下一个地址', candidate, error);
          }
        }
        if (bytes) return bytes;
      }
      if (!refreshTrack || attempt === 2) break;
      try {
        track = await refreshTrack();
      } catch (error) {
        console.warn('[复制字幕] 重新获取音频地址失败', error);
        break;
      }
    }
    // 优先用分类后的描述（downloadByFetch 挂的 described），拿不到才退回原始 message。
    throw new Error(`音频下载失败：${lastError?.described || lastError?.message || lastError}`);
  }

  function bytesToBase64(bytes) {
    // 块长取 3 的倍数（32766）：块间 base64 无填充缝，可直接拼接，输出与整块
    // btoa 逐字节相同。原先整块 16MB 中间串 + btoa 一次 94ms 长任务。
    const CHUNK = 0x8000 - (0x8000 % 3);
    const parts = [];
    for (let offset = 0; offset < bytes.length; offset += CHUNK) {
      const slice = bytes.subarray(offset, offset + CHUNK);
      parts.push(btoa(String.fromCharCode.apply(null, slice)));
    }
    return parts.join('');
  }

  // DASH 音轨是自包含 fMP4：头部（ftyp+moov+sidx）加若干 moof/mdat 片段。
  // 超长音频按 moof 边界切分，每片都重新拼上头信息，保证是可以独立解码的完整文件。
  function splitAudioChunks(bytes, maxBytes) {
    const boxes = [];
    let offset = 0;
    while (offset + 8 <= bytes.length) {
      const size = ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
      if (size < 8 || offset + size > bytes.length) break;
      boxes.push({
        type: String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]),
        start: offset,
        size,
      });
      offset += size;
    }

    const firstMoof = boxes.find(box => box.type === 'moof');
    if (!firstMoof) {
      if (bytes.length <= maxBytes) {
        // 与分组路径同构的惰性描述符（单片直接复用原数组，零拷贝）。
        return [{ total: bytes.length, materialize: () => bytes }];
      }
      throw new Error('音频过大且无法按片段分片');
    }

    const header = bytes.subarray(0, firstMoof.start);
    const fragments = boxes.filter(box => box.start >= firstMoof.start);
    const groups = [];
    let current = [];
    let currentSize = header.length;
    for (const fragment of fragments) {
      if (currentSize + fragment.size > maxBytes && current.length > 0) {
        groups.push(current);
        current = [];
        currentSize = header.length;
      }
      current.push(fragment);
      currentSize += fragment.size;
    }
    if (current.length > 0) groups.push(current);

    // 惰性物化：只返回轻量描述符（header 视图 + 分片区间），调用方消费某片时
    // 才拼出该片的 Uint8Array。原先一次性物化全部分片——整文件退化路径下
    // bytes（可达数百 MB）与全部分片同时驻留，峰值翻倍（6.9h 视频约 0.8-1.2GB，
    // heapGuard 前就可能崩标签页）。每片独立拼接，任何时刻只有“当前片”在内存。
    return groups.map(group => {
      let total = header.length;
      for (const fragment of group) total += fragment.size;
      return {
        total,
        materialize: () => {
          const chunk = new Uint8Array(total);
          chunk.set(header, 0);
          let cursor = header.length;
          for (const fragment of group) {
            chunk.set(bytes.subarray(fragment.start, fragment.start + fragment.size), cursor);
            cursor += fragment.size;
          }
          return chunk;
        },
      };
    });
  }

  // SSE 增量解析器：浏览器流式读取与油猴整段返回两种来源共用同一套事件处理，
  // 避免两条路径各写一遍解析逻辑而导致行为漂移。
  function createSseParser(onDelta) {
    let buffer = '';
    let finalText = '';
    return {
      get text() { return finalText; },
      push(chunk) {
        buffer += chunk;
        let separator = buffer.indexOf('\n\n');
        while (separator >= 0) {
          const block = buffer.slice(0, separator);
          buffer = buffer.slice(separator + 2);
          const payload = block
            .split('\n')
            .filter(line => line.startsWith('data:'))
            .map(line => line.slice(5).trim())
            .join('\n');
          if (payload) {
            const event = JSON.parse(payload);
            if (event.type === 'transcript.text.delta' && typeof event.end_time === 'number' && event.end_time > 0) {
              onDelta?.(event.end_time);
            }
            if (event.type === 'transcript.text.done') finalText = event.text || finalText;
            if (event.type === 'error') throw new Error(event.message || '语音识别失败');
          }
          separator = buffer.indexOf('\n\n');
        }
      },
    };
  }

  // 路径一：浏览器流式读取（首选，可实时上报识别进度）。
  async function transcribeChunkByFetch(endpoint, payload, apiKey, onDelta) {
    const controller = new AbortController();
    // 超时必须覆盖响应头 + 整个 SSE body；原先 fetch 返回后立刻清 timer，
    // 服务端发头后中途停住会让 reader.read() 永久等待并 retained 大 payload。
    const timer = window.setTimeout(() => controller.abort(), ASR_REQUEST_TIMEOUT_MS);
    let reader = null;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Authorization: `Bearer ${apiKey}`,
        },
        body: payload,
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`语音识别接口返回 HTTP ${response.status}`);
      if (!response.body) throw new Error('语音识别接口不支持流式读取');
      reader = response.body.getReader();
      const decoder = new TextDecoder();
      const parser = createSseParser(onDelta);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        parser.push(decoder.decode(value, { stream: true }));
      }
      if (!parser.text) throw new Error('语音识别未返回文本');
      return parser.text;
    } finally {
      window.clearTimeout(timer);
      if (reader) {
        try { await reader.cancel(); } catch (_) { /* 已结束/已 abort */ }
        try { reader.releaseLock(); } catch (_) { /* 已释放 */ }
      }
    }
  }

  // 路径二：油猴特权请求（浏览器 fetch 因跨域/网络失败时兜底）。
  // GM_xmlhttpRequest 拿不到增量流，只能整段返回后一次性喂给解析器，
  // 因此这条路没有实时进度，但结果与路径一完全一致。
  function transcribeChunkByGM(endpoint, payload, apiKey, onDelta) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'POST',
        url: endpoint,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Authorization: `Bearer ${apiKey}`,
        },
        data: payload,
        responseType: 'text',
        timeout: ASR_REQUEST_TIMEOUT_MS,
        onload(response) {
          if (response.status < 200 || response.status >= 300) {
            reject(new Error(`语音识别接口返回 HTTP ${response.status}`));
            return;
          }
          try {
            const parser = createSseParser(onDelta);
            parser.push(response.responseText || '');
            if (!parser.text) { reject(new Error('语音识别未返回文本')); return; }
            resolve(parser.text);
          } catch (error) {
            reject(error);
          }
        },
        ontimeout: () => {
          // 打上 transport 标记：调用方据此区分"没连到服务端"和"连到了但服务端报错"。
          const error = new Error('语音识别请求超时');
          error.transport = true;
          reject(error);
        },
        onerror: () => {
          const error = new Error('语音识别请求失败');
          error.transport = true;
          reject(error);
        },
      });
    });
  }

  async function transcribeAudioChunk(bytes, apiKey, onDelta, formatType = 'm4a') {
    const endpoint = getAsrEndpoint();
    const payload = JSON.stringify({
      audio: {
        data: bytesToBase64(bytes),
        input: {
          transcription: {
            model: ASR_MODEL,
            language: getAsrLanguage(),
            enable_itn: true,
            // 开启时间戳后 SSE 增量会带回每段文字在音频中的位置，用于计算识别进度。
            enable_timestamp: true,
          },
          format: { type: formatType },
        },
      },
    });
    try {
      return await transcribeChunkByFetch(endpoint, payload, apiKey, onDelta);
    } catch (fetchError) {
      // 浏览器 fetch 失败（跨域被拒 / 网络不可达 / 被扩展拦截）时回退油猴通道。
      // 注意：HTTP 4xx/5xx 说明请求已经打到服务端，换通道无意义，直接原样抛出。
      if (typeof GM_xmlhttpRequest !== 'function' || /HTTP \d/.test(fetchError?.message || '')) {
        throw describeRequestError(fetchError, endpoint);
      }
      try {
        return await transcribeChunkByGM(endpoint, payload, apiKey, onDelta);
      } catch (gmError) {
        // 只有 GM 也是传输层失败（onerror/ontimeout）才叫"双通道都连不上"。
        // GM 若拿到了服务端响应——哪怕是 SSE 里的 error 事件——说明链路是通的，
        // 问题在请求内容或服务端，原样呈现即可；包装成"无法连接"会把用户引向错误方向。
        throw describeRequestError(gmError, endpoint, !!gmError?.transport);
      }
    }
  }

  async function transcribeVideoAudio(video, track, selection, hooks = {}) {
    const apiKey = getAsrApiKey();
    if (!apiKey) throw new Error('尚未设置 StepFun API Key，请通过菜单设置');
    const videoKey = video.videoKey || videoCacheKey(video);
    const selHash = selectionHash(selection);

    const stage = (text, fraction, detail) => {
      if (hooks.onStage) { try { hooks.onStage(text, fraction, detail); } catch (_) { /* ignore */ } }
      updateProgress(text, fraction == null ? null : fraction, detail == null ? '' : detail);
    };
    stage('正在读取音频结构', null, '');
    let headerInfo = null;
    try {
      headerInfo = await fetchAudioHeader(track.url);
    } catch (error) {
      console.warn('[复制字幕] 流式管线初始化失败，回退整文件下载', error);
    }
    const totalSize = headerInfo ? (headerInfo.total || 0) : 0;
    const totalMs = (track.duration || 0) * 1000;

    // 兜底：流式管线不可用时退回 v1 的整文件下载（内存占用高；章节选择降级为全篇）
    if (!headerInfo || !totalSize) {
      const degraded = !!(selection && selection.mode === 'chapters');
      if (degraded) showToast('分段下载不可用，已回退整片识别（本次忽略章节选择）');
      stage('正在下载音频', null, '');
      const bytes = await downloadAudioBytes(track, (loaded, total) => {
        stage('正在下载音频', total ? loaded / total : null,
          `${formatMB(loaded)}${total ? ` / ${formatMB(total)}` : ''}`);
      }, () => fetchAudioTrack(video));
      // 超大文件前置提示：整文件路径下 bytes 本身可达数百 MB，先说清再做，
      // 不让用户在 heapGuard 抛错/标签页被杀时莫名其妙。
      if (bytes.length > 300 * 1024 * 1024) {
        showToast(`音频较大（${formatMB(bytes.length)}），整片路径内存压力大，若失败请刷新后重试`);
      }
      const chunks = splitAudioChunks(bytes, MAX_AUDIO_CHUNK_BYTES);
      const fallbackHash = 'full-dl';
      const texts = await mapWithBudget((async function* iterateChunks() { for (const c of chunks) yield c; })(),
        async (chunkDesc, idx) => {
          const ck = checkpointKey(videoKey, fallbackHash, 0, idx);
          const cached = readCheckpoint(ck);
          if (cached != null) return cached;
          await heapGuard(`兜底整片 第 ${idx + 1} 片`);
          const text = await transcribeAudioChunk(chunkDesc.materialize(), apiKey, hooks.onChunkDelta);
          writeCheckpoint(ck, text);
          await sleep0();
          return text;
        }, ASR_INFLIGHT_BUDGET);
      clearCheckpointsFor(videoKey, fallbackHash);
      return {
        text: normalizeSubtitle([{ content: texts.filter(t => typeof t === 'string').join('') }]),
        chunkCount: texts.length,
        degraded,
      };
    }

    // 统一区间：全篇=单个区间；章节=勾选章节按时间排序。下载与分桶一条代码路径
    let ranges;
    if (!selection || selection.mode === 'full') {
      ranges = [{ title: '', startMs: 0, endMs: Number.POSITIVE_INFINITY }];
    } else {
      ranges = selection.ranges
        .map(r => ({ title: r.title, startMs: r.startMs, endMs: r.endMs }))
        .sort((a, b) => a.startMs - b.startMs);
    }
    const rangeAt = tMs => {
      for (let i2 = 0; i2 < ranges.length; i2++) {
        if (tMs < ranges[i2].endMs) return tMs >= ranges[i2].startMs ? i2 : -1;
      }
      return -1;
    };
    // 顺序全量下载（最后一个区间结束后提前停止），按分片时间归桶，凑满即入识别队列
    const lastEndMs = ranges[ranges.length - 1].endMs;
    const stopAfterMs = lastEndMs === Number.POSITIVE_INFINITY ? null : lastEndMs;
    stage('正在下载音频', 0, ranges.length > 1 ? `共 ${ranges.length} 个选中区间` : '');

    const results = ranges.map(r => ({ title: r.title, parts: [] }));
    const buffers = ranges.map(() => ({ size: 0, parts: [] }));
    const counters = ranges.map(() => 0);
    const pending = [];
    let streamDone = false;
    let runError = null;
    let totalChunks = 0;
    let pendingBytes = 0;
    let lastRangeIndex = -1;
    const transcribeOne = async (ri, idx, chunk) => {
      const ck = checkpointKey(videoKey, selHash, ri, idx);
      const cached = readCheckpoint(ck);
      if (cached != null) { results[ri].parts[idx] = cached; return; }
      await heapGuard(`区间 ${ri + 1} 第 ${idx + 1} 片`);
      stage('正在识别', null, ranges.length > 1 ? `区间 ${ri + 1}/${ranges.length} 第 ${idx + 1} 片` : `第 ${idx + 1} 片`);
      const text = await transcribeAudioChunk(chunk, apiKey, hooks.onChunkDelta);
      writeCheckpoint(ck, text);
      results[ri].parts[idx] = text;
      await sleep0(); // 分片间让出主线程，保持页面与播放器响应
    };
    const worker = async () => {
      while (!runError) {
        const item = pending.shift();
        if (!item) {
          if (streamDone) return;
          await new Promise(r => setTimeout(r, 60));
          continue;
        }
        try { await transcribeOne(item.ri, item.idx, item.chunk); }
        catch (e) { runError = e; }
        finally { pendingBytes -= item.chunk.length; }
      }
    };
    const workers = Promise.all([worker(), worker()]);
    const pushChunk = ri => {
      const b = buffers[ri];
      if (!b.parts.length) return;
      const chunk = concatChunk(headerInfo.header, b.parts);
      b.parts = [];
      b.size = 0;
      pending.push({ ri, idx: counters[ri]++, chunk });
      pendingBytes += chunk.length;
      totalChunks++;
    };
    try {
      for await (const frag of streamWholeFile(track.url, headerInfo, totalSize,
        f => stage('正在下载音频', f, ranges.length > 1 ? `已归入选中章节，共 ${ranges.length} 区间` : ''),
        stopAfterMs, hooks.refreshTrack)) {
        const ri = frag.timeMs == null ? -1 : rangeAt(frag.timeMs);
        if (ri < 0) {
          // 进入未选区间也立即收束上一章，避免大量短章节的音频一直驻留。
          if (lastRangeIndex >= 0) pushChunk(lastRangeIndex);
          lastRangeIndex = -1;
          continue;
        }
        if (lastRangeIndex >= 0 && lastRangeIndex !== ri) pushChunk(lastRangeIndex);
        lastRangeIndex = ri;
        const b = buffers[ri];
        b.parts.push(frag.data);
        b.size += frag.data.length;
        if (b.size >= MAX_AUDIO_CHUNK_BYTES) pushChunk(ri);
        while ((pending.length >= 3 || pendingBytes >= ASR_INFLIGHT_BUDGET) && !runError) {
          await new Promise(r => setTimeout(r, 80));
        }
        if (runError) break;
      }
      for (let ri = 0; ri < ranges.length; ri++) pushChunk(ri);
    } finally {
      streamDone = true;
    }
    await workers;
    if (runError) throw runError;
    if (!totalChunks) {
      throw new Error('未取得任何可识别的音频分片（音轨解析异常），已中止且不写入缓存');
    }
    for (let ri = 0; ri < ranges.length; ri++) {
      results[ri].text = results[ri].parts.filter(t => typeof t === 'string').join('');
    }
    const assembled = results.length === 1 && !results[0].title
      ? results[0].text
      : results.map(r => (r.title ? `【${r.title}】\n${r.text}` : r.text)).join('\n');
    if (selection && selection.mode === 'chapters' && !results.some(r => r.text)) {
      throw new Error('识别结果为空（所有区间均无正文），已中止且不写入缓存');
    }
    return { text: normalizeSubtitle([{ content: assembled }]), chunkCount: totalChunks };
  }

  // ===== 视频号（微信 Channels）转文字 =====
  // 链路：元宝接口解析分享链接（取 token/eid）→ finder 接口取视频直链 → 下载 → 整包/分片送 StepFun。
  // 两个接口都必须在浏览器环境内发起（服务端有 TLS 指纹校验），跨域部分走 GM_xmlhttpRequest。

  function gmRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: options.method || 'GET',
        url,
        headers: options.headers || {},
        data: options.data,
        responseType: options.responseType || 'text',
        timeout: options.timeout || 300000,
        onprogress: options.onprogress,
        onload: response => {
          if (response.status >= 200 && response.status < 300) resolve(response);
          else {
            // 带上状态码，调用方才能区分「未登录」与普通失败。
            const error = new Error(`HTTP ${response.status}`);
            error.status = response.status;
            reject(error);
          }
        },
        onerror: response => {
          const error = new Error(response?.status ? `HTTP ${response.status}` : '网络请求失败');
          if (response?.status) error.status = response.status;
          reject(error);
        },
        ontimeout: () => reject(new Error('请求超时')),
      });
    });
  }

  // 归一化分享链接：接受完整 URL 或裸 ID（A8CFFBXJHP）。
  function wxNormalizeShareUrl(input) {
    const text = String(input || '').trim();
    if (!text) return '';
    if (/^https?:\/\//i.test(text)) return text;
    if (/^[A-Za-z0-9_-]{6,}$/.test(text)) return `https://weixin.qq.com/sph/${text}`;
    return text;
  }

  function wxCacheKey(shareUrl) {
    const sph = String(shareUrl).match(/sph\/([A-Za-z0-9_-]+)/);
    if (sph) return sph[1];
    const id = String(shareUrl).match(/[?&]id=([A-Za-z0-9_-]+)/);
    if (id) return id[1];
    return String(shareUrl);
  }

  async function wxParseShareUrl(shareUrl) {
    const cookie = getYuanbaoCookie();
    if (!cookie) {
      throw new Error('尚未设置元宝 Cookie，请在设置面板填写（点「打开元宝」登录后从开发者工具复制）');
    }
    let response;
    try {
      response = await gmRequest(YUANBAO_PARSE_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
          Referer: YUANBAO_HOME,
          cookie,
        },
        data: JSON.stringify({ type: 'video_channel_url', url: shareUrl, scene: 1 }),
      });
    } catch (error) {
      // 元宝对无效/过期 Cookie 返回 401/403，此时重试无意义，直接指引重新登录。
      if (error && (error.status === 401 || error.status === 403)) {
        throw new Error('元宝 Cookie 已失效或未登录，请在设置面板点「打开元宝」重新登录后「一键读取 Cookie」');
      }
      throw error;
    }
    let json;
    try { json = JSON.parse(response.responseText); } catch (_) {
      throw new Error('元宝解析响应异常');
    }
    if (json.code !== 0 || !json.data || !json.data.playable_url) {
      // 元宝对「认得但取不到流」的内容（仅 App 内可看、图集等）会返回 code=0/msg=success，
      // 把 msg 当错误抛出只会显示一句 "success"，必须换成可操作的说明。
      if (json.code === 0 || json.msg === 'success') {
        debugLog('元宝解析未返回视频', json);
        throw new Error('元宝未从该链接解析出可播放的视频（内容可能仅限微信 App 内观看，或为图集/图文作品；请换一个普通视频链接重试）');
      }
      throw new Error(json.msg || (json.error && json.error.message)
        || '元宝解析失败（链接可能不受支持或 Cookie 已过期，请更新 Cookie 后重试）');
    }
    const playable = new URL(json.data.playable_url);
    const token = playable.searchParams.get('token') || '';
    const eid = playable.searchParams.get('eid') || '';
    if (!token || !eid) throw new Error('解析结果缺少 token/eid');
    debugLog('元宝解析成功', { eid, desc: json.data.desc || '' });
    return { token, eid, desc: json.data.desc || '' };
  }

  async function wxGetFeedInfo(token, eid) {
    const rid = `${Math.floor(Date.now() / 1000).toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
    const pageUrl = encodeURIComponent('https://channels.weixin.qq.com/finder-preview/pages/feed');
    const referer = `https://channels.weixin.qq.com/finder-preview/pages/feed`
      + `?entry_card_type=48&comment_scene=39&appid=0`
      + `&token=${encodeURIComponent(token)}&entry_scene=0&eid=${encodeURIComponent(eid)}`;
    const response = await gmRequest(`${WXCHANNELS_FEED_API}?_rid=${rid}&_pageUrl=${pageUrl}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
        // GM_xmlhttpRequest 不会自动携带浏览器 sec-* 头，显式补齐（接口侧有环境校验）。
        'sec-ch-ua': '"Chromium";v="131", "Google Chrome";v="131", "Not_A Brand";v="24"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
        Referer: referer,
      },
      data: JSON.stringify({ baseReq: { generalToken: token }, exportId: eid }),
    });
    let json;
    try { json = JSON.parse(response.responseText); } catch (_) {
      throw new Error('视频信息响应异常');
    }
    // 接口拒绝时只有 errCode/errMsg（如 token 过期返回 permission verification failed），
    // 先把真实原因带出来，避免只看到一句「未获取到视频信息」。
    if (json.errCode !== undefined && Number(json.errCode) !== 0) {
      throw new Error(`获取视频信息失败：${json.errMsg || '接口拒绝请求'}（分享链接解析出的凭证可能已过期，请重新复制链接再试）`);
    }
    const feed = json.data && json.data.feedInfo;
    if (!feed) throw new Error('未获取到视频信息');
    const detail = json.data.errMsg;
    if (detail && (Number(detail.type) !== 0 || detail.title)) {
      throw new Error(`${detail.title || '视频不可用'}${detail.content ? `：${detail.content}` : ''}`);
    }
    return feed;
  }

  // 匿名探测链接内容状态：finder 接口对 shortUri 的匿名请求不返回视频流，
  // 但会返回 errMsg.type：4 = 仅可在微信 App 内观看（GeneralErrType_Redirect_App，
  // 直播/回放或受限内容），2 = 暂时无法播放。这类内容元宝同样解析不出视频流，
  // 提前给出明确原因，避免跑到最后只看到一句 "success"。
  // 探测失败（网络/限流/非短链格式）时返回 null，不影响后续元宝解析流程。
  async function wxProbeContentType(shareUrl) {
    const shortUri = wxCacheKey(shareUrl);
    if (!/^[A-Za-z0-9_-]{6,}$/.test(shortUri)) return null;
    const rid = `${Math.floor(Date.now() / 1000).toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
    const sphPage = `https://channels.weixin.qq.com/finder-preview/pages/sph?id=${shortUri}`;
    try {
      const response = await gmRequest(
        `${WXCHANNELS_FEED_API}?_rid=${rid}&_pageUrl=${encodeURIComponent(sphPage)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/plain, */*',
            'sec-ch-ua': '"Chromium";v="131", "Google Chrome";v="131", "Not_A Brand";v="24"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"Windows"',
            'Sec-Fetch-Dest': 'empty',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Site': 'same-origin',
            Referer: sphPage,
          },
          data: JSON.stringify({ baseReq: { generalToken: '' }, shortUri }),
          timeout: 20000,
        }
      );
      const json = JSON.parse(response.responseText);
      const detail = json.data && json.data.errMsg;
      const type = detail && Number(detail.type);
      debugLog('链接内容探测', { shortUri, type, title: detail && detail.title });
      return Number.isFinite(type) ? type : null;
    } catch (error) {
      debugLog('链接内容探测失败（不影响主流程）', error && error.message);
      return null;
    }
  }

  async function wxDownloadVideo(videoUrl, onProgress) {
    const response = await gmRequest(videoUrl, {
      method: 'GET',
      // finder 视频 CDN 校验 Referer；从其他站点页面启动时显式带上视频号来源，
      // 避免默认 Referer（如 bilibili.com）被 CDN 拒绝。
      headers: { Referer: 'https://channels.weixin.qq.com/' },
      responseType: 'arraybuffer',
      timeout: 300000,
      onprogress: onProgress,
    });
    // 加密视频的下载响应带 X-enclen 头（加密字节数），记录以便判断解密可行性。
    const enclen = /x-enclen:\s*(\d+)/i.exec(response.responseHeaders || '');
    if (enclen) debugLog('下载响应 X-enclen', enclen[1]);
    return new Uint8Array(response.response);
  }

  // 视频号直链默认是明文 MP4（ftyp 头）；加密文件头部为随机字节。
  function wxIsEncrypted(bytes) {
    if (bytes.length < 12) return true;
    const type = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
    return type !== 'ftyp' && type !== 'moov' && type !== 'styp' && type !== 'free' && type !== 'skip';
  }

  // 读 moov/mvhd 得到时长（秒），用于预估与历史统计。
  function wxReadDuration(bytes) {
    try {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let off = 0;
      while (off + 8 <= bytes.length) {
        const size = view.getUint32(off);
        const type = String.fromCharCode(bytes[off + 4], bytes[off + 5], bytes[off + 6], bytes[off + 7]);
        if (size < 8 || off + size > bytes.length) break;
        if (type === 'moov') {
          let p = off + 8;
          const end = off + size;
          while (p + 8 <= end) {
            const sz = view.getUint32(p);
            const ty = String.fromCharCode(bytes[p + 4], bytes[p + 5], bytes[p + 6], bytes[p + 7]);
            if (ty === 'mvhd') {
              const version = bytes[p + 8];
              const timescaleOff = version === 1 ? p + 28 : p + 20;
              const durationOff = version === 1 ? p + 32 : p + 24;
              const timescale = view.getUint32(timescaleOff);
              const duration = version === 1 ? Number(view.getBigUint64(durationOff)) : view.getUint32(durationOff);
              return timescale > 0 ? duration / timescale : 0;
            }
            if (sz < 8) break;
            p += sz;
          }
          return 0;
        }
        off += size;
      }
    } catch (_) {
      // 忽略解析异常
    }
    return 0;
  }

  function wxBuildWav(pcm, sampleRate = 16000, channels = 1, bits = 16) {
    const buffer = new ArrayBuffer(44 + pcm.byteLength);
    const view = new DataView(buffer);
    view.setUint32(0, 0x46464952, true); // "RIFF"
    view.setUint32(4, 36 + pcm.byteLength, true);
    view.setUint32(8, 0x45564157, true); // "WAVE"
    view.setUint32(12, 0x20746d66, true); // "fmt "
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, (sampleRate * channels * bits) / 8, true);
    view.setUint16(32, (channels * bits) / 8, true);
    view.setUint16(34, bits, true);
    view.setUint32(36, 0x61746164, true); // "data"
    view.setUint32(40, pcm.byteLength, true);
    new Uint8Array(buffer, 44).set(pcm);
    return new Uint8Array(buffer);
  }

  // 浏览器内置解码器提取音轨并重采样为 16k 单声道 PCM（替代 ffmpeg）。
  async function wxDecodeToPcm16k(bytes) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('当前浏览器不支持 AudioContext，无法提取音频');
    // 白拷修复：byteOffset 为 0 且长度吻合时直接用原 buffer（上传文件常见，
    // 500MB 级白拷一次既慢又翻倍峰值）。
    const slice = bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? bytes.buffer
      : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const decodeCtx = new Ctx();
    let audio;
    try {
      audio = await new Promise((resolve, reject) => {
        // Promise 形式的 decodeAudioData 在部分老 Safari 缺失，保留回调形。
        decodeCtx.decodeAudioData(slice, resolve, error => reject(new Error(`音频解码失败：${error?.message || error}`)));
      });
    } finally {
      decodeCtx.close();
    }
    const targetRate = 16000;
    const srcRate = audio.sampleRate;
    const srcLen = audio.length;
    const outLen = Math.max(1, Math.floor(srcLen * targetRate / srcRate));
    let f32;
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (Offline && srcRate !== targetRate) {
      // 重采样搬进音频线程：原先是主线程逐样本线性插值，实测 30 分钟音频
      // 2.3s、90 分钟约 7s 的连续冻结（上传转文字场景的主线程卡死源）。
      // OfflineAudioContext 还自带抗锯齿，对识别是正收益。
      const off = new Offline(1, outLen, targetRate);
      const src = off.createBufferSource();
      src.buffer = audio;
      src.connect(off.destination);
      src.start();
      f32 = (await off.startRendering()).getChannelData(0);
    } else {
      f32 = audio.getChannelData(0);
    }
    // Float32→Int16 仍是主线程简循环（每样本一次 clamp+乘法，60 分钟 ≈ 5800 万次
    // 约 100-200ms），按 1<<20 样本分块、块间 setTimeout(0) 让出。
    const pcm = new Int16Array(outLen);
    for (let start = 0; start < outLen; start += (1 << 20)) {
      const end = Math.min(outLen, start + (1 << 20));
      for (let i = start; i < end; i += 1) {
        const v = Math.max(-1, Math.min(1, f32[i]));
        pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
      }
      if (end < outLen) await new Promise(resolve => window.setTimeout(resolve, 0));
    }
    return { pcm, duration: audio.duration, sampleRate: targetRate };
  }

  // 小文件整包按 m4a 送；大文件解码提 WAV 后分片送。
  // wholeFormat 为空字符串时强制走解码路径（上传的非 MP4 容器用，避免猜错格式）。
  async function wxTranscribeBytes(bytes, apiKey, wholeFormat = 'm4a') {
    if (wholeFormat && bytes.length <= WX_MAX_WHOLE_BYTES) {
      updateProgress('正在识别', null, formatMB(bytes.length));
      const text = await transcribeAudioChunk(bytes, apiKey, null, wholeFormat);
      return { text, chunkCount: 1 };
    }
    updateProgress('正在提取音频', null, formatMB(bytes.length));
    const { pcm } = await wxDecodeToPcm16k(bytes);
    const pcmBytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    const chunkCount = Math.max(1, Math.ceil(pcmBytes.length / WX_WAV_CHUNK_BYTES));
    let text = '';
    for (let index = 0; index < chunkCount; index += 1) {
      const start = index * WX_WAV_CHUNK_BYTES;
      const piece = pcmBytes.subarray(start, Math.min(start + WX_WAV_CHUNK_BYTES, pcmBytes.length));
      updateProgress(`正在识别（第 ${index + 1}/${chunkCount} 段）`, index / chunkCount, formatMB(piece.length));
      text += await transcribeAudioChunk(wxBuildWav(piece), apiKey, null, 'wav');
    }
    return { text, chunkCount };
  }

  async function runWxchannelsTranscribe(shareUrlRaw) {
    const shareUrl = wxNormalizeShareUrl(shareUrlRaw);
    if (!shareUrl) {
      showToast('请先粘贴视频号分享链接');
      return;
    }
    if (typeof GM_xmlhttpRequest !== 'function') {
      showToast('当前脚本管理器不支持 GM_xmlhttpRequest，无法使用视频号功能');
      return;
    }
    const apiKey = getAsrApiKey();
    if (!apiKey) {
      openSettingsPanel();
      showToast('请先设置 StepFun API Key');
      return;
    }
    if (!getYuanbaoCookie()) {
      openSettingsPanel(false);
      showToast('请先在设置中填写元宝 Cookie');
      return;
    }
    if (!asrConsentGiven && !window.confirm(
      '将通过 StepFun 语音识别把视频号视频转成文字，音频会上传至 StepFun（按时长计费），是否继续？'
    )) return;
    asrConsentGiven = true;

    const panel = document.getElementById(WX_PANEL_ID);
    const statusEl = panel?.querySelector('.wx-status');
    const resultEl = panel?.querySelector('.wx-result');
    const startEl = panel?.querySelector('.wx-start');
    const setStatus = text => {
      if (statusEl) statusEl.textContent = text;
      debugLog(text);
    };

    // 先匿名探测内容状态：仅 App 内可看（type 4）或已失效（type 2）的内容，
    // 元宝也解析不出视频流，提前给出明确原因而不是跑到最后显示 "success"。
    setStatus('正在检查链接内容…');
    const contentType = await wxProbeContentType(shareUrl);
    if (contentType === 4) {
      setStatus('失败：该内容仅支持在微信 App 内观看（如直播/回放或受限内容），无法转文字');
      showToast('该内容仅支持在微信 App 内观看，无法转文字');
      return;
    }
    if (contentType === 2) {
      setStatus('失败：该内容暂时无法播放（可能已删除或受限），无法转文字');
      showToast('该内容暂时无法播放，无法转文字');
      return;
    }

    const cacheKey = `wxchannels:${wxCacheKey(shareUrl)}`;
    const cached = readCache(BODY_CACHE_PREFIX, cacheKey);
    if (cached) {
      if (resultEl) resultEl.value = cached;
      setStatus('已命中标签页缓存');
      await writeClipboard(cached);
      showToast(`已通过语音识别复制，共 ${cached.length} 个字符（标签页缓存）`);
      return;
    }

    const startedAt = Date.now();
    if (startEl) startEl.disabled = true;
    showProgressPanel();
    try {
      setStatus('正在解析分享链接…');
      updateProgress('正在解析分享链接', null, '');
      const { token, eid, desc } = await wxParseShareUrl(shareUrl);

      setStatus('正在获取视频信息…');
      updateProgress('正在获取视频信息', null, desc || '');
      const feed = await wxGetFeedInfo(token, eid);
      const videoUrl = feed.videoUrl
        || (feed.h264VideoInfo || {}).videoUrl
        || (feed.h265VideoInfo || {}).videoUrl;
      if (!videoUrl) throw new Error('未获取到视频地址（视频可能已删除或仅作者可见）');
      // 网页链路是否携带解密密钥（decodeKey）决定了能否支持加密视频，这里把字段名打出来便于确认。
      debugLog('视频信息字段', {
        feedKeys: Object.keys(feed),
        h264Keys: feed.h264VideoInfo ? Object.keys(feed.h264VideoInfo) : null,
        h265Keys: feed.h265VideoInfo ? Object.keys(feed.h265VideoInfo) : null,
      });
      debugLog('视频直链', videoUrl.slice(0, 140));

      setStatus('正在下载视频…');
      updateProgress('正在下载视频', null, desc || '');
      const bytes = await wxDownloadVideo(videoUrl, (loaded, total) => {
        updateProgress('正在下载视频', total ? loaded / total : null,
          `${formatMB(loaded)}${total ? ` / ${formatMB(total)}` : ''}`);
      });
      if (wxIsEncrypted(bytes)) {
        throw new Error('该视频已加密，暂不支持自动转写');
      }
      const duration = wxReadDuration(bytes);
      debugLog('下载完成', { bytes: bytes.length, duration });

      const { text, chunkCount } = await wxTranscribeBytes(bytes, apiKey);
      if (!text) throw new Error('语音识别结果为空');
      const elapsedMs = Date.now() - startedAt;
      writeCache(BODY_CACHE_PREFIX, cacheKey, text);
      pushAsrHistory({ audioSeconds: duration, elapsedMs, chunkCount, at: Date.now() });
      if (resultEl) resultEl.value = text;
      setStatus(`完成：${text.length} 字符 · 用时 ${formatElapsed(elapsedMs)}`);
      await writeClipboard(text);
      showToast(`已通过语音识别复制，共 ${text.length} 个字符 · 用时 ${formatElapsed(elapsedMs)}`);
    } catch (error) {
      console.error('[复制字幕][视频号]', error);
      setStatus(`失败：${error.message || error}`);
      showToast(`视频号转文字失败：${error.message || error}`);
    } finally {
      hideProgressPanel();
      if (startEl) startEl.disabled = false;
    }
  }

  function openWxchannelsPanel() {
    let panel = document.getElementById(WX_PANEL_ID);
    if (panel) {
      panel.dataset.hidden = 'false';
      panel.querySelector('.wx-input')?.focus();
      return;
    }
    panel = document.createElement('div');
    panel.id = WX_PANEL_ID;
    const title = document.createElement('div');
    title.className = 'wx-title';
    title.textContent = '视频号转文字';
    const input = document.createElement('input');
    input.className = 'wx-input';
    input.placeholder = '粘贴视频号分享链接（weixin.qq.com/sph/…）';
    input.spellcheck = false;
    // 在视频号页面打开时自动带上当前视频的短链。
    if (site === 'wxchannels') {
      const id = new URL(location.href).searchParams.get('id');
      if (id) input.value = `https://weixin.qq.com/sph/${id}`;
    }
    const row = document.createElement('div');
    row.className = 'wx-row';
    const startButton = document.createElement('button');
    startButton.className = 'wx-start';
    startButton.textContent = '开始转文字';
    const cancelButton = document.createElement('button');
    cancelButton.className = 'ghost';
    cancelButton.textContent = '收起';
    row.appendChild(startButton);
    row.appendChild(cancelButton);
    const status = document.createElement('div');
    status.className = 'wx-status';
    status.textContent = '需先在设置里配置 StepFun Key 与元宝 Cookie（右上角 ⚙）';
    const result = document.createElement('textarea');
    result.className = 'wx-result';
    result.placeholder = '转写结果会显示在这里，并自动复制到剪贴板';
    result.readOnly = true;
    const resultRow = document.createElement('div');
    resultRow.className = 'wx-row';
    const copyButton = document.createElement('button');
    copyButton.textContent = '复制文字';
    const closeButton = document.createElement('button');
    closeButton.className = 'ghost';
    closeButton.textContent = '关闭';
    resultRow.appendChild(copyButton);
    resultRow.appendChild(closeButton);

    startButton.addEventListener('click', () => runWxchannelsTranscribe(input.value));
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') runWxchannelsTranscribe(input.value);
    });
    cancelButton.addEventListener('click', () => { panel.dataset.hidden = 'true'; });
    copyButton.addEventListener('click', async () => {
      const text = result.value || '';
      if (!text) {
        showToast('还没有转写结果');
        return;
      }
      await writeClipboard(text);
      showToast(`已复制 ${text.length} 个字符`);
    });
    closeButton.addEventListener('click', () => panel.remove());

    panel.appendChild(title);
    panel.appendChild(input);
    panel.appendChild(row);
    panel.appendChild(status);
    panel.appendChild(result);
    panel.appendChild(resultRow);
    document.body.appendChild(panel);
    input.focus();
  }

  // 上传本地音视频转文字：MP4 家族/mp3/wav 按扩展名整包送识别，
  // 其余容器返回空串强制走浏览器解码分片路径，避免向接口猜错格式。
  function uploadWholeFormat(file) {
    const name = String((file && file.name) || '').toLowerCase();
    if (/\.(mp4|m4v|mov|m4a|m4b|3gp|3gpp|f4v)$/.test(name)) return 'm4a';
    if (/\.mp3$/.test(name)) return 'mp3';
    if (/\.wav$/.test(name)) return 'wav';
    return '';
  }

  function readFileAsBytes(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result));
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsArrayBuffer(file);
    });
  }

  async function runUploadTranscribe(file) {
    if (!file) return;
    if (file.size > UPLOAD_MAX_BYTES) {
      showToast(`文件过大（${formatMB(file.size)}），上限 500MB，请先裁剪`);
      return;
    }
    const apiKey = getAsrApiKey();
    if (!apiKey) {
      openSettingsPanel();
      showToast('请先设置 StepFun API Key');
      return;
    }
    if (!asrConsentGiven && !window.confirm(
      '将通过 StepFun 语音识别把上传文件的语音转成文字，音频会上传至 StepFun（按时长计费），是否继续？'
    )) return;
    asrConsentGiven = true;

    const panel = document.getElementById(UPLOAD_PANEL_ID);
    const statusEl = panel?.querySelector('.up-status');
    const resultEl = panel?.querySelector('.up-result');
    const pickEl = panel?.querySelector('.up-pick');
    const setStatus = text => {
      if (statusEl) statusEl.textContent = text;
      debugLog(text);
    };

    const startedAt = Date.now();
    if (pickEl) pickEl.disabled = true;
    showProgressPanel();
    try {
      setStatus('正在读取文件…');
      updateProgress('正在读取文件', null, `${file.name} · ${formatMB(file.size)}`);
      const bytes = await readFileAsBytes(file);
      const { text, chunkCount } = await wxTranscribeBytes(bytes, apiKey, uploadWholeFormat(file));
      if (!text) throw new Error('语音识别结果为空');
      const elapsedMs = Date.now() - startedAt;
      pushAsrHistory({ audioSeconds: 0, elapsedMs, chunkCount, at: Date.now() });
      if (resultEl) resultEl.value = text;
      setStatus(`完成：${text.length} 字符 · 用时 ${formatElapsed(elapsedMs)}`);
      await writeClipboard(text);
      showToast(`已通过语音识别复制，共 ${text.length} 字符 · 用时 ${formatElapsed(elapsedMs)}`);
    } catch (error) {
      console.error('[复制字幕][上传转文字]', error);
      setStatus(`失败：${error.message || error}`);
      showToast(`上传转文字失败：${error.message || error}`);
    } finally {
      hideProgressPanel();
      if (pickEl) pickEl.disabled = false;
    }
  }

  function openUploadPanel() {
    let panel = document.getElementById(UPLOAD_PANEL_ID);
    if (panel) {
      panel.dataset.hidden = 'false';
      return;
    }
    panel = document.createElement('div');
    panel.id = UPLOAD_PANEL_ID;
    const title = document.createElement('div');
    title.className = 'up-title';
    title.textContent = '上传音视频转文字';
    const fileLabel = document.createElement('div');
    fileLabel.className = 'up-file';
    fileLabel.textContent = '支持常见视频/音频格式；≤20MB 整包识别，更大文件自动解码分片';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'video/*,audio/*';
    fileInput.style.display = 'none';
    const row = document.createElement('div');
    row.className = 'up-row';
    const pickButton = document.createElement('button');
    pickButton.className = 'up-pick';
    pickButton.textContent = '选择视频/音频文件';
    const cancelButton = document.createElement('button');
    cancelButton.className = 'ghost';
    cancelButton.textContent = '收起';
    row.appendChild(pickButton);
    row.appendChild(cancelButton);
    const status = document.createElement('div');
    status.className = 'up-status';
    status.textContent = '需先在设置里配置 StepFun Key（右下角 ⚙）';
    const result = document.createElement('textarea');
    result.className = 'up-result';
    result.placeholder = '转写结果会显示在这里，并自动复制到剪贴板';
    result.readOnly = true;
    const resultRow = document.createElement('div');
    resultRow.className = 'up-row';
    const copyButton = document.createElement('button');
    copyButton.textContent = '复制文字';
    const closeButton = document.createElement('button');
    closeButton.className = 'ghost';
    closeButton.textContent = '关闭';
    resultRow.appendChild(copyButton);
    resultRow.appendChild(closeButton);

    pickButton.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      fileLabel.textContent = `已选择：${file.name}（${formatMB(file.size)}）`;
      runUploadTranscribe(file);
      // 清空 value，允许再次选择同一个文件。
      fileInput.value = '';
    });
    cancelButton.addEventListener('click', () => { panel.dataset.hidden = 'true'; });
    copyButton.addEventListener('click', async () => {
      const text = result.value || '';
      if (!text) {
        showToast('还没有转写结果');
        return;
      }
      await writeClipboard(text);
      showToast(`已复制 ${text.length} 个字符`);
    });
    closeButton.addEventListener('click', () => panel.remove());

    panel.appendChild(title);
    panel.appendChild(fileLabel);
    panel.appendChild(row);
    panel.appendChild(status);
    panel.appendChild(result);
    panel.appendChild(resultRow);
    panel.appendChild(fileInput);
    document.body.appendChild(panel);
  }

  async function writeClipboard(text) {
    if (typeof GM_setClipboard === 'function') {
      GM_setClipboard(text, 'text');
      return;
    }
    await navigator.clipboard.writeText(text);
  }

  let toastTimer = 0;
  function showToast(message) {
    clearTimeout(toastTimer);
    document.getElementById(TOAST_ID)?.remove();
    const toast = document.createElement('div');
    toast.id = TOAST_ID;
    toast.textContent = message;
    document.body.appendChild(toast);
    toastTimer = window.setTimeout(() => toast.remove(), 3200);
  }

  async function copyAllSubtitles() {
    const button = document.getElementById(BUTTON_ID);
    if (button) {
      button.disabled = true;
      button.textContent = '正在获取';
    }

    try {
      const video = resolveCurrentVideo();
      const videoKey = videoCacheKey(video);
      const subtitles = await fetchSubtitleMeta(video);
      if (videoCacheKey(resolveCurrentVideo()) !== videoKey) {
        throw new Error('检测到页面已切换视频，请重试以避免读取到其他视频字幕');
      }
      populateLanguageSelect(subtitles, videoKey);
      const selectedLanguage = document.getElementById(SELECT_ID)?.value || 'auto';
      const subtitle = chooseSubtitle(subtitles, selectedLanguage);
      if (!subtitle?.subtitle_url) {
        if (!getAsrApiKey()) {
          openSettingsPanel();
          showToast('当前视频没有字幕，请先设置 StepFun API Key');
          return;
        }
        // 先取音频信息（不含下载），用于展示时长与预估耗时。
        const track = await fetchAudioTrack(video);
        // Fork：章节选择（无章节则保持原行为）
        const chapters = await loadVideoChapters(video, videoKey);
        let selection = { mode: 'full' };
        if (Array.isArray(chapters) && chapters.length) {
          // 与有字幕分支同款提示：全屏遮罩面板会一直等待选择，避免误以为卡死。
          if (button) button.textContent = '等待选择章节…';
          showToast('本视频带章节，已弹出选择面板：直接确认即整篇，或勾选章节；Esc 取消');
          const picked = await showChapterPanel(chapters, track);
          if (!picked) return; // 用户取消
          selection = picked;
        }
        const selHash = selectionHash(selection);
        const scopeMs = selectionDurationMs(selection, (track.duration || 0) * 1000);
        const estimateSeconds = estimateAsrSeconds(track.duration) * (track.duration ? scopeMs / (track.duration * 1000) : 1);
        if (!asrConsentGiven && !window.confirm(
          (selection.mode === 'full'
            ? `当前视频没有字幕，将下载音频（约 ${formatAudioDuration(track.duration)}）`
            : `当前视频没有字幕，将识别所选 ${selection.ranges.length} 个章节（约 ${formatAudioDuration(scopeMs / 1000)}）`)
          + `并通过 StepFun 语音识别生成文字，会产生费用并上传音频。`
          + `${estimateSeconds > 0 ? `根据历史记录预计用时约 ${Math.round(estimateSeconds)} 秒。` : ''}是否继续？`
        )) return;
        asrConsentGiven = true;

        const asrCacheKey = `${videoKey}:asr-v3:${selHash}`;
        let text = readCache(BODY_CACHE_PREFIX, asrCacheKey);
        const fromCache = !!text;
        const startedAt = Date.now();
        let chunkCount = 1;
        let asrDegraded = false;
        if (!text) {
          showProgressPanel();
          try {
            const result = await transcribeVideoAudio(video, track, selection, {
              onDownloadProgress: f => updateProgress('正在下载音频', f, ''),
              onChunkDelta: () => updateProgress('正在识别', null, ''),
              refreshTrack: () => fetchAudioTrack(video),
            });
            clearCheckpointsFor(videoKey, selHash);
            text = result.text;
            chunkCount = result.chunkCount;
            asrDegraded = !!result.degraded;
          } finally {
            hideProgressPanel();
          }
        }
        const elapsedMs = Date.now() - startedAt;
        if (videoCacheKey(resolveCurrentVideo()) !== videoKey) {
          throw new Error('检测到页面已切换视频，已停止识别');
        }
        if (!text) throw new Error('语音识别结果为空');
        // 章节模式只覆盖部分内容，不能把它标成完整字幕或覆盖已有全文节点。
        if (selection.mode === 'full') publishAiSubtitle(video, text, 'asr');
        // 仅统计真实发生的识别，缓存命中不写入历史。
        if (!fromCache) {
          pushAsrHistory({
            audioSeconds: Math.round(scopeMs / 1000),
            elapsedMs,
            chunkCount,
            at: Date.now(),
          });
        }
        if (text && !asrDegraded) writeCache(BODY_CACHE_PREFIX, asrCacheKey, text);
        await writeClipboard(text);
        showToast(fromCache
          ? `已通过语音识别复制，共 ${text.length} 个字符（标签页缓存）`
          : `已通过语音识别复制，共 ${text.length} 个字符 · 用时 ${formatElapsed(elapsedMs)}`);
        return;
      }
      // 有字幕时也支持按章节复制：B 站视频带章节（≥2 个）时弹面板，默认整篇不分章，行为与之前一致。
      const chapters = await loadVideoChapters(video, videoKey);
      let selection = { mode: 'full' };
      if (chapters.length) {
        // 面板是全屏遮罩且会一直等待选择：明确提示 + 按钮改文案，避免没注意到
        // 面板时误以为按钮卡死/页面无响应（遮罩会拦截全页点击）。
        if (button) button.textContent = '等待选择章节…';
        showToast('本视频带章节，已弹出选择面板：直接点「开始复制」即整篇，或勾选章节；Esc 取消');
        const picked = await showChapterPanel(chapters, null, {
          title: '选择复制范围',
          hint: '默认整篇复制；取消“整篇”后可勾选章节，仅复制所选章节的文字（带【章节名】分隔）。',
          okText: '开始复制',
        });
        if (!picked) return; // 用户取消
        selection = picked;
      }
      // 整篇与章节都从同一份原始字幕行派生，不再为每个章节组合各存一份字符串：
      // 既避免重复占用，也让"整篇取过一次"之后章节直接可用，无需再拉一次。
      const loaded = await loadSubtitleLines(video);
      const lines = loaded ? loaded.lines : [];
      const text = selection.mode === 'full'
        ? normalizeSubtitle(lines)
        : buildChapterSubtitleText(lines, chapters, selection.ranges);
      if (videoCacheKey(resolveCurrentVideo()) !== videoKey) {
        throw new Error('检测到页面已切换视频，已停止复制旧字幕');
      }
      if (!text) throw new Error('字幕内容为空');

      await writeClipboard(text);
      const language = subtitleLanguageLabel(subtitle);
      showToast(selection.mode === 'full'
        ? `已复制${language}，共 ${text.length} 个字符`
        : `已复制${language}（${selection.ranges.length} 个章节），共 ${text.length} 个字符`);
    } catch (error) {
      console.error('[复制字幕]', error);
      showToast(`复制失败：${error.message || error}`);
    } finally {
      hideProgressPanel();
      if (button) {
        button.disabled = false;
        button.textContent = '复制全部字幕';
      }
    }
  }

  

  let hiddenStateCache = null;
  function isHidden() {
    if (hiddenStateCache === null) hiddenStateCache = localStorage.getItem(HIDDEN_KEY) === '1';
    return hiddenStateCache;
  }
  function setHidden(hidden) {
    hiddenStateCache = hidden === true;
    localStorage.setItem(HIDDEN_KEY, hiddenStateCache ? '1' : '0');
    if (site === 'bilibili') mountCommentButtons();
  }

  // ===== 通义听悟（tingwu.aliyun.com）转写页适配 =====
  // 路由：/doc/transcripts/<transId>（自己的记录）、/discover/transcripts/<transId>（分享）、
  //       /doc/share/<transId>?path=<原路径>（分享副本）。
  // 数据接口与页面同源，Cookie 由浏览器自动携带，无需额外签名：
  //   POST /api/trans/getTransResult?c=web
  //   body {"action":"getTransResult","version":"1.0","transId":"<id>"}
  //   resp.code === "0" 时 resp.data.result 是 JSON 字符串：
  //     { pg: [ { pi: 段落ID, ui: 发言人ID, sc: [ 词条... ] } ] }
  //   词条用紧凑字段（与页面 toJSON/fromJSON 的往返一致）：
  //     { id: 词ID, bt: 开始ms, et: 结束ms, si: 句ID, tc: 文字, tag: { mark } }
  //   下面同时兼容完整字段 { wid, beginTime, endTime, sentenceId, text } 的写法，
  //   任一侧改字段名都不会让抓取直接失败。
  const TINGWU_TRANS_API = '/api/trans/getTransResult?c=web';
  const TINGWU_BUTTON_ID = 'bili-copy-tingwu-button';

  function tingwuTransId() {
    const patterns = [
      /^\/(?:doc|discover)\/transcripts\/([A-Za-z0-9_-]+)/,
      /^\/doc\/share\/([A-Za-z0-9_-]+)/,
    ];
    for (const re of patterns) {
      const m = re.exec(location.pathname);
      if (m) return decodeURIComponent(m[1]);
    }
    // 分享副本页把真实路径放在 ?path= 里。
    const path = new URLSearchParams(location.search).get('path') || '';
    const m2 = /\/(?:doc|discover)\/transcripts\/([A-Za-z0-9_-]+)/.exec(path);
    return m2 ? decodeURIComponent(m2[1]) : '';
  }

  function tingwuWordText(word) {
    if (!word || typeof word !== 'object') return '';
    const raw = word.text ?? word.tc ?? word.w ?? word.content ?? word.t;
    return raw == null ? '' : String(raw);
  }

  // result 可能是对象，也可能是需要再 JSON.parse 一次的字符串。
  function tingwuParseResult(raw) {
    let result = raw;
    if (typeof result === 'string') {
      try { result = JSON.parse(result); } catch (_) { return null; }
    }
    if (!result || typeof result !== 'object' || !Array.isArray(result.pg)) return null;
    const paragraphs = [];
    for (const pg of result.pg) {
      if (!pg || typeof pg !== 'object') continue;
      const sc = Array.isArray(pg.sc) ? pg.sc : [];
      let text = '';
      let beginMs = null;
      for (const word of sc) {
        text += tingwuWordText(word);
        const bt = word && (word.bt ?? word.beginTime);
        if (bt != null && beginMs == null) beginMs = Number(bt);
      }
      paragraphs.push({ pid: pg.pi, uid: pg.ui, beginMs, text });
    }
    return { title: result.title || '', paragraphs };
  }

  async function fetchTingwuTranscript(transId) {
    const payload = JSON.stringify({ action: 'getTransResult', version: '1.0', transId });
    let json;
    try {
      const resp = await fetch(TINGWU_TRANS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload,
        credentials: 'include',
        cache: 'no-store',
      });
      if (!resp.ok) throw new Error(`听悟接口 HTTP ${resp.status}`);
      json = await resp.json();
    } catch (error) {
      // 原生请求失败时回退油猴跨域请求（与其它链路一致）。
      if (typeof GM_xmlhttpRequest !== 'function') throw error;
      json = await new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'POST',
          url: TINGWU_TRANS_API,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          data: payload,
          timeout: 30000,
          onload(response) {
            if (response.status < 200 || response.status >= 300) {
              reject(new Error(`听悟接口 HTTP ${response.status}`));
              return;
            }
            try { resolve(JSON.parse(response.responseText)); }
            catch (_) { reject(new Error('听悟接口返回非 JSON')); }
          },
          ontimeout: () => reject(new Error('听悟接口超时')),
          onerror: () => reject(new Error('听悟接口请求失败')),
        });
      });
    }
    if (json.code !== '0' && json.code !== 0) {
      throw new Error(`听悟接口：${json.message || json.code || '未知错误'}`);
    }
    return json.data || {};
  }

  async function copyTingwuTranscript() {
    const button = document.getElementById(TINGWU_BUTTON_ID);
    const transId = tingwuTransId();
    if (!transId) {
      showToast('未能从地址解析出转写 ID（需在转写详情页使用）');
      return;
    }
    if (button) { button.disabled = true; button.textContent = '正在获取'; }
    try {
      const data = await fetchTingwuTranscript(transId);
      const parsed = tingwuParseResult(data.result);
      const text = parsed ? parsed.paragraphs.map(p => p.text).filter(Boolean).join('\n') : '';
      if (!text) {
        // 解析不出文字时把实际结构打到控制台，便于按真实字段修正，而不是静默失败。
        console.warn('[复制字幕][听悟] 未解析出文字', {
          transId,
          dataKeys: data && typeof data === 'object' ? Object.keys(data) : [],
          resultType: typeof data.result,
          pgCount: parsed ? parsed.paragraphs.length : -1,
        });
        showToast('未解析出转写文字（接口结构可能已变更，详见控制台）');
        return;
      }
      await writeClipboard(text);
      showToast(`已复制通义听悟转写，共 ${text.length} 个字符`);
    } catch (error) {
      console.error('[复制字幕][听悟]', error);
      showToast(`复制失败：${error.message || error}`);
    } finally {
      if (button) { button.disabled = false; button.textContent = '复制听悟转写'; }
    }
  }

  function mountTingwuButton() {
    if (site !== 'tingwu' || !document.body) return;
    // 只在转写详情页挂按钮；SPA 离开转写页时摘除（否则固定定位按钮残留到刷新）
    if (!tingwuTransId()) {
      document.getElementById(TINGWU_BUTTON_ID)?.remove();
      return;
    }
    if (document.getElementById(TINGWU_BUTTON_ID)) return;
    const button = document.createElement('button');
    button.id = TINGWU_BUTTON_ID;
    button.type = 'button';
    button.textContent = '复制听悟转写';
    button.title = '复制当前通义听悟转写的纯文字';
    button.style.cssText = 'position:fixed;left:8px;bottom:16px;z-index:100001;'
      + 'min-height:44px;padding:8px 12px;border:0;border-radius:6px;color:#fff;'
      + 'background:#00aeec;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;'
      + 'font:13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;';
    button.addEventListener('click', copyTingwuTranscript);
    document.body.appendChild(button);
  }

  function mountButton() {
    // 听悟页面只挂自己的「复制听悟转写」按钮，不挂其它站点的控件。
    if (site === 'tingwu') return;
    if (!document.body || document.getElementById(CONTROLS_ID)) return;
    const controls = document.createElement('div');
    controls.id = CONTROLS_ID;
    // 语言下拉与复制按钮仅在 B 站 / YouTube 页面有意义；视频号与元宝页面只保留功能入口。
    if (site === 'bilibili' || site === 'youtube') {
      const select = document.createElement('select');
      select.id = SELECT_ID;
      select.title = '选择要复制的字幕语言';
      const option = document.createElement('option');
      option.value = 'auto';
      option.textContent = '中文（默认）';
      select.appendChild(option);
      controls.appendChild(select);
      const button = document.createElement('button');
      button.id = BUTTON_ID;
      button.type = 'button';
      button.textContent = '复制全部字幕';
      button.title = '复制当前视频的纯文字字幕；无字幕视频可回退到语音识别';
      button.dataset.hidden = String(isHidden());
      button.addEventListener('click', copyAllSubtitles);
      controls.appendChild(button);
      // 字幕列表：免按 Ctrl+F，一键打开检索面板的「全部字幕」视图逐条点着跳转。
      const findListButton = document.createElement('button');
      findListButton.id = FIND_LIST_BUTTON_ID;
      findListButton.type = 'button';
      findListButton.textContent = '字幕列表';
      findListButton.title = '打开全部字幕列表，点击任意一条跳转到对应时间点（与 Ctrl+F 相同）';
      findListButton.dataset.hidden = String(isHidden());
      findListButton.addEventListener('click', () => openSubtitleFind());
      controls.appendChild(findListButton);
    }
    // 评论复制入口不在竖条上（v2.9.0 改挂评论区标题旁，见 mountCommentButtons）。
    // 视频号入口：所有已匹配站点都显示，方便与另外两个站点统一使用。
    const wxButton = document.createElement('button');
    wxButton.id = WX_BUTTON_ID;
    wxButton.type = 'button';
    wxButton.textContent = '视频号转文字';
    wxButton.title = '粘贴视频号分享链接，经语音识别转成文字';
    wxButton.dataset.hidden = String(isHidden());
    wxButton.addEventListener('click', openWxchannelsPanel);
    controls.appendChild(wxButton);
    // 上传入口：选择本地音视频文件，复用 StepFun 语音识别转文字。
    const uploadButton = document.createElement('button');
    uploadButton.id = UPLOAD_BUTTON_ID;
    uploadButton.type = 'button';
    uploadButton.textContent = '上传转文字';
    uploadButton.title = '选择本地视频/音频文件，经语音识别转成文字';
    uploadButton.dataset.hidden = String(isHidden());
    uploadButton.addEventListener('click', openUploadPanel);
    controls.appendChild(uploadButton);
    // 设置入口：刻意弱化的齿轮，鼠标悬停才清晰。
    const settingsButton = document.createElement('button');
    settingsButton.id = SETTINGS_BUTTON_ID;
    settingsButton.type = 'button';
    settingsButton.textContent = '⚙';
    settingsButton.title = '设置（Key / 端点 / 调试 / 元宝 Cookie / 缓存）';
    settingsButton.addEventListener('click', () => openSettingsPanel());
    // 清除缓存：直接可达，不用滚到设置面板底部
    const clearCacheButton = document.createElement('button');
    clearCacheButton.id = CLEAR_CACHE_BUTTON_ID;
    clearCacheButton.type = 'button';
    clearCacheButton.textContent = '🗑';
    clearCacheButton.title = '清除全部字幕/识别缓存';
    clearCacheButton.dataset.hidden = String(isHidden());
    clearCacheButton.addEventListener('click', () => {
      if (!window.confirm('确定清除全部字幕与识别结果缓存？\n（已复制/识别过的内容需要重新获取）')) return;
      clearAllCaches();
      showToast('已清除会话缓存，持久缓存后台清理中');
    });
    // 齿轮与清缓存并排一行（.tools-row），不再各占一整行。
    const toolsRow = document.createElement('div');
    toolsRow.className = 'tools-row';
    toolsRow.appendChild(settingsButton);
    toolsRow.appendChild(clearCacheButton);
    controls.appendChild(toolsRow);
    controls.dataset.hidden = String(isHidden());
    document.body.appendChild(controls);
  }

  // ===== Fork v2.3：跨集复制（按右侧“视频选集”跨分P复制字幕） =====
  // 适用按选集（多分P）分段而非按章节分段的视频：在选集面板头部加“跨集复制”入口，
  // 勾选集数后逐集获取字幕，按 【Pn】【标题】 分段拼接复制。字幕列表逐集走
  // WBI 签名的 player/wbi/v2 接口（见下）并复用统一缓存；无字幕的集数跳过并在
  // 结果里说明。
  // v2.8.0 起同样支持合集（ugc_season）：合集视频 pages 只有 1 项，但右侧面板
  // 与多分P同构（B 站同一套“视频选集”组件）；合集的每集是独立 BV，展开成带
  // 各自 bvid/aid 的“伪分P”后复用整套逐集管线（见 fetchVideoPages）。

  const EPISODE_BUTTON_ID = 'bili-copy-cross-episodes-button';
  const EPISODE_PANEL_HOST_ID = 'bili-sub-episode-host';
  // v2：旧 v1 缓存对合集视频只存了“1 个分P”（当时合集分支不存在），会永久挡住
  // 合集识别，必须换键作废。

  let episodeCopyCancelled = false;

  // 逐条/逐页请求的礼貌间隔：固定节拍（恒定 150ms）在风控侧像机器人流量，
  // 加随机抖动更接近人工翻页；base+spread 毫秒（如 250+250 → 250–500ms）。
  // 字幕跨集、评论主翻页、楼中楼翻页与线程间统一走这里（见各调用点）。
  const jitterDelay = (base, spread) => new Promise(resolve =>
    window.setTimeout(resolve, base + Math.floor(Math.random() * spread)));

  // ===== 跨集字幕列表必须走 WBI 签名的 /x/player/wbi/v2 =====
  // 实测（BV1ADpxz9E9V，登录态）：未签名 /x/player/v2 对多数分P返回的 AI 字幕
  // 是其他视频的错乱数据，而签名后的 wbi/v2 与播放器自身请求返回完全一致；
  // 签名按 bilibili-API-collect 公开算法：nav 取 img/sub key → mixin 表换位
  // → 参数排序拼串 → md5(query + key) 得 w_rid。
  const WBI_KEY_CACHE_PREFIX = 'video-wbi-key-v1:';
  const WBI_MIXIN_KEY_ENC_TABLE = [
    46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
    33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
    61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
    36, 20, 34, 44, 52,
  ];
  let wbiKeyMemory = null;

  // RFC 1321 MD5（WBI 签名专用，输入为 ASCII 安全的查询串）。
  function md5Hex(input) {
    function toUtf8Bytes(str) {
      const utf8 = [];
      for (let i = 0; i < str.length; i++) {
        let charCode = str.charCodeAt(i);
        if (charCode < 0x80) utf8.push(charCode);
        else if (charCode < 0x800) utf8.push(0xc0 | (charCode >> 6), 0x80 | (charCode & 0x3f));
        else if (charCode < 0xd800 || charCode >= 0xe000) {
          utf8.push(0xe0 | (charCode >> 12), 0x80 | ((charCode >> 6) & 0x3f), 0x80 | (charCode & 0x3f));
        } else {
          charCode = 0x10000 + (((charCode & 0x3ff) << 10) | (str.charCodeAt(++i) & 0x3ff));
          utf8.push(0xf0 | (charCode >> 18), 0x80 | ((charCode >> 12) & 0x3f), 0x80 | ((charCode >> 6) & 0x3f), 0x80 | (charCode & 0x3f));
        }
      }
      return new Uint8Array(utf8);
    }
    function rotl(n, b) { return (n << b) | (n >>> (32 - b)); }
    const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
      5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
      4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
      6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    const K = new Array(64);
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
    const bytes = toUtf8Bytes(input);
    const origLen = bytes.length;
    const padded = new Uint8Array((((origLen + 8) >> 6) + 1) * 64);
    padded.set(bytes);
    padded[origLen] = 0x80;
    const bitLen = origLen * 8;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 8, bitLen >>> 0, true);
    dv.setUint32(padded.length - 4, Math.floor(bitLen / 4294967296), true);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let chunk = 0; chunk < padded.length; chunk += 64) {
      const M = [];
      for (let i = 0; i < 16; i++) M.push(dv.getUint32(chunk + i * 4, true));
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + K[i] + M[g]) >>> 0;
        A = D; D = C; C = B;
        B = (B + rotl(F, S[i])) >>> 0;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    // RFC1321 §3.5：摘要按 a,b,c,d 各 32 位字的低字节在前（小端）输出。
    // 原实现按大端拼接，产出的是逐字字节交换的错误摘要（10 组测试向量全错）；
    // B 站服务端对 w_rid 校验宽容未暴露，但签名本就是无效的，修正之。
    return [a0, b0, c0, d0].map(x => {
      const h = (x >>> 0).toString(16).padStart(8, '0');
      return h.slice(6, 8) + h.slice(4, 6) + h.slice(2, 4) + h.slice(0, 2);
    }).join('');
  }

  // nav 接口换 wbi key（官方约定 key 每天轮换，这里内存/会话缓存 1 小时）。
  async function getWbiKey() {
    if (wbiKeyMemory && Date.now() - wbiKeyMemory.at < 3600 * 1000) return wbiKeyMemory.key;
    try {
      const cached = readCache(WBI_KEY_CACHE_PREFIX, 'key');
      if (cached && cached.key && Date.now() - Date.parse(cached.at) < 3600 * 1000) {
        wbiKeyMemory = cached;
        return cached.key;
      }
    } catch (_) { /* 缓存损坏按未命中处理 */ }
    const result = await requestJson('https://api.bilibili.com/x/web-interface/nav');
    if (result.code !== 0 && !result.data?.wbi_img) throw new Error(result.message || '无法获取 WBI 签名参数');
    const img = String(result.data?.wbi_img?.img_url || '').split('/').pop().split('.')[0];
    const sub = String(result.data?.wbi_img?.sub_url || '').split('/').pop().split('.')[0];
    const raw = img + sub;
    let key = '';
    for (const index of WBI_MIXIN_KEY_ENC_TABLE) {
      if (raw[index] !== undefined) key += raw[index];
    }
    key = key.slice(0, 32);
    if (!key) throw new Error('WBI 签名参数为空');
    wbiKeyMemory = { key, at: Date.now() }; // 数值：字符串会让上方 Date.now()-at 为 NaN、快路永不命中
    writeCache(WBI_KEY_CACHE_PREFIX, 'key', wbiKeyMemory);
    return key;
  }

  // 构造带 w_rid 签名的 playurl 请求地址（跨集 ASR 兜底取音轨用）。
  // 未签名 /x/player/playurl 在连续多集请求时易被风控（412/HTML，与评论接口同模式），
  // 批量复制"只识别第一集、其余全部失败"的主因。签名请求与官方前端行为一致。
  async function buildWbiPlayUrl(video) {
    const key = await getWbiKey();
    const params = {
      cid: String(video.cid), qn: '16', otype: 'json', fourk: '1', fnver: '0', fnval: '4048',
      wts: String(Math.floor(Date.now() / 1000)),
    };
    if (video.aid) params.avid = String(video.aid);
    if (video.bvid) params.bvid = video.bvid;
    const encoded = Object.keys(params).sort()
      .map(name => `${encodeURIComponent(name)}=${encodeURIComponent(params[name].replace(/[!'()*]/g, ''))}`)
      .join('&');
    return `https://api.bilibili.com/x/player/wbi/playurl?${encoded}&w_rid=${md5Hex(`${encoded}${key}`)}`;
  }

  // 构造带 w_rid 签名的 wbi/v2 请求地址。
  async function buildWbiPlayerUrl(video) {
    const key = await getWbiKey();
    const params = { cid: String(video.cid), wts: String(Math.floor(Date.now() / 1000)) };
    if (video.bvid) params.bvid = video.bvid;
    else if (video.aid) params.aid = String(video.aid);
    const encoded = Object.keys(params).sort()
      .map(name => `${encodeURIComponent(name)}=${encodeURIComponent(params[name].replace(/[!'()*]/g, ''))}`)
      .join('&');
    const wRid = md5Hex(`${encoded}${key}`);
    return `https://api.bilibili.com/x/player/wbi/v2?${encoded}&w_rid=${wRid}`;
  }

  // 选集列表：view 接口一次给出全部分P的 cid/标题/时长，登录态不影响该接口。
  // 单分P 且挂在合集（ugc_season）里时，把 sections[].episodes[] 展开成“伪分P”：
  // 每集带自己的 bvid/aid/cid/标题/时长/小节名，后续逐集管线（WBI 字幕请求、
  // 缓存键、ASR 兜底）按每集自己的 bvid+cid 独立工作。episode.page 是该集视频
  // 自己的分P描述对象（cid/duration 取自它），episode.title 是合集内短标题。
  // 多分P 与合集并存的视频（罕见）优先按分P 处理，维持 v2.3 行为。
  async function fetchVideoPages(bvid) {
    const cacheKey = `view:${bvid}`;
    const cached = readCache(PAGES_CACHE_PREFIX, cacheKey);
    if (cached) return cached;
    const result = await requestJson(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`);
    if (result.code !== 0) throw new Error(result.message || '无法读取选集信息');
    const pages = (Array.isArray(result.data?.pages) ? result.data.pages : [])
      .map(page => ({
        page: Number(page.page) || 0,
        cid: Number(page.cid) || 0,
        part: String(page.part || '').trim(),
        duration: Number(page.duration) || 0,
      }))
      .filter(page => page.cid)
      .sort((a, b) => a.page - b.page);
    const season = result.data?.ugc_season;
    const seasonPages = [];
    if (pages.length <= 1 && Array.isArray(season?.sections)) {
      for (const section of season.sections) {
        for (const episode of section.episodes || []) {
          const cid = Number(episode?.cid || episode?.page?.cid) || 0;
          if (!cid || !episode?.bvid) continue;
          seasonPages.push({
            page: seasonPages.length + 1,
            cid,
            part: String(episode.title || episode.page?.part || '').trim(),
            duration: Number(episode.page?.duration) || 0,
            bvid: String(episode.bvid),
            aid: Number(episode.aid) || 0,
            section: String(section.title || '').trim(),
          });
        }
      }
    }
    const isSeason = seasonPages.length > 1;
    const value = {
      aid: Number(result.data?.aid) || 0,
      title: String(result.data?.title || ''),
      isSeason,
      seasonTitle: isSeason ? String(season.title || '') : '',
      pages: isSeason ? seasonPages : pages,
    };
    writeCache(PAGES_CACHE_PREFIX, cacheKey, value);
    return value;
  }

  // 跨集字幕列表：走 WBI 签名请求（与播放器同源、数据一致），失败时退回
  // player/v2 兼容接口；不能走 waitForPlayerSubtitleApiUrl——播放器只为当前
  // 分P发签名请求，其他分P永远等不到。
  async function fetchEpisodeSubtitleMeta(video, options = {}) {
    const cacheKey = videoCacheKey(video);
    if (!options.force) {
      const cached = readCache(META_CACHE_PREFIX, cacheKey);
      if (cached) return cached;
    }
    let subtitles = [];
    try {
      const result = await requestJson(await buildWbiPlayerUrl(video));
      if (result.code !== 0) throw new Error(result.message || '无法读取字幕列表');
      subtitles = Array.isArray(result.data?.subtitle?.subtitles) ? result.data.subtitle.subtitles : [];
    } catch (error) {
      console.warn('[复制字幕] 跨集 WBI 请求失败，退回兼容接口', error);
      subtitles = await fetchLegacySubtitleMeta(video);
    }
    if (subtitles.length) writeCache(META_CACHE_PREFIX, cacheKey, subtitles);
    return subtitles;
  }

  // 跨集字幕 403 换链：与 fetchSubtitleBodyFresh 同思路，但刷新通道走
  // fetchEpisodeSubtitleMeta（WBI 优先），不依赖播放器捕获链接，避免跨集场景空等。
  // 选集选择面板：与章节面板同一套交互（全部选集 ⇄ 勾选集数），另加语言偏好下拉。
  // 语言选项来自首个分P的字幕列表；单集缺失所选语言时逐集自动回退（中文优先）。
  // 合集（isSeason）时列表按合集小节分组显示，当前集按 bvid 匹配（多分P按 p 序号）。
  function showEpisodePanel(options) {
    return new Promise(resolve => {
      const { pages, videoTitle, languageOptions, currentLanguage, currentPage, currentBvid, isSeason } = options;
      const host = document.createElement('div');
      host.id = EPISODE_PANEL_HOST_ID;
      host.style.cssText = 'position:fixed;inset:0;z-index:2147483646';
      const root = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = `
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:14px/1.5 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#222}
        .panel{background:#fff;color:#222;border-radius:10px;box-shadow:0 8px 40px rgba(0,0,0,.35);width:min(430px,92vw);max-height:80vh;display:flex;flex-direction:column}
        .title{font-size:16px;font-weight:600;padding:14px 16px 4px;color:#222}
        .subtitle{font-size:12px;color:#888;padding:0 16px 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .hint{font-size:12px;color:#888;padding:0 16px 8px;display:flex;justify-content:space-between;align-items:center;gap:8px}
        .hint button.link{border:none;background:none;color:#00aeec;cursor:pointer;font-size:12px;padding:0;flex:none}
        .lang{display:flex;align-items:center;gap:8px;padding:0 16px 8px;font-size:12px;color:#888}
        .lang select{border:1px solid #d9d9d9;border-radius:6px;padding:3px 8px;font-size:12px;color:#222;background:#fff}
        .list{overflow-y:auto;padding:4px 16px;flex:1}
        .row{display:flex;align-items:center;gap:8px;padding:7px 6px;border-radius:6px;cursor:pointer;color:#222;font-size:14px}
        .row:hover{background:#f2f3f5}
        .row input{width:15px;height:15px;cursor:pointer;flex:none;margin:0}
        .row.dim{opacity:.45}
        .row .current{color:#00aeec;font-size:12px;flex:none}
        .row .dur{color:#999;font-size:12px;flex:none}
        .group{font-size:12px;color:#999;font-weight:600;padding:8px 6px 2px;display:flex;justify-content:space-between;align-items:center;gap:8px}
        .group:first-child{padding-top:2px}
        .group button{border:none;background:none;color:#00aeec;cursor:pointer;font-size:12px;font-weight:400;padding:0;flex:none}
        .group button:hover{text-decoration:underline}
        .full{font-weight:600;border-bottom:1px solid #eee;margin-bottom:4px}
        .actions{display:flex;align-items:center;gap:8px;padding:12px 16px;border-top:1px solid #eee}
        .actions .status{flex:1;font-size:12px;color:#888;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .actions button{border:1px solid #d9d9d9;background:#fff;border-radius:6px;padding:6px 16px;cursor:pointer;font-size:13px;color:#222}
        .actions button.ok{background:#00aeec;border-color:#00aeec;color:#fff}
        .actions button:disabled{opacity:.6;cursor:default}
      `;
      root.appendChild(style);
      const overlay = document.createElement('div');
      overlay.className = 'overlay';
      const panel = document.createElement('div');
      panel.className = 'panel';
      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = '跨集复制字幕';
      const subtitleLine = document.createElement('div');
      subtitleLine.className = 'subtitle';
      subtitleLine.textContent = videoTitle || '';
      subtitleLine.title = videoTitle || '';
      const hint = document.createElement('div');
      hint.className = 'hint';
      const hintText = document.createElement('span');
      hintText.textContent = isSeason
        ? '默认复制全部集数；也可点小节右侧「全选本节」整节勾选，或单集勾选，输出按 【Pn】【标题】 分段（Pn 为合集内序号）。'
        : '默认复制全部选集；取消后可勾选需要的集数，输出按 【Pn】【标题】 分段。';
      hint.appendChild(hintText);
      const toggleAllBtn = document.createElement('button');
      toggleAllBtn.type = 'button';
      toggleAllBtn.className = 'link';
      toggleAllBtn.textContent = '全选/清空';
      hint.appendChild(toggleAllBtn);

      const langRow = document.createElement('div');
      langRow.className = 'lang';
      const langLabel = document.createElement('span');
      langLabel.textContent = '字幕语言：';
      const langSelect = document.createElement('select');
      const autoOption = document.createElement('option');
      autoOption.value = 'auto';
      autoOption.textContent = '自动（中文优先）';
      langSelect.appendChild(autoOption);
      (languageOptions || []).forEach(option => {
        const el = document.createElement('option');
        el.value = option.lan;
        el.textContent = option.label;
        langSelect.appendChild(el);
      });
      langSelect.value = languageOptions.some(option => option.lan === currentLanguage) ? currentLanguage : 'auto';
      langRow.appendChild(langLabel);
      langRow.appendChild(langSelect);
      langRow.title = '所选语言在某集缺失时，该集自动回退为中文优先';

      const list = document.createElement('div');
      list.className = 'list';
      const fullRow = document.createElement('label');
      fullRow.className = 'row full';
      const fullCb = document.createElement('input');
      fullCb.type = 'checkbox';
      fullCb.checked = true;
      const fullText = document.createElement('span');
      fullText.textContent = `全部选集（共 ${pages.length} 集）`;
      fullRow.appendChild(fullCb);
      fullRow.appendChild(fullText);
      list.appendChild(fullRow);

      const boxes = [];
      // 每个小节一个整节开关：点「全选本节」勾上该节全部集数（再点取消）。
      const groupToggles = new Map(); // section -> { btn, items: [checkbox] }
      let lastSection = null;
      pages.forEach((page, index) => {
        if (isSeason && page.section && page.section !== lastSection) {
          lastSection = page.section;
          const group = document.createElement('div');
          group.className = 'group';
          const name = document.createElement('span');
          name.textContent = page.section;
          const groupBtn = document.createElement('button');
          groupBtn.type = 'button';
          groupBtn.title = '勾选/取消本小节全部集数';
          group.appendChild(name);
          group.appendChild(groupBtn);
          list.appendChild(group);
          groupToggles.set(page.section, { btn: groupBtn, items: [] });
        }
        const row = document.createElement('label');
        row.className = 'row dim';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = false;
        const span = document.createElement('span');
        span.textContent = `P${page.page} ${page.part || `第${page.page}个分P`}`;
        const dur = document.createElement('span');
        dur.className = 'dur';
        dur.textContent = page.duration ? fmtClock(page.duration * 1000) : '';
        row.appendChild(cb);
        row.appendChild(span);
        row.appendChild(dur);
        // 合集每集是独立 BV，按 bvid 识别当前集；多分P仍按 p 序号。
        const isCurrent = page.bvid
          ? page.bvid === currentBvid
          : page.page === Number(currentPage);
        if (isCurrent) {
          const current = document.createElement('span');
          current.className = 'current';
          current.textContent = '当前';
          row.appendChild(current);
        }
        list.appendChild(row);
        boxes.push({ cb, row });
        const groupState = groupToggles.get(page.section || '');
        if (groupState) groupState.items.push(cb);
      });

      // 小节开关文案随勾选状态同步：全勾时显示「取消本节」，否则「全选本节」。
      const syncGroupLabels = () => {
        for (const { btn, items } of groupToggles.values()) {
          const all = items.length > 0 && items.every(cb => cb.checked);
          btn.textContent = all ? '取消本节' : '全选本节';
        }
      };
      syncGroupLabels();
      for (const { btn, items } of groupToggles.values()) {
        btn.addEventListener('click', () => {
          const target = !items.every(cb => cb.checked);
          for (const cb of items) cb.checked = target;
          if (target) fullCb.checked = false;
          syncGroupLabels();
          syncMode();
        });
      }

      const syncMode = () => {
        const full = fullCb.checked;
        for (const b of boxes) b.row.classList.toggle('dim', full);
      };
      fullCb.addEventListener('change', () => {
        if (fullCb.checked) for (const b of boxes) b.cb.checked = false;
        syncGroupLabels();
        syncMode();
      });
      for (const b of boxes) {
        b.cb.addEventListener('change', () => {
          if (b.cb.checked) fullCb.checked = false;
          syncGroupLabels();
          syncMode();
        });
      }
      toggleAllBtn.addEventListener('click', () => {
        const anyUnchecked = boxes.some(b => !b.cb.checked);
        for (const b of boxes) b.cb.checked = anyUnchecked;
        fullCb.checked = !anyUnchecked;
        syncGroupLabels();
        syncMode();
      });

      const actions = document.createElement('div');
      actions.className = 'actions';
      const status = document.createElement('span');
      status.className = 'status';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.textContent = '取消';
      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.textContent = '开始复制';
      okBtn.className = 'ok';
      actions.appendChild(status);
      actions.appendChild(cancelBtn);
      actions.appendChild(okBtn);

      let settled = false;
      // 关闭面板同时标记复制中止：运行中点取消/Esc/遮罩即停止后续集数；
      // 复制完成后的自动关闭也走这里（重复调用无副作用）。
      const close = result => {
        episodeCopyCancelled = true;
        window.removeEventListener('keydown', onKey);
        host.remove();
        if (!settled) {
          settled = true;
          resolve(result);
        }
      };
      const onKey = e => { if (e.key === 'Escape') close(null); };
      cancelBtn.addEventListener('click', () => close(null));
      okBtn.addEventListener('click', () => {
        let picked;
        if (fullCb.checked) {
          picked = pages.slice();
        } else {
          picked = pages.filter((_, i) => boxes[i].cb.checked);
        }
        if (!picked.length) { showToast('请至少勾选一集，或保持全部选集'); return; }
        okBtn.disabled = true;
        // 面板保持打开展示逐集进度，关闭交给复制执行器完成后调用 close()。
        settled = true;
        resolve({ pages: picked, language: langSelect.value || 'auto', status, okBtn, close: () => close(null) });
      });
      overlay.addEventListener('click', e => { if (e.target === overlay) close(null); });
      window.addEventListener('keydown', onKey);

      panel.appendChild(title);
      panel.appendChild(subtitleLine);
      panel.appendChild(hint);
      panel.appendChild(langRow);
      panel.appendChild(list);
      panel.appendChild(actions);
      overlay.appendChild(panel);
      root.appendChild(overlay);
      document.body.appendChild(host);
    });
  }

  // 跨集场景的单集语音识别兜底：与单视频链路共用 StepFun 管线与缓存键
  // （`视频:cid:asr-v3:full`），识别结果落在对应集名下——之后无论再点跨集复制
  // 还是在该集上用「复制全部字幕」，都命中同一缓存，不会重复识别计费。
  // 仅当该集在平台上没有任何字幕时才会走到这里；平台有字幕的集不做识别。
  async function transcribeEpisodeViaAsr(video, pageInfo, runState) {
    if (!getAsrApiKey()) {
      runState.keyMissing = true;
      return '';
    }
    const selHash = selectionHash({ mode: 'full' });
    const cacheKey = `${videoCacheKey(video)}:asr-v3:${selHash}`;
    const cached = readCache(BODY_CACHE_PREFIX, cacheKey);
    if (cached) {
      publishAiSubtitle(video, cached, 'asr');
      return cached;
    }
    if (runState.declined) return '';
    // 音轨获取失败重试一次：批量场景连续 playurl 请求可能被瞬时风控，
    // 1.2 秒后重试通常即可通过（比直接放弃该集好得多）。
    let track = null;
    let trackError = null;
    for (let attempt = 0; attempt < 2 && !track; attempt += 1) {
      try {
        track = await fetchAudioTrack(video);
      } catch (error) {
        trackError = error;
        if (attempt === 0) await new Promise(r => window.setTimeout(r, 1200));
      }
    }
    if (!track) throw trackError || new Error('未获取到音频流');
    const estimateSeconds = estimateAsrSeconds(track.duration);
    if (!asrConsentGiven && !window.confirm(
      `「P${pageInfo.page} ${pageInfo.part || `第${pageInfo.page}个分P`}」没有字幕，将下载音频（约 ${formatAudioDuration(track.duration)}）`
      + `并通过 StepFun 语音识别生成文字，会产生费用并上传音频。`
      + `${estimateSeconds > 0 ? `根据历史记录预计用时约 ${Math.round(estimateSeconds)} 秒。` : ''}是否继续？`
    )) {
      runState.declined = true;
      return '';
    }
    asrConsentGiven = true;
    const startedAt = Date.now();
    showProgressPanel();
    let text = '';
    let chunkCount = 1;
    let asrDegraded = false;
    try {
      const result = await transcribeVideoAudio(video, track, { mode: 'full' }, {
        onDownloadProgress: f => updateProgress('正在下载音频', f, ''),
        onChunkDelta: () => updateProgress('正在识别', null, ''),
        refreshTrack: () => fetchAudioTrack(video),
      });
      clearCheckpointsFor(videoCacheKey(video), selHash);
      text = result.text;
      chunkCount = result.chunkCount;
      asrDegraded = !!result.degraded;
    } finally {
      hideProgressPanel();
    }
    if (!text) throw new Error('语音识别结果为空');
    // 仅统计真实发生的识别；识别降级结果不写缓存（与单视频链路一致）。
    if (!asrDegraded) writeCache(BODY_CACHE_PREFIX, cacheKey, text);
    pushAsrHistory({
      audioSeconds: Math.round(track.duration || 0),
      elapsedMs: Date.now() - startedAt,
      chunkCount,
      at: Date.now(),
    });
    publishAiSubtitle(video, text, 'asr');
    return text;
  }

  // 跨集复制执行器：逐集取字幕列表→正文→归一化，按 【Pn】【标题】 分段拼接。
  // 复用全站统一缓存（BODY_CACHE_PREFIX/META_CACHE_PREFIX），与单视频复制互通；
  // 无字幕的集回退语音识别（见 transcribeEpisodeViaAsr）。平台有字幕的集一律
  // 原样使用平台数据，不做任何重新识别。
  async function runCrossEpisodeCopy(bvid, aid, pages, language, ui) {
    const sections = [];
    const skipped = [];
    const asrRunState = { declined: false, keyMissing: false };
    episodeCopyCancelled = false;
    let done = 0;
    // 跳过提示里带集标题（截断），合集场景光看 Pn 分不清是哪一集。
    const epLabel = pageInfo => {
      const part = pageInfo.part || '';
      return part ? `P${pageInfo.page} ${part.length > 10 ? `${part.slice(0, 10)}…` : part}` : `P${pageInfo.page}`;
    };
    for (const [pageIndex, pageInfo] of pages.entries()) {
      if (episodeCopyCancelled) return null;
      ui.progress(done, pages.length, pageInfo);
      // 合集的每集是独立 BV：bvid/aid 取该集自带的（伪分P），多分P沿用当前页的。
      // 后续所有缓存键（字幕/ASR）都是 bvid:cid，逐集天然隔离、与单视频链路互通。
      const video = {
        site: 'bilibili',
        bvid: pageInfo.bvid || bvid,
        aid: pageInfo.aid || aid,
        cid: pageInfo.cid,
      };
      let usedAsr = false;
      try {
        const subtitles = await fetchEpisodeSubtitleMeta(video);
        const subtitle = chooseSubtitle(subtitles, language);
        let text = '';
        if (subtitle?.subtitle_url) {
          // 与单视频同一条缓存源：跨集复制过某一集，该集在主按钮/检索里也直接可用。
          const loaded = await loadSubtitleLines(video, language);
          text = loaded ? normalizeSubtitle(loaded.lines) : '';
        } else {
          // 该集没有字幕：走单视频同款语音识别兜底，结果按集缓存。
          ui.note(`P${pageInfo.page} 无字幕，转语音识别`);
          usedAsr = true;
          text = await transcribeEpisodeViaAsr(video, pageInfo, asrRunState);
          usedAsr = !!text;
        }
        if (!text) {
          skipped.push(epLabel(pageInfo));
        } else {
          sections.push(`【P${pageInfo.page}】${pageInfo.part || `第${pageInfo.page}个分P`}\n${text}`);
        }
      } catch (error) {
        console.warn('[复制字幕] 跨集获取失败', `P${pageInfo.page}`, error);
        // 失败原因透传：光看"未获取到 P12"分不清是没字幕还是接口被风控。
        const reason = String(error?.message || error).replace(/\s+/g, ' ').slice(0, 30);
        skipped.push(`${epLabel(pageInfo)}（${reason}）`);
      }
      done += 1;
      ui.progress(done, pages.length, null);
      // 集与集之间稍作停顿（随机抖动，避免固定节拍的连发特征）。
      // 刚做完一集语音识别时额外冷却：识别期间向 B 站发起了几十个 CDN Range
      // 请求 + playurl，紧接着的下一集 playurl 容易触发瞬时风控（表现为
      // "只识别第一集、其余全部失败"）。2.5s 冷却让风控窗口滑过。
      if (pageIndex < pages.length - 1) {
        if (usedAsr) await jitterDelay(2500, 500);
        else await jitterDelay(200, 150);
      }
    }
    if (episodeCopyCancelled) return null;
    if (!sections.length) {
      const guest = !document.cookie.includes('DedeUserID');
      const asrHint = asrRunState.keyMissing
        ? '（配置 StepFun Key 后无字幕集可自动语音识别）'
        : (asrRunState.declined ? '（已按选择跳过语音识别）' : '');
      showToast(guest
        ? `所选集数均未获取到字幕：未登录 B 站时字幕不可见，请先登录${asrHint}`
        : `所选集数均未获取到字幕${asrHint}`);
      return null;
    }
    const asrHint = asrRunState.keyMissing
      ? '；配置 StepFun Key 后无字幕集可自动语音识别'
      : (asrRunState.declined ? '；已按选择跳过语音识别' : '');
    const combined = sections.join('\n\n');
    await writeClipboard(combined);
    showToast(skipped.length
      ? `已复制 ${sections.length} 集字幕（未获取到：${skipped.join('、')}${asrHint}），共 ${combined.length} 个字符`
      : `已复制 ${sections.length} 集字幕，共 ${combined.length} 个字符`);
    return combined;
  }

  // 跨集复制入口：读取选集 → 弹面板 → 执行复制。面板打开期间不重复进入。
  async function openCrossEpisodeCopy() {
    if (document.getElementById(EPISODE_PANEL_HOST_ID)) return;
    try {
      const bvid = getIdFromPage().bvid;
      if (!bvid) {
        showToast('没有识别到当前视频 BV 号，请刷新页面后重试');
        return;
      }
      const info = await fetchVideoPages(bvid);
      if (!info.pages.length) {
        showToast('当前视频没有可用的选集信息');
        return;
      }
      if (info.pages.length <= 1) {
        showToast('当前视频只有一个分P（或合集仅一集），无需跨集复制');
        return;
      }
      // 语言选项取首集的字幕列表（各集语言通常一致；缺失时逐集自动回退）。
      // 合集时首集是独立 BV，bvid/aid 用它自己的。
      let languageOptions = [];
      try {
        const firstPage = info.pages[0];
        const firstSubs = await fetchEpisodeSubtitleMeta({
          site: 'bilibili',
          bvid: firstPage.bvid || bvid,
          aid: firstPage.aid || info.aid,
          cid: firstPage.cid,
        });
        languageOptions = firstSubs
          .map(s => ({ lan: s.lan || '', label: subtitleLanguageLabel(s) }))
          .filter(option => option.lan);
      } catch (error) {
        console.warn('[复制字幕] 读取语言选项失败，仅保留自动', error);
      }
      const currentLanguage = document.getElementById(SELECT_ID)?.value || 'auto';
      const picked = await showEpisodePanel({
        pages: info.pages,
        videoTitle: info.seasonTitle || info.title,
        languageOptions,
        currentLanguage,
        currentPage: Number(new URL(location.href).searchParams.get('p')) || 1,
        currentBvid: bvid,
        isSeason: !!info.isSeason,
      });
      if (!picked) return;
      try {
        await runCrossEpisodeCopy(bvid, info.aid, picked.pages, picked.language, {
          progress: (done, total, current) => {
            picked.okBtn.textContent = `正在获取（${done}/${total}）`;
            picked.status.textContent = current
              ? `正在获取 P${current.page} ${current.part || ''}`
              : `已完成 ${done}/${total}`;
          },
          note: text => { picked.status.textContent = text; },
        });
      } finally {
        picked.close();
      }
    } catch (error) {
      console.error('[复制字幕]', error);
      showToast(`跨集复制失败：${error.message || error}`);
    }
  }

  // 选集面板头部的“跨集复制”入口：多分P 或挂合集（ugc_season）的 /video/ 页显示
  // （B 站两类“视频选集”用的是同一套 .video-pod 组件）；页面重渲染/切换视频后由
  // 轻量巡检重建或摘除，不影响选集面板自身的交互。
  let episodeEligibilityKey = '';
  let episodeEligibilityState = null;
  let episodeEligible = false;
  function mountEpisodeButton() {
    const existing = document.getElementById(EPISODE_BUTTON_ID);
    if (site !== 'bilibili' || !/\/video\//.test(location.pathname)) {
      episodeEligibilityKey = '';
      episodeEligibilityState = null;
      episodeEligible = false;
      if (existing) existing.remove();
      return;
    }
    const videoData = unsafeWindowOrWindow().__INITIAL_STATE__?.videoData || {};
    const routeKey = `${location.pathname}${location.search}`;
    // 合集/分P 列表只在视频状态对象或路由变化时计算一次，避免每轮巡检重新
    // reduce 整个 sections[].episodes[]（课程合集可能有上百集）。
    if (videoData !== episodeEligibilityState || routeKey !== episodeEligibilityKey) {
      if (!videoData.bvid && !videoData.aid) return; // __INITIAL_STATE__ 尚未就绪
      episodeEligibilityState = videoData;
      episodeEligibilityKey = routeKey;
      const pageCount = (videoData.pages || []).length;
      const seasonCount = Array.isArray(videoData.ugc_season?.sections)
        ? videoData.ugc_season.sections.reduce((sum, section) => sum + (section.episodes || []).length, 0)
        : 0;
      episodeEligible = pageCount > 1 || seasonCount > 1;
    }
    if (!episodeEligible) {
      if (existing) existing.remove();
      return;
    }
    if (existing && existing.isConnected) return;
    const headerTop = document.querySelector('.video-pod .header-top');
    if (!headerTop) return;
    if (existing) existing.remove();
    const button = document.createElement('button');
    button.id = EPISODE_BUTTON_ID;
    button.type = 'button';
    button.textContent = '跨集复制';
    button.title = '跨选集复制字幕（多分P或合集）：勾选集数，逐集获取后按 【Pn】【标题】 分段拼接';
    button.style.cssText = 'flex:none;border:none;background:none;padding:0;margin-left:8px;'
      + 'font-size:12px;line-height:18px;color:#9499A0;cursor:pointer;font-family:inherit;';
    button.addEventListener('mouseenter', () => { button.style.color = '#00aeec'; });
    button.addEventListener('mouseleave', () => { button.style.color = '#9499A0'; });
    button.addEventListener('click', openCrossEpisodeCopy);
    const slot = headerTop.querySelector('.right') || headerTop.querySelector('.left') || headerTop;
    slot.appendChild(button);
  }

  // ===== 评论复制（v2.9.0，设置里默认关闭）=====
  // 接口实测（2026-11，访客可用、无需 WBI 签名，api.bilibili.com 已在 @connect）：
  // - 一级评论 /x/v2/reply?pn&ps&type=1&oid={aid}&sort=2 —— sort=2 按热度（访客可用）；
  //   sort=0 按时间（访客返回空 replies，需登录）。置顶评论在 data.upper.top，
  //   不在 replies 列表里，单独输出在最前并标（置顶）。
  // - 楼中楼 /x/v2/reply/reply?type=1&oid&root={rpid}&pn&ps；一级评论自带前 3 条
  //   子回复（replies 字段），rcount 不超过内嵌数时直接用，超出才翻页补全。
  // - 评论内容可变、单击即可重取，与字幕行缓存拒绝持久化同理由，这里不做任何缓存。
  const COMMENT_PAGE_SIZE = 20;
  // 单条评论楼中楼的最大翻页数（防呆：实测有 rcount=5830 的深线程）
  const SUB_REPLY_MAX_PAGES = 50;
  let commentCopyCancelled = false;

  function commentRequestError(result) {
    if (result && result.code === -352) return new Error('评论接口触发风控，请登录 B 站后重试');
    return new Error((result && result.message) || '无法读取评论');
  }

  async function fetchCommentPage(aid, { sort, pn }) {
    const query = new URLSearchParams({
      type: '1', oid: String(aid), pn: String(pn), ps: String(COMMENT_PAGE_SIZE), sort: String(sort),
    });
    const result = await requestJson(`https://api.bilibili.com/x/v2/reply?${query}`);
    if (result.code !== 0) throw commentRequestError(result);
    const data = result.data || {};
    return {
      replies: Array.isArray(data.replies) ? data.replies : [],
      total: Number(data.page?.count) || 0,
      pinned: data.upper?.top || null,
    };
  }

  async function fetchSubReplies(aid, rootRpid) {
    const collected = [];
    let pn = 1;
    // 单线程深翻页防呆：实测存在 rcount=5830 的置顶楼中楼（约 292 页），
    // 逐线程翻到底在“全部+含楼中楼”下会把复制拖到几分钟。封顶 50 页
    // （1000 条），超出部分保留内嵌预览并在 toast 说明。
    for (;;) {
      if (commentCopyCancelled || pn > SUB_REPLY_MAX_PAGES) return collected;
      const query = new URLSearchParams({
        type: '1', oid: String(aid), root: String(rootRpid), pn: String(pn), ps: String(COMMENT_PAGE_SIZE),
      });
      const result = await requestJson(`https://api.bilibili.com/x/v2/reply/reply?${query}`);
      if (result.code !== 0) throw commentRequestError(result);
      const replies = Array.isArray(result.data?.replies) ? result.data.replies : [];
      collected.push(...replies);
      const count = Number(result.data?.page?.count) || collected.length;
      if (!replies.length || collected.length >= count) return collected;
      pn += 1;
      await jitterDelay(200, 200);
    }
  }

  // 楼中楼取全：内嵌的 3 条不够时才翻页；翻页失败退回内嵌（不阻塞整批复制）。
  async function collectSubReplies(aid, reply) {
    const inline = Array.isArray(reply.replies) ? reply.replies : [];
    const rcount = Number(reply.rcount) || 0;
    if (!rcount || rcount <= inline.length) return inline;
    try {
      const full = await fetchSubReplies(aid, reply.rpid);
      // 达到单线程页数封顶：只取到一部分，附注说明而非静默截断。
      if (full.length >= SUB_REPLY_MAX_PAGES * COMMENT_PAGE_SIZE) {
        return full.concat([{ note: true, content: '（楼中楼过多，仅显示前 1000 条）' }]);
      }
      return full;
    } catch (error) {
      console.warn('[复制字幕] 楼中楼获取失败，退回内嵌预览', error);
      return inline;
    }
  }

  // 单条评论 → 一行文本：昵称（标记）：正文；正文内换行压成空格保持一行（纯文本粘贴更稳）。
  function formatCommentLine(reply, ownerMid, extraBadge) {
    const badges = [];
    if (extraBadge) badges.push(extraBadge);
    if (ownerMid && String(reply?.member?.mid || '') === String(ownerMid)) badges.push('UP主');
    if (reply?.up_action?.like) badges.push('UP主赞过');
    const badgeText = badges.length ? `（${badges.join('，')}）` : '';
    const name = String(reply?.member?.uname || '匿名');
    const message = String(reply?.content?.message || '').replace(/\s*\n+\s*/g, ' ').trim();
    return `${name}${badgeText}：${message}`;
  }

  // 一级评论 + 楼中楼 → 一个文本块；楼中楼缩进两空格，块与块之间空行分隔。
  function formatCommentBlock(reply, subReplies, ownerMid, extraBadge) {
    const lines = [formatCommentLine(reply, ownerMid, extraBadge)];
    for (const sub of subReplies || []) {
      // note 行是截断说明之类的纯文本，不带昵称前缀
      lines.push(sub?.note ? `  ${sub.content}` : `  ${formatCommentLine(sub, ownerMid)}`);
    }
    return lines.join('\n');
  }

  // 复制入口（评论区按钮/菜单共用）：未开启时引导去设置；面板打开期间不重复进入。
  // withSubtitle：由「复制评论和字幕」按钮进入时默认勾上「同时复制字幕」。
  async function openCommentPanelOrGuide({ withSubtitle = false } = {}) {
    if (!getCommentCopyEnabled()) {
      showToast('评论复制未开启：请在设置里勾选后使用');
      openSettingsPanel(false);
      return;
    }
    if (site !== 'bilibili' || !/\/video\//.test(location.pathname)) {
      showToast('评论复制仅支持 B 站普通视频页');
      return;
    }
    if (document.getElementById(COMMENT_PANEL_HOST_ID)) return;
    try {
      const ids = getIdFromPage();
      if (!ids.aid) {
        showToast('没有识别到当前视频编号，请刷新页面后重试');
        return;
      }
      const ownerMid = unsafeWindowOrWindow().__INITIAL_STATE__?.videoData?.owner?.mid || 0;
      const videoTitle = String(unsafeWindowOrWindow().__INITIAL_STATE__?.videoData?.title || '');
      // 打开时先探一次总数（单请求），失败不阻塞——运行时会再取。
      let totalHint = '';
      try {
        const first = await fetchCommentPage(ids.aid, { sort: 2, pn: 1 });
        if (first.total) totalHint = `本视频共 ${first.total} 条评论`;
      } catch (_) { /* 总数仅用于提示，失败静默 */ }
      const picked = await showCommentPanel({
        aid: ids.aid, ownerMid, videoTitle, totalHint, withSubtitle,
      });
      if (!picked) return;
      picked.okBtn.disabled = true;
      picked.okBtn.textContent = '正在获取…';
      try {
        // 组合模式先取字幕（无字幕时先语音识别；失败/取消不阻塞评论部分，注明原因）。
        let subtitleText = '';
        let subtitleNote = '';
        if (picked.options.includeSubtitle) {
          picked.status.textContent = '正在获取字幕…';
          try {
            const video = resolveCurrentVideo();
            const loaded = await loadSubtitleLines(video);
            if (loaded && Array.isArray(loaded.lines) && loaded.lines.length) {
              subtitleText = normalizeSubtitle(loaded.lines);
            } else {
              // 无平台字幕：先语音识别再拼评论，而不是直接放弃字幕段。
              // 复用跨集的单集兜底（同缓存键 视频:cid:asr-v3:full，与单视频/
              // 跨集互通，识别过一次不重复计费）；无 Key/用户取消时降级仅评论并注明。
              const asrRunState = { declined: false, keyMissing: false };
              picked.status.textContent = '无字幕，转语音识别…';
              subtitleText = await transcribeEpisodeViaAsr(video, { page: 1, part: videoTitle }, asrRunState);
              if (!subtitleText) {
                if (asrRunState.keyMissing) subtitleNote = '当前视频无字幕，未配置 StepFun Key，未生成字幕段';
                else if (asrRunState.declined) subtitleNote = '已按选择跳过语音识别，未生成字幕段';
                else subtitleNote = '当前视频无字幕，语音识别未返回结果';
              }
            }
          } catch (error) {
            console.warn('[复制字幕] 组合模式取字幕失败，仅复制评论', error);
            subtitleNote = '字幕获取失败：' + (error.message || error);
          }
        }
        const commentsText = await runCommentCopy(picked.aid, picked.ownerMid,
          { ...picked.options, silent: picked.options.includeSubtitle }, {
            progress: text => { picked.status.textContent = text; },
            note: text => { picked.status.textContent = text; },
          });
        if (commentsText == null) return; // 已取消 / 无评论（提示已由执行器给出）
        if (picked.options.includeSubtitle) {
          const final = subtitleText
            ? `【字幕】${videoTitle}\n${subtitleText}\n\n【评论】\n${commentsText}`
            : `【评论】（${subtitleNote || '当前视频无可用字幕'}）\n${commentsText}`;
          await writeClipboard(final);
          showToast(`已复制评论${subtitleText ? '与字幕' : ''}，共 ${final.length} 个字符`);
        }
      } finally {
        picked.close();
      }
    } catch (error) {
      console.error('[复制字幕]', error);
      showToast(`复制评论失败：${error.message || error}`);
    }
  }

  // 评论区标题旁的入口：挂在 bili-comments → 头部渲染器 → #navbar 里（“评论 N” 标题
  // 与「最热/最新」同一行）。整条链路都在 B 站自己的 Shadow DOM 内，页面级 CSS 够不着，
  // 全部内联样式；头部组件重渲染/切排序会把按钮冲掉，由 3s 巡检重建（同跨集入口）。
  // 评论区入口单例：节点与监听器只创建一次，重渲染被 B 站冲掉后“重附同一节点”
  //（appendChild 已连接节点 = 移动，监听器全保留）。原先每次重建 4 元素 + 6 个
  // 监听器（最坏 0.67Hz），现在最坏只是零分配的一次 appendChild。
  let commentEntrySingleton = null;

  function buildCommentEntry() {
    const entry = document.createElement('div');
    entry.id = COMMENT_ENTRY_ID;
    entry.style.cssText = 'display:flex;align-items:center;gap:8px;margin-left:16px;flex:none;';
    const mkBtn = (text, title, act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = text;
      btn.title = title;
      btn.dataset.act = act;
      // 对齐 B 站评论区自己的 bili-text-button：无边框文字按钮，灰字悬停变主题色
      //（hover 由注入的 <style> 承担，不再绑 mouseenter/mouseleave 写 CSSOM）。
      btn.style.cssText = 'border:none;background:none;padding:0;cursor:pointer;'
        + 'font-size:13px;line-height:24px;color:#9499A0;font-family:inherit;flex:none;';
      return btn;
    };
    // 两按钮之间的竖线分隔，同 B 站「最热|最新」的 sort-div 观感（1px 线、不出头）。
    const divider = document.createElement('div');
    divider.style.cssText = 'width:0;border-left:1px solid #e3e5e7;height:12px;margin:0 4px;flex:none;';
    entry.appendChild(mkBtn('复制评论区',
      '抓取本视频评论（可含楼中楼）复制为纯文本；入口可在设置里关闭', 'comments'));
    entry.appendChild(divider);
    entry.appendChild(mkBtn('复制评论和字幕',
      '字幕与评论一起复制：输出为【字幕】…【评论】… 两段；无字幕时先语音识别',
      'withSubs'));
    // 单个委托 click：重建为零后监听器不再累积，行为也不随节点复用而丢失。
    entry.addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      openCommentPanelOrGuide({ withSubtitle: btn.dataset.act === 'withSubs' });
    });
    // hover 样式注入 B 站头部的 shadowRoot（一次），替代每按钮两个 mouse 监听。
    try {
      const headerShadow = document.querySelector('bili-comments')?.shadowRoot
        ?.querySelector('bili-comments-header-renderer')?.shadowRoot;
      if (headerShadow && !headerShadow.querySelector('style[data-bili-copy]')) {
        const style = document.createElement('style');
        style.setAttribute('data-bili-copy', '1');
        style.textContent = `#${COMMENT_ENTRY_ID} button:hover{color:#00aeec}`;
        headerShadow.appendChild(style);
      }
    } catch (_) { /* shadow 不可用时退化为无 hover 变色 */ }
    return entry;
  }

  function mountCommentButtons() {
    const allowed = site === 'bilibili' && /\/video\//.test(location.pathname) && getCommentCopyEnabled();
    if (!allowed) {
      commentEntrySingleton?.remove();
      return;
    }
    // 已挂载时不再每轮穿越两层 Shadow DOM；只有节点被 B 站重渲染摘掉才重新定位。
    const attached = commentEntrySingleton;
    if (attached && attached.isConnected && attached.parentElement?.id === 'navbar') {
      const want = isHidden() ? 'none' : 'flex';
      if (attached.style.display !== want) attached.style.display = want;
      return;
    }
    const navbar = document.querySelector('bili-comments')?.shadowRoot
      ?.querySelector('bili-comments-header-renderer')?.shadowRoot?.querySelector('#navbar');
    if (!navbar) return;
    const entry = navbar.querySelector(`#${COMMENT_ENTRY_ID}`) || null;
    if (entry && entry.isConnected && entry.parentElement === navbar) {
      const want = isHidden() ? 'none' : 'flex';
      if (entry.style.display !== want) entry.style.display = want;
      return;
    }
    // 首建或被 B 站重渲染冲掉后重附（同节点移动，监听器保留）。
    if (!commentEntrySingleton) commentEntrySingleton = buildCommentEntry();
    const want = isHidden() ? 'none' : 'flex';
    commentEntrySingleton.style.display = want;
    navbar.appendChild(commentEntrySingleton);
  }

  // 评论选项面板：Shadow DOM 骨架沿用跨集面板（Esc/遮罩关闭即中止，运行中保持打开）。
  // withSubtitle：由「复制评论和字幕」按钮进入时，「同时复制字幕」默认勾上。
  function showCommentPanel(options) {
    return new Promise(resolve => {
      const { aid, ownerMid, videoTitle, totalHint, withSubtitle } = options;
      const host = document.createElement('div');
      host.id = COMMENT_PANEL_HOST_ID;
      host.style.cssText = 'position:fixed;inset:0;z-index:2147483646';
      const root = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = `
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:14px/1.5 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#222}
        .panel{background:#fff;border-radius:10px;box-shadow:0 8px 40px rgba(0,0,0,.35);width:min(430px,92vw);max-height:80vh;display:flex;flex-direction:column}
        .title{font-size:16px;font-weight:600;padding:14px 16px 4px}
        .subtitle{font-size:12px;color:#888;padding:0 16px 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .hint{font-size:12px;color:#888;padding:0 16px 8px}
        .row{display:flex;align-items:center;gap:8px;padding:6px 16px;font-size:13px}
        .row label{display:flex;align-items:center;gap:6px;cursor:pointer}
        .row select{border:1px solid #d9d9d9;border-radius:6px;padding:3px 8px;font-size:12px;color:#222;background:#fff}
        .note{font-size:12px;color:#999;padding:2px 16px 10px}
        .actions{display:flex;align-items:center;gap:8px;padding:12px 16px;border-top:1px solid #eee}
        .actions .status{flex:1;font-size:12px;color:#888;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .actions button{border:1px solid #d9d9d9;background:#fff;border-radius:6px;padding:6px 16px;cursor:pointer;font-size:13px;color:#222}
        .actions button.ok{background:#00aeec;border-color:#00aeec;color:#fff}
        .actions button:disabled{opacity:.6;cursor:default}
      `;
      root.appendChild(style);
      const overlay = document.createElement('div');
      overlay.className = 'overlay';
      const panel = document.createElement('div');
      panel.className = 'panel';
      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = '复制视频评论';
      const subtitleLine = document.createElement('div');
      subtitleLine.className = 'subtitle';
      subtitleLine.textContent = videoTitle || '';
      subtitleLine.title = videoTitle || '';
      const hint = document.createElement('div');
      hint.className = 'hint';
      hint.textContent = totalHint || '按热度或时间抓取评论，可含楼中楼，输出为纯文本（昵称：内容）。';

      const sortRow = document.createElement('div');
      sortRow.className = 'row';
      const sortLabel = document.createElement('label');
      const sortSelect = document.createElement('select');
      [['2', '按热度'], ['0', '按时间（需登录）']].forEach(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        sortSelect.appendChild(option);
      });
      sortSelect.value = '2';
      const sortText = document.createElement('span');
      sortText.textContent = '排序：';
      sortLabel.appendChild(sortText);
      sortLabel.appendChild(sortSelect);
      const limitLabel = document.createElement('label');
      const limitSelect = document.createElement('select');
      [['100', '前 100 条'], ['300', '前 300 条'], ['1000', '前 1000 条'], ['0', '全部']].forEach(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        limitSelect.appendChild(option);
      });
      limitSelect.value = '100';
      const limitText = document.createElement('span');
      limitText.textContent = '上限：';
      limitLabel.appendChild(limitText);
      limitLabel.appendChild(limitSelect);
      sortRow.appendChild(sortLabel);
      sortRow.appendChild(limitLabel);

      const subRow = document.createElement('div');
      subRow.className = 'row';
      const subLabel = document.createElement('label');
      const subBox = document.createElement('input');
      subBox.type = 'checkbox';
      subBox.checked = true;
      const subText = document.createElement('span');
      subText.textContent = '包含楼中楼（子回复，缩进显示）';
      subLabel.appendChild(subBox);
      subLabel.appendChild(subText);
      const subtitleLabel = document.createElement('label');
      const subtitleBox = document.createElement('input');
      subtitleBox.type = 'checkbox';
      subtitleBox.checked = !!withSubtitle;
      subtitleBox.title = '无字幕时仅复制评论并在结果中说明；不走语音识别';
      const subtitleTextEl = document.createElement('span');
      subtitleTextEl.textContent = '同时复制字幕';
      subtitleLabel.appendChild(subtitleBox);
      subtitleLabel.appendChild(subtitleTextEl);
      subRow.appendChild(subLabel);
      subRow.appendChild(subtitleLabel);

      const note = document.createElement('div');
      note.className = 'note';
      note.textContent = '评论实时抓取不做缓存；页与页之间稍作停顿，量大时请耐心等待。';

      const actions = document.createElement('div');
      actions.className = 'actions';
      const status = document.createElement('span');
      status.className = 'status';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.textContent = '取消';
      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.textContent = '开始复制';
      okBtn.className = 'ok';
      actions.appendChild(status);
      actions.appendChild(cancelBtn);
      actions.appendChild(okBtn);

      let settled = false;
      const close = () => {
        commentCopyCancelled = true;
        window.removeEventListener('keydown', onKey);
        host.remove();
        if (!settled) {
          settled = true;
          resolve(null);
        }
      };
      const onKey = e => { if (e.key === 'Escape') close(); };
      cancelBtn.addEventListener('click', close);
      overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
      window.addEventListener('keydown', onKey);
      okBtn.addEventListener('click', () => {
        settled = true;
        // 不摘 keydown：运行中 Esc 走 close() 即中止（与跨集面板一致）；
        // settled 已置位，close 的 resolve(null) 无效、只置取消标志。
        resolve({
          aid, ownerMid,
          options: {
            sort: sortSelect.value,
            limit: Number(limitSelect.value) || 0,
            includeSubs: subBox.checked,
            includeSubtitle: subtitleBox.checked,
          },
          status, okBtn, close,
        });
      });

      panel.appendChild(title);
      panel.appendChild(subtitleLine);
      panel.appendChild(hint);
      panel.appendChild(sortRow);
      panel.appendChild(subRow);
      panel.appendChild(note);
      panel.appendChild(actions);
      overlay.appendChild(panel);
      root.appendChild(overlay);
      document.body.appendChild(host);
    });
  }

  // 评论复制执行器：翻页抓取一级评论（+置顶在最前/+楼中楼），拼纯文本写剪贴板。
  // options.silent：组合模式（同时复制字幕）下由调用方拼最终文本并写剪贴板，
  // 执行器只返回评论文本、不写剪贴板、不发成功 toast（取消无提示，空结果的提示仍会发）。
  // 口径：置顶评论独立计数，不占“前 N 条”的额度；总报数 = 普通 + 置顶。
  async function runCommentCopy(aid, ownerMid, options, ui) {
    commentCopyCancelled = false;
    const blocks = [];
    let copiedReplies = 0;   // 普通一级评论数（占上限额度）
    let copiedPinned = 0;    // 置顶数（不占额度）
    let copiedSubs = 0;
    let total = 0;
    const failedPages = [];  // 按页容错：记录失败的页码，保留已抓结果
    let consecutiveFailures = 0; // 连续失败页计数：达上限判定翻页被墙，防无限重试
    const limit = options.limit > 0 ? options.limit : Infinity;
    const emitBlock = async (reply, badge) => {
      const subs = options.includeSubs ? await collectSubReplies(aid, reply) : [];
      blocks.push(formatCommentBlock(reply, subs, ownerMid, badge));
      copiedSubs += subs.length;
    };
    let pn = 1;
    for (;;) {
      if (commentCopyCancelled) return null;
      let page;
      try {
        page = await fetchCommentPage(aid, { sort: options.sort, pn });
      } catch (error) {
        // 单页失败（风控/网络断）不丢弃已抓结果：记页码继续尝试后续页，
        // 连续失败的极端情况由最终 toast 说明（与跨集复制的逐集容错同模式）。
        console.warn('[复制字幕] 评论页获取失败', `第 ${pn} 页`, error);
        failedPages.push(pn);
        consecutiveFailures += 1;
        if (pn === 1) {
          showToast(`复制评论失败：${error.message || error}`);
          return null;
        }
        // 连续 3 页失败（如访客翻页被 412 风控墙住）：判定翻页不可用，
        // 停止重试保留已抓结果——否则 pn 无限自增形成请求死循环。
        if (consecutiveFailures >= 3) break;
        pn += 1;
        await jitterDelay(250, 250);
        continue;
      }
      consecutiveFailures = 0;
      if (pn === 1) {
        total = page.total;
        if (!total && !page.replies.length && !page.pinned) {
          showToast(options.sort === '0'
            ? '按时间排序在未登录时拿不到评论：请登录 B 站或改用按热度'
            : '当前视频没有可复制的评论（评论区可能已关闭）');
          return null;
        }
        // 置顶评论单独输出在最前、不占上限额度；热度排名落在可见窗口内时
        // 它同时出现在 replies 里，用 pinnedRpid 去重，避免输出两遍。
        if (page.pinned) {
          const pinnedRpid = String(page.pinned.rpid || '');
          ui.note('正在获取置顶评论…');
          await emitBlock(page.pinned, '置顶');
          copiedPinned += 1;
          page = { ...page, replies: (page.replies || []).filter(r => !pinnedRpid || String(r.rpid) !== pinnedRpid) };
        }
      }
      if (!page.replies.length) break;
      for (const reply of page.replies) {
        if (commentCopyCancelled) return null;
        if (copiedReplies >= limit) break;
        ui.progress(`已获取 ${copiedReplies + copiedPinned}${limit === Infinity && total ? `/${total}` : ''} 条评论`);
        // 该评论的楼中楼超出内嵌预览时才会真正发请求；两条评论的楼中楼
        // 线程之间也要停一拍，否则热门页会形成 20+ 连发（原先这里是 0 间隔）。
        const subFetchNeeded = options.includeSubs
          && (Number(reply.rcount) || 0) > (Array.isArray(reply.replies) ? reply.replies.length : 0);
        await emitBlock(reply);
        copiedReplies += 1;
        if (subFetchNeeded) await jitterDelay(150, 150);
      }
      if (copiedReplies >= limit) break;
      // total 兜底：普通评论数达到 page.count 必退（count 含不含置顶都不影响
      // 正确性——含置顶时 copiedReplies 最多到 total-1，不含时恰好等于 total）。
      // 防止服务端持续返满页（或 count 失准）时无限翻页。
      if (total && copiedReplies >= total) break;
      // 短页且总数明显大于单页容量（total > ps）说明被服务端截断（实测访客态
      // 每页只放行前 3 条），明示出来，避免"已复制 3 条"被误以为复制了全部。
      if (page.replies.length < COMMENT_PAGE_SIZE) {
        if (pn === 1 && total > COMMENT_PAGE_SIZE && copiedReplies + copiedPinned < total) {
          showToast(`服务端只返回了 ${copiedReplies + copiedPinned} 条评论（共 ${total} 条）：未登录时评论翻页受限，登录 B 站后可获取更多`);
        }
        break;
      }
      pn += 1;
      await jitterDelay(250, 250);
    }
    if (commentCopyCancelled) return null;
    if (!blocks.length) {
      showToast('没有获取到评论');
      return null;
    }
    const combined = blocks.join('\n\n');
    if (options.silent) return combined;
    await writeClipboard(combined);
    const copied = copiedReplies + copiedPinned;
    const truncated = limit !== Infinity && copied < total && (copiedReplies >= limit || total > COMMENT_PAGE_SIZE);
    const countText = copiedPinned
      ? `${copiedReplies} 条评论 + ${copiedPinned} 条置顶`
      : `${copied} 条评论`;
    showToast(`已复制 ${countText}${options.includeSubs ? `（含 ${copiedSubs} 条楼中楼）` : ''}`
      + `${truncated ? `，共 ${total} 条未全部获取（未登录时翻页受限）` : ''}`
      + `${failedPages.length ? `，失败页：${failedPages.join('、')}` : ''}，共 ${combined.length} 个字符`);
    return combined;
  }

  // 必须在 B 站活动页脚本创建 nano 播放器前装好守卫。
  installFestivalPlayerGuards();

  // 时间戳定位必须抢在 B 站播放器之前：document-idle 时播放器可能已把越界
  // t= 夹到 exact duration 并触发 ended/自动连播，随后 URL 被改成下一集。
  if (site === 'bilibili' && BILIBILI_VIDEO_PATH_RE.test(location.pathname)) {
    installUrlTimestampSeek();
  }

  function initUi() {
    {
      GM_registerMenuCommand('跨集复制字幕（选集）', openCrossEpisodeCopy);
      // 两个入口只在 B 站有意义：site gate 挡掉 YouTube/视频号/元宝页每 3s 的
      // 空转（守卫虽快，但评论开关的 GM 读在 site 短路后才被跳过）。
      if (site === 'bilibili') {
        mountEpisodeButton();
        // 评论复制入口在 B 站评论区组件的 Shadow DOM 里，组件重渲染会把按钮冲掉，
        // 且 lazy-load 导致头部晚出现——与跨集入口共用一套 3s 巡检重建。
        mountCommentButtons();
        const runMountChecks = () => {
          if (document.hidden) return;
          // B 站 festival/SPA 页面会在加载完成后替换主容器，原控件会被摘掉；
          // 复用现有 3 秒巡检补挂，避免“加载完成后顶栏/控件消失”。
          try { mountButton(); } catch (_) { /* 巡检失败不影响其他功能 */ }
          try { mountEpisodeButton(); } catch (_) { /* 巡检失败不影响其他功能 */ }
          try { mountCommentButtons(); } catch (_) { /* 同上 */ }
          // 复用已有巡检：只做一次缓存回填，不新增定时器、Observer 或网络请求。
          hydrateAiSubtitleFromCache();
        };
        window.setInterval(runMountChecks, 3000);
        window.addEventListener('visibilitychange', () => {
          if (!document.hidden) runMountChecks();
        });
      }
    }

    {
      GM_registerMenuCommand('复制当前视频全部字幕', copyAllSubtitles);
      GM_registerMenuCommand('复制评论区（需在设置开启）', openCommentPanelOrGuide);
      GM_registerMenuCommand('视频号转文字', openWxchannelsPanel);
      GM_registerMenuCommand('上传音视频转文字', openUploadPanel);
      GM_registerMenuCommand('设置（Key / 端点 / 调试 / 缓存）', () => openSettingsPanel());
      GM_registerMenuCommand('显示/隐藏页面按钮', () => {
        const hidden = !isHidden();
        setHidden(hidden);
        const button = document.getElementById(BUTTON_ID);
        if (button) button.dataset.hidden = String(hidden);
        const controls = document.getElementById(CONTROLS_ID);
        if (controls) controls.dataset.hidden = String(hidden);
        const findListBtn = document.getElementById(FIND_LIST_BUTTON_ID);
        if (findListBtn) findListBtn.dataset.hidden = String(hidden);
        const clearBtn = document.getElementById(CLEAR_CACHE_BUTTON_ID);
        if (clearBtn) clearBtn.dataset.hidden = String(hidden);
      });
      GM_registerMenuCommand('清除识别断点', () => {
        const count = clearAllCheckpoints();
        showToast(`已清除 ${count} 条识别断点`);
      });

      mountButton();
      // 控件挂上后断开：documentElement+subtree 的常驻观察在高 churn 页面（元宝
      // 对话流式渲染、YouTube）是纯录制税；挂载成功后再无摘除路径（隐藏走
      // dataset），不需要继续观察。
      const mountObserver = new MutationObserver(() => {
        mountButton();
        if (document.getElementById(CONTROLS_ID)) mountObserver.disconnect();
      });
      mountObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
    }

    // 通义听悟是单页应用：URL 变化不重跑脚本，用巡检 + MutationObserver 挂按钮。
    if (site === 'tingwu') {
      GM_registerMenuCommand('复制通义听悟转写', copyTingwuTranscript);
      mountTingwuButton();
      new MutationObserver(mountTingwuButton).observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
      window.setInterval(() => {
        try { mountTingwuButton(); } catch (_) { /* 巡检失败不影响其他功能 */ }
      }, 1500);
    }

    // 清理旧版写入的 GM 字幕行缓存（v2.7.4 起不再写 GM，旧条目留着只会拖慢读取）
    migrateStaleGmLinesCache();
    // 清扫过期 ASR 断点（弃跑的断点原先躺满 7 天并持续撑大 GM 键空间）
    sweepExpiredCheckpoints();

    // ===== 字幕检索（Ctrl/Cmd+F）=====
    // 只在视频类页面接管，避免劫持 B 站首页/空间页等处的原生查找。
    // capture 阶段注册，抢在 B 站播放器自己的快捷键之前。
    if (site === 'bilibili' && BILIBILI_VIDEO_PATH_RE.test(location.pathname)) {
      GM_registerMenuCommand('字幕检索（Ctrl+F）', openSubtitleFind);
      GM_registerMenuCommand('字幕列表（全部字幕）', () => openSubtitleFind());

      const onSubtitleFindHotkey = e => {
        if (!(e.ctrlKey || e.metaKey)) return;
        if (String(e.key || '').toLowerCase() !== 'f') return;
        // SPA 离开视频页后放行原生查找：注册条件只在加载时求值一次，
        // 不复核会把首页/空间页的 Ctrl+F 也吞掉（打开面板后报“读取失败”）。
        if (!BILIBILI_VIDEO_PATH_RE.test(location.pathname)) return;
        // 面板已打开时，让输入框内部自行处理（全选等），不重复 preventDefault。
        const inOurInput = e.target instanceof Element
          && e.target.closest?.('#' + FIND_PANEL_HOST_ID) !== null;
        if (inOurInput) return;
        e.preventDefault();
        e.stopPropagation();
        openSubtitleFind();
      };
      window.addEventListener('keydown', onSubtitleFindHotkey, true);
    }

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUi, { once: true });
  } else {
    initUi();
  }
})();
