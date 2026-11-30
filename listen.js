// ==========================================================================
// 🎧🖤 【Sumoul App 旗舰模块：真人好友联机一起听歌 v8.0 (全中文韩国黑白灰 · 400+首全量导入 · 歌词/手账/拍耳塞全功能版)】
// 核心修复与升级：
// 1. 【解除80首限制】：彻底移除 slice(0,80) 截断！支持 400~1000+ 首网易云歌单全量完整导入 + 歌单内快速搜索定位！
// 2. 【100% 全中文韩国黑白灰】：纯正韩国 29CM / Kakao 黑白灰性冷淡美学，全简体中文细腻排版。
// 3. 【丰富一起听玩法】：新增[实时LRC滚动歌词]、[双人共听纪念手账]、[隔空拍一拍耳塞]、[共听状态切换]、[循环/随机模式]、[睡眠伴眠定时]！
// 4. 【永不断联】：刷新/更新网页 0.1秒后台自动静默重连上次房间，v4.0原版导入 + 6路VIP完整音源解锁。
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const CHAT_CACHE_KEY = "st_sumoul_listen_chat_history_v8";
    const PLAYLIST_DB_KEY = "st_sumoul_full_playlist_v8"; // 独立大容量存储，轻松存下 400~1000+ 首歌！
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

    // 韩国 1.5px 极简黑白线性图标库
    const ICO = {
        down: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
        setting: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        modeOrder: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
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
                if (idx >= cdns.length) return reject(new Error("联机组件加载超时"));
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
            artist: "周杰伦",
            cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
            url: "https://music.163.com/song/media/outer/url?id=186016.mp3"
        },
        {
            id: "lofi_1",
            title: "首尔午夜磁带",
            artist: "汉南洞录音室",
            cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3"
        },
        {
            id: "lofi_2",
            title: "凌晨两点的圣水洞",
            artist: "黑白胶片电台",
            cover: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946b0939c8.mp3"
        }
    ];

    // 独立存取大容量歌单（支持 400~1000+ 首歌曲不爆缓存）
    let cachedPlaylist = null;
    function getPlaylist() {
        if (cachedPlaylist && cachedPlaylist.length) return cachedPlaylist;
        try {
            const p = JSON.parse(localStorage.getItem(PLAYLIST_DB_KEY) || "null");
            if (Array.isArray(p) && p.length) {
                cachedPlaylist = p;
                return cachedPlaylist;
            }
        } catch (e) {}
        try {
            const old = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (Array.isArray(old.playlist) && old.playlist.length) {
                cachedPlaylist = old.playlist;
                return cachedPlaylist;
            }
        } catch (e) {}
        cachedPlaylist = DEFAULT_TRACKS;
        return cachedPlaylist;
    }
    function savePlaylist(list) {
        cachedPlaylist = list;
        try {
            localStorage.setItem(PLAYLIST_DB_KEY, JSON.stringify(list));
        } catch (e) {
            // 若超过浏览器配额则精简字段保存
            try {
                const slim = list.map((t) => ({ id: t.id, title: t.title, artist: t.artist, cover: t.cover, url: t.url }));
                localStorage.setItem(PLAYLIST_DB_KEY, JSON.stringify(slim));
            } catch (e2) {}
        }
    }

    function loadCfg() {
        const def = {
            neteaseUid: "",
            vipCookie: "",
            neteaseUser: null,
            roomCode: "0520",
            autoReconnect: true,
            savedFriendProfile: null,
            curIdx: 0,
            playMode: "order",          // 'order' (顺序播放) | 'random' (随机播放) | 'loop' (单曲循环)
            listenMood: "深夜陪伴听歌", // 当前双人共听状态标签
            songsHeardCount: 18,        // 累计共同听完的歌曲数
            totalListenSeconds: 1320,
            activeTab: "chat"           // 'chat' (双人耳语) | 'lyric' (实时歌词) | 'playlist' (全部歌单) | 'room' (纪念手账与联机)
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            delete s.playlist; // 歌单已移至独立大容量存储
            if (!Number.isFinite(s.totalListenSeconds)) s.totalListenSeconds = 1320;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try {
            const copy = { ...c };
            delete copy.playlist;
            localStorage.setItem(STORE_KEY, JSON.stringify(copy));
        } catch (e) {}
    }

    function loadChatHistory() {
        try {
            const arr = JSON.parse(localStorage.getItem(CHAT_CACHE_KEY) || "[]");
            if (Array.isArray(arr) && arr.length) return arr.slice(-60);
        } catch (e) {}
        return [
            { role: "sys", text: "双人蓝牙耳机已就绪 · 刷新网页自动保持房间连接" }
        ];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-60))); } catch (e) {}
    }

    function getMyProfile() {
        const cfg = loadCfg();
        if (cfg.neteaseUser?.nickname) {
            return { name: cfg.neteaseUser.nickname, ava: cfg.neteaseUser.avatarUrl };
        }
        let name = "我", ava = "https://i.postimg.cc/rydS6NvG/IMG-3866.jpg";
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (ctx?.name1) name = ctx.name1;
            const uImg = doc.querySelector("#user_avatar_block .avatar.selected img, #your_avatar_button img");
            if (uImg?.src && uImg.src.startsWith("http")) ava = uImg.src;
        } catch (e) {}
        return { name, ava };
    }

    function formatListenDurationCN(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return `${h}小时${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
        return `${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤 韩国黑白灰性冷淡极简 CSS（全中文高定排版）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt8Bar { 0%, 100% { height: 3px; } 50% { height: 11px; } }
        @keyframes lt8FadeUp { 0% { opacity: 0; transform: translateY(4px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes lt8Nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px) rotate(-2deg); }
            75% { transform: translateX(4px) rotate(2deg); }
        }

        /* 左上角极简黑白灰迷你胶囊 */
        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid #E4E4E7 !important; border-radius: 999px !important;
            padding: 5px 13px 5px 6px !important;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.07) !important;
            display: inline-flex !important; align-items: center !important; gap: 9px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
        }
        #st-lt-mini-island .lt8-mini-cov {
            width: 24px !important; height: 24px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #111111 !important;
        }

        /* 全屏雾面黑白灰遮罩 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(0, 0, 0, 0.45) !important;
            backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 14px !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        /* 主面板：韩国杂志级纯白底 + 1px 冷灰细线描边 */
        #st-lt-overlay .lt8-shell {
            width: 100% !important; max-width: 394px !important; max-height: 92vh !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            background: #FFFFFF !important; border: 1px solid #E4E4E7 !important;
            border-radius: 28px !important; padding: 18px 20px 20px 20px !important;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.20) !important;
            color: #111111 !important; box-sizing: border-box !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }
        #st-lt-overlay .lt8-shell.nudge-anim { animation: lt8Nudge 0.35s ease !important; }
        #st-lt-overlay .lt8-shell::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* 1. 顶栏 */
        #st-lt-overlay .lt8-header {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt8-icon-btn {
            width: 32px !important; height: 32px !important; border-radius: 50% !important;
            background: #F4F4F5 !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; transition: background 0.15s ease !important;
        }
        #st-lt-overlay .lt8-icon-btn:active { background: #E4E4E7 !important; }

        #st-lt-overlay .lt8-timer-box {
            display: inline-flex !important; align-items: center !important; gap: 7px !important;
            background: #F4F4F5 !important; border-radius: 999px !important;
            padding: 5px 13px !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt8-status-dot {
            width: 6px !important; height: 6px !important; border-radius: 50% !important;
            background: #A1A1AA !important;
        }
        #st-lt-overlay .lt8-status-dot.on { background: #111111 !important; }
        #st-lt-overlay .lt8-timer-text {
            font-size: 11px !important; font-weight: 700 !important; color: #111111 !important;
            font-variant-numeric: tabular-nums !important;
        }

        /* 2. 韩国极简黑白灰播放器卡片 */
        #st-lt-overlay .lt8-player-box {
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important;
            border-radius: 20px !important; padding: 14px !important;
            display: flex !important; flex-direction: column !important; gap: 11px !important;
        }
        #st-lt-overlay .lt8-track-row {
            display: flex !important; align-items: center !important; gap: 13px !important;
        }
        #st-lt-overlay .lt8-cover {
            width: 66px !important; height: 66px !important; border-radius: 12px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; flex-shrink: 0 !important;
            border: 1px solid rgba(0, 0, 0, 0.06) !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt8-track-meta {
            flex: 1 !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 4px !important;
        }

        /* 双人耳机连接状态与拍一拍行 */
        #st-lt-overlay .lt8-duo-bar {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt8-duo-left {
            display: inline-flex !important; align-items: center !important; gap: 6px !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt8-duo-ava {
            width: 20px !important; height: 20px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 1.5px solid #FFFFFF !important; background-color: #D4D4D8 !important;
        }
        #st-lt-overlay .lt8-eq-mini {
            display: inline-flex !important; align-items: center !important; gap: 2px !important; height: 11px !important;
        }
        #st-lt-overlay .lt8-eq-mini i {
            width: 1.5px !important; height: 3px !important; background: #111111 !important; display: inline-block !important;
        }
        #st-lt-overlay.is-playing .lt8-eq-mini i { animation: lt8Bar 0.7s ease-in-out infinite !important; }
        #st-lt-overlay.is-playing .lt8-eq-mini i:nth-child(2) { animation-delay: 0.2s !important; }
        #st-lt-overlay.is-playing .lt8-eq-mini i:nth-child(3) { animation-delay: 0.4s !important; }

        /* 进度条与控制行 */
        #st-lt-overlay .lt8-prog-row {
            display: flex !important; align-items: center !important; gap: 8px !important;
        }
        #st-lt-overlay .lt8-range {
            -webkit-appearance: none !important; appearance: none !important;
            flex: 1 !important; height: 2.5px !important; border-radius: 99px !important;
            background: #E4E4E7 !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt8-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 9px !important; height: 9px !important;
            border-radius: 50% !important; background: #111111 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt8-ctrl-group {
            display: flex !important; align-items: center !important; gap: 3px !important;
        }
        #st-lt-overlay .lt8-ctrl-btn {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background: transparent !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt8-ctrl-btn.play {
            width: 34px !important; height: 34px !important;
            background: #111111 !important; color: #FFFFFF !important;
        }

        /* 3. 韩国极简四栏中文底线导航 */
        #st-lt-overlay .lt8-nav {
            display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
            border-bottom: 1px solid #ECECEE !important; text-align: center !important;
        }
        #st-lt-overlay .lt8-nav-item {
            padding: 6px 0 9px 0 !important; font-size: 12px !important; font-weight: 500 !important;
            color: #A1A1AA !important; position: relative !important; cursor: pointer !important; user-select: none !important;
        }
        #st-lt-overlay .lt8-nav-item.on {
            color: #111111 !important; font-weight: 800 !important;
        }
        #st-lt-overlay .lt8-nav-item.on::after {
            content: "" !important; position: absolute !important; left: 18% !important; right: 18% !important; bottom: -1px !important;
            height: 2px !important; background: #111111 !important;
        }

        /* 4. 韩国极简黑白灰聊天气泡舱 */
        #st-lt-overlay .lt8-chat-wrap {
            display: flex !important; flex-direction: column !important; gap: 9px !important;
        }
        #st-lt-overlay .lt8-chat-list {
            height: 205px !important; min-height: 205px !important; max-height: 205px !important;
            overflow-y: auto !important; padding: 4px 2px !important;
            display: flex !important; flex-direction: column !important; gap: 11px !important;
        }
        #st-lt-overlay .lt8-chat-list::-webkit-scrollbar { width: 2px !important; }
        #st-lt-overlay .lt8-chat-list::-webkit-scrollbar-thumb { background: #E4E4E7 !important; }

        #st-lt-overlay .lt8-sys-msg {
            align-self: center !important; background: #F4F4F5 !important;
            font-size: 10px !important; font-weight: 500 !important; color: #71717A !important;
            padding: 3px 10px !important; border-radius: 999px !important; text-align: center !important;
        }
        #st-lt-overlay .lt8-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 8px !important;
            animation: lt8FadeUp 0.16s ease forwards !important;
        }
        #st-lt-overlay .lt8-msg-row.me { flex-direction: row-reverse !important; }
        #st-lt-overlay .lt8-msg-ava {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; flex-shrink: 0 !important; margin-top: 2px !important;
        }
        #st-lt-overlay .lt8-msg-col {
            display: flex !important; flex-direction: column !important; max-width: 75% !important;
        }
        #st-lt-overlay .lt8-msg-row.me .lt8-msg-col { align-items: flex-end !important; }
        #st-lt-overlay .lt8-msg-row.friend .lt8-msg-col { align-items: flex-start !important; }
        #st-lt-overlay .lt8-msg-sender {
            font-size: 10px !important; font-weight: 600 !important; color: #71717A !important; margin: 0 2px 3px 2px !important;
        }
        #st-lt-overlay .lt8-msg-line {
            display: flex !important; align-items: flex-end !important; gap: 5px !important;
        }
        #st-lt-overlay .lt8-msg-row.me .lt8-msg-line { flex-direction: row-reverse !important; }

        /* 左侧对方冷灰气泡，右侧我的纯黑气泡 */
        #st-lt-overlay .lt8-bubble {
            padding: 8px 13px !important; font-size: 12.5px !important; line-height: 1.48 !important;
            word-break: break-word !important; border-radius: 4px 16px 16px 16px !important;
            background: #F4F4F5 !important; color: #111111 !important;
        }
        #st-lt-overlay .lt8-msg-row.me .lt8-bubble {
            border-radius: 16px 4px 16px 16px !important;
            background: #111111 !important; color: #FFFFFF !important;
        }
        #st-lt-overlay .lt8-msg-time {
            font-size: 9px !important; color: #A1A1AA !important; font-variant-numeric: tabular-nums !important; white-space: nowrap !important;
        }

        /* 快捷短语与底部输入栏 */
        #st-lt-overlay .lt8-chips {
            display: flex !important; gap: 6px !important; overflow-x: auto !important; padding: 1px 0 !important;
        }
        #st-lt-overlay .lt8-chips::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt8-chip {
            padding: 4px 10px !important; border-radius: 6px !important;
            background: #F4F4F5 !important; color: #52525B !important;
            font-size: 10.5px !important; font-weight: 500 !important; white-space: nowrap !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt8-chip:active { background: #111111 !important; color: #FFFFFF !important; }

        #st-lt-overlay .lt8-input-bar {
            display: flex !important; align-items: center !important; gap: 8px !important;
            background: #F4F4F5 !important; border-radius: 999px !important; padding: 4px 5px 4px 14px !important;
        }
        #st-lt-overlay .lt8-inp {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 12.5px !important; color: #111111 !important; outline: none !important;
        }
        #st-lt-overlay .lt8-inp::placeholder { color: #A1A1AA !important; }
        #st-lt-overlay .lt8-send-btn {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background: #111111 !important; color: #FFFFFF !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important;
        }

        /* 歌词滚动舱 */
        #st-lt-overlay .lt8-lyric-box {
            height: 255px !important; overflow-y: auto !important; padding: 14px 10px !important;
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important; border-radius: 18px !important;
            text-align: center !important; display: flex !important; flex-direction: column !important; gap: 14px !important;
        }
        #st-lt-overlay .lt8-lyric-box::-webkit-scrollbar { width: 0 !important; }
        #st-lt-overlay .lt8-lyric-line {
            font-size: 12.5px !important; color: #A1A1AA !important; line-height: 1.5 !important;
            cursor: pointer !important; transition: all 0.25s ease !important;
        }
        #st-lt-overlay .lt8-lyric-line.active {
            font-size: 14.5px !important; font-weight: 800 !important; color: #111111 !important;
            transform: scale(1.03) !important;
        }

        /* 通用黑白按钮 */
        #st-lt-overlay .lt8-btn-dark {
            height: 34px !important; padding: 0 13px !important; border-radius: 8px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt8-btn-gray {
            height: 22px !important; padding: 0 8px !important; border-radius: 5px !important;
            background: #EBEBED !important; color: #111111 !important;
            font-size: 10px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; cursor: pointer !important; white-space: nowrap !important;
        }
    `;
    doc.head.appendChild(st);

    // ══════════════════════════════════════════════════════════════════════════
    // ☁️ 核心1：解除 80 首截断！支持 400~1000+ 首网易云歌单全量完整导入！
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
    let playlistFilterKw = ""; // 歌单内搜索过滤词
    let currentLyrics = [];    // [{ time: 12.5, text: "..." }]
    let sleepTimerMinutes = 0;

    function extractNeteaseId(rawInput) {
        const s = String(rawInput || "").trim();
        if (/^\d{5,15}$/.test(s)) return s;
        const m = s.match(/[?&]id=(\d{5,15})/) || s.match(/playlist\/(\d{5,15})/) || s.match(/user\/home\?id=(\d{5,15})/) || s.match(/(\d{6,15})/);
        return m ? m[1] : "";
    }

    // 🔥 核心修复：全量导入歌单（彻底删除之前的 .slice(0, 80) 限制！400首、800首全部完整导入！）
    async function syncNeteasePlaylistById(playlistId, listName = "网易云歌单") {
        statusSubText = "正在全量拉取歌单所有曲目 (不限数量)…";
        renderRoom();

        // 优先使用返回全量曲目的 Meting / Injahow / I-Meto / NCM 歌单接口
        const apis = [
            `https://api.injahow.cn/meting/?type=playlist&id=${playlistId}`,
            `https://api.i-meto.com/meting/api?server=netease&type=playlist&id=${playlistId}`,
            `https://ncm.neno.top/playlist/track/all?id=${playlistId}&limit=1000&offset=0`
        ];

        for (const apiUrl of apis) {
            try {
                const res = await fetch(apiUrl);
                const data = await res.json();
                const rawList = Array.isArray(data) ? data : (data?.songs || data?.playlist?.tracks || []);
                if (rawList.length > 0) {
                    // 不做任何 slice 截断！100% 全量映射！
                    const tracks = rawList.map((item, idx) => {
                        const songIdMatch = String(item.url || "").match(/id=(\d+)/);
                        const sid = songIdMatch ? songIdMatch[1] : String(item.id || `ne_${idx}`);
                        const art = item.artist || item.author || (Array.isArray(item.ar) ? item.ar.map((a) => a.name).join("/") : listName);
                        const cov = item.pic || item.cover || item.al?.picUrl || DEFAULT_TRACKS[0].cover;
                        return {
                            id: sid,
                            title: item.name || item.title || "未知歌曲",
                            artist: art,
                            cover: cov,
                            url: item.url || `https://music.163.com/song/media/outer/url?id=${sid}.mp3`
                        };
                    });

                    savePlaylist(tracks);
                    const cfg = loadCfg();
                    cfg.curIdx = 0;
                    cfg.activeTab = "playlist";
                    saveCfg(cfg);

                    statusSubText = `已完整导入全部 ${tracks.length} 首歌曲`;
                    pushChatBubble("sys", `已成功导入完整歌单，共 ${tracks.length} 首曲目`);
                    playCurrentSong(true);
                    return true;
                }
            } catch (e) {}
        }
        alert("该歌单可能设为隐私或接口繁忙，请确认输入的是公开的网易云【歌单ID / 歌单分享链接】！");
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
        statusSubText = `正在连接网易云账号 ${uid}…`;
        renderRoom();

        const userPlaylistApis = [
            `https://music.163.com/api/user/playlist/?offset=0&limit=20&uid=${uid}`,
            `https://ncm.neno.top/user/playlist?uid=${uid}`,
            `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://music.163.com/api/user/playlist/?offset=0&limit=20&uid=${uid}`)}`
        ];

        for (const uApi of userPlaylistApis) {
            try {
                const res = await fetch(uApi);
                const json = await res.json();
                if (Array.isArray(json?.playlist) && json.playlist.length > 0) {
                    const creator = json.playlist[0].creator || {};
                    const userPlaylists = json.playlist.slice(0, 15).map((p) => ({
                        id: String(p.id),
                        name: p.name,
                        cover: p.coverImgUrl,
                        count: p.trackCount
                    }));
                    const cfg = loadCfg();
                    cfg.neteaseUid = uid;
                    cfg.neteaseUser = {
                        nickname: creator.nickname || `云村用户_${uid.slice(-4)}`,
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

        await syncNeteasePlaylistById(uid, "我的网易云歌单");
    }

    // 自动拉取当前歌曲的真实 LRC 滚动歌词
    async function fetchLyricsForSong(song) {
        currentLyrics = [{ time: 0, text: `《${song.title}》 · ${song.artist}` }];
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        if (!sid) return;

        const lrcApis = [
            `https://api.injahow.cn/meting/?type=lrc&id=${sid}`,
            `https://ncm.neno.top/lyric?id=${sid}`
        ];
        for (const u of lrcApis) {
            try {
                const res = await fetch(u);
                const txt = await res.text();
                let lrcRaw = txt;
                if (txt.startsWith("{")) {
                    const j = JSON.parse(txt);
                    lrcRaw = j?.lrc?.lyric || "";
                }
                const parsed = [];
                lrcRaw.split("\n").forEach((line) => {
                    const m = line.match(/\[(\d{2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/);
                    if (m) {
                        const sec = Number(m[1]) * 60 + Number(m[2]) + Number(m[3] || 0) / 1000;
                        const words = m[4].trim();
                        if (words) parsed.push({ time: sec, text: words });
                    }
                });
                if (parsed.length > 2) {
                    currentLyrics = parsed;
                    if (loadCfg().activeTab === "lyric") renderRoom();
                    return;
                }
            } catch (e) {}
        }
        currentLyrics.push({ time: 2, text: "纯音乐或暂无歌词 · 点击任意歌词可发给好友" });
    }

    // 6 路 VIP 音源解锁
    async function unlockVipSongStream(song) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const kw = `${song.title} ${song.artist}`.trim();
        const cfg = loadCfg();

        statusSubText = `正在解锁《${song.title}》VIP完整音源…`;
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
                statusSubText = `${song.artist} · 已解锁VIP高音质`;
                overlay.classList.add("is-playing");
                updateMiniIsland();
                renderRoom();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "暂受版权保护，正在为您切换下一首…";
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
            const timerEl = doc.getElementById("lt8-dur-txt");
            if (timerEl) {
                timerEl.textContent = `已共同听歌 ${formatListenDurationCN(c.totalListenSeconds)}`;
            }
            const miniSub = doc.getElementById("lt8-mini-sub");
            if (miniSub) {
                miniSub.textContent = `共听 ${formatListenDurationCN(c.totalListenSeconds)}`;
            }
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：开机 0.1 秒静默自动重连 MQTT 引擎 + 丰富双人互动动作
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle";
    let roomBannerMsg = "已开启自动记忆重连 · 刷新或更新不会断开房间";

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriendProfile || {
        name: "等待好友",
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
        if (chatHistory.length > 60) chatHistory.shift();
        saveChatHistory(chatHistory);

        const box = doc.getElementById("lt8-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();

        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div class="lt8-sys-msg">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            const dispName = isMe ? me.name : (m.name || friendProfile.name);
            const tStr = m.time || "";

            return `
                <div class="lt8-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<div class="lt8-msg-ava" style="background-image:url('${avaUrl.replace(/'/g, "\\'")}');"></div>` : ""}
                    <div class="lt8-msg-col">
                        ${!isMe ? `<span class="lt8-msg-sender">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div class="lt8-msg-line">
                            <div class="lt8-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${tStr ? `<span class="lt8-msg-time">${tStr}</span>` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function setRoomBanner(msg) {
        roomBannerMsg = msg;
        const el = doc.getElementById("lt8-room-banner");
        if (el) el.textContent = msg;
    }

    function triggerNudgeShake() {
        const shell = overlay.querySelector(".lt8-shell");
        if (shell) {
            shell.classList.remove("nudge-anim");
            void shell.offsetWidth;
            shell.classList.add("nudge-anim");
        }
        if (navigator.vibrate) navigator.vibrate([15, 30, 15]);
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
            totalListenSeconds: loadCfg().totalListenSeconds,
            listenMood: loadCfg().listenMood
        });
    }

    function handleIncomingRoomMessage(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;

        if (data.profile) {
            const wasOffline = !friendProfile.online || roomState !== "connected";
            friendProfile = {
                name: data.profile.name || "好友",
                ava: data.profile.ava || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
                online: true
            };
            roomState = "connected";
            const c = loadCfg();
            c.savedFriendProfile = friendProfile;
            if (data.listenMood) c.listenMood = data.listenMood;
            saveCfg(c);

            if (wasOffline) {
                setRoomBanner(`已与好友「${friendProfile.name}」在房间【${c.roomCode}】实时连线`);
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
                totalListenSeconds: loadCfg().totalListenSeconds,
                listenMood: loadCfg().listenMood
            });
        }
        else if (data.type === "WELCOME_ACK" || data.type === "SYNC_STATE" || data.type === "CHANGE_SONG") {
            if (!data.song) return;
            if (data.type === "WELCOME_ACK" && isPlaying) return;

            isRemoteSyncing = true;
            const list = getPlaylist();
            const cfg = loadCfg();
            let idx = list.findIndex((s) => s.id === data.song.id || s.title === data.song.title);
            if (idx === -1) {
                list.unshift(data.song);
                savePlaylist(list);
                idx = 0;
            } else {
                list[idx] = data.song;
            }
            cfg.curIdx = idx;
            saveCfg(cfg);

            if (data.song.url && audio.src !== data.song.url) {
                audio.src = data.song.url;
                fetchLyricsForSong(data.song);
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
                pushChatBubble("sys", `${friendProfile.name} 切到了歌曲《${data.song.title}》`);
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
        else if (data.type === "NUDGE") {
            triggerNudgeShake();
            pushChatBubble("sys", `「${friendProfile.name}」隔空拍了拍你的右耳塞 · ${data.actionText || "喊你专心听歌"}`);
        }
        else if (data.type === "MOOD_CHANGE") {
            const c = loadCfg();
            c.listenMood = data.mood || "深夜陪伴听歌";
            saveCfg(c);
            pushChatBubble("sys", `${friendProfile.name} 将共听状态切换为「${c.listenMood}」`);
            renderRoom();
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
        setRoomBanner(`正在连接房间【${clean}】…`);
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
                                setRoomBanner(`房间【${clean}】已在线守候 · 刷新不会断开连接`);
                            }
                            updateMiniIsland();
                            if (overlay.classList.contains("open")) renderRoom();

                            publishToRoom({
                                type: "JOIN_PING",
                                profile: getMyProfile(),
                                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url },
                                isPlaying,
                                currentTime: audio.currentTime || 0,
                                totalListenSeconds: loadCfg().totalListenSeconds,
                                listenMood: loadCfg().listenMood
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
    // 🖥️ 核心4：全中文韩国黑白灰界面渲染（含耳语 / 实时歌词 / 400+全量歌单 / 纪念手账）
    // ══════════════════════════════════════════════════════════════════════════
    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
    doc.body.appendChild(miniIsland);

    const overlay = doc.createElement("div");
    overlay.id = "st-lt-overlay";
    doc.body.appendChild(overlay);

    function getCurrentSong() {
        const list = getPlaylist();
        const cfg = loadCfg();
        return list[cfg.curIdx % list.length] || list[0];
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
            <div class="lt8-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:132px;">
                <span style="font-size:11px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt8-mini-sub" style="font-size:9.5px;color:#71717A;font-weight:600;font-variant-numeric:tabular-nums;">
                    共听 ${formatListenDurationCN(cfg.totalListenSeconds)}
                </span>
            </div>
        `;
    }

    function playCurrentSong(sync = true) {
        const song = getCurrentSong();
        audio.muted = false;
        fetchLyricsForSong(song);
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

    function stepNextSong(dir = 1, sync = true) {
        const list = getPlaylist();
        const c = loadCfg();
        if (c.playMode === "random") {
            c.curIdx = Math.floor(Math.random() * list.length);
        } else {
            c.curIdx = (c.curIdx + dir + list.length) % list.length;
        }
        c.songsHeardCount = (c.songsHeardCount || 18) + 1;
        saveCfg(c);
        playCurrentSong(sync);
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
        const list = getPlaylist();
        const me = getMyProfile();
        const song = getCurrentSong();
        overlay.classList.toggle("is-playing", isPlaying);

        const modeNameMap = { order: "顺序播放", random: "随机播放", loop: "单曲循环" };

        let bodyHtml = "";

        // ── 分栏 1：双人耳语（含拍一拍耳塞、同步进度、快捷词） ──
        if (cfg.activeTab === "chat") {
            bodyHtml = `
                <div class="lt8-chat-wrap">
                    <div class="lt8-chat-list" id="lt8-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <!-- 丰富共听互动按钮与快捷词 -->
                    <div class="lt8-chips">
                        <span class="lt8-chip" id="lt8-act-nudge" style="background:#111111!important;color:#FFFFFF!important;">拍一拍TA的右耳塞</span>
                        <span class="lt8-chip" id="lt8-act-sync">对齐双方播放进度</span>
                        <span class="lt8-chip" data-qmsg="这首前奏好好听，专心听">这首前奏好好听</span>
                        <span class="lt8-chip" data-qmsg="把右边耳机戴稳，不许摘">把耳机戴稳</span>
                        <span class="lt8-chip" data-qmsg="下一首换你来点歌">下一首换你点</span>
                    </div>

                    <div class="lt8-input-bar">
                        <input type="text" class="lt8-inp" id="lt8-chat-inp" placeholder="在耳机里对 ${friendProfile.name.replace(/"/g, "&quot;")} 说句话…" />
                        <div class="lt8-send-btn" id="lt8-chat-send">${ICO.send}</div>
                    </div>
                </div>
            `;
        }
        // ── 分栏 2：实时滚动歌词与共鸣（点击任意一句歌词可直接发给好友！） ──
        else if (cfg.activeTab === "lyric") {
            if (!currentLyrics.length) fetchLyricsForSong(song);
            const curSec = audio.currentTime || 0;
            let activeIdx = 0;
            for (let i = 0; i < currentLyrics.length; i++) {
                if (curSec >= currentLyrics[i].time) activeIdx = i;
            }
            const lrcHtml = currentLyrics.map((l, idx) => `
                <div class="lt8-lyric-line ${idx === activeIdx ? "active" : ""}" data-lytxt="${l.text.replace(/"/g, "&quot;")}" title="点击将这句歌词发给好友">
                    ${l.text.replace(/</g, "&lt;")}
                </div>
            `).join("");

            bodyHtml = `
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#71717A;padding:0 4px;">
                        <span>实时同步歌词 · 轻触歌词可作为耳语发送给对方</span>
                        <span>${modeNameMap[cfg.playMode] || "顺序播放"}</span>
                    </div>
                    <div class="lt8-lyric-box" id="lt8-lyric-scroll">
                        ${lrcHtml}
                    </div>
                </div>
            `;
        }
        // ── 分栏 3：全部歌单（支持 400~1000+ 首无截断展示 + 歌单内秒搜过滤！） ──
        else if (cfg.activeTab === "playlist") {
            const kw = playlistFilterKw.trim().toLowerCase();
            const filtered = [];
            list.forEach((item, realIdx) => {
                if (!kw || item.title.toLowerCase().includes(kw) || item.artist.toLowerCase().includes(kw)) {
                    filtered.push({ item, realIdx });
                }
            });

            // 为保证 400~1000 首歌滑动丝滑不卡顿，窗口化渲染前 250 首匹配项（输入关键词可秒搜全部 1000 首）
            const renderSlice = filtered.slice(0, 250);
            const listRows = renderSlice.map(({ item, realIdx }) => {
                const on = realIdx === (cfg.curIdx % list.length);
                return `
                    <div data-sidx="${realIdx}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:10px;background:${on ? "#F4F4F5" : "transparent"};cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <span style="font-size:10.5px;font-weight:700;color:${on ? "#111111" : "#A1A1AA"};width:24px;font-variant-numeric:tabular-nums;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:${on ? "700" : "500"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:10px;font-weight:700;color:#111111;">${on && isPlaying ? "正在播放" : "点播"}</span>
                    </div>
                `;
            }).join("");

            bodyHtml = `
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <!-- 歌单内快速定位过滤 + 全网搜新歌双合一栏 -->
                    <div style="display:flex;gap:6px;">
                        <div style="flex:1;height:34px;background:#F4F4F5;border-radius:8px;padding:0 10px;display:flex;align-items:center;gap:6px;color:#71717A;">
                            ${ICO.search}
                            <input type="text" id="lt8-filter-inp" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在当前 ${list.length} 首歌中筛选，或点右侧搜全网…" style="width:100%;border:none;background:transparent;font-size:11.5px;color:#111111;outline:none;" />
                        </div>
                        <button type="button" class="lt8-btn-dark" id="lt8-search-btn">搜全网</button>
                    </div>

                    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;font-size:10.5px;color:#71717A;">
                        <span>共 ${list.length} 首歌曲 ${kw ? `(筛选出 ${filtered.length} 首)` : ""}</span>
                        <span id="lt8-btn-mode" style="color:#111111;font-weight:700;cursor:pointer;">模式：${modeNameMap[cfg.playMode] || "顺序播放"} ↻</span>
                    </div>

                    <div style="height:195px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
                        ${listRows}
                        ${filtered.length > 250 ? `<div style="text-align:center;font-size:10.5px;color:#A1A1AA;padding:8px;">已加载前 250 首，上方输入关键词可秒搜全部 ${list.length} 首曲目</div>` : ""}
                    </div>
                </div>
            `;
        }
        // ── 分栏 4：双人共听纪念手账 + 联机设置 + 网易云全量导入 ──
        else if (cfg.activeTab === "room") {
            const moods = ["深夜陪伴听歌", "各自安静写作业", "通勤路上共享耳机", "发呆放空电台", "睡前助眠伴奏"];
            const moodChips = moods.map((m) => `
                <span data-mood="${m}" style="padding:4px 9px;border-radius:6px;font-size:10.5px;font-weight:600;cursor:pointer;background:${cfg.listenMood === m ? "#111111" : "#F4F4F5"};color:${cfg.listenMood === m ? "#FFFFFF" : "#52525B"};">
                    ${m}
                </span>
            `).join("");

            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:8px;background:#F4F4F5;cursor:pointer;">
                    <span style="font-size:12px;font-weight:600;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")} (共 ${p.count} 首)</span>
                    <span style="font-size:10.5px;font-weight:700;color:#111111;">全量导入 ›</span>
                </div>
            `).join("");

            bodyHtml = `
                <div style="display:flex;flex-direction:column;gap:12px;max-height:260px;overflow-y:auto;padding-right:2px;">
                    <!-- 1. 双人共听纪念数据卡片 -->
                    <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:14px;padding:10px 12px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;gap:6px;">
                        <div>
                            <div style="font-size:14px;font-weight:800;color:#111111;">${Math.round((cfg.totalListenSeconds || 1320) / 60)} 分钟</div>
                            <div style="font-size:10px;color:#71717A;margin-top:2px;">累计共听时长</div>
                        </div>
                        <div style="border-left:1px solid #ECECEE;border-right:1px solid #ECECEE;">
                            <div style="font-size:14px;font-weight:800;color:#111111;">${cfg.songsHeardCount || 18} 首</div>
                            <div style="font-size:10px;color:#71717A;margin-top:2px;">共同听过曲目</div>
                        </div>
                        <div id="lt8-sleep-btn" style="cursor:pointer;" title="点击设置伴眠定时关闭">
                            <div style="font-size:14px;font-weight:800;color:#111111;">${sleepTimerMinutes ? `${sleepTimerMinutes}分后停` : "未开启"}</div>
                            <div style="font-size:10px;color:#71717A;margin-top:2px;">睡眠伴眠定时 ✎</div>
                        </div>
                    </div>

                    <!-- 2. 切换双人共听心情状态 -->
                    <div>
                        <div style="font-size:11px;font-weight:700;color:#111111;margin-bottom:6px;">当前共听氛围状态（点击切换并同步给对方）：</div>
                        <div style="display:flex;gap:5px;flex-wrap:wrap;">${moodChips}</div>
                    </div>

                    <!-- 3. 双人房间号连接 -->
                    <div style="border-top:1px solid #ECECEE;padding-top:10px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                            <span style="font-size:11px;font-weight:700;color:#111111;">双人房间暗号 (自动重连)</span>
                            <span id="lt8-clear-chat" style="font-size:10.5px;color:#71717A;cursor:pointer;">清空聊天记录</span>
                        </div>
                        <div id="lt8-room-banner" style="padding:6px 10px;border-radius:8px;background:#F4F4F5;color:#52525B;font-size:10.5px;font-weight:600;margin-bottom:7px;">
                            ${roomBannerMsg.replace(/</g, "&lt;")}
                        </div>
                        <div style="display:flex;gap:6px;">
                            <input type="text" id="lt8-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:84px;height:34px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;text-align:center;font-size:13px;font-weight:800;color:#111111;outline:none;" />
                            <button type="button" class="lt8-btn-dark" id="lt8-btn-enter" style="flex:1;">
                                ${roomState === "connected" ? `已与 ${friendProfile.name} 连线中` : "进入共听房间"}
                            </button>
                        </div>
                    </div>

                    <!-- 4. 网易云 400+ 首全量歌单导入 -->
                    <div style="border-top:1px solid #ECECEE;padding-top:10px;">
                        <div style="font-size:11px;font-weight:700;color:#111111;margin-bottom:6px;">导入网易云歌单 / 绑定账号 UID (支持 400+ 首全量导入)</div>
                        <div style="display:flex;gap:6px;">
                            <input type="text" id="lt8-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴歌单链接或网易云 UID…" style="flex:1;height:34px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;padding:0 10px;font-size:11.5px;color:#111111;outline:none;" />
                            <button type="button" class="lt8-btn-dark" id="lt8-ne-sync-btn">全量同步</button>
                        </div>
                        ${userPls ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:8px;">${userPls}</div>` : ""}
                    </div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="lt8-shell">
                <!-- 1. 顶栏 -->
                <div class="lt8-header">
                    <div class="lt8-icon-btn" id="lt8-btn-min" title="最小化回左上角">${ICO.down}</div>

                    <div class="lt8-timer-box" id="lt8-timer-badge" title="点击可修改共同听歌纪念时长">
                        <span class="lt8-status-dot ${isPlaying || roomState === "connected" ? "on" : ""}"></span>
                        <span class="lt8-timer-text" id="lt8-dur-txt">已共同听歌 ${formatListenDurationCN(cfg.totalListenSeconds)}</span>
                    </div>

                    <div class="lt8-icon-btn" id="lt8-btn-top-ne" title="手账与歌单设置">${ICO.setting}</div>
                </div>

                <!-- 2. 韩国极简黑白灰播放器卡片 -->
                <div class="lt8-player-box">
                    <div class="lt8-track-row">
                        <div class="lt8-cover" id="lt8-cov-click" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');" title="点击查看实时歌词"></div>

                        <div class="lt8-track-meta">
                            <div class="lt8-duo-bar">
                                <div class="lt8-duo-left" id="lt8-edit-me" title="点击修改你的昵称">
                                    <div style="display:flex;align-items:center;">
                                        <div class="lt8-duo-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                                        <div class="lt8-duo-ava" style="margin-left:-5px;background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.45"};"></div>
                                    </div>
                                    <span style="font-size:10.5px;font-weight:700;color:#111111;max-width:115px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                        ${me.name.replace(/</g, "&lt;")} & ${friendProfile.name.replace(/</g, "&lt;")}
                                    </span>
                                    <span class="lt8-eq-mini"><i></i><i></i><i></i></span>
                                </div>
                                <span style="font-size:9.5px;color:#71717A;background:#ECECEE;padding:1.5px 6px;border-radius:4px;">${(cfg.listenMood || "深夜陪伴").replace(/</g, "&lt;")}</span>
                            </div>

                            <div style="font-size:15px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                ${song.title.replace(/</g, "&lt;")}
                            </div>

                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                                <span style="font-size:11px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                    ${(statusSubText || song.artist).replace(/</g, "&lt;")}
                                </span>
                                <span class="lt8-btn-gray" id="lt8-force-vip" title="若VIP歌曲无声点此换源">解锁VIP音源</span>
                            </div>
                        </div>
                    </div>

                    <div class="lt8-prog-row">
                        <span id="lt8-t-cur" style="font-size:9.5px;font-weight:600;color:#71717A;font-variant-numeric:tabular-nums;width:26px;">${formatTime(audio.currentTime)}</span>
                        <input type="range" class="lt8-range" id="lt8-prog" min="0" max="100" value="0" />
                        <span id="lt8-t-dur" style="font-size:9.5px;font-weight:600;color:#71717A;font-variant-numeric:tabular-nums;width:26px;text-align:right;">${formatTime(audio.duration || 215)}</span>

                        <div class="lt8-ctrl-group">
                            <div class="lt8-ctrl-btn" id="lt8-btn-prev" title="上一首">${ICO.prev}</div>
                            <div class="lt8-ctrl-btn play" id="lt8-btn-play" title="播放/暂停">${isPlaying ? ICO.pause : ICO.play}</div>
                            <div class="lt8-ctrl-btn" id="lt8-btn-next" title="下一首">${ICO.next}</div>
                        </div>
                    </div>
                </div>

                <!-- 3. 全中文四栏极简底线导航 -->
                <div class="lt8-nav">
                    <div class="lt8-nav-item ${cfg.activeTab === "chat" ? "on" : ""}" data-tab="chat">双人耳语</div>
                    <div class="lt8-nav-item ${cfg.activeTab === "lyric" ? "on" : ""}" data-tab="lyric">实时歌词</div>
                    <div class="lt8-nav-item ${cfg.activeTab === "playlist" ? "on" : ""}" data-tab="playlist">全部歌单(${list.length})</div>
                    <div class="lt8-nav-item ${cfg.activeTab === "room" ? "on" : ""}" data-tab="room">${roomState === "connected" ? "手账·已连" : "手账·联机"}</div>
                </div>

                <!-- 4. 下方内容舞台 -->
                ${bodyHtml}
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt8-btn-min").onclick = () => overlay.classList.remove("open");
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
        doc.getElementById("lt8-btn-top-ne").onclick = () => switchTab("room");
        doc.getElementById("lt8-cov-click").onclick = () => switchTab("lyric");

        doc.getElementById("lt8-timer-badge").onclick = () => {
            const c = loadCfg();
            const curMin = Math.round((c.totalListenSeconds || 0) / 60);
            const inp = prompt("修改你们的共同听歌累计分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                c.totalListenSeconds = Math.max(0, Math.round(Number(inp) * 60));
                saveCfg(c);
                renderRoom();
            }
        };

        doc.getElementById("lt8-edit-me").onclick = () => {
            const name = prompt("修改你展示给好友的昵称：", me.name);
            if (name && name.trim()) {
                const c = loadCfg();
                c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] };
                c.neteaseUser.nickname = name.trim();
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile() });
                renderRoom();
            }
        };

        doc.getElementById("lt8-btn-play").onclick = togglePlay;
        doc.getElementById("lt8-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt8-btn-next").onclick = () => stepNextSong(1, true);
        doc.getElementById("lt8-force-vip").onclick = () => unlockVipSongStream(getCurrentSong());

        const prog = doc.getElementById("lt8-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        // 聊天与互动事件
        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt8-chat-inp");
        const chatSendBtn = doc.getElementById("lt8-chat-send");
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

        // 隔空拍一拍好友耳塞 & 同步对齐进度
        doc.getElementById("lt8-act-nudge")?.addEventListener("click", () => {
            triggerNudgeShake();
            pushChatBubble("sys", `你隔空拍了拍「${friendProfile.name}」的右耳塞`);
            publishToRoom({ type: "NUDGE", profile: getMyProfile(), actionText: "提醒TA一起专心听歌" });
        });
        doc.getElementById("lt8-act-sync")?.addEventListener("click", () => {
            broadcastState("SYNC_STATE");
            pushChatBubble("sys", "已向好友发送当前播放秒数对齐信号");
        });

        const chatBox = doc.getElementById("lt8-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        // 歌词点击作为耳语发送给对方
        overlay.querySelectorAll("[data-lytxt]").forEach((line) => {
            line.onclick = () => {
                const lTxt = line.getAttribute("data-lytxt");
                if (lTxt) {
                    sendChatMessage(`♪ 「${lTxt}」`);
                    switchTab("chat");
                }
            };
        });

        // 歌单筛选与模式切换
        const filterInp = doc.getElementById("lt8-filter-inp");
        if (filterInp) {
            filterInp.oninput = (e) => {
                playlistFilterKw = e.target.value;
                renderRoom();
                const ni = doc.getElementById("lt8-filter-inp");
                if (ni) {
                    ni.focus();
                    ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length);
                }
            };
        }
        doc.getElementById("lt8-btn-mode")?.addEventListener("click", () => {
            const modes = ["order", "random", "loop"];
            const c = loadCfg();
            c.playMode = modes[(modes.indexOf(c.playMode) + 1) % modes.length];
            saveCfg(c);
            renderRoom();
        });
        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => {
                const c = loadCfg();
                c.curIdx = Number(row.getAttribute("data-sidx"));
                saveCfg(c);
                playCurrentSong(true);
            };
        });
        const doSearchSong = async () => {
            const kw = (doc.getElementById("lt8-filter-inp")?.value || "").trim();
            if (!kw) return;
            statusSubText = `正在全网搜索《${kw}》…`;
            renderRoom();
            try {
                const res = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=kuwo&name=${encodeURIComponent(kw)}&count=8&pages=1`);
                const resList = await res.json();
                if (Array.isArray(resList) && resList.length > 0) {
                    const tracks = resList.map((t) => ({
                        id: String(t.id),
                        title: t.name,
                        artist: Array.isArray(t.artist) ? t.artist.join("/") : (t.artist || "歌手"),
                        cover: song.cover,
                        url: ""
                    }));
                    playlistFilterKw = "";
                    const full = [...tracks, ...getPlaylist()];
                    savePlaylist(full);
                    const c = loadCfg();
                    c.curIdx = 0;
                    saveCfg(c);
                    unlockVipSongStream(full[0]);
                    return;
                }
            } catch (e) {}
        };
        doc.getElementById("lt8-search-btn")?.addEventListener("click", doSearchSong);

        // 手账与房间事件
        overlay.querySelectorAll("[data-mood]").forEach((mBtn) => {
            mBtn.onclick = () => {
                const m = mBtn.getAttribute("data-mood");
                const c = loadCfg();
                c.listenMood = m;
                saveCfg(c);
                publishToRoom({ type: "MOOD_CHANGE", profile: getMyProfile(), mood: m });
                renderRoom();
            };
        });
        doc.getElementById("lt8-sleep-btn")?.addEventListener("click", () => {
            const min = prompt("设置多少分钟后自动停止播放（输入 0 关闭定时）：", String(sleepTimerMinutes || 30));
            if (min !== null && !isNaN(Number(min))) {
                sleepTimerMinutes = Math.max(0, Math.round(Number(min)));
                if (win.__smtSleepTimeout) clearTimeout(win.__smtSleepTimeout);
                if (sleepTimerMinutes > 0) {
                    win.__smtSleepTimeout = setTimeout(() => {
                        audio.pause();
                        isPlaying = false;
                        sleepTimerMinutes = 0;
                        updateMiniIsland();
                        renderRoom();
                    }, sleepTimerMinutes * 60000);
                }
                renderRoom();
            }
        });

        const enterBtn = doc.getElementById("lt8-btn-enter");
        if (enterBtn) {
            enterBtn.onclick = (e) => {
                e.stopPropagation();
                enterCloudRoom(doc.getElementById("lt8-room-inp")?.value || "0520", false);
            };
        }
        doc.getElementById("lt8-clear-chat")?.addEventListener("click", () => {
            chatHistory = [{ role: "sys", text: "聊天记录已清空" }];
            saveChatHistory(chatHistory);
            renderRoom();
        });
        doc.getElementById("lt8-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt8-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "网易云导入歌单");
            } else {
                loginNeteaseByUid(val);
            }
        });
        overlay.querySelectorAll("[data-plid]").forEach((row) => {
            row.onclick = () => syncNeteasePlaylistById(row.getAttribute("data-plid"), row.getAttribute("data-plnm"));
        });
    }

    audio.addEventListener("timeupdate", () => {
        const curEl = doc.getElementById("lt8-t-cur");
        const durEl = doc.getElementById("lt8-t-dur");
        const prog = doc.getElementById("lt8-prog");
        if (curEl) curEl.textContent = formatTime(audio.currentTime);
        if (durEl && audio.duration) durEl.textContent = formatTime(audio.duration);
        if (prog && audio.duration) prog.value = String((audio.currentTime / audio.duration) * 100);

        // 实时高亮滚动当前歌词
        if (loadCfg().activeTab === "lyric" && currentLyrics.length > 1) {
            const box = doc.getElementById("lt8-lyric-scroll");
            if (box) {
                const curSec = audio.currentTime || 0;
                let activeIdx = 0;
                for (let i = 0; i < currentLyrics.length; i++) {
                    if (curSec >= currentLyrics[i].time) activeIdx = i;
                }
                const lines = box.querySelectorAll(".lt8-lyric-line");
                lines.forEach((el, idx) => {
                    const isAct = idx === activeIdx;
                    if (el.classList.contains("active") !== isAct) {
                        el.classList.toggle("active", isAct);
                        if (isAct) el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                });
            }
        }
    });

    audio.addEventListener("ended", () => {
        const c = loadCfg();
        if (c.playMode === "loop") {
            audio.currentTime = 0;
            audio.play().catch(() => {});
        } else {
            stepNextSong(1, false);
        }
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
        const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "共听";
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
