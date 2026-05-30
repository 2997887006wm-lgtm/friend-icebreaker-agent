import { generate } from './agent.js';

const form = document.getElementById('wizard-form');
const resultEl = document.getElementById('result');
const chatLog = document.getElementById('chat-log');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');

// Tabs
document.querySelectorAll('.tabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.panel).classList.add('active');
  });
});

function renderResult(data) {
  resultEl.classList.add('visible');
  resultEl.innerHTML = `
    <div class="card">
      <h3>情境</h3>
      <p class="msg" style="font-size:0.9rem;color:var(--muted)">
        ${data.relation} · 断联约 ${data.gap} · ${data.motive} · ${data.channel}
      </p>
    </div>
    <div class="card">
      <h3>推荐首条（主选）</h3>
      <p class="msg" data-copy="main">${escapeHtml(data.main)}</p>
      ${copyBtn('main')}
    </div>
    ${data.alt
      .slice(0, 2)
      .map(
        (a, i) => `
    <div class="card">
      <h3>备选 ${i + 1}</h3>
      <p class="msg" data-copy="alt${i}">${escapeHtml(a)}</p>
      ${copyBtn(`alt${i}`)}
    </div>`
      )
      .join('')}
    <div class="card">
      <h3>跟进话术</h3>
      <p class="msg" style="font-size:0.9rem"><strong>对方热情：</strong>${escapeHtml(data.follow.warm)}</p>
      <p class="msg" style="font-size:0.9rem;margin-top:0.5rem"><strong>对方冷淡：</strong>${escapeHtml(data.follow.cold)}</p>
      <p class="msg" style="font-size:0.9rem;margin-top:0.5rem"><strong>未回/已读不回：</strong>${escapeHtml(data.follow.silent)}</p>
    </div>
    <div class="card tips">
      <h3>节奏与注意</h3>
      <ul>${data.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
    </div>
  `;

  resultEl.querySelectorAll('[data-copy]').forEach((el) => {
    const key = el.dataset.copy;
    const btn = el.parentElement.querySelector(`[data-copy-btn="${key}"]`);
    if (btn) {
      btn.addEventListener('click', () => copyText(el.textContent, btn));
    }
  });
}

function copyBtn(key) {
  return `<div class="copy-row"><button type="button" data-copy-btn="${key}">复制</button></div>`;
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = '已复制';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = '复制';
      btn.classList.remove('copied');
    }, 2000);
  } catch {
    btn.textContent = '请手动复制';
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const data = generate(Object.fromEntries(fd.entries()));
  renderResult(data);
  resultEl.scrollIntoView({ behavior: 'smooth' });
});

// —— 对话模式（逐步提问）——
const CHAT_STEPS = [
  {
    key: 'relation',
    ask: '你们是什么关系？回复数字：1 最好的朋友  2 比较熟  3 普通朋友  4 前同事',
    map: { '1': 'best', '2': 'close', '3': 'normal', '4': 'colleague' },
  },
  {
    key: 'gap',
    ask: '大概多久没联系了？1 几个月  2 半年  3 一年以上  4 三年以上',
    map: { '1': 'months3', '2': 'months6', '3': 'year1', '4': 'years3' },
  },
  {
    key: 'hadConflict',
    ask: '中间有没有闹掰、吵架、冷战？1 有  2 没有',
    map: { '1': 'yes', '2': 'no' },
  },
  {
    key: 'motive',
    ask: '这次你想？1 想念叙旧  2 看到动态  3 约见面  4 有事请教  5 节日问候  6 修复关系',
    map: { '1': 'miss', '2': 'saw', '3': 'meet', '4': 'ask', '5': 'holiday', '6': 'repair' },
  },
  { key: 'name', ask: '对方怎么称呼？（可跳过，直接回「跳过」）', optional: true },
  { key: 'memory', ask: '有没有可提的共同回忆？（如「高中后排」「一起做项目」，可跳过）', optional: true },
];

let chatState = { step: 0, answers: {} };
let chatStarted = false;

function addBubble(text, who) {
  const div = document.createElement('div');
  div.className = `bubble ${who}`;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function startChat() {
  if (chatStarted) return;
  chatStarted = true;
  addBubble(
    '你好，我是好友破冰助手。我会问你几个简短问题，然后给你可直接发的消息。现在开始吧～',
    'agent'
  );
  addBubble(CHAT_STEPS[0].ask, 'agent');
}

document.getElementById('tab-chat').addEventListener('click', () => {
  setTimeout(startChat, 100);
});

function finishChat() {
  const a = chatState.answers;
  if (a.hadConflict === 'yes' && a.motive !== 'repair') {
    a.motive = 'repair';
  }
  a.channel = 'wechat';
  const data = generate(a);
  addBubble('话术已生成 👇 往下滑可看完整版，点「复制」就能发到微信。', 'agent');
  addBubble(`【主选】\n${data.main}`, 'agent');
  addBubble(`【若对方冷淡】${data.follow.cold}`, 'agent');
  renderResult(data);
  setTimeout(() => resultEl.scrollIntoView({ behavior: 'smooth' }), 200);
}

// 分享给朋友（手机 Web Share API）
const btnShare = document.getElementById('btn-share');
const sharePayload = {
  title: '好友破冰 Agent',
  text: '久未联系不知道怎么开口？这个网页帮你生成破冰话术，点开就能用',
  url: typeof location !== 'undefined' ? location.href.split('#')[0] : '',
};

if (navigator.share) {
  btnShare.hidden = false;
  btnShare.addEventListener('click', async () => {
    try {
      await navigator.share(sharePayload);
    } catch (e) {
      if (e.name !== 'AbortError') copyText(sharePayload.url, btnShare);
    }
  });
} else if (sharePayload.url.startsWith('http')) {
  btnShare.hidden = false;
  btnShare.textContent = '复制链接发给朋友';
  btnShare.addEventListener('click', () => copyText(sharePayload.url, btnShare));
}

function handleChatReply(text) {
  const step = CHAT_STEPS[chatState.step];
  if (!step) return;

  if (step.map) {
    const val = step.map[text.trim()];
    if (!val) {
      addBubble('请输入提示里的数字选项～', 'agent');
      addBubble(step.ask, 'agent');
      return;
    }
    chatState.answers[step.key] = val;
  } else {
    if (text.trim() !== '跳过' && text.trim()) {
      chatState.answers[step.key] = text.trim();
    }
  }

  chatState.step += 1;
  if (chatState.step >= CHAT_STEPS.length) {
    finishChat();
    return;
  }
  addBubble(CHAT_STEPS[chatState.step].ask, 'agent');
}

chatSend.addEventListener('click', () => {
  const text = chatInput.value.trim();
  if (!text) return;
  if (!chatStarted) startChat();
  addBubble(text, 'user');
  chatInput.value = '';
  handleChatReply(text);
});

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') chatSend.click();
});
