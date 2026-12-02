// ==========================================================================
// 🎧🤍 【Sumoul App 全屏音乐软件：v25.0 (点击好友进对方主页 · 特别关注置顶/底部删除 · 0.3秒并发解锁 · Melon极简底栏)】
// 📌 使用说明：这是【第 1 段（上半段）】，请将【第 2 段（下半段）】直接粘贴在本段末尾即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const CHAT_CACHE_KEY = "st_sumoul_listen_chat_history_v8";
    const PLAYLIST_DB_KEY = "st_sumoul_full_playlist_v8";
    const FRIENDS_DB_KEY = "st_sumoul_friends_list_v19";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21";
    const TOPIC_PREFIX = "sumoul_lt48_room_";
    const MY_CLIENT_ID = "u_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtListenAudio) { try { win.__smtListenAudio.pause(); win.__smtListenAudio.remove(); } catch (e) {} }
    if (win.__smtKeepAliveWav) { try { win.__smtKeepAliveWav.pause(); win.__smtKeepAliveWav.remove(); } catch (e) {} }
    if (win.__smtMqttClient) { try { win.__smtMqttClient.end(true); } catch (e) {} }
    if (win.__smtListenMountTimer) clearInterval(win.__smtListenMountTimer);
    if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
    if (win.__smtDurationTimer) clearInterval(win.__smtDurationTimer);
    ["st-lt-css", "st-lt-overlay", "st-lt-mini-island", "st-lt-real-audio", "st-lt-keepalive-wav", "st-lt-msg-toast", "ab-app-listen"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    function makeSvgUri(s) { return "data:image/svg+xml;utf8," + encodeURIComponent(s.trim()); }
    const FALLBACK_AVA_ME = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#EFF1F5"/><circle cx="60" cy="46" r="22" fill="#9AA3AE"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#9AA3AE"/></svg>`);
    const FALLBACK_AVA_FRIEND = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F2F3F5"/><circle cx="60" cy="46" r="22" fill="#A6AEB8"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#A6AEB8"/></svg>`);
    const FALLBACK_COVER = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F4F5F7"/><circle cx="100" cy="100" r="64" fill="#E5E8EC"/><circle cx="100" cy="100" r="22" fill="#FFFFFF"/><circle cx="100" cy="100" r="5" fill="#9AA3AE"/></svg>`);
    const DEFAULT_BANNER = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200"><rect width="600" height="200" fill="#EFF1F5"/><circle cx="480" cy="100" r="140" fill="#E5E8EE"/><circle cx="120" cy="160" r="90" fill="#F6F7F9"/></svg>`);

    const CARD_COVERS = [
        makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F2F4F7"/><circle cx="100" cy="90" r="42" fill="#FFFFFF"/><text x="100" y="166" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#5C6672" letter-spacing="1.5">HOT TRACKS</text></svg>`),
        makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F5F3F0"/><rect x="58" y="48" width="84" height="84" rx="42" fill="#FFFFFF"/><text x="100" y="166" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#6E6862" letter-spacing="1.5">TREND TOP</text></svg>`),
        makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#EFF1F4"/><circle cx="100" cy="90" r="42" fill="#DCE1E8"/><circle cx="100" cy="90" r="14" fill="#FFFFFF"/><text x="100" y="166" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#525B66" letter-spacing="1.5">SEOUL FM</text></svg>`),
        makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F6F2F4"/><circle cx="100" cy="90" r="42" fill="#FFFFFF"/><text x="100" y="166" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#78686E" letter-spacing="1.5">NEW WAVE</text></svg>`)
    ];

    function cleanImageUrl(rawUrl, fallbackType = "cover") {
        const fb = fallbackType === "me" ? FALLBACK_AVA_ME : (fallbackType === "friend" ? FALLBACK_AVA_FRIEND : (fallbackType === "banner" ? DEFAULT_BANNER : FALLBACK_COVER));
        if (!rawUrl || typeof rawUrl !== "string") return fb;
        const s = rawUrl.trim();
        if (!s || s === "undefined" || s === "null" || s.includes("unsplash.com") || s.includes("postimg.cc")) return fb;
        if (s.startsWith("data:image") || s.startsWith("blob:")) return s;
        return s.startsWith("http://") ? s.replace(/^http:\/\//i, "https://") : s;
    }

    win.__smtImgErr = function (imgEl, type) {
        if (!imgEl) return;
        imgEl.onerror = null;
        imgEl.src = type === "me" ? FALLBACK_AVA_ME : (type === "friend" ? FALLBACK_AVA_FRIEND : FALLBACK_COVER);
    };

    const THEMES = {
        snow:   { name: "纯白雾灰", dot: "#E8ECEF", bgMain: "#FFFFFF", bgSub: "#F6F7F9", bgSoft: "#EFF1F5", border: "#E8EBEF", textMain: "#38404A", textSub: "#8E97A4", accentBg: "#5A6575", accentFg: "#FFFFFF", myBubble: "#E8ECEF", myBubbleTxt: "#303740" },
        oat:    { name: "首尔燕麦", dot: "#EBE5DF", bgMain: "#FFFFFF", bgSub: "#F7F5F2", bgSoft: "#EFECE7", border: "#E8E3DC", textMain: "#423D38", textSub: "#968E86", accentBg: "#70675F", accentFg: "#FFFFFF", myBubble: "#EBE5DF", myBubbleTxt: "#3D3833" },
        silver: { name: "圣水冷银", dot: "#DFE3E8", bgMain: "#FAFBFD", bgSub: "#F1F3F6", bgSoft: "#E7EBF0", border: "#E1E5EB", textMain: "#30363F", textSub: "#828B98", accentBg: "#495260", accentFg: "#FFFFFF", myBubble: "#DFE3E8", myBubbleTxt: "#2C323B" },
        blush:  { name: "弘大雾粉", dot: "#F2E6E8", bgMain: "#FFFFFF", bgSub: "#FAF6F7", bgSoft: "#F3ECED", border: "#EDE4E6", textMain: "#453A3D", textSub: "#9E8E92", accentBg: "#7A666B", accentFg: "#FFFFFF", myBubble: "#F2E6E8", myBubbleTxt: "#42373A" },
        sage:   { name: "济州灰绿", dot: "#E4ECE8", bgMain: "#FFFFFF", bgSub: "#F4F7F5", bgSoft: "#EBF0ED", border: "#E2EAE5", textMain: "#36423C", textSub: "#86968E", accentBg: "#5C6E64", accentFg: "#FFFFFF", myBubble: "#E4ECE8", myBubbleTxt: "#333E38" }
    };

    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        power: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        close: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4.5v15l12-7.5-12-7.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="4.5" width="3.8" height="15" rx="1"/><rect x="14.2" y="4.5" width="3.8" height="15" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        bolt: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        plus: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
        refresh: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        modeOrder: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        modeRandom: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
        modeLoop: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><text x="10" y="15" fill="currentColor" stroke="none" font-size="8" font-weight="900">1</text></svg>`,
        navHome: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
        navDuo: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
        navList: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
        navUser: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#5A6575" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    const CURATED_CARDS = [
        { id: "3778678", title: "云村热歌榜", sub: "实时热门单曲", cover: CARD_COVERS[0] },
        { id: "19723756", title: "全网飙升榜", sub: "今日飙升最快", cover: CARD_COVERS[1] },
        { id: "2884035", title: "首尔白昼电台", sub: "汉南洞咖啡厅", cover: CARD_COVERS[2] },
        { id: "3779629", title: "新歌首发榜", sub: "最新上架单曲", cover: CARD_COVERS[3] }
    ];

    function ensureMqttLoaded() {
        if (win.mqtt) return Promise.resolve(win.mqtt);
        const cdns = ["https://lf9-cdn-tos.bytecdntp.com/cdn/expire-1-M/mqtt/4.3.7/mqtt.min.js", "https://cdn.jsdelivr.net/npm/mqtt@4.3.7/dist/mqtt.min.js", "https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"];
        return new Promise((resolve, reject) => {
            let idx = 0;
            function tryNext() {
                if (win.mqtt) return resolve(win.mqtt);
                if (idx >= cdns.length) return reject(new Error("timeout"));
                const sc = doc.createElement("script"); sc.src = cdns[idx++];
                sc.onload = () => win.mqtt ? resolve(win.mqtt) : tryNext(); sc.onerror = tryNext;
                doc.head.appendChild(sc);
            }
            tryNext();
        });
    }

    const DEFAULT_TRACKS = [
        { id: "186016", title: "晴天", artist: "周杰伦", cover: CARD_COVERS[0], url: "", vipUnlocked: false },
        { id: "lofi_1", title: "首尔午夜磁带", artist: "汉南洞录音室", cover: CARD_COVERS[2], url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3", vipUnlocked: true },
        { id: "lofi_2", title: "凌晨两点的圣水洞", artist: "纯白胶片电台", cover: CARD_COVERS[3], url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946b0939c8.mp3", vipUnlocked: true }
    ];

    let cachedPlaylist = null;
    function getPlaylist() {
        if (cachedPlaylist && cachedPlaylist.length) return cachedPlaylist;
        try {
            const p = JSON.parse(localStorage.getItem(PLAYLIST_DB_KEY) || "null");
            if (Array.isArray(p) && p.length) {
                p.forEach((t) => {
                    t.cover = cleanImageUrl(t.cover, "cover");
                    if (t.url && (t.url.includes("music.163.com/song/media/outer/url") || t.url.includes("itunes.apple.com"))) t.vipUnlocked = false;
                });
                cachedPlaylist = p; return cachedPlaylist;
            }
        } catch (e) {}
        cachedPlaylist = DEFAULT_TRACKS; return cachedPlaylist;
    }
    function savePlaylist(list) {
        cachedPlaylist = list;
        try { localStorage.setItem(PLAYLIST_DB_KEY, JSON.stringify(list)); } catch (e) {
            try {
                const slim = list.map((t) => ({ id: t.id, title: t.title, artist: t.artist, cover: t.cover, url: t.url, vipUnlocked: t.vipUnlocked }));
                localStorage.setItem(PLAYLIST_DB_KEY, JSON.stringify(slim));
            } catch (e2) {}
        }
    }

    // 好友数据库管理（支持 isSpecial 特别关注自动置顶排序！）
    let selectedFriendDetail = null;
    function getSavedFriends() {
        try {
            const arr = JSON.parse(localStorage.getItem(FRIENDS_DB_KEY) || "[]");
            if (Array.isArray(arr)) {
                arr.forEach((f) => { f.ava = cleanImageUrl(f.ava, "friend"); });
                arr.sort((a, b) => (b.isSpecial ? 1 : 0) - (a.isSpecial ? 1 : 0));
                return arr;
            }
        } catch (e) {}
        return [];
    }
    function saveFriendsList(arr) {
        try {
            arr.sort((a, b) => (b.isSpecial ? 1 : 0) - (a.isSpecial ? 1 : 0));
            localStorage.setItem(FRIENDS_DB_KEY, JSON.stringify(arr.slice(0, 20)));
        } catch (e) {}
    }
    function upsertFriendToHistory(profileObj, roomCodeStr) {
        if (!profileObj || !profileObj.name || profileObj.name === "未连线好友" || profileObj.name === "等待好友") return;
        const list = getSavedFriends();
        const existingIdx = list.findIndex((f) => f.name === profileObj.name);
        const validNewAva = (profileObj.ava && profileObj.ava.length > 50 && !profileObj.ava.includes("postimg.cc"))
            ? cleanImageUrl(profileObj.ava, "friend") : "";
        const prev = existingIdx !== -1 ? list[existingIdx] : {};
        const entry = {
            name: profileObj.name,
            ava: validNewAva || prev.ava || FALLBACK_AVA_FRIEND,
            roomCode: roomCodeStr || prev.roomCode || loadCfg().roomCode || "0520",
            bio: profileObj.bio || prev.bio || "与你共享同一副蓝牙耳机 · 默契满分",
            isSpecial: Boolean(prev.isSpecial),
            lastSeen: Date.now()
        };
        if (existingIdx !== -1) list.splice(existingIdx, 1);
        list.unshift(entry);
        saveFriendsList(list);
    }
    function toggleFriendSpecialFollow(targetName) {
        const list = getSavedFriends();
        const item = list.find((f) => f.name === targetName);
        if (item) {
            item.isSpecial = !item.isSpecial;
            saveFriendsList(list);
            if (selectedFriendDetail && selectedFriendDetail.name === targetName) {
                selectedFriendDetail.isSpecial = item.isSpecial;
            }
            showSimpleNotice(item.isSpecial ? `★ 已将「${targetName}」设为特别关注并置顶` : `已取消「${targetName}」的特别关注`);
            renderApp();
        }
    }
    function deleteFriendByName(targetName) {
        const list = getSavedFriends().filter((f) => f.name !== targetName);
        saveFriendsList(list);
        const c = loadCfg();
        if (c.savedFriendProfile && c.savedFriendProfile.name === targetName) { c.savedFriendProfile = null; saveCfg(c); }
        if (friendProfile.name === targetName && !friendProfile.online) {
            friendProfile = { name: "未连线好友", ava: FALLBACK_AVA_FRIEND, online: false };
        }
        selectedFriendDetail = null;
        showSimpleNotice(`✓ 已从好友圈移除「${targetName}」`);
        renderApp();
    }

    function loadCfg() {
        const def = {
            themeKey: "snow", customBgColor: "", customBubbleColor: "",
            neteaseUid: "", vipCookie: "", neteaseUser: null, customAvatar: "",
            profileBanner: "", profileHandle: "sumoul_fm", profileBio: "耳机分你一半，漫长岁月也分你一半。",
            profileSubTab: "playlists", roomCode: "0520", autoReconnect: true, hideMiniIsland: false,
            savedFriendProfile: null, curIdx: 0, playMode: "order", songsHeardCount: 26,
            totalListenSeconds: 1860, islandLeft: 14, islandTop: 76, mainPage: "home", duoSubTab: "chat"
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            delete s.playlist;
            if (!Number.isFinite(s.totalListenSeconds)) s.totalListenSeconds = 1860;
            if (s.savedFriendProfile) s.savedFriendProfile.ava = cleanImageUrl(s.savedFriendProfile.ava, "friend");
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { const copy = { ...c }; delete copy.playlist; localStorage.setItem(STORE_KEY, JSON.stringify(copy)); } catch (e) {}
    }

    function loadChatHistory() {
        try {
            const arr = JSON.parse(localStorage.getItem(CHAT_CACHE_KEY) || "[]");
            if (Array.isArray(arr) && arr.length) return arr.slice(-60);
        } catch (e) {}
        return [{ role: "sys", text: "双人耳机已就绪 · 五路并发极速秒播已开启" }];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-60))); } catch (e) {}
    }

    let cachedAutoSyncAva = "";
    function getLocalUhdAvatar() { try { return localStorage.getItem(LOCAL_HD_AVA_KEY) || ""; } catch (e) { return ""; } }
    function saveLocalUhdAvatar(dataUrl) { try { localStorage.setItem(LOCAL_HD_AVA_KEY, dataUrl); } catch (e) {} }

    function imageToCustomSizeBase64(img, targetSize = 600, quality = 0.92) {
        try {
            const canvas = doc.createElement("canvas");
            canvas.width = targetSize; canvas.height = targetSize;
            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
            const w = img.naturalWidth || img.width || targetSize, h = img.naturalHeight || img.height || targetSize;
            const minDim = Math.min(w, h);
            ctx.drawImage(img, (w - minDim) / 2, (h - minDim) / 2, minDim, minDim, 0, 0, targetSize, targetSize);
            return canvas.toDataURL("image/jpeg", quality);
        } catch (e) { return ""; }
    }

    function processAvatarFileDualTrack(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => resolve({ uhdLocal: imageToCustomSizeBase64(img, 600, 0.92), syncRemote: imageToCustomSizeBase64(img, 96, 0.78) });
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
            for (const sel of ["#user_avatar_block .avatar.selected img", "#your_avatar_button img", "#chat .mes[is_user='true']:last-of-type .avatar img"]) {
                const el = doc.querySelector(sel);
                if (el && el.src && !el.src.includes("default")) {
                    const b64 = imageToCustomSizeBase64(el, 96, 0.78);
                    if (b64 && b64.length > 200) { cachedAutoSyncAva = b64; break; }
                }
            }
        } catch (e) {}
    }
    setTimeout(autoExtractTavernUserAvatar, 200);

    function getMyProfile(forNetwork = false) {
        const cfg = loadCfg();
        let name = cfg.neteaseUser?.nickname || "我";
        const localUhd = getLocalUhdAvatar();
        try { const ctx = win.SillyTavern?.getContext?.(); if (!cfg.neteaseUser?.nickname && ctx?.name1) name = ctx.name1; } catch (e) {}
        if (forNetwork) {
            let netAva = cfg.customAvatar || cachedAutoSyncAva || cfg.neteaseUser?.avatarUrl || "";
            if (netAva.length > 28000) netAva = cachedAutoSyncAva || FALLBACK_AVA_ME;
            return { name, ava: cleanImageUrl(netAva, "me") };
        }
        return { name, ava: cleanImageUrl(localUhd || cfg.customAvatar || cachedAutoSyncAva || cfg.neteaseUser?.avatarUrl || "", "me") };
    }

    function formatListenDurationCN(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
        return h > 0 ? `${h}时${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒` : `${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
    }

    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt25Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt25ToastIn { 0% { opacity: 0; transform: translate(-50%, -16px); } 100% { opacity: 1; transform: translate(-50%, 0); } }

        #st-lt-overlay {
            --lt-bg-main: #FFFFFF; --lt-bg-sub: #F6F7F9; --lt-bg-soft: #EFF1F5; --lt-border: #E8EBEF;
            --lt-text-main: #38404A; --lt-text-sub: #8E97A4; --lt-accent-bg: #5A6575; --lt-accent-fg: #FFFFFF;
            --lt-my-bub: #E8ECEF; --lt-my-bub-txt: #303740;
        }
        #st-lt-overlay, #st-lt-overlay *, #st-lt-mini-island, #st-lt-msg-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            line-height: 1.38 !important; -webkit-font-smoothing: antialiased !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-lt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }
        #st-lt-overlay img.lt25-ava-img { display: block !important; object-fit: cover !important; border-radius: 50% !important; flex-shrink: 0 !important; background-color: var(--lt-bg-soft) !important; margin: 0 !important; padding: 0 !important; }

        .lt25-presence-dot { display: inline-block !important; width: 7px !important; height: 7px !important; border-radius: 50% !important; background: #CFD4DC !important; flex-shrink: 0 !important; }
        .lt25-presence-dot.online { background: #34C78A !important; }
        .lt25-presence-dot.away { background: #F5A623 !important; }

        #st-lt-msg-toast {
            position: fixed !important; left: 50% !important; top: max(14px, env(safe-area-inset-top, 14px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 366px) !important; background: #FFFFFF !important; color: #38404A !important;
            border: 1.5px solid #DCE1E8 !important; border-radius: 18px !important;
            padding: 10px 14px !important; display: none; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
            cursor: pointer !important; user-select: none !important;
        }
        #st-lt-msg-toast.show { display: flex !important; animation: lt25ToastIn 0.22s ease forwards !important; }

        #st-lt-mini-island {
            position: fixed !important; z-index: 2147483644 !important; background: #FFFFFF !important;
            border: 1px solid #E2E6EC !important; border-radius: 999px !important; padding: 4.5px 12px 4.5px 5.5px !important;
            display: inline-flex !important; align-items: center !important; gap: 8px !important;
            cursor: grab !important; user-select: none !important; touch-action: none !important;
        }
        #st-lt-mini-island.hidden-island { display: none !important; }
        #st-lt-mini-island .lt25-mini-cov { width: 26px !important; height: 26px !important; border-radius: 50% !important; object-fit: cover !important; border: 1px solid #E8EBEF !important; flex-shrink: 0 !important; pointer-events: none !important; display: block !important; }
        #st-lt-mini-island.playing .lt25-mini-cov { animation: lt25Spin 12s linear infinite !important; }
        #st-lt-mini-island .lt25-unread-dot {
            position: absolute !important; right: -4px !important; top: -4px !important;
            min-width: 17px !important; height: 17px !important; padding: 0 4px !important;
            border-radius: 999px !important; background: #5A6575 !important; color: #FFFFFF !important;
            border: 1.5px solid #FFFFFF !important; font-size: 9.5px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; pointer-events: none !important;
        }

        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(240, 242, 245, 0.74) !important; backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(36px, env(safe-area-inset-top, 36px)) !important;
        }
        #st-lt-overlay.open { display: flex !important; }
        #st-lt-overlay .lt25-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            max-height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important;
            border-radius: 26px 26px 0 0 !important; border-top: 1px solid var(--lt-border) !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        @media screen and (min-width: 600px) {
            #st-lt-overlay { align-items: center !important; padding-top: 0 !important; }
            #st-lt-overlay .lt25-app { height: min(850px, 91vh) !important; max-height: min(850px, 91vh) !important; border-radius: 28px !important; border: 1px solid var(--lt-border) !important; }
        }

        #st-lt-overlay .lt25-header-wrap { flex: 0 0 auto !important; background: var(--lt-bg-main) !important; border-bottom: 1px solid var(--lt-border) !important; padding: 8px 16px 10px 16px !important; }
        #st-lt-overlay .lt25-pull-pill { width: 34px !important; height: 3.5px !important; border-radius: 99px !important; background: var(--lt-border) !important; margin: 0 auto 8px auto !important; cursor: pointer !important; }
        #st-lt-overlay .lt25-header { display: grid !important; grid-template-columns: 78px 1fr 78px !important; align-items: center !important; }
        #st-lt-overlay .lt25-back-btn, #st-lt-overlay .lt25-quit-btn {
            height: 30px !important; width: fit-content !important; padding: 0 10px !important;
            border-radius: 8px !important; background: var(--lt-bg-sub) !important; color: var(--lt-text-main) !important;
            border: 1px solid var(--lt-border) !important; display: inline-flex !important; align-items: center !important; gap: 3px !important;
            font-size: 11px !important; font-weight: 600 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt25-quit-btn { margin-left: auto !important; color: var(--lt-text-sub) !important; }
        #st-lt-overlay .lt25-header-title { text-align: center !important; font-size: 14.5px !important; font-weight: 700 !important; color: var(--lt-text-main) !important; }

        #st-lt-overlay .lt25-scroll-body { flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important; overflow-x: hidden !important; padding: 14px 16px 18px 16px !important; display: flex !important; flex-direction: column !important; gap: 14px !important; }
        #st-lt-overlay .lt25-scroll-body.duo-mode { overflow: hidden !important; padding: 0 !important; gap: 0 !important; }

        #st-lt-overlay .lt25-search-bar { height: 38px !important; min-height: 38px !important; background: var(--lt-bg-sub) !important; border: 1px solid var(--lt-border) !important; border-radius: 10px !important; padding: 0 5px 0 12px !important; display: flex !important; align-items: center !important; gap: 8px !important; color: var(--lt-text-sub) !important; }
        #st-lt-overlay .lt25-search-bar input { flex: 1 !important; border: none !important; background: transparent !important; font-size: 12.5px !important; color: var(--lt-text-main) !important; outline: none !important; }
        #st-lt-overlay .lt25-search-go { height: 28px !important; padding: 0 11px !important; border-radius: 7px !important; background: var(--lt-bg-main) !important; border: 1px solid var(--lt-border) !important; color: var(--lt-text-main) !important; font-size: 11px !important; font-weight: 600 !important; display: inline-flex !important; align-items: center !important; cursor: pointer !important; }

        #st-lt-overlay .lt25-duo-hero { background: var(--lt-bg-sub) !important; border: 1px solid var(--lt-border) !important; border-radius: 16px !important; padding: 14px 16px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important; cursor: pointer !important; }
        #st-lt-overlay .lt25-h-scroll { display: flex !important; gap: 10px !important; overflow-x: auto !important; }
        #st-lt-overlay .lt25-pl-card { width: 112px !important; flex: 0 0 112px !important; cursor: pointer !important; display: flex !important; flex-direction: column !important; gap: 5px !important; }
        #st-lt-overlay .lt25-pl-cov { width: 112px !important; height: 112px !important; border-radius: 12px !important; object-fit: cover !important; border: 1px solid var(--lt-border) !important; display: block !important; }
        #st-lt-overlay .lt25-track-item { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important; padding: 8px 6px !important; border-bottom: 1px solid var(--lt-border) !important; cursor: pointer !important; }
        #st-lt-overlay .lt25-track-cov { width: 38px !important; height: 38px !important; min-width: 38px !important; min-height: 38px !important; border-radius: 8px !important; object-fit: cover !important; border: 1px solid var(--lt-border) !important; flex-shrink: 0 !important; display: block !important; }

        #st-lt-overlay .lt25-kakao-top { flex: 0 0 auto !important; padding: 10px 16px !important; background: var(--lt-bg-main) !important; border-bottom: 1px solid var(--lt-border) !important; display: flex !important; align-items: center !important; justify-content: space-between !important; }
        #st-lt-overlay .lt25-kakao-room { flex: 1 1 0% !important; min-height: 0 !important; background: var(--lt-bg-sub) !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; }
        #st-lt-overlay .lt25-chat-list { flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important; padding: 14px 16px !important; display: flex !important; flex-direction: column !important; gap: 12px !important; }
        #st-lt-overlay .lt25-msg-row { display: flex !important; align-items: flex-start !important; gap: 8px !important; }
        #st-lt-overlay .lt25-msg-row.me { flex-direction: row-reverse !important; }
        #st-lt-overlay .lt25-bubble { padding: 8px 12px !important; font-size: 12.5px !important; font-weight: 500 !important; word-break: break-word !important; border-radius: 4px 14px 14px 14px !important; background: var(--lt-bg-main) !important; color: var(--lt-text-main) !important; border: 1px solid var(--lt-border) !important; }
        #st-lt-overlay .lt25-msg-row.me .lt25-bubble { border-radius: 14px 4px 14px 14px !important; background: var(--lt-my-bub) !important; color: var(--lt-my-bub-txt) !important; border: 1px solid var(--lt-border) !important; }
        #st-lt-overlay .lt25-kakao-bottom { flex: 0 0 auto !important; background: var(--lt-bg-main) !important; border-top: 1px solid var(--lt-border) !important; padding: 8px 14px 10px 14px !important; display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-lt-overlay .lt25-x-hero { position: relative !important; width: 100% !important; height: 148px !important; min-height: 148px !important; flex-shrink: 0 !important; }
        #st-lt-overlay .lt25-x-banner { width: 100% !important; height: 106px !important; border-radius: 16px !important; object-fit: cover !important; background-color: var(--lt-bg-soft) !important; border: 1px solid var(--lt-border) !important; display: block !important; cursor: pointer !important; }
        #st-lt-overlay .lt25-x-ava-wrap { position: absolute !important; left: 16px !important; top: 68px !important; width: 76px !important; height: 76px !important; border-radius: 50% !important; background: var(--lt-bg-main) !important; padding: 3.5px !important; cursor: pointer !important; z-index: 6 !important; }
        #st-lt-overlay .lt25-x-actions { position: absolute !important; right: 4px !important; top: 114px !important; display: flex !important; align-items: center !important; gap: 6px !important; z-index: 6 !important; }

        #st-lt-overlay .lt25-ig-stories { display: flex !important; align-items: flex-start !important; gap: 14px !important; overflow-x: auto !important; padding: 6px 2px 4px 2px !important; }
        #st-lt-overlay .lt25-story-item { position: relative !important; display: flex !important; flex-direction: column !important; align-items: center !important; gap: 5px !important; width: 62px !important; flex: 0 0 62px !important; cursor: pointer !important; user-select: none !important; }
        #st-lt-overlay .lt25-story-ring { width: 58px !important; height: 58px !important; border-radius: 50% !important; padding: 2.5px !important; border: 1.5px solid var(--lt-border) !important; background: var(--lt-bg-main) !important; position: relative !important; display: flex !important; align-items: center !important; justify-content: center !important; }
        #st-lt-overlay .lt25-story-ring.online { border-color: #34C78A !important; }
        #st-lt-overlay .lt25-story-ring.special { border-color: var(--lt-accent-bg) !important; }
        #st-lt-overlay .lt25-star-badge { position: absolute !important; right: -1px !important; bottom: -1px !important; z-index: 11 !important; width: 17px !important; height: 17px !important; border-radius: 50% !important; background: var(--lt-accent-bg) !important; color: #FFFFFF !important; border: 1.5px solid #FFFFFF !important; font-size: 9px !important; display: flex !important; align-items: center !important; justify-content: center !important; }

        #st-lt-overlay .lt25-prof-tabs { display: grid !important; grid-template-columns: repeat(3, 1fr) !important; border-bottom: 1px solid var(--lt-border) !important; text-align: center !important; }
        #st-lt-overlay .lt25-ptab { padding: 8px 0 !important; font-size: 12px !important; font-weight: 600 !important; color: var(--lt-text-sub) !important; cursor: pointer !important; position: relative !important; }
        #st-lt-overlay .lt25-ptab.on { color: var(--lt-text-main) !important; font-weight: 800 !important; }
        #st-lt-overlay .lt25-ptab.on::after { content: "" !important; position: absolute !important; left: 22% !important; right: 22% !important; bottom: -1px !important; height: 2px !important; background: var(--lt-accent-bg) !important; }

        #st-lt-overlay .lt25-footer { flex: 0 0 auto !important; background: var(--lt-bg-main) !important; border-top: 1px solid var(--lt-border) !important; padding: 0 0 calc(4px + env(safe-area-inset-bottom, 4px)) 0 !important; display: flex !important; flex-direction: column !important; }
        #st-lt-overlay .lt25-sleek-bar { position: relative !important; height: 52px !important; padding: 0 16px !important; background: var(--lt-bg-main) !important; border-bottom: 1px solid var(--lt-border) !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important; }
        #st-lt-overlay .lt25-sb-left { display: flex !important; align-items: center !important; gap: 11px !important; min-width: 0 !important; flex: 1 !important; cursor: pointer !important; }
        #st-lt-overlay .lt25-sb-cov { width: 36px !important; height: 36px !important; min-width: 36px !important; min-height: 36px !important; border-radius: 8px !important; object-fit: cover !important; border: 1px solid var(--lt-border) !important; display: block !important; }
        #st-lt-overlay .lt25-sb-controls { display: flex !important; align-items: center !important; gap: 14px !important; flex-shrink: 0 !important; color: var(--lt-text-main) !important; }
        #st-lt-overlay .lt25-sb-ico { display: inline-flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important; color: var(--lt-text-main) !important; opacity: 0.85 !important; padding: 4px !important; }
        #st-lt-overlay .lt25-sb-ico.sub { color: var(--lt-text-sub) !important; }
        #st-lt-overlay .lt25-hairline-prog { position: absolute !important; left: 0 !important; right: 0 !important; bottom: -1px !important; -webkit-appearance: none !important; appearance: none !important; width: 100% !important; height: 2px !important; margin: 0 !important; background: transparent !important; outline: none !important; cursor: pointer !important; z-index: 5 !important; }
        #st-lt-overlay .lt25-hairline-prog::-webkit-slider-thumb { -webkit-appearance: none !important; width: 6px !important; height: 6px !important; border-radius: 50% !important; background: var(--lt-accent-bg) !important; cursor: pointer !important; }
        #st-lt-overlay .lt25-hairline-fill { position: absolute !important; left: 0 !important; bottom: -1px !important; height: 2px !important; background: var(--lt-accent-bg) !important; pointer-events: none !important; z-index: 4 !important; width: 0%; transition: width 0.2s linear !important; }

        #st-lt-overlay .lt25-tabbar { height: 46px !important; display: grid !important; grid-template-columns: repeat(4, 1fr) !important; padding-top: 2px !important; }
        #st-lt-overlay .lt25-tab-item { display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; gap: 2px !important; color: var(--lt-text-sub) !important; cursor: pointer !important; user-select: none !important; font-size: 10px !important; font-weight: 500 !important; position: relative !important; }
        #st-lt-overlay .lt25-tab-item.on { color: var(--lt-text-main) !important; font-weight: 700 !important; }
        #st-lt-overlay .lt25-tab-badge { position: absolute !important; top: 2px !important; right: 22% !important; min-width: 15px !important; height: 15px !important; padding: 0 4px !important; border-radius: 99px !important; background: var(--lt-accent-bg) !important; color: #FFFFFF !important; font-size: 9px !important; font-weight: 700 !important; display: flex !important; align-items: center !important; justify-content: center !important; }

        #st-lt-overlay .lt25-btn-slate { height: 34px !important; padding: 0 13px !important; border-radius: 8px !important; background: var(--lt-accent-bg) !important; color: var(--lt-accent-fg) !important; font-size: 11.5px !important; font-weight: 600 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important; cursor: pointer !important; border: none !important; white-space: nowrap !important; }
        #st-lt-overlay .lt25-btn-soft { height: 30px !important; padding: 0 11px !important; border-radius: 999px !important; background: var(--lt-bg-sub) !important; color: var(--lt-text-main) !important; border: 1px solid var(--lt-border) !important; font-size: 11px !important; font-weight: 600 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important; cursor: pointer !important; white-space: nowrap !important; }
    `;
    doc.head.appendChild(st);

    function applyThemeVariables(cfg) {
        const t = THEMES[cfg.themeKey] || THEMES.snow;
        if (!overlay) return;
        overlay.style.setProperty("--lt-bg-main", cfg.customBgColor || t.bgMain);
        overlay.style.setProperty("--lt-bg-sub", t.bgSub);
        overlay.style.setProperty("--lt-bg-soft", t.bgSoft);
        overlay.style.setProperty("--lt-border", t.border);
        overlay.style.setProperty("--lt-text-main", t.textMain);
        overlay.style.setProperty("--lt-text-sub", t.textSub);
        overlay.style.setProperty("--lt-accent-bg", cfg.customBubbleColor || t.accentBg);
        overlay.style.setProperty("--lt-accent-fg", t.accentFg);
        overlay.style.setProperty("--lt-my-bub", cfg.customBubbleColor || t.myBubble);
        overlay.style.setProperty("--lt-my-bub-txt", cfg.customBubbleColor ? "#FFFFFF" : t.myBubbleTxt);
    }

    let unreadChatCount = 0, toastTimer = null;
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
                const osc = ctx.createOscillator(), gain = ctx.createGain();
                osc.type = "sine"; osc.frequency.setValueAtTime(freq, now + idx * 0.095);
                gain.gain.setValueAtTime(0.07, now + idx * 0.095);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.095 + 0.22);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(now + idx * 0.095); osc.stop(now + idx * 0.095 + 0.24);
            });
        } catch (e) {}
    }

    function showSimpleNotice(textStr) {
        msgToast.innerHTML = `<div style="font-size:12px;font-weight:700;color:#38404A;width:100%;text-align:center;">${textStr.replace(/</g, "&lt;")}</div>`;
        msgToast.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => msgToast.classList.remove("show"), 2800);
    }

    function showIncomingMessageToast(senderName, senderAva, textContent, subtitle = "耳语消息 · 刚刚") {
        playNotificationChime();
        const isAppOpenOnDuo = overlay.classList.contains("open") && loadCfg().mainPage === "duo";
        if (!isAppOpenOnDuo) { unreadChatCount++; updateMiniIsland(); if (overlay.classList.contains("open")) renderApp(); }
        const safeAva = cleanImageUrl(senderAva, "friend");
        msgToast.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <img src="${safeAva}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:38px;height:38px;border-radius:50%;object-fit:cover;border:1px solid #E2E6EC;flex-shrink:0;background:#F6F7F9;" />
                <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:12px;font-weight:800;color:#38404A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${senderName.replace(/</g, "&lt;")}</span>
                        <span style="font-size:9.5px;font-weight:600;color:#8E97A4;">${subtitle}</span>
                    </div>
                    <div style="font-size:12px;font-weight:500;color:#5A6575;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${textContent.replace(/</g, "&lt;")}</div>
                </div>
            </div>
            <span style="font-size:10.5px;font-weight:700;background:#F6F7F9;border:1px solid #E8EBEF;color:#38404A;padding:5px 11px;border-radius:10px;flex-shrink:0;">回复</span>
        `;
        msgToast.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => msgToast.classList.remove("show"), 5000);
    }

    msgToast.onclick = () => {
        msgToast.classList.remove("show"); unreadChatCount = 0;
        const c = loadCfg(); c.mainPage = "duo"; c.duoSubTab = "chat"; c.hideMiniIsland = false;
        saveCfg(c); updateMiniIsland(); renderApp(); overlay.classList.add("open");
    };

    let searchResultsList = [], isSearchingNow = false, lastSearchKeyword = "";

    async function performMultiSourceSearch(rawKw) {
        const kw = String(rawKw || "").trim();
        if (!kw) return;
        lastSearchKeyword = kw; isSearchingNow = true; searchResultsList = []; renderApp();
        const results = [];
        for (const u of [`https://ncm.neno.top/cloudsearch?keywords=${encodeURIComponent(kw)}&limit=12`, `https://music-api.gdstudio.xyz/api.php?types=search&source=netease&name=${encodeURIComponent(kw)}&count=12&pages=1`]) {
            try {
                const res = await fetch(u), json = await res.json();
                const songs = json?.result?.songs || (Array.isArray(json) ? json : []);
                if (songs.length > 0) {
                    songs.forEach((s) => {
                        const artistStr = Array.isArray(s.ar) ? s.ar.map((a) => a.name).join("/") : (Array.isArray(s.artist) ? s.artist.join("/") : (s.artist || "歌手"));
                        results.push({ id: String(s.id), title: s.name || kw, artist: artistStr, cover: cleanImageUrl(s.al?.picUrl || s.pic, "cover"), url: "", vipUnlocked: false });
                    });
                    break;
                }
            } catch (e) {}
        }
        searchResultsList = results; isSearchingNow = false; renderApp();
    }

    const audio = doc.createElement("audio");
    audio.id = "st-lt-real-audio"; audio.preload = "auto"; audio.playsInline = true;
    audio.setAttribute("playsinline", "true"); audio.setAttribute("webkit-playsinline", "true");
    doc.body.appendChild(audio); win.__smtListenAudio = audio;

    const keepAliveWav = doc.createElement("audio");
    keepAliveWav.id = "st-lt-keepalive-wav";
    keepAliveWav.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
    keepAliveWav.loop = true; keepAliveWav.volume = 0.01; keepAliveWav.playsInline = true;
    keepAliveWav.setAttribute("playsinline", "true"); keepAliveWav.setAttribute("webkit-playsinline", "true");
    doc.body.appendChild(keepAliveWav); win.__smtKeepAliveWav = keepAliveWav;

    let isPlaying = false, userWantsPlay = false, audioContextUnlocked = false, isRemoteSyncing = false;
    let isAutoAdvancing = false, consecutiveFailCount = 0, statusSubText = "", playlistFilterKw = "", currentLyrics = [];
    let isBatchUnlocking = false, batchUnlockedCount = 0, batchTotalCount = 0;

    function keepAudioChannelAlive() {
        try {
            if (keepAliveWav.paused) keepAliveWav.play().catch(() => {});
            const AudioCtx = win.AudioContext || win.webkitAudioContext;
            if (AudioCtx) {
                if (!win.__smtKeepAliveCtx) win.__smtKeepAliveCtx = new AudioCtx();
                if (win.__smtKeepAliveCtx.state === "suspended") win.__smtKeepAliveCtx.resume();
            }
        } catch (e) {}
    }

    audio.addEventListener("pause", () => {
        if (userWantsPlay && !audio.ended && !isAutoAdvancing) {
            setTimeout(() => { if (userWantsPlay && audio.paused) { keepAudioChannelAlive(); audio.play().catch(() => {}); } }, 40);
        }
    });

    function autoUnlockFriendAudioOnGesture() {
        if (audioContextUnlocked) return;
        audioContextUnlocked = true; keepAudioChannelAlive(); audio.muted = false;
        if (userWantsPlay && audio.paused && audio.src) {
            audio.play().then(() => { isPlaying = true; statusSubText = ""; updateMiniIsland(); if (overlay.classList.contains("open")) renderApp(); }).catch(() => {});
        }
    }
    doc.addEventListener("touchstart", autoUnlockFriendAudioOnGesture, { passive: true });
    doc.addEventListener("click", autoUnlockFriendAudioOnGesture, { passive: true });

    audio.addEventListener("loadedmetadata", () => {
        const dur = audio.duration, song = getCurrentSong();
        if (song && Number.isFinite(dur) && dur > 0 && dur < 68 && !song.__fullTrackForced) {
            song.__fullTrackForced = true; song.vipUnlocked = false;
            statusSubText = "检测到试听片段，正秒切完整全曲…"; renderApp();
            unlockVipSongStream(song, !isRemoteSyncing, true);
        }
    });

    async function fastRaceResolveUrl(song, skipNeteaseDirect = false) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const cleanTitle = String(song.title || "").replace(/（.*?）|\(.*?\)/g, "").trim() || song.title;
        const firstArtist = String(song.artist || "").split(/[\/&,、]/)[0].trim();
        const kw = `${cleanTitle} ${firstArtist}`.trim(), cfg = loadCfg();
        const racers = [];

        ["kuwo", "migu"].forEach((platform) => {
            racers.push((async () => {
                const sRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=${platform}&name=${encodeURIComponent(kw)}&count=1&pages=1`);
                const sList = await sRes.json();
                if (!Array.isArray(sList) || !sList[0]?.id) throw new Error("no");
                const uRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=${platform}&id=${sList[0].id}&br=320`);
                const uJson = await uRes.json();
                if (uJson?.url && uJson.url.startsWith("http")) return uJson.url.replace(/^http:/, "https:");
                throw new Error("no");
            })());
        });

        if (sid && cfg.vipCookie) {
            const ck = cfg.vipCookie.includes("MUSIC_U=") ? cfg.vipCookie : `MUSIC_U=${cfg.vipCookie}`;
            racers.push((async () => {
                const r1 = await fetch(`https://ncm.neno.top/song/url/v1?id=${sid}&level=exhigh&cookie=${encodeURIComponent(ck)}`);
                const j1 = await r1.json();
                if (j1?.data?.[0]?.url && !j1?.data?.[0]?.freeTrialInfo) return j1.data[0].url.replace(/^http:/, "https:");
                throw new Error("no");
            })());
        }

        if (sid && !skipNeteaseDirect) {
            racers.push((async () => {
                const r5 = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${sid}&br=320`);
                const j5 = await r5.json();
                if (j5?.url && j5.url.startsWith("http")) return j5.url.replace(/^http:/, "https:");
                throw new Error("no");
            })());
            racers.push((async () => {
                const r6 = await fetch(`https://api.leafone.cn/api/netease?id=${sid}`);
                const j6 = await r6.json();
                const u6 = j6?.data?.url || j6?.url;
                if (u6 && u6.startsWith("http")) return u6.replace(/^http:/, "https:");
                throw new Error("no");
            })());
        }

        try {
            const winnerUrl = await Promise.any(racers);
            if (winnerUrl) { song.url = winnerUrl; song.vipUnlocked = true; return winnerUrl; }
        } catch (e) {}
        return "";
    }

    async function prefetchUpcomingTracks() {
        const list = getPlaylist(), cfg = loadCfg(), tasks = [];
        for (let offset = 1; offset <= 3; offset++) {
            const nextSong = list[(cfg.curIdx + offset) % list.length];
            if (nextSong && !nextSong.vipUnlocked) tasks.push(fastRaceResolveUrl(nextSong, false));
        }
        if (tasks.length) { await Promise.allSettled(tasks); savePlaylist(list); }
    }

    async function startBatchUnlockAllPlaylist() {
        if (isBatchUnlocking) { isBatchUnlocking = false; renderApp(); return; }
        const list = getPlaylist();
        isBatchUnlocking = true; batchTotalCount = list.length;
        batchUnlockedCount = list.filter((t) => t.vipUnlocked).length; renderApp();

        const pending = list.filter((item) => !item.vipUnlocked || !item.url || item.url.includes("music.163.com/song/media/outer/url"));
        for (let i = 0; i < pending.length; i += 5) {
            if (!isBatchUnlocking) break;
            await Promise.allSettled(pending.slice(i, i + 5).map((item) => fastRaceResolveUrl(item, false)));
            batchUnlockedCount = list.filter((t) => t.vipUnlocked).length;
            savePlaylist(list);
            const btnEl = doc.getElementById("lt25-batch-unlock-btn");
            if (btnEl) btnEl.innerHTML = `${ICO.bolt}<span>极速解锁中 (${batchUnlockedCount}/${batchTotalCount})</span>`;
        }
        savePlaylist(list); isBatchUnlocking = false; renderApp();
        showSimpleNotice(`✓ 已完成全曲批量解锁 (${batchUnlockedCount}首)`);
    }

    async function unlockVipSongStream(song, broadcastAfterUnlock = true, skipNeteaseDirect = false) {
        statusSubText = "⚡ 极速匹配完整全曲…"; renderApp();
        const fastUrl = await fastRaceResolveUrl(song, skipNeteaseDirect);
        if (fastUrl) {
            savePlaylist(getPlaylist());
            try {
                keepAudioChannelAlive(); audio.src = fastUrl; audio.play().catch(() => {});
                isPlaying = true; userWantsPlay = true; consecutiveFailCount = 0; statusSubText = "";
                overlay.classList.add("is-playing"); updateSystemMediaSession(); updateMiniIsland(); renderApp();
                if (broadcastAfterUnlock) broadcastState("CHANGE_SONG");
                prefetchUpcomingTracks(); return true;
            } catch (e) {}
        }
        statusSubText = "正为您跳至下一首…"; renderApp();
        consecutiveFailCount++;
        if (userWantsPlay && consecutiveFailCount < 6) setTimeout(() => stepNextSong(1, true), 600);
        return false;
    }

    function updateSystemMediaSession() {
        try {
            if (!("mediaSession" in navigator)) return;
            const song = getCurrentSong();
            navigator.mediaSession.metadata = new MediaMetadata({ title: song.title || "一起听歌", artist: song.artist || "Sumoul Music", album: `与 ${friendProfile.name} 共听中` });
            navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
            navigator.mediaSession.setActionHandler("play", () => playCurrentSong(true));
            navigator.mediaSession.setActionHandler("pause", () => togglePlay());
            navigator.mediaSession.setActionHandler("previoustrack", () => stepNextSong(-1, true));
            navigator.mediaSession.setActionHandler("nexttrack", () => stepNextSong(1, true));
        } catch (e) {}
    }

    function triggerAutoNextTrack() {
        if (isAutoAdvancing) return;
        isAutoAdvancing = true; setTimeout(() => { isAutoAdvancing = false; }, 1500);
        if (loadCfg().playMode === "loop") { audio.currentTime = 0; audio.play().catch(() => {}); broadcastState("SEEK"); }
        else stepNextSong(1, true);
    }

    doc.addEventListener("visibilitychange", () => {
        if (userWantsPlay) { keepAudioChannelAlive(); if (audio.paused) audio.play().catch(() => {}); }
        publishToRoom({ type: "HEARTBEAT", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online", totalListenSeconds: liveTotalSeconds });
    });

    function extractNeteaseId(rawInput) {
        const s = String(rawInput || "").trim();
        if (/^\d{5,15}$/.test(s)) return s;
        const m = s.match(/[?&]id=(\d{5,15})/) || s.match(/playlist\/(\d{5,15})/) || s.match(/user\/home\?id=(\d{5,15})/) || s.match(/(\d{6,15})/);
        return m ? m[1] : "";
    }

    async function syncNeteasePlaylistById(playlistId, listName = "推荐歌单") {
        statusSubText = `正在同步「${listName}」…`; renderApp();
        for (const apiUrl of [`https://api.injahow.cn/meting/?type=playlist&id=${playlistId}`, `https://api.i-meto.com/meting/api?server=netease&type=playlist&id=${playlistId}`, `https://ncm.neno.top/playlist/track/all?id=${playlistId}&limit=1000&offset=0`]) {
            try {
                const res = await fetch(apiUrl), data = await res.json();
                const rawList = Array.isArray(data) ? data : (data?.songs || data?.playlist?.tracks || []);
                if (rawList.length > 0) {
                    const tracks = rawList.map((item, idx) => {
                        const sid = (String(item.url || "").match(/id=(\d+)/)?.[1]) || String(item.id || `ne_${idx}`);
                        const art = item.artist || item.author || (Array.isArray(item.ar) ? item.ar.map((a) => a.name).join("/") : listName);
                        return { id: sid, title: item.name || item.title || "未知歌曲", artist: art, cover: cleanImageUrl(item.pic || item.cover || item.al?.picUrl, "cover"), url: "", vipUnlocked: false };
                    });
                    savePlaylist(tracks);
                    const cfg = loadCfg(); cfg.curIdx = 0; cfg.mainPage = "library"; saveCfg(cfg);
                    statusSubText = ""; pushChatBubble("sys", `已导入「${listName}」共 ${tracks.length} 首歌曲`);
                    playCurrentSong(true); return true;
                }
            } catch (e) {}
        }
        showSimpleNotice("⚠️ 歌单可能设为隐私或接口繁忙"); statusSubText = ""; renderApp(); return false;
    }

    async function loginNeteaseByUid(rawUid) {
        const uid = extractNeteaseId(rawUid);
        if (!uid) { showSimpleNotice("⚠️ 请输入正确的网易云 UID 或歌单链接"); return; }
        statusSubText = `正在同步账号 ${uid}…`; renderApp();
        for (const uApi of [`https://music.163.com/api/user/playlist/?offset=0&limit=25&uid=${uid}`, `https://ncm.neno.top/user/playlist?uid=${uid}`, `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://music.163.com/api/user/playlist/?offset=0&limit=25&uid=${uid}`)}`]) {
            try {
                const res = await fetch(uApi), json = await res.json();
                if (Array.isArray(json?.playlist) && json.playlist.length > 0) {
                    const creator = json.playlist[0].creator || {};
                    const userPlaylists = json.playlist.slice(0, 20).map((p) => ({ id: String(p.id), name: p.name, cover: cleanImageUrl(p.coverImgUrl, "cover"), count: p.trackCount }));
                    const cfg = loadCfg(); cfg.neteaseUid = uid;
                    cfg.neteaseUser = { nickname: creator.nickname || `云村用户_${uid.slice(-4)}`, avatarUrl: cleanImageUrl(creator.avatarUrl, "me") || getMyProfile().ava, playlists: userPlaylists };
                    saveCfg(cfg); publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
                    await syncNeteasePlaylistById(userPlaylists[0].id, userPlaylists[0].name); return;
                }
            } catch (e) {}
        }
        await syncNeteasePlaylistById(uid, "我的网易云歌单");
    }

    async function fetchLyricsForSong(song) {
        currentLyrics = [{ time: 0, text: `${song.title} · ${song.artist}` }];
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        if (!sid) return;
        for (const u of [`https://api.injahow.cn/meting/?type=lrc&id=${sid}`, `https://ncm.neno.top/lyric?id=${sid}`]) {
            try {
                const res = await fetch(u), txt = await res.text();
                const lrcRaw = txt.startsWith("{") ? (JSON.parse(txt)?.lrc?.lyric || "") : txt;
                const parsed = [];
                lrcRaw.split("\n").forEach((line) => {
                    const m = line.match(/\[(\d{2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/);
                    if (m && m[4].trim()) parsed.push({ time: Number(m[1]) * 60 + Number(m[2]) + Number(m[3] || 0) / 1000, text: m[4].trim() });
                });
                if (parsed.length > 2) { currentLyrics = parsed; return; }
            } catch (e) {}
        }
        currentLyrics.push({ time: 2, text: "轻触任意歌词可发送给好友" });
    }

    audio.addEventListener("playing", () => {
        isPlaying = true; userWantsPlay = true; consecutiveFailCount = 0;
        keepAudioChannelAlive(); overlay.classList.add("is-playing");
        updateSystemMediaSession(); updateMiniIsland(); renderApp();
    });
    audio.addEventListener("error", () => {
        const song = getCurrentSong();
        if (song && !song.__vipUnlocking) {
            song.__vipUnlocking = true;
            unlockVipSongStream(song, !isRemoteSyncing, true).finally(() => { song.__vipUnlocking = false; });
        }
    });

    let liveTotalSeconds = Number(loadCfg().totalListenSeconds) || 1860;
    let lastTickTimestamp = Date.now(), friendLastSeenTs = 0, friendPresence = "offline";

    function getFriendPresenceInfo() {
        if (roomState === "idle") return { dotClass: "", label: "⚪ 已退出房间", short: "单人" };
        if (friendPresence === "online") return { dotClass: "online", label: "🟢 在线共听中", short: "在线" };
        if (friendPresence === "away") return { dotClass: "away", label: "🌙 后台听歌中", short: "后台" };
        return { dotClass: "", label: "⚪ 对方未在线", short: "离线" };
    }

    function refreshFriendPresenceUI() {
        const pInfo = getFriendPresenceInfo();
        doc.querySelectorAll(".lt25-presence-dot").forEach((el) => { el.className = `lt25-presence-dot ${pInfo.dotClass}`; });
        doc.querySelectorAll(".lt25-presence-txt").forEach((el) => { el.textContent = pInfo.label; });
        updateMiniIsland();
    }

    win.__smtDurationTimer = setInterval(() => {
        const now = Date.now(), deltaSec = Math.max(1, Math.round((now - lastTickTimestamp) / 1000));
        lastTickTimestamp = now;
        if (userWantsPlay && audio.paused && !audio.ended && audio.src) { keepAudioChannelAlive(); audio.play().catch(() => {}); }
        if (friendPresence !== "offline" && friendLastSeenTs > 0 && (now - friendLastSeenTs > 10500)) {
            friendPresence = "offline"; friendProfile.online = false; refreshFriendPresenceUI();
        }
        liveTotalSeconds += deltaSec;
        const c = loadCfg(); c.totalListenSeconds = liveTotalSeconds; saveCfg(c);
        const formattedStr = formatListenDurationCN(liveTotalSeconds);
        doc.querySelectorAll(".lt25-live-dur").forEach((el) => { el.textContent = formattedStr; });
        const miniSub = doc.getElementById("lt25-mini-sub");
        if (miniSub) miniSub.textContent = `${getFriendPresenceInfo().short} · ${formattedStr}`;
        if (userWantsPlay && audio.duration > 5 && (audio.ended || audio.currentTime >= audio.duration - 0.5)) triggerAutoNextTrack();
    }, 1000);

    let mqttClient = null, currentTopic = "", roomState = "idle";
    let roomBannerMsg = "已开启自动重连 · 刷新网页不会断开连接";
    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriendProfile || { name: "未连线好友", ava: FALLBACK_AVA_FRIEND, online: false };
    friendProfile.ava = cleanImageUrl(friendProfile.ava, "friend");
    friendProfile.online = false;
    let chatHistory = loadChatHistory();

    function exitListenRoom(alsoHideIsland = false) {
        try { publishToRoom({ type: "LEAVE_ROOM" }); } catch (e) {}
        if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
        if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
        currentTopic = ""; roomState = "idle"; friendPresence = "offline"; friendLastSeenTs = 0;
        friendProfile = { name: "未连线好友", ava: FALLBACK_AVA_FRIEND, online: false };
        roomBannerMsg = "✓ 已退出联机房间（当前为单人模式，点下方可重新进入）";
        const c = loadCfg(); c.autoReconnect = false; c.savedFriendProfile = null;
        if (alsoHideIsland) {
            userWantsPlay = false; isPlaying = false;
            try { audio.pause(); keepAliveWav.pause(); } catch (e) {}
            c.hideMiniIsland = true; saveCfg(c);
            overlay.classList.remove("open"); updateMiniIsland();
            showSimpleNotice("✓ 已退出房间并关闭左上角悬浮球"); return;
        }
        saveCfg(c); pushChatBubble("sys", "你已退出联机房间，当前为单人听歌模式");
        updateMiniIsland(); renderApp(); showSimpleNotice("✓ 已成功断开并退出联机房间");
    }

    function pushChatBubble(role, text, senderName = "", senderAva = "") {
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        chatHistory.push({ role, text, name: senderName, ava: senderAva, time: nowStr });
        if (chatHistory.length > 60) chatHistory.shift();
        saveChatHistory(chatHistory);
        const box = doc.getElementById("lt25-chat-list");
        if (box) { box.innerHTML = buildChatBubblesHtml(); box.scrollTop = box.scrollHeight; }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile(false);
        return chatHistory.map((m) => {
            if (m.role === "sys") return `<div style="align-self:center;background:var(--lt-bg-soft);color:var(--lt-text-sub);font-size:10px;font-weight:600;padding:3px 11px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : cleanImageUrl(friendProfile.ava || m.ava, "friend");
            const dispName = isMe ? me.name : (friendProfile.name || m.name);
            return `
                <div class="lt25-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<img class="lt25-ava-img lt25-friend-ava-sync" src="${avaUrl}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;border:1px solid var(--lt-border)!important;" />` : ""}
                    <div style="display:flex;flex-direction:column;max-width:76%;align-items:${isMe ? "flex-end" : "flex-start"};">
                        ${!isMe ? `<span class="lt25-friend-name-sync" style="font-size:10px;font-weight:600;color:var(--lt-text-sub);margin:0 2px 3px 2px;">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div style="display:flex;align-items:flex-end;gap:5px;flex-direction:${isMe ? "row-reverse" : "row"};">
                            <div class="lt25-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${m.time ? `<span style="font-size:9px;font-weight:500;color:var(--lt-text-sub);font-variant-numeric:tabular-nums;margin-bottom:1px;">${m.time}</span>` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function publishToRoom(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }
    win.addEventListener("beforeunload", () => publishToRoom({ type: "LEAVE_ROOM" }));

    function broadcastState(type = "SYNC_STATE") {
        if (isRemoteSyncing) return;
        const song = getCurrentSong();
        if (song.url && song.url.startsWith("blob:")) return;
        publishToRoom({
            type, profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online",
            song: { ...song, url: audio.src || song.url, vipUnlocked: Boolean(song.vipUnlocked) },
            isPlaying, currentTime: audio.currentTime || 0, totalListenSeconds: liveTotalSeconds
        });
    }

    function handleIncomingRoomMessage(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;
        if (data.type === "LEAVE_ROOM") {
            friendPresence = "offline"; friendProfile.online = false; friendLastSeenTs = 0;
            roomBannerMsg = `好友「${friendProfile.name}」已退出房间`;
            refreshFriendPresenceUI(); if (overlay.classList.contains("open")) renderApp();
            return;
        }

        friendLastSeenTs = Date.now();
        const prevPresence = friendPresence;
        friendPresence = data.visibility === "away" ? "away" : "online";

        if (data.profile) {
            const wasOffline = !friendProfile.online || roomState !== "connected" || prevPresence === "offline";
            const newName = data.profile.name || friendProfile.name || "好友";
            let finalAva = friendProfile.ava || FALLBACK_AVA_FRIEND;
            if (data.profile.ava && typeof data.profile.ava === "string" && data.profile.ava.length > 40 && data.profile.ava !== FALLBACK_AVA_ME) {
                finalAva = cleanImageUrl(data.profile.ava, "friend");
            }
            const profileChanged = (newName !== friendProfile.name) || (finalAva !== friendProfile.ava);

            friendProfile = { name: newName, ava: finalAva, online: true };
            roomState = "connected";
            const c = loadCfg(); c.savedFriendProfile = friendProfile; saveCfg(c);
            upsertFriendToHistory(friendProfile, c.roomCode);

            if (wasOffline || profileChanged || prevPresence !== friendPresence || data.type === "HELLO") {
                roomBannerMsg = `已与好友「${friendProfile.name}」在房间【${c.roomCode}】实时连线`;
                doc.querySelectorAll(".lt25-friend-ava-sync").forEach((imgEl) => {
                    if (imgEl.src !== friendProfile.ava) imgEl.src = friendProfile.ava;
                    imgEl.style.opacity = "1";
                });
                doc.querySelectorAll(".lt25-friend-name-sync").forEach((txtEl) => { txtEl.textContent = friendProfile.name; });
                refreshFriendPresenceUI();
                if (wasOffline && overlay.classList.contains("open") && loadCfg().mainPage === "profile") renderApp();
            }
        }

        if (Number.isFinite(data.totalListenSeconds) && data.totalListenSeconds > liveTotalSeconds) {
            liveTotalSeconds = data.totalListenSeconds;
            const c = loadCfg(); c.totalListenSeconds = liveTotalSeconds; saveCfg(c);
        }

        if (data.type === "JOIN_PING") {
            publishToRoom({
                type: "WELCOME_ACK", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online",
                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url, vipUnlocked: Boolean(getCurrentSong().vipUnlocked) },
                isPlaying, currentTime: audio.currentTime || 0, totalListenSeconds: liveTotalSeconds
            });
        } else if (data.type === "INVITE_CALL") {
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, `正在房间【${loadCfg().roomCode}】呼叫你一起听《${data.songTitle || "音乐"}》！`, "共听邀请 · 刚刚");
            pushChatBubble("sys", `🔔 「${friendProfile.name}」向你发起了共听邀请`);
        } else if (data.type === "WELCOME_ACK" || data.type === "SYNC_STATE" || data.type === "CHANGE_SONG") {
            if (!data.song) return;
            if (data.type === "WELCOME_ACK" && isPlaying) return;

            isRemoteSyncing = true;
            data.song.cover = cleanImageUrl(data.song.cover, "cover");
            const list = getPlaylist(), cfg = loadCfg();
            let idx = list.findIndex((s) => s.id === data.song.id || s.title === data.song.title);
            if (idx === -1) { list.unshift(data.song); savePlaylist(list); idx = 0; }
            else { list[idx] = { ...list[idx], ...data.song }; }
            cfg.curIdx = idx; saveCfg(cfg);

            const targetSong = list[idx];
            if (data.song.url && audio.src !== data.song.url) { audio.src = data.song.url; fetchLyricsForSong(targetSong); }
            if (Number.isFinite(data.currentTime) && Math.abs((audio.currentTime || 0) - data.currentTime) > 2.2) {
                try { audio.currentTime = data.currentTime; } catch (e) {}
            }
            if (data.isPlaying) {
                userWantsPlay = true; keepAudioChannelAlive();
                audio.play().then(() => {
                    isPlaying = true; targetSong.vipUnlocked = true; statusSubText = "";
                    updateSystemMediaSession(); updateMiniIsland(); renderApp();
                }).catch(() => {
                    if (!targetSong.__vipUnlocking) {
                        targetSong.__vipUnlocking = true;
                        unlockVipSongStream(targetSong, false, true).finally(() => { targetSong.__vipUnlocking = false; });
                    }
                });
            } else if (data.type !== "WELCOME_ACK") {
                userWantsPlay = false; audio.pause(); isPlaying = false;
                updateSystemMediaSession(); updateMiniIsland(); renderApp();
            }
            if (data.type === "CHANGE_SONG") {
                pushChatBubble("sys", `${friendProfile.name} 切到了《${data.song.title}》`);
                showIncomingMessageToast(friendProfile.name, friendProfile.ava, `切到了歌曲《${data.song.title}》`, "同步切歌 · 刚刚");
            }
            setTimeout(() => { isRemoteSyncing = false; }, 350);
        } else if (data.type === "SEEK") {
            isRemoteSyncing = true;
            if (Number.isFinite(data.currentTime)) { try { audio.currentTime = data.currentTime; } catch (e) {} }
            setTimeout(() => { isRemoteSyncing = false; }, 200);
        } else if (data.type === "CHAT") {
            const msgText = data.text || "";
            pushChatBubble("friend", msgText, friendProfile.name, friendProfile.ava);
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, msgText, "耳语消息 · 刚刚");
        } else if (data.type === "NUDGE") {
            const appEl = overlay.querySelector(".lt25-app");
            if (appEl) { appEl.classList.remove("nudge-anim"); void appEl.offsetWidth; appEl.classList.add("nudge-anim"); }
            pushChatBubble("sys", `「${friendProfile.name}」隔空拍了拍你的右耳塞`);
            showIncomingMessageToast(friendProfile.name, friendProfile.ava, "👋 隔空拍了拍你的右耳塞！", "互动提醒 · 刚刚");
        }
    }

    async function enterCloudRoom(rawCode, silent = false, sendInviteCall = false) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) return;
        await autoExtractTavernUserAvatar();
        if (!silent) { keepAudioChannelAlive(); audio.muted = false; audio.play().then(() => { if (!isPlaying) audio.pause(); }).catch(() => {}); }

        const c = loadCfg(); c.roomCode = clean; c.autoReconnect = true; saveCfg(c);
        roomState = "connecting"; roomBannerMsg = `正在连接房间【${clean}】…`;
        if (!silent) { renderApp(); showSimpleNotice(`正在进入房间【${clean}】…`); }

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
                    clean: true, connectTimeout: 6000, reconnectPeriod: 2500
                });
                win.__smtMqttClient = mqttClient;

                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) {
                            if (roomState !== "connected") {
                                roomState = friendProfile.online ? "connected" : "waiting";
                                roomBannerMsg = `房间【${clean}】已在线守候 · 刷新不断联`;
                            }
                            updateMiniIsland(); if (overlay.classList.contains("open")) renderApp();
                            publishToRoom({
                                type: "JOIN_PING", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online",
                                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url, vipUnlocked: Boolean(getCurrentSong().vipUnlocked) },
                                isPlaying, currentTime: audio.currentTime || 0, totalListenSeconds: liveTotalSeconds
                            });
                            if (sendInviteCall) publishToRoom({ type: "INVITE_CALL", profile: getMyProfile(true), songTitle: getCurrentSong().title });
                        }
                    });
                });
                mqttClient.on("message", (topic, buf) => {
                    if (topic === currentTopic) { try { handleIncomingRoomMessage(JSON.parse(buf.toString())); } catch (e) {} }
                });
                mqttClient.on("error", () => {
                    bIdx++; if (bIdx < brokers.length) { try { mqttClient.end(true); } catch (e) {} connectBroker(); }
                });
            }
            connectBroker();

            win.__smtHeartbeatTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) {
                    publishToRoom({ type: "HEARTBEAT", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online", totalListenSeconds: liveTotalSeconds });
                }
            }, 3200);
        } catch (e) {}
    }

    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
    miniIsland.style.left = `${Math.max(6, Math.min(win.innerWidth - 150, Number(initCfg.islandLeft) || 14))}px`;
    miniIsland.style.top = `${Math.max(6, Math.min(win.innerHeight - 50, Number(initCfg.islandTop) || 76))}px`;
    doc.body.appendChild(miniIsland);

    const overlay = doc.createElement("div");
    overlay.id = "st-lt-overlay";
    doc.body.appendChild(overlay);
    applyThemeVariables(initCfg);

    function getCurrentSong() {
        const list = getPlaylist(), cfg = loadCfg();
        const s = list[cfg.curIdx % list.length] || list[0];
        if (s) s.cover = cleanImageUrl(s.cover, "cover");
        return s;
    }

    function updateMiniIsland() {
        const cfg = loadCfg();
        miniIsland.classList.toggle("hidden-island", Boolean(cfg.hideMiniIsland));
        const song = getCurrentSong(), pInfo = getFriendPresenceInfo();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <img class="lt25-mini-cov" src="${song.cover}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
            <div style="display:flex;flex-direction:column;max-width:132px;pointer-events:none;">
                <div style="display:flex;align-items:center;gap:4px;">
                    <span class="lt25-presence-dot ${pInfo.dotClass}" style="width:6px!important;height:6px!important;"></span>
                    <span style="font-size:11px;font-weight:700;color:#38404A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</span>
                </div>
                <span id="lt25-mini-sub" style="font-size:9px;color:#8E97A4;font-weight:600;font-variant-numeric:tabular-nums;">${pInfo.short} · ${formatListenDurationCN(liveTotalSeconds)}</span>
            </div>
            ${unreadChatCount > 0 ? `<span class="lt25-unread-dot">${unreadChatCount}</span>` : ""}
        `;
    }

    async function playCurrentSong(sync = true) {
        const song = getCurrentSong();
        keepAudioChannelAlive(); audio.muted = false; userWantsPlay = true; fetchLyricsForSong(song);
        if (!song.vipUnlocked || !song.url || song.url.includes("music.163.com/song/media/outer/url") || song.url.includes("itunes.apple.com")) {
            song.__vipUnlocking = true; await unlockVipSongStream(song, sync, false); song.__vipUnlocking = false; return;
        }
        if (audio.src !== song.url) { audio.src = song.url; audio.load(); }
        audio.play().then(() => {
            isPlaying = true; consecutiveFailCount = 0; statusSubText = "";
            updateSystemMediaSession(); updateMiniIsland(); renderApp();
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
        const list = getPlaylist(), c = loadCfg();
        if (c.playMode === "random" && list.length > 1) {
            let nextIdx = Math.floor(Math.random() * list.length);
            if (nextIdx === c.curIdx) nextIdx = (nextIdx + 1) % list.length;
            c.curIdx = nextIdx;
        } else c.curIdx = (c.curIdx + dir + list.length) % list.length;
        c.songsHeardCount = (c.songsHeardCount || 26) + 1;
        saveCfg(c); playCurrentSong(sync);
    }

    function cyclePlayMode() {
        const modes = ["order", "random", "loop"], c = loadCfg();
        c.playMode = modes[(modes.indexOf(c.playMode) + 1) % modes.length];
        saveCfg(c); renderApp();
    }

    function togglePlay() {
        if (isPlaying && !audio.paused) {
            userWantsPlay = false; audio.pause(); try { keepAliveWav.pause(); } catch (e) {}
            isPlaying = false; overlay.classList.remove("is-playing");
            updateSystemMediaSession(); updateMiniIsland(); renderApp(); broadcastState("SYNC_STATE");
        } else playCurrentSong(true);
    }

    function renderApp() {
        const cfg = loadCfg();
        applyThemeVariables(cfg);
        if (cfg.mainPage === "duo") { unreadChatCount = 0; updateMiniIsland(); }

        const list = getPlaylist(), me = getMyProfile(false), song = getCurrentSong();
        const isSongUnlocked = Boolean(song.vipUnlocked), pInfo = getFriendPresenceInfo();
        overlay.classList.toggle("is-playing", isPlaying);

        const modeInfoMap = {
            order: { full: "列表轮播", ico: ICO.modeOrder },
            random: { full: "随机播放", ico: ICO.modeRandom },
            loop: { full: "单曲循环", ico: ICO.modeLoop }
        };
        const curModeObj = modeInfoMap[cfg.playMode] || modeInfoMap.order;
        let pageContentHtml = "";

        if (cfg.mainPage === "home") {
            let searchResultSectionHtml = "";
            if (isSearchingNow) {
                searchResultSectionHtml = `<div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:14px;text-align:center;font-size:12px;color:var(--lt-text-sub);">正在搜索「${lastSearchKeyword.replace(/</g, "&lt;")}」的完整音源…</div>`;
            } else if (searchResultsList.length > 0) {
                const sRows = searchResultsList.map((item, idx) => `
                    <div class="lt25-track-item" data-searchidx="${idx}" style="background:var(--lt-bg-main)!important;padding:7px 10px!important;border:1px solid var(--lt-border)!important;border-radius:10px!important;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                            <img class="lt25-track-cov" src="${cleanImageUrl(item.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" style="width:36px!important;height:36px!important;" />
                            <div style="min-width:0;flex:1;">
                                <div style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:var(--lt-text-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:10.5px;font-weight:600;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);padding:3px 9px;border-radius:6px;flex-shrink:0;">点播</span>
                    </div>
                `).join("");
                searchResultSectionHtml = `
                    <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                            <span style="font-size:12px;font-weight:700;color:var(--lt-text-main);">「${lastSearchKeyword.replace(/</g, "&lt;")}」搜索结果 (${searchResultsList.length})</span>
                            <span id="lt25-close-search" style="font-size:11px;color:var(--lt-text-sub);cursor:pointer;display:inline-flex;align-items:center;gap:3px;">关闭 ${ICO.close}</span>
                        </div>
                        <div style="max-height:210px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">${sRows}</div>
                    </div>
                `;
            }

            const curatedHtml = CURATED_CARDS.map((c) => `
                <div class="lt25-pl-card" data-curid="${c.id}" data-curnm="${c.title}">
                    <img class="lt25-pl-cov" src="${c.cover}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                    <div style="font-size:12px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.title}</div>
                    <div style="font-size:10px;color:var(--lt-text-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.sub}</div>
                </div>
            `).join("");

            const dailyPicks = list.slice(0, 8).map((item, idx) => {
                const on = idx === (cfg.curIdx % list.length);
                return `
                    <div class="lt25-track-item" data-sidx="${idx}" style="background:${on ? "var(--lt-bg-sub)" : "transparent"};border-radius:${on ? "10px" : "0"};">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:11.5px;font-weight:700;color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};width:18px;flex-shrink:0;font-variant-numeric:tabular-nums;">${String(idx + 1).padStart(2, "0")}</span>
                            <img class="lt25-track-cov" src="${cleanImageUrl(item.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:13px;font-weight:${on ? "700" : "500"};color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</span>
                                    ${item.vipUnlocked ? `<span style="font-size:8.5px;font-weight:600;background:var(--lt-bg-soft);color:var(--lt-text-sub);padding:1px 5px;border-radius:4px;flex-shrink:0;">全曲</span>` : ""}
                                </div>
                                <div style="font-size:10.5px;color:var(--lt-text-sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div class="lt25-search-bar">
                    ${ICO.search}
                    <input type="text" id="lt25-home-search" value="${lastSearchKeyword.replace(/"/g, "&quot;")}" placeholder="输入歌名或歌手，搜索全网完整版…" />
                    <span class="lt25-search-go" id="lt25-home-search-btn">搜索</span>
                </div>
                ${searchResultSectionHtml}
                <div class="lt25-duo-hero" id="lt25-go-duo">
                    <div style="min-width:0;flex:1;">
                        <div style="display:inline-flex;align-items:center;gap:6px;background:var(--lt-bg-main);border:1px solid var(--lt-border);padding:2.5px 9px;border-radius:99px;">
                            <span class="lt25-presence-dot ${pInfo.dotClass}"></span>
                            <span class="lt25-presence-txt" style="font-size:10px;font-weight:600;color:var(--lt-text-main);">${pInfo.label}</span>
                        </div>
                        <div style="font-size:15.5px;font-weight:700;color:var(--lt-text-main);margin-top:7px;font-variant-numeric:tabular-nums;">已共听 <span class="lt25-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span></div>
                        <div style="font-size:11px;color:var(--lt-text-sub);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${me.name.replace(/</g, "&lt;")} & <span class="lt25-friend-name-sync">${friendProfile.name.replace(/</g, "&lt;")}</span> · 进入双人耳语聊天室 ›</div>
                    </div>
                    <div style="display:flex;align-items:center;flex-shrink:0;">
                        <img class="lt25-ava-img" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'me')" style="width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;border:1.5px solid var(--lt-bg-main)!important;" />
                        <img class="lt25-ava-img lt25-friend-ava-sync" src="${friendProfile.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;border:1.5px solid var(--lt-bg-main)!important;margin-left:-10px!important;opacity:${friendProfile.online ? "1" : "0.5"}!important;" />
                    </div>
                </div>
                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <span style="font-size:14px;font-weight:700;color:var(--lt-text-main);">官方推荐歌单</span>
                        <span style="font-size:10.5px;color:var(--lt-text-sub);">轻触即刻导入</span>
                    </div>
                    <div class="lt25-h-scroll">${curatedHtml}</div>
                </div>
                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                        <span style="font-size:14px;font-weight:700;color:var(--lt-text-main);">为你推荐单曲</span>
                        <span id="lt25-go-lib" style="font-size:11px;font-weight:600;color:var(--lt-text-sub);cursor:pointer;">全部 ${list.length} 首 ›</span>
                    </div>
                    <div>${dailyPicks}</div>
                </div>
            `;
        } else if (cfg.mainPage === "duo") {
            let lyricOverlayHtml = "";
            if (cfg.duoSubTab === "lyric") {
                if (!currentLyrics.length) fetchLyricsForSong(song);
                const curSec = audio.currentTime || 0;
                let activeIdx = 0;
                for (let i = 0; i < currentLyrics.length; i++) { if (curSec >= currentLyrics[i].time) activeIdx = i; }
                const lrcRows = currentLyrics.map((l, idx) => `<div data-lytxt="${l.text.replace(/"/g, "&quot;")}" style="padding:4px 0;font-size:${idx === activeIdx ? "13px" : "11.5px"};font-weight:${idx === activeIdx ? "700" : "400"};color:${idx === activeIdx ? "var(--lt-text-main)" : "var(--lt-text-sub)"};cursor:pointer;">${l.text.replace(/</g, "&lt;")}</div>`).join("");
                lyricOverlayHtml = `<div id="lt25-toggle-lyric" style="flex:0 0 auto;height:80px;overflow-y:auto;text-align:center;cursor:pointer;background:var(--lt-bg-main);border-bottom:1px solid var(--lt-border);padding:8px 14px;">${lrcRows}</div>`;
            }

            pageContentHtml = `
                <div class="lt25-kakao-top">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        <div style="display:flex;align-items:center;flex-shrink:0;">
                            <label title="点击更换我的超清头像" style="cursor:pointer;">
                                <img class="lt25-ava-img" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'me')" style="width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;border:1px solid var(--lt-border)!important;" />
                                <input type="file" id="lt25-duo-ava-inp" accept="image/*" style="display:none;" />
                            </label>
                            <img class="lt25-ava-img lt25-friend-ava-sync" id="lt25-act-nudge" src="${friendProfile.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" title="点击拍一拍好友" style="width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;border:1px solid var(--lt-bg-main)!important;margin-left:-8px!important;cursor:pointer!important;opacity:${friendProfile.online ? "1" : "0.5"}!important;" />
                        </div>
                        <div style="min-width:0;">
                            <div style="display:flex;align-items:center;gap:5px;">
                                <span class="lt25-friend-name-sync" style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")}</span>
                                <span class="lt25-presence-dot ${pInfo.dotClass}"></span>
                                <span class="lt25-presence-txt" style="font-size:10px;font-weight:500;color:var(--lt-text-sub);">${pInfo.label}</span>
                            </div>
                            <div style="font-size:10px;color:var(--lt-text-sub);font-variant-numeric:tabular-nums;">共听 <span class="lt25-live-dur">${formatListenDurationCN(liveTotalSeconds)}</span></div>
                        </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                        <span id="lt25-btn-nudge2" style="font-size:10.5px;font-weight:600;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);padding:4px 9px;border-radius:7px;cursor:pointer;">拍一拍</span>
                        <span id="lt25-toggle-lyric" style="font-size:10.5px;font-weight:600;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);padding:4px 9px;border-radius:7px;cursor:pointer;">${cfg.duoSubTab === "lyric" ? "收起" : "歌词"}</span>
                        ${roomState !== "idle" ? `<span id="lt25-duo-leave-btn" style="font-size:10.5px;font-weight:600;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-sub);padding:4px 8px;border-radius:7px;cursor:pointer;">退房</span>` : ""}
                    </div>
                </div>
                ${lyricOverlayHtml}
                <div class="lt25-kakao-room">
                    <div class="lt25-chat-list" id="lt25-chat-list">${buildChatBubblesHtml()}</div>
                    <div class="lt25-kakao-bottom">
                        <div style="display:flex;gap:6px;overflow-x:auto;">
                            <span data-qmsg="这首歌前奏太好听了" style="padding:3.5px 9px;border-radius:6px;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);font-size:10.5px;white-space:nowrap;cursor:pointer;">这首前奏好听</span>
                            <span data-qmsg="把耳机戴稳，不许摘" style="padding:3.5px 9px;border-radius:6px;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);font-size:10.5px;white-space:nowrap;cursor:pointer;">把耳机戴稳</span>
                            <span data-qmsg="下一首换你点歌" style="padding:3.5px 9px;border-radius:6px;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);font-size:10.5px;white-space:nowrap;cursor:pointer;">下一首你点</span>
                            <span data-qmsg="在干嘛呢，专心听歌" style="padding:3.5px 9px;border-radius:6px;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-main);font-size:10.5px;white-space:nowrap;cursor:pointer;">专心听歌</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:99px;padding:3.5px 4.5px 3.5px 13px;">
                            <input type="text" id="lt25-chat-inp" placeholder="发送消息给 ${friendProfile.name.replace(/"/g, "&quot;")}…" style="flex:1;border:none;background:transparent;font-size:12.5px;color:var(--lt-text-main);outline:none;" />
                            <div id="lt25-chat-send" style="width:28px;height:28px;border-radius:50%;background:var(--lt-accent-bg);color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                        </div>
                    </div>
                </div>
            `;
        } else if (cfg.mainPage === "library") {
            const kw = playlistFilterKw.trim().toLowerCase(), filtered = [];
            let unlockedTotal = 0;
            list.forEach((item, realIdx) => {
                if (item.vipUnlocked) unlockedTotal++;
                if (!kw || item.title.toLowerCase().includes(kw) || item.artist.toLowerCase().includes(kw)) filtered.push({ item, realIdx });
            });
            const rowsHtml = filtered.slice(0, 300).map(({ item, realIdx }) => {
                const on = realIdx === (cfg.curIdx % list.length);
                return `
                    <div class="lt25-track-item" data-sidx="${realIdx}" style="background:${on ? "var(--lt-bg-sub)" : "transparent"};border-radius:${on ? "8px" : "0"};">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                            <span style="font-size:11.5px;font-weight:700;color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};width:24px;flex-shrink:0;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <img class="lt25-track-cov" src="${cleanImageUrl(item.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:12.5px;font-weight:${on ? "700" : "500"};color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</span>
                                    ${item.vipUnlocked ? `<span style="font-size:8.5px;font-weight:600;background:var(--lt-bg-soft);color:var(--lt-text-sub);padding:1px 5px;border-radius:4px;flex-shrink:0;">全曲</span>` : ""}
                                </div>
                                <div style="font-size:10.5px;color:var(--lt-text-sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="color:${on ? "var(--lt-text-main)" : "var(--lt-text-sub)"};flex-shrink:0;">${ICO.play}</div>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
                    <div>
                        <div style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);">共 ${list.length} 首 (已解锁 ${unlockedTotal} 首全曲)</div>
                        <div style="font-size:10px;color:var(--lt-text-sub);margin-top:2px;">5线程并发引擎 · 点右侧秒级批量解锁全歌单</div>
                    </div>
                    <button type="button" class="lt25-btn-slate" id="lt25-batch-unlock-btn" style="height:30px!important;font-size:11px!important;">
                        ${ICO.bolt}<span>${isBatchUnlocking ? `极速解锁中(${batchUnlockedCount}/${batchTotalCount})` : "一键全量解锁"}</span>
                    </button>
                </div>
                <div class="lt25-search-bar">
                    ${ICO.search}
                    <input type="text" id="lt25-lib-filter" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在当前 ${list.length} 首歌曲中筛选，或点右侧搜全网…" />
                    <span class="lt25-search-go" id="lt25-lib-global-search">搜全网</span>
                </div>
                <div>${rowsHtml}</div>
            `;
        } else if (cfg.mainPage === "profile") {
            const bannerSrc = cleanImageUrl(cfg.profileBanner, "banner");
            const savedFriends = getSavedFriends();
            if (friendProfile.name && friendProfile.name !== "未连线好友" && friendProfile.name !== "等待好友" && !savedFriends.some((f) => f.name === friendProfile.name)) {
                savedFriends.unshift({ name: friendProfile.name, ava: friendProfile.ava, roomCode: cfg.roomCode, isSpecial: false });
            }

            if (selectedFriendDetail) {
                const fd = selectedFriendDetail;
                const isFdOnline = (fd.name === friendProfile.name) && (friendPresence !== "offline");
                pageContentHtml = `
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;border-bottom:1px solid var(--lt-border);">
                        <span class="lt25-btn-soft" id="lt25-back-my-prof" style="height:28px!important;padding:0 10px 0 6px!important;">${ICO.back}<span>返回我的主页</span></span>
                        <span style="font-size:12px;font-weight:700;color:var(--lt-text-sub);">好友主页 · FRIEND PROFILE</span>
                    </div>
                    <div class="lt25-x-hero">
                        <img class="lt25-x-banner" src="${bannerSrc}" referrerpolicy="no-referrer" />
                        <div class="lt25-x-ava-wrap">
                            <img class="lt25-ava-img" src="${cleanImageUrl(fd.ava, "friend")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:100%!important;height:100%!important;border:1px solid var(--lt-border)!important;" />
                        </div>
                        <div class="lt25-x-actions">
                            <button type="button" class="lt25-btn-soft" id="lt25-edit-friend-info">修改备注/头像</button>
                            <button type="button" class="lt25-btn-slate" id="lt25-call-this-friend" style="height:30px!important;border-radius:999px!important;">🔔 呼叫TA共听</button>
                        </div>
                    </div>
                    <div style="padding:2px 4px 12px 4px;border-bottom:1px solid var(--lt-border);">
                        <div style="display:flex;align-items:center;gap:7px;">
                            <span style="font-size:18px;font-weight:800;color:var(--lt-text-main);">${fd.name.replace(/</g, "&lt;")}</span>
                            ${fd.isSpecial ? `<span style="font-size:9.5px;font-weight:700;background:var(--lt-accent-bg);color:#FFFFFF;padding:1.5px 7px;border-radius:99px;display:inline-flex;align-items:center;gap:3px;">${ICO.star} 特别关注</span>` : ""}
                            <span class="lt25-presence-dot ${isFdOnline ? "online" : ""}"></span>
                            <span style="font-size:10.5px;color:var(--lt-text-sub);">${isFdOnline ? "当前在线" : "离线守候"}</span>
                        </div>
                        <div style="font-size:11.5px;color:var(--lt-text-sub);margin-top:2px;">@room_${(fd.roomCode || "0520").replace(/</g, "&lt;")} · 专属联机暗号</div>
                        <div style="font-size:12.5px;color:var(--lt-text-main);margin-top:8px;">${(fd.bio || "与你共享同一副蓝牙耳机 · 默契满分").replace(/</g, "&lt;")}</div>
                    </div>
                    <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:14px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;gap:6px;">
                        <div>
                            <div class="lt25-live-dur" style="font-size:13.5px;font-weight:800;color:var(--lt-text-main);font-variant-numeric:tabular-nums;">${formatListenDurationCN(liveTotalSeconds)}</div>
                            <div style="font-size:10px;color:var(--lt-text-sub);margin-top:3px;">累计共听时长</div>
                        </div>
                        <div style="border-left:1px solid var(--lt-border);border-right:1px solid var(--lt-border);">
                            <div style="font-size:14px;font-weight:800;color:var(--lt-text-main);">房间 ${fd.roomCode || "0520"}</div>
                            <div style="font-size:10px;color:var(--lt-text-sub);margin-top:3px;">常驻配对房间</div>
                        </div>
                        <div>
                            <div style="font-size:14px;font-weight:800;color:var(--lt-text-main);">99.9%</div>
                            <div style="font-size:10px;color:var(--lt-text-sub);margin-top:3px;">听歌合拍默契</div>
                        </div>
                    </div>
                    <div style="margin-top:auto;padding-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                        <button type="button" class="${fd.isSpecial ? "lt25-btn-slate" : "lt25-btn-soft"}" id="lt25-toggle-special-btn" style="height:38px!important;border-radius:10px!important;font-size:12px!important;">
                            ${ICO.star}<span>${fd.isSpecial ? "已设为特别关注" : "设为特别关注"}</span>
                        </button>
                        <button type="button" class="lt25-btn-soft" id="lt25-delete-friend-btn" style="height:38px!important;border-radius:10px!important;font-size:12px!important;color:#D6455D!important;">
                            <span>删除该好友</span>
                        </button>
                    </div>
                `;
            } else {
                const igCirclesHtml = savedFriends.map((f, fIdx) => {
                    const isOn = (f.name === friendProfile.name) && (friendPresence !== "offline");
                    return `
                        <div class="lt25-story-item" data-openfidx="${fIdx}" title="点击查看「${f.name}」的主页">
                            <div class="lt25-story-ring ${isOn ? "online" : (f.isSpecial ? "special" : "")}">
                                <img class="lt25-ava-img" src="${cleanImageUrl(f.ava, "friend")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'friend')" style="width:49px!important;height:49px!important;min-width:49px!important;min-height:49px!important;" />
                                ${f.isSpecial ? `<span class="lt25-star-badge">★</span>` : `<span class="lt25-presence-dot ${isOn ? "online" : ""}" style="position:absolute!important;right:1px!important;bottom:1px!important;z-index:10!important;border:1.5px solid #FFF!important;width:10px!important;height:10px!important;"></span>`}
                            </div>
                            <span style="font-size:10.5px;font-weight:${f.isSpecial ? "700" : "600"};color:var(--lt-text-main);max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${f.name.replace(/</g, "&lt;")}</span>
                        </div>
                    `;
                }).join("");

                const subTab = cfg.profileSubTab || "playlists";
                let subTabBodyHtml = "";
                if (subTab === "playlists") {
                    const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                        <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:9px 6px;border-bottom:1px solid var(--lt-border);cursor:pointer;">
                            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                                <img class="lt25-track-cov" src="${cleanImageUrl(p.cover, "cover")}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                                <div style="min-width:0;flex:1;">
                                    <div style="font-size:12.5px;font-weight:600;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                                    <div style="font-size:10.5px;color:var(--lt-text-sub);margin-top:2px;">${p.count} 首曲目 · 点击全量载入</div>
                                </div>
                            </div>
                            <span style="font-size:10.5px;font-weight:600;color:var(--lt-text-main);background:var(--lt-bg-sub);border:1px solid var(--lt-border);padding:3px 9px;border-radius:6px;flex-shrink:0;">载入</span>
                        </div>
                    `).join("");
                    subTabBodyHtml = userPls ? `<div style="display:flex;flex-direction:column;">${userPls}</div>` : `<div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:16px;text-align:center;font-size:11.5px;color:var(--lt-text-sub);">切到「房间与绑定」输入网易云 UID，你的所有收藏歌单都会展示在这里</div>`;
                } else if (subTab === "room") {
                    subTabBodyHtml = `
                        <div style="display:flex;flex-direction:column;gap:12px;">
                            <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <span style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);">双人跨手机联机房间</span>
                                    <div style="display:flex;align-items:center;gap:5px;">
                                        <span class="lt25-presence-dot ${pInfo.dotClass}"></span>
                                        <span class="lt25-presence-txt" style="font-size:10.5px;font-weight:600;color:var(--lt-text-main);">${pInfo.label}</span>
                                    </div>
                                </div>
                                <div style="font-size:10.5px;color:var(--lt-text-sub);">${roomBannerMsg.replace(/</g, "&lt;")}</div>
                                <div style="display:flex;gap:6px;">
                                    <input type="text" id="lt25-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:74px;height:34px;background:var(--lt-bg-main);border:1px solid var(--lt-border);border-radius:8px;text-align:center;font-size:12.5px;font-weight:700;color:var(--lt-text-main);outline:none;" />
                                    <button type="button" class="lt25-btn-slate" id="lt25-btn-enter" style="flex:1;">${roomState === "connected" ? `已连线 (${friendProfile.name})` : "进入房间"}</button>
                                    <button type="button" class="lt25-btn-soft" id="lt25-btn-exit-room" style="height:34px!important;border-radius:8px!important;padding:0 11px!important;">${roomState === "idle" ? "✓ 已退出" : "退出房间"}</button>
                                </div>
                            </div>
                            <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;">
                                <div style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);">绑定网易云 UID / 导入歌单</div>
                                <div style="display:flex;gap:6px;">
                                    <input type="text" id="lt25-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云 UID 或歌单分享链接…" style="flex:1;height:34px;background:var(--lt-bg-main);border:1px solid var(--lt-border);border-radius:8px;padding:0 10px;font-size:11.5px;color:var(--lt-text-main);outline:none;" />
                                    <button type="button" class="lt25-btn-slate" id="lt25-ne-sync-btn">同步</button>
                                </div>
                                <div style="display:flex;gap:6px;">
                                    <input type="password" id="lt25-vip-ck" value="${(cfg.vipCookie || "").replace(/"/g, "&quot;")}" placeholder="可选：粘贴黑胶VIP Cookie (MUSIC_U)" style="flex:1;height:32px;background:var(--lt-bg-main);border:1px solid var(--lt-border);border-radius:8px;padding:0 10px;font-size:11px;color:var(--lt-text-main);outline:none;" />
                                    <button type="button" class="lt25-btn-soft" id="lt25-ck-save-btn" style="border-radius:8px!important;">保存VIP</button>
                                </div>
                            </div>
                        </div>
                    `;
                } else if (subTab === "theme") {
                    const themeSwatchesHtml = Object.keys(THEMES).map((k) => {
                        const tObj = THEMES[k], isAct = (cfg.themeKey || "snow") === k && !cfg.customBubbleColor;
                        return `<div data-tkey="${k}" style="background:var(--lt-bg-sub);border:${isAct ? "1.5px solid var(--lt-accent-bg)" : "1px solid var(--lt-border)"};border-radius:10px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;"><span style="width:20px;height:20px;border-radius:50%;background:${tObj.dot};border:1px solid var(--lt-border);"></span><span style="font-size:9.5px;font-weight:${isAct ? "700" : "500"};color:var(--lt-text-main);">${tObj.name}</span></div>`;
                    }).join("");
                    subTabBodyHtml = `
                        <div style="display:flex;flex-direction:column;gap:12px;">
                            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;">${themeSwatchesHtml}</div>
                            <div style="background:var(--lt-bg-sub);border:1px solid var(--lt-border);border-radius:14px;padding:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                                <div>
                                    <div style="font-size:12px;font-weight:700;color:var(--lt-text-main);">自定义主题色 & 聊天气泡色</div>
                                    <div style="font-size:10px;color:var(--lt-text-sub);margin-top:2px;">点击右侧色块自由调配</div>
                                </div>
                                <div style="display:flex;align-items:center;gap:8px;">
                                    <input type="color" id="lt25-custom-color-picker" value="${cfg.customBubbleColor || "#5A6575"}" style="width:32px;height:32px;border:1px solid var(--lt-border);border-radius:8px;background:transparent;cursor:pointer;padding:0;" />
                                    <span class="lt25-btn-soft" id="lt25-reset-color-btn" style="height:28px!important;font-size:10.5px!important;">恢复默认</span>
                                </div>
                            </div>
                        </div>
                    `;
                }

                pageContentHtml = `
                    <div class="lt25-x-hero">
                        <label title="点击从相册更换主页顶部背景图" style="display:block;cursor:pointer;">
                            <img class="lt25-x-banner" src="${bannerSrc}" referrerpolicy="no-referrer" />
                            <input type="file" id="lt25-banner-file-inp" accept="image/*" style="display:none;" />
                        </label>
                        <label class="lt25-x-ava-wrap" title="点击从相册上传 600P 超清头像">
                            <img class="lt25-ava-img" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'me')" style="width:100%!important;height:100%!important;border:1px solid var(--lt-border)!important;" />
                            <input type="file" id="lt25-ava-file-inp" accept="image/*" style="display:none;" />
                        </label>
                        <div class="lt25-x-actions">
                            <label class="lt25-btn-soft" style="cursor:pointer;"><span>换超清头像</span><input type="file" id="lt25-ava-file-inp2" accept="image/*" style="display:none;" /></label>
                            <button type="button" class="lt25-btn-soft" id="lt25-edit-prof">编辑资料</button>
                        </div>
                    </div>
                    <div style="padding:0 4px 10px 4px;border-bottom:1px solid var(--lt-border);">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:17px;font-weight:800;color:var(--lt-text-main);">${me.name.replace(/</g, "&lt;")}</span>
                            <span style="font-size:9px;font-weight:700;background:var(--lt-bg-sub);border:1px solid var(--lt-border);color:var(--lt-text-sub);padding:1.5px 6px;border-radius:99px;">VINYL VIP</span>
                        </div>
                        <div style="font-size:11.5px;color:var(--lt-text-sub);margin-top:1px;">@${(cfg.profileHandle || "sumoul_fm").replace(/</g, "&lt;")} · 房间 ${cfg.roomCode}</div>
                        <div style="font-size:12.5px;color:var(--lt-text-main);margin-top:8px;">${(cfg.profileBio || "").replace(/</g, "&lt;")}</div>
                        <div style="display:flex;align-items:center;gap:16px;margin-top:10px;font-size:11.5px;color:var(--lt-text-sub);">
                            <span id="lt25-edit-dur" style="cursor:pointer;"><b class="lt25-live-dur" style="color:var(--lt-text-main);font-weight:800;">${formatListenDurationCN(liveTotalSeconds)}</b> 共听时长 ✎</span>
                            <span><b style="color:var(--lt-text-main);font-weight:800;">${list.length}</b> 曲库</span>
                            <span><b style="color:var(--lt-text-main);font-weight:800;">${savedFriends.length}</b> 共听好友</span>
                        </div>
                    </div>
                    <div>
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;padding:0 2px;">
                            <span style="font-size:11.5px;font-weight:700;color:var(--lt-text-main);">共听好友圈 · FRIENDS (点击头像进入对方主页)</span>
                            <span style="font-size:10px;color:var(--lt-text-sub);">${pInfo.label}</span>
                        </div>
                        <div class="lt25-ig-stories">
                            ${igCirclesHtml}
                            <div class="lt25-story-item" id="lt25-add-friend-manual">
                                <div class="lt25-story-ring" style="border-style:dashed!important;background:var(--lt-bg-sub)!important;color:var(--lt-text-sub)!important;">${ICO.plus}</div>
                                <span style="font-size:10.5px;font-weight:600;color:var(--lt-text-sub);">添加好友</span>
                            </div>
                        </div>
                    </div>
                    <div class="lt25-prof-tabs">
                        <div class="lt25-ptab ${subTab === "playlists" ? "on" : ""}" data-ptab="playlists">收藏歌单</div>
                        <div class="lt25-ptab ${subTab === "room" ? "on" : ""}" data-ptab="room">房间与绑定</div>
                        <div class="lt25-ptab ${subTab === "theme" ? "on" : ""}" data-ptab="theme">主题与调色</div>
                    </div>
                    ${subTabBodyHtml}
                `;
            }
        }

        const pageTitleMap = { home: "发现音乐", duo: "双人一起听", library: "我的歌单", profile: (selectedFriendDetail ? `${selectedFriendDetail.name} 的主页` : "个人主页") };
        const curPct = (audio.duration && audio.currentTime) ? Math.min(100, (audio.currentTime / audio.duration) * 100) : 0;

        overlay.innerHTML = `
            <div class="lt25-app">
                <div class="lt25-header-wrap">
                    <div class="lt25-pull-pill" id="lt25-pull-close" title="点击收起"></div>
                    <div class="lt25-header">
                        <div class="lt25-back-btn" id="lt25-btn-close">${ICO.back}<span>收起</span></div>
                        <div class="lt25-header-title">${pageTitleMap[cfg.mainPage] || "一起听歌"}</div>
                        <div class="lt25-quit-btn" id="lt25-top-quit">${ICO.power}<span>关浮窗</span></div>
                    </div>
                </div>
                <div class="lt25-scroll-body ${cfg.mainPage === "duo" ? "duo-mode" : ""}">${pageContentHtml}</div>
                <div class="lt25-footer">
                    <div class="lt25-sleek-bar">
                        <div class="lt25-sb-left" id="lt25-bar-go-duo">
                            <img class="lt25-sb-cov" src="${song.cover}" referrerpolicy="no-referrer" onerror="window.__smtImgErr(this,'cover')" />
                            <div style="min-width:0;flex:1;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:12.5px;font-weight:700;color:var(--lt-text-main);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</span>
                                    ${isSongUnlocked ? `<span style="font-size:8.5px;font-weight:700;background:var(--lt-bg-soft);color:var(--lt-text-sub);padding:1px 4px;border-radius:3px;flex-shrink:0;">HD</span>` : ""}
                                </div>
                                <div style="font-size:10.5px;color:var(--lt-text-sub);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div class="lt25-sb-controls">
                            <span class="lt25-sb-ico sub" id="lt25-bar-mode-btn" title="${curModeObj.full}">${curModeObj.ico}</span>
                            <span class="lt25-sb-ico sub" id="lt25-bar-unlock-vip" title="点击换源解锁">${ICO.refresh}</span>
                            <span class="lt25-sb-ico" id="lt25-btn-prev">${ICO.prev}</span>
                            <span class="lt25-sb-ico" id="lt25-btn-play">${isPlaying ? ICO.pause : ICO.play}</span>
                            <span class="lt25-sb-ico" id="lt25-btn-next">${ICO.next}</span>
                        </div>
                        <div class="lt25-hairline-fill" id="lt25-prog-fill" style="width:${curPct}%;"></div>
                        <input type="range" class="lt25-hairline-prog" id="lt25-prog" min="0" max="100" value="${curPct}" />
                    </div>
                    <div class="lt25-tabbar">
                        <div class="lt25-tab-item ${cfg.mainPage === "home" ? "on" : ""}" data-nav="home">${ICO.navHome}<span>首页推荐</span></div>
                        <div class="lt25-tab-item ${cfg.mainPage === "duo" ? "on" : ""}" data-nav="duo">${ICO.navDuo}<span>一起听</span>${unreadChatCount > 0 ? `<span class="lt25-tab-badge">${unreadChatCount}</span>` : ""}</div>
                        <div class="lt25-tab-item ${cfg.mainPage === "library" ? "on" : ""}" data-nav="library">${ICO.navList}<span>歌单(${list.length})</span></div>
                        <div class="lt25-tab-item ${cfg.mainPage === "profile" ? "on" : ""}" data-nav="profile">${ICO.navUser}<span>个人主页</span></div>
                    </div>
                </div>
            </div>
        `;

        doc.getElementById("lt25-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("lt25-pull-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };
        doc.getElementById("lt25-top-quit").onclick = (e) => { e.stopPropagation(); exitListenRoom(true); };

        const switchMainPage = (p) => {
            const c = loadCfg(); c.mainPage = p; selectedFriendDetail = null;
            if (p === "duo") unreadChatCount = 0;
            saveCfg(c); updateMiniIsland(); renderApp();
        };
        overlay.querySelectorAll("[data-nav]").forEach((btn) => { btn.onclick = () => switchMainPage(btn.getAttribute("data-nav")); });
        overlay.querySelectorAll("[data-ptab]").forEach((pt) => {
            pt.onclick = () => { const c = loadCfg(); c.profileSubTab = pt.getAttribute("data-ptab"); saveCfg(c); renderApp(); };
        });

        doc.getElementById("lt25-bar-go-duo").onclick = () => switchMainPage("duo");
        doc.getElementById("lt25-go-duo")?.addEventListener("click", () => switchMainPage("duo"));
        doc.getElementById("lt25-go-lib")?.addEventListener("click", () => switchMainPage("library"));

        doc.getElementById("lt25-bar-mode-btn").onclick = (e) => { e.stopPropagation(); cyclePlayMode(); };
        doc.getElementById("lt25-bar-unlock-vip").onclick = (e) => { e.stopPropagation(); unlockVipSongStream(getCurrentSong(), true, true); };
        doc.getElementById("lt25-batch-unlock-btn")?.addEventListener("click", startBatchUnlockAllPlaylist);

        doc.getElementById("lt25-btn-play").onclick = togglePlay;
        doc.getElementById("lt25-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt25-btn-next").onclick = () => stepNextSong(1, true);

        const prog = doc.getElementById("lt25-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(true), currentTime: audio.currentTime });
                }
            };
        }

        const handleAvatarFileSelect = async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const resObj = await processAvatarFileDualTrack(f);
            if (resObj && resObj.uhdLocal) {
                saveLocalUhdAvatar(resObj.uhdLocal);
                const c = loadCfg(); c.customAvatar = resObj.syncRemote || resObj.uhdLocal; saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
                updateMiniIsland(); renderApp();
                showSimpleNotice("✓ 已更新 600P 超清头像并同步给好友");
            }
        };
        doc.getElementById("lt25-duo-ava-inp")?.addEventListener("change", handleAvatarFileSelect);
        doc.getElementById("lt25-ava-file-inp")?.addEventListener("change", handleAvatarFileSelect);
        doc.getElementById("lt25-ava-file-inp2")?.addEventListener("change", handleAvatarFileSelect);

        doc.getElementById("lt25-banner-file-inp")?.addEventListener("change", (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = doc.createElement("canvas");
                    canvas.width = 640; canvas.height = 220;
                    canvas.getContext("2d").drawImage(img, 0, 0, 640, 220);
                    const c = loadCfg(); c.profileBanner = canvas.toDataURL("image/jpeg", 0.88);
                    saveCfg(c); renderApp();
                    showSimpleNotice("✓ 已更新个人主页顶部背景墙");
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(f);
        });

        const triggerHomeSearch = () => {
            const kw = (doc.getElementById("lt25-home-search")?.value || "").trim();
            if (kw) performMultiSourceSearch(kw);
        };
        doc.getElementById("lt25-home-search-btn")?.addEventListener("click", triggerHomeSearch);
        doc.getElementById("lt25-home-search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") triggerHomeSearch(); });
        doc.getElementById("lt25-close-search")?.addEventListener("click", () => { searchResultsList = []; lastSearchKeyword = ""; renderApp(); });

        overlay.querySelectorAll("[data-searchidx]").forEach((row) => {
            row.onclick = () => {
                const picked = searchResultsList[Number(row.getAttribute("data-searchidx"))];
                if (!picked) return;
                const full = [picked, ...getPlaylist()]; savePlaylist(full);
                const c = loadCfg(); c.curIdx = 0; saveCfg(c); playCurrentSong(true);
            };
        });
        overlay.querySelectorAll("[data-curid]").forEach((card) => { card.onclick = () => syncNeteasePlaylistById(card.getAttribute("data-curid"), card.getAttribute("data-curnm")); });
        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => { const c = loadCfg(); c.curIdx = Number(row.getAttribute("data-sidx")); saveCfg(c); playCurrentSong(true); };
        });

        doc.getElementById("lt25-toggle-lyric")?.addEventListener("click", () => {
            const c = loadCfg(); c.duoSubTab = c.duoSubTab === "lyric" ? "chat" : "lyric"; saveCfg(c); renderApp();
        });
        doc.getElementById("lt25-duo-leave-btn")?.addEventListener("click", (e) => { e.stopPropagation(); exitListenRoom(false); });
        doc.getElementById("lt25-btn-exit-room")?.addEventListener("click", (e) => { e.stopPropagation(); exitListenRoom(false); });

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online", text: txt });
        };
        const chatInp = doc.getElementById("lt25-chat-inp"), chatSendBtn = doc.getElementById("lt25-chat-send");
        if (chatSendBtn && chatInp) {
            chatSendBtn.onclick = () => { sendChatMessage(chatInp.value); chatInp.value = ""; };
            chatInp.onkeydown = (e) => { if (e.key === "Enter") { sendChatMessage(chatInp.value); chatInp.value = ""; } };
        }
        overlay.querySelectorAll("[data-qmsg]").forEach((chip) => { chip.onclick = () => sendChatMessage(chip.getAttribute("data-qmsg")); });
        overlay.querySelectorAll("[data-lytxt]").forEach((line) => {
            line.onclick = (e) => { e.stopPropagation(); sendChatMessage(`♪ 「${line.getAttribute("data-lytxt")}」`); };
        });

        const doNudge = () => {
            pushChatBubble("sys", `你隔空拍了拍「${friendProfile.name}」的右耳塞`);
            publishToRoom({ type: "NUDGE", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
        };
        doc.getElementById("lt25-act-nudge")?.addEventListener("click", doNudge);
        doc.getElementById("lt25-btn-nudge2")?.addEventListener("click", doNudge);

        const chatBox = doc.getElementById("lt25-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        const libFilter = doc.getElementById("lt25-lib-filter");
        if (libFilter) {
            libFilter.oninput = (e) => {
                playlistFilterKw = e.target.value; renderApp();
                const ni = doc.getElementById("lt25-lib-filter");
                if (ni) { ni.focus(); ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length); }
            };
        }
        doc.getElementById("lt25-lib-global-search")?.addEventListener("click", () => {
            const kw = (doc.getElementById("lt25-lib-filter")?.value || "").trim();
            if (kw) { const c = loadCfg(); c.mainPage = "home"; saveCfg(c); performMultiSourceSearch(kw); }
        });

        // 点击好友圆头像 ➔ 进入「对方的主页」
        overlay.querySelectorAll("[data-openfidx]").forEach((fCard) => {
            fCard.onclick = () => {
                const savedList = getSavedFriends();
                if (friendProfile.name && friendProfile.name !== "未连线好友" && friendProfile.name !== "等待好友" && !savedList.some((f) => f.name === friendProfile.name)) {
                    savedList.unshift({ name: friendProfile.name, ava: friendProfile.ava, roomCode: cfg.roomCode, isSpecial: false });
                }
                const picked = savedList[Number(fCard.getAttribute("data-openfidx"))];
                if (picked) { selectedFriendDetail = picked; renderApp(); }
            };
        });

        doc.getElementById("lt25-back-my-prof")?.addEventListener("click", () => { selectedFriendDetail = null; renderApp(); });

        doc.getElementById("lt25-call-this-friend")?.addEventListener("click", () => {
            if (!selectedFriendDetail) return;
            const fd = selectedFriendDetail;
            friendProfile = { name: fd.name, ava: cleanImageUrl(fd.ava, "friend"), online: friendProfile.online };
            const c = loadCfg(); c.roomCode = fd.roomCode || "0520"; c.savedFriendProfile = friendProfile; c.mainPage = "duo"; saveCfg(c);
            selectedFriendDetail = null;
            pushChatBubble("sys", `🔔 已向「${fd.name}」(房间 ${c.roomCode}) 发送一起听歌呼叫邀请…`);
            enterCloudRoom(c.roomCode, false, true);
        });

        doc.getElementById("lt25-edit-friend-info")?.addEventListener("click", () => {
            if (!selectedFriendDetail) return;
            const fd = selectedFriendDetail;
            const newBio = prompt("修改这位好友的主页简介备注：", fd.bio || "与你共享同一副蓝牙耳机 · 默契满分");
            const newAva = prompt("可选：粘贴好友的新头像直链（留空保持不变）：", "");
            if (newBio !== null) fd.bio = newBio.trim();
            if (newAva && newAva.trim().startsWith("http")) fd.ava = cleanImageUrl(newAva.trim(), "friend");
            upsertFriendToHistory(fd, fd.roomCode);
            renderApp();
        });

        doc.getElementById("lt25-toggle-special-btn")?.addEventListener("click", () => {
            if (selectedFriendDetail) toggleFriendSpecialFollow(selectedFriendDetail.name);
        });
        doc.getElementById("lt25-delete-friend-btn")?.addEventListener("click", () => {
            if (selectedFriendDetail) deleteFriendByName(selectedFriendDetail.name);
        });

        doc.getElementById("lt25-add-friend-manual")?.addEventListener("click", () => {
            const rCode = prompt("输入和好友约定的专属房间号（如 0520）：", cfg.roomCode || "0520");
            if (!rCode) return;
            const fName = prompt("给这位共听好友填个名字：", "闺蜜") || "好友";
            const fAva = prompt("可选：粘贴好友的头像图片直链（留空则对方上线后自动同步她的真实头像）：", "");
            upsertFriendToHistory({ name: fName.trim(), ava: fAva ? fAva.trim() : FALLBACK_AVA_FRIEND }, rCode.trim());
            renderApp();
        });

        overlay.querySelectorAll("[data-tkey]").forEach((chip) => {
            chip.onclick = () => {
                const tk = chip.getAttribute("data-tkey");
                if (THEMES[tk]) {
                    const c = loadCfg(); c.themeKey = tk; c.customBubbleColor = ""; saveCfg(c);
                    applyThemeVariables(c); renderApp();
                }
            };
        });
        doc.getElementById("lt25-custom-color-picker")?.addEventListener("input", (e) => {
            const c = loadCfg(); c.customBubbleColor = e.target.value; saveCfg(c); applyThemeVariables(c);
        });
        doc.getElementById("lt25-reset-color-btn")?.addEventListener("click", () => {
            const c = loadCfg(); c.customBubbleColor = ""; saveCfg(c); applyThemeVariables(c); renderApp();
        });

        doc.getElementById("lt25-edit-prof")?.addEventListener("click", () => {
            const c = loadCfg();
            const n = prompt("修改你的音乐主页昵称：", me.name);
            const h = prompt("修改你的专属 @ID：", c.profileHandle || "sumoul_fm");
            const b = prompt("修改个人音乐签名：", c.profileBio || "");
            if (n && n.trim()) { c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] }; c.neteaseUser.nickname = n.trim(); }
            if (h && h.trim()) c.profileHandle = h.trim().replace(/^@/, "");
            if (b !== null) c.profileBio = b.trim();
            saveCfg(c); publishToRoom({ type: "HELLO", profile: getMyProfile(true), visibility: doc.hidden ? "away" : "online" });
            renderApp();
        });
        doc.getElementById("lt25-edit-dur")?.addEventListener("click", () => {
            const c = loadCfg(), curMin = Math.round(liveTotalSeconds / 60);
            const inp = prompt("修改共同听歌累计分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                liveTotalSeconds = Math.max(0, Math.round(Number(inp) * 60));
                c.totalListenSeconds = liveTotalSeconds; saveCfg(c); renderApp();
            }
        });
        doc.getElementById("lt25-btn-enter")?.addEventListener("click", () => {
            enterCloudRoom(doc.getElementById("lt25-room-inp")?.value || "0520", false, false);
        });
        doc.getElementById("lt25-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt25-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "网易云歌单");
            } else loginNeteaseByUid(val);
        });
        doc.getElementById("lt25-ck-save-btn")?.addEventListener("click", () => {
            const ck = (doc.getElementById("lt25-vip-ck")?.value || "").trim();
            const c = loadCfg(); c.vipCookie = ck; saveCfg(c);
            statusSubText = ck ? "✓ 已保存黑胶 VIP 凭证，正在切换全曲…" : "已切换为跨平台无损全曲引擎";
            unlockVipSongStream(getCurrentSong(), true, false);
        });
        overlay.querySelectorAll("[data-plid]").forEach((row) => {
            row.onclick = () => syncNeteasePlaylistById(row.getAttribute("data-plid"), row.getAttribute("data-plnm"));
        });
    }

    audio.addEventListener("timeupdate", () => {
        const prog = doc.getElementById("lt25-prog"), fill = doc.getElementById("lt25-prog-fill");
        if (audio.duration) {
            const pct = Math.min(100, (audio.currentTime / audio.duration) * 100);
            if (prog) prog.value = String(pct);
            if (fill) fill.style.width = `${pct}%`;
        }
        if (userWantsPlay && audio.duration > 5 && audio.currentTime >= audio.duration - 0.45) triggerAutoNextTrack();
    });
    audio.addEventListener("ended", () => triggerAutoNextTrack());

    function openListenApp() {
        const c = loadCfg();
        if (c.hideMiniIsland) { c.hideMiniIsland = false; saveCfg(c); updateMiniIsland(); }
        renderApp(); overlay.classList.add("open");
    }

    let isDragging = false, hasMoved = false, startX = 0, startY = 0, startLeft = 0, startTop = 0;
    function onDragStart(cx, cy) { isDragging = true; hasMoved = false; startX = cx; startY = cy; const r = miniIsland.getBoundingClientRect(); startLeft = r.left; startTop = r.top; }
    function onDragMove(cx, cy) {
        if (!isDragging) return;
        const dx = cx - startX, dy = cy - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            hasMoved = true;
            miniIsland.style.left = `${Math.max(6, Math.min(win.innerWidth - 150, startLeft + dx))}px`;
            miniIsland.style.top = `${Math.max(6, Math.min(win.innerHeight - 48, startTop + dy))}px`;
        }
    }
    function onDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        if (hasMoved) {
            const r = miniIsland.getBoundingClientRect(), c = loadCfg();
            c.islandLeft = Math.round(r.left); c.islandTop = Math.round(r.top); saveCfg(c);
        } else openListenApp();
    }

    miniIsland.addEventListener("touchstart", (e) => { if (e.touches.length === 1) onDragStart(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    win.addEventListener("touchmove", (e) => { if (isDragging && e.touches.length === 1) { e.preventDefault(); onDragMove(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
    win.addEventListener("touchend", onDragEnd);
    miniIsland.addEventListener("mousedown", (e) => onDragStart(e.clientX, e.clientY));
    win.addEventListener("mousemove", (e) => { if (isDragging) onDragMove(e.clientX, e.clientY); });
    win.addEventListener("mouseup", onDragEnd);

    function mountToSumoulHomeGrid() {
        if (doc.getElementById("ab-app-listen")) return;
        const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
        const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
        if (!sample || !sample.parentElement) return;
        const tile = sample.cloneNode(true);
        tile.id = "ab-app-listen"; tile.setAttribute("data-app", "listen");
        const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "一起听歌";
        const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "같이 듣기";
        const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "MUSIC";
        const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
        if (icoBox) icoBox.innerHTML = ICO.appIcon;
        tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openListenApp(); };
        sample.parentElement.appendChild(tile);
    }

    updateMiniIsland();
    mountToSumoulHomeGrid();
    win.__smtListenMountTimer = setInterval(mountToSumoulHomeGrid, 1200);

    const startCfg = loadCfg();
    if (startCfg.autoReconnect && startCfg.roomCode) {
        setTimeout(() => enterCloudRoom(startCfg.roomCode, true, false), 300);
    }
})();
// ==========================================================================
// 🎬🤍🌐 【一起听歌 · v12.0 终极呼吸感留白 + 100%真实好友/Char长方形画报墙 + 中/韩/英/日 4国语言全量深度翻译补丁】
// 📌 用法：把 listen.js 最末尾那段旧补丁删掉，直接粘贴这一整段到 listen.js 最末尾即可（100% 零报错）！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const REAL_CHAR_KEY = "st_sumoul_real_rectangular_chars_v4";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const FRIENDS_DB_KEY = "st_sumoul_friends_list_v19";
    const LANG_STORE_KEY = "st_sumoul_listen_lang_v2";

    // 清理旧补丁残留节点
    ["lt-douyin-char-section", "lt-sq-char-pane", "lt-kr-reels-pane", "lt-lang-box", "st-lt-air-ui-patch"].forEach((id) => {
        doc.getElementById(id)?.remove();
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心 1：中 / 韩 / 英 / 日 4国语言全量深度翻译引擎（含动态数字正则与输入框 Placeholder）
    // ══════════════════════════════════════════════════════════════════════════
    function getLang() {
        try { return localStorage.getItem(LANG_STORE_KEY) || "zh"; } catch (e) { return "zh"; }
    }
    function setLang(l) {
        try { localStorage.setItem(LANG_STORE_KEY, l); } catch (e) {}
    }

    const I18N = {
        zh: {
            navHome: "首页推荐", navDuo: "一起听", navList: "歌单", navUser: "个人主页",
            topClose: "收起", topQuit: "关浮窗",
            ptabChar: "喜欢", ptabPl: "歌单", ptabRoom: "联机", ptabTheme: "调色",
            editProf: "编辑资料", changeAva: "换超清头像",
            playingBadge: "陪听中", importChar: "添加画报",
            langTitle: "多语言切换 · LANGUAGE", langSub: "实时切换全软件界面与提示语",
            emptyHint: "点击右下角「+ 添加画报」或与角色聊天即可自动收录真实头像"
        },
        ko: {
            navHome: "홈 추천", navDuo: "같이 듣기", navList: "보관함", navUser: "프로필",
            topClose: "접기", topQuit: "종료",
            ptabChar: "좋아요", ptabPl: "플레이리스트", ptabRoom: "방 연결", ptabTheme: "테마/언어",
            editProf: "프로필 편집", changeAva: "고화질 프사",
            playingBadge: "함께 듣는 중", importChar: "화보 추가",
            langTitle: "언어 설정 · LANGUAGE", langSub: "앱 전체 표시 언어를 즉시 변경합니다",
            emptyHint: "채팅한 캐릭터나 친구의 프로필이 이곳에 자동으로 표시됩니다"
        },
        en: {
            navHome: "Home", navDuo: "Listen Duo", navList: "Library", navUser: "Profile",
            topClose: "Hide", topQuit: "Quit",
            ptabChar: "Liked", ptabPl: "Playlists", ptabRoom: "Connect", ptabTheme: "Theme",
            editProf: "Edit Profile", changeAva: "HD Avatar",
            playingBadge: "Listening", importChar: "Add Photo",
            langTitle: "Language · 语言设置", langSub: "Switch full app interface language",
            emptyHint: "Real character & friend portraits will appear here automatically"
        },
        ja: {
            navHome: "ホーム", navDuo: "一緒に聴く", navList: "リスト", navUser: "マイページ",
            topClose: "閉じる", topQuit: "終了",
            ptabChar: "いいね", ptabPl: "プレイリスト", ptabRoom: "ルーム", ptabTheme: "テーマ",
            editProf: "プロフィール編集", changeAva: "高画質アイコン",
            playingBadge: "再生中", importChar: "写真追加",
            langTitle: "言語設定 · LANGUAGE", langSub: "アプリ全体の表示言語を切り替えます",
            emptyHint: "チャットしたキャラや友達のアイコンがここに表示されます"
        }
    };

    const DICT_MAP = {
        ko: {
            "发现音乐": "뮤직 디스커버", "双人一起听": "둘이서 같이 듣기", "我的歌单": "내 플레이리스트", "个人主页": "마이 프로필",
            "官方推荐歌单": "공식 추천 플레이리스트", "轻触即刻导入": "터치하여 바로 가져오기", "为你推荐单曲": "오늘의 추천 트랙",
            "搜索": "검색", "搜全网": "전체 검색", "点播": "재생", "一键全量解锁": "전곡 VIP 잠금해제",
            "拍一拍": "콕 찌르기", "歌词": "가사 보기", "收起": "접기", "退房": "방 나가기",
            "进入房间": "방 입장하기", "退出房间": "연결 끊기", "✓ 已退出": "✓ 연결 해제됨",
            "同步": "동기화", "保存VIP": "VIP 저장", "恢复默认": "기본값 복원", "载入": "불러오기",
            "双人跨手机联机房间": "실시간 듀오 방 연결", "绑定网易云 UID / 导入歌单": "넷이즈 UID 및 플레이리스트 연동",
            "自定义主题色 & 聊天气泡色": "커스텀 테마 & 말풍선 컬러", "点击右侧色块自由调配": "오른쪽 컬러칩을 눌러 원하는 색상을 선택하세요",
            "纯白雾灰": "스노우 화이트", "首尔燕麦": "서울 오트밀", "圣水冷银": "성수 실버", "弘大雾粉": "홍대 블러쉬", "济州灰绿": "제주 세이지",
            "云村热歌榜": "인기 차트 TOP", "实时热门单曲": "실시간 인기곡", "全网飙升榜": "급상승 차트", "今日飙升最快": "오늘의 급상승",
            "首尔白昼电台": "서울 데일리 라디오", "汉南洞咖啡厅": "한남동 카페 감성", "新歌首发榜": "신곡 차트", "最新上架单曲": "최신 발매곡",
            "这首前奏好听": "전주가 너무 좋다", "把耳机戴稳": "이어폰 꼭 끼고 있어", "下一首你点": "다음 곡은 네가 골라", "专心听歌": "노래에 집중해봐",
            "全曲": "전곡", "未连线好友": "연결 대기중", "🟢 在线共听中": "🟢 함께 듣는 중", "🌙 后台听歌中": "🌙 백그라운드 재생중",
            "⚪ 对方未在线": "⚪ 오프라인", "⚪ 已退出房间": "⚪ 방 나감", "添加好友": "친구 추가",
            "返回我的主页": "프로필로 돌아가기", "修改备注/头像": "메모/프사 변경", "🔔 呼叫TA共听": "🔔 같이 듣기 호출",
            "设为特别关注": "특별 관심 등록", "已设为特别关注": "특별 관심 친구", "删除该好友": "친구 삭제"
        },
        en: {
            "发现音乐": "Discover Music", "双人一起听": "Listen Together", "我的歌单": "My Library", "个人主页": "My Profile",
            "官方推荐歌单": "Curated Playlists", "轻触即刻导入": "Tap to import", "为你推荐单曲": "Recommended For You",
            "搜索": "Search", "搜全网": "Global", "点播": "Play", "一键全量解锁": "Unlock All Tracks",
            "拍一拍": "Nudge", "歌词": "Lyrics", "收起": "Hide", "退房": "Leave",
            "进入房间": "Join Room", "退出房间": "Disconnect", "✓ 已退出": "✓ Disconnected",
            "同步": "Sync", "保存VIP": "Save VIP", "恢复默认": "Reset", "载入": "Load",
            "双人跨手机联机房间": "Multiplayer Duo Room", "绑定网易云 UID / 导入歌单": "NetEase UID & Playlist Sync",
            "自定义主题色 & 聊天气泡色": "Custom Theme & Bubble Color", "点击右侧色块自由调配": "Tap swatch on the right to pick any color",
            "纯白雾灰": "Snow White", "首尔燕麦": "Seoul Oat", "圣水冷银": "Cold Silver", "弘大雾粉": "Misty Blush", "济州灰绿": "Jeju Sage",
            "云村热歌榜": "Hot Tracks", "实时热门单曲": "Trending Now", "全网飙升榜": "Top Rising", "今日飙升最快": "Fastest Rising",
            "首尔白昼电台": "Seoul Day FM", "汉南洞咖啡厅": "Hannam Cafe Vibes", "新歌首发榜": "New Releases", "最新上架单曲": "Fresh Singles",
            "这首前奏好听": "Love this intro", "把耳机戴稳": "Keep earbuds on", "下一首你点": "Your turn next", "专心听歌": "Focus on the music",
            "全曲": "FULL", "未连线好友": "No Partner", "🟢 在线共听中": "🟢 Online Together", "🌙 后台听歌中": "🌙 Background",
            "⚪ 对方未在线": "⚪ Partner Offline", "⚪ 已退出房间": "⚪ Room Left", "添加好友": "Add Friend",
            "返回我的主页": "Back to Profile", "修改备注/头像": "Edit Info", "🔔 呼叫TA共听": "🔔 Invite Now",
            "设为特别关注": "Star Friend", "已设为特别关注": "Starred ★", "删除该好友": "Remove Friend"
        },
        ja: {
            "发现音乐": "音楽を見つける", "双人一起听": "二人で聴く", "我的歌单": "マイプレイリスト", "个人主页": "マイプロフィール",
            "官方推荐歌单": "おすすめプレイリスト", "轻触即刻导入": "タップして読み込む", "为你推荐单曲": "おすすめトラック",
            "搜索": "検索", "搜全网": "全体検索", "点播": "再生", "一键全量解锁": "全曲ロック解除",
            "拍一拍": "つつく", "歌词": "歌詞", "收起": "閉じる", "退房": "退室",
            "进入房间": "ルームに入る", "退出房间": "退室する", "✓ 已退出": "✓ 退室済み",
            "同步": "同期", "保存VIP": "VIP保存", "恢复默认": "リセット", "载入": "読込",
            "双人跨手机联机房间": "オンラインペアリングルーム", "绑定网易云 UID / 导入歌单": "NetEase UID・リスト連携",
            "自定义主题色 & 聊天气泡色": "カスタムテーマ＆吹き出し色", "点击右侧色块自由调配": "右のカラーをタップして自由に変更",
            "纯白雾灰": "スノーホワイト", "首尔燕麦": "オートミール", "圣水冷银": "クールシルバー", "弘大雾粉": "ミスティピンク", "济州灰绿": "セージグリーン",
            "云村热歌榜": "人気ランキング", "实时热门单曲": "リアルタイム人気", "全网飙升榜": "急上昇チャート", "今日飙升最快": "今日の急上昇",
            "首尔白昼电台": "ソウルFM", "汉南洞咖啡厅": "カフェBGM", "新歌首发榜": "新曲チャート", "最新上架单曲": "最新リリース",
            "这首前奏好听": "イントロ最高", "把耳机戴稳": "イヤホン外さないで", "下一首你点": "次は選んでね", "专心听歌": "一緒に聴こう",
            "全曲": "フル", "未连线好友": "未接続", "🟢 在线共听中": "🟢 オンライン共聴中", "🌙 后台听歌中": "🌙 バックグラウンド",
            "⚪ 对方未在线": "⚪ オフライン", "⚪ 已退出房间": "⚪ 退室済み", "添加好友": "友達追加"
        }
    };

    function applyGlobalLanguage() {
        const overlay = doc.getElementById("st-lt-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;
        const lang = getLang();
        const dict = I18N[lang] || I18N.zh;

        // 1. 底部导航与顶栏
        const navH = overlay.querySelector("[data-nav='home'] span:last-child"); if (navH) navH.textContent = dict.navHome;
        const navD = overlay.querySelector("[data-nav='duo'] span:nth-of-type(1)"); if (navD) navD.textContent = dict.navDuo;
        const navL = overlay.querySelector("[data-nav='library'] span:last-child");
        if (navL) { const m = navL.textContent.match(/\(\d+\)/); navL.textContent = `${dict.navList}${m ? m[0] : ""}`; }
        const navU = overlay.querySelector("[data-nav='profile'] span:last-child"); if (navU) navU.textContent = dict.navUser;

        const btnCloseSpan = overlay.querySelector("#lt25-btn-close span"); if (btnCloseSpan) btnCloseSpan.textContent = dict.topClose;
        const btnQuitSpan = overlay.querySelector("#lt25-top-quit span"); if (btnQuitSpan) btnQuitSpan.textContent = dict.topQuit;
        const editBtn = doc.getElementById("lt25-edit-prof"); if (editBtn) editBtn.textContent = dict.editProf;
        const avaLbl = overlay.querySelector(".lt25-x-actions label span"); if (avaLbl) avaLbl.textContent = dict.changeAva;

        const tChar = doc.querySelector("#lt-kr-tab-chars span"); if (tChar) tChar.textContent = dict.ptabChar;
        const tPl = overlay.querySelector("[data-ptab='playlists'] span"); if (tPl) tPl.textContent = dict.ptabPl;
        const tRm = overlay.querySelector("[data-ptab='room'] span"); if (tRm) tRm.textContent = dict.ptabRoom;
        const tTh = overlay.querySelector("[data-ptab='theme'] span"); if (tTh) tTh.textContent = dict.ptabTheme;

        if (lang === "zh") return;
        const mapObj = DICT_MAP[lang] || DICT_MAP.ko;

        // 2. 翻译输入框 Placeholder
        overlay.querySelectorAll("input[placeholder]").forEach((inp) => {
            const ph = inp.getAttribute("placeholder") || "";
            if (ph.includes("搜索全网")) inp.setAttribute("placeholder", lang === "ko" ? "곡명이나 아티스트를 검색하세요…" : (lang === "en" ? "Search songs or artists…" : "曲名やアーティストを検索…"));
            else if (ph.includes("发送消息")) inp.setAttribute("placeholder", lang === "ko" ? "메시지를 입력하세요…" : (lang === "en" ? "Send a message…" : "メッセージを入力…"));
            else if (ph.includes("筛选")) inp.setAttribute("placeholder", lang === "ko" ? "현재 플레이리스트 내 검색…" : (lang === "en" ? "Filter current playlist…" : "リスト内を検索…"));
            else if (ph.includes("UID")) inp.setAttribute("placeholder", lang === "ko" ? "넷이즈 UID 또는 플레이리스트 링크…" : (lang === "en" ? "Paste NetEase UID or playlist URL…" : "NetEase UIDまたはリンク…"));
            else if (ph.includes("Cookie")) inp.setAttribute("placeholder", lang === "ko" ? "선택사항: VIP 쿠키 (MUSIC_U)" : (lang === "en" ? "Optional: VIP Cookie (MUSIC_U)" : "任意: VIP Cookie (MUSIC_U)"));
        });

        // 3. 翻译文本与动态数字句式
        overlay.querySelectorAll("span, div, button").forEach((el) => {
            if (el.children.length === 0 && el.textContent) {
                const raw = el.textContent.trim();
                if (mapObj[raw]) {
                    el.textContent = mapObj[raw];
                } else if (raw.startsWith("全部 ") && raw.endsWith(" 首 ›")) {
                    const num = raw.replace(/\D/g, "");
                    el.textContent = lang === "ko" ? `전체 ${num}곡 ›` : (lang === "en" ? `All ${num} ›` : `全 ${num}曲 ›`);
                } else if (raw.includes("进入双人耳语聊天室")) {
                    el.textContent = raw.replace("进入双人耳语聊天室", lang === "ko" ? "듀오 채팅방 입장" : (lang === "en" ? "Enter Duo Chat" : "チャットルームへ"));
                } else if (raw.startsWith("已连线 (")) {
                    el.textContent = raw.replace("已连线", lang === "ko" ? "연결됨" : (lang === "en" ? "Connected" : "接続中"));
                }
            }
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ✒️ 核心 2：韩国高定极细线性 SVG 图标
    // ══════════════════════════════════════════════════════════════════════════
    const KR_SVG = {
        tabChar: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        tabPlaylist: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
        tabRoom: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        tabTheme: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        heartOutline: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        wavePlaying: `<svg viewBox="0 0 18 18" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="14" x2="4" y2="7"/><line x1="9" y1="14" x2="9" y2="4"/><line x1="14" y1="14" x2="14" y2="9"/></svg>`,
        plusCam: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
        globe: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🔍 核心 3：100% 必出真实好友头像 & 真实酒馆 Char 头像抓取引擎！
    // 同时读取：1. 真实联机好友库 (FRIENDS_DB_KEY)  2. 当前联机伴侣 (savedFriendProfile)  3. 酒馆真实 Char 绝对路径
    // ══════════════════════════════════════════════════════════════════════════
    function loadSavedRealChars() {
        try {
            const arr = JSON.parse(localStorage.getItem(REAL_CHAR_KEY) || "[]");
            if (Array.isArray(arr)) return arr.filter((x) => x && x.ava && !x.ava.startsWith("data:image/svg+xml"));
        } catch (e) {}
        return [];
    }
    function saveRealChars(arr) {
        try {
            const clean = arr.filter((x) => x && x.ava && !x.ava.startsWith("data:image/svg+xml")).slice(0, 30);
            localStorage.setItem(REAL_CHAR_KEY, JSON.stringify(clean));
        } catch (e) {}
    }

    function harvestAllRealFriendsAndChars() {
        try {
            const list = loadSavedRealChars();
            let updated = false;

            const addRealPortrait = (name, avatarUrl, isTop = false) => {
                if (!name || typeof name !== "string") return;
                const cleanName = name.trim();
                if (!cleanName || cleanName === "System" || cleanName === "系统" || cleanName === "User" || cleanName === "未连线好友" || cleanName === "等待好友") return;
                if (!avatarUrl || typeof avatarUrl !== "string") return;
                if (avatarUrl.includes("user-default") || avatarUrl.includes("img/ai4.png") || avatarUrl.startsWith("data:image/svg+xml")) return;

                // 将相对路径统一转换为完整绝对 URL，防止在任何子容器下裂图！
                let fullUrl = avatarUrl;
                if (avatarUrl.startsWith("/")) {
                    fullUrl = win.location.origin + avatarUrl;
                }

                const idx = list.findIndex((c) => c.name === cleanName);
                const hashNum = cleanName.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
                const countStr = `${((hashNum % 85) + 9.2).toFixed(1)}w`;

                const entry = {
                    name: cleanName,
                    ava: fullUrl,
                    likes: idx !== -1 ? list[idx].likes : countStr,
                    pinned: isTop || (idx !== -1 ? Boolean(list[idx].pinned) : false)
                };

                if (idx !== -1) {
                    if (list[idx].ava !== fullUrl || (isTop && idx !== 0)) {
                        list.splice(idx, 1); list.unshift(entry); updated = true;
                    }
                } else {
                    if (isTop) list.unshift(entry); else list.push(entry);
                    updated = true;
                }
            };

            // 1. 优先抓取你在房间里连上线的【真实联机好友头像】！
            try {
                const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
                if (ls.savedFriendProfile && ls.savedFriendProfile.name && ls.savedFriendProfile.ava) {
                    addRealPortrait(ls.savedFriendProfile.name, ls.savedFriendProfile.ava, true);
                    // 实时把真实好友头像刷进首页与聊天顶栏，确保 100% 显示出来！
                    if (!ls.savedFriendProfile.ava.startsWith("data:image/svg+xml")) {
                        doc.querySelectorAll(".lt25-friend-ava-sync, .lt24-friend-ava-sync, .lt23-friend-ava-sync").forEach((im) => {
                            if (im.src !== ls.savedFriendProfile.ava) im.src = ls.savedFriendProfile.ava;
                            im.style.opacity = "1";
                        });
                    }
                }
                const savedFriends = JSON.parse(localStorage.getItem(FRIENDS_DB_KEY) || "[]");
                if (Array.isArray(savedFriends)) {
                    savedFriends.forEach((f) => {
                        if (f && f.name && f.ava) addRealPortrait(f.name, f.ava, Boolean(f.isSpecial));
                    });
                }
            } catch (e) {}

            // 2. 从当前酒馆聊天消息 DOM 抓取正在聊的真实 Char 头像 (img.src 自带完整 http 域名路径！)
            const chatMes = doc.querySelectorAll("#chat .mes[is_user='false']");
            for (let i = chatMes.length - 1; i >= Math.max(0, chatMes.length - 12); i--) {
                const m = chatMes[i];
                const nm = m.getAttribute("ch_name") || m.querySelector(".name_text")?.textContent?.trim();
                const im = m.querySelector(".avatar img")?.src;
                if (nm && im) addRealPortrait(nm, im, i === chatMes.length - 1);
            }

            // 3. 从酒馆角色面板 DOM 抓取所有已渲染的角色真实 img.src
            doc.querySelectorAll(".character_select, .avatar").forEach((el) => {
                const nm = el.querySelector(".ch_name, .character_name")?.textContent?.trim() || el.getAttribute("title") || el.getAttribute("ch_name");
                const im = (el.tagName === "IMG" ? el.src : el.querySelector("img")?.src);
                if (nm && im) addRealPortrait(nm, im, false);
            });

            // 4. 从 SillyTavern 官方 Context 提取
            const ctx = win.SillyTavern?.getContext?.();
            if (ctx && Array.isArray(ctx.characters)) {
                const sorted = [...ctx.characters]
                    .filter((c) => c && c.name && c.avatar)
                    .sort((a, b) => (Number(b.date_last_chat) || 0) - (Number(a.date_last_chat) || 0));
                sorted.slice(0, 18).forEach((ch) => {
                    const thumbUrl = typeof win.getThumbnailUrl === "function"
                        ? win.getThumbnailUrl("avatar", ch.avatar)
                        : `${win.location.origin}/characters/${encodeURIComponent(ch.avatar)}`;
                    addRealPortrait(ch.name, thumbUrl, ch.name === ctx.name2);
                });
            }

            if (updated) saveRealChars(list);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心 4：解决「界面太挤」的呼吸感宽松留白 CSS + 零残留 Tab 切换
    // ══════════════════════════════════════════════════════════════════════════
    const airStyle = doc.createElement("style");
    airStyle.id = "st-lt-air-ui-patch";
    airStyle.textContent = `
        #st-lt-overlay {
            --lt-bg-main: #FFFFFF !important;
            --lt-bg-sub:  #F7F8FA !important;
            --lt-bg-soft: #F2F4F7 !important;
            --lt-border:  transparent !important;
            --lt-text-main: #262C36 !important;
            --lt-text-sub:  #8B95A1 !important;
            --lt-accent-bg: #3B424F !important;
        }

        /* 剥离厚重边框 */
        #st-lt-overlay .lt25-app, #st-lt-overlay .lt25-header-wrap, #st-lt-overlay .lt25-back-btn,
        #st-lt-overlay .lt25-quit-btn, #st-lt-overlay .lt25-search-bar, #st-lt-overlay .lt25-search-go,
        #st-lt-overlay .lt25-duo-hero, #st-lt-overlay .lt25-pl-cov, #st-lt-overlay .lt25-track-item,
        #st-lt-overlay .lt25-track-cov, #st-lt-overlay .lt25-kakao-top, #st-lt-overlay .lt25-bubble,
        #st-lt-overlay .lt25-kakao-bottom, #st-lt-overlay .lt25-x-banner, #st-lt-overlay .lt25-btn-soft,
        #st-lt-overlay .lt25-footer, #st-lt-overlay .lt25-sleek-bar, #st-lt-overlay .lt25-sb-cov,
        #st-lt-overlay input, #st-lt-overlay span[style*="border"], #st-lt-overlay div[style*="border"] {
            border-color: transparent !important;
            box-shadow: none !important;
        }

        /* 🔥 解决「好多地方好挤」：全面加大全局模块间距、内边距与行距，营造韩国杂志呼吸感！ */
        #st-lt-overlay .lt25-scroll-body:not(.duo-mode) {
            padding: 16px 18px 24px 18px !important;
            gap: 18px !important;
        }
        #st-lt-overlay .lt25-header-wrap {
            padding: 10px 18px 12px 18px !important;
            border-bottom: 1px solid #F2F4F7 !important;
        }
        #st-lt-overlay .lt25-duo-hero {
            background: #F7F8FA !important;
            border-radius: 22px !important;
            padding: 18px 20px !important;
        }
        #st-lt-overlay .lt25-track-item {
            padding: 10px 8px !important;
            margin-bottom: 4px !important;
            border-radius: 14px !important;
        }
        #st-lt-overlay .lt25-x-hero {
            height: 156px !important;
            min-height: 156px !important;
            margin-bottom: 4px !important;
        }
        #st-lt-overlay .lt25-x-banner {
            height: 112px !important;
            border-radius: 18px !important;
        }
        #st-lt-overlay .lt25-x-ava-wrap {
            top: 72px !important;
            left: 18px !important;
            width: 80px !important;
            height: 80px !important;
            padding: 4px !important;
        }
        #st-lt-overlay .lt25-x-actions {
            top: 120px !important;
            right: 4px !important;
            gap: 8px !important;
        }

        #st-lt-overlay .lt25-back-btn, #st-lt-overlay .lt25-quit-btn, #st-lt-overlay .lt25-btn-soft {
            background: #F4F5F8 !important; color: #3B424F !important; border: none !important;
            border-radius: 999px !important; font-weight: 600 !important; padding: 0 13px !important;
        }

        /* 4 栏独立线性 SVG 图标 Tab 栏（上下留出呼吸间距，绝不贴死！） */
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs {
            display: grid !important;
            grid-template-columns: repeat(4, 1fr) !important;
            border-top: 1px solid #F4F5F7 !important;
            border-bottom: 1px solid #F0F2F5 !important;
            margin: 4px 0 6px 0 !important;
            padding: 2px 0 !important;
            background: #FFFFFF !important;
        }
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs .lt25-ptab {
            height: 42px !important; padding: 0 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            font-size: 11.5px !important; font-weight: 600 !important; color: #9AA3AE !important;
            cursor: pointer !important; position: relative !important;
        }
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs .lt25-ptab.on {
            color: #262C36 !important; font-weight: 800 !important;
        }
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs .lt25-ptab.on::after {
            content: "" !important; position: absolute !important;
            left: 20% !important; right: 20% !important; bottom: -2px !important;
            height: 2.5px !important; background: #262C36 !important; border-radius: 2px !important;
        }

        /* 🎬 3列直角长方形 (3:4 竖屏) 真实好友/Char 画报墙（仅在「喜欢」Tab 下显示！） */
        #lt-kr-reels-pane {
            display: none !important;
            flex-direction: column !important;
            margin: 0 -12px !important;
        }
        #lt-kr-reels-pane.show-reels {
            display: flex !important;
        }
        #lt-kr-reels-grid {
            display: grid !important;
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 2.5px !important;
            background: #FFFFFF !important;
            border-radius: 8px !important;
            overflow: hidden !important;
        }
        .lt-reel-cell {
            position: relative !important; width: 100% !important;
            aspect-ratio: 3 / 4.1 !important;
            background: #F4F5F7 !important; border-radius: 2px !important;
            overflow: hidden !important; cursor: pointer !important; user-select: none !important;
        }
        .lt-reel-cell img.lt-reel-img {
            width: 100% !important; height: 100% !important;
            object-fit: cover !important; object-position: center top !important;
            display: block !important; border-radius: 0px !important;
            transition: transform 0.25s ease !important;
        }
        .lt-reel-cell:active img.lt-reel-img { transform: scale(1.03) !important; }

        .lt-reel-bottom {
            position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
            height: 38% !important;
            background: linear-gradient(to top, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0.14) 55%, transparent 100%) !important;
            padding: 7px 8px !important; display: flex !important; flex-direction: column !important;
            justify-content: flex-end !important; gap: 2px !important; pointer-events: none !important;
        }
        .lt-reel-charname {
            font-size: 11px !important; font-weight: 700 !important; color: #FFFFFF !important;
            overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
        }
        .lt-reel-stat {
            display: flex !important; align-items: center !important; gap: 4px !important;
            font-size: 10px !important; font-weight: 700 !important; color: #FFFFFF !important;
        }
        .lt-reel-badge {
            position: absolute !important; left: 6px !important; top: 6px !important;
            background: rgba(255, 255, 255, 0.92) !important; color: #262C36 !important;
            font-size: 9px !important; font-weight: 800 !important; padding: 2px 6px !important;
            border-radius: 4px !important; display: inline-flex !important; align-items: center !important; gap: 3px !important;
            pointer-events: none !important;
        }
        .lt-reel-del {
            position: absolute !important; right: 4px !important; top: 4px !important;
            width: 18px !important; height: 18px !important; color: rgba(255, 255, 255, 0.85) !important;
            font-size: 12px !important; display: flex !important; align-items: center !important; justify-content: center !important;
            z-index: 5 !important; opacity: 0; transition: opacity 0.15s ease !important;
        }
        .lt-reel-cell:hover .lt-reel-del { opacity: 1 !important; }

        /* 调色栏内的 4 国语言切换卡片 */
        #lt-lang-box {
            background: #F7F8FA !important;
            border-radius: 16px !important;
            padding: 14px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
            margin-top: 6px !important;
        }
        .lt-lang-chip {
            flex: 1 !important; height: 34px !important; border-radius: 10px !important;
            background: #FFFFFF !important; color: #4E5968 !important;
            font-size: 11.5px !important; font-weight: 600 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        .lt-lang-chip.on {
            background: #3B424F !important; color: #FFFFFF !important; font-weight: 800 !important;
        }
    `;
    doc.head.appendChild(airStyle);

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心 5：单独一栏控制 + 真实好友圆头像圈自动移入「联机」Tab
    // ══════════════════════════════════════════════════════════════════════════
    let currentTabKey = "chars";

    function buildReelsWallHtml() {
        const chars = loadSavedRealChars();
        const dict = I18N[getLang()] || I18N.zh;

        const cellsHtml = chars.map((ch, idx) => `
            <div class="lt-reel-cell" data-reelidx="${idx}" title="点击让「${ch.name}」陪你一起听歌">
                <img class="lt-reel-img" src="${ch.ava}" referrerpolicy="no-referrer" />
                ${idx === 0 || ch.pinned
                    ? `<span class="lt-reel-badge">${KR_SVG.wavePlaying}<span>${dict.playingBadge}</span></span>`
                    : ""
                }
                <span class="lt-reel-del" data-reeldel="${idx}">×</span>
                <div class="lt-reel-bottom">
                    <div class="lt-reel-charname">${ch.name.replace(/</g, "&lt;")}</div>
                    <div class="lt-reel-stat">
                        ${KR_SVG.heartOutline}
                        <span>${ch.likes || "52.0w"}</span>
                    </div>
                </div>
            </div>
        `).join("");

        const addCellHtml = `
            <label class="lt-reel-cell" style="display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:8px!important;background:#F8F9FB!important;color:#8B95A1!important;cursor:pointer!important;">
                <div style="width:36px;height:36px;border-radius:50%;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#3B424F;">
                    ${KR_SVG.plusCam}
                </div>
                <span style="font-size:11px;font-weight:700;color:#6E7785;">${dict.importChar}</span>
                <input type="file" id="lt-reel-add-inp" accept="image/*" style="display:none;" />
            </label>
        `;

        return `<div id="lt-kr-reels-grid">${cellsHtml}${addCellHtml}</div>`;
    }

    function bindReelsEvents(pane) {
        if (!pane) return;
        pane.innerHTML = buildReelsWallHtml();

        pane.querySelectorAll("[data-reelidx]").forEach((cell) => {
            cell.onclick = (e) => {
                if (e.target.hasAttribute("data-reeldel")) return;
                const idx = Number(cell.getAttribute("data-reelidx"));
                const list = loadSavedRealChars();
                const picked = list[idx];
                if (!picked) return;

                list.forEach((x) => { x.pinned = false; });
                list.splice(idx, 1);
                picked.pinned = true;
                list.unshift(picked);
                saveRealChars(list);

                try {
                    const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
                    ls.savedFriendProfile = { name: picked.name, ava: picked.ava, online: true };
                    localStorage.setItem(LISTEN_STORE_KEY, JSON.stringify(ls));
                } catch (err) {}

                doc.querySelectorAll(".lt25-friend-ava-sync, .lt24-friend-ava-sync, .lt23-friend-ava-sync").forEach((im) => { im.src = picked.ava; im.style.opacity = "1"; });
                doc.querySelectorAll(".lt25-friend-name-sync, .lt24-friend-name-sync, .lt23-friend-name-sync").forEach((nm) => { nm.textContent = picked.name; });

                const toast = doc.getElementById("st-lt-msg-toast");
                if (toast) {
                    toast.innerHTML = `<div style="font-size:12px;font-weight:800;color:#262C36;width:100%;text-align:center;">🤍 已切换「${picked.name}」陪你一起听歌</div>`;
                    toast.classList.add("show");
                    setTimeout(() => toast.classList.remove("show"), 2400);
                }
                bindReelsEvents(pane);
            };
        });

        pane.querySelectorAll("[data-reeldel]").forEach((delBtn) => {
            delBtn.onclick = (e) => {
                e.stopPropagation();
                const idx = Number(delBtn.getAttribute("data-reeldel"));
                const list = loadSavedRealChars();
                list.splice(idx, 1);
                saveRealChars(list);
                bindReelsEvents(pane);
            };
        });

        doc.getElementById("lt-reel-add-inp")?.addEventListener("change", (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const cName = prompt("输入这位好友或 Char 的名字：", "心动伴侣") || "心动伴侣";
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = doc.createElement("canvas");
                    canvas.width = 360; canvas.height = 480;
                    const ctx = canvas.getContext("2d");
                    const scale = Math.max(360 / img.width, 480 / img.height);
                    const sw = 360 / scale, sh = 480 / scale;
                    const sx = (img.width - sw) / 2, sy = Math.max(0, (img.height - sh) * 0.22);
                    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 360, 480);

                    const list = loadSavedRealChars();
                    list.forEach((x) => { x.pinned = false; });
                    list.unshift({ name: cName.trim(), ava: canvas.toDataURL("image/jpeg", 0.90), likes: "99.9w", pinned: true });
                    saveRealChars(list);
                    bindReelsEvents(pane);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(f);
        });
    }

    function injectLanguageSwitcherInThemeTab(origContent) {
        if (!origContent || currentTabKey !== "theme") return;
        if (doc.getElementById("lt-lang-box")) return;

        const curL = getLang();
        const dict = I18N[curL] || I18N.zh;
        const langBox = doc.createElement("div");
        langBox.id = "lt-lang-box";
        langBox.innerHTML = `
            <div style="display:flex;align-items:center;gap:7px;">
                ${KR_SVG.globe}
                <div>
                    <div style="font-size:12.5px;font-weight:800;color:#262C36;">${dict.langTitle}</div>
                    <div style="font-size:10.5px;color:#8B95A1;margin-top:2px;">${dict.langSub}</div>
                </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
                <div class="lt-lang-chip ${curL === "zh" ? "on" : ""}" data-setlang="zh">简体中文</div>
                <div class="lt-lang-chip ${curL === "ko" ? "on" : ""}" data-setlang="ko">한국어</div>
                <div class="lt-lang-chip ${curL === "en" ? "on" : ""}" data-setlang="en">English</div>
                <div class="lt-lang-chip ${curL === "ja" ? "on" : ""}" data-setlang="ja">日本語</div>
            </div>
        `;
        origContent.appendChild(langBox);

        langBox.querySelectorAll("[data-setlang]").forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                setLang(btn.getAttribute("data-setlang"));
                const activePtab = doc.querySelector(".lt25-prof-tabs [data-ptab='theme']");
                if (activePtab) activePtab.click();
            };
        });
    }

    function mountKoreanReelsAndLang() {
        const overlay = doc.getElementById("st-lt-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;

        harvestAllRealFriendsAndChars();
        applyGlobalLanguage();

        const profTabs = overlay.querySelector(".lt25-prof-tabs, .lt24-prof-tabs, .lt23-prof-tabs");
        if (!profTabs) return;

        if (!profTabs.classList.contains("kr-icon-tabs")) {
            profTabs.classList.add("kr-icon-tabs");
            const dict = I18N[getLang()] || I18N.zh;

            const pPl = profTabs.querySelector("[data-ptab='playlists']");
            const pRm = profTabs.querySelector("[data-ptab='room']");
            const pTh = profTabs.querySelector("[data-ptab='theme']");
            if (pPl) pPl.innerHTML = `${KR_SVG.tabPlaylist}<span>${dict.ptabPl}</span>`;
            if (pRm) pRm.innerHTML = `${KR_SVG.tabRoom}<span>${dict.ptabRoom}</span>`;
            if (pTh) pTh.innerHTML = `${KR_SVG.tabTheme}<span>${dict.ptabTheme}</span>`;

            const charTab = doc.createElement("div");
            charTab.className = "lt25-ptab";
            charTab.id = "lt-kr-tab-chars";
            charTab.innerHTML = `${KR_SVG.tabChar}<span>${dict.ptabChar}</span>`;
            profTabs.insertBefore(charTab, profTabs.firstChild);

            profTabs.querySelectorAll("[data-ptab]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    currentTabKey = btn.getAttribute("data-ptab");
                }, true);
            });

            charTab.onclick = (e) => {
                e.stopPropagation();
                currentTabKey = "chars";
                syncTabContent(profTabs);
            };
        }

        syncTabContent(profTabs);
    }

    function syncTabContent(profTabs) {
        const charTab = doc.getElementById("lt-kr-tab-chars");
        const origContent = profTabs.nextElementSibling;
        if (!charTab || !origContent) return;

        // 上方那排真实联机好友圆头像：只在「联机 (room)」这一栏显示（方便你点好友头像进好友主页管理），在「喜欢/歌单/调色」栏全部收起不挤占空间！
        const topStoriesBlock = profTabs.previousElementSibling;
        if (topStoriesBlock && topStoriesBlock.querySelector(".lt25-ig-stories")) {
            topStoriesBlock.style.display = (currentTabKey === "room") ? "" : "none";
        }

        let reelsPane = doc.getElementById("lt-kr-reels-pane");
        if (!reelsPane) {
            reelsPane = doc.createElement("div");
            reelsPane.id = "lt-kr-reels-pane";
            profTabs.parentElement.appendChild(reelsPane);
            bindReelsEvents(reelsPane);
        }

        if (currentTabKey === "chars") {
            profTabs.querySelectorAll(".lt25-ptab").forEach((b) => b.classList.remove("on"));
            charTab.classList.add("on");
            if (origContent.id !== "lt-kr-reels-pane") origContent.style.display = "none";
            reelsPane.classList.add("show-reels");
        } else {
            charTab.classList.remove("on");
            reelsPane.classList.remove("show-reels");
            if (origContent.id !== "lt-kr-reels-pane") {
                origContent.style.display = "";
                if (currentTabKey === "theme") {
                    injectLanguageSwitcherInThemeTab(origContent);
                }
            }
        }
    }

    if (win.__smtDouyinWallTimer) clearInterval(win.__smtDouyinWallTimer);
    win.__smtDouyinWallTimer = setInterval(mountKoreanReelsAndLang, 260);
})();
// ==========================================================================
// 🎬🤍🌐 【一起听歌 · v12.7 根治「收到消息画面抖动/闪烁」+ MutationObserver零延迟同步 + 4栏物理隔离补丁】
// 📌 用法：把 listen.js 最末尾那段旧补丁删掉，直接换成这一段即可（100% 零报错、零抖动）！
// 核心修复：
// 1. 【根治收到消息画面抖动】：废除会导致图层跳动的 translateX(-50%) 位移动画与 nudge 震屏，改用 GPU 硬件加速定宽居中 (margin:0 auto) + MutationObserver 微秒级同步，收到消息 100% 稳如泰山！
// 2. 【根治 Char 列表串门与灰块粘连】：4栏严格物理隔离 + 白瓷按钮高光分层 + 中/韩/英/日 4国语言全量深度切换！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const REAL_CHAR_KEY = "st_sumoul_real_rectangular_chars_v4";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const FRIENDS_DB_KEY = "st_sumoul_friends_list_v19";
    const LANG_STORE_KEY = "st_sumoul_listen_lang_v2";

    if (win.__smtDouyinWallTimer) clearInterval(win.__smtDouyinWallTimer);
    if (win.__smtAntiShakeObserver) { try { win.__smtAntiShakeObserver.disconnect(); } catch (e) {} }
    ["lt-douyin-char-section", "lt-sq-char-pane", "lt-kr-reels-pane", "lt-lang-box", "st-lt-air-ui-patch"].forEach((id) => {
        doc.getElementById(id)?.remove();
    });

    function getLang() {
        try { return localStorage.getItem(LANG_STORE_KEY) || "zh"; } catch (e) { return "zh"; }
    }
    function setLang(l) {
        try { localStorage.setItem(LANG_STORE_KEY, l); } catch (e) {}
    }

    const I18N = {
        zh: {
            navHome: "首页推荐", navDuo: "一起听", navList: "歌单", navUser: "个人主页",
            topClose: "收起", topQuit: "关浮窗",
            ptabChar: "喜欢", ptabPl: "歌单", ptabRoom: "联机", ptabTheme: "调色",
            editProf: "编辑资料", changeAva: "换超清头像",
            playingBadge: "陪听中", importChar: "添加画报",
            langTitle: "多语言切换 · LANGUAGE", langSub: "实时切换全软件界面与提示语"
        },
        ko: {
            navHome: "홈 추천", navDuo: "같이 듣기", navList: "보관함", navUser: "프로필",
            topClose: "접기", topQuit: "종료",
            ptabChar: "좋아요", ptabPl: "플레이리스트", ptabRoom: "방 연결", ptabTheme: "테마/언어",
            editProf: "프로필 편집", changeAva: "고화질 프사",
            playingBadge: "함께 듣는 중", importChar: "화보 추가",
            langTitle: "언어 설정 · LANGUAGE", langSub: "앱 전체 표시 언어를 즉시 변경합니다"
        },
        en: {
            navHome: "Home", navDuo: "Listen Duo", navList: "Library", navUser: "Profile",
            topClose: "Hide", topQuit: "Quit",
            ptabChar: "Liked", ptabPl: "Playlists", ptabRoom: "Connect", ptabTheme: "Theme",
            editProf: "Edit Profile", changeAva: "HD Avatar",
            playingBadge: "Listening", importChar: "Add Photo",
            langTitle: "Language · 语言设置", langSub: "Switch full app interface language"
        },
        ja: {
            navHome: "ホーム", navDuo: "一緒に聴く", navList: "リスト", navUser: "マイページ",
            topClose: "閉じる", topQuit: "終了",
            ptabChar: "いいね", ptabPl: "プレイリスト", ptabRoom: "ルーム", ptabTheme: "テーマ",
            editProf: "プロフィール編集", changeAva: "高画質アイコン",
            playingBadge: "再生中", importChar: "写真追加",
            langTitle: "言語設定 · LANGUAGE", langSub: "アプリ全体の表示言語を切り替えます"
        }
    };

    const DICT_MAP = {
        ko: {
            "发现音乐": "뮤직 디스커버", "双人一起听": "둘이서 같이 듣기", "我的歌单": "내 플레이리스트", "个人主页": "마이 프로필",
            "官方推荐歌单": "공식 추천 플레이리스트", "轻触即刻导入": "터치하여 바로 가져오기", "为你推荐单曲": "오늘의 추천 트랙",
            "搜索": "검색", "搜全网": "전체 검색", "点播": "재생", "一键全量解锁": "전곡 VIP 잠금해제",
            "拍一拍": "콕 찌르기", "歌词": "가사 보기", "收起": "접기", "退房": "방 나가기",
            "进入房间": "방 입장하기", "退出房间": "연결 끊기", "✓ 已退出": "✓ 연결 해제됨",
            "同步": "동기화", "保存VIP": "VIP 저장", "恢复默认": "기본값 복원", "载入": "불러오기",
            "双人跨手机联机房间": "실시간 듀오 방 연결", "绑定网易云 UID / 导入歌单": "넷이즈 UID 및 플레이리스트 연동",
            "自定义主题色 & 聊天气泡色": "커스텀 테마 & 말풍선 컬러", "点击右侧色块自由调配": "오른쪽 컬러칩을 눌러 원하는 색상을 선택하세요",
            "纯白雾灰": "스노우 화이트", "首尔燕麦": "서울 오트밀", "圣水冷银": "성수 실버", "弘大雾粉": "홍대 블러쉬", "济州灰绿": "제주 세이지",
            "云村热歌榜": "인기 차트 TOP", "实时热门单曲": "실시간 인기곡", "全网飙升榜": "급상승 차트", "今日飙升最快": "오늘의 급상승",
            "首尔白昼电台": "서울 데일리 라디오", "汉南洞咖啡厅": "한남동 카페 감성", "新歌首发榜": "신곡 차트", "最新上架单曲": "최신 발매곡",
            "这首前奏好听": "전주가 너무 좋다", "把耳机戴稳": "이어폰 꼭 끼고 있어", "下一首你点": "다음 곡은 네가 골라", "专心听歌": "노래에 집중해봐",
            "全曲": "전곡", "未连线好友": "연결 대기중", "🟢 在线共听中": "🟢 함께 듣는 중", "🌙 后台听歌中": "🌙 백그라운드 재생중",
            "⚪ 对方未在线": "⚪ 오프라인", "⚪ 已退出房间": "⚪ 방 나감", "添加好友": "친구 추가",
            "返回我的主页": "프로필로 돌아가기", "修改备注/头像": "메모/프사 변경", "🔔 呼叫TA共听": "🔔 같이 듣기 호출",
            "设为特别关注": "특별 관심 등록", "已设为特别关注": "특별 관심 친구", "删除该好友": "친구 삭제"
        },
        en: {
            "发现音乐": "Discover Music", "双人一起听": "Listen Together", "我的歌单": "My Library", "个人主页": "My Profile",
            "官方推荐歌单": "Curated Playlists", "轻触即刻导入": "Tap to import", "为你推荐单曲": "Recommended For You",
            "搜索": "Search", "搜全网": "Global", "点播": "Play", "一键全量解锁": "Unlock All Tracks",
            "拍一拍": "Nudge", "歌词": "Lyrics", "收起": "Hide", "退房": "Leave",
            "进入房间": "Join Room", "退出房间": "Disconnect", "✓ 已退出": "✓ Disconnected",
            "同步": "Sync", "保存VIP": "Save VIP", "恢复默认": "Reset", "载入": "Load",
            "双人跨手机联机房间": "Multiplayer Duo Room", "绑定网易云 UID / 导入歌单": "NetEase UID & Playlist Sync",
            "自定义主题色 & 聊天气泡色": "Custom Theme & Bubble Color", "点击右侧色块自由调配": "Tap swatch on the right to pick any color",
            "纯白雾灰": "Snow White", "首尔燕麦": "Seoul Oat", "圣水冷银": "Cold Silver", "弘大雾粉": "Misty Blush", "济州灰绿": "Jeju Sage",
            "云村热歌榜": "Hot Tracks", "实时热门单曲": "Trending Now", "全网飙升榜": "Top Rising", "今日飙升最快": "Fastest Rising",
            "首尔白昼电台": "Seoul Day FM", "汉南洞咖啡厅": "Hannam Cafe Vibes", "新歌首发榜": "New Releases", "最新上架单曲": "Fresh Singles",
            "这首前奏好听": "Love this intro", "把耳机戴稳": "Keep earbuds on", "下一首你点": "Your turn next", "专心听歌": "Focus on the music",
            "全曲": "FULL", "未连线好友": "No Partner", "🟢 在线共听中": "🟢 Online Together", "🌙 后台听歌中": "🌙 Background",
            "⚪ 对方未在线": "⚪ Partner Offline", "⚪ 已退出房间": "⚪ Room Left", "添加好友": "Add Friend",
            "返回我的主页": "Back to Profile", "修改备注/头像": "Edit Info", "🔔 呼叫TA共听": "🔔 Invite Now",
            "设为特别关注": "Star Friend", "已设为特别关注": "Starred ★", "删除该好友": "Remove Friend"
        },
        ja: {
            "发现音乐": "音楽を見つける", "双人一起听": "二人で聴く", "我的歌单": "マイプレイリスト", "个人主页": "マイプロフィール",
            "官方推荐歌单": "おすすめプレイリスト", "轻触即刻导入": "タップして読み込む", "为你推荐单曲": "おすすめトラック",
            "搜索": "検索", "搜全网": "全体検索", "点播": "再生", "一键全量解锁": "全曲ロック解除",
            "拍一拍": "つつく", "歌词": "歌詞", "收起": "閉じる", "退房": "退室",
            "进入房间": "ルームに入る", "退出房间": "退室する", "✓ 已退出": "✓ 退室済み",
            "同步": "同期", "保存VIP": "VIP保存", "恢复默认": "リセット", "载入": "読込",
            "双人跨手机联机房间": "オンラインペアリングルーム", "绑定网易云 UID / 导入歌单": "NetEase UID・リスト連携",
            "自定义主题色 & 聊天气泡色": "カスタムテーマ＆吹き出し色", "点击右侧色块自由调配": "右のカラーをタップして自由に変更",
            "纯白雾灰": "スノーホワイト", "首尔燕麦": "オートミール", "圣水冷银": "クールシルバー", "弘大雾粉": "ミスティピンク", "济州灰绿": "セージグリーン",
            "云村热歌榜": "人気ランキング", "实时热门单曲": "リアルタイム人気", "全网飙升榜": "急上昇チャート", "今日飙升最快": "今日の急上昇",
            "首尔白昼电台": "ソウルFM", "汉南洞咖啡厅": "カフェBGM", "新歌首发榜": "新曲チャート", "最新上架单曲": "最新リリース",
            "这首前奏好听": "イントロ最高", "把耳机戴稳": "イヤホン外さないで", "下一首你点": "次は選んでね", "专心听歌": "一緒に聴こう",
            "全曲": "フル", "未连线好友": "未接続", "🟢 在线共听中": "🟢 オンライン共聴中", "🌙 后台听歌中": "🌙 バックグラウンド",
            "⚪ 对方未在线": "⚪ オフライン", "⚪ 已退出房间": "⚪ 退室済み", "添加好友": "友達追加"
        }
    };

    function applyGlobalLanguage() {
        const overlay = doc.getElementById("st-lt-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;
        const lang = getLang();
        const dict = I18N[lang] || I18N.zh;

        const navH = overlay.querySelector("[data-nav='home'] span:last-child"); if (navH) navH.textContent = dict.navHome;
        const navD = overlay.querySelector("[data-nav='duo'] span:nth-of-type(1)"); if (navD) navD.textContent = dict.navDuo;
        const navL = overlay.querySelector("[data-nav='library'] span:last-child");
        if (navL) { const m = navL.textContent.match(/\(\d+\)/); navL.textContent = `${dict.navList}${m ? m[0] : ""}`; }
        const navU = overlay.querySelector("[data-nav='profile'] span:last-child"); if (navU) navU.textContent = dict.navUser;

        const btnCloseSpan = overlay.querySelector("#lt25-btn-close span"); if (btnCloseSpan) btnCloseSpan.textContent = dict.topClose;
        const btnQuitSpan = overlay.querySelector("#lt25-top-quit span"); if (btnQuitSpan) btnQuitSpan.textContent = dict.topQuit;
        const editBtn = doc.getElementById("lt25-edit-prof"); if (editBtn) editBtn.textContent = dict.editProf;
        const avaLbl = overlay.querySelector(".lt25-x-actions label span"); if (avaLbl) avaLbl.textContent = dict.changeAva;

        const tChar = doc.querySelector("#lt-kr-tab-chars span"); if (tChar) tChar.textContent = dict.ptabChar;
        const tPl = overlay.querySelector("[data-ptab='playlists'] span"); if (tPl) tPl.textContent = dict.ptabPl;
        const tRm = overlay.querySelector("[data-ptab='room'] span"); if (tRm) tRm.textContent = dict.ptabRoom;
        const tTh = overlay.querySelector("[data-ptab='theme'] span"); if (tTh) tTh.textContent = dict.ptabTheme;

        if (lang === "zh") return;
        const mapObj = DICT_MAP[lang] || DICT_MAP.ko;

        overlay.querySelectorAll("input[placeholder]").forEach((inp) => {
            const ph = inp.getAttribute("placeholder") || "";
            if (ph.includes("搜索全网")) inp.setAttribute("placeholder", lang === "ko" ? "곡명이나 아티스트를 검색하세요…" : (lang === "en" ? "Search songs or artists…" : "曲名やアーティストを検索…"));
            else if (ph.includes("发送消息")) inp.setAttribute("placeholder", lang === "ko" ? "메시지를 입력하세요…" : (lang === "en" ? "Send a message…" : "メッセージを入力…"));
            else if (ph.includes("筛选")) inp.setAttribute("placeholder", lang === "ko" ? "현재 플레이리스트 내 검색…" : (lang === "en" ? "Filter current playlist…" : "リスト内を検索…"));
            else if (ph.includes("UID")) inp.setAttribute("placeholder", lang === "ko" ? "넷이즈 UID 또는 플레이리스트 링크…" : (lang === "en" ? "Paste NetEase UID or playlist URL…" : "NetEase UIDまたはリンク…"));
            else if (ph.includes("Cookie")) inp.setAttribute("placeholder", lang === "ko" ? "선택사항: VIP 쿠키 (MUSIC_U)" : (lang === "en" ? "Optional: VIP Cookie (MUSIC_U)" : "任意: VIP Cookie (MUSIC_U)"));
        });

        overlay.querySelectorAll("span, div, button").forEach((el) => {
            if (el.children.length === 0 && el.textContent) {
                const raw = el.textContent.trim();
                if (mapObj[raw]) {
                    el.textContent = mapObj[raw];
                } else if (raw.startsWith("全部 ") && raw.endsWith(" 首 ›")) {
                    const num = raw.replace(/\D/g, "");
                    el.textContent = lang === "ko" ? `전체 ${num}곡 ›` : (lang === "en" ? `All ${num} ›` : `全 ${num}曲 ›`);
                } else if (raw.includes("进入双人耳语聊天室")) {
                    el.textContent = raw.replace("进入双人耳语聊天室", lang === "ko" ? "듀오 채팅방 입장" : (lang === "en" ? "Enter Duo Chat" : "チャットルームへ"));
                } else if (raw.startsWith("已连线 (")) {
                    el.textContent = raw.replace("已连线", lang === "ko" ? "연결됨" : (lang === "en" ? "Connected" : "接続中"));
                }
            }
        });
    }

    const KR_SVG = {
        tabChar: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        tabPlaylist: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
        tabRoom: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        tabTheme: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        heartOutline: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        wavePlaying: `<svg viewBox="0 0 18 18" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="14" x2="4" y2="7"/><line x1="9" y1="14" x2="9" y2="4"/><line x1="14" y1="14" x2="14" y2="9"/></svg>`,
        plusCam: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
        globe: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
    };

    function loadSavedRealChars() {
        try {
            const arr = JSON.parse(localStorage.getItem(REAL_CHAR_KEY) || "[]");
            if (Array.isArray(arr)) return arr.filter((x) => x && x.ava && !x.ava.startsWith("data:image/svg+xml"));
        } catch (e) {}
        return [];
    }
    function saveRealChars(arr) {
        try {
            const clean = arr.filter((x) => x && x.ava && !x.ava.startsWith("data:image/svg+xml")).slice(0, 30);
            localStorage.setItem(REAL_CHAR_KEY, JSON.stringify(clean));
        } catch (e) {}
    }

    function harvestAllRealFriendsAndChars() {
        try {
            const list = loadSavedRealChars();
            let updated = false;

            const addRealPortrait = (name, avatarUrl, isTop = false) => {
                if (!name || typeof name !== "string") return;
                const cleanName = name.trim();
                if (!cleanName || cleanName === "System" || cleanName === "系统" || cleanName === "User" || cleanName === "未连线好友" || cleanName === "等待好友") return;
                if (!avatarUrl || typeof avatarUrl !== "string") return;
                if (avatarUrl.includes("user-default") || avatarUrl.includes("img/ai4.png") || avatarUrl.startsWith("data:image/svg+xml")) return;

                let fullUrl = avatarUrl;
                if (avatarUrl.startsWith("/")) fullUrl = win.location.origin + avatarUrl;

                const idx = list.findIndex((c) => c.name === cleanName);
                const hashNum = cleanName.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
                const countStr = `${((hashNum % 85) + 9.2).toFixed(1)}w`;

                const entry = {
                    name: cleanName,
                    ava: fullUrl,
                    likes: idx !== -1 ? list[idx].likes : countStr,
                    pinned: isTop || (idx !== -1 ? Boolean(list[idx].pinned) : false)
                };

                if (idx !== -1) {
                    if (list[idx].ava !== fullUrl || (isTop && idx !== 0)) {
                        list.splice(idx, 1); list.unshift(entry); updated = true;
                    }
                } else {
                    if (isTop) list.unshift(entry); else list.push(entry);
                    updated = true;
                }
            };

            try {
                const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
                if (ls.savedFriendProfile && ls.savedFriendProfile.name && ls.savedFriendProfile.ava) {
                    addRealPortrait(ls.savedFriendProfile.name, ls.savedFriendProfile.ava, true);
                    if (!ls.savedFriendProfile.ava.startsWith("data:image/svg+xml")) {
                        doc.querySelectorAll(".lt25-friend-ava-sync, .lt24-friend-ava-sync, .lt23-friend-ava-sync").forEach((im) => {
                            if (im.src !== ls.savedFriendProfile.ava) im.src = ls.savedFriendProfile.ava;
                            im.style.opacity = "1";
                        });
                    }
                }
                const savedFriends = JSON.parse(localStorage.getItem(FRIENDS_DB_KEY) || "[]");
                if (Array.isArray(savedFriends)) {
                    savedFriends.forEach((f) => {
                        if (f && f.name && f.ava) addRealPortrait(f.name, f.ava, Boolean(f.isSpecial));
                    });
                }
            } catch (e) {}

            const chatMes = doc.querySelectorAll("#chat .mes[is_user='false']");
            for (let i = chatMes.length - 1; i >= Math.max(0, chatMes.length - 12); i--) {
                const m = chatMes[i];
                const nm = m.getAttribute("ch_name") || m.querySelector(".name_text")?.textContent?.trim();
                const im = m.querySelector(".avatar img")?.src;
                if (nm && im) addRealPortrait(nm, im, i === chatMes.length - 1);
            }

            doc.querySelectorAll(".character_select, .avatar").forEach((el) => {
                const nm = el.querySelector(".ch_name, .character_name")?.textContent?.trim() || el.getAttribute("title") || el.getAttribute("ch_name");
                const im = (el.tagName === "IMG" ? el.src : el.querySelector("img")?.src);
                if (nm && im) addRealPortrait(nm, im, false);
            });

            const ctx = win.SillyTavern?.getContext?.();
            if (ctx && Array.isArray(ctx.characters)) {
                const sorted = [...ctx.characters]
                    .filter((c) => c && c.name && c.avatar)
                    .sort((a, b) => (Number(b.date_last_chat) || 0) - (Number(a.date_last_chat) || 0));
                sorted.slice(0, 18).forEach((ch) => {
                    const thumbUrl = typeof win.getThumbnailUrl === "function"
                        ? win.getThumbnailUrl("avatar", ch.avatar)
                        : `${win.location.origin}/characters/${encodeURIComponent(ch.avatar)}`;
                    addRealPortrait(ch.name, thumbUrl, ch.name === ctx.name2);
                });
            }

            if (updated) saveRealChars(list);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心 CSS：根治收到消息画面抖动 + 4栏严格隔离 + 白瓷分层
    // ══════════════════════════════════════════════════════════════════════════
    const airStyle = doc.createElement("style");
    airStyle.id = "st-lt-air-ui-patch";
    airStyle.textContent = `
        @keyframes ltZeroShakeFade {
            0%   { opacity: 0; }
            100% { opacity: 1; }
        }

        /* 🔥 核心防抖 1：彻底锁死消息横幅的物理坐标，废除会导致 WebView 抖动的 left:50% + translateX(-50%) 位移动画！ */
        #st-lt-msg-toast {
            left: 0 !important;
            right: 0 !important;
            margin: 0 auto !important;
            transform: translate3d(0, 0, 0) !important;
            animation: none !important;
            will-change: opacity !important;
            pointer-events: auto !important;
        }
        #st-lt-msg-toast.show {
            display: flex !important;
            animation: ltZeroShakeFade 0.16s ease-out forwards !important;
        }

        /* 🔥 核心防抖 2：禁用主窗口一切摇晃/震屏动画，锁死 GPU 硬件加速图层，杜绝任何重绘跳动！ */
        #st-lt-overlay,
        #st-lt-overlay .lt25-app,
        #st-lt-overlay .lt25-app.nudge-anim,
        #st-lt-overlay .lt25-scroll-body {
            animation: none !important;
            transform: translate3d(0, 0, 0) !important;
            backface-visibility: hidden !important;
            -webkit-backface-visibility: hidden !important;
        }

        #st-lt-overlay {
            --lt-bg-main: #FFFFFF !important;
            --lt-bg-sub:  #F5F6F9 !important;
            --lt-bg-soft: #EDF0F5 !important;
            --lt-border:  #EDF0F5 !important;
            --lt-text-main: #262C36 !important;
            --lt-text-sub:  #8B95A1 !important;
            --lt-accent-bg: #3B424F !important;
        }

        #st-lt-overlay .lt25-track-item,
        #st-lt-overlay .lt25-duo-hero,
        #st-lt-overlay .lt25-search-bar {
            border: none !important;
            box-shadow: none !important;
        }

        #st-lt-overlay .lt25-scroll-body:not(.duo-mode) {
            padding: 16px 18px 24px 18px !important;
            gap: 16px !important;
        }
        #st-lt-overlay .lt25-header-wrap {
            padding: 10px 18px 12px 18px !important;
            border-bottom: 1px solid #F2F4F7 !important;
        }
        #st-lt-overlay .lt25-duo-hero {
            background: #F6F7FA !important;
            border-radius: 20px !important;
            padding: 16px 18px !important;
        }
        #st-lt-overlay .lt25-x-hero {
            height: 154px !important;
            min-height: 154px !important;
        }
        #st-lt-overlay .lt25-x-banner {
            height: 110px !important;
            border-radius: 18px !important;
            border: none !important;
        }
        #st-lt-overlay .lt25-x-ava-wrap {
            top: 70px !important; left: 18px !important;
            width: 78px !important; height: 78px !important; padding: 4px !important;
        }
        #st-lt-overlay .lt25-x-actions {
            top: 118px !important; right: 4px !important; gap: 8px !important;
        }

        #st-lt-overlay .lt25-btn-soft {
            background: #FFFFFF !important;
            color: #3B424F !important;
            border: 1px solid #E4E7EE !important;
            border-radius: 10px !important;
            font-weight: 700 !important;
            padding: 0 12px !important;
        }
        #st-lt-overlay .lt25-btn-soft:active { background: #EEF0F5 !important; }

        #st-lt-overlay .lt25-back-btn,
        #st-lt-overlay .lt25-quit-btn {
            background: #F4F5F8 !important; color: #3B424F !important; border: none !important;
            border-radius: 999px !important; font-weight: 600 !important; padding: 0 12px !important;
        }

        #st-lt-overlay #lt25-room-inp,
        #st-lt-overlay #lt25-ne-inp,
        #st-lt-overlay #lt25-vip-ck {
            background: #FFFFFF !important;
            border: 1px solid #E4E7EE !important;
            border-radius: 10px !important;
        }
        #st-lt-overlay [data-tkey] {
            background: #FFFFFF !important;
            border: 1px solid #E6E9F0 !important;
            border-radius: 12px !important;
            padding: 10px 4px !important;
        }

        /* 4栏严格物理隔离 */
        #st-lt-overlay .lt25-prof-tabs + div:not(#lt-kr-reels-pane):not(.hide-orig-pane) {
            display: flex !important;
            flex-direction: column !important;
            gap: 16px !important;
            padding-top: 4px !important;
        }
        #st-lt-overlay .hide-orig-pane {
            display: none !important;
        }

        #st-lt-overlay .lt25-prof-tabs + div:not(#lt-kr-reels-pane) > div {
            background: #F6F7FA !important;
            border: 1px solid #EDF0F5 !important;
            border-radius: 18px !important;
            padding: 15px !important;
            gap: 11px !important;
        }
        #st-lt-overlay .lt25-prof-tabs + div:not(#lt-kr-reels-pane) > div[style*="grid-template-columns"] {
            background: transparent !important;
            border: none !important;
            padding: 2px 0 !important;
            gap: 8px !important;
        }

        #st-lt-overlay .lt25-kakao-room { background: #F5F6F9 !important; }
        #st-lt-overlay .lt25-bubble {
            background: #FFFFFF !important; color: #262C36 !important;
            border: 1px solid #EAECEF !important; border-radius: 4px 16px 16px 16px !important; padding: 9px 13px !important;
        }
        #st-lt-overlay .lt25-msg-row.me .lt25-bubble {
            background: #4E5968 !important; color: #FFFFFF !important;
            border: none !important; border-radius: 16px 4px 16px 16px !important;
        }
        #st-lt-overlay [data-qmsg] {
            background: #F5F6F9 !important; border: 1px solid #E6E9F0 !important;
            border-radius: 999px !important; padding: 4px 11px !important;
        }

        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs {
            display: grid !important;
            grid-template-columns: repeat(4, 1fr) !important;
            border-top: 1px solid #F2F4F7 !important;
            border-bottom: 1px solid #EBEEF2 !important;
            margin: 2px 0 4px 0 !important;
            padding: 0 !important;
            background: #FFFFFF !important;
        }
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs .lt25-ptab {
            height: 42px !important; padding: 0 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            font-size: 11.5px !important; font-weight: 600 !important; color: #9AA3AE !important;
            cursor: pointer !important; position: relative !important;
        }
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs .lt25-ptab.on {
            color: #262C36 !important; font-weight: 800 !important;
        }
        #st-lt-overlay .lt25-prof-tabs.kr-icon-tabs .lt25-ptab.on::after {
            content: "" !important; position: absolute !important;
            left: 20% !important; right: 20% !important; bottom: -1px !important;
            height: 2.5px !important; background: #262C36 !important; border-radius: 2px !important;
        }

        #lt-kr-reels-pane {
            display: none !important;
            flex-direction: column !important;
            margin: 0 -10px !important;
        }
        #lt-kr-reels-pane.show-reels {
            display: flex !important;
        }
        #lt-kr-reels-grid {
            display: grid !important;
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 3px !important;
            background: #FFFFFF !important;
            border-radius: 8px !important;
            overflow: hidden !important;
        }
        .lt-reel-cell {
            position: relative !important; width: 100% !important;
            aspect-ratio: 3 / 4.1 !important;
            background: #F4F5F7 !important; border-radius: 2px !important;
            overflow: hidden !important; cursor: pointer !important; user-select: none !important;
        }
        .lt-reel-cell img.lt-reel-img {
            width: 100% !important; height: 100% !important;
            object-fit: cover !important; object-position: center top !important;
            display: block !important; border-radius: 0px !important;
            transition: transform 0.25s ease !important;
        }
        .lt-reel-cell:active img.lt-reel-img { transform: scale(1.03) !important; }
        .lt-reel-bottom {
            position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
            height: 38% !important;
            background: linear-gradient(to top, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0.14) 55%, transparent 100%) !important;
            padding: 7px 8px !important; display: flex !important; flex-direction: column !important;
            justify-content: flex-end !important; gap: 2px !important; pointer-events: none !important;
        }
        .lt-reel-charname {
            font-size: 11px !important; font-weight: 700 !important; color: #FFFFFF !important;
            overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
        }
        .lt-reel-stat {
            display: flex !important; align-items: center !important; gap: 4px !important;
            font-size: 10px !important; font-weight: 700 !important; color: #FFFFFF !important;
        }
        .lt-reel-badge {
            position: absolute !important; left: 6px !important; top: 6px !important;
            background: rgba(255, 255, 255, 0.92) !important; color: #262C36 !important;
            font-size: 9px !important; font-weight: 800 !important; padding: 2px 6px !important;
            border-radius: 4px !important; display: inline-flex !important; align-items: center !important; gap: 3px !important;
            pointer-events: none !important;
        }
        .lt-reel-del {
            position: absolute !important; right: 4px !important; top: 4px !important;
            width: 18px !important; height: 18px !important; color: rgba(255, 255, 255, 0.85) !important;
            font-size: 12px !important; display: flex !important; align-items: center !important; justify-content: center !important;
            z-index: 5 !important; opacity: 0; transition: opacity 0.15s ease !important;
        }
        .lt-reel-cell:hover .lt-reel-del { opacity: 1 !important; }

        #lt-lang-box {
            background: #F6F7FA !important;
            border: 1px solid #EDF0F5 !important;
            border-radius: 18px !important;
            padding: 15px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 11px !important;
        }
        .lt-lang-chip {
            flex: 1 !important; height: 34px !important; border-radius: 10px !important;
            background: #FFFFFF !important; color: #4E5968 !important;
            border: 1px solid #E4E7EE !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        .lt-lang-chip.on {
            background: #3B424F !important; color: #FFFFFF !important;
            border-color: #3B424F !important; font-weight: 800 !important;
        }
    `;
    doc.head.appendChild(airStyle);

    let currentTabKey = "chars";

    function buildReelsWallHtml() {
        const chars = loadSavedRealChars();
        const dict = I18N[getLang()] || I18N.zh;

        const cellsHtml = chars.map((ch, idx) => `
            <div class="lt-reel-cell" data-reelidx="${idx}" title="点击让「${ch.name}」陪你一起听歌">
                <img class="lt-reel-img" src="${ch.ava}" referrerpolicy="no-referrer" />
                ${idx === 0 || ch.pinned
                    ? `<span class="lt-reel-badge">${KR_SVG.wavePlaying}<span>${dict.playingBadge}</span></span>`
                    : ""
                }
                <span class="lt-reel-del" data-reeldel="${idx}">×</span>
                <div class="lt-reel-bottom">
                    <div class="lt-reel-charname">${ch.name.replace(/</g, "&lt;")}</div>
                    <div class="lt-reel-stat">
                        ${KR_SVG.heartOutline}
                        <span>${ch.likes || "52.0w"}</span>
                    </div>
                </div>
            </div>
        `).join("");

        const addCellHtml = `
            <label class="lt-reel-cell" style="display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:8px!important;background:#F8F9FB!important;color:#8B95A1!important;cursor:pointer!important;">
                <div style="width:36px;height:36px;border-radius:50%;background:#FFFFFF;border:1px solid #E4E7EE;display:flex;align-items:center;justify-content:center;color:#3B424F;">
                    ${KR_SVG.plusCam}
                </div>
                <span style="font-size:11px;font-weight:700;color:#6E7785;">${dict.importChar}</span>
                <input type="file" id="lt-reel-add-inp" accept="image/*" style="display:none;" />
            </label>
        `;

        return `<div id="lt-kr-reels-grid">${cellsHtml}${addCellHtml}</div>`;
    }

    function bindReelsEvents(pane) {
        if (!pane) return;
        pane.innerHTML = buildReelsWallHtml();

        pane.querySelectorAll("[data-reelidx]").forEach((cell) => {
            cell.onclick = (e) => {
                if (e.target.hasAttribute("data-reeldel")) return;
                const idx = Number(cell.getAttribute("data-reelidx"));
                const list = loadSavedRealChars();
                const picked = list[idx];
                if (!picked) return;

                list.forEach((x) => { x.pinned = false; });
                list.splice(idx, 1);
                picked.pinned = true;
                list.unshift(picked);
                saveRealChars(list);

                try {
                    const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
                    ls.savedFriendProfile = { name: picked.name, ava: picked.ava, online: true };
                    localStorage.setItem(LISTEN_STORE_KEY, JSON.stringify(ls));
                } catch (err) {}

                doc.querySelectorAll(".lt25-friend-ava-sync, .lt24-friend-ava-sync, .lt23-friend-ava-sync").forEach((im) => { im.src = picked.ava; im.style.opacity = "1"; });
                doc.querySelectorAll(".lt25-friend-name-sync, .lt24-friend-name-sync, .lt23-friend-name-sync").forEach((nm) => { nm.textContent = picked.name; });

                const toast = doc.getElementById("st-lt-msg-toast");
                if (toast) {
                    toast.innerHTML = `<div style="font-size:12px;font-weight:800;color:#262C36;width:100%;text-align:center;">🤍 已切换「${picked.name}」陪你一起听歌</div>`;
                    toast.classList.add("show");
                    setTimeout(() => toast.classList.remove("show"), 2400);
                }
                bindReelsEvents(pane);
            };
        });

        pane.querySelectorAll("[data-reeldel]").forEach((delBtn) => {
            delBtn.onclick = (e) => {
                e.stopPropagation();
                const idx = Number(delBtn.getAttribute("data-reeldel"));
                const list = loadSavedRealChars();
                list.splice(idx, 1);
                saveRealChars(list);
                bindReelsEvents(pane);
            };
        });

        doc.getElementById("lt-reel-add-inp")?.addEventListener("change", (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const cName = prompt("输入这位好友或 Char 的名字：", "心动伴侣") || "心动伴侣";
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = doc.createElement("canvas");
                    canvas.width = 360; canvas.height = 480;
                    const ctx = canvas.getContext("2d");
                    const scale = Math.max(360 / img.width, 480 / img.height);
                    const sw = 360 / scale, sh = 480 / scale;
                    const sx = (img.width - sw) / 2, sy = Math.max(0, (img.height - sh) * 0.22);
                    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 360, 480);

                    const list = loadSavedRealChars();
                    list.forEach((x) => { x.pinned = false; });
                    list.unshift({ name: cName.trim(), ava: canvas.toDataURL("image/jpeg", 0.90), likes: "99.9w", pinned: true });
                    saveRealChars(list);
                    bindReelsEvents(pane);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(f);
        });
    }

    function injectLanguageSwitcherInThemeTab(origContent) {
        if (!origContent || currentTabKey !== "theme") return;
        if (doc.getElementById("lt-lang-box")) return;

        const curL = getLang();
        const dict = I18N[curL] || I18N.zh;
        const langBox = doc.createElement("div");
        langBox.id = "lt-lang-box";
        langBox.innerHTML = `
            <div style="display:flex;align-items:center;gap:7px;">
                ${KR_SVG.globe}
                <div>
                    <div style="font-size:12.5px;font-weight:800;color:#262C36;">${dict.langTitle}</div>
                    <div style="font-size:10.5px;color:#8B95A1;margin-top:2px;">${dict.langSub}</div>
                </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
                <div class="lt-lang-chip ${curL === "zh" ? "on" : ""}" data-setlang="zh">简体中文</div>
                <div class="lt-lang-chip ${curL === "ko" ? "on" : ""}" data-setlang="ko">한국어</div>
                <div class="lt-lang-chip ${curL === "en" ? "on" : ""}" data-setlang="en">English</div>
                <div class="lt-lang-chip ${curL === "ja" ? "on" : ""}" data-setlang="ja">日本語</div>
            </div>
        `;
        origContent.appendChild(langBox);

        langBox.querySelectorAll("[data-setlang]").forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                setLang(btn.getAttribute("data-setlang"));
                const activePtab = doc.querySelector(".lt25-prof-tabs [data-ptab='theme']");
                if (activePtab) activePtab.click();
            };
        });
    }

    let isSyncingDOM = false;
    function mountKoreanReelsAndLang() {
        if (isSyncingDOM) return;
        const overlay = doc.getElementById("st-lt-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;

        isSyncingDOM = true;
        try {
            harvestAllRealFriendsAndChars();
            applyGlobalLanguage();

            const profTabs = overlay.querySelector(".lt25-prof-tabs, .lt24-prof-tabs, .lt23-prof-tabs");
            if (profTabs) {
                if (!profTabs.classList.contains("kr-icon-tabs")) {
                    profTabs.classList.add("kr-icon-tabs");
                    const dict = I18N[getLang()] || I18N.zh;

                    const pPl = profTabs.querySelector("[data-ptab='playlists']");
                    const pRm = profTabs.querySelector("[data-ptab='room']");
                    const pTh = profTabs.querySelector("[data-ptab='theme']");
                    if (pPl) pPl.innerHTML = `${KR_SVG.tabPlaylist}<span>${dict.ptabPl}</span>`;
                    if (pRm) pRm.innerHTML = `${KR_SVG.tabRoom}<span>${dict.ptabRoom}</span>`;
                    if (pTh) pTh.innerHTML = `${KR_SVG.tabTheme}<span>${dict.ptabTheme}</span>`;

                    const charTab = doc.createElement("div");
                    charTab.className = "lt25-ptab";
                    charTab.id = "lt-kr-tab-chars";
                    charTab.innerHTML = `${KR_SVG.tabChar}<span>${dict.ptabChar}</span>`;
                    profTabs.insertBefore(charTab, profTabs.firstChild);

                    profTabs.querySelectorAll("[data-ptab]").forEach((btn) => {
                        btn.addEventListener("click", () => {
                            currentTabKey = btn.getAttribute("data-ptab");
                        }, true);
                    });

                    charTab.onclick = (e) => {
                        e.stopPropagation();
                        currentTabKey = "chars";
                        syncTabContent(profTabs);
                    };
                }
                syncTabContent(profTabs);
            }
        } finally {
            isSyncingDOM = false;
        }
    }

    function syncTabContent(profTabs) {
        const charTab = doc.getElementById("lt-kr-tab-chars");
        const origContent = profTabs.nextElementSibling;
        if (!charTab || !origContent) return;

        const topStoriesBlock = profTabs.previousElementSibling;
        if (topStoriesBlock && topStoriesBlock.querySelector(".lt25-ig-stories")) {
            topStoriesBlock.style.display = (currentTabKey === "room") ? "" : "none";
        }

        let reelsPane = doc.getElementById("lt-kr-reels-pane");
        if (!reelsPane) {
            reelsPane = doc.createElement("div");
            reelsPane.id = "lt-kr-reels-pane";
            profTabs.parentElement.appendChild(reelsPane);
            bindReelsEvents(reelsPane);
        }

        if (currentTabKey === "chars") {
            profTabs.querySelectorAll(".lt25-ptab").forEach((b) => b.classList.remove("on"));
            charTab.classList.add("on");
            if (origContent.id !== "lt-kr-reels-pane") {
                origContent.classList.add("hide-orig-pane");
            }
            reelsPane.classList.add("show-reels");
        } else {
            charTab.classList.remove("on");
            reelsPane.classList.remove("show-reels");
            if (origContent.id !== "lt-kr-reels-pane") {
                origContent.classList.remove("hide-orig-pane");
                if (currentTabKey === "theme") {
                    injectLanguageSwitcherInThemeTab(origContent);
                } else {
                    doc.getElementById("lt-lang-box")?.remove();
                }
            }
        }
    }

    // 🔥 核心防抖 3：使用 MutationObserver 在浏览器同一渲染帧内微秒级拦截同步，消灭 260ms 延迟造成的肉眼闪烁跳动！
    const overlayEl = doc.getElementById("st-lt-overlay");
    if (overlayEl) {
        const obs = new MutationObserver(() => {
            mountKoreanReelsAndLang();
        });
        obs.observe(overlayEl, { childList: true });
        win.__smtAntiShakeObserver = obs;
    }

    mountKoreanReelsAndLang();
    win.__smtDouyinWallTimer = setInterval(mountKoreanReelsAndLang, 800);
})();
// ==========================================================================
// 🤍✨ 【个人主页极简净化微补丁：去除 VINYL VIP 标志 + 去除 @ID 后的房间号 + 去除共听时长后的 ✎ 小笔图标】
// 📌 用法：直接粘贴在 listen.js 的最末尾（或替换刚才那小段微补丁）即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    function cleanProfileBadgesAndIcons() {
        const overlay = doc.getElementById("st-lt-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;

        // 1. 隐藏名字旁边的「VINYL VIP」标志
        overlay.querySelectorAll("span").forEach((el) => {
            if (el.children.length === 0 && el.textContent.trim() === "VINYL VIP") {
                el.style.display = "none";
            }
        });

        // 2. 去掉 @sumoul_fm 后面的「 · 房间 xxxx」尾巴
        overlay.querySelectorAll("div, span").forEach((el) => {
            if (el.children.length === 0 && el.textContent && el.textContent.includes("@") && el.textContent.includes("· 房间")) {
                el.textContent = el.textContent.split("· 房间")[0].trim();
            }
        });

        // 3. 去掉「共听时长 ✎」后面的小铅笔 ✎ 符号（保留纯文字与点击修改功能）
        overlay.querySelectorAll("#lt25-edit-dur, #lt24-edit-dur, #lt23-edit-dur, span").forEach((el) => {
            if (el.textContent && el.textContent.includes("✎")) {
                el.childNodes.forEach((node) => {
                    if (node.nodeType === 3 && node.nodeValue.includes("✎")) {
                        node.nodeValue = node.nodeValue.replace(/✎/g, "").trimEnd();
                    }
                });
            }
        });
    }

    const overlayEl = doc.getElementById("st-lt-overlay");
    if (overlayEl) {
        const obs = new MutationObserver(cleanProfileBadgesAndIcons);
        obs.observe(overlayEl, { childList: true, subtree: true });
    }
    cleanProfileBadgesAndIcons();
    setInterval(cleanProfileBadgesAndIcons, 500);
})();
// ==========================================================================
// 🤍✨ 【个人主页纯正社交化净化补丁 v2.0：彻底去除“共听/听歌”字眼 + 极简在线状态 + 关注/粉丝/获赞数据栏】
// 📌 用法：直接用这一段替换刚才 listen.js 最末尾那小段微补丁即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const SOCIAL_STATS_KEY = "st_sumoul_profile_social_stats_v1";
    const LANG_STORE_KEY = "st_sumoul_listen_lang_v2";

    function loadSocialStats() {
        const def = {
            presetIdx: 0,
            num1: "12", num2: "1.8w", num3: "52.0w",
            customLbl1: "关注", customLbl2: "粉丝", customLbl3: "获赞与收藏"
        };
        try { return Object.assign(def, JSON.parse(localStorage.getItem(SOCIAL_STATS_KEY) || "{}")); } catch (e) { return def; }
    }
    function saveSocialStats(st) {
        try { localStorage.setItem(SOCIAL_STATS_KEY, JSON.stringify(st)); } catch (e) {}
    }
    function getLang() {
        try { return localStorage.getItem(LANG_STORE_KEY) || "zh"; } catch (e) { return "zh"; }
    }

    const PRESETS_I18N = [
        {
            zh: ["关注", "粉丝", "获赞与收藏"],
            ko: ["팔로잉", "팔로워", "좋아요"],
            en: ["Following", "Followers", "Likes"],
            ja: ["フォロー", "フォロワー", "いいね"]
        },
        {
            zh: ["相伴天数", "契合度", "心动瞬间"],
            ko: ["함께한 날", "케미지수", "설렘기록"],
            en: ["Days", "Soul Sync", "Memories"],
            ja: ["記念日", "シンクロ率", "思い出"]
        }
    ];

    function buildSocialStatsHtml() {
        const st = loadSocialStats();
        const lang = getLang();
        let l1, l2, l3;
        if (st.presetIdx === 2) {
            l1 = st.customLbl1; l2 = st.customLbl2; l3 = st.customLbl3;
        } else {
            const p = PRESETS_I18N[st.presetIdx % 2] || PRESETS_I18N[0];
            const arr = p[lang] || p.zh;
            l1 = arr[0]; l2 = arr[1]; l3 = arr[2];
        }
        return `
            <span class="lt-soc-item" style="cursor:pointer;">
                <b style="color:var(--lt-text-main);font-weight:800;font-size:13px;margin-right:3px;">${st.num1.replace(/</g, "&lt;")}</b>${l1}
            </span>
            <span class="lt-soc-item" style="cursor:pointer;">
                <b style="color:var(--lt-text-main);font-weight:800;font-size:13px;margin-right:3px;">${st.num2.replace(/</g, "&lt;")}</b>${l2}
            </span>
            <span class="lt-soc-item" style="cursor:pointer;">
                <b style="color:var(--lt-text-main);font-weight:800;font-size:13px;margin-right:3px;">${st.num3.replace(/</g, "&lt;")}</b>${l3}
            </span>
        `;
    }

    // 纯正社交化词条清洗表（彻底抹掉“共听”、“听歌”、“房间”等字眼）
    const PURE_SOCIAL_REPLACE = {
        "共听好友圈 · FRIENDS (点击头像进入对方主页)": "好友 · FRIENDS",
        "共听好友圈 · FRIENDS": "好友 · FRIENDS",
        "共听好友": "好友",
        "未连线好友": "好友",
        "🟢 在线共听中": "在线",
        "🌙 后台听歌中": "在线",
        "⚪ 对方未在线": "离线",
        "⚪ 已退出房间": "离线",
        "함께 듣는 중": "온라인",
        "🟢 함께 듣는 중": "온라인",
        "🌙 백그라운드 재생중": "온라인",
        "⚪ 오프라인": "오프라인",
        "⚪ 방 나감": "오프라인",
        "🟢 Online Together": "Online",
        "🌙 Background": "Online",
        "⚪ Partner Offline": "Offline",
        "⚪ Room Left": "Offline",
        "陪听中": "置顶",
        "Listening": "Pinned",
        "🔔 呼叫TA共听": "发消息",
        "🔔 같이 듣기 호출": "메시지",
        "🔔 Invite Now": "Message",
        "累计共听时长": "相识时长",
        "常驻配对房间": "专属暗号",
        "听歌合拍默契": "契合度",
        "与你共享同一副蓝牙耳机 · 默契满分": "互相关注的好友"
    };

    function purifySocialProfileUI() {
        const overlay = doc.getElementById("st-lt-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;

        // 1. 隐藏 VINYL VIP 标志
        overlay.querySelectorAll("span").forEach((el) => {
            if (el.children.length === 0 && el.textContent.trim() === "VINYL VIP") {
                el.style.display = "none";
            }
        });

        // 2. 去掉 @ID 后面的「· 房间 xxxx」与「· 专属联机暗号」
        overlay.querySelectorAll("div, span").forEach((el) => {
            if (el.children.length === 0 && el.textContent) {
                const txt = el.textContent.trim();
                if (txt.includes("@") && txt.includes("· 房间")) {
                    el.textContent = txt.split("· 房间")[0].trim();
                } else if (txt.includes("@room_") && txt.includes("·")) {
                    el.textContent = txt.split("·")[0].trim().replace("@room_", "@id_");
                }
            }
        });

        // 3. 全局替换所有带“共听/听歌/在线共听中”的文字为干净的「好友 / 在线 / 离线」
        overlay.querySelectorAll("span, div, button").forEach((el) => {
            if (el.children.length === 0 && el.textContent) {
                const raw = el.textContent.trim();
                if (PURE_SOCIAL_REPLACE[raw]) {
                    el.textContent = PURE_SOCIAL_REPLACE[raw];
                } else if (raw.startsWith("房间 ") && raw.length <= 10) {
                    el.textContent = raw.replace("房间 ", "#");
                }
            }
        });

        // 4. 替换个人主页「关注 · 粉丝 · 获赞与收藏」数据栏
        const durEl = doc.getElementById("lt25-edit-dur") || doc.getElementById("lt24-edit-dur") || doc.getElementById("lt23-edit-dur");
        const rowContainer = durEl ? durEl.parentElement : doc.getElementById("lt-social-stats-row");

        if (rowContainer && !rowContainer.hasAttribute("data-soc-patched")) {
            rowContainer.id = "lt-social-stats-row";
            rowContainer.setAttribute("data-soc-patched", "1");
            rowContainer.style.gap = "18px";
            rowContainer.innerHTML = buildSocialStatsHtml();

            rowContainer.onclick = (e) => {
                e.stopPropagation();
                const st = loadSocialStats();
                const choice = prompt(
                    "✨ 选择主页数据栏展示风格：\n输入 1 ➔ 【关注 · 粉丝 · 获赞与收藏】\n输入 2 ➔ 【相伴天数 · 契合度 · 心动瞬间】\n输入 3 ➔ 自定义修改这 3 个数字与文字",
                    String((st.presetIdx || 0) + 1)
                );
                if (!choice) return;
                if (choice.trim() === "1") {
                    st.presetIdx = 0; st.num1 = "12"; st.num2 = "1.8w"; st.num3 = "52.0w";
                } else if (choice.trim() === "2") {
                    st.presetIdx = 1; st.num1 = "365"; st.num2 = "99.9%"; st.num3 = "520";
                } else if (choice.trim() === "3") {
                    st.presetIdx = 2;
                    st.num1 = prompt("第 1 项数字：", st.num1) || st.num1;
                    st.customLbl1 = prompt("第 1 项名称：", st.customLbl1) || st.customLbl1;
                    st.num2 = prompt("第 2 项数字：", st.num2) || st.num2;
                    st.customLbl2 = prompt("第 2 项名称：", st.customLbl2) || st.customLbl2;
                    st.num3 = prompt("第 3 项数字：", st.num3) || st.num3;
                    st.customLbl3 = prompt("第 3 项名称：", st.customLbl3) || st.customLbl3;
                }
                saveSocialStats(st);
                rowContainer.innerHTML = buildSocialStatsHtml();
            };
        } else if (rowContainer && rowContainer.hasAttribute("data-soc-patched")) {
            const curLang = getLang();
            if (rowContainer.getAttribute("data-last-lang") !== curLang) {
                rowContainer.setAttribute("data-last-lang", curLang);
                rowContainer.innerHTML = buildSocialStatsHtml();
            }
        }
    }

    const overlayEl = doc.getElementById("st-lt-overlay");
    if (overlayEl) {
        const obs = new MutationObserver(purifySocialProfileUI);
        obs.observe(overlayEl, { childList: true, subtree: true });
    }
    purifySocialProfileUI();
    setInterval(purifySocialProfileUI, 400);
})();
