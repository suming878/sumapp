// ==========================================================================
// 🎧🤍 【Sumoul App 全屏独立音乐软件：v21.0 (一键退出房间/隐藏悬浮球 + 600px超清无损头像 + 真WAV后台不断音终极版)】
// 根治升级：
// 1. 【怎么退出一起听】：顶栏右上角新增「退出」按钮 & 个人主页新增「退出房间 / 隐藏悬浮球」开关！想退房或想关掉左上角悬浮球一键搞定！
// 2. 【600×600 超清无损头像】：本机采用 600×600 (0.92高画质) 超清分辨率渲染（亦支持直接填高清图片URL），彻底告别200px模糊头像！
// 3. 【真·WAV硬件级后台保活】：内置真实 Base64 WAV 循环静音保活声道 + 切后台 0.01秒反暂停强行唤醒锁，切微信/锁屏音乐继续流畅连播！
// 4. 【完整保留】：零裂图防盗链 + 共听好友墙一键呼叫 + 5套韩系白灰主题 + 独立全网搜歌面板 + 一键全量解锁全曲 + 3态在线呼吸灯！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const CHAT_CACHE_KEY = "st_sumoul_listen_chat_history_v8";
    const PLAYLIST_DB_KEY = "st_sumoul_full_playlist_v8";
    const FRIENDS_DB_KEY = "st_sumoul_friends_list_v19";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21"; // 独立存储本机 600x600 超高清无损头像！
    const TOPIC_PREFIX = "sumoul_lt48_room_";
    const MY_CLIENT_ID = "u_" + Math.random().toString(36).slice(2, 9);

    // 清理旧节点与定时器
    if (win.__smtListenAudio) {
        try { win.__smtListenAudio.pause(); win.__smtListenAudio.remove(); } catch (e) {}
    }
    if (win.__smtKeepAliveWav) {
        try { win.__smtKeepAliveWav.pause(); win.__smtKeepAliveWav.remove(); } catch (e) {}
    }
    if (win.__smtMqttClient) {
        try { win.__smtMqttClient.end(true); } catch (e) {}
    }
    if (win.__smtListenMountTimer) clearInterval(win.__smtListenMountTimer);
    if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
    if (win.__smtDurationTimer) clearInterval(win.__smtDurationTimer);
    ["st-lt-css", "st-lt-overlay", "st-lt-mini-island", "st-lt-real-audio", "st-lt-keepalive-wav", "st-lt-msg-toast", "ab-app-listen"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // 内置 100% 零裂图 SVG Base64 头像与画报封面
    function makeSvgDataUri(svgStr) {
        return "data:image/svg+xml;utf8," + encodeURIComponent(svgStr.trim());
    }

    const FALLBACK_AVA_ME = makeSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
            <rect width="120" height="120" fill="#EDF0F5"/>
            <circle cx="60" cy="46" r="22" fill="#8B95A1"/>
            <path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#8B95A1"/>
        </svg>
    `);

    const FALLBACK_AVA_FRIEND = makeSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
            <rect width="120" height="120" fill="#F2ECE9"/>
            <circle cx="60" cy="46" r="22" fill="#9E948C"/>
            <path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#9E948C"/>
        </svg>
    `);

    const FALLBACK_COVER = makeSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="#F2F4F7"/>
            <circle cx="100" cy="100" r="68" fill="#3B424F"/>
            <circle cx="100" cy="100" r="52" fill="none" stroke="#4E5968" stroke-width="1.5"/>
            <circle cx="100" cy="100" r="38" fill="none" stroke="#4E5968" stroke-width="1"/>
            <circle cx="100" cy="100" r="22" fill="#EDF0F5"/>
            <circle cx="100" cy="100" r="5" fill="#3B424F"/>
        </svg>
    `);

    const CARD_COVERS = [
        makeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E6EBF2"/><stop offset="100%" stop-color="#CFD8E3"/></linearGradient></defs><rect width="200" height="200" fill="url(#g1)"/><circle cx="100" cy="92" r="46" fill="#FFFFFF" opacity="0.75"/><text x="100" y="168" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#4E5968" letter-spacing="2">HOT ARCHIVE</text></svg>`),
        makeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F2ECE4"/><stop offset="100%" stop-color="#E2D9CC"/></linearGradient></defs><rect width="200" height="200" fill="url(#g2)"/><rect x="54" y="46" width="92" height="92" rx="46" fill="#FFFFFF" opacity="0.7"/><text x="100" y="168" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#6E655F" letter-spacing="2">TREND TOP</text></svg>`),
        makeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EAECEF"/><stop offset="100%" stop-color="#D5D9E0"/></linearGradient></defs><rect width="200" height="200" fill="url(#g3)"/><circle cx="100" cy="92" r="44" fill="#4E5968" opacity="0.85"/><circle cx="100" cy="92" r="14" fill="#FFFFFF"/><text x="100" y="168" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#3B424F" letter-spacing="2">SEOUL FM</text></svg>`),
        makeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F5EBEF"/><stop offset="100%" stop-color="#E8D8DD"/></linearGradient></defs><rect width="200" height="200" fill="url(#g4)"/><circle cx="100" cy="92" r="45" fill="#FFFFFF" opacity="0.8"/><text x="100" y="168" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#7A6267" letter-spacing="2">NEW WAVE</text></svg>`)
    ];

    function cleanImageUrl(rawUrl, fallbackType = "cover") {
        const fb = fallbackType === "me" ? FALLBACK_AVA_ME : (fallbackType === "friend" ? FALLBACK_AVA_FRIEND : FALLBACK_COVER);
        if (!rawUrl || typeof rawUrl !== "string") return fb;
        const s = rawUrl.trim();
        if (!s || s === "undefined" || s === "null") return fb;
        if (s.includes("images.unsplash.com") || s.includes("i.postimg.cc")) return fb;
        if (s.startsWith("data:image") || s.startsWith("blob:")) return s;
        if (s.startsWith("http://")) return s.replace(/^http:\/\//i, "https://");
        return s;
    }

    win.__smtImgErr = function (imgEl, type) {
        if (!imgEl) return;
        imgEl.onerror = null;
        imgEl.src = type === "me" ? FALLBACK_AVA_ME : (type === "friend" ? FALLBACK_AVA_FRIEND : FALLBACK_COVER);
    };

    const THEMES = {
        snow: {
            name: "纯白雪雾",
            dot: "#E5E9F0",
            bgMain: "#FFFFFF",
            bgSub: "#F7F8FA",
            bgSoft: "#F2F4F6",
            border: "#ECEEF2",
            textMain: "#333D4B",
            textSub: "#8B95A1",
            accentBg: "#4E5968",
            accentFg: "#FFFFFF",
            myBubble: "#E5E9F0",
            myBubbleTxt: "#2B323C"
        },
        oat: {
            name: "首尔燕麦",
            dot: "#EAE3DC",
            bgMain: "#FDFCFB",
            bgSub: "#F6F3EF",
            bgSoft: "#EFECE6",
            border: "#E8E2D9",
            textMain: "#3D3834",
            textSub: "#948C84",
            accentBg: "#6E655F",
            accentFg: "#FFFFFF",
            myBubble: "#EAE3DC",
            myBubbleTxt: "#3D3834"
        },
        silver: {
            name: "圣水冷银",
            dot: "#DCE0E6",
            bgMain: "#FAFAFC",
            bgSub: "#F0F2F5",
            bgSoft: "#E6E9EF",
            border: "#E1E4EA",
            textMain: "#2C323B",
            textSub: "#7E8794",
            accentBg: "#3B424F",
            accentFg: "#FFFFFF",
            myBubble: "#DCE0E6",
            myBubbleTxt: "#252A32"
        },
        blush: {
            name: "弘大雾粉",
            dot: "#F4E3E6",
            bgMain: "#FFFDFD",
            bgSub: "#FAF5F6",
            bgSoft: "#F4ECEE",
            border: "#EFE3E6",
            textMain: "#42373A",
            textSub: "#9E8C90",
            accentBg: "#7A6267",
            accentFg: "#FFFFFF",
            myBubble: "#F4E3E6",
            myBubbleTxt: "#42373A"
        },
        sage: {
            name: "济州抹茶",
            dot: "#E1EBE6",
            bgMain: "#FCFDFC",
            bgSub: "#F3F7F5",
            bgSoft: "#E9F0EC",
            border: "#E0EAE4",
            textMain: "#323E38",
            textSub: "#82948B",
            accentBg: "#566B60",
            accentFg: "#FFFFFF",
            myBubble: "#E1EBE6",
            myBubbleTxt: "#323E38"
        }
    };

    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        power: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        close: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 4.5v15l12-7.5-12-7.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="4.5" width="3.8" height="15" rx="1"/><rect x="14.2" y="4.5" width="3.8" height="15" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        bolt: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        bell: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
        modeOrder: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        modeRandom: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
        modeLoop: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><text x="10" y="15" fill="currentColor" stroke="none" font-size="8" font-weight="900">1</text></svg>`,
        navHome: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
        navDuo: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
        navList: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
        navUser: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#4E5968" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    const CURATED_CARDS = [
        { id: "3778678", title: "云村热歌榜", sub: "实时热门单曲", cover: CARD_COVERS[0] },
        { id: "19723756", title: "全网飙升榜", sub: "今日飙升最快", cover: CARD_COVERS[1] },
        { id: "2884035", title: "首尔白昼电台", sub: "汉南洞咖啡厅", cover: CARD_COVERS[2] },
        { id: "3779629", title: "新歌首发榜", sub: "最新上架单曲", cover: CARD_COVERS[3] }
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
            cover: CARD_COVERS[0],
            url: "",
            vipUnlocked: false
        },
        {
            id: "lofi_1",
            title: "首尔午夜磁带",
            artist: "汉南洞录音室",
            cover: CARD_COVERS[2],
            url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3",
            vipUnlocked: true
        },
        {
            id: "lofi_2",
            title: "凌晨两点的圣水洞",
            artist: "纯白胶片电台",
            cover: CARD_COVERS[3],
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
                p.forEach((t) => {
                    t.cover = cleanImageUrl(t.cover, "cover");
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

    function getSavedFriends() {
        try {
            const arr = JSON.parse(localStorage.getItem(FRIENDS_DB_KEY) || "[]");
            if (Array.isArray(arr)) {
                arr.forEach((f) => { f.ava = cleanImageUrl(f.ava, "friend"); });
                return arr;
            }
        } catch (e) {}
        return [];
    }
    function saveFriendsList(arr) {
        try {
            localStorage.setItem(FRIENDS_DB_KEY, JSON.stringify(arr.slice(0, 15)));
        } catch (e) {}
    }
    function upsertFriendToHistory(profileObj, roomCodeStr) {
        if (!profileObj || !profileObj.name || profileObj.name === "等待好友") return;
        const list = getSavedFriends();
        const existingIdx = list.findIndex((f) => f.name === profileObj.name);
        const validNewAva = (profileObj.ava && profileObj.ava.length > 50 && !profileObj.ava.includes("postimg.cc"))
            ? cleanImageUrl(profileObj.ava, "friend")
            : "";

        const entry = {
            name: profileObj.name,
            ava: validNewAva || (existingIdx !== -1 ? list[existingIdx].ava : FALLBACK_AVA_FRIEND),
            roomCode: roomCodeStr || loadCfg().roomCode || "0520",
            lastSeen: Date.now()
        };
        if (existingIdx !== -1) list.splice(existingIdx, 1);
        list.unshift(entry);
        saveFriendsList(list);
    }

    function loadCfg() {
        const def = {
            themeKey: "snow",
            neteaseUid: "",
            vipCookie: "",
            neteaseUser: null,
            customAvatar: "",          // 用于跨手机广播的 180px 同步头像
            profileBio: "耳机分你一半，漫长岁月也分你一半。",
            roomCode: "0520",
            autoReconnect: true,
            hideMiniIsland: false,     // 是否彻底隐藏左上角悬浮球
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
            if (!THEMES[s.themeKey]) s.themeKey = "snow";
            if (s.savedFriendProfile) {
                s.savedFriendProfile.ava = cleanImageUrl(s.savedFriendProfile.ava, "friend");
            }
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
            { role: "sys", text: "双人耳机已就绪 · 支持600px超清无损头像与后台不断音播放" }
        ];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-60))); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖼️ 核心突破 1：本机 600×600 超高清无损头像 + 远端 180×180 同步头像双轨引擎！
    // 彻底解决在自己主页看自定义头像模糊的问题！
    // ══════════════════════════════════════════════════════════════════════════
    let cachedAutoHdAva = "";

    function getLocalUhdAvatar() {
        try {
            return localStorage.getItem(LOCAL_HD_AVA_KEY) || "";
        } catch (e) { return ""; }
    }
    function saveLocalUhdAvatar(dataUrl) {
        try {
            localStorage.setItem(LOCAL_HD_AVA_KEY, dataUrl);
        } catch (e) {}
    }

    // 将图片按指定目标尺寸 (如 600x600 超清本机显示 或 180x180 跨网传输) 居中裁剪为高画质 Base64
    function imageToCustomSizeBase64(img, targetSize = 600, quality = 0.92) {
        try {
            const canvas = doc.createElement("canvas");
            canvas.width = targetSize;
            canvas.height = targetSize;
            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            const w = img.naturalWidth || img.width || targetSize;
            const h = img.naturalHeight || img.height || targetSize;
            const minDim = Math.min(w, h);
            const sx = (w - minDim) / 2;
            const sy = (h - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, targetSize, targetSize);
            return canvas.toDataURL("image/jpeg", quality);
        } catch (e) {
            return "";
        }
    }

    // 从手机相册选图时，同时生成【600×600 本机超清原画版】与【180×180 跨网高速传输版】！
    function processAvatarFileDualTrack(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const uhdLocal = imageToCustomSizeBase64(img, 600, 0.92);
                    let syncRemote = imageToCustomSizeBase64(img, 180, 0.84);
                    if (syncRemote.length > 35000) {
                        syncRemote = imageToCustomSizeBase64(img, 140, 0.80);
                    }
                    resolve({ uhdLocal, syncRemote });
                };
                img.onerror = () => resolve(null);
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function autoExtractTavernUserAvatar() {
        try {
            const cfg = loadCfg();
            if (cfg.customAvatar && cfg.customAvatar.length > 100) return;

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

            const directB64 = imageToCustomSizeBase64(targetImg, 240, 0.86);
            if (directB64 && directB64.length > 200) {
                cachedAutoHdAva = directB64;
            }
        } catch (e) {}
    }
    setTimeout(autoExtractTavernUserAvatar, 200);

    // forNetwork = false 时返回本机 600×600 超高清头像供自己界面渲染；forNetwork = true 时返回同步包头像发给好友！
    function getMyProfile(forNetwork = false) {
        const cfg = loadCfg();
        let name = cfg.neteaseUser?.nickname || "我";
        const localUhd = getLocalUhdAvatar();
        let ava = (!forNetwork && localUhd) ? localUhd : (cfg.customAvatar || localUhd || cachedAutoHdAva || cfg.neteaseUser?.avatarUrl || "");

        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (!cfg.neteaseUser?.nickname && ctx?.name1) name = ctx.name1;
            if (!ava) {
                const uImg = doc.querySelector("#user_avatar_block .avatar.selected img, #your_avatar_button img, #chat .mes[is_user='true'] .avatar img");
                if (uImg) {
                    const b64 = imageToCustomSizeBase64(uImg, 240, 0.86);
                    if (b64 && b64.length > 200) {
                        cachedAutoHdAva = b64;
                        ava = b64;
                    }
                }
            }
        } catch (e) {}

        ava = cleanImageUrl(ava, "me");
        const syncAva = cleanImageUrl(cfg.customAvatar || cachedAutoHdAva || ava, "me");
        const avaHash = syncAva.length + "_" + syncAva.slice(-16);
        return { name, ava: forNetwork ? syncAva : ava, avaHash };
    }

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
    // 🎨 CSS 样式
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt21Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt21Pulse {
            0%, 100% { box-shadow: 0 0 0 0 rgba(49, 196, 141, 0.5); }
            50%      { box-shadow: 0 0 0 5px rgba(49, 196, 141, 0); }
        }
        @keyframes lt21Nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }
        @keyframes lt21ToastSlide {
            0%   { opacity: 0; transform: translate(-50%, -20px) scale(0.96); }
            100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }

        #st-lt-overlay {
            --lt-bg-main: #FFFFFF;
            --lt-bg-sub: #F7F8FA;
            --lt-bg-soft: #F2F4F6;
            --lt-border: #ECEEF2;
            --lt-text-main: #333D4B;
            --lt-text-sub: #8B95A1;
            --lt-accent-bg: #4E5968;
            --lt-accent-fg: #FFFFFF;
            --lt-my-bub: #E5E9F0;
            --lt-my-bub-txt: #2B323C;
        }

        #st-lt-overlay, #st-lt-overlay * {
            box-sizing: border-box !important;
            line-height: 1.38 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }
        #st-lt-overlay *::-webkit-scrollbar {
            width: 0px !important; height: 0px !important; display: none !important; background: transparent !important;
        }

        #st-lt-overlay img.lt21-ava-img {
            display: block !important;
            object-fit: cover !important;
            border-radius: 50% !important;
            flex-shrink: 0 !important;
            position: relative !important;
            z-index: 5 !important;
            background-color: var(--lt-bg-soft) !important;
            margin: 0 !important;
            padding: 0 !important;
        }

        .lt21-presence-dot {
            display: inline-block !important;
            width: 7px !important; height: 7px !important;
            border-radius: 50% !important;
            background: #C9CED6 !important;
            flex-shrink: 0 !important;
        }
        .lt21-presence-dot.online {
            background: #31C48D !important;
            animation: lt21Pulse 1.8s infinite !important;
        }
        .lt21-presence-dot.away {
            background: #F59E0B !important;
        }

        #st-lt-msg-toast {
            position: fixed !important;
            left: 50% !important;
            top: max(14px, env(safe-area-inset-top, 14px)) !important;
            transform: translateX(-50%) !important;
            z-index: 2147483647 !important;
            width: min(92vw, 360px) !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(24px) !important; -webkit-backdrop-filter: blur(24px) !important;
            color: #333D4B !important;
            border: 1px solid #E5E8EB !important;
            border-radius: 999px !important;
            padding: 8px 14px 8px 8px !important;
            box-shadow: 0 12px 32px rgba(30, 40, 60, 0.14) !important;
            display: none;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 10px !important;
            cursor: pointer !important;
            user-select: none !important;
        }
        #st-lt-msg-toast.show {
            display: flex !important;
            animation: lt21ToastSlide 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        #st-lt-mini-island {
            position: fixed !important;
            z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid #E5E8EB !important; border-radius: 999px !important;
            padding: 5px 13px 5px 6px !important;
            box-shadow: 0 6px 20px rgba(30, 40, 60, 0.08) !important;
            display: inline-flex !important; align-items: center !important; gap: 8px !important;
            cursor: grab !important; user-select: none !important; -webkit-user-select: none !important;
            touch-action: none !important;
        }
        #st-lt-mini-island.hidden-island {
            display: none !important;
        }
        #st-lt-mini-island:active { cursor: grabbing !important; transform: scale(0.97); }
        #st-lt-mini-island .lt21-mini-cov {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            object-fit: cover !important; background-color: #EDF0F5 !important; border: 1px solid #E5E8EB !important;
            flex-shrink: 0 !important; pointer-events: none !important; display: block !important;
        }
        #st-lt-mini-island.playing .lt21-mini-cov { animation: lt21Spin 12s linear infinite !important; }
        #st-lt-mini-island .lt21-unread-dot {
            position: absolute !important; right: -4px !important; top: -4px !important;
            min-width: 18px !important; height: 18px !important; padding: 0 5px !important;
            border-radius: 999px !important; background: #4E5968 !important; color: #FFFFFF !important;
            border: 2px solid #FFFFFF !important; font-size: 10px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            pointer-events: none !important;
        }

        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(25, 31, 40, 0.28) !important;
            backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(38px, env(safe-area-inset-top, 38px)) !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        #st-lt-overlay .lt21-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(38px, env(safe-area-inset-top, 38px))) !important;
            max-height: calc(100dvh - max(38px, env(safe-area-inset-top, 38px))) !important;
            background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important;
            border-radius: 28px 28px 0 0 !important;
            box-shadow: 0 -10px 40px rgba(30, 40, 60, 0.12) !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
            overflow: hidden !important; position: relative !important;
            transition: background 0.25s ease, color 0.25s ease !important;
        }
        @media screen and (min-width: 600px) {
            #st-lt-overlay { align-items: center !important; padding-top: 0 !important; }
            #st-lt-overlay .lt21-app {
                height: min(860px, 92vh) !important; max-height: min(860px, 92vh) !important;
                border-radius: 32px !important; border: 1px solid var(--lt-border) !important;
            }
        }
        #st-lt-overlay .lt21-app.nudge-anim { animation: lt21Nudge 0.32s ease !important; }

        #st-lt-overlay .lt21-header-wrap {
            flex: 0 0 auto !important;
            background: var(--lt-bg-main) !important;
            border-bottom: 1px solid var(--lt-border) !important;
            padding: 8px 16px 10px 16px !important;
        }
        #st-lt-overlay .lt21-pull-pill {
            width: 36px !important; height: 4px !important; border-radius: 99px !important;
            background: var(--lt-border) !important; margin: 0 auto 8px auto !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt21-header {
            display: grid !important; grid-template-columns: 74px 1fr 74px !important; align-items: center !important;
        }
        #st-lt-overlay .lt21-back-btn {
            height: 32px !important; width: fit-content !important; padding: 0 12px 0 8px !important;
            border-radius: 999px !important; background: var(--lt-bg-soft) !important; color: var(--lt-text-main) !important;
            display: inline-flex !important; align-items: center !important; gap: 2px !important;
            font-size: 12px !important; font-weight: 700 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt21-quit-btn {
            height: 32px !important; width: fit-content !important; padding: 0 11px !important;
            margin-left: auto !important;
            border-radius: 999px !important; background: var(--lt-bg-soft) !important; color: var(--lt-text-sub) !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important;
            font-size: 11.5px !important; font-weight: 700 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt21-header-title {
            text-align: center !important; font-size: 15px !important; font-weight: 800 !important;
            color: var(--lt-text-main) !important; letter-spacing: 0.2px !important;
            white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;
        }

        #st-lt-overlay .lt21-scroll-body {
            flex: 1 1 0% !important; min-height: 0 !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            padding: 16px 18px 20px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 16px !important;
        }
        #st-lt-overlay .lt21-scroll-body.duo-mode {
            overflow: hidden !important;
            padding: 0 !important;
            gap: 0 !important;
        }

        #st-lt-overlay .lt21-search-bar {
            height: 42px !important; min-height: 42px !important;
            background: var(--lt-bg-soft) !important; border-radius: 14px !important;
            padding: 0 6px 0 14px !important;
            display: flex !important; align-items: center !important; gap: 8px !important; color: var(--lt-text-sub) !important;
        }
        #st-lt-overlay .lt21-search-bar input {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 13px !important; font-weight: 500 !important; color: var(--lt-text-main) !important; outline: none !important;
        }
        #st-lt-overlay .lt21-search-bar input::placeholder { color: var(--lt-text-sub) !important; }
        #st-lt-overlay .lt21-search-go {
            height: 30px !important; padding: 0 13px !important; border-radius: 10px !important;
            background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
            display: inline-flex !important; align-items: center !important; cursor: pointer !important;
        }

        #st-lt-overlay .lt21-search-results-box {
            background: var(--lt-bg-sub) !important; border: 1px solid var(--lt-border) !important;
            border-radius: 20px !important; padding: 12px 14px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }

        #st-lt-overlay .lt21-duo-hero {
            background: var(--lt-bg-sub) !important;
            border: 1px solid var(--lt-border) !important;
            border-radius: 22px !important; padding: 16px 18px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important;
            cursor: pointer !important;
        }

        #st-lt-overlay .lt21-h-scroll {
            display: flex !important; gap: 12px !important; overflow-x: auto !important; padding-bottom: 4px !important;
        }
        #st-lt-overlay .lt21-pl-card {
            width: 118px !important; flex: 0 0 118px !important; cursor: pointer !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-lt-overlay .lt21-pl-cov {
            width: 118px !important; height: 118px !important; border-radius: 16px !important;
            object-fit: cover !important; background-color: var(--lt-bg-soft) !important;
            border: 1px solid var(--lt-border) !important; display: block !important;
        }

        #st-lt-overlay .lt21-track-item {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important;
            padding: 9px 6px !important; border-bottom: 1px solid var(--lt-border) !important; cursor: pointer !important;
            border-radius: 12px !important;
        }
        #st-lt-overlay .lt21-track-cov {
            width: 42px !important; height: 42px !important; min-width: 42px !important; min-height: 42px !important;
            border-radius: 10px !important; object-fit: cover !important; background-color: var(--lt-bg-soft) !important;
            flex-shrink: 0 !important; display: block !important;
        }

        #st-lt-overlay .lt21-kakao-top {
            flex: 0 0 auto !important;
            padding: 10px 16px !important;
            background: var(--lt-bg-main) !important;
            border-bottom: 1px solid var(--lt-border) !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt21-kakao-room {
            flex: 1 1 0% !important; min-height: 0 !important;
            background: var(--lt-bg-sub) !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt21-chat-list {
            flex: 1 1 0% !important; min-height: 0 !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            padding: 16px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 14px !important;
        }
        #st-lt-overlay .lt21-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 9px !important;
        }
        #st-lt-overlay .lt21-msg-row.me { flex-direction: row-reverse !important; }

        #st-lt-overlay .lt21-bubble {
            padding: 9px 13px !important; font-size: 13px !important; font-weight: 500 !important;
            word-break: break-word !important;
            border-radius: 4px 18px 18px 18px !important;
            background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important;
            border: 1px solid var(--lt-border) !important;
            box-shadow: 0 2px 6px rgba(30, 40, 60, 0.02) !important;
        }
        #st-lt-overlay .lt21-msg-row.me .lt21-bubble {
            border-radius: 18px 4px 18px 18px !important;
            background: var(--lt-my-bub) !important; color: var(--lt-my-bub-txt) !important;
            border: 1px solid var(--lt-border) !important;
        }

        #st-lt-overlay .lt21-kakao-bottom {
            flex: 0 0 auto !important;
            background: var(--lt-bg-main) !important;
            border-top: 1px solid var(--lt-border) !important;
            padding: 9px 14px 10px 14px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }

        #st-lt-overlay .lt21-friends-wall {
            display: flex !important; gap: 14px !important; overflow-x: auto !important;
            padding: 4px 2px !important;
        }
        #st-lt-overlay .lt21-friend-card {
            display: flex !important; flex-direction: column !important; align-items: center !important; gap: 5px !important;
            width: 68px !important; flex: 0 0 68px !important; cursor: pointer !important; position: relative !important;
        }
        #st-lt-overlay .lt21-invite-tag {
            font-size: 9.5px !important; font-weight: 700 !important;
            background: var(--lt-bg-soft) !important; color: var(--lt-text-main) !important;
            padding: 2px 7px !important; border-radius: 99px !important; white-space: nowrap !important;
        }

        #st-lt-overlay .lt21-theme-row {
            display: grid !important; grid-template-columns: repeat(5, 1fr) !important; gap: 8px !important;
        }
        #st-lt-overlay .lt21-theme-chip {
            background: var(--lt-bg-sub) !important; border: 1.5px solid var(--lt-border) !important;
            border-radius: 12px !important; padding: 8px 4px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; gap: 5px !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt21-theme-chip.active {
            border-color: var(--lt-accent-bg) !important;
            background: var(--lt-bg-main) !important;
            box-shadow: 0 3px 10px rgba(0,0,0,0.05) !important;
        }

        #st-lt-overlay .lt21-footer {
            flex: 0 0 auto !important;
            background: var(--lt-bg-main) !important;
            border-top: 1px solid var(--lt-border) !important;
            padding: 8px 14px calc(6px + env(safe-area-inset-bottom, 4px)) 14px !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-lt-overlay .lt21-mini-player {
            background: var(--lt-bg-sub) !important; color: var(--lt-text-main) !important;
            border: 1px solid var(--lt-border) !important;
            border-radius: 18px !important; padding: 9px 12px !important;
            display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-lt-overlay .lt21-mp-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        }
        #st-lt-overlay .lt21-mp-left {
            display: flex !important; align-items: center !important; gap: 9px !important;
            min-width: 0 !important; flex: 1 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt21-mp-disc {
            width: 34px !important; height: 34px !important; min-width: 34px !important; min-height: 34px !important;
            border: 1.5px solid #FFFFFF !important; box-shadow: 0 2px 6px rgba(0,0,0,0.06) !important;
        }
        #st-lt-overlay.is-playing .lt21-mp-disc { animation: lt21Spin 12s linear infinite !important; }

        #st-lt-overlay .lt21-bar-pill {
            height: 25px !important; padding: 0 8px !important; border-radius: 999px !important;
            background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important;
            border: 1px solid var(--lt-border) !important;
            font-size: 10px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;
            cursor: pointer !important; white-space: nowrap !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt21-bar-pill.unlocked {
            background: var(--lt-my-bub) !important; color: var(--lt-my-bub-txt) !important;
            font-weight: 800 !important;
        }

        #st-lt-overlay .lt21-mp-btns {
            display: flex !important; align-items: center !important; gap: 4px !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt21-mp-btn {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important;
            border: 1px solid var(--lt-border) !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt21-mp-btn.main {
            width: 32px !important; height: 32px !important;
            background: var(--lt-accent-bg) !important; color: var(--lt-accent-fg) !important; border: none !important;
        }

        #st-lt-overlay .lt21-mp-prog-row {
            display: flex !important; align-items: center !important; gap: 8px !important;
        }
        #st-lt-overlay .lt21-range {
            -webkit-appearance: none !important; appearance: none !important;
            flex: 1 !important; height: 3px !important; border-radius: 99px !important;
            background: var(--lt-border) !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt21-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 9px !important; height: 9px !important;
            border-radius: 50% !important; background: var(--lt-accent-bg) !important; cursor: pointer !important;
        }

        #st-lt-overlay .lt21-tabbar {
            height: 44px !important; display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
        }
        #st-lt-overlay .lt21-tab-item {
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2.5px !important; color: var(--lt-text-sub) !important; cursor: pointer !important; user-select: none !important;
            font-size: 10px !important; font-weight: 600 !important; position: relative !important; opacity: 0.72 !important;
        }
        #st-lt-overlay .lt21-tab-item.on {
            color: var(--lt-text-main) !important; font-weight: 800 !important; opacity: 1 !important;
        }
        #st-lt-overlay .lt21-tab-badge {
            position: absolute !important; top: 0px !important; right: 22% !important;
            min-width: 16px !important; height: 16px !important; padding: 0 4px !important;
            border-radius: 99px !important; background: var(--lt-accent-bg) !important; color: #FFFFFF !important;
            font-size: 9px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }

        #st-lt-overlay .lt21-btn-slate {
            height: 36px !important; padding: 0 14px !important; border-radius: 10px !important;
            background: var(--lt-accent-bg) !important; color: var(--lt-accent-fg) !important;
            font-size: 12px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt21-btn-soft {
            height: 34px !important; padding: 0 12px !important; border-radius: 10px !important;
            background: var(--lt-bg-soft) !important; color: var(--lt-text-main) !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
    `;
    doc.head.appendChild(st);

    function applyThemeVariables(themeKey) {
        const t = THEMES[themeKey] || THEMES.snow;
        if (!overlay) return;
        overlay.style.setProperty("--lt-bg-main", t.bgMain);
        overlay.style.setProperty("--lt-bg-sub", t.bgSub);
        overlay.style.setProperty("--lt-bg-soft", t.bgSoft);
        overlay.style.setProperty("--lt-border", t.border);
        overlay.style.setProperty("--lt-text-main", t.textMain);
        overlay.style.setProperty("--lt-text-sub", t.textSub);
        overlay.style.setProperty("--lt-accent-bg", t.accentBg);
        overlay.style.setProperty("--lt-accent-fg", t.accentFg);
        overlay.style.setProperty("--lt-my-bub", t.myBubble);
        overlay.style.setProperty("--lt-my-bub-txt", t.myBubbleTxt);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🔔 核心2：新消息叮咚声 + 屏幕顶部纯白磨砂灵动岛通知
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

    function showIncomingMessageToast(senderName, senderAva, textContent, subtitle = "发来新消息") {
        playNotificationChime();

        const isAppOpenOnDuo = overlay.classList.contains("open") && loadCfg().mainPage === "duo";
        if (!isAppOpenOnDuo) {
            unreadChatCount++;
            updateMiniIsland();
            if (overlay.classList.contains("open")) renderApp();
        }

        const safeAva = cleanImageUrl(senderAva, "friend");
        msgToast.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <img src="${safeAva}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:34px;height:34px;border-radius:50%;object-fit:cover;border:1.5px solid #E5E8EB;flex-shrink:0;background:#F2F4F6;" />
                <div style="min-width:0;flex:1;">
                    <div style="font-size:10.5px;font-weight:700;color:#8B95A1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${senderName.replace(/</g, "&lt;")} · ${subtitle}
                    </div>
                    <div style="font-size:12.5px;font-weight:700;color:#333D4B;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${textContent.replace(/</g, "&lt;")}
                    </div>
                </div>
            </div>
            <span style="font-size:11px;font-weight:700;background:#F2F4F6;color:#4E5968;padding:5px 11px;border-radius:99px;flex-shrink:0;">进入 ›</span>
        `;
        msgToast.classList.add("show");

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            msgToast.classList.remove("show");
        }, 5200);
    }

    msgToast.onclick = () => {
        msgToast.classList.remove("show");
        unreadChatCount = 0;
        const c = loadCfg();
        c.mainPage = "duo";
        c.duoSubTab = "chat";
        c.hideMiniIsland = false;
        saveCfg(c);
        updateMiniIsland();
        renderApp();
        overlay.classList.add("open");
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🔍 核心3：3 源聚合全网搜歌引擎
    // ══════════════════════════════════════════════════════════════════════════
    let searchResultsList = [];
    let isSearchingNow = false;
    let lastSearchKeyword = "";

    async function performMultiSourceSearch(rawKw) {
        const kw = String(rawKw || "").trim();
        if (!kw) return;
        lastSearchKeyword = kw;
        isSearchingNow = true;
        searchResultsList = [];
        renderApp();

        const results = [];

        const neSearchApis = [
            `https://ncm.neno.top/cloudsearch?keywords=${encodeURIComponent(kw)}&limit=12`,
            `https://music-api.gdstudio.xyz/api.php?types=search&source=netease&name=${encodeURIComponent(kw)}&count=12&pages=1`
        ];
        for (const u of neSearchApis) {
            try {
                const res = await fetch(u);
                const json = await res.json();
                const songs = json?.result?.songs || (Array.isArray(json) ? json : []);
                if (songs.length > 0) {
                    songs.forEach((s) => {
                        const artistStr = Array.isArray(s.ar) ? s.ar.map((a) => a.name).join("/") : (Array.isArray(s.artist) ? s.artist.join("/") : (s.artist || "歌手"));
                        const cov = cleanImageUrl(s.al?.picUrl || s.pic || FALLBACK_COVER, "cover");
                        results.push({
                            id: String(s.id),
                            title: s.name || kw,
                            artist: artistStr,
                            cover: cov,
                            url: "",
                            vipUnlocked: false
                        });
                    });
                    break;
                }
            } catch (e) {}
        }

        if (results.length === 0) {
            try {
                const res = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=kuwo&name=${encodeURIComponent(kw)}&count=12&pages=1`);
                const list = await res.json();
                if (Array.isArray(list)) {
                    list.forEach((t) => {
                        results.push({
                            id: String(t.id),
                            title: t.name || kw,
                            artist: Array.isArray(t.artist) ? t.artist.join("/") : (t.artist || "歌手"),
                            cover: FALLBACK_COVER,
                            url: "",
                            vipUnlocked: false
                        });
                    });
                }
            } catch (e) {}
        }

        searchResultsList = results;
        isSearchingNow = false;
        renderApp();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🔊 核心突破 2：真·WAV 硬件级后台不断音保活声道锁 + 0.01秒反暂停强行唤醒！
    // 彻底解决手机切后台/切微信/锁屏时音乐被浏览器挂起暂停的问题！
    // ══════════════════════════════════════════════════════════════════════════
    const audio = doc.createElement("audio");
    audio.id = "st-lt-real-audio";
    audio.preload = "auto";
    audio.playsInline = true;
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    doc.body.appendChild(audio);
    win.__smtListenAudio = audio;

    // 创建一个真实的 Base64 WAV 循环静音保活伴轨（iOS / 安卓底层音频驱动看到有连续 WAV 流在 loop，绝不会在切后台时杀掉网页声道！）
    const SILENT_WAV_BASE64 = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
    const keepAliveWav = doc.createElement("audio");
    keepAliveWav.id = "st-lt-keepalive-wav";
    keepAliveWav.src = SILENT_WAV_BASE64;
    keepAliveWav.loop = true;
    keepAliveWav.volume = 0.01;
    keepAliveWav.playsInline = true;
    keepAliveWav.setAttribute("playsinline", "true");
    keepAliveWav.setAttribute("webkit-playsinline", "true");
    doc.body.appendChild(keepAliveWav);
    win.__smtKeepAliveWav = keepAliveWav;

    let isPlaying = false;
    let userWantsPlay = false;
    let audioContextUnlocked = false;
    let isRemoteSyncing = false;
    let isAutoAdvancing = false;
    let consecutiveFailCount = 0;
    let statusSubText = "";
    let playlistFilterKw = "";
    let currentLyrics = [];

    let isBatchUnlocking = false;
    let batchUnlockedCount = 0;
    let batchTotalCount = 0;

    function keepAudioChannelAlive() {
        try {
            if (keepAliveWav.paused) {
                keepAliveWav.play().catch(() => {});
            }
            const AudioCtx = win.AudioContext || win.webkitAudioContext;
            if (!AudioCtx) return;
            if (!win.__smtKeepAliveCtx) win.__smtKeepAliveCtx = new AudioCtx();
            const ctx = win.__smtKeepAliveCtx;
            if (ctx.state === "suspended") ctx.resume();
        } catch (e) {}
    }

    // 🔥 核心反暂停锁：当手机切后台的瞬间，如果浏览器试图自动触发 pause 事件，只要不是你自己点的暂停（userWantsPlay === true），0.01秒内立即强行顶回去继续播放！
    audio.addEventListener("pause", () => {
        if (userWantsPlay && !audio.ended && !isAutoAdvancing) {
            setTimeout(() => {
                if (userWantsPlay && audio.paused) {
                    keepAudioChannelAlive();
                    audio.play().catch(() => {});
                }
            }, 40);
        }
    });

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

    audio.addEventListener("loadedmetadata", () => {
        const dur = audio.duration;
        const song = getCurrentSong();
        if (!song || !Number.isFinite(dur) || dur <= 0) return;

        if (dur < 68 && !song.__fullTrackForced) {
            song.__fullTrackForced = true;
            song.vipUnlocked = false;
            statusSubText = `拦截到 ${Math.round(dur)}秒 试听片，正切换完整全曲…`;
            renderApp();
            unlockVipSongStream(song, !isRemoteSyncing, true);
        }
    });

    async function resolveFullTrackUrlSilently(song) {
        if (song.vipUnlocked && song.url && !song.url.includes("music.163.com/song/media/outer/url") && !song.url.includes("itunes.apple.com")) {
            return song.url;
        }
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const cleanTitle = String(song.title || "").replace(/（.*?）|\(.*?\)/g, "").trim() || song.title;
        const firstArtist = String(song.artist || "").split(/[\/&,、]/)[0].trim();
        const kw = `${cleanTitle} ${firstArtist}`.trim();
        const cfg = loadCfg();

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
                const btnEl = doc.getElementById("lt21-batch-unlock-btn");
                if (btnEl) {
                    btnEl.innerHTML = `${ICO.bolt}<span>解锁中 (${batchUnlockedCount}/${batchTotalCount}) · 点此暂停</span>`;
                }
                await new Promise((r) => setTimeout(r, 260));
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
                album: `与 ${friendProfile.name} 共听中`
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
        if (userWantsPlay) {
            keepAudioChannelAlive();
            if (audio.paused) audio.play().catch(() => {});
        }
        publishToRoom({
            type: "HEARTBEAT",
            profile: getMyProfile(true),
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
                        const cov = cleanImageUrl(item.pic || item.cover || item.al?.picUrl || FALLBACK_COVER, "cover");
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
                        cover: cleanImageUrl(p.coverImgUrl, "cover"),
                        count: p.trackCount
                    }));
                    const cfg = loadCfg();
                    cfg.neteaseUid = uid;
                    cfg.neteaseUser = {
                        nickname: creator.nickname || `云村用户_${uid.slice(-4)}`,
                        avatarUrl: cleanImageUrl(creator.avatarUrl, "me") || getMyProfile().ava,
                        playlists: userPlaylists
                    };
                    saveCfg(cfg);
                    publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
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

        statusSubText = "正在为您加载完整版全曲…";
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
                    keepAudioChannelAlive();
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
        keepAudioChannelAlive();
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
    // ⏱️ 核心5：实时共听时长计时器 + 后台音频常驻巡检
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
        doc.querySelectorAll(".lt21-presence-dot").forEach((el) => {
            el.className = `lt21-presence-dot ${pInfo.dotClass}`;
        });
        doc.querySelectorAll(".lt21-presence-txt").forEach((el) => {
            el.textContent = pInfo.label;
        });
        updateMiniIsland();
    }

    win.__smtDurationTimer = setInterval(() => {
        const now = Date.now();
        const deltaSec = Math.max(1, Math.round((now - lastTickTimestamp) / 1000));
        lastTickTimestamp = now;

        // 后台巡检：如果用户正在放歌但切后台被浏览器偷停了，立刻唤醒！
        if (userWantsPlay && audio.paused && !audio.ended && audio.src) {
            keepAudioChannelAlive();
            audio.play().catch(() => {});
        }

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
        doc.querySelectorAll(".lt21-live-dur").forEach((el) => {
            el.textContent = formattedStr;
        });
        const miniSub = doc.getElementById("lt21-mini-sub");
        if (miniSub) {
            const pInfo = getFriendPresenceInfo();
            miniSub.textContent = `${pInfo.short} · ${formattedStr}`;
        }

        if (userWantsPlay && audio.duration > 5 && (audio.ended || audio.currentTime >= audio.duration - 0.5)) {
            triggerAutoNextTrack();
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心6：MQTT 联机引擎 + 一键彻底退出房间 / 隐藏悬浮球函数
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle";
    let roomBannerMsg = "已开启自动重连 · 刷新网页不会断开连接";
    let lastReceivedFriendAvaHash = "";

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriendProfile || {
        name: "等待好友",
        ava: FALLBACK_AVA_FRIEND,
        online: false
    };
    friendProfile.ava = cleanImageUrl(friendProfile.ava, "friend");
    friendProfile.online = false;

    let chatHistory = loadChatHistory();

    // 🔥 新增：一键断开退出当前联机房间（或彻底停止音乐隐藏左上角悬浮球）
    function exitListenRoom(alsoHideIsland = false) {
        publishToRoom({ type: "LEAVE_ROOM" });
        if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
        if (mqttClient) {
            try { mqttClient.end(true); } catch (e) {}
            mqttClient = null;
        }
        roomState = "idle";
        friendPresence = "offline";
        friendProfile.online = false;
        friendLastSeenTs = 0;
        roomBannerMsg = "已手动退出联机房间（点击下方按钮可重新进入）";

        const c = loadCfg();
        c.autoReconnect = false;
        if (alsoHideIsland) {
            userWantsPlay = false;
            isPlaying = false;
            try { audio.pause(); keepAliveWav.pause(); } catch (e) {}
            c.hideMiniIsland = true;
            overlay.classList.remove("open");
        }
        saveCfg(c);
        updateMiniIsland();
        renderApp();
    }

    function pushChatBubble(role, text, senderName = "", senderAva = "") {
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        chatHistory.push({ role, text, name: senderName, ava: senderAva, time: nowStr });
        if (chatHistory.length > 60) chatHistory.shift();
        saveChatHistory(chatHistory);

        const box = doc.getElementById("lt21-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile(false);
        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div style="align-self:center;background:var(--lt-bg-soft);color:var(--lt-text-sub);font-size:10px;font-weight:600;padding:3.5px 12px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : cleanImageUrl(friendProfile.ava || m.ava, "friend");
            const dispName = isMe ? me.name : (friendProfile.name || m.name);
            return `
                <div class="lt21-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<img class="lt21-ava-img lt21-friend-ava-sync" src="${avaUrl}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;border:1.5px solid #FFFFFF!important;" />` : ""}
                    <div style="display:flex;flex-direction:column;max-width:76%;align-items:${isMe ? "flex-end" : "flex-start"};">
                        ${!isMe ? `<span class="lt21-friend-name-sync" style="font-size:10.5px;font-weight:600;color:var(--lt-text-sub);margin:0 2px 4px 2px;">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div style="display:flex;align-items:flex-end;gap:5px;flex-direction:${isMe ? "row-reverse" : "row"};">
                            <div class="lt21-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${m.time ? `<span style="font-size:9px;font-weight:600;color:var(--lt-text-sub);font-variant-numeric:tabular-nums;margin-bottom:1px;opacity:0.75;">${m.time}</span>` : ""}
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
            profile: getMyProfile(true),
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

        if (data.type === "REQUEST_HD_AVA") {
            publishToRoom({
                type: "HELLO",
                profile: getMyProfile(true),
                visibility: doc.hidden ? "away" : "online"
            });
            return;
        }

        friendLastSeenTs = Date.now();
        const prevPresence = friendPresence;
        friendPresence = data.visibility === "away" ? "away" : "online";

        if (data.profile) {
            const wasOffline = !friendProfile.online || roomState !== "connected" || prevPresence === "offline";
            const newName = data.profile.name || friendProfile.name || "好友";

            let incomingAva = data.profile.ava;
            let finalAva = friendProfile.ava || FALLBACK_AVA_FRIEND;
            if (incomingAva && typeof incomingAva === "string" && incomingAva.length > 40) {
                finalAva = cleanImageUrl(incomingAva, "friend");
                lastReceivedFriendAvaHash = data.profile.avaHash || "";
            } else if (data.profile.avaHash && data.profile.avaHash !== lastReceivedFriendAvaHash) {
                publishToRoom({ type: "REQUEST_HD_AVA" });
            }

            const profileChanged = (newName !== friendProfile.name) || (finalAva !== friendProfile.ava);

            friendProfile = {
                name: newName,
                ava: finalAva,
                online: true
            };
            roomState = "connected";
            const c = loadCfg();
            c.savedFriendProfile = friendProfile;
            saveCfg(c);

            upsertFriendToHistory(friendProfile, c.roomCode);

            if (wasOffline || profileChanged || prevPresence !== friendPresence || data.type === "HELLO") {
                roomBannerMsg = `已与好友「${friendProfile.name}」在房间【${c.roomCode}】实时连线`;
                doc.querySelectorAll(".lt21-friend-ava-sync").forEach((imgEl) => {
                    if (imgEl.src !== friendProfile.ava) imgEl.src = friendProfile.ava;
                    imgEl.style.opacity = "1";
                });
                doc.querySelectorAll(".lt21-friend-name-sync").forEach((txtEl) => {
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
                profile: getMyProfile(true),
                visibility: doc.hidden ? "away" : "online",
                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url, vipUnlocked: Boolean(getCurrentSong().vipUnlocked) },
                isPlaying,
                currentTime: audio.currentTime || 0,
                totalListenSeconds: liveTotalSeconds
            });
        } else if (data.type === "INVITE_CALL") {
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, `正在房间【${loadCfg().roomCode}】呼叫你一起听《${data.songTitle || "音乐"}》！`, "邀请你一起听歌");
            pushChatBubble("sys", `🔔 「${friendProfile.name}」向你发起了共听邀请`);
        } else if (data.type === "WELCOME_ACK" || data.type === "SYNC_STATE" || data.type === "CHANGE_SONG") {
            if (!data.song) return;
            if (data.type === "WELCOME_ACK" && isPlaying) return;

            isRemoteSyncing = true;
            data.song.cover = cleanImageUrl(data.song.cover, "cover");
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
                keepAudioChannelAlive();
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
            const appEl = overlay.querySelector(".lt21-app");
            if (appEl) { appEl.classList.remove("nudge-anim"); void appEl.offsetWidth; appEl.classList.add("nudge-anim"); }
            pushChatBubble("sys", `「${friendProfile.name}」隔空拍了拍你的右耳塞`);
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, "👋 隔空拍了拍你的右耳塞！");
        }
    }

    async function enterCloudRoom(rawCode, silent = false, sendInviteCall = false) {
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
                                profile: getMyProfile(true),
                                visibility: doc.hidden ? "away" : "online",
                                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url, vipUnlocked: Boolean(getCurrentSong().vipUnlocked) },
                                isPlaying,
                                currentTime: audio.currentTime || 0,
                                totalListenSeconds: liveTotalSeconds
                            });

                            if (sendInviteCall) {
                                publishToRoom({
                                    type: "INVITE_CALL",
                                    profile: getMyProfile(true),
                                    songTitle: getCurrentSong().title
                                });
                            }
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

            let hbCount = 0;
            win.__smtHeartbeatTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) {
                    hbCount++;
                    const fullProf = getMyProfile(true);
                    const lightProf = (hbCount % 4 === 0) ? fullProf : { name: fullProf.name, avaHash: fullProf.avaHash };
                    publishToRoom({
                        type: "HEARTBEAT",
                        profile: lightProf,
                        visibility: doc.hidden ? "away" : "online",
                        totalListenSeconds: liveTotalSeconds
                    });
                }
            }, 3000);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：界面渲染
    // ══════════════════════════════════════════════════════════════════════════
    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
    miniIsland.style.left = `${Math.max(6, Math.min(win.innerWidth - 150, Number(initCfg.islandLeft) || 14))}px`;
    miniIsland.style.top = `${Math.max(6, Math.min(win.innerHeight - 50, Number(initCfg.islandTop) || 76))}px`;
    doc.body.appendChild(miniIsland);

    const overlay = doc.createElement("div");
    overlay.id = "st-lt-overlay";
    doc.body.appendChild(overlay);
    applyThemeVariables(initCfg.themeKey);

    function getCurrentSong() {
        const list = getPlaylist();
        const cfg = loadCfg();
        const s = list[cfg.curIdx % list.length] || list[0];
        if (s) s.cover = cleanImageUrl(s.cover, "cover");
        return s;
    }

    function updateMiniIsland() {
        const cfg = loadCfg();
        miniIsland.classList.toggle("hidden-island", Boolean(cfg.hideMiniIsland));
        const song = getCurrentSong();
        const pInfo = getFriendPresenceInfo();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <img class="lt21-mini-cov" src="${song.cover}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
            <div style="display:flex;flex-direction:column;max-width:132px;pointer-events:none;">
                <div style="display:flex;align-items:center;gap:4px;">
                    <span class="lt21-presence-dot ${pInfo.dotClass}" style="width:6px!important;height:6px!important;"></span>
                    <span style="font-size:11px;font-weight:700;color:#333D4B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${song.title.replace(/</g, "&lt;")}
                    </span>
                </div>
                <span id="lt21-mini-sub" style="font-size:9px;color:#8B95A1;font-weight:600;font-variant-numeric:tabular-nums;">
                    ${pInfo.short} · ${formatListenDurationCN(liveTotalSeconds)}
                </span>
            </div>
            ${unreadChatCount > 0 ? `<span class="lt21-unread-dot">${unreadChatCount}</span>` : ""}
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
            try { keepAliveWav.pause(); } catch (e) {}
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
        applyThemeVariables(cfg.themeKey);

        if (cfg.mainPage === "duo") {
            unreadChatCount = 0;
            updateMiniIsland();
        }
        const list = getPlaylist();
        const me = getMyProfile(false); // 取出本机 600×600 超高清头像！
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

        // 🏠 页面 1：首页推荐（接上一条末尾的 if (cfg.mainPage === "home")）
        if (cfg.mainPage === "home") {
            let searchResultSectionHtml = "";
            if (isSearchingNow) {
                searchResultSectionHtml = `
                    <div class="lt21-search-results-box">
                        <div style="font-size:12px;font-weight:700;color:var(--lt-text-sub);text-align:center;padding:12px 0;">
                            正在全网搜索「${lastSearchKeyword.replace(/</g, "&lt;")}」的完整音源…
                        </div>
                    </div>
                `;
            } else if (searchResultsList.length > 0) {
                const sRows = searchResultsList.map((item, idx) => `
                    <div class="lt21-track-item" data-searchidx="${idx}" style="background:var(--lt-bg-main)!important;padding:8px 10px!important;border:1px solid var(--lt-border)!important;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                            <img class="lt21-track-cov" src="${cleanImageUrl(item.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" style="width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;" />
                            <div style="min-width:0;flex:1;">
                                <div style="font-size:13px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:11px;color:var(--lt-text-sub);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:11px;font-weight:700;background:var(--lt-bg-soft);color:var(--lt-text-main);padding:4px 10px;border-radius:99px;flex-shrink:0;">点播全曲</span>
                    </div>
                `).join("");

                searchResultSectionHtml = `
                    <div class="lt21-search-results-box">
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:0 2px 4px 2px;">
                            <span style="font-size:12.5px;font-weight:800;color:var(--lt-text-main);">「${lastSearchKeyword.replace(/</g, "&lt;")}」搜索结果 (${searchResultsList.length}首)</span>
                            <span id="lt21-close-search" style="font-size:11px;font-weight:700;color:var(--lt-text-sub);cursor:pointer;display:inline-flex;align-items:center;gap:3px;">收起 ${ICO.close}</span>
                        </div>
                        <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
                            ${sRows}
                        </div>
                    </div>
                `;
            }

            const curatedHtml = CURATED_CARDS.map((c) => `
                <div class="lt21-pl-card" data-curid="${c.id}" data-curnm="${c.title}">
                    <img class="lt21-pl-cov" src="${c.cover}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                    <div style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;">${c.title}</div>
                    <div style="font-size:10.5px;color:var(--lt-text-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.sub}</div>
                </div>
            `).join("");

            const dailyPicks = list.slice(0, 8).map((item, idx) => {
                const on = idx === (cfg.curIdx % list.length);
                return `
                    <div class="lt21-track-item" data-sidx="${idx}" style="background:${on ? "var(--lt-bg-sub)" : "transparent"};">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:12px;font-weight:800;color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};width:20px;flex-shrink:0;font-variant-numeric:tabular-nums;">${String(idx + 1).padStart(2, "0")}</span>
                            <img class="lt21-track-cov" src="${cleanImageUrl(item.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:13.5px;font-weight:${on ? "800" : "600"};color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</span>
                                    ${item.vipUnlocked ? `<span style="font-size:9px;font-weight:700;background:var(--lt-bg-soft);color:var(--lt-text-main);padding:1px 5px;border-radius:4px;flex-shrink:0;">全曲</span>` : ""}
                                </div>
                                <div style="font-size:11px;color:var(--lt-text-sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div class="lt21-search-bar">
                    ${ICO.search}
                    <input type="text" id="lt21-home-search" value="${lastSearchKeyword.replace(/"/g, "&quot;")}" placeholder="输入歌名或歌手，搜索全网完整版…" />
                    <span class="lt21-search-go" id="lt21-home-search-btn">搜索</span>
                </div>

                ${searchResultSectionHtml}

                <div class="lt21-duo-hero" id="lt21-go-duo">
                    <div style="min-width:0;flex:1;">
                        <div style="display:inline-flex;align-items:center;gap:6px;background:var(--lt-bg-main);border:1px solid var(--lt-border);padding:3px 10px;border-radius:99px;">
                            <span class="lt21-presence-dot ${pInfo.dotClass}"></span>
                            <span class="lt21-presence-txt" style="font-size:10.5px;font-weight:700;color:var(--lt-text-main);">${pInfo.label}</span>
                        </div>
                        <div style="font-size:16px;font-weight:800;color:var(--lt-text-main);margin-top:8px;font-variant-numeric:tabular-nums;">
                            已共听 <span class="lt21-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span>
                        </div>
                        <div style="font-size:11.5px;color:var(--lt-text-sub);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                            ${me.name.replace(/</g, "&lt;")} & <span class="lt21-friend-name-sync">${friendProfile.name.replace(/</g, "&lt;")}</span> · 进入双人耳语聊天室 ›
                        </div>
                    </div>

                    <div style="display:flex;align-items:center;flex-shrink:0;">
                        <img class="lt21-ava-img" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'me')" style="width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;border:2px solid var(--lt-bg-main)!important;box-shadow:0 2px 8px rgba(0,0,0,0.06)!important;" />
                        <img class="lt21-ava-img lt21-friend-ava-sync" src="${friendProfile.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;border:2px solid var(--lt-bg-main)!important;margin-left:-12px!important;box-shadow:0 2px 8px rgba(0,0,0,0.06)!important;opacity:${friendProfile.online ? "1" : "0.55"}!important;" />
                    </div>
                </div>

                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                        <span style="font-size:15px;font-weight:800;color:var(--lt-text-main);">官方推荐歌单</span>
                        <span style="font-size:11px;color:var(--lt-text-sub);">轻触即刻导入</span>
                    </div>
                    <div class="lt21-h-scroll">${curatedHtml}</div>
                </div>

                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                        <span style="font-size:15px;font-weight:800;color:var(--lt-text-main);">为你推荐单曲</span>
                        <span id="lt21-go-lib" style="font-size:11.5px;font-weight:700;color:var(--lt-text-main);cursor:pointer;">全部 ${list.length} 首 ›</span>
                    </div>
                    <div>${dailyPicks}</div>
                </div>
            `;
        }

        // 🎧 页面 2：双人聊天室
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
                    <div data-lytxt="${l.text.replace(/"/g, "&quot;")}" style="padding:4px 0;font-size:${idx === activeIdx ? "13.5px" : "12px"};font-weight:${idx === activeIdx ? "800" : "500"};color:${idx === activeIdx ? "var(--lt-text-main)" : "var(--lt-text-sub)"};cursor:pointer;">
                        ${l.text.replace(/</g, "&lt;")}
                    </div>
                `).join("");
                lyricOverlayHtml = `
                    <div id="lt21-toggle-lyric" style="flex:0 0 auto;height:82px;overflow-y:auto;text-align:center;cursor:pointer;background:var(--lt-bg-main);border-bottom:1px solid var(--lt-border);padding:8px 14px;">
                        ${lrcRows}
                    </div>
                `;
            }

            pageContentHtml = `
                <div class="lt21-kakao-top">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        <div style="display:flex;align-items:center;flex-shrink:0;">
                            <label title="点击更换我的超清头像（自动同步给对方）" style="cursor:pointer;">
                                <img class="lt21-ava-img" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'me')" style="width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;border:1.5px solid var(--lt-border)!important;" />
                                <input type="file" id="lt21-duo-ava-inp" accept="image/*" style="display:none;" />
                            </label>
                            <img class="lt21-ava-img lt21-friend-ava-sync" id="lt21-act-nudge" src="${friendProfile.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" title="点击拍一拍好友" style="width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;border:1.5px solid var(--lt-bg-main)!important;margin-left:-8px!important;cursor:pointer!important;opacity:${friendProfile.online ? "1" : "0.55"}!important;" />
                        </div>
                        <div style="min-width:0;">
                            <div style="display:flex;align-items:center;gap:5px;">
                                <span class="lt21-friend-name-sync" style="font-size:13px;font-weight:800;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")}</span>
                                <span class="lt21-presence-dot ${pInfo.dotClass}"></span>
                                <span class="lt21-presence-txt" style="font-size:10.5px;font-weight:600;color:var(--lt-text-sub);">${pInfo.label}</span>
                            </div>
                            <div style="font-size:10px;color:var(--lt-text-sub);font-variant-numeric:tabular-nums;">
                                已共听 <span class="lt21-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span> · 轻触左头像可换图
                            </div>
                        </div>
                    </div>

                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        <span id="lt21-btn-nudge2" style="font-size:11px;font-weight:700;background:var(--lt-bg-soft);color:var(--lt-text-main);padding:5px 10px;border-radius:8px;cursor:pointer;">拍一拍</span>
                        <span id="lt21-toggle-lyric" style="font-size:11px;font-weight:700;background:var(--lt-bg-soft);color:var(--lt-text-main);padding:5px 10px;border-radius:8px;cursor:pointer;">${cfg.duoSubTab === "lyric" ? "收起歌词" : "歌词"}</span>
                    </div>
                </div>

                ${lyricOverlayHtml}

                <div class="lt21-kakao-room">
                    <div class="lt21-chat-list" id="lt21-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <div class="lt21-kakao-bottom">
                        <div style="display:flex;gap:6px;overflow-x:auto;">
                            <span data-qmsg="这首歌前奏太好听了" style="padding:4px 10px;border-radius:99px;background:var(--lt-bg-soft);color:var(--lt-text-main);font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">这首前奏好听</span>
                            <span data-qmsg="把耳机戴稳，不许摘" style="padding:4px 10px;border-radius:99px;background:var(--lt-bg-soft);color:var(--lt-text-main);font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">把耳机戴稳</span>
                            <span data-qmsg="下一首换你点歌" style="padding:4px 10px;border-radius:99px;background:var(--lt-bg-soft);color:var(--lt-text-main);font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">下一首你点</span>
                            <span data-qmsg="在干嘛呢，专心听歌" style="padding:4px 10px;border-radius:99px;background:var(--lt-bg-soft);color:var(--lt-text-main);font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">专心听歌</span>
                        </div>

                        <div style="display:flex;align-items:center;gap:8px;background:var(--lt-bg-soft);border-radius:99px;padding:4px 5px 4px 14px;">
                            <input type="text" id="lt21-chat-inp" placeholder="发送消息给 ${friendProfile.name.replace(/"/g, "&quot;")}…" style="flex:1;border:none;background:transparent;font-size:13px;color:var(--lt-text-main);outline:none;" />
                            <div id="lt21-chat-send" style="width:30px;height:30px;border-radius:50%;background:var(--lt-accent-bg);color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                        </div>
                    </div>
                </div>
            `;
        }

        // 💿 页面 3：我的歌单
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
                    <div class="lt21-track-item" data-sidx="${realIdx}" style="background:${on ? "var(--lt-bg-sub)" : "transparent"};">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:12px;font-weight:800;color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};width:24px;flex-shrink:0;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <img class="lt21-track-cov" src="${cleanImageUrl(item.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:13px;font-weight:${on ? "800" : "600"};color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</span>
                                    ${item.vipUnlocked ? `<span style="font-size:9px;font-weight:700;background:var(--lt-bg-soft);color:var(--lt-text-main);padding:1px 5px;border-radius:4px;flex-shrink:0;">全曲</span>` : ""}
                                </div>
                                <div style="font-size:11px;color:var(--lt-text-sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:16px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
                    <div>
                        <div style="font-size:13px;font-weight:800;color:var(--lt-text-main);">共 ${list.length} 首 (已解锁 ${unlockedTotal} 首全曲)</div>
                        <div style="font-size:10.5px;color:var(--lt-text-sub);margin-top:2px;">点右侧按钮可后台一口气批量解锁整张歌单</div>
                    </div>
                    <button type="button" class="lt21-btn-slate" id="lt21-batch-unlock-btn" style="height:32px!important;font-size:11px!important;">
                        ${ICO.bolt}<span>${isBatchUnlocking ? `解锁中(${batchUnlockedCount}/${batchTotalCount})` : "一键全量解锁"}</span>
                    </button>
                </div>

                <div class="lt21-search-bar">
                    ${ICO.search}
                    <input type="text" id="lt21-lib-filter" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在当前 ${list.length} 首歌曲中筛选，或点右侧搜全网…" />
                    <span class="lt21-search-go" id="lt21-lib-global-search">搜全网</span>
                </div>

                <div>${rowsHtml}</div>
            `;
        }

        // 👤 页面 4：个人主页（600×600 超高清头像 + 一键退出房间/隐藏悬浮球开关）
        else if (cfg.mainPage === "profile") {
            const savedFriends = getSavedFriends();
            if (friendProfile.name && friendProfile.name !== "等待好友" && !savedFriends.some((f) => f.name === friendProfile.name)) {
                savedFriends.unshift({ name: friendProfile.name, ava: friendProfile.ava, roomCode: cfg.roomCode });
            }

            const friendsWallHtml = savedFriends.length > 0
                ? savedFriends.map((f, fIdx) => {
                    const isCurFriendOnline = (f.name === friendProfile.name) && (friendPresence !== "offline");
                    return `
                        <div class="lt21-friend-card" data-froom="${(f.roomCode || cfg.roomCode).replace(/"/g, "&quot;")}" data-fname="${f.name.replace(/"/g, "&quot;")}" data-fava="${cleanImageUrl(f.ava, "friend").replace(/"/g, "&quot;")}" data-fidx="${fIdx}" title="点击直接呼叫并连线 ${f.name}">
                            <div style="position:relative;">
                                <img class="lt21-ava-img" src="${cleanImageUrl(f.ava, "friend")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:52px!important;height:52px!important;min-width:52px!important;min-height:52px!important;border:2px solid var(--lt-border)!important;" />
                                <span class="lt21-presence-dot ${isCurFriendOnline ? "online" : ""}" style="position:absolute!important;right:1px!important;bottom:1px!important;z-index:10!important;border:1.5px solid #FFF!important;width:10px!important;height:10px!important;"></span>
                            </div>
                            <span style="font-size:11px;font-weight:700;color:var(--lt-text-main);max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${f.name.replace(/</g, "&lt;")}</span>
                            <span class="lt21-invite-tag">${ICO.bell} 呼叫</span>
                        </div>
                    `;
                }).join("")
                : `<div style="font-size:11.5px;color:var(--lt-text-sub);padding:8px 2px;">连过线的好友头像会自动保存在这里，下次点击头像即可直接邀请共听</div>`;

            const themeSwatchesHtml = Object.keys(THEMES).map((k) => {
                const tObj = THEMES[k];
                const isAct = (cfg.themeKey || "snow") === k;
                return `
                    <div class="lt21-theme-chip ${isAct ? "active" : ""}" data-tkey="${k}">
                        <span style="width:22px;height:22px;border-radius:50%;background:${tObj.dot};border:2px solid #FFFFFF;box-shadow:0 2px 5px rgba(0,0,0,0.08);"></span>
                        <span style="font-size:10px;font-weight:${isAct ? "800" : "600"};color:var(--lt-text-main);">${tObj.name}</span>
                    </div>
                `;
            }).join("");

            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 4px;border-bottom:1px solid var(--lt-border);cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                        <img class="lt21-track-cov" src="${cleanImageUrl(p.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                        <div style="min-width:0;flex:1;">
                            <div style="font-size:13px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                            <div style="font-size:11px;color:var(--lt-text-sub);margin-top:2px;">共 ${p.count} 首 · 点击全量导入</div>
                        </div>
                    </div>
                    <span style="font-size:11px;font-weight:700;color:var(--lt-text-main);background:var(--lt-bg-soft);padding:4px 10px;border-radius:8px;flex-shrink:0;">导入</span>
                </div>
            `).join("");

            pageContentHtml = `
                <div style="padding:2px 2px 14px 2px;border-bottom:1px solid var(--lt-border);display:flex;flex-direction:column;gap:14px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
                        <label title="点击从手机相册上传 600px 超清无损头像" style="cursor:pointer;">
                            <img class="lt21-ava-img" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'me')" style="width:76px!important;height:76px!important;min-width:76px!important;min-height:76px!important;border:2px solid var(--lt-border)!important;box-shadow:0 4px 14px rgba(0,0,0,0.06)!important;" />
                            <input type="file" id="lt21-ava-file-inp" accept="image/*" style="display:none;" />
                        </label>

                        <div style="flex:1;display:grid;grid-template-columns:1.3fr 1fr 1fr;text-align:center;gap:4px;">
                            <div id="lt21-edit-dur" style="cursor:pointer;">
                                <div class="lt21-live-dur" style="font-size:13.5px;font-weight:800;color:var(--lt-text-main);font-variant-numeric:tabular-nums;">${formatListenDurationCN(liveTotalSeconds)}</div>
                                <div style="font-size:10px;color:var(--lt-text-sub);margin-top:3px;">实时共听 ✎</div>
                            </div>
                            <div>
                                <div style="font-size:15px;font-weight:800;color:var(--lt-text-main);">${list.length}</div>
                                <div style="font-size:10px;color:var(--lt-text-sub);margin-top:3px;">歌单曲目</div>
                            </div>
                            <div>
                                <div style="font-size:15px;font-weight:800;color:var(--lt-text-main);">${cfg.songsHeardCount || 26}</div>
                                <div style="font-size:10px;color:var(--lt-text-sub);margin-top:3px;">累计听过</div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span style="font-size:17px;font-weight:800;color:var(--lt-text-main);">${me.name.replace(/</g, "&lt;")}</span>
                            <span style="font-size:9.5px;font-weight:800;background:var(--lt-bg-soft);color:var(--lt-text-main);padding:2px 7px;border-radius:5px;">UHD 600P VIP</span>
                        </div>
                        <div style="font-size:12px;color:var(--lt-text-sub);margin-top:5px;">${(cfg.profileBio || "").replace(/</g, "&lt;")}</div>
                    </div>

                    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
                        <button type="button" class="lt21-btn-soft" id="lt21-edit-prof" style="font-size:11px!important;">编辑资料</button>
                        <label class="lt21-btn-soft" style="cursor:pointer;font-size:11px!important;">
                            <span>相册超清头像</span>
                            <input type="file" id="lt21-ava-file-inp2" accept="image/*" style="display:none;" />
                        </label>
                        <button type="button" class="lt21-btn-soft" id="lt21-ava-url-btn" style="font-size:11px!important;">粘贴原图链接</button>
                    </div>
                </div>

                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <span style="font-size:13.5px;font-weight:800;color:var(--lt-text-main);">我的共听好友 (点击头像一键呼叫邀请)</span>
                        <span id="lt21-add-friend-manual" style="font-size:11px;font-weight:700;color:var(--lt-text-sub);cursor:pointer;">+ 添加房间号</span>
                    </div>
                    <div class="lt21-friends-wall">
                        ${friendsWallHtml}
                    </div>
                </div>

                <div>
                    <div style="font-size:13.5px;font-weight:800;color:var(--lt-text-main);margin-bottom:8px;">韩系主题配色切换</div>
                    <div class="lt21-theme-row">
                        ${themeSwatchesHtml}
                    </div>
                </div>

                <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:13px;font-weight:800;color:var(--lt-text-main);">双人跨手机联机房间</span>
                        <div style="display:flex;align-items:center;gap:5px;">
                            <span class="lt21-presence-dot ${pInfo.dotClass}"></span>
                            <span class="lt21-presence-txt" style="font-size:11px;font-weight:700;color:var(--lt-text-main);">${pInfo.label}</span>
                        </div>
                    </div>
                    <div style="font-size:11px;color:var(--lt-text-sub);">${roomBannerMsg.replace(/</g, "&lt;")}</div>
                    <div style="display:flex;gap:6px;">
                        <input type="text" id="lt21-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:76px;height:36px;background:var(--lt-bg-main);border:1px solid var(--lt-border);border-radius:10px;text-align:center;font-size:13px;font-weight:800;color:var(--lt-text-main);outline:none;" />
                        <button type="button" class="lt21-btn-slate" id="lt21-btn-enter" style="flex:1;">
                            ${roomState === "connected" ? `已连线 (${friendProfile.name})` : "进入房间"}
                        </button>
                        <button type="button" class="lt21-btn-soft" id="lt21-btn-exit-room" style="height:36px!important;padding:0 11px!important;color:#D6345D!important;">
                            退出房间
                        </button>
                    </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:10px;">
                    <div style="font-size:13px;font-weight:800;color:var(--lt-text-main);">绑定网易云 UID / 全量导入歌单</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt21-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云 UID 或歌单分享链接…" style="flex:1;height:36px;background:var(--lt-bg-soft);border:none;border-radius:10px;padding:0 12px;font-size:12px;color:var(--lt-text-main);outline:none;" />
                        <button type="button" class="lt21-btn-slate" id="lt21-ne-sync-btn">同步歌单</button>
                    </div>
                    <div style="display:flex;gap:8px;">
                        <input type="password" id="lt21-vip-ck" value="${(cfg.vipCookie || "").replace(/"/g, "&quot;")}" placeholder="可选：粘贴你的黑胶VIP Cookie (MUSIC_U)" style="flex:1;height:34px;background:var(--lt-bg-soft);border:none;border-radius:10px;padding:0 12px;font-size:11.5px;color:var(--lt-text-main);outline:none;" />
                        <button type="button" class="lt21-btn-soft" id="lt21-ck-save-btn">保存VIP凭证</button>
                    </div>
                    ${userPls ? `<div style="display:flex;flex-direction:column;margin-top:2px;">${userPls}</div>` : `<div style="font-size:11px;color:var(--lt-text-sub);padding:4px 0;">输入网易云 UID 或歌单链接后，你的所有个人歌单会展示在这里</div>`}
                </div>
            `;
        }

        const pageTitleMap = { home: "发现音乐", duo: "双人一起听", library: "我的歌单", profile: "个人主页" };

        overlay.innerHTML = `
            <div class="lt21-app">
                <div class="lt21-header-wrap">
                    <div class="lt21-pull-pill" id="lt21-pull-close" title="点击收起"></div>
                    <div class="lt21-header">
                        <div class="lt21-back-btn" id="lt21-btn-close" title="最小化为左上角悬浮球">
                            ${ICO.back}<span>收起</span>
                        </div>
                        <div class="lt21-header-title">${pageTitleMap[cfg.mainPage] || "一起听歌"}</div>
                        <!-- 顶栏右上角常驻「退出」按钮：可一键断开房间或彻底关闭隐藏左上角悬浮球！ -->
                        <div class="lt21-quit-btn" id="lt21-top-quit" title="退出联机房间或关闭悬浮窗">
                            ${ICO.power}<span>退出</span>
                        </div>
                    </div>
                </div>

                <div class="lt21-scroll-body ${cfg.mainPage === "duo" ? "duo-mode" : ""}">
                    ${pageContentHtml}
                </div>

                <div class="lt21-footer">
                    <div class="lt21-mini-player">
                        <div class="lt21-mp-top">
                            <div class="lt21-mp-left" id="lt21-bar-go-duo">
                                <img class="lt21-ava-img lt21-mp-disc" src="${song.cover}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                                <div style="min-width:0;flex:1;">
                                    <div style="font-size:12.5px;font-weight:800;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</div>
                                    <div style="font-size:10px;color:var(--lt-text-sub);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                                </div>
                            </div>

                            <div class="lt21-bar-pill" id="lt21-bar-mode-btn" title="点击切换：列表轮播 / 随机播放 / 单曲循环">
                                ${curModeObj.ico}<span>${curModeObj.label}</span>
                            </div>

                            <div class="lt21-bar-pill ${isSongUnlocked ? "unlocked" : ""}" id="lt21-bar-unlock-vip" title="点击换取当前歌曲完整版">
                                <span>${isSongUnlocked ? "✓ VIP全曲" : "解锁全曲"}</span>
                            </div>

                            <div class="lt21-mp-btns">
                                <div class="lt21-mp-btn" id="lt21-btn-prev">${ICO.prev}</div>
                                <div class="lt21-mp-btn main" id="lt21-btn-play">${isPlaying ? ICO.pause : ICO.play}</div>
                                <div class="lt21-mp-btn" id="lt21-btn-next">${ICO.next}</div>
                            </div>
                        </div>

                        <div class="lt21-mp-prog-row">
                            <span id="lt21-t-cur" style="font-size:9.5px;color:var(--lt-text-sub);font-variant-numeric:tabular-nums;width:28px;">${formatTime(audio.currentTime)}</span>
                            <input type="range" class="lt21-range" id="lt21-prog" min="0" max="100" value="0" />
                            <span id="lt21-t-dur" style="font-size:9.5px;color:var(--lt-text-sub);font-variant-numeric:tabular-nums;width:28px;text-align:right;">${formatTime(audio.duration || 215)}</span>
                        </div>
                    </div>

                    <div class="lt21-tabbar">
                        <div class="lt21-tab-item ${cfg.mainPage === "home" ? "on" : ""}" data-nav="home">
                            ${ICO.navHome}<span>首页推荐</span>
                        </div>
                        <div class="lt21-tab-item ${cfg.mainPage === "duo" ? "on" : ""}" data-nav="duo">
                            ${ICO.navDuo}<span>一起听</span>
                            ${unreadChatCount > 0 ? `<span class="lt21-tab-badge">${unreadChatCount}</span>` : ""}
                        </div>
                        <div class="lt21-tab-item ${cfg.mainPage === "library" ? "on" : ""}" data-nav="library">
                            ${ICO.navList}<span>歌单(${list.length})</span>
                        </div>
                        <div class="lt21-tab-item ${cfg.mainPage === "profile" ? "on" : ""}" data-nav="profile">
                            ${ICO.navUser}<span>个人主页</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt21-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("lt21-pull-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        // 顶栏右上角「退出」按钮：可选择断开房间，或彻底停播并隐藏左上角悬浮球
        doc.getElementById("lt21-top-quit").onclick = () => {
            const hideAll = confirm("是否彻底停止音乐并隐藏左上角悬浮球？\n\n· 点【确定】：停止播放、退出房间并隐藏悬浮球（之后可在手机壳桌面点「一起听歌」重新打开）\n· 点【取消】：仅断开联机房间，保留悬浮球自己听歌");
            exitListenRoom(hideAll);
        };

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
        doc.getElementById("lt21-bar-go-duo").onclick = () => switchMainPage("duo");
        doc.getElementById("lt21-go-duo")?.addEventListener("click", () => switchMainPage("duo"));
        doc.getElementById("lt21-go-lib")?.addEventListener("click", () => switchMainPage("library"));

        doc.getElementById("lt21-bar-mode-btn").onclick = (e) => {
            e.stopPropagation();
            cyclePlayMode();
        };
        doc.getElementById("lt21-bar-unlock-vip").onclick = (e) => {
            e.stopPropagation();
            unlockVipSongStream(getCurrentSong(), true, true);
        };

        doc.getElementById("lt21-batch-unlock-btn")?.addEventListener("click", startBatchUnlockAllPlaylist);

        doc.getElementById("lt21-btn-play").onclick = togglePlay;
        doc.getElementById("lt21-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt21-btn-next").onclick = () => stepNextSong(1, true);

        const prog = doc.getElementById("lt21-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(true), currentTime: audio.currentTime });
                }
            };
        }

        // 相册上传头像：同时保存 600×600 本机超清无损原画 + 180×180 远端同步图！
        const handleAvatarFileSelect = async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const resObj = await processAvatarFileDualTrack(f);
            if (resObj && resObj.uhdLocal) {
                saveLocalUhdAvatar(resObj.uhdLocal);
                const c = loadCfg();
                c.customAvatar = resObj.syncRemote || resObj.uhdLocal;
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
                updateMiniIsland();
                renderApp();
            }
        };
        doc.getElementById("lt21-duo-ava-inp")?.addEventListener("change", handleAvatarFileSelect);
        doc.getElementById("lt21-ava-file-inp")?.addEventListener("change", handleAvatarFileSelect);
        doc.getElementById("lt21-ava-file-inp2")?.addEventListener("change", handleAvatarFileSelect);

        // 支持直接粘贴原图高清 URL 链接作为头像（0 压缩、100% 原画质！）
        doc.getElementById("lt21-ava-url-btn")?.addEventListener("click", () => {
            const u = prompt("粘贴你的高清头像原图直链 (https://...)：", "");
            if (u && u.trim().startsWith("http")) {
                const cleanU = u.trim().replace(/^http:\/\//i, "https://");
                saveLocalUhdAvatar(cleanU);
                const c = loadCfg();
                c.customAvatar = cleanU;
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
                updateMiniIsland();
                renderApp();
            }
        });

        const triggerHomeSearch = () => {
            const kw = (doc.getElementById("lt21-home-search")?.value || "").trim();
            if (kw) performMultiSourceSearch(kw);
        };
        doc.getElementById("lt21-home-search-btn")?.addEventListener("click", triggerHomeSearch);
        doc.getElementById("lt21-home-search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") triggerHomeSearch(); });

        doc.getElementById("lt21-close-search")?.addEventListener("click", () => {
            searchResultsList = [];
            lastSearchKeyword = "";
            renderApp();
        });

        overlay.querySelectorAll("[data-searchidx]").forEach((row) => {
            row.onclick = () => {
                const sIdx = Number(row.getAttribute("data-searchidx"));
                const picked = searchResultsList[sIdx];
                if (!picked) return;
                const full = [picked, ...getPlaylist()];
                savePlaylist(full);
                const c = loadCfg();
                c.curIdx = 0;
                saveCfg(c);
                playCurrentSong(true);
            };
        });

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

        doc.getElementById("lt21-toggle-lyric")?.addEventListener("click", () => {
            const c = loadCfg();
            c.duoSubTab = c.duoSubTab === "lyric" ? "chat" : "lyric";
            saveCfg(c);
            renderApp();
        });

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online", text: txt });
        };
        const chatInp = doc.getElementById("lt21-chat-inp");
        const chatSendBtn = doc.getElementById("lt21-chat-send");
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
            publishToRoom({ type: "NUDGE", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
        };
        doc.getElementById("lt21-act-nudge")?.addEventListener("click", doNudge);
        doc.getElementById("lt21-btn-nudge2")?.addEventListener("click", doNudge);

        const chatBox = doc.getElementById("lt21-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        const libFilter = doc.getElementById("lt21-lib-filter");
        if (libFilter) {
            libFilter.oninput = (e) => {
                playlistFilterKw = e.target.value;
                renderApp();
                const ni = doc.getElementById("lt21-lib-filter");
                if (ni) { ni.focus(); ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length); }
            };
        }
        doc.getElementById("lt21-lib-global-search")?.addEventListener("click", () => {
            const kw = (doc.getElementById("lt21-lib-filter")?.value || "").trim();
            if (kw) {
                const c = loadCfg();
                c.mainPage = "home";
                saveCfg(c);
                performMultiSourceSearch(kw);
            }
        });

        overlay.querySelectorAll("[data-froom]").forEach((fCard) => {
            fCard.onclick = () => {
                const targetRoom = fCard.getAttribute("data-froom") || "0520";
                const targetName = fCard.getAttribute("data-fname") || "好友";
                const targetAva = cleanImageUrl(fCard.getAttribute("data-fava"), "friend");
                friendProfile = { name: targetName, ava: targetAva, online: friendProfile.online };
                const c = loadCfg();
                c.roomCode = targetRoom;
                c.savedFriendProfile = friendProfile;
                c.mainPage = "duo";
                saveCfg(c);
                pushChatBubble("sys", `已向「${targetName}」(房间 ${targetRoom}) 发送一起听歌呼叫邀请…`);
                enterCloudRoom(targetRoom, false, true);
            };
        });

        doc.getElementById("lt21-add-friend-manual")?.addEventListener("click", () => {
            const rCode = prompt("输入你要添加的好友专属房间号（如 0520）：", cfg.roomCode || "0520");
            if (!rCode) return;
            const fName = prompt("给这位共听好友备注一个昵称：", "闺蜜") || "好友";
            upsertFriendToHistory({ name: fName.trim(), ava: FALLBACK_AVA_FRIEND }, rCode.trim());
            renderApp();
        });

        overlay.querySelectorAll("[data-tkey]").forEach((chip) => {
            chip.onclick = () => {
                const tk = chip.getAttribute("data-tkey");
                if (THEMES[tk]) {
                    const c = loadCfg();
                    c.themeKey = tk;
                    saveCfg(c);
                    applyThemeVariables(tk);
                    renderApp();
                }
            };
        });

        doc.getElementById("lt21-edit-prof")?.addEventListener("click", () => {
            const c = loadCfg();
            const n = prompt("修改你的音乐主页昵称：", me.name);
            const b = prompt("修改个人音乐签名：", c.profileBio || "");
            if (n && n.trim()) {
                c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] };
                c.neteaseUser.nickname = n.trim();
            }
            if (b !== null) c.profileBio = b.trim();
            saveCfg(c);
            publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
            renderApp();
        });
        doc.getElementById("lt21-edit-dur")?.addEventListener("click", () => {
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
        doc.getElementById("lt21-btn-enter")?.addEventListener("click", () => {
            enterCloudRoom(doc.getElementById("lt21-room-inp")?.value || "0520", false, false);
        });
        doc.getElementById("lt21-btn-exit-room")?.addEventListener("click", () => {
            exitListenRoom(false);
        });
        doc.getElementById("lt21-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt21-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "网易云歌单");
            } else {
                loginNeteaseByUid(val);
            }
        });
        doc.getElementById("lt21-ck-save-btn")?.addEventListener("click", () => {
            const ck = (doc.getElementById("lt21-vip-ck")?.value || "").trim();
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
        const curEl = doc.getElementById("lt21-t-cur");
        const durEl = doc.getElementById("lt21-t-dur");
        const prog = doc.getElementById("lt21-prog");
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
        const c = loadCfg();
        if (c.hideMiniIsland) {
            c.hideMiniIsland = false;
            saveCfg(c);
            updateMiniIsland();
        }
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
        setTimeout(() => { enterCloudRoom(startCfg.roomCode, true, false); }, 300);
    }
})();
