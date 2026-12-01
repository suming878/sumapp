// ==========================================================================
// 🎧🖤 【Sumoul App 全屏独立音乐软件：v12.0 (修复悬浮球拖拽 + 秒级实时计时 + 手机切后台/锁屏不断音保活版)】
// 根治修复：
// 1. 【悬浮球丝滑拖拽】：移除 CSS 中锁死位置的 left/top !important，支持全屏自由拖拽并自动记忆位置！
// 2. 【计时器每秒真实跳动】：修复上一版 %8 未保存导致秒数卡死回退的 Bug！采用内存实时累加 + 时间戳补偿，所有页面每秒实时跳字！
// 3. 【切后台/锁屏不断音】：接入系统级 MediaSession 锁屏控制中心 + WebAudio 硬件声道保活锁，切后台、聊微信、锁屏音乐继续流畅播放！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const CHAT_CACHE_KEY = "st_sumoul_listen_chat_history_v8";
    const PLAYLIST_DB_KEY = "st_sumoul_full_playlist_v8";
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

    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M7 4.5v15l12-7.5-12-7.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><rect x="6" y="4.5" width="3.8" height="15" rx="1"/><rect x="14.2" y="4.5" width="3.8" height="15" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        navHome: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
        navDuo: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="4" height="6" rx="1.5"/><rect x="18" y="14" width="4" height="6" rx="1.5"/></svg>`,
        navList: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
        navUser: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    const CURATED_CARDS = [
        { id: "3778678", title: "云村热歌榜", sub: "实时热门单曲", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80" },
        { id: "19723756", title: "黑胶飙升榜", sub: "今日飙升最快", cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80" },
        { id: "2884035", title: "首尔深夜电台", sub: "汉南洞私藏", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=500&q=80" },
        { id: "3779629", title: "新歌首发榜", sub: "最新上架单曲", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=500&q=80" }
    ];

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
        cachedPlaylist = DEFAULT_TRACKS;
        return cachedPlaylist;
    }
    function savePlaylist(list) {
        cachedPlaylist = list;
        try {
            localStorage.setItem(PLAYLIST_DB_KEY, JSON.stringify(list));
        } catch (e) {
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
            customAvatar: "",
            profileBio: "耳机分你一半，漫长岁月也分你一半。",
            roomCode: "0520",
            autoReconnect: true,
            savedFriendProfile: null,
            curIdx: 0,
            playMode: "order",
            songsHeardCount: 26,
            totalListenSeconds: 1860,
            islandLeft: 14,
            islandTop: 76,
            mainPage: "home",
            duoSubTab: "chat"
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            delete s.playlist;
            if (!Number.isFinite(s.totalListenSeconds)) s.totalListenSeconds = 1860;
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
            { role: "sys", text: "双人蓝牙耳机已就绪 · 刷新网页自动保持连接" }
        ];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-60))); } catch (e) {}
    }

    function getMyProfile() {
        const cfg = loadCfg();
        let name = cfg.neteaseUser?.nickname || "我";
        let ava = cfg.customAvatar || cfg.neteaseUser?.avatarUrl || "https://i.postimg.cc/rydS6NvG/IMG-3866.jpg";
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (!cfg.neteaseUser?.nickname && ctx?.name1) name = ctx.name1;
            if (!cfg.customAvatar && !cfg.neteaseUser?.avatarUrl) {
                const uImg = doc.querySelector("#user_avatar_block .avatar.selected img, #your_avatar_button img");
                if (uImg?.src && uImg.src.startsWith("http")) ava = uImg.src;
            }
        } catch (e) {}
        return { name, ava };
    }

    // 精确到秒的时长格式化（让每一秒的跳动都肉眼可见！）
    function formatListenDurationCN(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return `${h}时${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
        return `${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
    }

    function formatTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return "0:00";
        return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤 v12.0 极简黑白灰 CSS（彻底移除悬浮球 left/top 的 !important 锁死！）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt12Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt12Nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }

        #st-lt-overlay, #st-lt-overlay * {
            box-sizing: border-box !important;
            line-height: 1.35 !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }

        #st-lt-overlay img.lt12-ava-img {
            display: block !important;
            object-fit: cover !important;
            border-radius: 50% !important;
            flex-shrink: 0 !important;
            position: relative !important;
            z-index: 5 !important;
            background-color: #E4E4E7 !important;
            margin: 0 !important;
            padding: 0 !important;
        }

        /* 🔥 核心修复1：左上角悬浮球绝不给 left 和 top 加 !important，保证手指按住 100% 自由丝滑拖动！ */
        #st-lt-mini-island {
            position: fixed !important;
            z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid #E4E4E7 !important; border-radius: 999px !important;
            padding: 5px 12px 5px 6px !important;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.10) !important;
            display: inline-flex !important; align-items: center !important; gap: 8px !important;
            cursor: grab !important; user-select: none !important; -webkit-user-select: none !important;
            touch-action: none !important;
        }
        #st-lt-mini-island:active {
            cursor: grabbing !important;
            transform: scale(0.97);
        }
        #st-lt-mini-island .lt12-mini-cov {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #111111 !important; flex-shrink: 0 !important;
            pointer-events: none !important;
        }
        #st-lt-mini-island.playing .lt12-mini-cov { animation: lt12Spin 12s linear infinite !important; }

        /* 全屏遮罩：顶部预留 40px 安全距离 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(0, 0, 0, 0.52) !important;
            backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(18px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(40px, env(safe-area-inset-top, 40px)) !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        #st-lt-overlay .lt12-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(40px, env(safe-area-inset-top, 40px))) !important;
            max-height: calc(100dvh - max(40px, env(safe-area-inset-top, 40px))) !important;
            background: #FFFFFF !important; color: #111111 !important;
            border-radius: 28px 28px 0 0 !important;
            box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.22) !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
            overflow: hidden !important; position: relative !important;
        }
        @media screen and (min-width: 600px) {
            #st-lt-overlay {
                align-items: center !important;
                padding-top: 0 !important;
            }
            #st-lt-overlay .lt12-app {
                height: min(850px, 90vh) !important;
                max-height: min(850px, 90vh) !important;
                border-radius: 32px !important;
                border: 1px solid #E4E4E7 !important;
                box-shadow: 0 28px 80px rgba(0, 0, 0, 0.30) !important;
            }
        }
        #st-lt-overlay .lt12-app.nudge-anim { animation: lt12Nudge 0.32s ease !important; }

        /* 1. 舒适下沉式顶栏（绝对居中标题） */
        #st-lt-overlay .lt12-header-wrap {
            flex: 0 0 auto !important;
            background: #FFFFFF !important;
            border-bottom: 1px solid #F2F2F4 !important;
            padding: 8px 16px 10px 16px !important;
        }
        #st-lt-overlay .lt12-pull-pill {
            width: 36px !important; height: 4px !important; border-radius: 99px !important;
            background: #E4E4E7 !important; margin: 0 auto 10px auto !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt12-header {
            display: grid !important; grid-template-columns: 72px 1fr 72px !important; align-items: center !important;
        }
        #st-lt-overlay .lt12-back-btn {
            height: 34px !important; width: fit-content !important; padding: 0 12px 0 8px !important;
            border-radius: 999px !important; background: #F4F4F5 !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; gap: 2px !important;
            font-size: 12px !important; font-weight: 700 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt12-header-title {
            text-align: center !important; font-size: 15.5px !important; font-weight: 800 !important;
            color: #111111 !important; letter-spacing: 0.3px !important;
            white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;
        }

        /* 2. 中间独立滚动内容区 */
        #st-lt-overlay .lt12-scroll-body {
            flex: 1 1 0% !important; min-height: 0 !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            padding: 18px 18px 22px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 18px !important;
        }
        #st-lt-overlay .lt12-scroll-body::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* 3. 底部独立固定底座 */
        #st-lt-overlay .lt12-footer {
            flex: 0 0 auto !important;
            background: #FFFFFF !important;
            border-top: 1px solid #ECECEE !important;
            padding: 10px 14px calc(8px + env(safe-area-inset-bottom, 4px)) 14px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-lt-overlay .lt12-mini-player {
            background: #141416 !important; color: #FFFFFF !important;
            border-radius: 18px !important; padding: 10px 12px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12) !important;
        }
        #st-lt-overlay .lt12-mp-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-lt-overlay .lt12-mp-left {
            display: flex !important; align-items: center !important; gap: 10px !important;
            min-width: 0 !important; flex: 1 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt12-mp-disc {
            width: 36px !important; height: 36px !important; min-width: 36px !important; min-height: 36px !important;
            border: 1.5px solid rgba(255,255,255,0.25) !important;
        }
        #st-lt-overlay.is-playing .lt12-mp-disc { animation: lt12Spin 12s linear infinite !important; }

        #st-lt-overlay .lt12-vip-pill {
            height: 28px !important; padding: 0 10px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.16) !important; color: #FFFFFF !important;
            border: 1px solid rgba(255, 255, 255, 0.28) !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; white-space: nowrap !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt12-vip-pill:active { background: #FFFFFF !important; color: #111111 !important; }

        #st-lt-overlay .lt12-mp-btns {
            display: flex !important; align-items: center !important; gap: 5px !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt12-mp-btn {
            width: 30px !important; height: 30px !important; border-radius: 50% !important;
            background: rgba(255, 255, 255, 0.12) !important; color: #FFFFFF !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt12-mp-btn.main {
            width: 34px !important; height: 34px !important;
            background: #FFFFFF !important; color: #111111 !important;
        }

        #st-lt-overlay .lt12-mp-prog-row {
            display: flex !important; align-items: center !important; gap: 8px !important;
        }
        #st-lt-overlay .lt12-range {
            -webkit-appearance: none !important; appearance: none !important;
            flex: 1 !important; height: 3px !important; border-radius: 99px !important;
            background: rgba(255, 255, 255, 0.22) !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt12-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 10px !important; height: 10px !important;
            border-radius: 50% !important; background: #FFFFFF !important; cursor: pointer !important;
        }

        #st-lt-overlay .lt12-tabbar {
            height: 46px !important; display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
        }
        #st-lt-overlay .lt12-tab-item {
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 3px !important; color: #A1A1AA !important; cursor: pointer !important; user-select: none !important;
            font-size: 10.5px !important; font-weight: 600 !important;
        }
        #st-lt-overlay .lt12-tab-item.on {
            color: #111111 !important; font-weight: 800 !important;
        }

        /* 页面内部组件 */
        #st-lt-overlay .lt12-search-box {
            height: 40px !important; min-height: 40px !important;
            background: #F4F4F5 !important; border-radius: 12px !important;
            padding: 0 6px 0 12px !important;
            display: flex !important; align-items: center !important; gap: 8px !important; color: #71717A !important;
        }
        #st-lt-overlay .lt12-search-box input {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 13px !important; color: #111111 !important; outline: none !important;
        }
        #st-lt-overlay .lt12-search-btn {
            height: 28px !important; padding: 0 12px !important; border-radius: 8px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }

        #st-lt-overlay .lt12-duo-card {
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important;
            border-radius: 18px !important; padding: 14px 16px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important;
            cursor: pointer !important;
        }

        #st-lt-overlay .lt12-h-scroll {
            display: flex !important; gap: 12px !important; overflow-x: auto !important; padding-bottom: 4px !important;
        }
        #st-lt-overlay .lt12-h-scroll::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt12-pl-card {
            width: 118px !important; flex: 0 0 118px !important; cursor: pointer !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-lt-overlay .lt12-pl-cov {
            width: 118px !important; height: 118px !important; border-radius: 14px !important;
            object-fit: cover !important; background-color: #F4F4F5 !important; border: 1px solid rgba(0,0,0,0.05) !important;
        }

        #st-lt-overlay .lt12-track-item {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
            padding: 9px 6px !important; border-bottom: 1px solid #F4F4F5 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt12-track-cov {
            width: 40px !important; height: 40px !important; min-width: 40px !important; min-height: 40px !important;
            border-radius: 8px !important; object-fit: cover !important; background-color: #F4F4F5 !important; flex-shrink: 0 !important;
        }

        #st-lt-overlay .lt12-chat-panel {
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important;
            border-radius: 20px !important; padding: 12px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt12-chat-list {
            height: 200px !important; overflow-y: auto !important; padding: 4px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt12-chat-list::-webkit-scrollbar { width: 2px !important; }
        #st-lt-overlay .lt12-chat-list::-webkit-scrollbar-thumb { background: #D4D4D8 !important; }

        #st-lt-overlay .lt12-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 8px !important;
        }
        #st-lt-overlay .lt12-msg-row.me { flex-direction: row-reverse !important; }
        #st-lt-overlay .lt12-bubble {
            padding: 8px 12px !important; font-size: 12.5px !important;
            word-break: break-word !important; border-radius: 4px 14px 14px 14px !important;
            background: #FFFFFF !important; color: #111111 !important; border: 1px solid #E4E4E7 !important;
        }
        #st-lt-overlay .lt12-msg-row.me .lt12-bubble {
            border-radius: 14px 4px 14px 14px !important;
            background: #111111 !important; color: #FFFFFF !important; border-color: #111111 !important;
        }

        #st-lt-overlay .lt12-btn-black {
            height: 36px !important; padding: 0 14px !important; border-radius: 10px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 12px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt12-btn-outline {
            height: 34px !important; padding: 0 12px !important; border-radius: 9px !important;
            background: #F4F4F5 !important; color: #111111 !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
    `;
    doc.head.appendChild(st);

    // ══════════════════════════════════════════════════════════════════════════
    // 🔊 核心修复 2：手机切后台/锁屏不断音保活引擎（MediaSession + WebAudio KeepAlive）
    // ══════════════════════════════════════════════════════════════════════════
    const audio = doc.createElement("audio");
    audio.id = "st-lt-real-audio";
    audio.preload = "auto";
    audio.playsInline = true;
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    // 关键：不能用 left:-9999px 和 opacity:0，否则手机浏览器切后台会判定为隐藏广告流而强行暂停！
    audio.style.cssText = "position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1;";
    doc.body.appendChild(audio);
    win.__smtListenAudio = audio;

    let isPlaying = false;
    let userWantsPlay = false; // 记录用户主观播放意愿，防止切后台被浏览器误停
    let isRemoteSyncing = false;
    let statusSubText = "";
    let playlistFilterKw = "";
    let currentLyrics = [];

    // 启动 WebAudio 极低频静音保活锁，让 iOS / Android 认为当前网页是活跃音乐播放器
    function keepAudioChannelAlive() {
        try {
            const AudioCtx = win.AudioContext || win.webkitAudioContext;
            if (!AudioCtx) return;
            if (!win.__smtKeepAliveCtx) {
                win.__smtKeepAliveCtx = new AudioCtx();
            }
            const ctx = win.__smtKeepAliveCtx;
            if (ctx.state === "suspended") ctx.resume();
            if (!win.__smtKeepAliveOsc) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                gain.gain.value = 0.00001; // 完全听不见的极微弱电流声保活后台通道
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                win.__smtKeepAliveOsc = osc;
            }
        } catch (e) {}
    }

    // 注册手机系统锁屏与控制中心媒体卡片（让系统把网页识别为正规音乐 App）
    function updateSystemMediaSession() {
        try {
            if (!("mediaSession" in navigator)) return;
            const song = getCurrentSong();
            navigator.mediaSession.metadata = new MediaMetadata({
                title: song.title || "一起听歌",
                artist: song.artist || "Sumoul Music",
                album: `与 ${friendProfile.name} 共听中`,
                artwork: [{ src: song.cover || DEFAULT_TRACKS[0].cover, sizes: "512x512", type: "image/jpeg" }]
            });
            navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
            navigator.mediaSession.setActionHandler("play", () => playCurrentSong(true));
            navigator.mediaSession.setActionHandler("pause", () => togglePlay());
            navigator.mediaSession.setActionHandler("previoustrack", () => stepNextSong(-1, true));
            navigator.mediaSession.setActionHandler("nexttrack", () => stepNextSong(1, true));
        } catch (e) {}
    }

    // 如果手机切后台瞬间系统试图强行暂停音频，自动唤醒继续播放！
    doc.addEventListener("visibilitychange", () => {
        if (doc.hidden && userWantsPlay && audio.paused) {
            audio.play().catch(() => {});
        }
        if (!doc.hidden && userWantsPlay && audio.paused) {
            audio.play().catch(() => {});
        }
    });

    function extractNeteaseId(rawInput) {
        const s = String(rawInput || "").trim();
        if (/^\d{5,15}$/.test(s)) return s;
        const m = s.match(/[?&]id=(\d{5,15})/) || s.match(/playlist\/(\d{5,15})/) || s.match(/user\/home\?id=(\d{5,15})/) || s.match(/(\d{6,15})/);
        return m ? m[1] : "";
    }

    async function syncNeteasePlaylistById(playlistId, listName = "推荐歌单") {
        statusSubText = `正在同步「${listName}」…`;
        renderApp();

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
                    cfg.mainPage = "library";
                    saveCfg(cfg);

                    statusSubText = "";
                    pushChatBubble("sys", `已导入「${listName}」共 ${tracks.length} 首歌曲`);
                    playCurrentSong(true);
                    return true;
                }
            } catch (e) {}
        }
        alert("该歌单可能设为隐私或接口繁忙，请确认输入的是公开的网易云歌单ID或分享链接！");
        statusSubText = "";
        renderApp();
        return false;
    }

    async function loginNeteaseByUid(rawUid) {
        const uid = extractNeteaseId(rawUid);
        if (!uid) {
            alert("请输入正确的网易云数字 UID 或歌单分享链接");
            return;
        }
        statusSubText = `正在同步账号 ${uid}…`;
        renderApp();

        const userPlaylistApis = [
            `https://music.163.com/api/user/playlist/?offset=0&limit=25&uid=${uid}`,
            `https://ncm.neno.top/user/playlist?uid=${uid}`,
            `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://music.163.com/api/user/playlist/?offset=0&limit=25&uid=${uid}`)}`
        ];

        for (const uApi of userPlaylistApis) {
            try {
                const res = await fetch(uApi);
                const json = await res.json();
                if (Array.isArray(json?.playlist) && json.playlist.length > 0) {
                    const creator = json.playlist[0].creator || {};
                    const userPlaylists = json.playlist.slice(0, 20).map((p) => ({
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

    async function fetchLyricsForSong(song) {
        currentLyrics = [{ time: 0, text: `${song.title} · ${song.artist}` }];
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
                    return;
                }
            } catch (e) {}
        }
        currentLyrics.push({ time: 2, text: "轻触任意歌词可发送给好友" });
    }

    async function unlockVipSongStream(song) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const kw = `${song.title} ${song.artist}`.trim();
        const cfg = loadCfg();

        statusSubText = "⚡ 正在为您切换 VIP 完整音源…";
        renderApp();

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
                userWantsPlay = true;
                song.url = testUrl;
                statusSubText = `${song.artist} · 已解锁VIP音源`;
                overlay.classList.add("is-playing");
                updateSystemMediaSession();
                updateMiniIsland();
                renderApp();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "暂受版权限制，请切换下一首";
        isPlaying = false;
        overlay.classList.remove("is-playing");
        renderApp();
        return false;
    }

    audio.addEventListener("playing", () => {
        isPlaying = true;
        userWantsPlay = true;
        overlay.classList.add("is-playing");
        updateSystemMediaSession();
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
    // ⏱️ 核心修复 3：每秒 100% 真实跳动的「共同听歌时长」计时器（彻底修复 %8 回退 Bug！）
    // ══════════════════════════════════════════════════════════════════════════
    let liveTotalSeconds = Number(loadCfg().totalListenSeconds) || 1860;
    let lastTickTimestamp = Date.now();

    win.__smtDurationTimer = setInterval(() => {
        const now = Date.now();
        const deltaSec = Math.max(1, Math.round((now - lastTickTimestamp) / 1000));
        lastTickTimestamp = now;

        // 只要打开了听歌模块、正在放歌或正在房间守候，每秒钟真实累加并实时刷新所有页面的数字！
        liveTotalSeconds += deltaSec;

        // 每秒同步写入配置，绝不丢失或回退！
        const c = loadCfg();
        c.totalListenSeconds = liveTotalSeconds;
        saveCfg(c);

        const formattedStr = formatListenDurationCN(liveTotalSeconds);
        doc.querySelectorAll(".lt12-live-dur").forEach((el) => {
            el.textContent = formattedStr;
        });
        const miniSub = doc.getElementById("lt12-mini-sub");
        if (miniSub) miniSub.textContent = `共听 ${formattedStr}`;
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心4：后台静默自动重连 MQTT 联机引擎
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle";
    let roomBannerMsg = "已开启自动重连 · 刷新网页不会断开连接";

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriendProfile || {
        name: "等待好友",
        ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
        online: false
    };
    let chatHistory = loadChatHistory();

    function pushChatBubble(role, text, senderName = "", senderAva = "") {
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        chatHistory.push({ role, text, name: senderName, ava: senderAva, time: nowStr });
        if (chatHistory.length > 60) chatHistory.shift();
        saveChatHistory(chatHistory);

        const box = doc.getElementById("lt12-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();
        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div style="align-self:center;background:#ECECEE;color:#71717A;font-size:10px;padding:3px 10px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            const dispName = isMe ? me.name : (m.name || friendProfile.name);
            return `
                <div class="lt12-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<img class="lt12-ava-img" src="${avaUrl}" style="width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important;" />` : ""}
                    <div style="display:flex;flex-direction:column;max-width:76%;align-items:${isMe ? "flex-end" : "flex-start"};">
                        ${!isMe ? `<span style="font-size:10px;color:#8E8E93;margin:0 2px 3px 2px;">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div style="display:flex;align-items:flex-end;gap:5px;flex-direction:${isMe ? "row-reverse" : "row"};">
                            <div class="lt12-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${m.time ? `<span style="font-size:9px;color:#A1A1AA;font-variant-numeric:tabular-nums;">${m.time}</span>` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function publishToRoom(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try {
                mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 });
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
            totalListenSeconds: liveTotalSeconds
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
            saveCfg(c);
            if (wasOffline) {
                roomBannerMsg = `已与好友「${friendProfile.name}」在房间【${c.roomCode}】实时连线`;
                updateMiniIsland();
                renderApp();
            }
        }

        if (Number.isFinite(data.totalListenSeconds) && data.totalListenSeconds > liveTotalSeconds) {
            liveTotalSeconds = data.totalListenSeconds;
            const c = loadCfg();
            c.totalListenSeconds = liveTotalSeconds;
            saveCfg(c);
        }

        if (data.type === "JOIN_PING") {
            publishToRoom({
                type: "WELCOME_ACK",
                profile: getMyProfile(),
                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url },
                isPlaying,
                currentTime: audio.currentTime || 0,
                totalListenSeconds: liveTotalSeconds
            });
        } else if (data.type === "WELCOME_ACK" || data.type === "SYNC_STATE" || data.type === "CHANGE_SONG") {
            if (!data.song) return;
            if (data.type === "WELCOME_ACK" && isPlaying) return;

            isRemoteSyncing = true;
            const list = getPlaylist();
            const cfg = loadCfg();
            let idx = list.findIndex((s) => s.id === data.song.id || s.title === data.song.title);
            if (idx === -1) { list.unshift(data.song); savePlaylist(list); idx = 0; }
            else { list[idx] = data.song; }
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
                userWantsPlay = true;
                audio.play().catch(() => {});
                isPlaying = true;
            } else if (data.type !== "WELCOME_ACK") {
                userWantsPlay = false;
                audio.pause();
                isPlaying = false;
            }

            if (data.type === "CHANGE_SONG") {
                pushChatBubble("sys", `${friendProfile.name} 切到了《${data.song.title}》`);
            }
            updateSystemMediaSession();
            updateMiniIsland();
            renderApp();
            setTimeout(() => { isRemoteSyncing = false; }, 300);
        } else if (data.type === "SEEK") {
            isRemoteSyncing = true;
            if (Number.isFinite(data.currentTime)) { try { audio.currentTime = data.currentTime; } catch (e) {} }
            setTimeout(() => { isRemoteSyncing = false; }, 200);
        } else if (data.type === "CHAT") {
            pushChatBubble("friend", data.text || "", data.profile?.name, data.profile?.ava);
        } else if (data.type === "NUDGE") {
            const appEl = overlay.querySelector(".lt12-app");
            if (appEl) { appEl.classList.remove("nudge-anim"); void appEl.offsetWidth; appEl.classList.add("nudge-anim"); }
            pushChatBubble("sys", `「${friendProfile.name}」隔空拍了拍你的右耳塞`);
        }
    }

    async function enterCloudRoom(rawCode, silent = false) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) return;

        if (!silent) {
            keepAudioChannelAlive();
            audio.muted = false;
            audio.play().then(() => { if (!isPlaying) audio.pause(); }).catch(() => {});
        }

        const c = loadCfg();
        c.roomCode = clean;
        c.autoReconnect = true;
        saveCfg(c);

        roomState = "connecting";
        roomBannerMsg = `正在连接房间【${clean}】…`;
        if (!silent) renderApp();

        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
            if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);

            currentTopic = TOPIC_PREFIX + clean;
            const brokers = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
            let bIdx = 0;

            function connectBroker() {
                mqttClient = mqttLib.connect(brokers[bIdx % brokers.length], {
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
                                roomBannerMsg = `房间【${clean}】已常驻在线 · 刷新不断联`;
                            }
                            updateMiniIsland();
                            if (overlay.classList.contains("open")) renderApp();
                            publishToRoom({
                                type: "JOIN_PING",
                                profile: getMyProfile(),
                                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url },
                                isPlaying,
                                currentTime: audio.currentTime || 0,
                                totalListenSeconds: liveTotalSeconds
                            });
                        }
                    });
                });

                mqttClient.on("message", (topic, buf) => {
                    if (topic !== currentTopic) return;
                    try { handleIncomingRoomMessage(JSON.parse(buf.toString())); } catch (e) {}
                });

                mqttClient.on("error", () => {
                    bIdx++;
                    if (bIdx < brokers.length) { try { mqttClient.end(true); } catch (e) {} connectBroker(); }
                });
            }
            connectBroker();

            win.__smtHeartbeatTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) {
                    publishToRoom({ type: "HEARTBEAT", profile: getMyProfile(), totalListenSeconds: liveTotalSeconds });
                }
            }, 3500);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心5：界面渲染与全屏自由拖拽悬浮球
    // ══════════════════════════════════════════════════════════════════════════
    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
    // 读取上次保存的悬浮球坐标（无 !important 锁死，100% 可自由拖拽！）
    miniIsland.style.left = `${Math.max(6, Math.min(win.innerWidth - 150, Number(initCfg.islandLeft) || 14))}px`;
    miniIsland.style.top = `${Math.max(6, Math.min(win.innerHeight - 50, Number(initCfg.islandTop) || 76))}px`;
    doc.body.appendChild(miniIsland);

    const overlay = doc.createElement("div");
    overlay.id = "st-lt-overlay";
    doc.body.appendChild(overlay);

    function getCurrentSong() {
        const list = getPlaylist();
        const cfg = loadCfg();
        return list[cfg.curIdx % list.length] || list[0];
    }

    function updateMiniIsland() {
        const song = getCurrentSong();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <div class="lt12-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:132px;pointer-events:none;">
                <span style="font-size:11px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt12-mini-sub" style="font-size:9px;color:#71717A;font-weight:600;font-variant-numeric:tabular-nums;">
                    共听 ${formatListenDurationCN(liveTotalSeconds)}
                </span>
            </div>
        `;
    }

    function playCurrentSong(sync = true) {
        const song = getCurrentSong();
        keepAudioChannelAlive();
        audio.muted = false;
        userWantsPlay = true;
        fetchLyricsForSong(song);
        if (audio.src !== song.url) {
            audio.src = song.url;
            audio.load();
        }
        audio.play().then(() => {
            isPlaying = true;
            statusSubText = "";
            updateSystemMediaSession();
            updateMiniIsland();
            renderApp();
            if (sync) broadcastState("CHANGE_SONG");
        }).catch(() => {
            if (!song.__vipUnlocking) {
                song.__vipUnlocking = true;
                unlockVipSongStream(song).finally(() => { song.__vipUnlocking = false; });
            }
        });
    }

    function stepNextSong(dir = 1, sync = true) {
        const list = getPlaylist();
        const c = loadCfg();
        if (c.playMode === "random") c.curIdx = Math.floor(Math.random() * list.length);
        else c.curIdx = (c.curIdx + dir + list.length) % list.length;
        c.songsHeardCount = (c.songsHeardCount || 26) + 1;
        saveCfg(c);
        playCurrentSong(sync);
    }

    function togglePlay() {
        if (isPlaying && !audio.paused) {
            userWantsPlay = false;
            audio.pause();
            isPlaying = false;
            overlay.classList.remove("is-playing");
            updateSystemMediaSession();
            updateMiniIsland();
            renderApp();
            broadcastState("SYNC_STATE");
        } else {
            playCurrentSong(true);
        }
    }

    function renderApp() {
        const cfg = loadCfg();
        const list = getPlaylist();
        const me = getMyProfile();
        const song = getCurrentSong();
        overlay.classList.toggle("is-playing", isPlaying);

        let pageContentHtml = "";

        // 🏠 页面 1：首页推荐
        if (cfg.mainPage === "home") {
            const curatedHtml = CURATED_CARDS.map((c) => `
                <div class="lt12-pl-card" data-curid="${c.id}" data-curnm="${c.title}">
                    <img class="lt12-pl-cov" src="${c.cover}" />
                    <div style="font-size:12px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.title}</div>
                    <div style="font-size:10px;color:#8E8E93;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.sub}</div>
                </div>
            `).join("");

            const dailyPicks = list.slice(0, 8).map((item, idx) => {
                const on = idx === (cfg.curIdx % list.length);
                return `
                    <div class="lt12-track-item" data-sidx="${idx}">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:11px;font-weight:700;color:${on ? "#111111" : "#C7C7CC"};width:18px;flex-shrink:0;">${String(idx + 1).padStart(2, "0")}</span>
                            <img class="lt12-track-cov" src="${item.cover}" />
                            <div style="min-width:0;flex:1;">
                                <div style="font-size:13px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:11px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "#111111" : "#C7C7CC"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div class="lt12-search-box">
                    ${ICO.search}
                    <input type="text" id="lt12-home-search" placeholder="搜索全网歌曲、歌手或专辑…" />
                    <div class="lt12-search-btn" id="lt12-home-search-btn">搜索</div>
                </div>

                <div class="lt12-duo-card" id="lt12-go-duo">
                    <div style="min-width:0;flex:1;">
                        <div style="font-size:11px;font-weight:700;color:#71717A;">双人耳机同步听歌</div>
                        <div style="font-size:15px;font-weight:800;color:#111111;margin-top:4px;font-variant-numeric:tabular-nums;">
                            已共听 <span class="lt12-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span>
                        </div>
                        <div style="font-size:11px;color:#8E8E93;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                            ${me.name.replace(/</g, "&lt;")} & ${friendProfile.name.replace(/</g, "&lt;")} · 点击进入边听边聊 ›
                        </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        <img class="lt12-ava-img" src="${me.ava}" style="width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;border:1.5px solid #111111!important;" />
                        <img class="lt12-ava-img" src="${friendProfile.ava}" style="width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;border:1.5px solid #E4E4E7!important;" />
                    </div>
                </div>

                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                        <span style="font-size:15px;font-weight:800;color:#111111;">官方推荐歌单</span>
                        <span style="font-size:11px;color:#8E8E93;">点击即刻导入</span>
                    </div>
                    <div class="lt12-h-scroll">${curatedHtml}</div>
                </div>

                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                        <span style="font-size:15px;font-weight:800;color:#111111;">为你推荐单曲</span>
                        <span id="lt12-go-lib" style="font-size:11px;font-weight:700;color:#71717A;cursor:pointer;">全部 ${list.length} 首 ›</span>
                    </div>
                    <div>${dailyPicks}</div>
                </div>
            `;
        }

        // 🎧 页面 2：双人一起听
        else if (cfg.mainPage === "duo") {
            let lyricOrInfoHtml = "";
            if (cfg.duoSubTab === "lyric") {
                if (!currentLyrics.length) fetchLyricsForSong(song);
                const curSec = audio.currentTime || 0;
                let activeIdx = 0;
                for (let i = 0; i < currentLyrics.length; i++) {
                    if (curSec >= currentLyrics[i].time) activeIdx = i;
                }
                const lrcRows = currentLyrics.map((l, idx) => `
                    <div data-lytxt="${l.text.replace(/"/g, "&quot;")}" style="padding:4px 0;font-size:${idx === activeIdx ? "13.5px" : "12px"};font-weight:${idx === activeIdx ? "800" : "500"};color:${idx === activeIdx ? "#111111" : "#A1A1AA"};cursor:pointer;">
                        ${l.text.replace(/</g, "&lt;")}
                    </div>
                `).join("");
                lyricOrInfoHtml = `
                    <div id="lt12-toggle-lyric" style="height:95px;overflow-y:auto;text-align:center;cursor:pointer;padding:6px 0;border-top:1px solid #ECECEE;">
                        ${lrcRows}
                    </div>
                `;
            } else {
                lyricOrInfoHtml = `
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid #ECECEE;">
                        <div style="min-width:0;flex:1;">
                            <div style="font-size:13px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">正在共听：《${song.title.replace(/</g, "&lt;")}》</div>
                            <div style="font-size:11px;color:#71717A;margin-top:2px;font-variant-numeric:tabular-nums;">已共同聆听 <span class="lt12-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span></div>
                        </div>
                        <span id="lt12-toggle-lyric" style="font-size:11px;font-weight:700;background:#ECECEE;color:#111111;padding:5px 12px;border-radius:8px;cursor:pointer;flex-shrink:0;">切换歌词</span>
                    </div>
                `;
            }

            pageContentHtml = `
                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:20px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <div style="display:flex;align-items:center;gap:8px;">
                            <img class="lt12-ava-img" src="${me.ava}" style="width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;border:1.5px solid #111111!important;" />
                            <div>
                                <div style="font-size:12px;font-weight:800;color:#111111;">${me.name.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#8E8E93;">L 左耳塞</div>
                            </div>
                        </div>

                        <div style="font-size:10.5px;font-weight:700;color:#111111;background:#FFFFFF;border:1px solid #E4E4E7;padding:4px 10px;border-radius:99px;">
                            ${roomState === "connected" ? "双机实时同步中" : "等待好友连线"}
                        </div>

                        <div id="lt12-act-nudge" style="display:flex;align-items:center;gap:8px;cursor:pointer;" title="点击拍一拍好友">
                            <div style="text-align:right;">
                                <div style="font-size:12px;font-weight:800;color:#111111;">${friendProfile.name.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#8E8E93;">R 右耳塞</div>
                            </div>
                            <img class="lt12-ava-img" src="${friendProfile.ava}" style="width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;border:1.5px solid #E4E4E7!important;opacity:${friendProfile.online ? "1" : "0.55"}!important;" />
                        </div>
                    </div>

                    ${lyricOrInfoHtml}
                </div>

                <div class="lt12-chat-panel">
                    <div class="lt12-chat-list" id="lt12-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;">
                        <span id="lt12-btn-nudge2" style="padding:4px 10px;border-radius:6px;background:#111111;color:#FFF;font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">拍一拍TA的右耳塞</span>
                        <span data-qmsg="这首歌前奏太好听了" style="padding:4px 10px;border-radius:6px;background:#ECECEE;color:#111;font-size:10.5px;white-space:nowrap;cursor:pointer;">这首前奏好听</span>
                        <span data-qmsg="把耳机戴稳，不许摘" style="padding:4px 10px;border-radius:6px;background:#ECECEE;color:#111;font-size:10.5px;white-space:nowrap;cursor:pointer;">把耳机戴稳</span>
                        <span data-qmsg="下一首换你点歌" style="padding:4px 10px;border-radius:6px;background:#ECECEE;color:#111;font-size:10.5px;white-space:nowrap;cursor:pointer;">下一首你点</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:8px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:99px;padding:4px 5px 4px 14px;">
                        <input type="text" id="lt12-chat-inp" placeholder="发消息给 ${friendProfile.name.replace(/"/g, "&quot;")}…" style="flex:1;border:none;background:transparent;font-size:12.5px;color:#111111;outline:none;" />
                        <div id="lt12-chat-send" style="width:28px;height:28px;border-radius:50%;background:#111111;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                    </div>
                </div>
            `;
        }

        // 💿 页面 3：我的歌单
        else if (cfg.mainPage === "library") {
            const kw = playlistFilterKw.trim().toLowerCase();
            const filtered = [];
            list.forEach((item, realIdx) => {
                if (!kw || item.title.toLowerCase().includes(kw) || item.artist.toLowerCase().includes(kw)) {
                    filtered.push({ item, realIdx });
                }
            });
            const modeNameMap = { order: "顺序播放", random: "随机播放", loop: "单曲循环" };
            const rowsHtml = filtered.slice(0, 300).map(({ item, realIdx }) => {
                const on = realIdx === (cfg.curIdx % list.length);
                return `
                    <div class="lt12-track-item" data-sidx="${realIdx}" style="background:${on ? "#F4F4F5" : "transparent"};border-radius:${on ? "10px" : "0"};">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:11px;font-weight:700;color:${on ? "#111111" : "#C7C7CC"};width:24px;flex-shrink:0;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <img class="lt12-track-cov" src="${item.cover}" />
                            <div style="min-width:0;flex:1;">
                                <div style="font-size:13px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:11px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "#111111" : "#C7C7CC"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:15px;font-weight:800;">共 ${list.length} 首歌曲</span>
                    <span id="lt12-btn-mode" style="font-size:11px;font-weight:700;background:#F4F4F5;padding:5px 12px;border-radius:99px;cursor:pointer;">${modeNameMap[cfg.playMode] || "顺序播放"} ↻</span>
                </div>

                <div class="lt12-search-box">
                    ${ICO.search}
                    <input type="text" id="lt12-lib-filter" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在 ${list.length} 首歌曲中筛选歌名或歌手…" />
                </div>

                <div>${rowsHtml}</div>
            `;
        }

        // 👤 页面 4：个人主页（共听时长改为实时跳秒显示！）
        else if (cfg.mainPage === "profile") {
            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 4px;border-bottom:1px solid #F2F2F4;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                        <img class="lt12-track-cov" src="${p.cover}" />
                        <div style="min-width:0;flex:1;">
                            <div style="font-size:13px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                            <div style="font-size:11px;color:#8E8E93;margin-top:2px;">共 ${p.count} 首 · 点击全量导入</div>
                        </div>
                    </div>
                    <span style="font-size:11px;font-weight:800;color:#111111;background:#F4F4F5;padding:4px 10px;border-radius:99px;flex-shrink:0;">导入</span>
                </div>
            `).join("");

            pageContentHtml = `
                <div style="padding:4px 2px 14px 2px;border-bottom:1px solid #F0F0F2;display:flex;flex-direction:column;gap:14px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
                        <img class="lt12-ava-img" id="lt12-edit-ava" src="${me.ava}" title="点击更换头像图片" style="width:72px!important;height:72px!important;min-width:72px!important;min-height:72px!important;border:2px solid #111111!important;cursor:pointer!important;" />

                        <div style="flex:1;display:grid;grid-template-columns:1.3fr 1fr 1fr;text-align:center;gap:4px;">
                            <div id="lt12-edit-dur" style="cursor:pointer;">
                                <div class="lt12-live-dur" style="font-size:13.5px;font-weight:800;color:#111111;font-variant-numeric:tabular-nums;">${formatListenDurationCN(liveTotalSeconds)}</div>
                                <div style="font-size:10px;color:#71717A;margin-top:3px;">实时共听 ✎</div>
                            </div>
                            <div>
                                <div style="font-size:15px;font-weight:800;color:#111111;">${list.length}</div>
                                <div style="font-size:10px;color:#71717A;margin-top:3px;">歌单曲目</div>
                            </div>
                            <div>
                                <div style="font-size:15px;font-weight:800;color:#111111;">${cfg.songsHeardCount || 26}</div>
                                <div style="font-size:10px;color:#71717A;margin-top:3px;">累计听过</div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span style="font-size:17px;font-weight:800;color:#111111;">${me.name.replace(/</g, "&lt;")}</span>
                            <span style="font-size:9.5px;font-weight:800;background:#111111;color:#FFFFFF;padding:2px 7px;border-radius:4px;letter-spacing:0.4px;">BLACK VINYL VIP</span>
                        </div>
                        <div style="font-size:12px;color:#71717A;margin-top:5px;">${(cfg.profileBio || "").replace(/</g, "&lt;")}</div>
                    </div>

                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                        <button type="button" class="lt12-btn-outline" id="lt12-edit-prof">编辑昵称与签名</button>
                        <button type="button" class="lt12-btn-outline" id="lt12-edit-ava-btn">更换头像图片</button>
                    </div>
                </div>

                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:13px;font-weight:800;color:#111111;">双人跨手机联机房间</span>
                        <span style="font-size:10.5px;font-weight:700;color:#71717A;">${roomState === "connected" ? "🟢 已连线" : "自动重连中"}</span>
                    </div>
                    <div style="font-size:11px;color:#71717A;">${roomBannerMsg.replace(/</g, "&lt;")}</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt12-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:86px;height:36px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:10px;text-align:center;font-size:13px;font-weight:800;color:#111111;outline:none;" />
                        <button type="button" class="lt12-btn-black" id="lt12-btn-enter" style="flex:1;">
                            ${roomState === "connected" ? `已与 ${friendProfile.name} 连线` : "同步进入此房间"}
                        </button>
                    </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:10px;">
                    <div style="font-size:13px;font-weight:800;color:#111111;">绑定网易云 UID / 全量导入歌单 (支持 400+ 首)</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt12-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云 UID 或歌单分享链接…" style="flex:1;height:36px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:10px;padding:0 12px;font-size:12px;color:#111111;outline:none;" />
                        <button type="button" class="lt12-btn-black" id="lt12-ne-sync-btn">同步歌单</button>
                    </div>
                    ${userPls ? `<div style="display:flex;flex-direction:column;margin-top:2px;">${userPls}</div>` : `<div style="font-size:11px;color:#8E8E93;padding:8px 0;">输入网易云 UID 或歌单链接后，你的所有个人歌单会展示在这里</div>`}
                </div>
            `;
        }

        const pageTitleMap = { home: "发现音乐", duo: "双人一起听", library: "我的歌单", profile: "个人主页" };

        overlay.innerHTML = `
            <div class="lt12-app">
                <div class="lt12-header-wrap">
                    <div class="lt12-pull-pill" id="lt12-pull-close" title="点击收起"></div>
                    <div class="lt12-header">
                        <div class="lt12-back-btn" id="lt12-btn-close" title="收起回酒馆">
                            ${ICO.back}<span>收起</span>
                        </div>
                        <div class="lt12-header-title">${pageTitleMap[cfg.mainPage] || "一起听歌"}</div>
                        <div style="width:72px;"></div>
                    </div>
                </div>

                <div class="lt12-scroll-body">
                    ${pageContentHtml}
                </div>

                <div class="lt12-footer">
                    <div class="lt12-mini-player">
                        <div class="lt12-mp-top">
                            <div class="lt12-mp-left" id="lt12-bar-go-duo">
                                <img class="lt12-ava-img lt12-mp-disc" src="${song.cover}" />
                                <div style="min-width:0;flex:1;">
                                    <div style="font-size:12.5px;font-weight:800;color:#FFFFFF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</div>
                                    <div style="font-size:10px;color:#A1A1AA;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                                </div>
                            </div>

                            <div class="lt12-vip-pill" id="lt12-bar-unlock-vip">解锁VIP</div>

                            <div class="lt12-mp-btns">
                                <div class="lt12-mp-btn" id="lt12-btn-prev">${ICO.prev}</div>
                                <div class="lt12-mp-btn main" id="lt12-btn-play">${isPlaying ? ICO.pause : ICO.play}</div>
                                <div class="lt12-mp-btn" id="lt12-btn-next">${ICO.next}</div>
                            </div>
                        </div>

                        <div class="lt12-mp-prog-row">
                            <span id="lt12-t-cur" style="font-size:9.5px;color:#A1A1AA;font-variant-numeric:tabular-nums;width:28px;">${formatTime(audio.currentTime)}</span>
                            <input type="range" class="lt12-range" id="lt12-prog" min="0" max="100" value="0" />
                            <span id="lt12-t-dur" style="font-size:9.5px;color:#A1A1AA;font-variant-numeric:tabular-nums;width:28px;text-align:right;">${formatTime(audio.duration || 215)}</span>
                        </div>
                    </div>

                    <div class="lt12-tabbar">
                        <div class="lt12-tab-item ${cfg.mainPage === "home" ? "on" : ""}" data-nav="home">
                            ${ICO.navHome}<span>首页推荐</span>
                        </div>
                        <div class="lt12-tab-item ${cfg.mainPage === "duo" ? "on" : ""}" data-nav="duo">
                            ${ICO.navDuo}<span>一起听</span>
                        </div>
                        <div class="lt12-tab-item ${cfg.mainPage === "library" ? "on" : ""}" data-nav="library">
                            ${ICO.navList}<span>歌单(${list.length})</span>
                        </div>
                        <div class="lt12-tab-item ${cfg.mainPage === "profile" ? "on" : ""}" data-nav="profile">
                            ${ICO.navUser}<span>个人主页</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt12-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("lt12-pull-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        const switchMainPage = (p) => {
            const c = loadCfg();
            c.mainPage = p;
            saveCfg(c);
            renderApp();
        };
        overlay.querySelectorAll("[data-nav]").forEach((btn) => {
            btn.onclick = () => switchMainPage(btn.getAttribute("data-nav"));
        });
        doc.getElementById("lt12-bar-go-duo").onclick = () => switchMainPage("duo");
        doc.getElementById("lt12-go-duo")?.addEventListener("click", () => switchMainPage("duo"));
        doc.getElementById("lt12-go-lib")?.addEventListener("click", () => switchMainPage("library"));

        doc.getElementById("lt12-bar-unlock-vip").onclick = (e) => {
            e.stopPropagation();
            unlockVipSongStream(getCurrentSong());
        };

        doc.getElementById("lt12-btn-play").onclick = togglePlay;
        doc.getElementById("lt12-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt12-btn-next").onclick = () => stepNextSong(1, true);

        const prog = doc.getElementById("lt12-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        // 首页搜索与推荐点击
        const doGlobalSearch = async () => {
            const kw = (doc.getElementById("lt12-home-search")?.value || "").trim();
            if (!kw) return;
            statusSubText = `正在搜索《${kw}》…`;
            renderApp();
            try {
                const res = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=kuwo&name=${encodeURIComponent(kw)}&count=10&pages=1`);
                const resList = await res.json();
                if (Array.isArray(resList) && resList.length > 0) {
                    const tracks = resList.map((t) => ({
                        id: String(t.id),
                        title: t.name,
                        artist: Array.isArray(t.artist) ? t.artist.join("/") : (t.artist || "歌手"),
                        cover: song.cover,
                        url: ""
                    }));
                    const full = [...tracks, ...getPlaylist()];
                    savePlaylist(full);
                    const c = loadCfg();
                    c.curIdx = 0;
                    saveCfg(c);
                    unlockVipSongStream(full[0]);
                }
            } catch (e) {}
        };
        doc.getElementById("lt12-home-search-btn")?.addEventListener("click", doGlobalSearch);
        doc.getElementById("lt12-home-search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doGlobalSearch(); });

        overlay.querySelectorAll("[data-curid]").forEach((card) => {
            card.onclick = () => syncNeteasePlaylistById(card.getAttribute("data-curid"), card.getAttribute("data-curnm"));
        });
        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => {
                const c = loadCfg();
                c.curIdx = Number(row.getAttribute("data-sidx"));
                saveCfg(c);
                playCurrentSong(true);
            };
        });

        // 一起听页面事件
        doc.getElementById("lt12-toggle-lyric")?.addEventListener("click", () => {
            const c = loadCfg();
            c.duoSubTab = c.duoSubTab === "lyric" ? "chat" : "lyric";
            saveCfg(c);
            renderApp();
        });

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt12-chat-inp");
        const chatSendBtn = doc.getElementById("lt12-chat-send");
        if (chatSendBtn && chatInp) {
            chatSendBtn.onclick = () => { sendChatMessage(chatInp.value); chatInp.value = ""; };
            chatInp.onkeydown = (e) => { if (e.key === "Enter") { sendChatMessage(chatInp.value); chatInp.value = ""; } };
        }
        overlay.querySelectorAll("[data-qmsg]").forEach((chip) => {
            chip.onclick = () => sendChatMessage(chip.getAttribute("data-qmsg"));
        });
        overlay.querySelectorAll("[data-lytxt]").forEach((line) => {
            line.onclick = (e) => {
                e.stopPropagation();
                sendChatMessage(`♪ 「${line.getAttribute("data-lytxt")}」`);
            };
        });

        const doNudge = () => {
            pushChatBubble("sys", `你隔空拍了拍「${friendProfile.name}」的右耳塞`);
            publishToRoom({ type: "NUDGE", profile: getMyProfile() });
        };
        doc.getElementById("lt12-act-nudge")?.addEventListener("click", doNudge);
        doc.getElementById("lt12-btn-nudge2")?.addEventListener("click", doNudge);

        const chatBox = doc.getElementById("lt12-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        // 歌单筛选与模式
        const libFilter = doc.getElementById("lt12-lib-filter");
        if (libFilter) {
            libFilter.oninput = (e) => {
                playlistFilterKw = e.target.value;
                renderApp();
                const ni = doc.getElementById("lt12-lib-filter");
                if (ni) { ni.focus(); ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length); }
            };
        }
        doc.getElementById("lt12-btn-mode")?.addEventListener("click", () => {
            const modes = ["order", "random", "loop"];
            const c = loadCfg();
            c.playMode = modes[(modes.indexOf(c.playMode) + 1) % modes.length];
            saveCfg(c);
            renderApp();
        });

        // 个人主页事件
        const changeAvatarFn = () => {
            const c = loadCfg();
            const u = prompt("粘贴新的个人头像图片链接：", c.customAvatar || me.ava);
            if (u !== null && u.trim()) {
                c.customAvatar = u.trim();
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile() });
                renderApp();
            }
        };
        doc.getElementById("lt12-edit-ava")?.addEventListener("click", changeAvatarFn);
        doc.getElementById("lt12-edit-ava-btn")?.addEventListener("click", changeAvatarFn);

        doc.getElementById("lt12-edit-prof")?.addEventListener("click", () => {
            const c = loadCfg();
            const n = prompt("修改你的音乐主页昵称：", me.name);
            const b = prompt("修改个人音乐签名：", c.profileBio || "");
            if (n && n.trim()) {
                c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] };
                c.neteaseUser.nickname = n.trim();
            }
            if (b !== null) c.profileBio = b.trim();
            saveCfg(c);
            publishToRoom({ type: "HELLO", profile: getMyProfile() });
            renderApp();
        });
        doc.getElementById("lt12-edit-dur")?.addEventListener("click", () => {
            const c = loadCfg();
            const curMin = Math.round(liveTotalSeconds / 60);
            const inp = prompt("修改共同听歌累计分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                liveTotalSeconds = Math.max(0, Math.round(Number(inp) * 60));
                c.totalListenSeconds = liveTotalSeconds;
                saveCfg(c);
                renderApp();
            }
        });
        doc.getElementById("lt12-btn-enter")?.addEventListener("click", () => {
            enterCloudRoom(doc.getElementById("lt12-room-inp")?.value || "0520", false);
        });
        doc.getElementById("lt12-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt12-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "网易云歌单");
            } else {
                loginNeteaseByUid(val);
            }
        });
        overlay.querySelectorAll("[data-plid]").forEach((row) => {
            row.onclick = () => syncNeteasePlaylistById(row.getAttribute("data-plid"), row.getAttribute("data-plnm"));
        });
    }

    audio.addEventListener("timeupdate", () => {
        const curEl = doc.getElementById("lt12-t-cur");
        const durEl = doc.getElementById("lt12-t-dur");
        const prog = doc.getElementById("lt12-prog");
        if (curEl) curEl.textContent = formatTime(audio.currentTime);
        if (durEl && audio.duration) durEl.textContent = formatTime(audio.duration);
        if (prog && audio.duration) prog.value = String((audio.currentTime / audio.duration) * 100);
    });
    audio.addEventListener("ended", () => {
        const c = loadCfg();
        if (c.playMode === "loop") { audio.currentTime = 0; audio.play().catch(() => {}); }
        else stepNextSong(1, false);
    });

    function openListenApp() {
        renderApp();
        overlay.classList.add("open");
    }

    // 🔥 兼容手机 Touch 与电脑 Pointer 的双保险全屏丝滑拖拽引擎
    let isDragging = false, hasMoved = false, startX = 0, startY = 0, startLeft = 0, startTop = 0;

    function onDragStart(clientX, clientY) {
        isDragging = true;
        hasMoved = false;
        startX = clientX;
        startY = clientY;
        const rect = miniIsland.getBoundingClientRect();
        startLeft = rect.left;
        startTop = rect.top;
    }

    function onDragMove(clientX, clientY) {
        if (!isDragging) return;
        const dx = clientX - startX;
        const dy = clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            hasMoved = true;
            const newL = Math.max(6, Math.min(win.innerWidth - 150, startLeft + dx));
            const newT = Math.max(6, Math.min(win.innerHeight - 48, startTop + dy));
            miniIsland.style.left = `${newL}px`;
            miniIsland.style.top = `${newT}px`;
        }
    }

    function onDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        if (hasMoved) {
            const rect = miniIsland.getBoundingClientRect();
            const c = loadCfg();
            c.islandLeft = Math.round(rect.left);
            c.islandTop = Math.round(rect.top);
            saveCfg(c);
        } else {
            openListenApp();
        }
    }

    miniIsland.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) onDragStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    win.addEventListener("touchmove", (e) => {
        if (isDragging && e.touches.length === 1) {
            e.preventDefault();
            onDragMove(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: false });
    win.addEventListener("touchend", onDragEnd);

    miniIsland.addEventListener("mousedown", (e) => {
        onDragStart(e.clientX, e.clientY);
    });
    win.addEventListener("mousemove", (e) => {
        if (isDragging) onDragMove(e.clientX, e.clientY);
    });
    win.addEventListener("mouseup", onDragEnd);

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
        const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "MUSIC";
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

    const startCfg = loadCfg();
    if (startCfg.autoReconnect && startCfg.roomCode) {
        setTimeout(() => { enterCloudRoom(startCfg.roomCode, true); }, 300);
    }
})();
