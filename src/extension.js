// StarPal - 星星人桌宠 VS Code 扩展
const vscode = require('vscode');

let panel = null;

function activate(context) {
  // 启动时自动召唤
  showStarPal(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('starpal.show', () => showStarPal(context)),
    vscode.commands.registerCommand('starpal.hide', () => {
      if (panel) { panel.dispose(); panel = null; }
    })
  );
}

function showStarPal(context) {
  if (panel) {
    panel.reveal();
    return;
  }

  panel = vscode.window.createWebviewPanel(
    'starpal',
    '⭐ 星星人',
    { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
    {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: []
    }
  );

  panel.webview.html = getWebviewContent();

  panel.onDidDispose(() => { panel = null; }, null, context.subscriptions);

  // 接收来自 webview 的消息
  panel.webview.onDidReceiveMessage(msg => {
    if (msg.type === 'cheer') {
      vscode.window.setStatusBarMessage(`⭐ ${msg.text}`, 4000);
    }
  }, null, context.subscriptions);
}

function getWebviewContent() {
  return `<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>星星人</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    background: #0d1117;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    font-family: sans-serif;
    user-select: none;
  }

  #scene {
    position: relative;
    width: 100%;
    height: 100%;
  }

  /* 星星背景 */
  .star-bg {
    position: absolute;
    border-radius: 50%;
    background: white;
    animation: twinkle var(--d, 2s) ease-in-out infinite alternate;
    opacity: var(--o, 0.6);
  }
  @keyframes twinkle {
    from { opacity: var(--o, 0.6); transform: scale(1); }
    to   { opacity: 0.1; transform: scale(0.5); }
  }

  /* 星星人主体 */
  #starpal {
    position: absolute;
    width: 80px;
    height: 80px;
    cursor: grab;
    transition: transform 0.1s;
    filter: drop-shadow(0 0 12px rgba(255, 220, 50, 0.8));
  }
  #starpal:active { cursor: grabbing; transform: scale(1.15); }
  #starpal.bounce { animation: bounce 0.4s ease; }
  #starpal.spin   { animation: spin 0.5s ease; }
  #starpal.wave   { animation: wave 0.6s ease; }

  @keyframes bounce {
    0%,100% { transform: translateY(0) scale(1); }
    40%      { transform: translateY(-20px) scale(1.1); }
    70%      { transform: translateY(-8px) scale(1.05); }
  }
  @keyframes spin {
    0%   { transform: rotate(0deg) scale(1); }
    50%  { transform: rotate(180deg) scale(1.2); }
    100% { transform: rotate(360deg) scale(1); }
  }
  @keyframes wave {
    0%,100% { transform: rotate(0deg); }
    25%      { transform: rotate(-15deg); }
    75%      { transform: rotate(15deg); }
  }

  /* 气泡 */
  #bubble {
    position: absolute;
    background: rgba(255,255,255,0.92);
    color: #1a1a2e;
    border-radius: 16px;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 500;
    max-width: 200px;
    white-space: normal;
    line-height: 1.4;
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s;
    z-index: 10;
  }
  #bubble.show { opacity: 1; }
  #bubble::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 20px;
    border: 8px solid transparent;
    border-top-color: rgba(255,255,255,0.92);
    border-bottom: 0;
  }
</style>
</head>
<body>
<div id="scene">
  <div id="bubble"></div>

  <!-- 星星人 SVG -->
  <svg id="starpal" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <!-- 身体：五角星 -->
    <polygon id="body"
      points="40,6 49,30 75,30 54,46 62,70 40,55 18,70 26,46 5,30 31,30"
      fill="#FFD700" stroke="#FFA500" stroke-width="2"/>
    <!-- 腮红 -->
    <ellipse cx="27" cy="42" rx="5" ry="3" fill="#FF9999" opacity="0.6"/>
    <ellipse cx="53" cy="42" rx="5" ry="3" fill="#FF9999" opacity="0.6"/>
    <!-- 眼睛（默认：开心） -->
    <g id="eyes-happy">
      <ellipse cx="33" cy="36" rx="3.5" ry="4" fill="#1a1a2e"/>
      <ellipse cx="47" cy="36" rx="3.5" ry="4" fill="#1a1a2e"/>
      <ellipse cx="34" cy="35" rx="1" ry="1.5" fill="white"/>
      <ellipse cx="48" cy="35" rx="1" ry="1.5" fill="white"/>
    </g>
    <!-- 眼睛（眯眼：惊喜/被点击） -->
    <g id="eyes-star" display="none">
      <!-- 左眼：星星 -->
      <polygon points="33,32 34.5,35.5 38,35.5 35.5,37.5 36.5,41 33,39 29.5,41 30.5,37.5 28,35.5 31.5,35.5"
        fill="#FFD700" stroke="#FFA500" stroke-width="0.5"/>
      <!-- 右眼：星星 -->
      <polygon points="47,32 48.5,35.5 52,35.5 49.5,37.5 50.5,41 47,39 43.5,41 44.5,37.5 42,35.5 45.5,35.5"
        fill="#FFD700" stroke="#FFA500" stroke-width="0.5"/>
    </g>
    <!-- 嘴巴 -->
    <path id="mouth" d="M35,44 Q40,49 45,44" stroke="#1a1a2e" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- 闪光装饰 -->
    <g id="sparkles" opacity="0">
      <text x="8"  y="20" font-size="10" fill="#FFE066">✦</text>
      <text x="62" y="18" font-size="8"  fill="#FFE066">✦</text>
      <text x="15" y="65" font-size="7"  fill="#FFE066">✦</text>
      <text x="60" y="68" font-size="9"  fill="#FFE066">✦</text>
    </g>
  </svg>
</div>

<script>
  const vscode = acquireVsCodeApi();

  const starpal = document.getElementById('starpal');
  const bubble  = document.getElementById('bubble');
  const sparkles = document.getElementById('sparkles');
  const eyesHappy = document.getElementById('eyes-happy');
  const eyesStar  = document.getElementById('eyes-star');
  const scene   = document.getElementById('scene');

  // ── 背景星星 ──────────────────────────────────────────────
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'star-bg';
    const size = Math.random() * 2.5 + 1;
    s.style.cssText = [
      'width:'  + size + 'px',
      'height:' + size + 'px',
      'left:'   + (Math.random() * 100) + '%',
      'top:'    + (Math.random() * 100) + '%',
      '--d:'    + (Math.random() * 3 + 1) + 's',
      '--o:'    + (Math.random() * 0.5 + 0.3),
    ].join(';');
    s.style.animationDelay = (Math.random() * 3) + 's';
    scene.appendChild(s);
  }

  // ── 位置状态 ─────────────────────────────────────────────
  let posX = 120, posY = 200;
  starpal.style.left = posX + 'px';
  starpal.style.top  = posY + 'px';

  // ── 鼓励语 ───────────────────────────────────────────────
  const cheers = [
    '代码写得很棒！✨', '你是最厉害的！⭐', '继续加油哦～',
    '休息一下眼睛吧 👀', '这个 bug 一定能解！', '今天也很努力呢 🌟',
    '喝杯水再战！💧', 'Claude Code 永远支持你 🤖', '你比昨天更强了！',
    '写完这段去伸个懒腰～', '星星人为你打 call！📣', '不会的查文档，会的多思考 💡',
    '慢慢来，比较快 🐌✨', '你的代码很有灵魂！', 'commit 了吗？记得 commit！',
  ];

  function showBubble(text, duration = 3000) {
    bubble.textContent = text;
    // 气泡跟着星星人位置
    bubble.style.left = (posX - 10) + 'px';
    bubble.style.top  = (posY - 55) + 'px';
    bubble.classList.add('show');
    setTimeout(() => bubble.classList.remove('show'), duration);
    vscode.postMessage({ type: 'cheer', text });
  }

  function showSparkles() {
    sparkles.style.transition = 'opacity 0.2s';
    sparkles.style.opacity = '1';
    setTimeout(() => { sparkles.style.opacity = '0'; }, 600);
  }

  function setEyes(type) {
    if (type === 'star') {
      eyesHappy.setAttribute('display', 'none');
      eyesStar.setAttribute('display', '');
    } else {
      eyesHappy.setAttribute('display', '');
      eyesStar.setAttribute('display', 'none');
    }
  }

  function triggerAnim(name, duration = 600) {
    starpal.classList.remove('bounce','spin','wave');
    void starpal.offsetWidth; // reflow
    starpal.classList.add(name);
    setTimeout(() => starpal.classList.remove(name), duration);
  }

  // ── 点击反应 ─────────────────────────────────────────────
  const clickAnims = ['bounce','spin','wave'];
  starpal.addEventListener('click', () => {
    const anim = clickAnims[Math.floor(Math.random() * clickAnims.length)];
    triggerAnim(anim);
    setEyes('star');
    showSparkles();
    showBubble(cheers[Math.floor(Math.random() * cheers.length)], 2500);
    setTimeout(() => setEyes('happy'), 1200);
  });

  // ── 拖拽 ─────────────────────────────────────────────────
  let dragging = false, dragOffX = 0, dragOffY = 0;

  starpal.addEventListener('mousedown', e => {
    dragging = true;
    dragOffX = e.clientX - posX;
    dragOffY = e.clientY - posY;
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    posX = e.clientX - dragOffX;
    posY = e.clientY - dragOffY;
    starpal.style.left = posX + 'px';
    starpal.style.top  = posY + 'px';
    bubble.style.left  = (posX - 10) + 'px';
    bubble.style.top   = (posY - 55) + 'px';
  });
  document.addEventListener('mouseup', () => { dragging = false; });

  // ── 自动漂浮动画 ─────────────────────────────────────────
  let floatAngle = 0;
  const baseX = posX, baseY = posY;
  let centerX = baseX, centerY = baseY;

  function floatTick() {
    if (dragging) { centerX = posX; centerY = posY; }
    floatAngle += 0.015;
    const dx = Math.sin(floatAngle) * 8;
    const dy = Math.cos(floatAngle * 0.7) * 5;
    posX = centerX + dx;
    posY = centerY + dy;
    starpal.style.left = posX + 'px';
    starpal.style.top  = posY + 'px';
    requestAnimationFrame(floatTick);
  }
  requestAnimationFrame(floatTick);

  // ── 定时鼓励（60~120s 随机） ─────────────────────────────
  function scheduleCheer() {
    const delay = (60 + Math.random() * 60) * 1000;
    setTimeout(() => {
      triggerAnim('bounce');
      showSparkles();
      showBubble(cheers[Math.floor(Math.random() * cheers.length)], 3500);
      scheduleCheer();
    }, delay);
  }
  // 首次延迟 5s 打招呼
  setTimeout(() => {
    triggerAnim('bounce');
    setEyes('star');
    showSparkles();
    showBubble('嗨！我是星星人，陪你一起写代码！⭐', 4000);
    setTimeout(() => setEyes('happy'), 1500);
    scheduleCheer();
  }, 5000);
</script>
</body>
</html>`;
}

function deactivate() {
  if (panel) { panel.dispose(); }
}

module.exports = { activate, deactivate };
