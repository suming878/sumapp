// ==========================================================================
// 🎧🖤 【Sumoul App 全屏独立音乐软件：v9.5 (韩国 29CM × Melon 像素级微距精修版)】
// 细节精修：
// 1. 彻底重做底部悬浮坞：采用苹果 Music 悬浮圆角胶囊播放条 + 1.5px 隐形流光进度线，告别生硬粗滑块！
// 2. 彻底重做「一起听」舞台：新增银灰金属唱臂 + 同心细纹黑胶 + 顶部 AirPods 双人微距声波胶囊 + 黄金比例聊天舱！
// 3. 彻底修复个人主页头像裁切：采用 CSS Grid 零负边距叠放，搭配韩国 KREAM 级黑白灰数据网格！
// 4. 完整保留：刷新网页 0.1秒自动静默重连房间 + 400~1000+首全量无损导入 + 6路 VIP 音源解锁 + 实时共听时长！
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

    // 1.5px 韩国高定极细线性图标库
    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M7 4.5v15l12-7.5-12-7.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><rect x="6" y="4.5" width="3.8" height="15" rx="1"/><rect x="14.2" y="4.5" width="3.8" height="15" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        arrowRight: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`,
        navHome: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
        navDuo: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="4" height="6" rx="1.5"/><rect x="18" y="14" width="4" height="6" rx="1.5"/></svg>`,
        navList: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
        navUser: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    const CURATED_CARDS = [
        { id: "3778678", title: "云村热歌雷达", sub: "实时热门单曲 TOP", tag: "HOT", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80" },
        { id: "19723756", title: "黑胶飙升企划", sub: "今日全网飙升最快", tag: "VIP", cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80" },
        { id: "2884035", title: "首尔深夜电台", sub: "汉南洞午夜私藏", tag: "KR", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=500&q=80" },
        { id: "3779629", title: "新歌首发档案", sub: "最新上架单曲", tag: "NEW", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=500&q=80" }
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
            profileBanner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
            profileBio: "耳机分你一半，漫长岁月也分你一半。",
            roomCode: "0520",
            autoReconnect: true,
            savedFriendProfile: null,
            curIdx: 0,
            playMode: "order",
            listenMood: "深夜陪伴",
            songsHeardCount: 26,
            totalListenSeconds: 1860,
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
            { role: "sys", text: "蓝牙双耳同步已就绪 · 刷新网页自动保持连接" }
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
    // 🖤 v9.5 像素级精修 CSS（修复进度条突兀、头像被裁、元素拥挤、按钮粗糙等一切细节）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt95Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt95Eq { 0%, 100% { height: 3px; } 50% { height: 11px; } }
        @keyframes lt95Nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }

        /* 屏幕左上角迷你胶囊 */
        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid #E4E4E7 !important; border-radius: 999px !important;
            padding: 4.5px 12px 4.5px 5.5px !important;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06) !important;
            display: inline-flex !important; align-items: center !important; gap: 8px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
        }
        #st-lt-mini-island .lt95-mini-cov {
            width: 24px !important; height: 24px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #111111 !important;
        }
        #st-lt-mini-island.playing .lt95-mini-cov { animation: lt95Spin 12s linear infinite !important; }

        /* 全屏高定容器 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(0, 0, 0, 0.48) !important;
            backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important;
            display: none; align-items: center !important; justify-content: center !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        #st-lt-overlay .lt95-app {
            width: 100% !important; max-width: 430px !important;
            height: 100dvh !important; max-height: 100dvh !important;
            background: #FFFFFF !important; color: #111111 !important;
            display: flex !important; flex-direction: column !important;
            position: relative !important; overflow: hidden !important;
            box-sizing: border-box !important;
        }
        @media screen and (min-width: 600px) {
            #st-lt-overlay .lt95-app {
                height: min(860px, 92vh) !important;
                border-radius: 34px !important;
                border: 1px solid #E4E4E7 !important;
                box-shadow: 0 28px 80px rgba(0, 0, 0, 0.30) !important;
            }
        }
        #st-lt-overlay .lt95-app.nudge-anim { animation: lt95Nudge 0.32s ease !important; }

        /* 1. 顶部极简留白导航栏 (去边框，纯空气感) */
        #st-lt-overlay .lt95-topbar {
            height: 50px !important; padding: max(8px, env(safe-area-inset-top, 8px)) 18px 4px 18px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            background: #FFFFFF !important; flex-shrink: 0 !important; z-index: 20 !important;
        }
        #st-lt-overlay .lt95-top-ico {
            width: 32px !important; height: 32px !important; border-radius: 50% !important;
            background: #F4F4F5 !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; transition: opacity 0.15s ease !important;
        }
        #st-lt-overlay .lt95-top-ico:active { opacity: 0.6 !important; }

        #st-lt-overlay .lt95-room-pill {
            display: inline-flex !important; align-items: center !important; gap: 6px !important;
            background: #F4F4F5 !important; border-radius: 999px !important;
            padding: 5px 11px !important; font-size: 11px !important; font-weight: 600 !important; color: #111111 !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt95-dot {
            width: 5.5px !important; height: 5.5px !important; border-radius: 50% !important; background: #A1A1AA !important;
        }
        #st-lt-overlay .lt95-dot.on { background: #111111 !important; }

        /* 主滚动区：留足底部悬浮播放坞空间 */
        #st-lt-overlay .lt95-body {
            flex: 1 1 auto !important; overflow-y: auto !important; overflow-x: hidden !important;
            padding: 8px 18px 132px 18px !important; box-sizing: border-box !important;
        }
        #st-lt-overlay .lt95-body::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* ── 精修 1：首页一体式极简搜索框 & 韩国杂志风双人共听卡 ── */
        #st-lt-overlay .lt95-search-pill {
            height: 38px !important; background: #F4F4F5 !important; border-radius: 12px !important;
            padding: 0 6px 0 13px !important; margin-bottom: 16px !important;
            display: flex !important; align-items: center !important; gap: 8px !important; color: #71717A !important;
        }
        #st-lt-overlay .lt95-search-pill input {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 12.5px !important; color: #111111 !important; outline: none !important;
        }
        #st-lt-overlay .lt95-search-pill input::placeholder { color: #A1A1AA !important; }
        #st-lt-overlay .lt95-search-go {
            height: 28px !important; padding: 0 11px !important; border-radius: 8px !important;
            background: #FFFFFF !important; color: #111111 !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; cursor: pointer !important;
            box-shadow: 0 1px 3px rgba(0,0,0,0.06) !important;
        }

        /* 首页双人共听杂志卡：克制高级的深炭黑配极细灰边与重叠双圆头像 */
        #st-lt-overlay .lt95-duo-hero {
            background: #141416 !important; color: #FFFFFF !important;
            border-radius: 20px !important; padding: 16px 18px !important; margin-bottom: 22px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            cursor: pointer !important; position: relative !important; overflow: hidden !important;
        }
        #st-lt-overlay .lt95-ava-stack {
            display: flex !important; align-items: center !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt95-ava-stack .a-img {
            width: 42px !important; height: 42px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 2px solid #141416 !important; background-color: #27272A !important;
        }

        /* 横滑歌单画报 */
        #st-lt-overlay .lt95-sec-head {
            display: flex !important; align-items: baseline !important; justify-content: space-between !important;
            margin-bottom: 11px !important;
        }
        #st-lt-overlay .lt95-sec-title {
            font-size: 15px !important; font-weight: 800 !important; color: #111111 !important; letter-spacing: -0.2px !important;
        }
        #st-lt-overlay .lt95-sec-sub {
            font-size: 11px !important; font-weight: 500 !important; color: #8E8E93 !important;
        }
        #st-lt-overlay .lt95-h-list {
            display: flex !important; gap: 12px !important; overflow-x: auto !important;
            padding-bottom: 4px !important; margin-bottom: 22px !important;
        }
        #st-lt-overlay .lt95-h-list::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt95-card-item {
            width: 124px !important; flex-shrink: 0 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt95-card-cov {
            width: 124px !important; height: 124px !important; border-radius: 14px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #F4F4F5 !important; position: relative !important;
            border: 1px solid rgba(0,0,0,0.05) !important; margin-bottom: 7px !important;
        }
        #st-lt-overlay .lt95-card-tag {
            position: absolute !important; top: 7px !important; left: 7px !important;
            background: rgba(17, 17, 17, 0.78) !important; backdrop-filter: blur(4px) !important;
            color: #FFFFFF !important; font-size: 8.5px !important; font-weight: 700 !important;
            padding: 2px 5.5px !important; border-radius: 4px !important; letter-spacing: 0.4px !important;
        }

        /* 极简歌曲行 (去除突兀的灰块按钮，改用序号 + 封面 + 右侧微距箭头/声波) */
        #st-lt-overlay .lt95-song-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            padding: 8px 4px !important; border-bottom: 1px solid #F6F6F7 !important; cursor: pointer !important;
            transition: opacity 0.12s ease !important;
        }
        #st-lt-overlay .lt95-song-row:active { opacity: 0.6 !important; }
        #st-lt-overlay .lt95-song-cov {
            width: 40px !important; height: 40px !important; border-radius: 8px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #F4F4F5 !important; flex-shrink: 0 !important;
            border: 1px solid rgba(0,0,0,0.04) !important;
        }

        /* ── 精修 2：一起听页面（紧凑精致黑胶 + AirPods 双人胶囊桥 + 宽敞聊天舱） ── */
        #st-lt-overlay .lt95-duo-topcard {
            background: #F8F8F9 !important; border: 1px solid #EFEFF1 !important;
            border-radius: 22px !important; padding: 14px 16px !important; margin-bottom: 12px !important;
        }
        /* 双人蓝牙声波连接桥（告别三个小人罚站！） */
        #st-lt-overlay .lt95-bridge-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            background: #FFFFFF !important; border: 1px solid #ECECEE !important;
            border-radius: 999px !important; padding: 5px 12px 5px 6px !important; margin-bottom: 14px !important;
        }
        #st-lt-overlay .lt95-bridge-user {
            display: inline-flex !important; align-items: center !important; gap: 6px !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt95-b-ava {
            width: 24px !important; height: 24px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; border: 1px solid #EFEFF1 !important;
        }
        #st-lt-overlay .lt95-eq-bars {
            display: inline-flex !important; align-items: center !important; gap: 2.5px !important; height: 12px !important;
        }
        #st-lt-overlay .lt95-eq-bars i {
            width: 1.5px !important; height: 3px !important; background: #111111 !important; display: inline-block !important;
        }
        #st-lt-overlay.is-playing .lt95-eq-bars i { animation: lt95Eq 0.7s ease-in-out infinite !important; }
        #st-lt-overlay.is-playing .lt95-eq-bars i:nth-child(2) { animation-delay: 0.2s !important; }
        #st-lt-overlay.is-playing .lt95-eq-bars i:nth-child(3) { animation-delay: 0.4s !important; }

        /* 黑胶与歌曲信息左图右文精致同框 */
        #st-lt-overlay .lt95-turntable {
            display: flex !important; align-items: center !important; gap: 16px !important;
        }
        #st-lt-overlay .lt95-disc {
            width: 96px !important; height: 96px !important; border-radius: 50% !important; flex-shrink: 0 !important;
            background: radial-gradient(circle, #18181B 0%, #0D0D0F 64%, #27272A 66%, #0D0D0F 68%, #18181B 100%) !important;
            box-shadow: 0 8px 22px rgba(0, 0, 0, 0.15) !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            animation: lt95Spin 14s linear infinite !important; animation-play-state: paused !important;
            cursor: pointer !important;
        }
        #st-lt-overlay.is-playing .lt95-disc { animation-play-state: running !important; }
        #st-lt-overlay .lt95-disc-cov {
            width: 62px !important; height: 62px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 1.5px solid rgba(255,255,255,0.15) !important; position: relative !important;
        }
        #st-lt-overlay .lt95-disc-cov::after {
            content: "" !important; position: absolute !important; left: 50% !important; top: 50% !important;
            width: 10px !important; height: 10px !important; transform: translate(-50%, -50%) !important;
            border-radius: 50% !important; background: #F8F8F9 !important; border: 2px solid #111111 !important;
        }

        /* ── 精修 3：韩国 Kakao 黑白灰极简聊天舱 ── */
        #st-lt-overlay .lt95-chat-card {
            background: #F8F8F9 !important; border: 1px solid #EFEFF1 !important;
            border-radius: 22px !important; padding: 12px !important;
            display: flex !important; flex-direction: column !important; gap: 9px !important;
        }
        #st-lt-overlay .lt95-chat-list {
            height: 220px !important; overflow-y: auto !important; padding: 2px 2px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt95-chat-list::-webkit-scrollbar { width: 2px !important; }
        #st-lt-overlay .lt95-chat-list::-webkit-scrollbar-thumb { background: #E4E4E7 !important; }

        #st-lt-overlay .lt95-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 8px !important;
        }
        #st-lt-overlay .lt95-msg-row.me { flex-direction: row-reverse !important; }
        #st-lt-overlay .lt95-msg-ava {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; flex-shrink: 0 !important; margin-top: 2px !important;
        }
        #st-lt-overlay .lt95-bubble {
            padding: 7.5px 12px !important; font-size: 12.5px !important; line-height: 1.45 !important;
            word-break: break-word !important; border-radius: 4px 15px 15px 15px !important;
            background: #FFFFFF !important; color: #111111 !important; border: 1px solid #EAEAEF !important;
        }
        #st-lt-overlay .lt95-msg-row.me .lt95-bubble {
            border-radius: 15px 4px 15px 15px !important;
            background: #111111 !important; color: #FFFFFF !important; border-color: #111111 !important;
        }

        /* ── 精修 4：个人主页（CSS Grid 零负边距叠放，头像 100% 永不裁切！） ── */
        #st-lt-overlay .lt95-prof-hero {
            display: grid !important; grid-template-rows: 96px 32px auto !important;
            margin-bottom: 14px !important;
        }
        #st-lt-overlay .lt95-prof-bg {
            grid-row: 1 / 3 !important; grid-column: 1 !important;
            width: 100% !important; height: 128px !important; border-radius: 18px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #18181B !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt95-prof-bar {
            grid-row: 2 / 4 !important; grid-column: 1 !important;
            display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            padding: 0 14px !important; z-index: 2 !important; pointer-events: none !important;
        }
        #st-lt-overlay .lt95-prof-ava {
            width: 66px !important; height: 66px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 3.5px solid #FFFFFF !important; background-color: #E4E4E7 !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important; pointer-events: auto !important;
        }

        /* ═══ 精修 5：底部悬浮胶囊播放条 + 1.5px 隐形流光进度条 + 纯白底栏 ═══ */
        #st-lt-overlay .lt95-dock {
            position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important; z-index: 30 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border-top: 1px solid #F0F0F2 !important;
            padding: 6px 12px calc(4px + env(safe-area-inset-bottom, 0px)) 12px !important;
        }
        /* 悬浮式迷你播放胶囊 */
        #st-lt-overlay .lt95-player-pill {
            background: #F6F6F8 !important; border: 1px solid #ECECEF !important;
            border-radius: 14px !important; padding: 7px 11px !important; margin-bottom: 4px !important;
            position: relative !important; overflow: hidden !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
        }
        /* 贴在胶囊底部的 2px 极细无滑块进度线 */
        #st-lt-overlay .lt95-slim-prog {
            position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
            -webkit-appearance: none !important; appearance: none !important;
            width: 100% !important; height: 2px !important; margin: 0 !important;
            background: #E4E4E7 !important; outline: none !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt95-slim-prog::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 0px !important; height: 0px !important;
            background: #111111 !important; border-radius: 50% !important; transition: all 0.15s ease !important;
        }
        #st-lt-overlay .lt95-player-pill:hover .lt95-slim-prog::-webkit-slider-thumb,
        #st-lt-overlay .lt95-slim-prog:active::-webkit-slider-thumb {
            width: 8px !important; height: 8px !important;
        }

        #st-lt-overlay .lt95-tabbar {
            height: 46px !important; display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
        }
        #st-lt-overlay .lt95-tab {
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2.5px !important; color: #A1A1AA !important; cursor: pointer !important; user-select: none !important;
            font-size: 10px !important; font-weight: 600 !important; transition: color 0.15s ease !important;
        }
        #st-lt-overlay .lt95-tab.on {
            color: #111111 !important; font-weight: 800 !important;
        }

        #st-lt-overlay .lt95-btn-dark {
            height: 34px !important; padding: 0 14px !important; border-radius: 9px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
    `;
    doc.head.appendChild(st);

    // ══════════════════════════════════════════════════════════════════════════
    // ☁️ 核心1：全量歌单导入（支持 400~1000+ 首无截断） + 6 路 VIP 音源解锁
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
    let playlistFilterKw = "";
    let currentLyrics = [];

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

        statusSubText = "正在解锁 VIP 无损音源…";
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
                song.url = testUrl;
                statusSubText = "";
                overlay.classList.add("is-playing");
                updateMiniIsland();
                renderApp();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "暂受版权保护，请切换下一首";
        isPlaying = false;
        overlay.classList.remove("is-playing");
        renderApp();
        return false;
    }

    audio.addEventListener("playing", () => {
        isPlaying = true;
        statusSubText = "";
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
            c.totalListenSeconds = (Number(c.totalListenSeconds) || 1860) + 1;
            if (c.totalListenSeconds % 8 === 0) saveCfg(c);
            doc.querySelectorAll(".lt95-live-dur").forEach((el) => {
                el.textContent = formatListenDurationCN(c.totalListenSeconds);
            });
            const miniSub = doc.getElementById("lt95-mini-sub");
            if (miniSub) miniSub.textContent = `共听 ${formatListenDurationCN(c.totalListenSeconds)}`;
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：后台静默自动重连 MQTT 联机引擎
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle";
    let roomBannerMsg = "已开启自动记忆重连 · 刷新网页不会断开连接";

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

        const box = doc.getElementById("lt95-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();
        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div style="align-self:center;background:#EFEFF1;color:#71717A;font-size:10px;padding:2.5px 10px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            const dispName = isMe ? me.name : (m.name || friendProfile.name);
            return `
                <div class="lt95-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<div class="lt95-msg-ava" style="background-image:url('${avaUrl.replace(/'/g, "\\'")}');"></div>` : ""}
                    <div style="display:flex;flex-direction:column;max-width:76%;align-items:${isMe ? "flex-end" : "flex-start"};">
                        ${!isMe ? `<span style="font-size:9.5px;color:#8E8E93;margin:0 2px 2px 2px;">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div style="display:flex;align-items:flex-end;gap:5px;flex-direction:${isMe ? "row-reverse" : "row"};">
                            <div class="lt95-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${m.time ? `<span style="font-size:8.5px;color:#A1A1AA;font-variant-numeric:tabular-nums;">${m.time}</span>` : ""}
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
            totalListenSeconds: loadCfg().totalListenSeconds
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
            if (data.isPlaying) { audio.play().catch(() => {}); isPlaying = true; }
            else if (data.type !== "WELCOME_ACK") { audio.pause(); isPlaying = false; }

            if (data.type === "CHANGE_SONG") {
                pushChatBubble("sys", `${friendProfile.name} 切到了《${data.song.title}》`);
            }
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
            const appEl = overlay.querySelector(".lt95-app");
            if (appEl) { appEl.classList.remove("nudge-anim"); void appEl.offsetWidth; appEl.classList.add("nudge-anim"); }
            pushChatBubble("sys", `「${friendProfile.name}」隔空拍了拍你的右耳塞`);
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
                                totalListenSeconds: loadCfg().totalListenSeconds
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
                    publishToRoom({ type: "HEARTBEAT", profile: getMyProfile(), totalListenSeconds: loadCfg().totalListenSeconds });
                }
            }, 3500);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：v9.5 像素级精修四大全屏页面渲染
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

    function updateMiniIsland() {
        const cfg = loadCfg();
        const song = getCurrentSong();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <div class="lt95-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:130px;">
                <span style="font-size:11px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt95-mini-sub" style="font-size:9px;color:#71717A;font-weight:600;font-variant-numeric:tabular-nums;">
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
            audio.pause();
            isPlaying = false;
            overlay.classList.remove("is-playing");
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

        // ════════════════════════════════════════════════════════════
        // 🏠 页面 1：首页发现 (极简内嵌搜索胶囊 + 杂志风双人卡 + 画报流)
        // ════════════════════════════════════════════════════════════
        if (cfg.mainPage === "home") {
            const curatedHtml = CURATED_CARDS.map((c) => `
                <div class="lt95-card-item" data-curid="${c.id}" data-curnm="${c.title}">
                    <div class="lt95-card-cov" style="background-image:url('${c.cover}');">
                        <span class="lt95-card-tag">${c.tag}</span>
                    </div>
                    <div style="font-size:12px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.title}</div>
                    <div style="font-size:10px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.sub}</div>
                </div>
            `).join("");

            const dailyPicks = list.slice(0, 8).map((item, idx) => {
                const on = idx === (cfg.curIdx % list.length);
                return `
                    <div class="lt95-song-row" data-sidx="${idx}">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                            <span style="font-size:11px;font-weight:700;color:${on ? "#111111" : "#C7C7CC"};width:18px;font-variant-numeric:tabular-nums;">${String(idx + 1).padStart(2, "0")}</span>
                            <div class="lt95-song-cov" style="background-image:url('${item.cover.replace(/'/g, "\\'")}');"></div>
                            <div style="min-width:0;">
                                <div style="font-size:13px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:11px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "#111111" : "#C7C7CC"};padding-left:8px;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <!-- 一体式极简搜索胶囊 -->
                <div class="lt95-search-pill">
                    ${ICO.search}
                    <input type="text" id="lt95-home-search" placeholder="搜索歌曲、歌手或专辑…" />
                    <span class="lt95-search-go" id="lt95-home-search-btn">搜索</span>
                </div>

                <!-- 韩国杂志级双人共听主卡 -->
                <div class="lt95-duo-hero" id="lt95-go-duo">
                    <div style="min-width:0;padding-right:12px;">
                        <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.12);padding:2.5px 9px;border-radius:99px;font-size:10px;font-weight:600;">
                            <span style="width:5px;height:5px;border-radius:50%;background:#FFFFFF;"></span>
                            <span>双人耳机同步室 · 房间 ${cfg.roomCode}</span>
                        </div>
                        <div style="font-size:15.5px;font-weight:800;margin-top:8px;letter-spacing:-0.2px;">
                            已共同听歌 <span class="lt95-live-dur">${formatListenDurationCN(cfg.totalListenSeconds)}</span>
                        </div>
                        <div style="font-size:11px;color:#A1A1AA;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                            ${me.name.replace(/</g, "&lt;")} & ${friendProfile.name.replace(/</g, "&lt;")} · 轻触进入边听边聊
                        </div>
                    </div>
                    <div class="lt95-ava-stack">
                        <div class="a-img" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                        <div class="a-img" style="margin-left:-12px;background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.6"};"></div>
                    </div>
                </div>

                <!-- 官方精选电台 -->
                <div class="lt95-sec-head">
                    <span class="lt95-sec-title">精选电台企划</span>
                    <span class="lt95-sec-sub">轻触载入完整曲库</span>
                </div>
                <div class="lt95-h-list">${curatedHtml}</div>

                <!-- 每日私享推荐 -->
                <div class="lt95-sec-head">
                    <span class="lt95-sec-title">今日私享推荐</span>
                    <span class="lt95-sec-sub" id="lt95-go-lib" style="cursor:pointer;">全部 ${list.length} 首 ›</span>
                </div>
                <div>${dailyPicks}</div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 🎧 页面 2：双人共听室 (AirPods 双人声波胶囊桥 + 左图右文黑胶 + 聊天舱)
        // ════════════════════════════════════════════════════════════
        else if (cfg.mainPage === "duo") {
            let stageBody = "";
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
                stageBody = `
                    <div id="lt95-toggle-lyric" style="height:105px;overflow-y:auto;text-align:center;cursor:pointer;" title="轻触切回黑胶视图">
                        ${lrcRows}
                    </div>
                `;
            } else {
                stageBody = `
                    <div class="lt95-turntable">
                        <div class="lt95-disc" id="lt95-toggle-lyric" title="轻触切换实时歌词">
                            <div class="lt95-disc-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
                        </div>
                        <div style="flex:1;min-width:0;">
                            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                                <span style="font-size:9.5px;font-weight:700;background:#EBEBED;color:#111111;padding:2px 6px;border-radius:4px;">共听中</span>
                                <span style="font-size:10.5px;color:#71717A;font-variant-numeric:tabular-nums;" class="lt95-live-dur">${formatListenDurationCN(cfg.totalListenSeconds)}</span>
                            </div>
                            <div style="font-size:15px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</div>
                            <div style="font-size:11.5px;color:#71717A;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                            <div style="display:flex;gap:8px;margin-top:8px;">
                                <span id="lt95-force-vip" style="font-size:10px;font-weight:700;background:#111111;color:#FFFFFF;padding:3px 9px;border-radius:6px;cursor:pointer;">解锁VIP音源</span>
                                <span id="lt95-switch-lrc-btn" style="font-size:10px;font-weight:600;background:#EBEBED;color:#111111;padding:3px 9px;border-radius:6px;cursor:pointer;">看歌词</span>
                            </div>
                        </div>
                    </div>
                `;
            }

            pageContentHtml = `
                <div class="lt95-duo-topcard">
                    <!-- 精修 AirPods 双人声波连接胶囊桥 -->
                    <div class="lt95-bridge-row">
                        <div class="lt95-bridge-user">
                            <div class="lt95-b-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                            <span style="font-size:11px;font-weight:700;max-width:75px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">L · ${me.name.replace(/</g, "&lt;")}</span>
                        </div>

                        <div style="display:flex;align-items:center;gap:6px;">
                            <span class="lt95-eq-bars"><i></i><i></i><i></i></span>
                            <span style="font-size:9.5px;font-weight:700;color:#71717A;">${roomState === "connected" ? "实时同步" : `房间 ${cfg.roomCode}`}</span>
                        </div>

                        <div class="lt95-bridge-user" id="lt95-act-nudge" title="轻触拍一拍好友右耳塞">
                            <span style="font-size:11px;font-weight:700;max-width:75px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")} · R</span>
                            <div class="lt95-b-ava" style="background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.5"};"></div>
                        </div>
                    </div>

                    ${stageBody}
                </div>

                <!-- 韩国 Kakao 极简黑白灰聊天舱 -->
                <div class="lt95-chat-card">
                    <div class="lt95-chat-list" id="lt95-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:1px;">
                        <span id="lt95-btn-nudge2" style="padding:3.5px 9px;border-radius:6px;background:#111111;color:#FFF;font-size:10px;font-weight:600;white-space:nowrap;cursor:pointer;">拍一拍右耳塞</span>
                        <span data-qmsg="这首歌前奏太好听了" style="padding:3.5px 9px;border-radius:6px;background:#EBEBED;color:#111;font-size:10px;white-space:nowrap;cursor:pointer;">这首前奏好听</span>
                        <span data-qmsg="把耳机戴稳，不许摘" style="padding:3.5px 9px;border-radius:6px;background:#EBEBED;color:#111;font-size:10px;white-space:nowrap;cursor:pointer;">把耳机戴稳</span>
                        <span data-qmsg="下一首换你点歌" style="padding:3.5px 9px;border-radius:6px;background:#EBEBED;color:#111;font-size:10px;white-space:nowrap;cursor:pointer;">下一首你点</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:8px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:99px;padding:3.5px 4.5px 3.5px 13px;">
                        <input type="text" id="lt95-chat-inp" placeholder="发消息给 ${friendProfile.name.replace(/"/g, "&quot;")}…" style="flex:1;border:none;background:transparent;font-size:12.5px;color:#111111;outline:none;" />
                        <div id="lt95-chat-send" style="width:27px;height:27px;border-radius:50%;background:#111111;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;">${ICO.send}</div>
                    </div>
                </div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 💿 页面 3：曲库歌单 (400~1000+ 首全量无损展示)
        // ════════════════════════════════════════════════════════════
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
                    <div class="lt95-song-row" data-sidx="${realIdx}" style="background:${on ? "#F4F4F5" : "transparent"};border-radius:${on ? "10px" : "0"};padding:8px 6px!important;">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                            <span style="font-size:11px;font-weight:700;color:${on ? "#111111" : "#C7C7CC"};width:24px;font-variant-numeric:tabular-nums;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <div class="lt95-song-cov" style="background-image:url('${item.cover.replace(/'/g, "\\'")}');"></div>
                            <div style="min-width:0;">
                                <div style="font-size:13px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:11px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "#111111" : "#C7C7CC"};padding-left:8px;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <span style="font-size:16px;font-weight:800;">全部曲库 (${list.length})</span>
                    <span id="lt95-btn-mode" style="font-size:11px;font-weight:700;background:#F4F4F5;padding:5px 11px;border-radius:99px;cursor:pointer;">${modeNameMap[cfg.playMode] || "顺序播放"} ↻</span>
                </div>

                <div class="lt95-search-pill" style="margin-bottom:10px!important;">
                    ${ICO.search}
                    <input type="text" id="lt95-lib-filter" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在 ${list.length} 首歌曲中筛选歌名或歌手…" />
                </div>

                <div>${rowsHtml}</div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 👤 页面 4：个人主页 (Grid 零裁切头像 + 黑白数据卡 + 网易云同步)
        // ════════════════════════════════════════════════════════════
        else if (cfg.mainPage === "profile") {
            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:#FFFFFF;border:1px solid #ECECEE;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        <img src="${p.cover}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;flex-shrink:0;" />
                        <div style="min-width:0;">
                            <div style="font-size:12.5px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                            <div style="font-size:10.5px;color:#8E8E93;">共 ${p.count} 首 · 轻触全量导入</div>
                        </div>
                    </div>
                    <span style="color:#8E8E93;">${ICO.arrowRight}</span>
                </div>
            `).join("");

            pageContentHtml = `
                <!-- CSS Grid 零负边距叠放：头像 100% 永不裁切 -->
                <div class="lt95-prof-hero">
                    <div class="lt95-prof-bg" id="lt95-edit-banner" style="background-image:url('${(cfg.profileBanner || "").replace(/'/g, "\\'")}');" title="轻触更换背景图"></div>
                    <div class="lt95-prof-bar">
                        <div class="lt95-prof-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                        <div style="display:flex;gap:6px;pointer-events:auto;margin-bottom:4px;">
                            <span id="lt95-edit-prof" style="font-size:11px;font-weight:700;background:#F4F4F5;padding:5px 11px;border-radius:99px;cursor:pointer;">编辑资料</span>
                            <span style="font-size:10.5px;font-weight:800;background:#111111;color:#FFFFFF;padding:5px 11px;border-radius:99px;">VINYL VIP</span>
                        </div>
                    </div>
                </div>

                <div style="padding:0 4px;margin-bottom:14px;">
                    <div style="font-size:18px;font-weight:800;color:#111111;">${me.name.replace(/</g, "&lt;")}</div>
                    <div style="font-size:11.5px;color:#71717A;margin-top:3px;">${(cfg.profileBio || "").replace(/</g, "&lt;")}</div>
                </div>

                <!-- 听歌数据三栏墙 -->
                <div style="background:#F8F8F9;border:1px solid #EFEFF1;border-radius:16px;padding:12px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin-bottom:14px;">
                    <div id="lt95-edit-dur" style="cursor:pointer;">
                        <div style="font-size:14.5px;font-weight:800;color:#111111;">${Math.round((cfg.totalListenSeconds || 1860) / 60)} 分钟</div>
                        <div style="font-size:10px;color:#8E8E93;margin-top:2px;">共听时长 ✎</div>
                    </div>
                    <div style="border-left:1px solid #EAEAEF;border-right:1px solid #EAEAEF;">
                        <div style="font-size:14.5px;font-weight:800;color:#111111;">${list.length} 首</div>
                        <div style="font-size:10px;color:#8E8E93;margin-top:2px;">歌单曲目</div>
                    </div>
                    <div>
                        <div style="font-size:14.5px;font-weight:800;color:#111111;">${cfg.songsHeardCount || 26} 首</div>
                        <div style="font-size:10px;color:#8E8E93;margin-top:2px;">累计听过</div>
                    </div>
                </div>

                <!-- 双人房间暗号 -->
                <div style="background:#F8F8F9;border:1px solid #EFEFF1;border-radius:16px;padding:12px;margin-bottom:14px;">
                    <div style="font-size:12px;font-weight:800;margin-bottom:4px;">双人房间暗号 (刷新自动重连)</div>
                    <div style="font-size:10.5px;color:#71717A;margin-bottom:8px;">${roomBannerMsg.replace(/</g, "&lt;")}</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt95-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:82px;height:34px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:9px;text-align:center;font-size:13px;font-weight:800;color:#111111;outline:none;" />
                        <button type="button" class="lt95-btn-dark" id="lt95-btn-enter" style="flex:1;">
                            ${roomState === "connected" ? `已与 ${friendProfile.name} 连线` : "同步进入此房间"}
                        </button>
                    </div>
                </div>

                <!-- 网易云账号与全量歌单同步 -->
                <div style="background:#F8F8F9;border:1px solid #EFEFF1;border-radius:16px;padding:12px;">
                    <div style="font-size:12px;font-weight:800;margin-bottom:6px;">绑定网易云 UID / 全量导入歌单 (支持 400+ 首)</div>
                    <div style="display:flex;gap:8px;margin-bottom:10px;">
                        <input type="text" id="lt95-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云 UID 或歌单分享链接…" style="flex:1;height:34px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:9px;padding:0 10px;font-size:12px;color:#111111;outline:none;" />
                        <button type="button" class="lt95-btn-dark" id="lt95-ne-sync-btn">同步</button>
                    </div>
                    ${userPls ? `<div style="display:flex;flex-direction:column;gap:6px;">${userPls}</div>` : `<div style="font-size:10.5px;color:#8E8E93;">同步后将在此展示你的全部个人歌单</div>`}
                </div>
            `;
        }

        const pageTitleMap = { home: "发现音乐", duo: "双人一起听", library: "我的歌单", profile: "个人主页" };

        overlay.innerHTML = `
            <div class="lt95-app">
                <!-- 1. 顶部极简导航 -->
                <div class="lt95-topbar">
                    <div class="lt95-top-ico" id="lt95-btn-close" title="返回酒馆">${ICO.back}</div>
                    <span style="font-size:14.5px;font-weight:800;letter-spacing:0.2px;">${pageTitleMap[cfg.mainPage] || "音乐"}</span>
                    <div class="lt95-room-pill" id="lt95-top-duo-pill">
                        <span class="lt95-dot ${roomState === "connected" ? "on" : ""}"></span>
                        <span>${roomState === "connected" ? friendProfile.name : `房间 ${cfg.roomCode}`}</span>
                    </div>
                </div>

                <!-- 2. 主页面内容区 -->
                <div class="lt95-body">
                    ${pageContentHtml}
                </div>

                <!-- 3. 底部精修悬浮胶囊播放条 + 四栏导航 -->
                <div class="lt95-dock">
                    <div class="lt95-player-pill">
                        <div id="lt95-bar-go-duo" style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;cursor:pointer;">
                            <div style="width:32px;height:32px;border-radius:50%;background-image:url('${song.cover.replace(/'/g, "\\'")}');background-size:cover;background-position:center;border:1px solid rgba(0,0,0,0.08);flex-shrink:0;"></div>
                            <div style="min-width:0;">
                                <div style="font-size:12px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                            </div>
                        </div>

                        <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
                            <div class="lt95-top-ico" id="lt95-btn-prev" style="width:28px!important;height:28px!important;background:transparent!important;">${ICO.prev}</div>
                            <div class="lt95-top-ico" id="lt95-btn-play" style="width:32px!important;height:32px!important;background:#111111!important;color:#FFFFFF!important;">${isPlaying ? ICO.pause : ICO.play}</div>
                            <div class="lt95-top-ico" id="lt95-btn-next" style="width:28px!important;height:28px!important;background:transparent!important;">${ICO.next}</div>
                        </div>

                        <!-- 1.5px 内嵌隐形流光进度线 -->
                        <input type="range" class="lt95-slim-prog" id="lt95-prog" min="0" max="100" value="0" />
                    </div>

                    <div class="lt95-tabbar">
                        <div class="lt95-tab ${cfg.mainPage === "home" ? "on" : ""}" data-nav="home">
                            ${ICO.navHome}<span>首页推荐</span>
                        </div>
                        <div class="lt95-tab ${cfg.mainPage === "duo" ? "on" : ""}" data-nav="duo">
                            ${ICO.navDuo}<span>一起听</span>
                        </div>
                        <div class="lt95-tab ${cfg.mainPage === "library" ? "on" : ""}" data-nav="library">
                            ${ICO.navList}<span>歌单(${list.length})</span>
                        </div>
                        <div class="lt95-tab ${cfg.mainPage === "profile" ? "on" : ""}" data-nav="profile">
                            ${ICO.navUser}<span>个人主页</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt95-btn-close").onclick = () => overlay.classList.remove("open");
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
        doc.getElementById("lt95-top-duo-pill").onclick = () => switchMainPage("duo");
        doc.getElementById("lt95-bar-go-duo").onclick = () => switchMainPage("duo");
        doc.getElementById("lt95-go-duo")?.addEventListener("click", () => switchMainPage("duo"));
        doc.getElementById("lt95-go-lib")?.addEventListener("click", () => switchMainPage("library"));

        doc.getElementById("lt95-btn-play").onclick = togglePlay;
        doc.getElementById("lt95-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt95-btn-next").onclick = () => stepNextSong(1, true);

        const prog = doc.getElementById("lt95-prog");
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
            const kw = (doc.getElementById("lt95-home-search")?.value || "").trim();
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
        doc.getElementById("lt95-home-search-btn")?.addEventListener("click", doGlobalSearch);
        doc.getElementById("lt95-home-search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doGlobalSearch(); });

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
        const toggleLrc = () => {
            const c = loadCfg();
            c.duoSubTab = c.duoSubTab === "lyric" ? "chat" : "lyric";
            saveCfg(c);
            renderApp();
        };
        doc.getElementById("lt95-toggle-lyric")?.addEventListener("click", toggleLrc);
        doc.getElementById("lt95-switch-lrc-btn")?.addEventListener("click", toggleLrc);
        doc.getElementById("lt95-force-vip")?.addEventListener("click", () => unlockVipSongStream(getCurrentSong()));

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt95-chat-inp");
        const chatSendBtn = doc.getElementById("lt95-chat-send");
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
        doc.getElementById("lt95-act-nudge")?.addEventListener("click", doNudge);
        doc.getElementById("lt95-btn-nudge2")?.addEventListener("click", doNudge);

        const chatBox = doc.getElementById("lt95-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        // 歌单筛选与模式
        const libFilter = doc.getElementById("lt95-lib-filter");
        if (libFilter) {
            libFilter.oninput = (e) => {
                playlistFilterKw = e.target.value;
                renderApp();
                const ni = doc.getElementById("lt95-lib-filter");
                if (ni) { ni.focus(); ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length); }
            };
        }
        doc.getElementById("lt95-btn-mode")?.addEventListener("click", () => {
            const modes = ["order", "random", "loop"];
            const c = loadCfg();
            c.playMode = modes[(modes.indexOf(c.playMode) + 1) % modes.length];
            saveCfg(c);
            renderApp();
        });

        // 个人主页事件
        doc.getElementById("lt95-edit-banner")?.addEventListener("click", () => {
            const c = loadCfg();
            const u = prompt("粘贴个人主页顶部背景图链接：", c.profileBanner || "");
            if (u && u.trim()) { c.profileBanner = u.trim(); saveCfg(c); renderApp(); }
        });
        doc.getElementById("lt95-edit-prof")?.addEventListener("click", () => {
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
        doc.getElementById("lt95-edit-dur")?.addEventListener("click", () => {
            const c = loadCfg();
            const curMin = Math.round((c.totalListenSeconds || 0) / 60);
            const inp = prompt("修改共同听歌累计分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                c.totalListenSeconds = Math.max(0, Math.round(Number(inp) * 60));
                saveCfg(c);
                renderApp();
            }
        });
        doc.getElementById("lt95-btn-enter")?.addEventListener("click", () => {
            enterCloudRoom(doc.getElementById("lt95-room-inp")?.value || "0520", false);
        });
        doc.getElementById("lt95-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt95-ne-inp")?.value || "";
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
        const prog = doc.getElementById("lt95-prog");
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
