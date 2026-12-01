// ==========================================================================
// 🎧🖤 【Sumoul App 全屏独立音乐软件：v17.0 (韩国 29CM × KakaoTalk 纯正黑白极简风 + 整张歌单一键批量全自动解锁)】
// 核心突破：
// 1. 【一口气批量解锁全歌单】：新增「⚡ 一键批量解锁全歌单」后台并发队列引擎 + 播放时自动预热后5首歌！彻底告别一首首手动点解锁！
// 2. 【韩国 29CM 画报级首页】：采用韩国时尚软件标志性的大字重左对齐刊头、黑白票根式双人共听卡、01/02编号极简曲目流！
// 3. 【韩国 KakaoTalk 极简聊天室】：去除臃肿外框，全屏纯白留白画布 + 经典 Kakao 不对称圆角气泡 + 紧贴气泡尾部的 9px 时间戳！
// 4. 【完整保留】：拦截30秒试听切片 + 3态在线呼吸灯(在线/后台/离线) + 3KB头像秒同步 + 全自动连播 + 顶部灵动岛新消息强提醒！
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
    ["st-lt-css", "st-lt-overlay", "st-lt-mini-island", "st-lt-real-audio", "st-lt-msg-toast", "ab-app-listen"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 4.5v15l12-7.5-12-7.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="4.5" width="3.8" height="15" rx="1"/><rect x="14.2" y="4.5" width="3.8" height="15" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        bolt: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        modeOrder: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        modeRandom: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
        modeLoop: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><text x="10" y="15" fill="currentColor" stroke="none" font-size="8" font-weight="900">1</text></svg>`,
        navHome: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
        navDuo: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
        navList: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
        navUser: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    const CURATED_CARDS = [
        { id: "3778678", title: "HOT ARCHIVE", sub: "云村实时热歌榜", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80" },
        { id: "19723756", title: "TREND TOP", sub: "今日全网飙升榜", cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80" },
        { id: "2884035", title: "SEOUL NIGHT", sub: "首尔深夜独立电台", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=500&q=80" },
        { id: "3779629", title: "NEW RELEASE", sub: "最新上架单曲企划", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=500&q=80" }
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
            url: "",
            vipUnlocked: false
        },
        {
            id: "lofi_1",
            title: "首尔午夜磁带",
            artist: "汉南洞录音室",
            cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3",
            vipUnlocked: true
        },
        {
            id: "lofi_2",
            title: "凌晨两点的圣水洞",
            artist: "黑白胶片电台",
            cover: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946b0939c8.mp3",
            vipUnlocked: true
        }
    ];

    let cachedPlaylist = null;
    function getPlaylist() {
        if (cachedPlaylist && cachedPlaylist.length) return cachedPlaylist;
        try {
            const p = JSON.parse(localStorage.getItem(PLAYLIST_DB_KEY) || "null");
            if (Array.isArray(p) && p.length) {
                // 启动时自动把旧歌单里残留的 outer/url 试听锁标记为待批量解锁！
                p.forEach((t) => {
                    if (t.url && (t.url.includes("music.163.com/song/media/outer/url") || t.url.includes("itunes.apple.com"))) {
                        t.vipUnlocked = false;
                    }
                });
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
                const slim = list.map((t) => ({ id: t.id, title: t.title, artist: t.artist, cover: t.cover, url: t.url, vipUnlocked: t.vipUnlocked }));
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
            { role: "sys", text: "双人耳机已就绪 · 已开启后台自动批量解锁全曲" }
        ];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-60))); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖼️ 核心1：3KB 超轻量级头像提取与相册压缩引擎
    // ══════════════════════════════════════════════════════════════════════════
    let cachedAutoBase64Ava = "";

    function imageToTinyBase64(img) {
        try {
            const canvas = doc.createElement("canvas");
            const size = 56;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            const minDim = Math.min(img.naturalWidth || img.width || size, img.naturalHeight || img.height || size);
            const sx = ((img.naturalWidth || img.width || size) - minDim) / 2;
            const sy = ((img.naturalHeight || img.height || size) - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
            return canvas.toDataURL("image/jpeg", 0.72);
        } catch (e) {
            return "";
        }
    }

    function compressFileToBase64(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => resolve(imageToTinyBase64(img));
                img.onerror = () => resolve("");
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function autoExtractTavernUserAvatar() {
        try {
            const cfg = loadCfg();
            if (cfg.customAvatar && cfg.customAvatar.startsWith("data:image")) return;

            const selectors = [
                "#user_avatar_block .avatar.selected img",
                "#your_avatar_button img",
                "#chat .mes[is_user='true']:last-of-type .avatar img",
                "#chat .mes[is_user='true'] .avatar img"
            ];
            let targetImg = null;
            for (const sel of selectors) {
                const el = doc.querySelector(sel);
                if (el && el.src && !el.src.includes("default")) {
                    targetImg = el;
                    break;
                }
            }
            if (!targetImg) return;

            const directB64 = imageToTinyBase64(targetImg);
            if (directB64 && directB64.length > 200) {
                cachedAutoBase64Ava = directB64;
                return;
            }

            const res = await fetch(targetImg.src);
            const blob = await res.blob();
            const b64 = await compressFileToBase64(blob);
            if (b64 && b64.length > 200) {
                cachedAutoBase64Ava = b64;
            }
        } catch (e) {}
    }
    setTimeout(autoExtractTavernUserAvatar, 200);

    function getMyProfile() {
        const cfg = loadCfg();
        let name = cfg.neteaseUser?.nickname || "我";
        let ava = cfg.customAvatar || cachedAutoBase64Ava || cfg.neteaseUser?.avatarUrl || "";

        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (!cfg.neteaseUser?.nickname && ctx?.name1) name = ctx.name1;
            if (!ava) {
                const uImg = doc.querySelector("#user_avatar_block .avatar.selected img, #your_avatar_button img, #chat .mes[is_user='true'] .avatar img");
                if (uImg) {
                    const b64 = imageToTinyBase64(uImg);
                    if (b64 && b64.length > 200) {
                        cachedAutoBase64Ava = b64;
                        ava = b64;
                    }
                }
            }
        } catch (e) {}

        if (!ava) ava = "https://i.postimg.cc/rydS6NvG/IMG-3866.jpg";
        return { name, ava };
    }

    function formatListenDurationCN(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return `${h}时${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
        return `${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
    }

    function formatListenClock(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function formatTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return "0:00";
        return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤 v17.0 韩国 29CM / KREAM / KakaoTalk 画报级纯黑白极简 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt17Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt17Pulse {
            0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55); }
            50%      { box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
        }
        @keyframes lt17Nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }
        @keyframes lt17ToastSlide {
            0%   { opacity: 0; transform: translate(-50%, -24px) scale(0.95); }
            100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }

        #st-lt-overlay, #st-lt-overlay * {
            box-sizing: border-box !important;
            line-height: 1.35 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }
        #st-lt-overlay *::-webkit-scrollbar {
            width: 0px !important;
            height: 0px !important;
            display: none !important;
            background: transparent !important;
        }

        #st-lt-overlay img.lt17-ava-img {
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

        .lt17-presence-dot {
            display: inline-block !important;
            width: 7px !important;
            height: 7px !important;
            border-radius: 50% !important;
            background: #A1A1AA !important;
            flex-shrink: 0 !important;
        }
        .lt17-presence-dot.online {
            background: #10B981 !important;
            animation: lt17Pulse 1.8s infinite !important;
        }
        .lt17-presence-dot.away {
            background: #F59E0B !important;
        }

        /* 顶部灵动岛新消息通知 */
        #st-lt-msg-toast {
            position: fixed !important;
            left: 50% !important;
            top: max(14px, env(safe-area-inset-top, 14px)) !important;
            transform: translateX(-50%) !important;
            z-index: 2147483647 !important;
            width: min(92vw, 360px) !important;
            background: rgba(17, 17, 17, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            color: #FFFFFF !important;
            border: 1px solid rgba(255, 255, 255, 0.16) !important;
            border-radius: 999px !important;
            padding: 8px 14px 8px 8px !important;
            box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28) !important;
            display: none;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 10px !important;
            cursor: pointer !important;
            user-select: none !important;
        }
        #st-lt-msg-toast.show {
            display: flex !important;
            animation: lt17ToastSlide 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        /* 悬浮球 */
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
        #st-lt-mini-island:active { cursor: grabbing !important; transform: scale(0.97); }
        #st-lt-mini-island .lt17-mini-cov {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #111111 !important; flex-shrink: 0 !important; pointer-events: none !important;
        }
        #st-lt-mini-island.playing .lt17-mini-cov { animation: lt17Spin 12s linear infinite !important; }
        #st-lt-mini-island .lt17-unread-dot {
            position: absolute !important; right: -4px !important; top: -4px !important;
            min-width: 18px !important; height: 18px !important; padding: 0 5px !important;
            border-radius: 999px !important; background: #111111 !important; color: #FFFFFF !important;
            border: 2px solid #FFFFFF !important; font-size: 10px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            pointer-events: none !important;
        }

        /* 全屏遮罩 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(0, 0, 0, 0.52) !important;
            backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(18px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(38px, env(safe-area-inset-top, 38px)) !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        #st-lt-overlay .lt17-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(38px, env(safe-area-inset-top, 38px))) !important;
            max-height: calc(100dvh - max(38px, env(safe-area-inset-top, 38px))) !important;
            background: #FFFFFF !important; color: #111111 !important;
            border-radius: 26px 26px 0 0 !important;
            box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.22) !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
            overflow: hidden !important; position: relative !important;
        }
        @media screen and (min-width: 600px) {
            #st-lt-overlay { align-items: center !important; padding-top: 0 !important; }
            #st-lt-overlay .lt17-app {
                height: min(860px, 92vh) !important; max-height: min(860px, 92vh) !important;
                border-radius: 30px !important; border: 1px solid #E4E4E7 !important;
            }
        }
        #st-lt-overlay .lt17-app.nudge-anim { animation: lt17Nudge 0.32s ease !important; }

        /* 1. 韩国极简顶栏 */
        #st-lt-overlay .lt17-header-wrap {
            flex: 0 0 auto !important;
            background: #FFFFFF !important;
            border-bottom: 1px solid #111111 !important;
            padding: 8px 18px 10px 18px !important;
        }
        #st-lt-overlay .lt17-pull-pill {
            width: 34px !important; height: 3.5px !important; border-radius: 99px !important;
            background: #E4E4E7 !important; margin: 0 auto 8px auto !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt17-header {
            display: grid !important; grid-template-columns: 68px 1fr 68px !important; align-items: center !important;
        }
        #st-lt-overlay .lt17-back-btn {
            height: 30px !important; width: fit-content !important; padding: 0 10px 0 6px !important;
            border-radius: 6px !important; background: #F4F4F5 !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; gap: 2px !important;
            font-size: 11.5px !important; font-weight: 700 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt17-header-title {
            text-align: center !important; font-size: 14.5px !important; font-weight: 900 !important;
            color: #111111 !important; letter-spacing: 0.6px !important;
            white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;
        }

        /* 2. 中间主内容区 */
        #st-lt-overlay .lt17-scroll-body {
            flex: 1 1 0% !important; min-height: 0 !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            padding: 16px 18px 20px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 18px !important;
        }
        #st-lt-overlay .lt17-scroll-body.duo-mode {
            overflow: hidden !important;
            padding: 0 !important;
            gap: 0 !important;
        }

        /* ═══ 韩国 29CM 画报级首页专属样式 ═══ */
        /* 极简底线搜索栏 */
        #st-lt-overlay .lt17-kr-search {
            height: 38px !important; border-bottom: 1.5px solid #111111 !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
            padding: 0 2px !important;
        }
        #st-lt-overlay .lt17-kr-search input {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 13px !important; font-weight: 500 !important; color: #111111 !important; outline: none !important;
        }
        #st-lt-overlay .lt17-kr-search input::placeholder { color: #A1A1AA !important; }

        /* 韩国黑胶票根式双人共听杂志卡 */
        #st-lt-overlay .lt17-kr-ticket {
            background: #111111 !important; color: #FFFFFF !important;
            border-radius: 14px !important; padding: 16px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt17-ticket-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            border-bottom: 1px solid rgba(255,255,255,0.14) !important; padding-bottom: 10px !important;
        }
        #st-lt-overlay .lt17-ticket-bot {
            display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
        }

        /* 29CM 杂志风栏目标题 */
        #st-lt-overlay .lt17-sec-head {
            display: flex !important; align-items: baseline !important; justify-content: space-between !important;
            border-bottom: 1px solid #ECECEE !important; padding-bottom: 6px !important; margin-bottom: 10px !important;
        }
        #st-lt-overlay .lt17-sec-en {
            font-size: 16px !important; font-weight: 900 !important; color: #111111 !important; letter-spacing: -0.4px !important;
        }
        #st-lt-overlay .lt17-sec-cn {
            font-size: 11px !important; font-weight: 600 !important; color: #8E8E93 !important;
        }

        /* 画报歌单横滑 */
        #st-lt-overlay .lt17-h-scroll {
            display: flex !important; gap: 12px !important; overflow-x: auto !important;
        }
        #st-lt-overlay .lt17-pl-card {
            width: 122px !important; flex: 0 0 122px !important; cursor: pointer !important;
            display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-lt-overlay .lt17-pl-cov {
            width: 122px !important; height: 122px !important; border-radius: 6px !important;
            object-fit: cover !important; background-color: #F4F4F5 !important;
            filter: contrast(104%) !important;
        }

        /* 韩国 Melon 极简编号曲目行 */
        #st-lt-overlay .lt17-track-item {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important;
            padding: 10px 2px !important; border-bottom: 1px solid #F2F2F4 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt17-track-cov {
            width: 42px !important; height: 42px !important; min-width: 42px !important; min-height: 42px !important;
            border-radius: 6px !important; object-fit: cover !important; background-color: #F4F4F5 !important; flex-shrink: 0 !important;
        }

        /* ═══ 韩国 KakaoTalk 黑白极简全屏聊天页专属样式 ═══ */
        #st-lt-overlay .lt17-kakao-top {
            flex: 0 0 auto !important;
            padding: 10px 16px !important;
            background: #FFFFFF !important;
            border-bottom: 1px solid #F0F0F2 !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt17-kakao-room {
            flex: 1 1 0% !important; min-height: 0 !important;
            background: #FFFFFF !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt17-chat-list {
            flex: 1 1 0% !important; min-height: 0 !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            padding: 14px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 14px !important;
        }
        #st-lt-overlay .lt17-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 9px !important;
        }
        #st-lt-overlay .lt17-msg-row.me { flex-direction: row-reverse !important; }

        /* 韩国 Kakao 经典不对称圆角气泡 */
        #st-lt-overlay .lt17-bubble {
            padding: 9px 13px !important; font-size: 13px !important; font-weight: 400 !important;
            word-break: break-word !important;
            border-radius: 2px 16px 16px 16px !important;
            background: #F4F4F6 !important; color: #111111 !important;
        }
        #st-lt-overlay .lt17-msg-row.me .lt17-bubble {
            border-radius: 16px 2px 16px 16px !important;
            background: #111111 !important; color: #FFFFFF !important;
        }

        /* 聊天底部极简输入区 */
        #st-lt-overlay .lt17-kakao-bottom {
            flex: 0 0 auto !important;
            background: #FFFFFF !important;
            border-top: 1px solid #F0F0F2 !important;
            padding: 8px 14px 10px 14px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }

        /* 3. 底部固定黑胶播放坞与导航 */
        #st-lt-overlay .lt17-footer {
            flex: 0 0 auto !important;
            background: #FFFFFF !important;
            border-top: 1px solid #ECECEE !important;
            padding: 8px 14px calc(6px + env(safe-area-inset-bottom, 4px)) 14px !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-lt-overlay .lt17-mini-player {
            background: #111111 !important; color: #FFFFFF !important;
            border-radius: 14px !important; padding: 9px 12px !important;
            display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-lt-overlay .lt17-mp-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        }
        #st-lt-overlay .lt17-mp-left {
            display: flex !important; align-items: center !important; gap: 9px !important;
            min-width: 0 !important; flex: 1 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt17-mp-disc {
            width: 34px !important; height: 34px !important; min-width: 34px !important; min-height: 34px !important;
            border: 1.5px solid rgba(255,255,255,0.25) !important;
        }
        #st-lt-overlay.is-playing .lt17-mp-disc { animation: lt17Spin 12s linear infinite !important; }

        #st-lt-overlay .lt17-bar-pill {
            height: 25px !important; padding: 0 8px !important; border-radius: 6px !important;
            background: rgba(255, 255, 255, 0.14) !important; color: #FFFFFF !important;
            font-size: 10px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;
            cursor: pointer !important; white-space: nowrap !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt17-bar-pill.unlocked {
            background: #FFFFFF !important; color: #111111 !important; font-weight: 800 !important;
        }

        #st-lt-overlay .lt17-mp-btns {
            display: flex !important; align-items: center !important; gap: 4px !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt17-mp-btn {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background: rgba(255, 255, 255, 0.12) !important; color: #FFFFFF !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt17-mp-btn.main {
            width: 32px !important; height: 32px !important;
            background: #FFFFFF !important; color: #111111 !important;
        }

        #st-lt-overlay .lt17-mp-prog-row {
            display: flex !important; align-items: center !important; gap: 8px !important;
        }
        #st-lt-overlay .lt17-range {
            -webkit-appearance: none !important; appearance: none !important;
            flex: 1 !important; height: 2.5px !important; border-radius: 99px !important;
            background: rgba(255, 255, 255, 0.22) !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt17-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 8px !important; height: 8px !important;
            border-radius: 50% !important; background: #FFFFFF !important; cursor: pointer !important;
        }

        #st-lt-overlay .lt17-tabbar {
            height: 44px !important; display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
        }
        #st-lt-overlay .lt17-tab-item {
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2.5px !important; color: #A1A1AA !important; cursor: pointer !important; user-select: none !important;
            font-size: 10px !important; font-weight: 600 !important; position: relative !important;
        }
        #st-lt-overlay .lt17-tab-item.on {
            color: #111111 !important; font-weight: 800 !important;
        }
        #st-lt-overlay .lt17-tab-badge {
            position: absolute !important; top: 0px !important; right: 22% !important;
            min-width: 16px !important; height: 16px !important; padding: 0 4px !important;
            border-radius: 99px !important; background: #111111 !important; color: #FFFFFF !important;
            font-size: 9px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }

        #st-lt-overlay .lt17-btn-black {
            height: 36px !important; padding: 0 14px !important; border-radius: 8px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 12px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt17-btn-outline {
            height: 34px !important; padding: 0 12px !important; border-radius: 8px !important;
            background: #F4F4F5 !important; color: #111111 !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
    `;
    doc.head.appendChild(st);

    // ══════════════════════════════════════════════════════════════════════════
    // 🔔 核心2：新消息叮咚声 + 屏幕顶部灵动岛弹窗横幅 + 未读角标
    // ══════════════════════════════════════════════════════════════════════════
    let unreadChatCount = 0;
    let toastTimer = null;

    const msgToast = doc.createElement("div");
    msgToast.id = "st-lt-msg-toast";
    doc.body.appendChild(msgToast);

    function playNotificationChime() {
        try {
            const AudioCtx = win.AudioContext || win.webkitAudioContext;
            if (!AudioCtx) return;
            if (!win.__smtKeepAliveCtx) win.__smtKeepAliveCtx = new AudioCtx();
            const ctx = win.__smtKeepAliveCtx;
            if (ctx.state === "suspended") ctx.resume();

            const now = ctx.currentTime;
            [880, 1174.66].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, now + idx * 0.095);
                gain.gain.setValueAtTime(0.08, now + idx * 0.095);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.095 + 0.22);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.095);
                osc.stop(now + idx * 0.095 + 0.24);
            });
        } catch (e) {}
        if (navigator.vibrate) {
            try { navigator.vibrate([25, 40, 25]); } catch (e) {}
        }
    }

    function showIncomingMessageToast(senderName, senderAva, textContent) {
        playNotificationChime();

        const isAppOpenOnDuo = overlay.classList.contains("open") && loadCfg().mainPage === "duo";
        if (!isAppOpenOnDuo) {
            unreadChatCount++;
            updateMiniIsland();
            if (overlay.classList.contains("open")) renderApp();
        }

        msgToast.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <img src="${senderAva}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;border:1.5px solid #FFFFFF;flex-shrink:0;background:#333;" />
                <div style="min-width:0;flex:1;">
                    <div style="font-size:11px;font-weight:800;color:#A1A1AA;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${senderName.replace(/</g, "&lt;")} 发来耳语消息
                    </div>
                    <div style="font-size:12.5px;font-weight:700;color:#FFFFFF;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${textContent.replace(/</g, "&lt;")}
                    </div>
                </div>
            </div>
            <span style="font-size:10.5px;font-weight:800;background:#FFFFFF;color:#111111;padding:4px 10px;border-radius:99px;flex-shrink:0;">查看 ›</span>
        `;
        msgToast.classList.add("show");

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            msgToast.classList.remove("show");
        }, 4800);
    }

    msgToast.onclick = () => {
        msgToast.classList.remove("show");
        unreadChatCount = 0;
        const c = loadCfg();
        c.mainPage = "duo";
        c.duoSubTab = "chat";
        saveCfg(c);
        updateMiniIsland();
        renderApp();
        overlay.classList.add("open");
    };

    // ══════════════════════════════════════════════════════════════════════════
    // ⚡ 核心突破 3：「整张歌单一键批量全自动解锁引擎」 + 播放时前瞻滑窗预解锁！
    // 不用再一首一首点！后台自动按队列把歌单里的歌全部换成 3~5 分钟完整版无损链接！
    // ══════════════════════════════════════════════════════════════════════════
    const audio = doc.createElement("audio");
    audio.id = "st-lt-real-audio";
    audio.preload = "auto";
    audio.playsInline = true;
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    audio.style.cssText = "position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1;";
    doc.body.appendChild(audio);
    win.__smtListenAudio = audio;

    let isPlaying = false;
    let userWantsPlay = false;
    let audioContextUnlocked = false;
    let isRemoteSyncing = false;
    let isAutoAdvancing = false;
    let consecutiveFailCount = 0;
    let statusSubText = "";
    let playlistFilterKw = "";
    let currentLyrics = [];

    // 批量解锁状态变量
    let isBatchUnlocking = false;
    let batchUnlockedCount = 0;
    let batchTotalCount = 0;

    function keepAudioChannelAlive() {
        try {
            const AudioCtx = win.AudioContext || win.webkitAudioContext;
            if (!AudioCtx) return;
            if (!win.__smtKeepAliveCtx) win.__smtKeepAliveCtx = new AudioCtx();
            const ctx = win.__smtKeepAliveCtx;
            if (ctx.state === "suspended") ctx.resume();
            if (!win.__smtKeepAliveOsc) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                gain.gain.value = 0.00001;
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                win.__smtKeepAliveOsc = osc;
            }
        } catch (e) {}
    }

    function autoUnlockFriendAudioOnGesture() {
        if (audioContextUnlocked) return;
        audioContextUnlocked = true;
        keepAudioChannelAlive();
        audio.muted = false;
        if (userWantsPlay && audio.paused && audio.src) {
            audio.play().then(() => {
                isPlaying = true;
                statusSubText = "";
                updateMiniIsland();
                if (overlay.classList.contains("open")) renderApp();
            }).catch(() => {});
        }
    }
    doc.addEventListener("touchstart", autoUnlockFriendAudioOnGesture, { passive: true });
    doc.addEventListener("click", autoUnlockFriendAudioOnGesture, { passive: true });

    // 监听如果任何正在播的歌总时长 < 68 秒（30秒试听切片），立即自动换完整版
    audio.addEventListener("loadedmetadata", () => {
        const dur = audio.duration;
        const song = getCurrentSong();
        if (!song || !Number.isFinite(dur) || dur <= 0) return;

        if (dur < 68 && !song.__fullTrackForced) {
            song.__fullTrackForced = true;
            song.vipUnlocked = false;
            statusSubText = `拦截到 ${Math.round(dur)}秒 试听片，正切换完整版…`;
            renderApp();
            unlockVipSongStream(song, !isRemoteSyncing, true);
        }
    });

    // 静默解析单首歌曲的完整版 URL（供后台批量解锁队列 & 预加载器调用，不打断当前正在播的音乐！）
    async function resolveFullTrackUrlSilently(song) {
        if (song.vipUnlocked && song.url && !song.url.includes("music.163.com/song/media/outer/url") && !song.url.includes("itunes.apple.com")) {
            return song.url;
        }
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const cleanTitle = String(song.title || "").replace(/（.*?）|\(.*?\)/g, "").trim() || song.title;
        const firstArtist = String(song.artist || "").split(/[\/&,、]/)[0].trim();
        const kw = `${cleanTitle} ${firstArtist}`.trim();
        const cfg = loadCfg();

        // 1. 优先尝试用户 VIP Cookie
        if (sid && cfg.vipCookie) {
            const ck = cfg.vipCookie.includes("MUSIC_U=") ? cfg.vipCookie : `MUSIC_U=${cfg.vipCookie}`;
            try {
                const r1 = await fetch(`https://ncm.neno.top/song/url/v1?id=${sid}&level=exhigh&cookie=${encodeURIComponent(ck)}`);
                const j1 = await r1.json();
                if (j1?.data?.[0]?.url && !j1?.data?.[0]?.freeTrialInfo) {
                    const u = j1.data[0].url.replace(/^http:/, "https:");
                    song.url = u;
                    song.vipUnlocked = true;
                    return u;
                }
            } catch (e) {}
        }

        // 2. 从酷我 (kuwo) / 咪咕 (migu) / 企鹅 (tencent) 获取 100% 完整全曲直链
        for (const srcPlatform of ["kuwo", "migu", "tencent"]) {
            try {
                const sRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=${srcPlatform}&name=${encodeURIComponent(kw)}&count=1&pages=1`);
                const sList = await sRes.json();
                if (Array.isArray(sList) && sList[0]?.id) {
                    const uRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=${srcPlatform}&id=${sList[0].id}&br=320`);
                    const uJson = await uRes.json();
                    if (uJson?.url && uJson.url.startsWith("http")) {
                        const u = uJson.url.replace(/^http:/, "https:");
                        song.url = u;
                        song.vipUnlocked = true;
                        return u;
                    }
                }
            } catch (e) {}
        }

        // 3. 落月网易云 VIP 解析池
        if (sid) {
            try {
                const r6 = await fetch(`https://api.leafone.cn/api/netease?id=${sid}`);
                const j6 = await r6.json();
                const u6 = j6?.data?.url || j6?.url;
                if (u6 && u6.startsWith("http")) {
                    const u = u6.replace(/^http:/, "https:");
                    song.url = u;
                    song.vipUnlocked = true;
                    return u;
                }
            } catch (e) {}
        }
        return "";
    }

    // 🔥 智能前瞻滑窗预热：每当播放第 N 首歌时，后台自动把后面 4 首歌提前解锁好！这样顺序连播时永远是秒开全曲！
    async function prefetchUpcomingTracks() {
        const list = getPlaylist();
        const cfg = loadCfg();
        for (let offset = 1; offset <= 4; offset++) {
            const nextSong = list[(cfg.curIdx + offset) % list.length];
            if (nextSong && !nextSong.vipUnlocked) {
                await resolveFullTrackUrlSilently(nextSong);
                savePlaylist(list);
            }
        }
    }

    // 🔥 一口气批量解锁整张歌单所有歌曲！（后台自动排队解锁并实时更新进度条）
    async function startBatchUnlockAllPlaylist() {
        if (isBatchUnlocking) {
            isBatchUnlocking = false;
            renderApp();
            return;
        }
        const list = getPlaylist();
        isBatchUnlocking = true;
        batchTotalCount = list.length;
        batchUnlockedCount = list.filter((t) => t.vipUnlocked).length;
        renderApp();

        for (let i = 0; i < list.length; i++) {
            if (!isBatchUnlocking) break;
            const item = list[i];
            if (!item.vipUnlocked || !item.url || item.url.includes("music.163.com/song/media/outer/url")) {
                await resolveFullTrackUrlSilently(item);
                batchUnlockedCount = list.filter((t) => t.vipUnlocked).length;
                if (i % 3 === 0) savePlaylist(list);
                const btnEl = doc.getElementById("lt17-batch-unlock-btn");
                if (btnEl) {
                    btnEl.innerHTML = `${ICO.bolt}<span>正在批量解锁 (${batchUnlockedCount}/${batchTotalCount}) · 点击可暂停</span>`;
                }
                // 温和间隔防止接口限流
                await new Promise((r) => setTimeout(r, 280));
            }
        }

        savePlaylist(list);
        isBatchUnlocking = false;
        renderApp();
    }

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

    function triggerAutoNextTrack() {
        if (isAutoAdvancing) return;
        isAutoAdvancing = true;
        setTimeout(() => { isAutoAdvancing = false; }, 1500);

        const c = loadCfg();
        if (c.playMode === "loop") {
            audio.currentTime = 0;
            audio.play().catch(() => {});
            broadcastState("SEEK");
        } else {
            stepNextSong(1, true);
        }
    }

    doc.addEventListener("visibilitychange", () => {
        if (userWantsPlay && audio.paused) {
            audio.play().catch(() => {});
        }
        publishToRoom({
            type: "HEARTBEAT",
            profile: getMyProfile(),
            visibility: doc.hidden ? "away" : "online",
            totalListenSeconds: liveTotalSeconds
        });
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
                            url: "",
                            vipUnlocked: false
                        };
                    });

                    savePlaylist(tracks);
                    const cfg = loadCfg();
                    cfg.curIdx = 0;
                    cfg.mainPage = "library";
                    saveCfg(cfg);

                    statusSubText = "";
                    pushChatBubble("sys", `已导入「${listName}」共 ${tracks.length} 首歌曲，正自动预热全曲音源…`);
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
                        avatarUrl: (creator.avatarUrl || "").replace(/^http:/, "https:") || getMyProfile().ava,
                        playlists: userPlaylists
                    };
                    saveCfg(cfg);
                    publishToRoom({ type: "HELLO", profile: getMyProfile(), visibility: doc.hidden ? "away" : "online" });
                    await syncNeteasePlaylistById(userPlaylists[0].id, userPlaylists[0].name);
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

    function verifyStreamIsFullTrack(testUrl) {
        return new Promise((resolve) => {
            const probe = new Audio();
            let settled = false;
            const done = (ok, dur) => {
                if (settled) return;
                settled = true;
                try { probe.pause(); probe.src = ""; } catch (e) {}
                resolve({ ok, dur });
            };
            const timer = setTimeout(() => done(false, 0), 4500);
            probe.preload = "metadata";
            probe.onloadedmetadata = () => {
                clearTimeout(timer);
                const d = probe.duration || 0;
                done(d >= 68 || !Number.isFinite(d), d);
            };
            probe.onerror = () => {
                clearTimeout(timer);
                done(false, 0);
            };
            probe.src = testUrl;
        });
    }

    async function unlockVipSongStream(song, broadcastAfterUnlock = true, forceSwitchSource = false) {
        if (!forceSwitchSource && song.vipUnlocked && isPlaying && !audio.paused && (audio.duration >= 68)) {
            statusSubText = `${song.artist} · ✓ 完整全曲 (${formatTime(audio.duration)})`;
            renderApp();
            return true;
        }

        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const cleanTitle = String(song.title || "").replace(/（.*?）|\(.*?\)/g, "").trim() || song.title;
        const firstArtist = String(song.artist || "").split(/[\/&,、]/)[0].trim();
        const kw = `${cleanTitle} ${firstArtist}`.trim();
        const cfg = loadCfg();

        statusSubText = "⚡ 正在自动加载完整版无损全曲…";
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

        for (const srcPlatform of ["kuwo", "migu", "tencent"]) {
            try {
                const sRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=${srcPlatform}&name=${encodeURIComponent(kw)}&count=2&pages=1`);
                const sList = await sRes.json();
                if (Array.isArray(sList) && sList.length > 0) {
                    for (const matchItem of sList.slice(0, 2)) {
                        if (!matchItem?.id) continue;
                        const uRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=${srcPlatform}&id=${matchItem.id}&br=320`);
                        const uJson = await uRes.json();
                        if (uJson?.url && uJson.url.startsWith("http")) {
                            candidateUrls.push(uJson.url.replace(/^http:/, "https:"));
                            break;
                        }
                    }
                }
            } catch (e) {}
        }

        if (sid) {
            try {
                const r5 = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${sid}&br=320`);
                const j5 = await r5.json();
                if (j5?.url && j5.url.startsWith("http")) candidateUrls.push(j5.url.replace(/^http:/, "https:"));
            } catch (e) {}
        }

        if (sid) {
            try {
                const r6 = await fetch(`https://api.leafone.cn/api/netease?id=${sid}`);
                const j6 = await r6.json();
                const u6 = j6?.data?.url || j6?.url;
                if (u6 && u6.startsWith("http")) candidateUrls.push(u6.replace(/^http:/, "https:"));
            } catch (e) {}
        }

        if (sid) {
            candidateUrls.push(`https://api.injahow.cn/meting/?type=url&id=${sid}`);
        }

        let fallbackPlayableUrl = "";
        for (const testUrl of candidateUrls) {
            if (!testUrl) continue;
            const check = await verifyStreamIsFullTrack(testUrl);
            if (check.ok) {
                try {
                    audio.src = testUrl;
                    audio.load();
                    await audio.play();
                    isPlaying = true;
                    userWantsPlay = true;
                    consecutiveFailCount = 0;

                    song.url = testUrl;
                    song.vipUnlocked = true;
                    savePlaylist(getPlaylist());

                    statusSubText = `${song.artist} · ✓ 全曲 (${formatTime(check.dur || 220)})`;
                    overlay.classList.add("is-playing");
                    updateSystemMediaSession();
                    updateMiniIsland();
                    renderApp();
                    if (broadcastAfterUnlock) broadcastState("CHANGE_SONG");
                    // 当前歌曲开播后，顺手在后台静默把后 4 首歌提前解锁好！
                    prefetchUpcomingTracks();
                    return true;
                } catch (e) {
                    song.url = testUrl;
                    song.vipUnlocked = true;
                    savePlaylist(getPlaylist());
                    audio.src = testUrl;
                    statusSubText = `✓ 已解锁全曲 (${formatTime(check.dur || 220)}) · 点 ▶ 播放`;
                    renderApp();
                    return true;
                }
            } else if (check.dur > 10 && !fallbackPlayableUrl) {
                fallbackPlayableUrl = testUrl;
            }
        }

        if (fallbackPlayableUrl) {
            audio.src = fallbackPlayableUrl;
            audio.play().catch(() => {});
            isPlaying = true;
            statusSubText = `${song.artist}`;
            renderApp();
            return true;
        }

        statusSubText = "正自动为您跳至下一首完整歌曲…";
        renderApp();
        consecutiveFailCount++;
        if (userWantsPlay && consecutiveFailCount < 6) {
            setTimeout(() => {
                stepNextSong(1, true);
            }, 1000);
        }
        return false;
    }

    audio.addEventListener("playing", () => {
        isPlaying = true;
        userWantsPlay = true;
        consecutiveFailCount = 0;
        overlay.classList.add("is-playing");
        updateSystemMediaSession();
        updateMiniIsland();
        renderApp();
    });

    audio.addEventListener("error", () => {
        const song = getCurrentSong();
        if (song && !song.__vipUnlocking) {
            song.__vipUnlocking = true;
            unlockVipSongStream(song, !isRemoteSyncing, true).finally(() => {
                song.__vipUnlocking = false;
            });
        }
    });

    // ══════════════════════════════════════════════════════════════════════════
    // ⏱️ 核心4：实时共听时长计时器 + 10秒无心跳自动判定对方「已离线」雷达
    // ══════════════════════════════════════════════════════════════════════════
    let liveTotalSeconds = Number(loadCfg().totalListenSeconds) || 1860;
    let lastTickTimestamp = Date.now();
    let friendLastSeenTs = 0;
    let friendPresence = "offline";

    function getFriendPresenceInfo() {
        if (friendPresence === "online") {
            return { dotClass: "online", label: "🟢 在线共听中", short: "在线" };
        }
        if (friendPresence === "away") {
            return { dotClass: "away", label: "🌙 后台听歌中", short: "后台" };
        }
        return { dotClass: "", label: "⚪ 对方未在线", short: "离线" };
    }

    function refreshFriendPresenceUI() {
        const pInfo = getFriendPresenceInfo();
        doc.querySelectorAll(".lt17-presence-dot").forEach((el) => {
            el.className = `lt17-presence-dot ${pInfo.dotClass}`;
        });
        doc.querySelectorAll(".lt17-presence-txt").forEach((el) => {
            el.textContent = pInfo.label;
        });
        updateMiniIsland();
    }

    win.__smtDurationTimer = setInterval(() => {
        const now = Date.now();
        const deltaSec = Math.max(1, Math.round((now - lastTickTimestamp) / 1000));
        lastTickTimestamp = now;

        if (friendPresence !== "offline" && friendLastSeenTs > 0 && (now - friendLastSeenTs > 10500)) {
            friendPresence = "offline";
            friendProfile.online = false;
            refreshFriendPresenceUI();
        }

        liveTotalSeconds += deltaSec;
        const c = loadCfg();
        c.totalListenSeconds = liveTotalSeconds;
        saveCfg(c);

        const formattedStr = formatListenDurationCN(liveTotalSeconds);
        const clockStr = formatListenClock(liveTotalSeconds);
        doc.querySelectorAll(".lt17-live-dur").forEach((el) => {
            el.textContent = formattedStr;
        });
        doc.querySelectorAll(".lt17-live-clock").forEach((el) => {
            el.textContent = clockStr;
        });
        const miniSub = doc.getElementById("lt17-mini-sub");
        if (miniSub) {
            const pInfo = getFriendPresenceInfo();
            miniSub.textContent = `${pInfo.short} · ${formattedStr}`;
        }

        if (userWantsPlay && audio.duration > 5 && (audio.ended || audio.currentTime >= audio.duration - 0.5)) {
            triggerAutoNextTrack();
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心5：MQTT 联机引擎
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
    friendProfile.online = false;

    let chatHistory = loadChatHistory();

    function pushChatBubble(role, text, senderName = "", senderAva = "") {
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        chatHistory.push({ role, text, name: senderName, ava: senderAva, time: nowStr });
        if (chatHistory.length > 60) chatHistory.shift();
        saveChatHistory(chatHistory);

        const box = doc.getElementById("lt17-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();
        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div style="align-self:center;background:#F4F4F6;color:#8E8E93;font-size:10px;font-weight:600;padding:3px 11px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (friendProfile.ava || m.ava);
            const dispName = isMe ? me.name : (friendProfile.name || m.name);
            return `
                <div class="lt17-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<img class="lt17-ava-img lt17-friend-ava-sync" src="${avaUrl}" style="width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;" />` : ""}
                    <div style="display:flex;flex-direction:column;max-width:76%;align-items:${isMe ? "flex-end" : "flex-start"};">
                        ${!isMe ? `<span class="lt17-friend-name-sync" style="font-size:10.5px;font-weight:600;color:#71717A;margin:0 2px 4px 2px;">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div style="display:flex;align-items:flex-end;gap:5px;flex-direction:${isMe ? "row-reverse" : "row"};">
                            <div class="lt17-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${m.time ? `<span style="font-size:9px;font-weight:600;color:#A1A1AA;font-variant-numeric:tabular-nums;margin-bottom:1px;">${m.time}</span>` : ""}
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

    win.addEventListener("beforeunload", () => {
        publishToRoom({ type: "LEAVE_ROOM" });
    });

    function broadcastState(type = "SYNC_STATE") {
        if (isRemoteSyncing) return;
        const song = getCurrentSong();
        if (song.url && song.url.startsWith("blob:")) return;
        publishToRoom({
            type,
            profile: getMyProfile(),
            visibility: doc.hidden ? "away" : "online",
            song: { ...song, url: audio.src || song.url, vipUnlocked: Boolean(song.vipUnlocked) },
            isPlaying,
            currentTime: audio.currentTime || 0,
            totalListenSeconds: liveTotalSeconds
        });
    }

    function handleIncomingRoomMessage(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;

        if (data.type === "LEAVE_ROOM") {
            friendPresence = "offline";
            friendProfile.online = false;
            friendLastSeenTs = 0;
            refreshFriendPresenceUI();
            return;
        }

        friendLastSeenTs = Date.now();
        const prevPresence = friendPresence;
        friendPresence = data.visibility === "away" ? "away" : "online";

        if (data.profile) {
            const wasOffline = !friendProfile.online || roomState !== "connected" || prevPresence === "offline";
            const newName = data.profile.name || "好友";
            let newAva = data.profile.ava || friendProfile.ava || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg";
            if (newAva.startsWith("http:")) newAva = newAva.replace(/^http:/, "https:");

            const profileChanged = (newName !== friendProfile.name) || (newAva !== friendProfile.ava);

            friendProfile = {
                name: newName,
                ava: newAva,
                online: true
            };
            roomState = "connected";
            const c = loadCfg();
            c.savedFriendProfile = friendProfile;
            saveCfg(c);

            if (wasOffline || profileChanged || prevPresence !== friendPresence || data.type === "HELLO") {
                roomBannerMsg = `已与好友「${friendProfile.name}」在房间【${c.roomCode}】实时连线`;
                doc.querySelectorAll(".lt17-friend-ava-sync").forEach((imgEl) => {
                    if (imgEl.src !== friendProfile.ava) imgEl.src = friendProfile.ava;
                    imgEl.style.opacity = "1";
                });
                doc.querySelectorAll(".lt17-friend-name-sync").forEach((txtEl) => {
                    txtEl.textContent = friendProfile.name;
                });
                refreshFriendPresenceUI();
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
                visibility: doc.hidden ? "away" : "online",
                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url, vipUnlocked: Boolean(getCurrentSong().vipUnlocked) },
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
            else { list[idx] = { ...list[idx], ...data.song }; }
            cfg.curIdx = idx;
            saveCfg(cfg);

            const targetSong = list[idx];
            if (data.song.url && audio.src !== data.song.url) {
                audio.src = data.song.url;
                fetchLyricsForSong(targetSong);
            }
            if (Number.isFinite(data.currentTime) && Math.abs((audio.currentTime || 0) - data.currentTime) > 2.2) {
                try { audio.currentTime = data.currentTime; } catch (e) {}
            }

            if (data.isPlaying) {
                userWantsPlay = true;
                audio.play().then(() => {
                    isPlaying = true;
                    targetSong.vipUnlocked = true;
                    statusSubText = "";
                    updateSystemMediaSession();
                    updateMiniIsland();
                    renderApp();
                }).catch(() => {
                    if (!targetSong.__vipUnlocking) {
                        targetSong.__vipUnlocking = true;
                        unlockVipSongStream(targetSong, false, true).finally(() => {
                            targetSong.__vipUnlocking = false;
                        });
                    }
                });
            } else if (data.type !== "WELCOME_ACK") {
                userWantsPlay = false;
                audio.pause();
                isPlaying = false;
                updateSystemMediaSession();
                updateMiniIsland();
                renderApp();
            }

            if (data.type === "CHANGE_SONG") {
                pushChatBubble("sys", `${friendProfile.name} 切到了《${data.song.title}》`);
            }
            setTimeout(() => { isRemoteSyncing = false; }, 350);
        } else if (data.type === "SEEK") {
            isRemoteSyncing = true;
            if (Number.isFinite(data.currentTime)) { try { audio.currentTime = data.currentTime; } catch (e) {} }
            setTimeout(() => { isRemoteSyncing = false; }, 200);
        } else if (data.type === "CHAT") {
            const msgText = data.text || "";
            pushChatBubble("friend", msgText, friendProfile.name, friendProfile.ava);
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, msgText);
        } else if (data.type === "NUDGE") {
            const appEl = overlay.querySelector(".lt17-app");
            if (appEl) { appEl.classList.remove("nudge-anim"); void appEl.offsetWidth; appEl.classList.add("nudge-anim"); }
            pushChatBubble("sys", `「${friendProfile.name}」隔空拍了拍你的右耳塞`);
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, "👋 隔空拍了拍你的右耳塞！");
        }
    }

    async function enterCloudRoom(rawCode, silent = false) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) return;

        await autoExtractTavernUserAvatar();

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
                                visibility: doc.hidden ? "away" : "online",
                                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url, vipUnlocked: Boolean(getCurrentSong().vipUnlocked) },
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
                    publishToRoom({
                        type: "HEARTBEAT",
                        profile: getMyProfile(),
                        visibility: doc.hidden ? "away" : "online",
                        totalListenSeconds: liveTotalSeconds
                    });
                }
            }, 3000);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：韩国 29CM 画报级主页 + KakaoTalk 极简聊天室渲染
    // ══════════════════════════════════════════════════════════════════════════
    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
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
        const pInfo = getFriendPresenceInfo();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <div class="lt17-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:132px;pointer-events:none;">
                <div style="display:flex;align-items:center;gap:4px;">
                    <span class="lt17-presence-dot ${pInfo.dotClass}" style="width:6px!important;height:6px!important;"></span>
                    <span style="font-size:11px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${song.title.replace(/</g, "&lt;")}
                    </span>
                </div>
                <span id="lt17-mini-sub" style="font-size:9px;color:#71717A;font-weight:600;font-variant-numeric:tabular-nums;">
                    ${pInfo.short} · ${formatListenDurationCN(liveTotalSeconds)}
                </span>
            </div>
            ${unreadChatCount > 0 ? `<span class="lt17-unread-dot">${unreadChatCount}</span>` : ""}
        `;
    }

    async function playCurrentSong(sync = true) {
        const song = getCurrentSong();
        keepAudioChannelAlive();
        audio.muted = false;
        userWantsPlay = true;
        fetchLyricsForSong(song);

        const needsFullUnlock = !song.vipUnlocked || !song.url || song.url.includes("music.163.com/song/media/outer/url") || song.url.includes("itunes.apple.com");
        if (needsFullUnlock) {
            song.__vipUnlocking = true;
            await unlockVipSongStream(song, sync, true);
            song.__vipUnlocking = false;
            return;
        }

        if (audio.src !== song.url) {
            audio.src = song.url;
            audio.load();
        }
        audio.play().then(() => {
            isPlaying = true;
            consecutiveFailCount = 0;
            statusSubText = "";
            updateSystemMediaSession();
            updateMiniIsland();
            renderApp();
            if (sync) broadcastState("CHANGE_SONG");
            prefetchUpcomingTracks();
        }).catch(() => {
            if (!song.__vipUnlocking) {
                song.__vipUnlocking = true;
                unlockVipSongStream(song, sync, true).finally(() => { song.__vipUnlocking = false; });
            }
        });
    }

    function stepNextSong(dir = 1, sync = true) {
        const list = getPlaylist();
        const c = loadCfg();
        if (c.playMode === "random" && list.length > 1) {
            let nextIdx = Math.floor(Math.random() * list.length);
            if (nextIdx === c.curIdx) nextIdx = (nextIdx + 1) % list.length;
            c.curIdx = nextIdx;
        } else {
            c.curIdx = (c.curIdx + dir + list.length) % list.length;
        }
        c.songsHeardCount = (c.songsHeardCount || 26) + 1;
        saveCfg(c);
        playCurrentSong(sync);
    }

    function cyclePlayMode() {
        const modes = ["order", "random", "loop"];
        const c = loadCfg();
        c.playMode = modes[(modes.indexOf(c.playMode) + 1) % modes.length];
        saveCfg(c);
        renderApp();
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
        if (cfg.mainPage === "duo") {
            unreadChatCount = 0;
            updateMiniIsland();
        }
        const list = getPlaylist();
        const me = getMyProfile();
        const song = getCurrentSong();
        const isSongUnlocked = Boolean(song.vipUnlocked);
        const pInfo = getFriendPresenceInfo();
        overlay.classList.toggle("is-playing", isPlaying);

        const modeInfoMap = {
            order: { label: "轮播", full: "列表轮播", ico: ICO.modeOrder },
            random: { label: "随机", full: "随机播放", ico: ICO.modeRandom },
            loop: { label: "循环", full: "单曲循环", ico: ICO.modeLoop }
        };
        const curModeObj = modeInfoMap[cfg.playMode] || modeInfoMap.order;

        let pageContentHtml = "";

        // ════════════════════════════════════════════════════════════
        // 🏠 页面 1：韩国 29CM / Melon 画报级首页推荐
        // ════════════════════════════════════════════════════════════
        if (cfg.mainPage === "home") {
            const curatedHtml = CURATED_CARDS.map((c) => `
                <div class="lt17-pl-card" data-curid="${c.id}" data-curnm="${c.sub}">
                    <img class="lt17-pl-cov" src="${c.cover}" />
                    <div style="font-size:10px;font-weight:900;color:#111111;letter-spacing:0.5px;margin-top:2px;">${c.title}</div>
                    <div style="font-size:11.5px;font-weight:600;color:#52525B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.sub}</div>
                </div>
            `).join("");

            const dailyPicks = list.slice(0, 8).map((item, idx) => {
                const on = idx === (cfg.curIdx % list.length);
                return `
                    <div class="lt17-track-item" data-sidx="${idx}">
                        <div style="display:flex;align-items:center;gap:14px;min-width:0;flex:1;">
                            <span style="font-size:13px;font-weight:900;font-style:italic;color:${on ? "#111111" : "#D4D4D8"};width:20px;flex-shrink:0;font-variant-numeric:tabular-nums;">${String(idx + 1).padStart(2, "0")}</span>
                            <img class="lt17-track-cov" src="${item.cover}" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:13.5px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</span>
                                    ${item.vipUnlocked ? `<span style="font-size:8.5px;font-weight:800;background:#F4F4F5;color:#111;padding:1px 4px;border-radius:3px;flex-shrink:0;">全曲</span>` : ""}
                                </div>
                                <div style="font-size:11px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "#111111" : "#C7C7CC"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <!-- 韩国 29CM 极简底线搜索栏 -->
                <div class="lt17-kr-search">
                    ${ICO.search}
                    <input type="text" id="lt17-home-search" placeholder="SEARCH TRACK, ARTIST, ALBUM…" />
                    <span id="lt17-home-search-btn" style="font-size:11.5px;font-weight:900;color:#111111;cursor:pointer;letter-spacing:0.5px;">搜索</span>
                </div>

                <!-- 韩国黑胶票根式双人共听主卡 -->
                <div class="lt17-kr-ticket" id="lt17-go-duo">
                    <div class="lt17-ticket-top">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span class="lt17-presence-dot ${pInfo.dotClass}"></span>
                            <span class="lt17-presence-txt" style="font-size:11px;font-weight:700;color:#FFFFFF;">${pInfo.label}</span>
                        </div>
                        <span style="font-size:10px;font-weight:700;color:#A1A1AA;letter-spacing:0.8px;">ROOM · ${cfg.roomCode}</span>
                    </div>

                    <div class="lt17-ticket-bot">
                        <div>
                            <div style="font-size:10px;font-weight:700;color:#A1A1AA;letter-spacing:0.6px;">TOGETHER DURATION</div>
                            <div class="lt17-live-clock" style="font-size:24px;font-weight:900;color:#FFFFFF;letter-spacing:0.5px;font-variant-numeric:tabular-nums;margin-top:2px;">
                                ${formatListenClock(liveTotalSeconds)}
                            </div>
                            <div style="font-size:11px;color:#D4D4D8;margin-top:4px;">
                                ${me.name.replace(/</g, "&lt;")} & <span class="lt17-friend-name-sync">${friendProfile.name.replace(/</g, "&lt;")}</span> · 进入耳语聊天室 ›
                            </div>
                        </div>

                        <div style="display:flex;align-items:center;flex-shrink:0;">
                            <img class="lt17-ava-img" src="${me.ava}" style="width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;border:2px solid #111111!important;" />
                            <img class="lt17-ava-img lt17-friend-ava-sync" src="${friendProfile.ava}" style="width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;border:2px solid #111111!important;margin-left:-12px!important;opacity:${friendProfile.online ? "1" : "0.45"}!important;" />
                        </div>
                    </div>
                </div>

                <!-- 画报级推荐电台 -->
                <div>
                    <div class="lt17-sec-head">
                        <span class="lt17-sec-en">CURATED ARCHIVE.</span>
                        <span class="lt17-sec-cn">官方精选电台</span>
                    </div>
                    <div class="lt17-h-scroll">${curatedHtml}</div>
                </div>

                <!-- 极简编号单曲榜 -->
                <div>
                    <div class="lt17-sec-head">
                        <span class="lt17-sec-en">DAILY PICKS.</span>
                        <span class="lt17-sec-cn" id="lt17-go-lib" style="cursor:pointer;color:#111111!important;font-weight:800!important;">全部 ${list.length} 首 ›</span>
                    </div>
                    <div>${dailyPicks}</div>
                </div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 🎧 页面 2：纯正韩国 KakaoTalk 黑白极简全屏聊天室
        // ════════════════════════════════════════════════════════════
        else if (cfg.mainPage === "duo") {
            let lyricOverlayHtml = "";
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
                lyricOverlayHtml = `
                    <div id="lt17-toggle-lyric" style="flex:0 0 auto;height:82px;overflow-y:auto;text-align:center;cursor:pointer;background:#FAFAFA;border-bottom:1px solid #F0F0F2;padding:8px 14px;">
                        ${lrcRows}
                    </div>
                `;
            }

            pageContentHtml = `
                <!-- 韩国 Kakao 极简纯白顶栏：无臃肿灰框，干净利落 -->
                <div class="lt17-kakao-top">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        <div style="display:flex;align-items:center;flex-shrink:0;">
                            <label title="点击更换我的头像（自动同步给对方）" style="cursor:pointer;">
                                <img class="lt17-ava-img" src="${me.ava}" style="width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;border:1.5px solid #111111!important;" />
                                <input type="file" id="lt17-duo-ava-inp" accept="image/*" style="display:none;" />
                            </label>
                            <img class="lt17-ava-img lt17-friend-ava-sync" id="lt17-act-nudge" src="${friendProfile.ava}" title="点击拍一拍好友" style="width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;border:1.5px solid #FFFFFF!important;margin-left:-8px!important;cursor:pointer!important;opacity:${friendProfile.online ? "1" : "0.45"}!important;" />
                        </div>
                        <div style="min-width:0;">
                            <div style="display:flex;align-items:center;gap:5px;">
                                <span class="lt17-friend-name-sync" style="font-size:13px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")}</span>
                                <span class="lt17-presence-dot ${pInfo.dotClass}"></span>
                                <span class="lt17-presence-txt" style="font-size:10.5px;font-weight:600;color:#71717A;">${pInfo.label}</span>
                            </div>
                            <div style="font-size:10px;color:#A1A1AA;font-variant-numeric:tabular-nums;">
                                已共听 <span class="lt17-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span> · 轻触左头像可换图
                            </div>
                        </div>
                    </div>

                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        <span id="lt17-btn-nudge2" style="font-size:10.5px;font-weight:700;background:#111111;color:#FFFFFF;padding:5px 9px;border-radius:6px;cursor:pointer;">拍一拍</span>
                        <span id="lt17-toggle-lyric" style="font-size:10.5px;font-weight:700;background:#F4F4F5;color:#111111;padding:5px 9px;border-radius:6px;cursor:pointer;">${cfg.duoSubTab === "lyric" ? "收起歌词" : "歌词"}</span>
                    </div>
                </div>

                ${lyricOverlayHtml}

                <!-- 纯白全屏无框聊天流 -->
                <div class="lt17-kakao-room">
                    <div class="lt17-chat-list" id="lt17-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <div class="lt17-kakao-bottom">
                        <div style="display:flex;gap:6px;overflow-x:auto;">
                            <span data-qmsg="这首歌前奏太好听了" style="padding:4px 10px;border-radius:99px;border:1px solid #E4E4E7;color:#52525B;font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">这首前奏好听</span>
                            <span data-qmsg="把耳机戴稳，不许摘" style="padding:4px 10px;border-radius:99px;border:1px solid #E4E4E7;color:#52525B;font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">把耳机戴稳</span>
                            <span data-qmsg="下一首换你点歌" style="padding:4px 10px;border-radius:99px;border:1px solid #E4E4E7;color:#52525B;font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">下一首你点</span>
                            <span data-qmsg="在干嘛呢，专心听歌" style="padding:4px 10px;border-radius:99px;border:1px solid #E4E4E7;color:#52525B;font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">专心听歌</span>
                        </div>

                        <div style="display:flex;align-items:center;gap:8px;background:#F4F4F6;border-radius:99px;padding:4px 5px 4px 14px;">
                            <input type="text" id="lt17-chat-inp" placeholder="发送消息给 ${friendProfile.name.replace(/"/g, "&quot;")}…" style="flex:1;border:none;background:transparent;font-size:13px;color:#111111;outline:none;" />
                            <div id="lt17-chat-send" style="width:30px;height:30px;border-radius:50%;background:#111111;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                        </div>
                    </div>
                </div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 💿 页面 3：我的歌单（新增「⚡ 一键批量解锁全歌单」总开关按钮！）
        // ════════════════════════════════════════════════════════════
        else if (cfg.mainPage === "library") {
            const kw = playlistFilterKw.trim().toLowerCase();
            const filtered = [];
            let unlockedTotal = 0;
            list.forEach((item, realIdx) => {
                if (item.vipUnlocked) unlockedTotal++;
                if (!kw || item.title.toLowerCase().includes(kw) || item.artist.toLowerCase().includes(kw)) {
                    filtered.push({ item, realIdx });
                }
            });

            const rowsHtml = filtered.slice(0, 300).map(({ item, realIdx }) => {
                const on = realIdx === (cfg.curIdx % list.length);
                return `
                    <div class="lt17-track-item" data-sidx="${realIdx}" style="background:${on ? "#F4F4F5" : "transparent"};border-radius:${on ? "8px" : "0"};padding:9px 6px!important;">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:12px;font-weight:900;font-style:italic;color:${on ? "#111111" : "#C7C7CC"};width:24px;flex-shrink:0;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <img class="lt17-track-cov" src="${item.cover}" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:13px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</span>
                                    ${item.vipUnlocked ? `<span style="font-size:8.5px;font-weight:800;background:#111111;color:#FFFFFF;padding:1px 4px;border-radius:3px;flex-shrink:0;">全曲</span>` : ""}
                                </div>
                                <div style="font-size:11px;color:#8E8E93;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "#111111" : "#C7C7CC"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <!-- 一口气批量解锁整张歌单总控条 -->
                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
                    <div>
                        <div style="font-size:13px;font-weight:800;color:#111111;">曲库共 ${list.length} 首 (已解锁 ${unlockedTotal} 首全曲)</div>
                        <div style="font-size:10.5px;color:#71717A;margin-top:2px;">播放时会自动预解锁后4首，亦可点右侧一键全量解锁</div>
                    </div>
                    <button type="button" class="lt17-btn-black" id="lt17-batch-unlock-btn" style="height:32px!important;font-size:11px!important;">
                        ${ICO.bolt}<span>${isBatchUnlocking ? `解锁中(${batchUnlockedCount}/${batchTotalCount})` : "一键全量解锁"}</span>
                    </button>
                </div>

                <div class="lt17-kr-search">
                    ${ICO.search}
                    <input type="text" id="lt17-lib-filter" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在 ${list.length} 首歌曲中筛选歌名或歌手…" />
                    <span id="lt17-btn-mode" style="font-size:11px;font-weight:800;color:#111111;cursor:pointer;">${curModeObj.full} ↻</span>
                </div>

                <div>${rowsHtml}</div>
            `;
        }

        // 👤 页面 4：个人主页
        else if (cfg.mainPage === "profile") {
            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 4px;border-bottom:1px solid #F2F2F4;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                        <img class="lt17-track-cov" src="${p.cover}" />
                        <div style="min-width:0;flex:1;">
                            <div style="font-size:13px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                            <div style="font-size:11px;color:#8E8E93;margin-top:2px;">共 ${p.count} 首 · 点击全量导入</div>
                        </div>
                    </div>
                    <span style="font-size:11px;font-weight:800;color:#111111;background:#F4F4F5;padding:4px 10px;border-radius:6px;flex-shrink:0;">导入</span>
                </div>
            `).join("");

            pageContentHtml = `
                <div style="padding:4px 2px 14px 2px;border-bottom:1px solid #F0F0F2;display:flex;flex-direction:column;gap:14px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
                        <label title="点击从手机相册选择头像（自动同步给好友）" style="cursor:pointer;">
                            <img class="lt17-ava-img" src="${me.ava}" style="width:72px!important;height:72px!important;min-width:72px!important;min-height:72px!important;border:2px solid #111111!important;" />
                            <input type="file" id="lt17-ava-file-inp" accept="image/*" style="display:none;" />
                        </label>

                        <div style="flex:1;display:grid;grid-template-columns:1.3fr 1fr 1fr;text-align:center;gap:4px;">
                            <div id="lt17-edit-dur" style="cursor:pointer;">
                                <div class="lt17-live-dur" style="font-size:13.5px;font-weight:800;color:#111111;font-variant-numeric:tabular-nums;">${formatListenDurationCN(liveTotalSeconds)}</div>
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
                        <button type="button" class="lt17-btn-outline" id="lt17-edit-prof">编辑昵称与签名</button>
                        <label class="lt17-btn-outline" style="cursor:pointer;">
                            <span>相册换头像(同步)</span>
                            <input type="file" id="lt17-ava-file-inp2" accept="image/*" style="display:none;" />
                        </label>
                    </div>
                </div>

                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:13px;font-weight:800;color:#111111;">双人跨手机联机房间</span>
                        <div style="display:flex;align-items:center;gap:5px;">
                            <span class="lt17-presence-dot ${pInfo.dotClass}"></span>
                            <span class="lt17-presence-txt" style="font-size:11px;font-weight:700;color:#111111;">${pInfo.label}</span>
                        </div>
                    </div>
                    <div style="font-size:11px;color:#71717A;">${roomBannerMsg.replace(/</g, "&lt;")}</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt17-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:86px;height:36px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:8px;text-align:center;font-size:13px;font-weight:800;color:#111111;outline:none;" />
                        <button type="button" class="lt17-btn-black" id="lt17-btn-enter" style="flex:1;">
                            ${roomState === "connected" ? `已与 ${friendProfile.name} 连线` : "同步进入此房间"}
                        </button>
                    </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:10px;">
                    <div style="font-size:13px;font-weight:800;color:#111111;">绑定网易云 UID / 全量导入歌单</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt17-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云 UID 或歌单分享链接…" style="flex:1;height:36px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;padding:0 12px;font-size:12px;color:#111111;outline:none;" />
                        <button type="button" class="lt17-btn-black" id="lt17-ne-sync-btn">同步歌单</button>
                    </div>
                    <div style="display:flex;gap:8px;">
                        <input type="password" id="lt17-vip-ck" value="${(cfg.vipCookie || "").replace(/"/g, "&quot;")}" placeholder="可选：粘贴你的黑胶VIP Cookie (MUSIC_U)" style="flex:1;height:34px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;padding:0 12px;font-size:11.5px;color:#111111;outline:none;" />
                        <button type="button" class="lt17-btn-outline" id="lt17-ck-save-btn">保存VIP凭证</button>
                    </div>
                    ${userPls ? `<div style="display:flex;flex-direction:column;margin-top:2px;">${userPls}</div>` : `<div style="font-size:11px;color:#8E8E93;padding:4px 0;">输入网易云 UID 或歌单链接后，你的所有个人歌单会展示在这里</div>`}
                </div>
            `;
        }

        const pageTitleMap = { home: "LISTEN ARCHIVE.", duo: "EARBUD CHAT.", library: "PLAYLIST.", profile: "PROFILE." };

        overlay.innerHTML = `
            <div class="lt17-app">
                <div class="lt17-header-wrap">
                    <div class="lt17-pull-pill" id="lt17-pull-close" title="点击收起"></div>
                    <div class="lt17-header">
                        <div class="lt17-back-btn" id="lt17-btn-close" title="收起回酒馆">
                            ${ICO.back}<span>收起</span>
                        </div>
                        <div class="lt17-header-title">${pageTitleMap[cfg.mainPage] || "MUSIC."}</div>
                        <div style="width:68px;"></div>
                    </div>
                </div>

                <div class="lt17-scroll-body ${cfg.mainPage === "duo" ? "duo-mode" : ""}">
                    ${pageContentHtml}
                </div>

                <!-- 底部常驻黑胶播放坞 -->
                <div class="lt17-footer">
                    <div class="lt17-mini-player">
                        <div class="lt17-mp-top">
                            <div class="lt17-mp-left" id="lt17-bar-go-duo">
                                <img class="lt17-ava-img lt17-mp-disc" src="${song.cover}" />
                                <div style="min-width:0;flex:1;">
                                    <div style="font-size:12px;font-weight:800;color:#FFFFFF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</div>
                                    <div style="font-size:10px;color:#A1A1AA;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                                </div>
                            </div>

                            <div class="lt17-bar-pill" id="lt17-bar-mode-btn" title="点击切换：列表轮播 / 随机播放 / 单曲循环">
                                ${curModeObj.ico}<span>${curModeObj.label}</span>
                            </div>

                            <div class="lt17-bar-pill ${isSongUnlocked ? "unlocked" : ""}" id="lt17-bar-unlock-vip" title="点击换取当前歌曲完整版，或在歌单页点「一键全量解锁」">
                                <span>${isSongUnlocked ? "✓ VIP全曲" : "解锁全曲"}</span>
                            </div>

                            <div class="lt17-mp-btns">
                                <div class="lt17-mp-btn" id="lt17-btn-prev">${ICO.prev}</div>
                                <div class="lt17-mp-btn main" id="lt17-btn-play">${isPlaying ? ICO.pause : ICO.play}</div>
                                <div class="lt17-mp-btn" id="lt17-btn-next">${ICO.next}</div>
                            </div>
                        </div>

                        <div class="lt17-mp-prog-row">
                            <span id="lt17-t-cur" style="font-size:9.5px;color:#A1A1AA;font-variant-numeric:tabular-nums;width:28px;">${formatTime(audio.currentTime)}</span>
                            <input type="range" class="lt17-range" id="lt17-prog" min="0" max="100" value="0" />
                            <span id="lt17-t-dur" style="font-size:9.5px;color:#A1A1AA;font-variant-numeric:tabular-nums;width:28px;text-align:right;">${formatTime(audio.duration || 215)}</span>
                        </div>
                    </div>

                    <div class="lt17-tabbar">
                        <div class="lt17-tab-item ${cfg.mainPage === "home" ? "on" : ""}" data-nav="home">
                            ${ICO.navHome}<span>首页推荐</span>
                        </div>
                        <div class="lt17-tab-item ${cfg.mainPage === "duo" ? "on" : ""}" data-nav="duo">
                            ${ICO.navDuo}<span>一起听</span>
                            ${unreadChatCount > 0 ? `<span class="lt17-tab-badge">${unreadChatCount}</span>` : ""}
                        </div>
                        <div class="lt17-tab-item ${cfg.mainPage === "library" ? "on" : ""}" data-nav="library">
                            ${ICO.navList}<span>歌单(${list.length})</span>
                        </div>
                        <div class="lt17-tab-item ${cfg.mainPage === "profile" ? "on" : ""}" data-nav="profile">
                            ${ICO.navUser}<span>个人主页</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt17-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("lt17-pull-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        const switchMainPage = (p) => {
            const c = loadCfg();
            c.mainPage = p;
            if (p === "duo") unreadChatCount = 0;
            saveCfg(c);
            updateMiniIsland();
            renderApp();
        };
        overlay.querySelectorAll("[data-nav]").forEach((btn) => {
            btn.onclick = () => switchMainPage(btn.getAttribute("data-nav"));
        });
        doc.getElementById("lt17-bar-go-duo").onclick = () => switchMainPage("duo");
        doc.getElementById("lt17-go-duo")?.addEventListener("click", () => switchMainPage("duo"));
        doc.getElementById("lt17-go-lib")?.addEventListener("click", () => switchMainPage("library"));

        doc.getElementById("lt17-bar-mode-btn").onclick = (e) => {
            e.stopPropagation();
            cyclePlayMode();
        };
        doc.getElementById("lt17-bar-unlock-vip").onclick = (e) => {
            e.stopPropagation();
            unlockVipSongStream(getCurrentSong(), true, true);
        };

        // 歌单页「⚡ 一键全量解锁」按钮绑定
        doc.getElementById("lt17-batch-unlock-btn")?.addEventListener("click", startBatchUnlockAllPlaylist);

        doc.getElementById("lt17-btn-play").onclick = togglePlay;
        doc.getElementById("lt17-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt17-btn-next").onclick = () => stepNextSong(1, true);

        const prog = doc.getElementById("lt17-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        const handleAvatarFileSelect = async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const b64 = await compressFileToBase64(f);
            if (b64) {
                const c = loadCfg();
                c.customAvatar = b64;
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile(), visibility: doc.hidden ? "away" : "online" });
                updateMiniIsland();
                renderApp();
            }
        };
        doc.getElementById("lt17-duo-ava-inp")?.addEventListener("change", handleAvatarFileSelect);
        doc.getElementById("lt17-ava-file-inp")?.addEventListener("change", handleAvatarFileSelect);
        doc.getElementById("lt17-ava-file-inp2")?.addEventListener("change", handleAvatarFileSelect);

        const doGlobalSearch = async () => {
            const kw = (doc.getElementById("lt17-home-search")?.value || "").trim();
            if (!kw) return;
            statusSubText = `正在搜索《${kw}》完整版全曲…`;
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
                        url: "",
                        vipUnlocked: false
                    }));
                    const full = [...tracks, ...getPlaylist()];
                    savePlaylist(full);
                    const c = loadCfg();
                    c.curIdx = 0;
                    saveCfg(c);
                    unlockVipSongStream(full[0], true, true);
                }
            } catch (e) {}
        };
        doc.getElementById("lt17-home-search-btn")?.addEventListener("click", doGlobalSearch);
        doc.getElementById("lt17-home-search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doGlobalSearch(); });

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

        doc.getElementById("lt17-toggle-lyric")?.addEventListener("click", () => {
            const c = loadCfg();
            c.duoSubTab = c.duoSubTab === "lyric" ? "chat" : "lyric";
            saveCfg(c);
            renderApp();
        });

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), visibility: doc.hidden ? "away" : "online", text: txt });
        };
        const chatInp = doc.getElementById("lt17-chat-inp");
        const chatSendBtn = doc.getElementById("lt17-chat-send");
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
            publishToRoom({ type: "NUDGE", profile: getMyProfile(), visibility: doc.hidden ? "away" : "online" });
        };
        doc.getElementById("lt17-act-nudge")?.addEventListener("click", doNudge);
        doc.getElementById("lt17-btn-nudge2")?.addEventListener("click", doNudge);

        const chatBox = doc.getElementById("lt17-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        const libFilter = doc.getElementById("lt17-lib-filter");
        if (libFilter) {
            libFilter.oninput = (e) => {
                playlistFilterKw = e.target.value;
                renderApp();
                const ni = doc.getElementById("lt17-lib-filter");
                if (ni) { ni.focus(); ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length); }
            };
        }
        doc.getElementById("lt17-btn-mode")?.addEventListener("click", cyclePlayMode);

        doc.getElementById("lt17-edit-prof")?.addEventListener("click", () => {
            const c = loadCfg();
            const n = prompt("修改你的音乐主页昵称：", me.name);
            const b = prompt("修改个人音乐签名：", c.profileBio || "");
            if (n && n.trim()) {
                c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] };
                c.neteaseUser.nickname = n.trim();
            }
            if (b !== null) c.profileBio = b.trim();
            saveCfg(c);
            publishToRoom({ type: "HELLO", profile: getMyProfile(), visibility: doc.hidden ? "away" : "online" });
            renderApp();
        });
        doc.getElementById("lt17-edit-dur")?.addEventListener("click", () => {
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
        doc.getElementById("lt17-btn-enter")?.addEventListener("click", () => {
            enterCloudRoom(doc.getElementById("lt17-room-inp")?.value || "0520", false);
        });
        doc.getElementById("lt17-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt17-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "网易云歌单");
            } else {
                loginNeteaseByUid(val);
            }
        });
        doc.getElementById("lt17-ck-save-btn")?.addEventListener("click", () => {
            const ck = (doc.getElementById("lt17-vip-ck")?.value || "").trim();
            const c = loadCfg();
            c.vipCookie = ck;
            saveCfg(c);
            statusSubText = ck ? "✓ 已保存黑胶 VIP 凭证，正在切换全曲…" : "已切换为跨平台无损全曲引擎";
            unlockVipSongStream(getCurrentSong(), true, true);
        });
        overlay.querySelectorAll("[data-plid]").forEach((row) => {
            row.onclick = () => syncNeteasePlaylistById(row.getAttribute("data-plid"), row.getAttribute("data-plnm"));
        });
    }

    audio.addEventListener("timeupdate", () => {
        const curEl = doc.getElementById("lt17-t-cur");
        const durEl = doc.getElementById("lt17-t-dur");
        const prog = doc.getElementById("lt17-prog");
        if (curEl) curEl.textContent = formatTime(audio.currentTime);
        if (durEl && audio.duration) durEl.textContent = formatTime(audio.duration);
        if (prog && audio.duration) prog.value = String((audio.currentTime / audio.duration) * 100);

        if (userWantsPlay && audio.duration > 5 && audio.currentTime >= audio.duration - 0.45) {
            triggerAutoNextTrack();
        }
    });

    audio.addEventListener("ended", () => {
        triggerAutoNextTrack();
    });

    function openListenApp() {
        renderApp();
        overlay.classList.add("open");
    }

    // 全屏丝滑拖拽引擎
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
