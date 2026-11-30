// ==========================================================================
// 🎧🖤 【Sumoul App 独立高定模块：真人好友联机一起听歌 v7.0 (韩国 29CM/KREAM 纯黑白灰性冷淡极简风)】
// 视觉规范：100% Monochrome 纯黑白灰无彩度体系 (#FFFFFF / #F4F4F5 / #E4E4E7 / #111111)，零emoji、零彩色污染！
// 核心功能：1.刷新/更新网页 0.1秒后台自动静默重连房间 + 聊天记录本地持久化
//           2.顶部 TOGETHER TIME 实时共同听歌秒级计时器
//           3.韩国 Kakao 极简黑白灰聊天气泡舱 + v4.0原版网易云导入 + 6路VIP完整音源解锁
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const CHAT_CACHE_KEY = "st_sumoul_listen_chat_history_v7";
    const TOPIC_PREFIX = "sumoul_lt48_room_";
    const MY_CLIENT_ID = "u_" + Math.random().toString(36).slice(2, 9);

    // 清理旧节点与定时器
    if (win.__smtListenAudio) {
        try { win.__smtListenAudio.pause(); win.__smtListenAudio.remove(); } catch (e) {}
    }
    if (win.__smtMqttClient) {
        try { win.__smtMqttClient.end(true); } catch (e) {}
    }
    if (win.__smtListenMountTimer) clearInterval(win.__smtListenMountTimer);
    if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
    if (win.__smtDurationTimer) clearInterval(win.__smtDurationTimer);
    ["st-lt-css", "st-lt-overlay", "st-lt-mini-island", "st-lt-real-audio", "ab-app-listen"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // 韩国极简 1.5px 纯粹几何线性图标库（零表情符号）
    const ICO = {
        down: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
        disc: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        arrowUp: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    function ensureMqttLoaded() {
        if (win.mqtt) return Promise.resolve(win.mqtt);
        const cdns = [
            "https://lf9-cdn-tos.bytecdntp.com/cdn/expire-1-M/mqtt/4.3.7/mqtt.min.js",
            "https://cdn.jsdelivr.net/npm/mqtt@4.3.7/dist/mqtt.min.js",
            "https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"
        ];
        return new Promise((resolve, reject) => {
            let idx = 0;
            function tryNext() {
                if (win.mqtt) return resolve(win.mqtt);
                if (idx >= cdns.length) return reject(new Error("連線組件載入超時"));
                const sc = doc.createElement("script");
                sc.src = cdns[idx++];
                sc.onload = () => win.mqtt ? resolve(win.mqtt) : tryNext();
                sc.onerror = tryNext;
                doc.head.appendChild(sc);
            }
            tryNext();
        });
    }

    const DEFAULT_TRACKS = [
        {
            id: "186016",
            title: "晴天",
            artist: "Jay Chou",
            cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
            url: "https://music.163.com/song/media/outer/url?id=186016.mp3"
        },
        {
            id: "lofi_1",
            title: "Seoul Monochrome Tape",
            artist: " Hannam Studio",
            cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3"
        },
        {
            id: "lofi_2",
            title: "02:00 AM Seongsu",
            artist: "Archive 04",
            cover: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946b0939c8.mp3"
        }
    ];

    function loadCfg() {
        const def = {
            neteaseUid: "",
            vipCookie: "",
            neteaseUser: null,
            roomCode: "0520",
            autoReconnect: true,
            savedFriendProfile: null,
            curIdx: 0,
            totalListenSeconds: 1320,
            activeTab: "chat",
            playlist: DEFAULT_TRACKS
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (!Array.isArray(s.playlist) || !s.playlist.length) s.playlist = DEFAULT_TRACKS;
            if (!Number.isFinite(s.totalListenSeconds)) s.totalListenSeconds = 1320;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    function loadChatHistory() {
        try {
            const arr = JSON.parse(localStorage.getItem(CHAT_CACHE_KEY) || "[]");
            if (Array.isArray(arr) && arr.length) return arr.slice(-50);
        } catch (e) {}
        return [
            { role: "sys", text: "SESSION CONNECTED · AUTO SYNC ENABLED" }
        ];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-50))); } catch (e) {}
    }

    function getMyProfile() {
        const cfg = loadCfg();
        if (cfg.neteaseUser?.nickname) {
            return { name: cfg.neteaseUser.nickname, ava: cfg.neteaseUser.avatarUrl };
        }
        let name = "ME", ava = "https://i.postimg.cc/rydS6NvG/IMG-3866.jpg";
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (ctx?.name1) name = ctx.name1;
            const uImg = doc.querySelector("#user_avatar_block .avatar.selected img, #your_avatar_button img");
            if (uImg?.src && uImg.src.startsWith("http")) ava = uImg.src;
        } catch (e) {}
        return { name, ava };
    }

    // 格式化为韩国极简电子表式时长 00:22:05
    function formatListenDuration(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤 韩国 29CM / KREAM / Kakao 纯黑白灰性冷淡高定 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt7Bar { 0%, 100% { height: 3px; } 50% { height: 11px; } }
        @keyframes lt7FadeUp {
            0%   { opacity: 0; transform: translateY(4px); }
            100% { opacity: 1; transform: translateY(0); }
        }

        /* 左上角极简黑白灰迷你胶囊 */
        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid #E4E4E7 !important; border-radius: 999px !important;
            padding: 5px 13px 5px 6px !important;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06) !important;
            display: inline-flex !important; align-items: center !important; gap: 9px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
        }
        #st-lt-mini-island .lt7-mini-cov {
            width: 24px !important; height: 24px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #111111 !important; filter: grayscale(15%) !important;
        }

        /* 全屏雾面黑白灰遮罩 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(0, 0, 0, 0.45) !important;
            backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 14px !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        /* 主面板：韩国杂志级纯白底 + 1px 冷灰细线描边 */
        #st-lt-overlay .lt7-shell {
            width: 100% !important; max-width: 390px !important; max-height: 92vh !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            background: #FFFFFF !important; border: 1px solid #E4E4E7 !important;
            border-radius: 28px !important; padding: 18px 20px 20px 20px !important;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18) !important;
            color: #111111 !important; box-sizing: border-box !important;
            display: flex !important; flex-direction: column !important; gap: 14px !important;
        }
        #st-lt-overlay .lt7-shell::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* 1. 顶栏：极简圆钮 + TOGETHER TIME 单色计时器 */
        #st-lt-overlay .lt7-header {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt7-icon-btn {
            width: 32px !important; height: 32px !important; border-radius: 50% !important;
            background: #F4F4F5 !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; transition: background 0.15s ease !important;
        }
        #st-lt-overlay .lt7-icon-btn:active { background: #E4E4E7 !important; }

        #st-lt-overlay .lt7-timer-box {
            display: inline-flex !important; align-items: center !important; gap: 7px !important;
            background: #F4F4F5 !important; border-radius: 999px !important;
            padding: 5px 13px !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt7-status-dot {
            width: 5.5px !important; height: 5.5px !important; border-radius: 50% !important;
            background: #A1A1AA !important;
        }
        #st-lt-overlay .lt7-status-dot.on {
            background: #111111 !important;
        }
        #st-lt-overlay .lt7-timer-text {
            font-size: 10.5px !important; font-weight: 700 !important; color: #111111 !important;
            letter-spacing: 0.6px !important; font-variant-numeric: tabular-nums !important;
        }

        /* 2. 韩国极简黑白灰播放器主卡 */
        #st-lt-overlay .lt7-player-box {
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important;
            border-radius: 20px !important; padding: 14px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }
        #st-lt-overlay .lt7-track-row {
            display: flex !important; align-items: center !important; gap: 13px !important;
        }
        #st-lt-overlay .lt7-cover {
            width: 64px !important; height: 64px !important; border-radius: 12px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; flex-shrink: 0 !important;
            border: 1px solid rgba(0, 0, 0, 0.06) !important;
        }
        #st-lt-overlay .lt7-track-meta {
            flex: 1 !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 4px !important;
        }

        /* 双人微距黑白连接条 */
        #st-lt-overlay .lt7-duo-bar {
            display: inline-flex !important; align-items: center !important; gap: 6px !important;
            cursor: pointer !important; width: fit-content !important;
        }
        #st-lt-overlay .lt7-duo-ava {
            width: 18px !important; height: 18px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 1.5px solid #FFFFFF !important; background-color: #D4D4D8 !important;
        }
        #st-lt-overlay .lt7-eq-mini {
            display: inline-flex !important; align-items: center !important; gap: 2px !important; height: 11px !important;
        }
        #st-lt-overlay .lt7-eq-mini i {
            width: 1.5px !important; height: 3px !important; background: #111111 !important; display: inline-block !important;
        }
        #st-lt-overlay.is-playing .lt7-eq-mini i { animation: lt7Bar 0.7s ease-in-out infinite !important; }
        #st-lt-overlay.is-playing .lt7-eq-mini i:nth-child(2) { animation-delay: 0.2s !important; }
        #st-lt-overlay.is-playing .lt7-eq-mini i:nth-child(3) { animation-delay: 0.4s !important; }

        /* 极细黑白进度条与控制行 */
        #st-lt-overlay .lt7-prog-row {
            display: flex !important; align-items: center !important; gap: 9px !important;
        }
        #st-lt-overlay .lt7-range {
            -webkit-appearance: none !important; appearance: none !important;
            flex: 1 !important; height: 2.5px !important; border-radius: 99px !important;
            background: #E4E4E7 !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt7-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 9px !important; height: 9px !important;
            border-radius: 50% !important; background: #111111 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt7-ctrl-group {
            display: flex !important; align-items: center !important; gap: 4px !important;
        }
        #st-lt-overlay .lt7-ctrl-btn {
            width: 30px !important; height: 30px !important; border-radius: 50% !important;
            background: transparent !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt7-ctrl-btn.play {
            width: 34px !important; height: 34px !important;
            background: #111111 !important; color: #FFFFFF !important;
        }

        /* 3. 韩国 29CM 极简底线分栏导航 (無多余背景框，纯文字+黑底线) */
        #st-lt-overlay .lt7-nav {
            display: flex !important; align-items: center !important; gap: 22px !important;
            border-bottom: 1px solid #ECECEE !important; padding: 0 4px !important;
        }
        #st-lt-overlay .lt7-nav-item {
            padding: 6px 0 9px 0 !important; font-size: 12px !important; font-weight: 600 !important;
            color: #A1A1AA !important; position: relative !important; cursor: pointer !important;
            letter-spacing: 0.2px !important; user-select: none !important;
        }
        #st-lt-overlay .lt7-nav-item.on {
            color: #111111 !important; font-weight: 800 !important;
        }
        #st-lt-overlay .lt7-nav-item.on::after {
            content: "" !important; position: absolute !important; left: 0 !important; right: 0 !important; bottom: -1px !important;
            height: 2px !important; background: #111111 !important;
        }

        /* ═══ 4. 韩国极简黑白灰聊天气泡区 (Monochrome Chat) ═══ */
        #st-lt-overlay .lt7-chat-wrap {
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt7-chat-list {
            height: 210px !important; min-height: 210px !important; max-height: 210px !important;
            overflow-y: auto !important; padding: 4px 2px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }
        #st-lt-overlay .lt7-chat-list::-webkit-scrollbar { width: 2px !important; }
        #st-lt-overlay .lt7-chat-list::-webkit-scrollbar-thumb { background: #E4E4E7 !important; }

        /* 系统状态分割字 */
        #st-lt-overlay .lt7-sys-msg {
            align-self: center !important;
            font-size: 9.5px !important; font-weight: 600 !important; color: #A1A1AA !important;
            letter-spacing: 0.5px !important; padding: 2px 8px !important;
            text-align: center !important;
        }

        /* 消息行 */
        #st-lt-overlay .lt7-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 9px !important;
            animation: lt7FadeUp 0.18s ease forwards !important;
        }
        #st-lt-overlay .lt7-msg-row.me {
            flex-direction: row-reverse !important;
        }
        #st-lt-overlay .lt7-msg-ava {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; flex-shrink: 0 !important; margin-top: 2px !important;
        }
        #st-lt-overlay .lt7-msg-col {
            display: flex !important; flex-direction: column !important; max-width: 75% !important;
        }
        #st-lt-overlay .lt7-msg-row.me .lt7-msg-col { align-items: flex-end !important; }
        #st-lt-overlay .lt7-msg-row.friend .lt7-msg-col { align-items: flex-start !important; }

        #st-lt-overlay .lt7-msg-sender {
            font-size: 10px !important; font-weight: 600 !important; color: #71717A !important;
            margin: 0 2px 3px 2px !important;
        }
        #st-lt-overlay .lt7-msg-line {
            display: flex !important; align-items: flex-end !important; gap: 5px !important;
        }
        #st-lt-overlay .lt7-msg-row.me .lt7-msg-line {
            flex-direction: row-reverse !important;
        }

        /* 左侧对方气泡：韩国 #F4F4F5 雾面冷灰胶囊 */
        #st-lt-overlay .lt7-bubble {
            padding: 8px 13px !important;
            font-size: 12.5px !important; font-weight: 400 !important; line-height: 1.48 !important;
            word-break: break-word !important;
            border-radius: 4px 16px 16px 16px !important;
            background: #F4F4F5 !important; color: #111111 !important;
        }
        /* 右侧我的气泡：纯正 #111111 曜石黑胶囊 + 纯白字 */
        #st-lt-overlay .lt7-msg-row.me .lt7-bubble {
            border-radius: 16px 4px 16px 16px !important;
            background: #111111 !important; color: #FFFFFF !important;
        }
        #st-lt-overlay .lt7-msg-time {
            font-size: 9px !important; font-weight: 500 !important; color: #A1A1AA !important;
            font-variant-numeric: tabular-nums !important; white-space: nowrap !important;
        }

        /* 极简黑白灰快捷短语条 */
        #st-lt-overlay .lt7-chips {
            display: flex !important; gap: 6px !important; overflow-x: auto !important; padding: 1px 0 !important;
        }
        #st-lt-overlay .lt7-chips::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt7-chip {
            padding: 4px 10px !important; border-radius: 6px !important;
            background: #F4F4F5 !important; color: #52525B !important;
            font-size: 10.5px !important; font-weight: 500 !important;
            white-space: nowrap !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt7-chip:active { background: #111111 !important; color: #FFFFFF !important; }

        /* 底部极简冷灰输入框 */
        #st-lt-overlay .lt7-input-bar {
            display: flex !important; align-items: center !important; gap: 8px !important;
            background: #F4F4F5 !important; border-radius: 999px !important;
            padding: 4px 5px 4px 14px !important;
        }
        #st-lt-overlay .lt7-inp {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 12.5px !important; color: #111111 !important; outline: none !important;
        }
        #st-lt-overlay .lt7-inp::placeholder { color: #A1A1AA !important; }
        #st-lt-overlay .lt7-send-btn {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background: #111111 !important; color: #FFFFFF !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important;
        }

        /* 通用纯黑按钮 */
        #st-lt-overlay .lt7-btn-dark {
            height: 34px !important; padding: 0 14px !important; border-radius: 8px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt7-btn-gray {
            height: 24px !important; padding: 0 8px !important; border-radius: 6px !important;
            background: #EBEBED !important; color: #111111 !important;
            font-size: 10px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; cursor: pointer !important;
        }
    `;
    doc.head.appendChild(st);

    // ══════════════════════════════════════════════════════════════════════════
    // ☁️ 核心1：v4.0 原版歌单导入逻辑 + 6 路 VIP 音源解锁
    // ══════════════════════════════════════════════════════════════════════════
    const audio = doc.createElement("audio");
    audio.id = "st-lt-real-audio";
    audio.preload = "auto";
    audio.playsInline = true;
    audio.setAttribute("playsinline", "");
    audio.setAttribute("webkit-playsinline", "");
    audio.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
    doc.body.appendChild(audio);
    win.__smtListenAudio = audio;

    let isPlaying = false;
    let isRemoteSyncing = false;
    let statusSubText = "";

    function extractNeteaseId(rawInput) {
        const s = String(rawInput || "").trim();
        if (/^\d{5,15}$/.test(s)) return s;
        const m = s.match(/[?&]id=(\d{5,15})/) || s.match(/playlist\/(\d{5,15})/) || s.match(/user\/home\?id=(\d{5,15})/) || s.match(/(\d{6,15})/);
        return m ? m[1] : "";
    }

    async function syncNeteasePlaylistById(playlistId, listName = "Playlist") {
        statusSubText = "SYNCING PLAYLIST…";
        renderRoom();

        const apis = [
            `https://api.injahow.cn/meting/?type=playlist&id=${playlistId}`,
            `https://api.i-meto.com/meting/api?server=netease&type=playlist&id=${playlistId}`
        ];

        for (const apiUrl of apis) {
            try {
                const res = await fetch(apiUrl);
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    const tracks = data.slice(0, 80).map((item, idx) => {
                        const songIdMatch = String(item.url || "").match(/id=(\d+)/);
                        const sid = songIdMatch ? songIdMatch[1] : String(item.id || `ne_${idx}`);
                        return {
                            id: sid,
                            title: item.name || item.title || "Track",
                            artist: item.artist || item.author || listName,
                            cover: item.pic || item.cover || DEFAULT_TRACKS[0].cover,
                            url: item.url || `https://music.163.com/song/media/outer/url?id=${sid}.mp3`
                        };
                    });
                    const cfg = loadCfg();
                    cfg.playlist = tracks;
                    cfg.curIdx = 0;
                    cfg.activeTab = "playlist";
                    saveCfg(cfg);
                    statusSubText = "";
                    playCurrentSong(true);
                    return true;
                }
            } catch (e) {}
        }
        alert("该歌单可能设为隐私或接口繁忙，请确认输入的是公开的网易云歌单ID或链接。");
        statusSubText = "";
        renderRoom();
        return false;
    }

    async function loginNeteaseByUid(rawUid) {
        const uid = extractNeteaseId(rawUid);
        if (!uid) {
            alert("请输入正确的网易云数字 UID 或歌单分享链接");
            return;
        }
        statusSubText = `CONNECTING UID ${uid}…`;
        renderRoom();

        const userPlaylistApis = [
            `https://music.163.com/api/user/playlist/?offset=0&limit=15&uid=${uid}`,
            `https://ncm.neno.top/user/playlist?uid=${uid}`,
            `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://music.163.com/api/user/playlist/?offset=0&limit=15&uid=${uid}`)}`
        ];

        for (const uApi of userPlaylistApis) {
            try {
                const res = await fetch(uApi);
                const json = await res.json();
                if (Array.isArray(json?.playlist) && json.playlist.length > 0) {
                    const creator = json.playlist[0].creator || {};
                    const userPlaylists = json.playlist.slice(0, 10).map((p) => ({
                        id: String(p.id),
                        name: p.name,
                        cover: p.coverImgUrl,
                        count: p.trackCount
                    }));
                    const cfg = loadCfg();
                    cfg.neteaseUid = uid;
                    cfg.neteaseUser = {
                        nickname: creator.nickname || `USER_${uid.slice(-4)}`,
                        avatarUrl: creator.avatarUrl || getMyProfile().ava,
                        playlists: userPlaylists
                    };
                    saveCfg(cfg);
                    await syncNeteasePlaylistById(userPlaylists[0].id, userPlaylists[0].name);
                    publishToRoom({ type: "HELLO", profile: getMyProfile() });
                    return;
                }
            } catch (e) {}
        }

        await syncNeteasePlaylistById(uid, "NetEase");
    }

    async function unlockVipSongStream(song) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const kw = `${song.title} ${song.artist}`.trim();
        const cfg = loadCfg();

        statusSubText = "UNLOCKING VIP AUDIO…";
        renderRoom();

        const candidateUrls = [];

        if (sid && cfg.vipCookie) {
            const ck = cfg.vipCookie.includes("MUSIC_U=") ? cfg.vipCookie : `MUSIC_U=${cfg.vipCookie}`;
            try {
                const r1 = await fetch(`https://ncm.neno.top/song/url/v1?id=${sid}&level=exhigh&cookie=${encodeURIComponent(ck)}`);
                const j1 = await r1.json();
                if (j1?.data?.[0]?.url && !j1?.data?.[0]?.freeTrialInfo) {
                    candidateUrls.push(j1.data[0].url.replace(/^http:/, "https:"));
                }
            } catch (e) {}
        }

        if (sid) {
            try {
                const r2 = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${sid}&br=320`);
                const j2 = await r2.json();
                if (j2?.url && j2.url.startsWith("http")) candidateUrls.push(j2.url.replace(/^http:/, "https:"));
            } catch (e) {}
        }

        for (const srcPlatform of ["kuwo", "tencent"]) {
            try {
                const sRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=${srcPlatform}&name=${encodeURIComponent(kw)}&count=1&pages=1`);
                const sList = await sRes.json();
                if (Array.isArray(sList) && sList[0]?.id) {
                    const uRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=${srcPlatform}&id=${sList[0].id}&br=320`);
                    const uJson = await uRes.json();
                    if (uJson?.url && uJson.url.startsWith("http")) {
                        candidateUrls.push(uJson.url.replace(/^http:/, "https:"));
                        break;
                    }
                }
            } catch (e) {}
        }

        if (sid) {
            try {
                const r4 = await fetch(`https://api.leafone.cn/api/netease?id=${sid}`);
                const j4 = await r4.json();
                const u4 = j4?.data?.url || j4?.url;
                if (u4 && u4.startsWith("http")) candidateUrls.push(u4.replace(/^http:/, "https:"));
            } catch (e) {}
        }

        try {
            const r5 = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(kw)}&media=music&limit=1`);
            const j5 = await r5.json();
            if (j5?.results?.[0]?.previewUrl) {
                candidateUrls.push(j5.results[0].previewUrl);
            }
        } catch (e) {}

        for (const testUrl of candidateUrls) {
            try {
                audio.src = testUrl;
                audio.load();
                await audio.play();
                isPlaying = true;
                song.url = testUrl;
                statusSubText = `${song.artist} · 320K`;
                overlay.classList.add("is-playing");
                updateMiniIsland();
                renderRoom();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "AUDIO RESTRICTED";
        isPlaying = false;
        overlay.classList.remove("is-playing");
        renderRoom();
        return false;
    }

    audio.addEventListener("playing", () => {
        isPlaying = true;
        statusSubText = getCurrentSong().artist;
        overlay.classList.add("is-playing");
        updateMiniIsland();
    });

    audio.addEventListener("error", () => {
        const song = getCurrentSong();
        if (song && !song.__vipUnlocking) {
            song.__vipUnlocking = true;
            unlockVipSongStream(song).finally(() => {
                song.__vipUnlocking = false;
            });
        }
    });

    // ══════════════════════════════════════════════════════════════════════════
    // ⏱️ 核心2：实时「共同听歌时长」计时器
    // ══════════════════════════════════════════════════════════════════════════
    win.__smtDurationTimer = setInterval(() => {
        if (isPlaying || roomState === "connected") {
            const c = loadCfg();
            c.totalListenSeconds = (Number(c.totalListenSeconds) || 1320) + 1;
            if (c.totalListenSeconds % 8 === 0) saveCfg(c);
            const timerEl = doc.getElementById("lt7-dur-txt");
            if (timerEl) {
                timerEl.textContent = `TOGETHER · ${formatListenDuration(c.totalListenSeconds)}`;
            }
            const miniSub = doc.getElementById("lt7-mini-sub");
            if (miniSub && roomState === "connected") {
                miniSub.textContent = formatListenDuration(c.totalListenSeconds);
            }
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：开机 0.1 秒静默自动重连 MQTT 引擎 + 纯黑白灰聊天气泡流
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle";
    let roomBannerMsg = "AUTO-RECONNECT ACTIVE · 刷新或更新不会断开连接";

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriendProfile || {
        name: "PARTNER",
        ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
        online: false
    };
    let chatHistory = loadChatHistory();

    function pushChatBubble(role, text, senderName = "", senderAva = "") {
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        chatHistory.push({
            role,
            text,
            name: senderName,
            ava: senderAva,
            time: nowStr
        });
        if (chatHistory.length > 50) chatHistory.shift();
        saveChatHistory(chatHistory);

        const box = doc.getElementById("lt7-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();

        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div class="lt7-sys-msg">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            const dispName = isMe ? me.name : (m.name || friendProfile.name);
            const tStr = m.time || "";

            return `
                <div class="lt7-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<div class="lt7-msg-ava" style="background-image:url('${avaUrl.replace(/'/g, "\\'")}');"></div>` : ""}
                    <div class="lt7-msg-col">
                        ${!isMe ? `<span class="lt7-msg-sender">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div class="lt7-msg-line">
                            <div class="lt7-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${tStr ? `<span class="lt7-msg-time">${tStr}</span>` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function setRoomBanner(msg) {
        roomBannerMsg = msg;
        const el = doc.getElementById("lt7-room-banner");
        if (el) el.textContent = msg;
    }

    function publishToRoom(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try {
                const msgStr = JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() });
                mqttClient.publish(currentTopic, msgStr, { qos: 0 });
            } catch (e) {}
        }
    }

    function broadcastState(type = "SYNC_STATE") {
        if (isRemoteSyncing) return;
        const song = getCurrentSong();
        if (song.url && song.url.startsWith("blob:")) return;
        publishToRoom({
            type,
            profile: getMyProfile(),
            song: { ...song, url: audio.src || song.url },
            isPlaying,
            currentTime: audio.currentTime || 0,
            totalListenSeconds: loadCfg().totalListenSeconds
        });
    }

    function handleIncomingRoomMessage(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;

        if (data.profile) {
            const wasOffline = !friendProfile.online || roomState !== "connected";
            friendProfile = {
                name: data.profile.name || "PARTNER",
                ava: data.profile.ava || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
                online: true
            };
            roomState = "connected";
            const c = loadCfg();
            c.savedFriendProfile = friendProfile;
            saveCfg(c);

            if (wasOffline) {
                setRoomBanner(`CONNECTED WITH ${friendProfile.name} · ROOM ${c.roomCode}`);
                updateMiniIsland();
                renderRoom();
            }
        }

        if (Number.isFinite(data.totalListenSeconds)) {
            const c = loadCfg();
            if (data.totalListenSeconds > (c.totalListenSeconds || 0)) {
                c.totalListenSeconds = data.totalListenSeconds;
                saveCfg(c);
            }
        }

        if (data.type === "JOIN_PING") {
            publishToRoom({
                type: "WELCOME_ACK",
                profile: getMyProfile(),
                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url },
                isPlaying,
                currentTime: audio.currentTime || 0,
                totalListenSeconds: loadCfg().totalListenSeconds
            });
        }
        else if (data.type === "WELCOME_ACK" || data.type === "SYNC_STATE" || data.type === "CHANGE_SONG") {
            if (!data.song) return;
            if (data.type === "WELCOME_ACK" && isPlaying) return;

            isRemoteSyncing = true;
            const cfg = loadCfg();
            let idx = cfg.playlist.findIndex((s) => s.id === data.song.id || s.title === data.song.title);
            if (idx === -1) { cfg.playlist.unshift(data.song); idx = 0; }
            else { cfg.playlist[idx] = data.song; }
            cfg.curIdx = idx;
            saveCfg(cfg);

            if (data.song.url && audio.src !== data.song.url) {
                audio.src = data.song.url;
            }
            if (Number.isFinite(data.currentTime) && Math.abs((audio.currentTime || 0) - data.currentTime) > 2.2) {
                try { audio.currentTime = data.currentTime; } catch (e) {}
            }
            if (data.isPlaying) {
                audio.play().catch(() => {});
                isPlaying = true;
            } else if (data.type !== "WELCOME_ACK") {
                audio.pause();
                isPlaying = false;
            }
            if (data.type === "CHANGE_SONG") {
                pushChatBubble("sys", `${friendProfile.name} PLAYED · ${data.song.title}`);
            }
            updateMiniIsland();
            renderRoom();
            setTimeout(() => { isRemoteSyncing = false; }, 300);
        }
        else if (data.type === "SEEK") {
            isRemoteSyncing = true;
            if (Number.isFinite(data.currentTime)) {
                try { audio.currentTime = data.currentTime; } catch (e) {}
            }
            setTimeout(() => { isRemoteSyncing = false; }, 200);
        }
        else if (data.type === "CHAT") {
            pushChatBubble("friend", data.text || "", data.profile?.name, data.profile?.ava);
        }
    }

    async function enterCloudRoom(rawCode, silent = false) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) return;

        if (!silent) {
            audio.muted = false;
            audio.play().then(() => { if (!isPlaying) audio.pause(); }).catch(() => {});
        }

        const c = loadCfg();
        c.roomCode = clean;
        c.autoReconnect = true;
        saveCfg(c);

        roomState = "connecting";
        setRoomBanner(`CONNECTING TO ROOM ${clean}…`);
        if (!silent) renderRoom();

        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) {
                try { mqttClient.end(true); } catch (e) {}
                mqttClient = null;
            }
            if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);

            currentTopic = TOPIC_PREFIX + clean;
            const brokers = [
                "wss://broker.emqx.io:8084/mqtt",
                "wss://broker.hivemq.com:8884/mqtt"
            ];

            let bIdx = 0;
            function connectBroker() {
                const url = brokers[bIdx % brokers.length];
                mqttClient = mqttLib.connect(url, {
                    clientId: "sumoul_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 1000),
                    clean: true,
                    connectTimeout: 6000,
                    reconnectPeriod: 2500
                });
                win.__smtMqttClient = mqttClient;

                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) {
                            if (roomState !== "connected") {
                                roomState = friendProfile.online ? "connected" : "waiting";
                                setRoomBanner(`ROOM ${clean} ONLINE · STANDBY`);
                            }
                            updateMiniIsland();
                            if (overlay.classList.contains("open")) renderRoom();

                            publishToRoom({
                                type: "JOIN_PING",
                                profile: getMyProfile(),
                                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url },
                                isPlaying,
                                currentTime: audio.currentTime || 0,
                                totalListenSeconds: loadCfg().totalListenSeconds
                            });
                        }
                    });
                });

                mqttClient.on("message", (topic, payloadBuf) => {
                    if (topic !== currentTopic) return;
                    try {
                        handleIncomingRoomMessage(JSON.parse(payloadBuf.toString()));
                    } catch (e) {}
                });

                mqttClient.on("error", () => {
                    bIdx++;
                    if (bIdx < brokers.length) {
                        try { mqttClient.end(true); } catch (e) {}
                        connectBroker();
                    }
                });
            }

            connectBroker();

            win.__smtHeartbeatTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) {
                    publishToRoom({
                        type: "HEARTBEAT",
                        profile: getMyProfile(),
                        totalListenSeconds: loadCfg().totalListenSeconds
                    });
                }
            }, 3500);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：韩国纯黑白灰极简界面渲染
    // ══════════════════════════════════════════════════════════════════════════
    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
    doc.body.appendChild(miniIsland);

    const overlay = doc.createElement("div");
    overlay.id = "st-lt-overlay";
    doc.body.appendChild(overlay);

    function getCurrentSong() {
        const cfg = loadCfg();
        return cfg.playlist[cfg.curIdx % cfg.playlist.length] || cfg.playlist[0];
    }

    function formatTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return "0:00";
        return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
    }

    function updateMiniIsland() {
        const cfg = loadCfg();
        const song = getCurrentSong();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <div class="lt7-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:128px;">
                <span style="font-size:11px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt7-mini-sub" style="font-size:9px;color:#71717A;font-weight:600;letter-spacing:0.3px;font-variant-numeric:tabular-nums;">
                    ${formatListenDuration(cfg.totalListenSeconds)}
                </span>
            </div>
        `;
    }

    function playCurrentSong(sync = true) {
        const song = getCurrentSong();
        audio.muted = false;
        if (audio.src !== song.url) {
            audio.src = song.url;
            audio.load();
        }
        audio.play().then(() => {
            isPlaying = true;
            updateMiniIsland();
            renderRoom();
            if (sync) broadcastState("CHANGE_SONG");
        }).catch(() => {
            if (!song.__vipUnlocking) {
                song.__vipUnlocking = true;
                unlockVipSongStream(song).finally(() => {
                    song.__vipUnlocking = false;
                });
            }
        });
    }

    function togglePlay() {
        if (isPlaying && !audio.paused) {
            audio.pause();
            isPlaying = false;
            overlay.classList.remove("is-playing");
            updateMiniIsland();
            renderRoom();
            broadcastState("SYNC_STATE");
        } else {
            playCurrentSong(true);
        }
    }

    function renderRoom() {
        const cfg = loadCfg();
        const me = getMyProfile();
        const song = getCurrentSong();
        overlay.classList.toggle("is-playing", isPlaying);

        let bodyHtml = "";

        // ── Tab 1: 韩国黑白灰性冷淡聊天室 ──
        if (cfg.activeTab === "chat") {
            bodyHtml = `
                <div class="lt7-chat-wrap">
                    <div class="lt7-chat-list" id="lt7-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <div class="lt7-chips">
                        <span class="lt7-chip" data-qmsg="这首前奏很好听">这首前奏很好听</span>
                        <span class="lt7-chip" data-qmsg="耳机戴好，别乱动">耳机戴好</span>
                        <span class="lt7-chip" data-qmsg="在干嘛呢">在干嘛呢</span>
                        <span class="lt7-chip" data-qmsg="下一首换你点">下一首你点</span>
                    </div>

                    <div class="lt7-input-bar">
                        <input type="text" class="lt7-inp" id="lt7-chat-inp" placeholder="Message to ${friendProfile.name.replace(/"/g, "&quot;")}…" />
                        <div class="lt7-send-btn" id="lt7-chat-send">${ICO.arrowUp}</div>
                    </div>
                </div>
            `;
        }
        // ── Tab 2: 极简黑白歌单与搜索 ──
        else if (cfg.activeTab === "playlist") {
            const listRows = cfg.playlist.map((item, idx) => {
                const on = idx === (cfg.curIdx % cfg.playlist.length);
                return `
                    <div data-sidx="${idx}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:10px;background:${on ? "#F4F4F5" : "transparent"};cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <span style="font-size:10.5px;font-weight:700;color:${on ? "#111111" : "#A1A1AA"};width:16px;font-variant-numeric:tabular-nums;">${String(idx + 1).padStart(2, "0")}</span>
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:${on ? "700" : "500"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:10px;font-weight:700;color:#111111;letter-spacing:0.4px;">${on && isPlaying ? "PLAYING" : ""}</span>
                    </div>
                `;
            }).join("");

            bodyHtml = `
                <div style="display:flex;flex-direction:column;gap:10px;">
                    <div style="display:flex;gap:6px;">
                        <div style="flex:1;height:34px;background:#F4F4F5;border-radius:8px;padding:0 10px;display:flex;align-items:center;gap:6px;color:#71717A;">
                            ${ICO.search}
                            <input type="text" id="lt7-search-inp" placeholder="搜索歌名或歌手…" style="width:100%;border:none;background:transparent;font-size:12px;color:#111111;outline:none;" />
                        </div>
                        <button type="button" class="lt7-btn-dark" id="lt7-search-btn">SEARCH</button>
                    </div>
                    <div style="height:215px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
                        ${listRows}
                    </div>
                </div>
            `;
        }
        // ── Tab 3: 联机房间与网易云导入 ──
        else if (cfg.activeTab === "room") {
            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:8px;background:#F4F4F5;cursor:pointer;">
                    <span style="font-size:12px;font-weight:600;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")} (${p.count})</span>
                    <span style="font-size:10.5px;font-weight:700;color:#111111;">IMPORT ›</span>
                </div>
            `).join("");

            bodyHtml = `
                <div style="display:flex;flex-direction:column;gap:12px;max-height:250px;overflow-y:auto;">
                    <div>
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                            <span style="font-size:11px;font-weight:700;color:#111111;letter-spacing:0.4px;">ROOM CODE · 双人房间号</span>
                            <span id="lt7-clear-chat" style="font-size:10.5px;color:#71717A;cursor:pointer;">清空聊天</span>
                        </div>
                        <div id="lt7-room-banner" style="padding:7px 10px;border-radius:8px;background:#F4F4F5;color:#52525B;font-size:10.5px;font-weight:600;margin-bottom:8px;">
                            ${roomBannerMsg.replace(/</g, "&lt;")}
                        </div>
                        <div style="display:flex;gap:6px;">
                            <input type="text" id="lt7-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:84px;height:34px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;text-align:center;font-size:13px;font-weight:800;color:#111111;outline:none;" />
                            <button type="button" class="lt7-btn-dark" id="lt7-btn-enter" style="flex:1;">
                                ${roomState === "connected" ? `CONNECTED · ${friendProfile.name}` : "CONNECT ROOM"}
                            </button>
                        </div>
                    </div>

                    <div style="border-top:1px solid #ECECEE;padding-top:10px;">
                        <div style="font-size:11px;font-weight:700;color:#111111;letter-spacing:0.4px;margin-bottom:6px;">NETEASE SYNC · 网易云歌单/UID</div>
                        <div style="display:flex;gap:6px;">
                            <input type="text" id="lt7-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴歌单链接或网易云 UID…" style="flex:1;height:34px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;padding:0 10px;font-size:11.5px;color:#111111;outline:none;" />
                            <button type="button" class="lt7-btn-dark" id="lt7-ne-sync-btn">SYNC</button>
                        </div>
                        ${userPls ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:8px;">${userPls}</div>` : ""}
                    </div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="lt7-shell">
                <!-- 1. 顶栏 -->
                <div class="lt7-header">
                    <div class="lt7-icon-btn" id="lt7-btn-min" title="收起">${ICO.down}</div>

                    <div class="lt7-timer-box" id="lt7-timer-badge" title="点击修改共听时长">
                        <span class="lt7-status-dot ${isPlaying || roomState === "connected" ? "on" : ""}"></span>
                        <span class="lt7-timer-text" id="lt7-dur-txt">TOGETHER · ${formatListenDuration(cfg.totalListenSeconds)}</span>
                    </div>

                    <div class="lt7-icon-btn" id="lt7-btn-top-ne" title="设置">${ICO.disc}</div>
                </div>

                <!-- 2. 韩国极简黑白灰播放器卡片 -->
                <div class="lt7-player-box">
                    <div class="lt7-track-row">
                        <div class="lt7-cover" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>

                        <div class="lt7-track-meta">
                            <div class="lt7-duo-bar" id="lt7-edit-me" title="点击修改昵称">
                                <div style="display:flex;align-items:center;">
                                    <div class="lt7-duo-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                                    <div class="lt7-duo-ava" style="margin-left:-5px;background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.45"};"></div>
                                </div>
                                <span style="font-size:10px;font-weight:700;color:#52525B;letter-spacing:0.2px;max-width:125px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                    ${me.name.replace(/</g, "&lt;")} & ${friendProfile.name.replace(/</g, "&lt;")}
                                </span>
                                <span class="lt7-eq-mini"><i></i><i></i><i></i></span>
                            </div>

                            <div style="font-size:15px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:-0.2px;">
                                ${song.title.replace(/</g, "&lt;")}
                            </div>

                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                                <span style="font-size:11px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                    ${(statusSubText || song.artist).replace(/</g, "&lt;")}
                                </span>
                                <span class="lt7-btn-gray" id="lt7-force-vip" title="若VIP歌曲无声点此换源">UNLOCK VIP</span>
                            </div>
                        </div>
                    </div>

                    <div class="lt7-prog-row">
                        <span id="lt7-t-cur" style="font-size:9.5px;font-weight:600;color:#71717A;font-variant-numeric:tabular-nums;width:26px;">${formatTime(audio.currentTime)}</span>
                        <input type="range" class="lt7-range" id="lt7-prog" min="0" max="100" value="0" />
                        <span id="lt7-t-dur" style="font-size:9.5px;font-weight:600;color:#71717A;font-variant-numeric:tabular-nums;width:26px;text-align:right;">${formatTime(audio.duration || 215)}</span>

                        <div class="lt7-ctrl-group">
                            <div class="lt7-ctrl-btn" id="lt7-btn-prev">${ICO.prev}</div>
                            <div class="lt7-ctrl-btn play" id="lt7-btn-play">${isPlaying ? ICO.pause : ICO.play}</div>
                            <div class="lt7-ctrl-btn" id="lt7-btn-next">${ICO.next}</div>
                        </div>
                    </div>
                </div>

                <!-- 3. 韩国 29CM 极简底线导航栏 -->
                <div class="lt7-nav">
                    <div class="lt7-nav-item ${cfg.activeTab === "chat" ? "on" : ""}" data-tab="chat">CHAT</div>
                    <div class="lt7-nav-item ${cfg.activeTab === "playlist" ? "on" : ""}" data-tab="playlist">PLAYLIST (${cfg.playlist.length})</div>
                    <div class="lt7-nav-item ${cfg.activeTab === "room" ? "on" : ""}" data-tab="room">${roomState === "connected" ? "LINKED" : "CONNECT"}</div>
                </div>

                <!-- 4. 下方内容区 -->
                ${bodyHtml}
            </div>
        `;

        // 事件绑定
        doc.getElementById("lt7-btn-min").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        const switchTab = (t) => {
            const c = loadCfg();
            c.activeTab = t;
            saveCfg(c);
            renderRoom();
        };
        overlay.querySelectorAll("[data-tab]").forEach((el) => {
            el.onclick = () => switchTab(el.getAttribute("data-tab"));
        });
        doc.getElementById("lt7-btn-top-ne").onclick = () => switchTab("room");

        doc.getElementById("lt7-timer-badge").onclick = () => {
            const c = loadCfg();
            const curMin = Math.round((c.totalListenSeconds || 0) / 60);
            const inp = prompt("修改共同听歌累计分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                c.totalListenSeconds = Math.max(0, Math.round(Number(inp) * 60));
                saveCfg(c);
                renderRoom();
            }
        };

        doc.getElementById("lt7-edit-me").onclick = () => {
            const name = prompt("修改你的显示昵称：", me.name);
            if (name && name.trim()) {
                const c = loadCfg();
                c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] };
                c.neteaseUser.nickname = name.trim();
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile() });
                renderRoom();
            }
        };

        doc.getElementById("lt7-btn-play").onclick = togglePlay;
        doc.getElementById("lt7-btn-prev").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx - 1 + c.playlist.length) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt7-btn-next").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx + 1) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt7-force-vip").onclick = () => unlockVipSongStream(getCurrentSong());

        const prog = doc.getElementById("lt7-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt7-chat-inp");
        const chatSendBtn = doc.getElementById("lt7-chat-send");
        if (chatSendBtn && chatInp) {
            chatSendBtn.onclick = () => {
                sendChatMessage(chatInp.value);
                chatInp.value = "";
            };
            chatInp.onkeydown = (e) => {
                if (e.key === "Enter") {
                    sendChatMessage(chatInp.value);
                    chatInp.value = "";
                }
            };
        }
        overlay.querySelectorAll("[data-qmsg]").forEach((chip) => {
            chip.onclick = () => sendChatMessage(chip.getAttribute("data-qmsg"));
        });
        const chatBox = doc.getElementById("lt7-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => {
                const c = loadCfg(); c.curIdx = Number(row.getAttribute("data-sidx"));
                saveCfg(c); playCurrentSong(true);
            };
        });
        const doSearchSong = async () => {
            const kw = (doc.getElementById("lt7-search-inp")?.value || "").trim();
            if (!kw) return;
            statusSubText = `SEARCHING…`;
            renderRoom();
            try {
                const res = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=kuwo&name=${encodeURIComponent(kw)}&count=6&pages=1`);
                const list = await res.json();
                if (Array.isArray(list) && list.length > 0) {
                    const tracks = list.map((t) => ({
                        id: String(t.id),
                        title: t.name,
                        artist: Array.isArray(t.artist) ? t.artist.join("/") : (t.artist || "Artist"),
                        cover: song.cover,
                        url: ""
                    }));
                    const c = loadCfg();
                    c.playlist = [...tracks, ...c.playlist];
                    c.curIdx = 0;
                    saveCfg(c);
                    unlockVipSongStream(c.playlist[0]);
                    return;
                }
            } catch (e) {}
        };
        doc.getElementById("lt7-search-btn")?.addEventListener("click", doSearchSong);
        doc.getElementById("lt7-search-inp")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doSearchSong(); });

        const enterBtn = doc.getElementById("lt7-btn-enter");
        if (enterBtn) {
            enterBtn.onclick = (e) => {
                e.stopPropagation();
                enterCloudRoom(doc.getElementById("lt7-room-inp")?.value || "0520", false);
            };
        }
        doc.getElementById("lt7-clear-chat")?.addEventListener("click", () => {
            chatHistory = [{ role: "sys", text: "HISTORY CLEARED" }];
            saveChatHistory(chatHistory);
            renderRoom();
        });
        doc.getElementById("lt7-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt7-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "NetEase");
            } else {
                loginNeteaseByUid(val);
            }
        });
        overlay.querySelectorAll("[data-plid]").forEach((row) => {
            row.onclick = () => syncNeteasePlaylistById(row.getAttribute("data-plid"), row.getAttribute("data-plnm"));
        });
    }

    audio.addEventListener("timeupdate", () => {
        const curEl = doc.getElementById("lt7-t-cur");
        const durEl = doc.getElementById("lt7-t-dur");
        const prog = doc.getElementById("lt7-prog");
        if (curEl) curEl.textContent = formatTime(audio.currentTime);
        if (durEl && audio.duration) durEl.textContent = formatTime(audio.duration);
        if (prog && audio.duration) prog.value = String((audio.currentTime / audio.duration) * 100);
    });
    audio.addEventListener("ended", () => {
        const c = loadCfg(); c.curIdx = (c.curIdx + 1) % c.playlist.length;
        saveCfg(c); playCurrentSong(false);
    });

    function openListenApp() {
        renderRoom();
        overlay.classList.add("open");
    }

    let down = false, moved = false, sx = 0, sy = 0, il = 0, it = 0;
    miniIsland.addEventListener("pointerdown", (e) => {
        down = true; moved = false; sx = e.clientX; sy = e.clientY;
        const r = miniIsland.getBoundingClientRect();
        il = r.left; it = r.top;
        miniIsland.setPointerCapture?.(e.pointerId);
    });
    miniIsland.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
            moved = true;
            miniIsland.style.left = `${Math.max(6, Math.min(win.innerWidth - 160, il + dx))}px`;
            miniIsland.style.top = `${Math.max(6, Math.min(win.innerHeight - 48, it + dy))}px`;
        }
    });
    miniIsland.addEventListener("pointerup", () => {
        if (!down) return;
        down = false;
        if (moved) return;
        openListenApp();
    });

    function mountToSumoulHomeGrid() {
        if (doc.getElementById("ab-app-listen")) return;
        const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
        const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
        if (!sample || !sample.parentElement) return;

        const tile = sample.cloneNode(true);
        tile.id = "ab-app-listen";
        tile.setAttribute("data-app", "listen");

        const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "一起听歌";
        const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "같이 듣기";
        const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "MONO";
        const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
        if (icoBox) icoBox.innerHTML = ICO.appIcon;

        tile.onclick = (e) => {
            e.stopImmediatePropagation();
            e.preventDefault();
            openListenApp();
        };

        sample.parentElement.appendChild(tile);
    }

    updateMiniIsland();
    mountToSumoulHomeGrid();
    win.__smtListenMountTimer = setInterval(mountToSumoulHomeGrid, 1200);

    // 启动后 0.3 秒后台自动静默重连上次房间
    const startCfg = loadCfg();
    if (startCfg.autoReconnect && startCfg.roomCode) {
        setTimeout(() => {
            enterCloudRoom(startCfg.roomCode, true);
        }, 300);
    }
})();
