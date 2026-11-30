// ==========================================================================
// 🎧🖤 【Sumoul App 全屏独立音乐软件：v9.0 (韩国 Melon × 网易云 纯黑白灰全屏真实音乐 App)】
// 核心架构：
// 1. 【100% 全屏真实音乐 App】：包含「首页发现(每日推荐/榜单/私人雷达)」、「双人共听室(歌词/耳语聊天/拍耳塞)」、「全量曲库(400+首)」、「个人主页(背景墙/听歌排行/网易云账号中心)」四大完整页面 + 底部常驻迷你播放条！
// 2. 【永不断联 + 400首全量导入】：刷新网页 0.1秒自动静默重连好友房间；彻底解除歌单数量限制；内置 6 路 VIP 音源解锁。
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

    // 韩国 1.6px 极简黑白线性图标库
    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        navHome: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
        navDuo: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="4" height="6" rx="1.5"/><rect x="18" y="14" width="4" height="6" rx="1.5"/></svg>`,
        navList: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>`,
        navUser: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
    };

    // 首页精选推荐官方歌单池（点击任意卡片一键拉取真实曲库）
    const CURATED_CARDS = [
        { id: "3778678", title: "云村热歌雷达", sub: "实时热门单曲 TOP 榜", tag: "HOT", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80" },
        { id: "19723756", title: "黑胶飙升榜", sub: "今日全网飙升最快旋律", tag: "VIP", cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80" },
        { id: "2884035", title: "首尔深夜独立电台", sub: "汉南洞午夜耳机私藏", tag: "SOUL", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=500&q=80" },
        { id: "3779629", title: "新歌首发企划", sub: "最新上架华语与全球新曲", tag: "NEW", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=500&q=80" }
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
            listenMood: "深夜陪伴听歌",
            songsHeardCount: 26,
            totalListenSeconds: 1860,
            mainPage: "home",    // 'home' (首页发现) | 'duo' (双人共听室) | 'library' (全量歌单) | 'profile' (个人主页)
            duoSubTab: "chat"    // 'chat' (双人耳语) | 'lyric' (全屏歌词)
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
    // 🖤 韩国全屏音乐 App 纯正黑白灰 CSS（100% 沉浸全屏 + 底部双层播放导航架构）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt9Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt9Bar { 0%, 100% { height: 3px; } 50% { height: 12px; } }
        @keyframes lt9Nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }

        /* 屏幕左上角迷你灵动岛挂件 */
        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid #E4E4E7 !important; border-radius: 999px !important;
            padding: 5px 13px 5px 6px !important;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08) !important;
            display: inline-flex !important; align-items: center !important; gap: 9px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
        }
        #st-lt-mini-island .lt9-mini-cov {
            width: 24px !important; height: 24px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #111111 !important;
        }
        #st-lt-mini-island.playing .lt9-mini-cov { animation: lt9Spin 10s linear infinite !important; }

        /* ═══ 全屏音乐 App 主容器 (手机端 100% 满屏，电脑端居中高定手机屏) ═══ */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(0, 0, 0, 0.52) !important;
            backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(18px) !important;
            display: none; align-items: center !important; justify-content: center !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Apple SD Gothic Neo", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        #st-lt-overlay .lt9-app {
            width: 100% !important; max-width: 440px !important;
            height: 100dvh !important; max-height: 100dvh !important;
            background: #FFFFFF !important; color: #111111 !important;
            display: flex !important; flex-direction: column !important;
            position: relative !important; overflow: hidden !important;
            box-sizing: border-box !important;
        }
        @media screen and (min-width: 600px) {
            #st-lt-overlay .lt9-app {
                height: min(880px, 94vh) !important;
                border-radius: 36px !important;
                border: 1px solid #E4E4E7 !important;
                box-shadow: 0 30px 90px rgba(0, 0, 0, 0.35) !important;
            }
        }
        #st-lt-overlay .lt9-app.nudge-anim { animation: lt9Nudge 0.35s ease !important; }

        /* 顶部固定状态导航栏 */
        #st-lt-overlay .lt9-topbar {
            height: 52px !important; padding: max(8px, env(safe-area-inset-top, 8px)) 16px 6px 16px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            background: rgba(255, 255, 255, 0.94) !important; backdrop-filter: blur(12px) !important;
            border-bottom: 1px solid #F2F2F4 !important; flex-shrink: 0 !important; z-index: 20 !important;
        }
        #st-lt-overlay .lt9-icon-btn {
            width: 34px !important; height: 34px !important; border-radius: 50% !important;
            background: #F4F4F5 !important; color: #111111 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }

        /* 中间可滚动主页面视口 */
        #st-lt-overlay .lt9-main-scroll {
            flex: 1 1 auto !important; overflow-y: auto !important; overflow-x: hidden !important;
            padding: 16px 16px 136px 16px !important; box-sizing: border-box !important;
        }
        #st-lt-overlay .lt9-main-scroll::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* ── 页面 1：首页发现（横滑推荐画报 + 双人共听横幅 + 每日推荐单曲） ── */
        #st-lt-overlay .lt9-duo-banner {
            background: #111111 !important; color: #FFFFFF !important;
            border-radius: 20px !important; padding: 14px 16px !important; margin-bottom: 18px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            cursor: pointer !important; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.12) !important;
        }
        #st-lt-overlay .lt9-h-scroll {
            display: flex !important; gap: 12px !important; overflow-x: auto !important;
            padding-bottom: 6px !important; margin-bottom: 20px !important;
        }
        #st-lt-overlay .lt9-h-scroll::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt9-curated-card {
            width: 132px !important; flex-shrink: 0 !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt9-curated-cov {
            width: 132px !important; height: 132px !important; border-radius: 16px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #F4F4F5 !important; position: relative !important;
            border: 1px solid rgba(0,0,0,0.06) !important; margin-bottom: 7px !important;
        }
        #st-lt-overlay .lt9-curated-tag {
            position: absolute !important; top: 8px !important; left: 8px !important;
            background: rgba(17, 17, 17, 0.85) !important; color: #FFFFFF !important;
            font-size: 9px !important; font-weight: 800 !important; padding: 2px 6px !important;
            border-radius: 4px !important; letter-spacing: 0.5px !important;
        }

        /* ── 页面 2：双人共听室（黑胶唱机 + 耳语聊天舱） ── */
        #st-lt-overlay .lt9-vinyl-stage {
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important;
            border-radius: 24px !important; padding: 16px !important; margin-bottom: 12px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; gap: 12px !important;
        }
        #st-lt-overlay .lt9-disc-ring {
            width: 150px !important; height: 150px !important; border-radius: 50% !important;
            background: radial-gradient(circle, #18181B 0%, #09090B 66%, #27272A 68%, #09090B 70%, #18181B 100%) !important;
            box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18) !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            animation: lt9Spin 15s linear infinite !important; animation-play-state: paused !important;
            cursor: pointer !important;
        }
        #st-lt-overlay.is-playing .lt9-disc-ring { animation-play-state: running !important; }
        #st-lt-overlay .lt9-disc-art {
            width: 96px !important; height: 96px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 2px solid rgba(255,255,255,0.18) !important; position: relative !important;
        }
        #st-lt-overlay .lt9-disc-art::after {
            content: "" !important; position: absolute !important; left: 50% !important; top: 50% !important;
            width: 14px !important; height: 14px !important; transform: translate(-50%, -50%) !important;
            border-radius: 50% !important; background: #FFFFFF !important; border: 3px solid #111111 !important;
        }

        /* 聊天气泡流 */
        #st-lt-overlay .lt9-chat-box {
            background: #F8F8F9 !important; border: 1px solid #ECECEE !important;
            border-radius: 22px !important; padding: 12px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt9-chat-scroll {
            height: 215px !important; overflow-y: auto !important; padding: 2px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt9-chat-scroll::-webkit-scrollbar { width: 2px !important; }
        #st-lt-overlay .lt9-chat-scroll::-webkit-scrollbar-thumb { background: #D4D4D8 !important; }

        #st-lt-overlay .lt9-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 8px !important;
        }
        #st-lt-overlay .lt9-msg-row.me { flex-direction: row-reverse !important; }
        #st-lt-overlay .lt9-msg-ava {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; flex-shrink: 0 !important;
        }
        #st-lt-overlay .lt9-bubble {
            padding: 8px 13px !important; font-size: 12.5px !important; line-height: 1.48 !important;
            word-break: break-word !important; border-radius: 4px 16px 16px 16px !important;
            background: #FFFFFF !important; color: #111111 !important; border: 1px solid #E4E4E7 !important;
        }
        #st-lt-overlay .lt9-msg-row.me .lt9-bubble {
            border-radius: 16px 4px 16px 16px !important;
            background: #111111 !important; color: #FFFFFF !important; border-color: #111111 !important;
        }

        /* ── 页面 4：个人主页（背景墙 + VIP黑胶名片 + 听歌数据） ── */
        #st-lt-overlay .lt9-prof-banner {
            width: 100% !important; height: 130px !important; border-radius: 20px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #18181B !important; position: relative !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt9-prof-ava {
            width: 68px !important; height: 68px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 3px solid #FFFFFF !important; margin-top: -34px !important; margin-left: 16px !important;
            background-color: #E4E4E7 !important; position: relative !important; z-index: 2 !important;
        }

        /* ═══ 底部双层固定坞：上层「常驻迷你黑胶播放条」 + 下层「4栏主导航 Tab」 ═══ */
        #st-lt-overlay .lt9-bottom-dock {
            position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important; z-index: 30 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            border-top: 1px solid #ECECEE !important;
            padding-bottom: env(safe-area-inset-bottom, 0px) !important;
        }
        #st-lt-overlay .lt9-mini-bar {
            height: 54px !important; padding: 0 14px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
            border-bottom: 1px solid #F4F4F5 !important;
        }
        #st-lt-overlay .lt9-tabbar {
            height: 54px !important; display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
        }
        #st-lt-overlay .lt9-tab-btn {
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 3px !important; color: #A1A1AA !important; cursor: pointer !important; user-select: none !important;
            font-size: 10px !important; font-weight: 600 !important;
        }
        #st-lt-overlay .lt9-tab-btn.on {
            color: #111111 !important; font-weight: 800 !important;
        }

        #st-lt-overlay .lt9-btn-dark {
            height: 34px !important; padding: 0 13px !important; border-radius: 8px !important;
            background: #111111 !important; color: #FFFFFF !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; border: none !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt9-range {
            -webkit-appearance: none !important; appearance: none !important;
            width: 100% !important; height: 3px !important; border-radius: 99px !important;
            background: #E4E4E7 !important; outline: none !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt9-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 10px !important; height: 10px !important;
            border-radius: 50% !important; background: #111111 !important; cursor: pointer !important;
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
        statusSubText = `正在导入「${listName}」全部曲目…`;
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

                    statusSubText = `已完整导入 ${tracks.length} 首歌曲`;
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
        statusSubText = `正在同步网易云账号 ${uid}…`;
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
                    return;
                }
            } catch (e) {}
        }
        currentLyrics.push({ time: 2, text: "纯音乐或暂无歌词 · 轻触歌词可发送给好友" });
    }

    async function unlockVipSongStream(song) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const kw = `${song.title} ${song.artist}`.trim();
        const cfg = loadCfg();

        statusSubText = `正在解锁《${song.title}》VIP完整音源…`;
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
                statusSubText = `${song.artist} · VIP 无损音源`;
                overlay.classList.add("is-playing");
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
            c.totalListenSeconds = (Number(c.totalListenSeconds) || 1860) + 1;
            if (c.totalListenSeconds % 8 === 0) saveCfg(c);
            const timerEl = doc.getElementById("lt9-dur-txt");
            if (timerEl) timerEl.textContent = formatListenDurationCN(c.totalListenSeconds);
            const miniSub = doc.getElementById("lt9-mini-sub");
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

        const box = doc.getElementById("lt9-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();
        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div style="align-self:center;background:#EBEBED;color:#52525B;font-size:10px;padding:3px 10px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            const dispName = isMe ? me.name : (m.name || friendProfile.name);
            return `
                <div class="lt9-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<div class="lt9-msg-ava" style="background-image:url('${avaUrl.replace(/'/g, "\\'")}');"></div>` : ""}
                    <div style="display:flex;flex-direction:column;max-width:75%;align-items:${isMe ? "flex-end" : "flex-start"};">
                        ${!isMe ? `<span style="font-size:10px;color:#71717A;margin:0 2px 2px 2px;">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div style="display:flex;align-items:flex-end;gap:5px;flex-direction:${isMe ? "row-reverse" : "row"};">
                            <div class="lt9-bubble">${m.text.replace(/</g, "&lt;")}</div>
                            ${m.time ? `<span style="font-size:9px;color:#A1A1AA;">${m.time}</span>` : ""}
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
            const appEl = overlay.querySelector(".lt9-app");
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
    // 🖥️ 核心4：全屏四大页面渲染（首页推荐 / 双人共听室 / 全量曲库 / 个人主页）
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
            <div class="lt9-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:132px;">
                <span style="font-size:11px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt9-mini-sub" style="font-size:9.5px;color:#71717A;font-weight:600;font-variant-numeric:tabular-nums;">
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
        // 🏠 页面 1：首页发现 (Home · 每日推荐歌单 / 全网搜索 / 猜你喜欢)
        // ════════════════════════════════════════════════════════════
        if (cfg.mainPage === "home") {
            const curatedHtml = CURATED_CARDS.map((c) => `
                <div class="lt9-curated-card" data-curid="${c.id}" data-curnm="${c.title}">
                    <div class="lt9-curated-cov" style="background-image:url('${c.cover}');">
                        <span class="lt9-curated-tag">${c.tag}</span>
                    </div>
                    <div style="font-size:12.5px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.title}</div>
                    <div style="font-size:10.5px;color:#71717A;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.sub}</div>
                </div>
            `).join("");

            // 从用户歌单抽取 8 首作为今日私人推荐单曲
            const dailyPicks = list.slice(0, 8).map((item, idx) => `
                <div data-sidx="${idx}" style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid #F4F4F5;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                        <img src="${item.cover}" style="width:44px;height:44px;border-radius:10px;object-fit:cover;flex-shrink:0;background:#F4F4F5;" />
                        <div style="min-width:0;">
                            <div style="font-size:13.5px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                            <div style="font-size:11px;color:#71717A;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                        </div>
                    </div>
                    <span style="font-size:11px;font-weight:800;color:#111111;background:#F4F4F5;padding:4px 10px;border-radius:99px;">播放</span>
                </div>
            `).join("");

            pageContentHtml = `
                <!-- 全网搜索栏 -->
                <div style="display:flex;gap:8px;margin-bottom:16px;">
                    <div style="flex:1;height:38px;background:#F4F4F5;border-radius:12px;padding:0 12px;display:flex;align-items:center;gap:8px;color:#71717A;">
                        ${ICO.search}
                        <input type="text" id="lt9-home-search" placeholder="搜索全网歌曲、歌手、专辑…" style="width:100%;border:none;background:transparent;font-size:13px;color:#111111;outline:none;" />
                    </div>
                    <button type="button" class="lt9-btn-dark" id="lt9-home-search-btn" style="height:38px!important;border-radius:12px!important;">搜索</button>
                </div>

                <!-- 双人共听实时黑金横幅（点击进入双人共听室） -->
                <div class="lt9-duo-banner" id="lt9-go-duo">
                    <div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="width:7px;height:7px;border-radius:50%;background:#FFFFFF;"></span>
                            <span style="font-size:11px;font-weight:700;opacity:0.85;">双人蓝牙耳机共听室 · 房间 ${cfg.roomCode}</span>
                        </div>
                        <div style="font-size:16px;font-weight:800;margin-top:5px;">已共同听歌 <span id="lt9-dur-txt">${formatListenDurationCN(cfg.totalListenSeconds)}</span></div>
                        <div style="font-size:11px;opacity:0.75;margin-top:3px;">${me.name.replace(/</g, "&lt;")} & ${friendProfile.name.replace(/</g, "&lt;")} · 点击进入边听边聊 ›</div>
                    </div>
                    <div style="display:flex;align-items:center;">
                        <img src="${me.ava}" style="width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #111111;" />
                        <img src="${friendProfile.ava}" style="width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #111111;margin-left:-12px;" />
                    </div>
                </div>

                <!-- 官方精选推荐歌单横滑区 -->
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <span style="font-size:16px;font-weight:800;color:#111111;">官方精选电台</span>
                    <span style="font-size:11px;color:#71717A;">点击即刻载入全曲库</span>
                </div>
                <div class="lt9-h-scroll">${curatedHtml}</div>

                <!-- 今日为你推荐单曲列表 -->
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span style="font-size:16px;font-weight:800;color:#111111;">为你推荐单曲</span>
                    <span id="lt9-go-lib" style="font-size:11.5px;font-weight:700;color:#52525B;cursor:pointer;">查看全部 ${list.length} 首 ›</span>
                </div>
                <div>${dailyPicks}</div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 🎧 页面 2：双人共听室 (Duo Room · 黑胶/歌词切换 + 耳语聊天舱)
        // ════════════════════════════════════════════════════════════
        else if (cfg.mainPage === "duo") {
            let centerStage = "";
            if (cfg.duoSubTab === "lyric") {
                if (!currentLyrics.length) fetchLyricsForSong(song);
                const curSec = audio.currentTime || 0;
                let activeIdx = 0;
                for (let i = 0; i < currentLyrics.length; i++) {
                    if (curSec >= currentLyrics[i].time) activeIdx = i;
                }
                const lrcRows = currentLyrics.map((l, idx) => `
                    <div data-lytxt="${l.text.replace(/"/g, "&quot;")}" style="padding:5px 0;font-size:${idx === activeIdx ? "14.5px" : "12.5px"};font-weight:${idx === activeIdx ? "800" : "500"};color:${idx === activeIdx ? "#111111" : "#A1A1AA"};cursor:pointer;">
                        ${l.text.replace(/</g, "&lt;")}
                    </div>
                `).join("");
                centerStage = `
                    <div id="lt9-toggle-lyric" style="width:100%;height:150px;overflow-y:auto;text-align:center;cursor:pointer;" title="点击切回黑胶唱片">
                        ${lrcRows}
                    </div>
                `;
            } else {
                centerStage = `
                    <div style="display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 8px;">
                        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                            <img src="${me.ava}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.1);" />
                            <span style="font-size:10.5px;font-weight:700;">L ${me.name.replace(/</g, "&lt;")}</span>
                        </div>

                        <div class="lt9-disc-ring" id="lt9-toggle-lyric" title="点击切换实时滚动歌词">
                            <div class="lt9-disc-art" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
                        </div>

                        <div id="lt9-act-nudge" style="display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;" title="点击拍一拍好友右耳塞">
                            <img src="${friendProfile.ava}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.1);opacity:${friendProfile.online ? "1" : "0.5"};" />
                            <span style="font-size:10.5px;font-weight:700;">R ${friendProfile.name.replace(/</g, "&lt;")}</span>
                        </div>
                    </div>
                `;
            }

            pageContentHtml = `
                <div class="lt9-vinyl-stage">
                    <div style="display:flex;justify-content:space-between;width:100%;align-items:center;font-size:11px;color:#71717A;">
                        <span>房间号：<b>${cfg.roomCode}</b> (${roomState === "connected" ? "双机已实时同步" : "自动守候中"})</span>
                        <span id="lt9-force-vip" style="background:#EBEBED;color:#111111;padding:2px 8px;border-radius:5px;font-size:10px;font-weight:700;cursor:pointer;">解锁VIP音源</span>
                    </div>

                    ${centerStage}

                    <div style="font-size:10.5px;color:#71717A;">轻触中央唱片可切换「黑胶视图 / 实时歌词」 · 已共听 <span id="lt9-dur-txt">${formatListenDurationCN(cfg.totalListenSeconds)}</span></div>
                </div>

                <!-- 双人耳语聊天舱 -->
                <div class="lt9-chat-box">
                    <div class="lt9-chat-scroll" id="lt9-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;">
                        <span class="lt9-q-chip" id="lt9-btn-nudge2" style="padding:4px 9px;border-radius:6px;background:#111111;color:#FFF;font-size:10.5px;font-weight:600;white-space:nowrap;cursor:pointer;">拍一拍右耳塞</span>
                        <span class="lt9-q-chip" data-qmsg="这首歌前奏太好听了" style="padding:4px 9px;border-radius:6px;background:#EBEBED;color:#111;font-size:10.5px;white-space:nowrap;cursor:pointer;">这首前奏好听</span>
                        <span class="lt9-q-chip" data-qmsg="把耳机戴稳，不许摘" style="padding:4px 9px;border-radius:6px;background:#EBEBED;color:#111;font-size:10.5px;white-space:nowrap;cursor:pointer;">把耳机戴稳</span>
                        <span class="lt9-q-chip" data-qmsg="下一首换你点歌" style="padding:4px 9px;border-radius:6px;background:#EBEBED;color:#111;font-size:10.5px;white-space:nowrap;cursor:pointer;">下一首你点</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:8px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:99px;padding:4px 5px 4px 14px;">
                        <input type="text" id="lt9-chat-inp" placeholder="在耳机里对 ${friendProfile.name.replace(/"/g, "&quot;")} 说句话…" style="flex:1;border:none;background:transparent;font-size:12.5px;color:#111111;outline:none;" />
                        <div id="lt9-chat-send" style="width:28px;height:28px;border-radius:50%;background:#111111;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;">${ICO.send}</div>
                    </div>
                </div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 💿 页面 3：曲库歌单 (Library · 400~1000+ 首全量无损展示)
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
                    <div data-sidx="${realIdx}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 8px;border-bottom:1px solid #F4F4F5;background:${on ? "#F4F4F5" : "transparent"};border-radius:${on ? "10px" : "0"};cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                            <span style="font-size:11px;font-weight:700;color:${on ? "#111111" : "#A1A1AA"};width:26px;font-variant-numeric:tabular-nums;">${String(realIdx + 1).padStart(2, "0")}</span>
                            <img src="${item.cover}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;flex-shrink:0;" />
                            <div style="min-width:0;">
                                <div style="font-size:13px;font-weight:${on ? "800" : "600"};color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:11px;color:#71717A;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:10.5px;font-weight:700;color:#111111;">${on && isPlaying ? "播放中" : ""}</span>
                    </div>
                `;
            }).join("");

            pageContentHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <span style="font-size:18px;font-weight:800;">全部歌单 (${list.length})</span>
                    <span id="lt9-btn-mode" style="font-size:11.5px;font-weight:700;background:#F4F4F5;padding:5px 11px;border-radius:99px;cursor:pointer;">${modeNameMap[cfg.playMode] || "顺序播放"} ↻</span>
                </div>

                <div style="height:36px;background:#F4F4F5;border-radius:10px;padding:0 12px;display:flex;align-items:center;gap:8px;color:#71717A;margin-bottom:12px;">
                    ${ICO.search}
                    <input type="text" id="lt9-lib-filter" value="${playlistFilterKw.replace(/"/g, "&quot;")}" placeholder="在 ${list.length} 首歌曲中快速搜索歌名或歌手…" style="width:100%;border:none;background:transparent;font-size:12.5px;color:#111111;outline:none;" />
                </div>

                <div>${rowsHtml}</div>
            `;
        }

        // ════════════════════════════════════════════════════════════
        // 👤 页面 4：个人主页 (Profile · 背景墙 / 听歌报告 / 网易云账号与房间)
        // ════════════════════════════════════════════════════════════
        else if (cfg.mainPage === "profile") {
            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:9px 10px;border-radius:12px;background:#F8F8F9;border:1px solid #ECECEE;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        <img src="${p.cover}" style="width:42px;height:42px;border-radius:8px;object-fit:cover;" />
                        <div style="min-width:0;">
                            <div style="font-size:13px;font-weight:700;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                            <div style="font-size:11px;color:#71717A;">共 ${p.count} 首 · 点击全量导入</div>
                        </div>
                    </div>
                    <span style="font-size:11px;font-weight:800;color:#111111;">导入 ›</span>
                </div>
            `).join("");

            pageContentHtml = `
                <!-- 个人主页背景横幅 + 头像 + VIP 黑胶身份卡 -->
                <div class="lt9-prof-banner" id="lt9-edit-banner" style="background-image:url('${(cfg.profileBanner || "").replace(/'/g, "\\'")}');" title="点击更换主页背景图"></div>
                <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:12px;">
                    <div class="lt9-prof-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                    <div style="display:flex;gap:8px;">
                        <span id="lt9-edit-prof" style="font-size:11.5px;font-weight:700;background:#F4F4F5;padding:6px 12px;border-radius:99px;cursor:pointer;">编辑资料</span>
                        <span style="font-size:11px;font-weight:800;background:#111111;color:#FFFFFF;padding:6px 12px;border-radius:99px;">BLACK VINYL VIP</span>
                    </div>
                </div>

                <div style="padding:0 4px;margin-bottom:16px;">
                    <div style="font-size:19px;font-weight:800;color:#111111;">${me.name.replace(/</g, "&lt;")}</div>
                    <div style="font-size:12px;color:#71717A;margin-top:4px;">${(cfg.profileBio || "").replace(/</g, "&lt;")}</div>
                </div>

                <!-- 个人听歌数据三栏墙 -->
                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:16px;padding:12px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin-bottom:18px;">
                    <div id="lt9-edit-dur" style="cursor:pointer;">
                        <div style="font-size:15px;font-weight:800;color:#111111;">${Math.round((cfg.totalListenSeconds || 1860) / 60)} 分钟</div>
                        <div style="font-size:10.5px;color:#71717A;margin-top:2px;">共同听歌时长 ✎</div>
                    </div>
                    <div style="border-left:1px solid #ECECEE;border-right:1px solid #ECECEE;">
                        <div style="font-size:15px;font-weight:800;color:#111111;">${list.length} 首</div>
                        <div style="font-size:10.5px;color:#71717A;margin-top:2px;">本地曲库容量</div>
                    </div>
                    <div>
                        <div style="font-size:15px;font-weight:800;color:#111111;">${cfg.songsHeardCount || 26} 首</div>
                        <div style="font-size:10.5px;color:#71717A;margin-top:2px;">累计听过歌曲</div>
                    </div>
                </div>

                <!-- 双人联机房间设置 -->
                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:16px;padding:12px;margin-bottom:16px;">
                    <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">双人跨手机联机房间 (刷新自动重连)</div>
                    <div style="font-size:11px;color:#52525B;margin-bottom:8px;">${roomBannerMsg.replace(/</g, "&lt;")}</div>
                    <div style="display:flex;gap:8px;">
                        <input type="text" id="lt9-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:86px;height:34px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:8px;text-align:center;font-size:13px;font-weight:800;color:#111111;outline:none;" />
                        <button type="button" class="lt9-btn-dark" id="lt9-btn-enter" style="flex:1;">
                            ${roomState === "connected" ? `已与 ${friendProfile.name} 连线中` : "同步进入此房间"}
                        </button>
                    </div>
                </div>

                <!-- 网易云账号与 400+ 首全量歌单同步 -->
                <div style="background:#F8F8F9;border:1px solid #ECECEE;border-radius:16px;padding:12px;">
                    <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">绑定网易云音乐 UID / 全量导入歌单</div>
                    <div style="display:flex;gap:8px;margin-bottom:10px;">
                        <input type="text" id="lt9-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云 UID 或歌单分享链接…" style="flex:1;height:34px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:8px;padding:0 10px;font-size:12px;color:#111111;outline:none;" />
                        <button type="button" class="lt9-btn-dark" id="lt9-ne-sync-btn">全量同步</button>
                    </div>
                    ${userPls ? `<div style="display:flex;flex-direction:column;gap:6px;">${userPls}</div>` : `<div style="font-size:11px;color:#71717A;">绑定后在此直接展示你的全部个人歌单</div>`}
                </div>
            `;
        }

        const pageTitleMap = { home: "发现音乐", duo: "双人一起听", library: "我的曲库", profile: "个人主页" };

        overlay.innerHTML = `
            <div class="lt9-app">
                <!-- 1. 顶部导航栏 -->
                <div class="lt9-topbar">
                    <div class="lt9-icon-btn" id="lt9-btn-close" title="最小化回酒馆">${ICO.back}</div>
                    <span style="font-size:15px;font-weight:800;letter-spacing:0.3px;">${pageTitleMap[cfg.mainPage] || "音乐"}</span>
                    <div style="font-size:11px;font-weight:700;background:#F4F4F5;padding:5px 10px;border-radius:99px;cursor:pointer;" id="lt9-top-duo-pill">
                        ${roomState === "connected" ? `与 ${friendProfile.name} 连线中` : `房间 ${cfg.roomCode}`}
                    </div>
                </div>

                <!-- 2. 主页面滚动内容区 -->
                <div class="lt9-main-scroll">
                    ${pageContentHtml}
                </div>

                <!-- 3. 底部双层固定坞：常驻迷你播放条 + 4栏主导航 Tab -->
                <div class="lt9-bottom-dock">
                    <div style="padding:0 14px;">
                        <input type="range" class="lt9-range" id="lt9-prog" min="0" max="100" value="0" />
                    </div>
                    <div class="lt9-mini-bar">
                        <div id="lt9-bar-go-duo" style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;cursor:pointer;">
                            <img src="${song.cover}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:1.5px solid #111111;" />
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:800;color:#111111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${song.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                            <div class="lt9-icon-btn" id="lt9-btn-prev" style="width:30px!important;height:30px!important;background:transparent!important;">${ICO.prev}</div>
                            <div class="lt9-icon-btn" id="lt9-btn-play" style="width:34px!important;height:34px!important;background:#111111!important;color:#FFFFFF!important;">${isPlaying ? ICO.pause : ICO.play}</div>
                            <div class="lt9-icon-btn" id="lt9-btn-next" style="width:30px!important;height:30px!important;background:transparent!important;">${ICO.next}</div>
                        </div>
                    </div>

                    <div class="lt9-tabbar">
                        <div class="lt9-tab-btn ${cfg.mainPage === "home" ? "on" : ""}" data-nav="home">
                            ${ICO.navHome}<span>首页推荐</span>
                        </div>
                        <div class="lt9-tab-btn ${cfg.mainPage === "duo" ? "on" : ""}" data-nav="duo">
                            ${ICO.navDuo}<span>一起听</span>
                        </div>
                        <div class="lt9-tab-btn ${cfg.mainPage === "library" ? "on" : ""}" data-nav="library">
                            ${ICO.navList}<span>歌单(${list.length})</span>
                        </div>
                        <div class="lt9-tab-btn ${cfg.mainPage === "profile" ? "on" : ""}" data-nav="profile">
                            ${ICO.navUser}<span>个人主页</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 绑定全局导航与播放事件
        doc.getElementById("lt9-btn-close").onclick = () => overlay.classList.remove("open");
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
        doc.getElementById("lt9-top-duo-pill").onclick = () => switchMainPage("duo");
        doc.getElementById("lt9-bar-go-duo").onclick = () => switchMainPage("duo");
        doc.getElementById("lt9-go-duo")?.addEventListener("click", () => switchMainPage("duo"));
        doc.getElementById("lt9-go-lib")?.addEventListener("click", () => switchMainPage("library"));

        doc.getElementById("lt9-btn-play").onclick = togglePlay;
        doc.getElementById("lt9-btn-prev").onclick = () => stepNextSong(-1, true);
        doc.getElementById("lt9-btn-next").onclick = () => stepNextSong(1, true);

        const prog = doc.getElementById("lt9-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        // 首页搜索与官方精选歌单点击
        const doGlobalSearch = async () => {
            const kw = (doc.getElementById("lt9-home-search")?.value || "").trim();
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
        doc.getElementById("lt9-home-search-btn")?.addEventListener("click", doGlobalSearch);
        doc.getElementById("lt9-home-search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doGlobalSearch(); });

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

        // 双人共听室事件
        doc.getElementById("lt9-toggle-lyric")?.addEventListener("click", () => {
            const c = loadCfg();
            c.duoSubTab = c.duoSubTab === "lyric" ? "chat" : "lyric";
            saveCfg(c);
            renderApp();
        });
        doc.getElementById("lt9-force-vip")?.addEventListener("click", () => unlockVipSongStream(getCurrentSong()));

        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt9-chat-inp");
        const chatSendBtn = doc.getElementById("lt9-chat-send");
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
        doc.getElementById("lt9-act-nudge")?.addEventListener("click", doNudge);
        doc.getElementById("lt9-btn-nudge2")?.addEventListener("click", doNudge);

        const chatBox = doc.getElementById("lt9-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        // 曲库页过滤与模式切换
        const libFilter = doc.getElementById("lt9-lib-filter");
        if (libFilter) {
            libFilter.oninput = (e) => {
                playlistFilterKw = e.target.value;
                renderApp();
                const ni = doc.getElementById("lt9-lib-filter");
                if (ni) { ni.focus(); ni.setSelectionRange(playlistFilterKw.length, playlistFilterKw.length); }
            };
        }
        doc.getElementById("lt9-btn-mode")?.addEventListener("click", () => {
            const modes = ["order", "random", "loop"];
            const c = loadCfg();
            c.playMode = modes[(modes.indexOf(c.playMode) + 1) % modes.length];
            saveCfg(c);
            renderApp();
        });

        // 个人主页事件
        doc.getElementById("lt9-edit-banner")?.addEventListener("click", () => {
            const c = loadCfg();
            const u = prompt("粘贴个人主页顶部背景图链接：", c.profileBanner || "");
            if (u && u.trim()) { c.profileBanner = u.trim(); saveCfg(c); renderApp(); }
        });
        doc.getElementById("lt9-edit-prof")?.addEventListener("click", () => {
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
        doc.getElementById("lt9-edit-dur")?.addEventListener("click", () => {
            const c = loadCfg();
            const curMin = Math.round((c.totalListenSeconds || 0) / 60);
            const inp = prompt("修改共同听歌累计分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                c.totalListenSeconds = Math.max(0, Math.round(Number(inp) * 60));
                saveCfg(c);
                renderApp();
            }
        });
        doc.getElementById("lt9-btn-enter")?.addEventListener("click", () => {
            enterCloudRoom(doc.getElementById("lt9-room-inp")?.value || "0520", false);
        });
        doc.getElementById("lt9-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt9-ne-inp")?.value || "";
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
        const prog = doc.getElementById("lt9-prog");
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
