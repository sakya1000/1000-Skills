# 千技能 · 網站使用說明

簡潔高級感的個人技能展示與預約網站。

## 檔案結構

```
thousand-skills/
├── index.html          ← 首頁（技能網格）
├── css/style.css       ← 全站樣式
├── js/
│   ├── skills-data.js  ← 技能資料（在這裡新增技能）
│   └── main.js         ← 搜尋、計數器、詳情頁邏輯
├── pages/
│   ├── about.html      ← 簡介頁
│   ├── contact.html    ← 聯絡頁
│   └── skill.html      ← 單一技能詳情（動態載入）
├── assets/             ← 請把照片/影片放這裡
├── 技能清單建議.md     ← 一千種技能方向建議
└── README.md
```

## 主要功能對應需求

| 需求 | 實作方式 |
|------|----------|
| 簡潔高級感 | 深色極簡、襯線標題、金色點綴、大留白 |
| 圖片預設模糊/黑色剪影 | CSS `filter: brightness(0) blur(2px)` |
| 滑鼠移上 / 觸控輕按變清晰 | `:hover` + 觸控裝置 `revealed` class |
| 每個技能獨立頁 | `pages/skill.html?id=xxx`，含照片與影片位置 |
| 簡介頁 | `pages/about.html` |
| 聯絡頁 | `pages/contact.html` |
| 每頁頂部搜尋 | 固定 header 搜尋框（首頁即時過濾） |
| 每頁底部瀏覽人數 | localStorage 模擬計數器 |

## 如何加入真實照片

1. 把照片命名為與技能 `id` 相同，例如 `lang-cantonese.jpg`
2. 放到 `assets/` 資料夾
3. 在 `js/main.js` 的 `renderSkillsGrid` 中，把 placeholder 改成：

```html
<img src="assets/${skill.id}.jpg" alt="${skill.name}" loading="lazy">
```

（詳情頁同理，把 photo-slot / video-slot 的內容換成真正的 `<img>` 或 `<video>`）

## 如何擴充到更多技能

直接編輯 `js/skills-data.js`，照現有格式新增物件即可。  
完整方向建議請見 `技能清單建議.md`。

## 本地預覽

用任何靜態伺服器開啟即可，例如：

```bash
npx serve .
# 或
python3 -m http.server 8080
```

然後瀏覽器打開 `http://localhost:8080`（或對應 port）。

## 注意

- 瀏覽人次目前用瀏覽器 localStorage 模擬，每個裝置獨立計算。正式上線可改接後端或第三方分析。
- 聯絡資料請自行改成真實電郵、WhatsApp、IG。
- 本站為純前端，可直接部署至任何靜態空間（GitHub Pages、Netlify、Vercel、Cloudflare Pages 等）。
---

## 預約系統說明

### 使用者流程
1. 在技能詳情頁點「預約此技能」，或在聯絡頁點「直接預約 / 查詢」
2. 填寫稱呼、聯絡方式、希望日期與時段、線上/線下
3. 送出後顯示成功畫面，並可選擇用電郵再傳一次（mailto 預填內容）

### 技術實作
- 純前端 Modal + 表單驗證
- 預約資料暫存於瀏覽器 `localStorage`（key: `thousand_skills_bookings`），方便本機測試
- 同時產生 mailto 連結，方便真正收到通知

### 正式上線建議
- 把 mailto 的 `hello@example.com` 改成真實信箱
- 或接入 Formspree / Getform / Basin 等免費表單服務，把 `handleBookingSubmit` 改成 `fetch` 送出
- 若需要後台查看預約，可之後加簡單 admin 頁讀取 localStorage，或改接真正後端

