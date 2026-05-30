# 好友破冰 Agent

久未联系、闹掰后重修——帮你生成**可直接复制**的微信/短信话术。

## 手机体验（发给朋友）

**链接（GitHub Pages）：**  
https://2997887006wm-lgtm.github.io/friend-icebreaker-agent/

- 微信里直接点开链接即可使用  
- iPhone：Safari 打开 → **分享 → 添加到主屏幕**，像 App 一样使用  
- 无需安装、无需登录，话术可一键复制  

---

| 方式 | 适合 | 操作 |
|------|------|------|
| **手机网页** | 发给朋友体验 | 打开上方链接 |
| **本地 Web** | 自己电脑调试 | 运行 `./start.sh` |
| **Cursor AI Agent** | 复杂情况改稿 | Cursor 打开本项目 → 新对话 |

---

## 一、本地 Web（电脑）

```bash
cd ~/friend-icebreaker-agent
./start.sh
```

浏览器会打开 `http://localhost:8765`：

- **表单模式**：填关系、断联时长、是否闹矛盾等 → 生成主选/备选/跟进话术  
- **对话模式**：按数字回答问题 → 自动生成  

无需 API Key，数据只在本地浏览器处理。

---

## 二、Cursor AI Agent

1. Cursor → **File → Open Folder** → 选择 `~/friend-icebreaker-agent`  
2. 打开 **Agent** 面板，新建对话  
3. 直接说场景，例如：

   > 我和闹掰半年的最好的朋友刚恢复聊天，帮我写下一句和下一句  

项目内 `AGENTS.md` + `.cursor/rules/` 会自动让 Agent 进入破冰顾问角色。

---

## 目录结构

```
friend-icebreaker-agent/
├── AGENTS.md              # Cursor / 多工具 Agent 说明
├── .cursor/rules/         # Cursor 自动启用规则
├── app/                   # 本地 Web 应用
│   ├── index.html
│   ├── main.js
│   ├── agent.js           # 话术生成引擎
│   └── styles.css
├── start.sh               # 启动本地服务
└── README.md
```

---

## 说明

- 本地 Web 使用规则模板，适合常见场景；复杂矛盾细节建议用 **Cursor 对话**。  
- 个人技能（跨项目 @ 引用）仍位于：`~/.cursor/skills/friend-reconnect-icebreaker/`（可选，非必须）。
