// ==========================================================================
// 🎧🤍 【Sumoul App 高定终极版：真人好友联机一起听歌 v6.0 (INS流体画廊UI + 云朵聊天气泡 + 刷新自动静默重连)】
// 核心突破：
// 1. 【永不断联】：自动记忆上次联机的房间号与聊天记录！每次更新扩展或刷新网页后，0.1秒后台自动静默重连好友，无需重新手点！
// 2. 【高定UI与云朵气泡】：告别死板黑灰框！采用韩系 Kakao × INS 流体毛玻璃画廊布局 + 柔雾渐变水滴聊天气泡 + 气泡时间戳与丝滑弹出动画！
// 3. 【完整保留】：v4.0 原版网易云歌单/UID导入 + 6路 VIP 完整音源解锁 + 实时共听时长计时器 + Sumoul 桌面精绘图标
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const CHAT_CACHE_KEY = "st_sumoul_listen_chat_history_v6";
    // 固定频道前缀，确保以后任何小版本更新都绝对不会和好友失联！
    const TOPIC_PREFIX = "sumoul_lt48_room_";
    const MY_CLIENT_ID = "u_" + Math.random().toString(36).slice(2, 9);

    // 清理旧节点与旧定时器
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

    // 全新精绘韩系双色调圆润矢量图标库
    const ICO = {
        fold: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
        netease: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7.5 5.2v13.6c0 .7.8 1.1 1.4.7l10.6-6.8c.5-.3.5-1.1 0-1.4L8.9 4.5c-.6-.4-1.4 0-1.4.7z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="2"/><rect x="13.5" y="5" width="4" height="14" rx="2"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M6 6c.6 0 1 .4 1 1v10c0 .6-.4 1-1 1s-1-.4-1-1V7c0-.6.4-1 1-1zm3.6 6.8l8.2 5.4c.6.4 1.2 0 1.2-.8V6.6c0-.8-.6-1.2-1.2-.8l-8.2 5.4c-.5.3-.5 1.3 0 1.6z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M18 6c-.6 0-1 .4-1 1v10c0 .6.4 1 1 1s1-.4 1-1V7c0-.6-.4-1-1-1zm-3.6 6.8L6.2 18.2c-.6.4-1.2 0-1.2-.8V6.6c0-.8.6-1.2 1.2-.8l8.2 5.4c.5.3.5 1.3 0 1.6z"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`,
        sparkle: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>`,
        appTile: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none"><rect x="2" y="2" width="20" height="20" rx="6" fill="#FAF8F9"/><circle cx="12" cy="12" r="6.5" stroke="#1E1E24" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="#FF6B8B"/><path d="M17.5 6.5l-2 2" stroke="#1E1E24" stroke-width="1.6" stroke-linecap="round"/></svg>`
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
                if (idx >= cdns.length) return reject(new Error("联机引擎加载超时"));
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
            title: "Seoul Midnight Tape",
            artist: "Analog Lofi",
            cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3"
        },
        {
            id: "lofi_2",
            title: "Hannam-dong Coffee",
            artist: "Acoustic Duo",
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
            autoReconnect: true,        // 核心：每次刷新/更新后自动静默连回上次的房间！
            savedFriendProfile: null,   // 缓存上次连线的好友头像与名字，刷新不丢失
            curIdx: 0,
            totalListenSeconds: 1320,
            activeTab: "chat",
            bubbleTheme: "rose",        // 'rose' (柔雾玫瑰渐变) | 'milk' (韩系奶油黑巧) | 'ice' (冰透蓝)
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
            if (Array.isArray(arr) && arr.length) return arr.slice(-40);
        } catch (e) {}
        return [
            { role: "sys", text: "✨ 蓝牙双耳同步已就绪 · 刷新网页也会自动保持房间连接" }
        ];
    }
    function saveChatHistory(arr) {
        try { localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(arr.slice(-40))); } catch (e) {}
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

    function formatListenDuration(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        return `${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 首尔 Vinyl Studio × Kakao 云朵气泡高定 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt6Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt6Wave { 0%, 100% { height: 4px; opacity: 0.4; } 50% { height: 12px; opacity: 1; } }
        @keyframes lt6PopIn {
            0%   { opacity: 0; transform: translateY(6px) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* 左上角流体奶油胶囊灵动岛 */
        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.92) !important;
            backdrop-filter: blur(24px) saturate(190%) !important; -webkit-backdrop-filter: blur(24px) saturate(190%) !important;
            border: 1px solid rgba(255, 255, 255, 0.85) !important; border-radius: 999px !important;
            padding: 5px 14px 5px 6px !important;
            box-shadow: 0 10px 30px rgba(20, 20, 35, 0.10), 0 1px 3px rgba(0, 0, 0, 0.04) !important;
            display: inline-flex !important; align-items: center !important; gap: 9px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
        }
        #st-lt-mini-island .lt6-mini-disc {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            box-shadow: 0 2px 8px rgba(0,0,0,0.14) !important; position: relative !important;
        }
        #st-lt-mini-island .lt6-mini-disc::after {
            content: "" !important; position: absolute !important; inset: 9px !important;
            border-radius: 50% !important; background: #FFFFFF !important; border: 1.5px solid #222 !important;
        }
        #st-lt-mini-island.playing .lt6-mini-disc { animation: lt6Spin 9s linear infinite !important; }

        /* 全屏高定柔焦遮罩 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(18, 18, 24, 0.36) !important;
            backdrop-filter: blur(22px) !important; -webkit-backdrop-filter: blur(22px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 14px !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        /* 主机身：奶油瓷白 + 顶部漫反射柔光层 */
        #st-lt-overlay .lt6-shell {
            width: 100% !important; max-width: 392px !important; max-height: 92vh !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            background: linear-gradient(180deg, #FFF9FB 0%, #FFFFFF 38%, #FAFAFC 100%) !important;
            border-radius: 36px !important; padding: 18px 20px 20px 20px !important;
            box-shadow: 0 32px 80px rgba(15, 15, 25, 0.22), 0 0 0 1px rgba(255, 255, 255, 0.9) inset !important;
            color: #1C1C22 !important; box-sizing: border-box !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important; position: relative !important;
        }
        #st-lt-overlay .lt6-shell::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* 1. 顶栏：玻璃圆钮 + 胶片级共听时长胶囊 */
        #st-lt-overlay .lt6-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt6-glass-btn {
            width: 34px !important; height: 34px !important; border-radius: 50% !important;
            background: rgba(255, 255, 255, 0.85) !important; border: 1px solid #EFEFF4 !important;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03) !important; color: #1C1C22 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; transition: transform 0.12s ease !important;
        }
        #st-lt-overlay .lt6-glass-btn:active { transform: scale(0.9) !important; }

        #st-lt-overlay .lt6-time-capsule {
            display: inline-flex !important; align-items: center !important; gap: 7px !important;
            background: #FFFFFF !important; border: 1px solid #F0EAEF !important;
            box-shadow: 0 4px 14px rgba(255, 107, 139, 0.06) !important;
            border-radius: 999px !important; padding: 5px 14px !important;
            font-size: 11px !important; font-weight: 700 !important; color: #2D292B !important;
            cursor: pointer !important;
        }
        #st-lt-overlay .lt6-pulse-dot {
            width: 6.5px !important; height: 6.5px !important; border-radius: 50% !important;
            background: #D4D4D8 !important; transition: all 0.3s ease !important;
        }
        #st-lt-overlay .lt6-pulse-dot.online {
            background: #FF6B8B !important; box-shadow: 0 0 8px rgba(255, 107, 139, 0.65) !important;
        }

        /* 2. 横向一体式「黑胶唱机 × 双人蓝牙耳塞画廊卡」 */
        #st-lt-overlay .lt6-player-card {
            background: rgba(255, 255, 255, 0.88) !important;
            border: 1px solid #F0EFF5 !important; border-radius: 26px !important;
            padding: 14px 16px !important;
            box-shadow: 0 10px 30px rgba(20, 20, 35, 0.04) !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }

        /* 上半部：左侧精致黑胶唱片 + 右侧歌名/双人连线头像对 */
        #st-lt-overlay .lt6-player-upper {
            display: flex !important; align-items: center !important; gap: 15px !important;
        }
        #st-lt-overlay .lt6-vinyl-box {
            width: 88px !important; height: 88px !important; flex-shrink: 0 !important; position: relative !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-lt-overlay .lt6-vinyl-ring {
            width: 88px !important; height: 88px !important; border-radius: 50% !important;
            background: radial-gradient(circle, #1E1E24 0%, #121216 67%, #2E2E36 69%, #121216 71%, #1E1E24 100%) !important;
            box-shadow: 0 10px 24px rgba(20, 20, 30, 0.16) !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            animation: lt6Spin 14s linear infinite !important; animation-play-state: paused !important;
        }
        #st-lt-overlay.is-playing .lt6-vinyl-ring { animation-play-state: running !important; }
        #st-lt-overlay .lt6-vinyl-art {
            width: 58px !important; height: 58px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 1.5px solid rgba(255,255,255,0.2) !important; position: relative !important;
        }
        #st-lt-overlay .lt6-vinyl-art::after {
            content: "" !important; position: absolute !important; left: 50% !important; top: 50% !important;
            width: 10px !important; height: 10px !important; transform: translate(-50%, -50%) !important;
            border-radius: 50% !important; background: #FFFFFF !important; border: 2px solid #1E1E24 !important;
        }

        /* 右侧：双人耳塞微距胶囊 + 歌曲信息 */
        #st-lt-overlay .lt6-info-col {
            flex: 1 !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-lt-overlay .lt6-pair-chip {
            display: inline-flex !important; align-items: center !important; gap: 6px !important;
            background: #FAF7F9 !important; border: 1px solid #F2E8EE !important;
            border-radius: 999px !important; padding: 3px 10px 3px 4px !important;
            width: fit-content !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt6-pair-ava {
            width: 20px !important; height: 20px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 1.5px solid #FFFFFF !important; background-color: #E4E4E7 !important;
        }
        #st-lt-overlay .lt6-wave-bars {
            display: inline-flex !important; align-items: center !important; gap: 2px !important; height: 11px !important;
        }
        #st-lt-overlay .lt6-wave-bars i {
            width: 2px !important; height: 4px !important; border-radius: 99px !important; background: #FF6B8B !important; display: inline-block !important;
        }
        #st-lt-overlay.is-playing .lt6-wave-bars i { animation: lt6Wave 0.7s ease-in-out infinite !important; }
        #st-lt-overlay.is-playing .lt6-wave-bars i:nth-child(2) { animation-delay: 0.15s !important; }
        #st-lt-overlay.is-playing .lt6-wave-bars i:nth-child(3) { animation-delay: 0.3s !important; }

        /* 进度条与控制整合栏 */
        #st-lt-overlay .lt6-ctrl-bar {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
        }
        #st-lt-overlay .lt6-range {
            -webkit-appearance: none !important; appearance: none !important;
            width: 100% !important; height: 4px !important; border-radius: 99px !important;
            background: #EFEFF4 !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt6-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 11px !important; height: 11px !important;
            border-radius: 50% !important; background: #1C1C22 !important; cursor: pointer !important;
            box-shadow: 0 1px 4px rgba(0,0,0,0.2) !important;
        }
        #st-lt-overlay .lt6-btn-round {
            width: 32px !important; height: 32px !important; border-radius: 50% !important;
            background: #F5F5F8 !important; color: #1C1C22 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important; transition: transform 0.1s ease !important;
        }
        #st-lt-overlay .lt6-btn-round:active { transform: scale(0.9) !important; }
        #st-lt-overlay .lt6-btn-round.main {
            width: 38px !important; height: 38px !important;
            background: #1C1C22 !important; color: #FFFFFF !important;
            box-shadow: 0 6px 14px rgba(28, 28, 34, 0.18) !important;
        }

        /* 3. 分段胶囊导航栏 */
        #st-lt-overlay .lt6-tabs {
            display: grid !important; grid-template-columns: repeat(3, 1fr) !important;
            background: #F3F3F7 !important; padding: 3.5px !important; border-radius: 16px !important;
        }
        #st-lt-overlay .lt6-tab {
            height: 30px !important; border-radius: 13px !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            font-size: 11.5px !important; font-weight: 600 !important; color: #7A7A85 !important;
            cursor: pointer !important; transition: all 0.15s ease !important; user-select: none !important;
        }
        #st-lt-overlay .lt6-tab.on {
            background: #FFFFFF !important; color: #1C1C22 !important; font-weight: 800 !important;
            box-shadow: 0 2px 8px rgba(20, 20, 30, 0.06) !important;
        }

        /* ═══ 4. 核心美学重做：韩系 Kakao × iMessage 云朵水滴聊天气泡舱 ═══ */
        #st-lt-overlay .lt6-chat-card {
            background: #FAF9FC !important;
            border: 1px solid #F0EEF5 !important; border-radius: 26px !important;
            padding: 12px 12px 10px 12px !important;
            display: flex !important; flex-direction: column !important; gap: 9px !important;
            box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.015) !important;
        }
        #st-lt-overlay .lt6-chat-viewport {
            height: 190px !important; min-height: 190px !important; max-height: 190px !important;
            overflow-y: auto !important; padding: 4px 4px !important;
            display: flex !important; flex-direction: column !important; gap: 11px !important;
        }
        #st-lt-overlay .lt6-chat-viewport::-webkit-scrollbar { width: 3px !important; }
        #st-lt-overlay .lt6-chat-viewport::-webkit-scrollbar-thumb { background: #E4E2EA !important; border-radius: 99px !important; }

        /* 系统中心微距胶囊通知 */
        #st-lt-overlay .lt6-sys-pill {
            align-self: center !important;
            background: rgba(238, 236, 244, 0.75) !important; color: #787586 !important;
            font-size: 10px !important; font-weight: 600 !important;
            padding: 3px 11px !important; border-radius: 999px !important;
            max-width: 90% !important; text-align: center !important;
        }

        /* 气泡行布局 */
        #st-lt-overlay .lt6-bub-row {
            display: flex !important; align-items: flex-end !important; gap: 8px !important;
            animation: lt6PopIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }
        #st-lt-overlay .lt6-bub-row.me {
            flex-direction: row-reverse !important;
        }
        #st-lt-overlay .lt6-bub-ava {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important; flex-shrink: 0 !important;
            border: 1.5px solid #FFFFFF !important; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08) !important;
        }
        #st-lt-overlay .lt6-bub-group {
            display: flex !important; flex-direction: column !important; max-width: 74% !important;
        }
        #st-lt-overlay .lt6-bub-row.me .lt6-bub-group {
            align-items: flex-end !important;
        }
        #st-lt-overlay .lt6-bub-row.friend .lt6-bub-group {
            align-items: flex-start !important;
        }
        #st-lt-overlay .lt6-bub-name {
            font-size: 9.5px !important; font-weight: 600 !important; color: #9A98A6 !important;
            margin: 0 4px 2px 4px !important;
        }
        #st-lt-overlay .lt6-bub-body-wrap {
            display: flex !important; align-items: flex-end !important; gap: 5px !important;
        }
        #st-lt-overlay .lt6-bub-row.me .lt6-bub-body-wrap {
            flex-direction: row-reverse !important;
        }

        /* 好友左侧气泡：纯白羊绒圆润云朵卡 */
        #st-lt-overlay .lt6-bubble {
            padding: 8.5px 13px !important;
            font-size: 12.5px !important; font-weight: 500 !important; line-height: 1.48 !important;
            word-break: break-word !important; position: relative !important;
            border-radius: 18px 18px 18px 4px !important;
            background: #FFFFFF !important; color: #1E1E24 !important;
            border: 1px solid #ECEAF2 !important;
            box-shadow: 0 3px 10px rgba(20, 20, 35, 0.035) !important;
        }

        /* 我发出的右侧气泡：支持 3 种高定韩系主题色（默认柔雾玫瑰粉渐变，告别丑黑块！） */
        #st-lt-overlay .lt6-bub-row.me .lt6-bubble[data-btheme="rose"] {
            border-radius: 18px 18px 4px 18px !important;
            background: linear-gradient(135deg, #FF7597 0%, #FF587E 100%) !important;
            color: #FFFFFF !important; border: 1px solid rgba(255, 255, 255, 0.25) !important;
            box-shadow: 0 5px 14px rgba(255, 92, 128, 0.24) !important;
        }
        #st-lt-overlay .lt6-bub-row.me .lt6-bubble[data-btheme="milk"] {
            border-radius: 18px 18px 4px 18px !important;
            background: linear-gradient(135deg, #2D2A32 0%, #1C1A20 100%) !important;
            color: #FFF9FB !important; border: 1px solid rgba(255, 255, 255, 0.12) !important;
            box-shadow: 0 5px 14px rgba(28, 26, 32, 0.16) !important;
        }
        #st-lt-overlay .lt6-bub-row.me .lt6-bubble[data-btheme="ice"] {
            border-radius: 18px 18px 4px 18px !important;
            background: linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%) !important;
            color: #FFFFFF !important; border: none !important;
            box-shadow: 0 5px 14px rgba(59, 130, 246, 0.22) !important;
        }

        /* 气泡旁微距时间戳 (KakaoTalk 经典风格) */
        #st-lt-overlay .lt6-bub-time {
            font-size: 9px !important; font-weight: 600 !important; color: #B4B2C0 !important;
            white-space: nowrap !important; margin-bottom: 2px !important;
        }

        /* 快捷耳语胶囊条 */
        #st-lt-overlay .lt6-quick-row {
            display: flex !important; align-items: center !important; gap: 6px !important;
            overflow-x: auto !important; padding: 1px 2px !important;
        }
        #st-lt-overlay .lt6-quick-row::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt6-q-pill {
            padding: 3.5px 10px !important; border-radius: 999px !important;
            background: #FFFFFF !important; border: 1px solid #EAE8F0 !important;
            font-size: 10.5px !important; font-weight: 600 !important; color: #5A5866 !important;
            white-space: nowrap !important; cursor: pointer !important; transition: all 0.12s ease !important;
        }
        #st-lt-overlay .lt6-q-pill:active { transform: scale(0.94) !important; background: #FFF0F4 !important; color: #FF587E !important; }

        /* 底部流光胶囊发送框 */
        #st-lt-overlay .lt6-composer {
            display: flex !important; align-items: center !important; gap: 8px !important;
            background: #FFFFFF !important; border: 1.5px solid #ECEAF2 !important;
            border-radius: 999px !important; padding: 4px 5px 4px 14px !important;
            box-shadow: 0 3px 12px rgba(20, 20, 35, 0.03) !important;
        }
        #st-lt-overlay .lt6-composer:focus-within {
            border-color: #FF7597 !important;
        }
        #st-lt-overlay .lt6-inp {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 12.5px !important; color: #1C1C22 !important; outline: none !important;
        }
        #st-lt-overlay .lt6-inp::placeholder { color: #A6A4B2 !important; }
        #st-lt-overlay .lt6-send-circle {
            width: 30px !important; height: 30px !important; border-radius: 50% !important;
            background: linear-gradient(135deg, #FF7597 0%, #FF587E 100%) !important;
            color: #FFFFFF !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important;
            box-shadow: 0 3px 8px rgba(255, 88, 126, 0.3) !important; transition: transform 0.1s ease !important;
        }
        #st-lt-overlay .lt6-send-circle:active { transform: scale(0.9) !important; }

        #st-lt-overlay .lt6-action-btn {
            height: 35px !important; padding: 0 14px !important; border-radius: 12px !important;
            background: #1C1C22 !important; color: #FFFFFF !important;
            font-size: 12px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important; border: none !important;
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

    async function syncNeteasePlaylistById(playlistId, listName = "网易云歌单") {
        statusSubText = "正在同步歌单…";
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
                            title: item.name || item.title || "未知歌曲",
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
                    statusSubText = `已同步 ${tracks.length} 首歌曲`;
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
            alert("请输入正确的网易云数字 UID 或歌单分享链接！");
            return;
        }
        statusSubText = `正在同步账号 ${uid}…`;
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

    async function unlockVipSongStream(song) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const kw = `${song.title} ${song.artist}`.trim();
        const cfg = loadCfg();

        statusSubText = `正在解锁《${song.title}》VIP 音源…`;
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
                statusSubText = `${song.artist} · VIP 无损`;
                overlay.classList.add("is-playing");
                updateMiniIsland();
                renderRoom();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "暂受版权限制，可点下一首";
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
            const timerEl = doc.getElementById("lt6-dur-txt");
            if (timerEl) {
                timerEl.textContent = `共听 ${formatListenDuration(c.totalListenSeconds)}`;
            }
            const miniSub = doc.getElementById("lt6-mini-sub");
            if (miniSub && roomState === "connected") {
                miniSub.textContent = `共听 ${formatListenDuration(c.totalListenSeconds)}`;
            }
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：开机 0.1 秒静默自动重连 MQTT 引擎（彻底解决更新/刷新后断开连接！）
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle";
    let roomBannerMsg = "已开启自动记忆重连 · 刷新或更新脚本不会断开房间";
    let roomBannerType = "info";

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriendProfile || {
        name: "等待好友",
        ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
        online: false
    };
    let chatHistory = loadChatHistory();

    function pushChatBubble(role, text, senderName = "", senderAva = "") {
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        chatHistory.push({
            role,
            text,
            name: senderName,
            ava: senderAva,
            time: nowStr
        });
        if (chatHistory.length > 40) chatHistory.shift();
        saveChatHistory(chatHistory);

        const box = doc.getElementById("lt6-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();
        const bTheme = loadCfg().bubbleTheme || "rose";

        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div class="lt6-sys-pill">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            const dispName = isMe ? me.name : (m.name || friendProfile.name);
            const tStr = m.time || "";

            return `
                <div class="lt6-bub-row ${isMe ? "me" : "friend"}">
                    <div class="lt6-bub-ava" style="background-image:url('${avaUrl.replace(/'/g, "\\'")}');"></div>
                    <div class="lt6-bub-group">
                        ${!isMe ? `<span class="lt6-bub-name">${dispName.replace(/</g, "&lt;")}</span>` : ""}
                        <div class="lt6-bub-body-wrap">
                            <div class="lt6-bubble" data-btheme="${bTheme}">${m.text.replace(/</g, "&lt;")}</div>
                            ${tStr ? `<span class="lt6-bub-time">${tStr}</span>` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function setRoomBanner(msg, type = "info") {
        roomBannerMsg = msg;
        roomBannerType = type;
        const el = doc.getElementById("lt6-room-banner");
        if (el) {
            el.textContent = msg;
            const colors = {
                info: { bg: "#F4F4F8", fg: "#52525B" },
                wait: { bg: "#FEF3C7", fg: "#B45309" },
                ok:   { bg: "#DCFCE7", fg: "#15803D" },
                err:  { bg: "#FFE4E6", fg: "#BE123C" }
            }[type] || { bg: "#F4F4F8", fg: "#52525B" };
            el.style.background = colors.bg;
            el.style.color = colors.fg;
        }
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
                name: data.profile.name || "好友",
                ava: data.profile.ava || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
                online: true
            };
            roomState = "connected";
            // 持久化缓存好友资料，这样下次刷新网页瞬间就能直接显示好友头像和名字！
            const c = loadCfg();
            c.savedFriendProfile = friendProfile;
            saveCfg(c);

            if (wasOffline) {
                setRoomBanner(`🟢 已与「${friendProfile.name}」在房间【${c.roomCode}】实时同步中`, "ok");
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
                pushChatBubble("sys", `🎵 ${friendProfile.name} 切到了《${data.song.title}》`);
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

    // 进入/静默重连云端房间（silent=true 时代表开机自动后台重连）
    async function enterCloudRoom(rawCode, silent = false) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) return;

        if (!silent) {
            audio.muted = false;
            audio.play().then(() => { if (!isPlaying) audio.pause(); }).catch(() => {});
        }

        const c = loadCfg();
        c.roomCode = clean;
        c.autoReconnect = true; // 记录开启自动重连，下次刷新网页自动进房！
        saveCfg(c);

        roomState = "connecting";
        setRoomBanner(`正在连接房间【${clean}】…`, "wait");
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
                    reconnectPeriod: 2500 // 断网或切后台回来 2.5 秒内自动无感重连！
                });
                win.__smtMqttClient = mqttClient;

                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) {
                            if (roomState !== "connected") {
                                roomState = friendProfile.online ? "connected" : "waiting";
                                setRoomBanner(`🟢 房间【${clean}】已常驻在线（刷新不会断开）`, "ok");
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

    function leaveCloudRoom() {
        if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
        if (mqttClient) {
            try { mqttClient.end(true); } catch (e) {}
            mqttClient = null;
        }
        const c = loadCfg();
        c.autoReconnect = false;
        c.savedFriendProfile = null;
        saveCfg(c);

        roomState = "idle";
        friendProfile = { name: "等待好友", ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg", online: false };
        setRoomBanner("已手动退出房间", "info");
        updateMiniIsland();
        renderRoom();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：全新首尔画廊 UI 渲染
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
            <div class="lt6-mini-disc" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:132px;">
                <span style="font-size:11px;font-weight:800;color:#1C1C22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt6-mini-sub" style="font-size:9.5px;color:#FF587E;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${roomState === "connected" ? `共听 ${formatListenDuration(cfg.totalListenSeconds)}` : song.artist.replace(/</g, "&lt;")}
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

        let bottomStageHtml = "";

        // ── 分栏 1：韩系 Kakao × iMessage 云朵水滴聊天气泡舱 ──
        if (cfg.activeTab === "chat") {
            const curBTheme = cfg.bubbleTheme || "rose";
            bottomStageHtml = `
                <div class="lt6-chat-card">
                    <!-- 顶部微距状态与气泡配色秒切条 -->
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;">
                        <span style="font-size:10.5px;font-weight:700;color:#8E8C99;">
                            ${roomState === "connected" ? `🟢 与 ${friendProfile.name} 实时耳语中 (房间 ${cfg.roomCode})` : `⏳ 房间 ${cfg.roomCode} 自动守候中…`}
                        </span>
                        <div style="display:flex;align-items:center;gap:5px;">
                            <span style="font-size:9.5px;color:#A6A4B2;">气泡色:</span>
                            <span data-bcolor="rose" style="width:13px;height:13px;border-radius:50%;background:linear-gradient(135deg,#FF7597,#FF587E);cursor:pointer;border:1.5px solid ${curBTheme === "rose" ? "#1C1C22" : "#FFF"};" title="柔雾玫瑰粉"></span>
                            <span data-bcolor="milk" style="width:13px;height:13px;border-radius:50%;background:#26242B;cursor:pointer;border:1.5px solid ${curBTheme === "milk" ? "#FF7597" : "#FFF"};" title="奶油黑巧"></span>
                            <span data-bcolor="ice" style="width:13px;height:13px;border-radius:50%;background:linear-gradient(135deg,#60A5FA,#3B82F6);cursor:pointer;border:1.5px solid ${curBTheme === "ice" ? "#1C1C22" : "#FFF"};" title="冰透海盐蓝"></span>
                        </div>
                    </div>

                    <!-- 消息滚动视口 -->
                    <div class="lt6-chat-viewport" id="lt6-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>

                    <!-- 快捷耳语胶囊 -->
                    <div class="lt6-quick-row">
                        <span class="lt6-q-pill" data-qmsg="这首前奏太好听了吧 🎧">前奏绝了 🎧</span>
                        <span class="lt6-q-pill" data-qmsg="把右边的耳机戴好，不许摘 🤍">把耳机戴好 🤍</span>
                        <span class="lt6-q-pill" data-qmsg="戳一戳你的右耳塞 ✨">戳戳右耳塞 ✨</span>
                        <span class="lt6-q-pill" data-qmsg="下一首换你来点歌！">下一首你点 🎵</span>
                    </div>

                    <!-- 流光胶囊发送框 -->
                    <div class="lt6-composer">
                        <input type="text" class="lt6-inp" id="lt6-chat-inp" placeholder="在耳机里对 ${friendProfile.online ? friendProfile.name.replace(/"/g, "&quot;") : "TA"} 说句悄悄话…" />
                        <div class="lt6-send-circle" id="lt6-chat-send">${ICO.send}</div>
                    </div>
                </div>
            `;
        }
        // ── 分栏 2：歌单与全网搜歌 ──
        else if (cfg.activeTab === "playlist") {
            const listRows = cfg.playlist.map((item, idx) => {
                const on = idx === (cfg.curIdx % cfg.playlist.length);
                return `
                    <div data-sidx="${idx}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:14px;background:${on ? "#FFFFFF" : "transparent"};box-shadow:${on ? "0 3px 10px rgba(0,0,0,0.04)" : "none"};cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <img src="${item.cover}" style="width:36px;height:36px;border-radius:9px;object-fit:cover;flex-shrink:0;" />
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:${on ? "800" : "600"};color:#1C1C22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:#8E8C99;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:10.5px;font-weight:700;color:${on ? "#FF587E" : "#B4B2C0"};">${on && isPlaying ? "播放中" : "点播"}</span>
                    </div>
                `;
            }).join("");

            bottomStageHtml = `
                <div class="lt6-chat-card">
                    <div style="display:flex;gap:7px;">
                        <div style="flex:1;height:35px;background:#FFFFFF;border:1px solid #ECEAF2;border-radius:12px;padding:0 11px;display:flex;align-items:center;gap:6px;color:#8E8C99;">
                            ${ICO.search}
                            <input type="text" id="lt6-search-inp" placeholder="搜索歌名/歌手直接双人点播…" style="width:100%;border:none;background:transparent;font-size:12px;color:#1C1C22;outline:none;" />
                        </div>
                        <button type="button" class="lt6-action-btn" id="lt6-search-btn">搜索</button>
                    </div>
                    <div style="height:195px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;">
                        ${listRows}
                    </div>
                </div>
            `;
        }
        // ── 分栏 3：联机暗号配对 & 网易云歌单绑定 ──
        else if (cfg.activeTab === "room") {
            const bannerColors = {
                info: { bg: "#F4F4F8", fg: "#52525B" },
                wait: { bg: "#FEF3C7", fg: "#B45309" },
                ok:   { bg: "#DCFCE7", fg: "#15803D" },
                err:  { bg: "#FFE4E6", fg: "#BE123C" }
            }[roomBannerType] || { bg: "#F4F4F8", fg: "#52525B" };

            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border-radius:12px;background:#FFFFFF;border:1px solid #ECEAF2;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                        <img src="${p.cover}" style="width:30px;height:30px;border-radius:7px;object-fit:cover;" />
                        <span style="font-size:12px;font-weight:700;color:#1C1C22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")} (${p.count})</span>
                    </div>
                    <span style="font-size:11px;font-weight:700;color:#FF587E;">导入 ›</span>
                </div>
            `).join("");

            bottomStageHtml = `
                <div class="lt6-chat-card" style="max-height:240px;overflow-y:auto;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:12px;font-weight:800;color:#1C1C22;">双人常驻联机暗号 (刷新自动重连)</span>
                        <span id="lt6-clear-chat" style="font-size:10.5px;color:#8E8C99;cursor:pointer;">清空聊天记录</span>
                    </div>
                    <div id="lt6-room-banner" style="padding:7px 10px;border-radius:10px;background:${bannerColors.bg};color:${bannerColors.fg};font-size:11px;font-weight:700;">
                        ${roomBannerMsg.replace(/</g, "&lt;")}
                    </div>
                    <div style="display:flex;gap:7px;">
                        <input type="text" id="lt6-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:82px;height:35px;background:#FFFFFF;border:1px solid #ECEAF2;border-radius:12px;text-align:center;font-size:13.5px;font-weight:800;color:#1C1C22;outline:none;" />
                        <button type="button" class="lt6-action-btn" id="lt6-btn-enter" style="flex:1;background:linear-gradient(135deg,#FF7597,#FF587E)!important;">
                            ${roomState === "connected" ? `🟢 已与 ${friendProfile.name} 保持连接` : "⚡ 立即同步此房间号"}
                        </button>
                    </div>

                    <div style="border-top:1px solid #ECEAF2;padding-top:8px;margin-top:2px;">
                        <div style="font-size:12px;font-weight:800;color:#1C1C22;margin-bottom:6px;">导入网易云歌单 / 绑定 UID</div>
                        <div style="display:flex;gap:7px;">
                            <input type="text" id="lt6-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云歌单链接 / UID…" style="flex:1;height:34px;background:#FFFFFF;border:1px solid #ECEAF2;border-radius:12px;padding:0 10px;font-size:11.5px;color:#1C1C22;outline:none;" />
                            <button type="button" class="lt6-action-btn" id="lt6-ne-sync-btn" style="height:34px!important;">同步</button>
                        </div>
                        ${userPls ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:7px;">${userPls}</div>` : ""}
                    </div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="lt6-shell">
                <!-- 1. 顶栏：收起按钮 + 实时共听时长计时器 + 网易云设置按钮 -->
                <div class="lt6-top">
                    <div class="lt6-glass-btn" id="lt6-btn-min" title="最小化回灵动岛">${ICO.fold}</div>

                    <div class="lt6-time-capsule" id="lt6-timer-badge" title="点击可修改共同听歌纪念时长">
                        <span class="lt6-pulse-dot ${isPlaying || roomState === "connected" ? "online" : ""}"></span>
                        <span id="lt6-dur-txt">共听 ${formatListenDuration(cfg.totalListenSeconds)}</span>
                    </div>

                    <div class="lt6-glass-btn" id="lt6-btn-top-ne" title="房间与网易云歌单设置">${ICO.netease}</div>
                </div>

                <!-- 2. 横向一体式「黑胶唱机 × 双人蓝牙耳塞画廊卡」 -->
                <div class="lt6-player-card">
                    <div class="lt6-player-upper">
                        <!-- 左侧旋转黑胶 -->
                        <div class="lt6-vinyl-box">
                            <div class="lt6-vinyl-ring">
                                <div class="lt6-vinyl-art" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
                            </div>
                        </div>

                        <!-- 右侧双人头像胶囊 + 歌名 + 解锁VIP -->
                        <div class="lt6-info-col">
                            <div class="lt6-pair-chip" id="lt6-edit-me" title="点击修改昵称">
                                <div style="display:flex;align-items:center;">
                                    <div class="lt6-pair-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                                    <div class="lt6-pair-ava" style="margin-left:-6px;background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.5"};"></div>
                                </div>
                                <span style="font-size:10.5px;font-weight:700;color:#2D292B;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                    ${me.name.replace(/</g, "&lt;")} & ${friendProfile.name.replace(/</g, "&lt;")}
                                </span>
                                <span class="lt6-wave-bars"><i></i><i></i><i></i></span>
                            </div>

                            <div style="font-size:16px;font-weight:800;color:#1C1C22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:-0.2px;">
                                ${song.title.replace(/</g, "&lt;")}
                            </div>
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                                <span style="font-size:11.5px;color:#8E8C99;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                    ${(statusSubText || song.artist).replace(/</g, "&lt;")}
                                </span>
                                <span id="lt6-force-vip" style="display:inline-flex;align-items:center;gap:3px;background:#FFF0F4;color:#FF587E;padding:2px 8px;border-radius:99px;font-size:10px;font-weight:700;cursor:pointer;flex-shrink:0;" title="若VIP歌曲无声点此一键换源">
                                    ${ICO.sparkle}<span>解锁VIP</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- 下半部：进度条与播放圆钮一体行 -->
                    <div class="lt6-ctrl-bar">
                        <span id="lt6-t-cur" style="font-size:10px;font-weight:600;color:#A6A4B2;font-variant-numeric:tabular-nums;width:28px;">${formatTime(audio.currentTime)}</span>
                        <input type="range" class="lt6-range" id="lt6-prog" min="0" max="100" value="0" style="flex:1;" />
                        <span id="lt6-t-dur" style="font-size:10px;font-weight:600;color:#A6A4B2;font-variant-numeric:tabular-nums;width:28px;text-align:right;">${formatTime(audio.duration || 215)}</span>

                        <div style="display:flex;align-items:center;gap:5px;margin-left:4px;">
                            <div class="lt6-btn-round" id="lt6-btn-prev">${ICO.prev}</div>
                            <div class="lt6-btn-round main" id="lt6-btn-play">${isPlaying ? ICO.pause : ICO.play}</div>
                            <div class="lt6-btn-round" id="lt6-btn-next">${ICO.next}</div>
                        </div>
                    </div>
                </div>

                <!-- 3. 三栏胶囊切换器 -->
                <div class="lt6-tabs">
                    <div class="lt6-tab ${cfg.activeTab === "chat" ? "on" : ""}" data-tab="chat">
                        <span>耳语聊天</span>
                    </div>
                    <div class="lt6-tab ${cfg.activeTab === "playlist" ? "on" : ""}" data-tab="playlist">
                        <span>共听歌单 (${cfg.playlist.length})</span>
                    </div>
                    <div class="lt6-tab ${cfg.activeTab === "room" ? "on" : ""}" data-tab="room">
                        <span>${roomState === "connected" ? "🟢 房间已连" : "房间与歌单源"}</span>
                    </div>
                </div>

                <!-- 4. 下方大空间舞台 -->
                ${bottomStageHtml}
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt6-btn-min").onclick = () => overlay.classList.remove("open");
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
        doc.getElementById("lt6-btn-top-ne").onclick = () => switchTab("room");

        // 切换气泡主题色
        overlay.querySelectorAll("[data-bcolor]").forEach((dot) => {
            dot.onclick = () => {
                const c = loadCfg();
                c.bubbleTheme = dot.getAttribute("data-bcolor");
                saveCfg(c);
                renderRoom();
            };
        });

        doc.getElementById("lt6-timer-badge").onclick = () => {
            const c = loadCfg();
            const curMin = Math.round((c.totalListenSeconds || 0) / 60);
            const inp = prompt("自定义你们的累计共同听歌分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                c.totalListenSeconds = Math.max(0, Math.round(Number(inp) * 60));
                saveCfg(c);
                renderRoom();
            }
        };

        doc.getElementById("lt6-edit-me").onclick = () => {
            const name = prompt("修改展示给好友的昵称：", me.name);
            if (name && name.trim()) {
                const c = loadCfg();
                c.neteaseUser = c.neteaseUser || { avatarUrl: me.ava, playlists: [] };
                c.neteaseUser.nickname = name.trim();
                saveCfg(c);
                publishToRoom({ type: "HELLO", profile: getMyProfile() });
                renderRoom();
            }
        };

        doc.getElementById("lt6-btn-play").onclick = togglePlay;
        doc.getElementById("lt6-btn-prev").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx - 1 + c.playlist.length) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt6-btn-next").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx + 1) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt6-force-vip").onclick = () => unlockVipSongStream(getCurrentSong());

        const prog = doc.getElementById("lt6-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        // 聊天发送
        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt, me.name, me.ava);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt6-chat-inp");
        const chatSendBtn = doc.getElementById("lt6-chat-send");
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
        const chatBox = doc.getElementById("lt6-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        // 歌单与搜歌
        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => {
                const c = loadCfg(); c.curIdx = Number(row.getAttribute("data-sidx"));
                saveCfg(c); playCurrentSong(true);
            };
        });
        const doSearchSong = async () => {
            const kw = (doc.getElementById("lt6-search-inp")?.value || "").trim();
            if (!kw) return;
            statusSubText = `正在搜索《${kw}》…`;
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
        doc.getElementById("lt6-search-btn")?.addEventListener("click", doSearchSong);
        doc.getElementById("lt6-search-inp")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doSearchSong(); });

        // 房间与网易云设置
        const enterBtn = doc.getElementById("lt6-btn-enter");
        if (enterBtn) {
            enterBtn.onclick = (e) => {
                e.stopPropagation();
                enterCloudRoom(doc.getElementById("lt6-room-inp")?.value || "0520", false);
            };
        }
        doc.getElementById("lt6-clear-chat")?.addEventListener("click", () => {
            chatHistory = [{ role: "sys", text: "✨ 聊天记录已清空" }];
            saveChatHistory(chatHistory);
            renderRoom();
        });
        doc.getElementById("lt6-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt6-ne-inp")?.value || "";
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
        const curEl = doc.getElementById("lt6-t-cur");
        const durEl = doc.getElementById("lt6-t-dur");
        const prog = doc.getElementById("lt6-prog");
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
        const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "DUO";
        const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
        if (icoBox) icoBox.innerHTML = ICO.appTile;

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

    // 🔥 核心：脚本启动后自动静默连回上次的房间！以后无论怎么刷新网页或更新脚本，永远不断联！
    const startCfg = loadCfg();
    if (startCfg.autoReconnect && startCfg.roomCode) {
        setTimeout(() => {
            enterCloudRoom(startCfg.roomCode, true);
        }, 300);
    }
})();
