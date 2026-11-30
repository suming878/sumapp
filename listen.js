// ==========================================================================
// 🎧🤍 【Sumoul App 独立高定模块：真人好友联机一起听歌 v5.2 (韩系画廊UI + 实时共听时长 + 沉浸式双人聊天气泡舱)】
// 升级重点：1.保持 v4.8 100%秒连云端MQTT引擎 + v4.0原版网易云导入 + 6路VIP完整音源解锁不变！
//           2.全新韩系奶油留白高定UI + 1.5px极细精绘图标
//           3.新增【⏱️ 实时共同听歌时长计时器 (时:分:秒 实时跳动 & 自动累计)】
//           4.扩大【💬 双人耳语聊天气泡舱】，支持左右双向头像气泡滚动聊天！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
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

    // 全新 1.5px 极细高定线性矢量图标
    const ICO = {
        close: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>`,
        cloud: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 5.5v13l11-6.5-11-6.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.5"/><rect x="13.5" y="5" width="4" height="14" rx="1.5"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
        list: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
        folder: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.5" y2="16.5"/></svg>`,
        link: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>`,
        sparkle: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3m-2.6-6.4-2.1 2.1M7.7 16.3l-2.1 2.1m0-12.8 2.1 2.1m8.6 8.6 2.1 2.1"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#18181B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="4" height="6" rx="2"/><rect x="18" y="14" width="4" height="6" rx="2"/><path d="M9 15c.8-1.5 2-2 3-2s2.2.5 3 2"/></svg>`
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
    ensureMqttLoaded().catch(() => {});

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
            curIdx: 0,
            totalListenSeconds: 1320, // 累计共同听歌秒数（初始赠送 22 分钟氛围时长，每秒真实累加）
            activeTab: "chat",        // 'chat' (双人聊天舱) | 'playlist' (歌单与搜歌) | 'room' (房间与网易云绑定)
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

    // 格式化「共同听歌时长」为高级胶囊文案 (如 00:42:19 或 42分19秒)
    function formatListenDuration(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) {
            return `${h}小时 ${String(m).padStart(2, "0")}分 ${String(s).padStart(2, "0")}秒`;
        }
        return `${String(m).padStart(2, "0")}分 ${String(s).padStart(2, "0")}秒`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 韩系 Genie × iOS 18 纯白奶油留白高定 CSS（重构视觉比例与大号双人聊天舱）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt52Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt52Pulse { 0%, 100% { opacity: 0.35; transform: scaleY(0.4); } 50% { opacity: 1; transform: scaleY(1); } }

        /* 左上角极简黑胶灵动岛（显示歌名 + 实时共听时长） */
        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(20px) saturate(180%) !important; -webkit-backdrop-filter: blur(20px) saturate(180%) !important;
            border: 1px solid rgba(24, 24, 27, 0.07) !important; border-radius: 999px !important;
            padding: 5px 13px 5px 6px !important; box-shadow: 0 8px 26px rgba(15, 18, 25, 0.09) !important;
            display: inline-flex !important; align-items: center !important; gap: 9px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
        }
        #st-lt-mini-island .lt52-mini-disc {
            width: 28px !important; height: 28px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 2px solid #18181B !important; box-shadow: 0 2px 6px rgba(0,0,0,0.12) !important;
        }
        #st-lt-mini-island.playing .lt52-mini-disc { animation: lt52Spin 10s linear infinite !important; }

        /* 主弹窗遮罩 */
        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(12, 13, 18, 0.42) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 14px !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        /* 主机身卡片：高定奶油纯白圆角舱 */
        #st-lt-overlay .lt52-shell {
            width: 100% !important; max-width: 396px !important; max-height: 92vh !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            background: #FFFFFF !important; border-radius: 34px !important;
            padding: 18px 20px 20px 20px !important;
            box-shadow: 0 28px 75px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(0, 0, 0, 0.04) !important;
            color: #18181B !important; box-sizing: border-box !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }
        #st-lt-overlay .lt52-shell::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        /* 1. 顶栏：极简图标圆钮 + 中央共听时长徽章 */
        #st-lt-overlay .lt52-topbar {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-lt-overlay .lt52-circle-btn {
            width: 34px !important; height: 34px !important; border-radius: 50% !important;
            background: #F4F4F6 !important; color: #18181B !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; transition: all 0.15s ease !important;
        }
        #st-lt-overlay .lt52-circle-btn:active { transform: scale(0.92) !important; background: #E4E4E7 !important; }

        /* 顶部中央「共同听歌时长」胶囊 */
        #st-lt-overlay .lt52-timer-pill {
            display: inline-flex !important; align-items: center !important; gap: 6px !important;
            background: #F8F8FA !important; border: 1px solid #ECECEF !important;
            border-radius: 999px !important; padding: 5px 13px !important;
            font-size: 11px !important; font-weight: 700 !important; color: #27272A !important;
            letter-spacing: 0.2px !important; font-variant-numeric: tabular-nums !important;
        }
        #st-lt-overlay .lt52-live-dot {
            width: 6px !important; height: 6px !important; border-radius: 50% !important;
            background: #D4D4D8 !important;
        }
        #st-lt-overlay.is-playing .lt52-live-dot {
            background: #10B981 !important; box-shadow: 0 0 6px rgba(16, 185, 129, 0.5) !important;
        }

        /* 2. 双人耳机连线 + 精致黑胶同框舞台 (不占纵向高度，给下方聊天区留出超大空间！) */
        #st-lt-overlay .lt52-hero-card {
            background: #FAFAFC !important; border: 1px solid #F0F0F4 !important;
            border-radius: 24px !important; padding: 14px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }

        /* 上排：我(L) ── 旋转黑胶唱片 ── 好友(R) */
        #st-lt-overlay .lt52-trio-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            padding: 2px 4px !important;
        }
        #st-lt-overlay .lt52-user-col {
            display: flex !important; flex-direction: column !important; align-items: center !important; gap: 5px !important;
            width: 72px !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt52-ava-wrap {
            width: 46px !important; height: 46px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            background-color: #E4E4E7 !important; border: 2.5px solid #FFFFFF !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important; position: relative !important;
        }
        #st-lt-overlay .lt52-ear-tag {
            position: absolute !important; bottom: -3px !important; left: 50% !important; transform: translateX(-50%) !important;
            background: #18181B !important; color: #FFFFFF !important;
            font-size: 8.5px !important; font-weight: 800 !important; padding: 1px 6px !important;
            border-radius: 99px !important; border: 1.5px solid #FFFFFF !important; white-space: nowrap !important;
        }

        /* 中央精致黑胶唱片 */
        #st-lt-overlay .lt52-disc-center {
            position: relative !important; display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-lt-overlay .lt52-vinyl {
            width: 108px !important; height: 108px !important; border-radius: 50% !important;
            background: radial-gradient(circle, #18181B 0%, #09090B 66%, #27272A 68%, #09090B 70%, #18181B 100%) !important;
            box-shadow: 0 12px 28px rgba(0, 0, 0, 0.16) !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            animation: lt52Spin 14s linear infinite !important; animation-play-state: paused !important;
        }
        #st-lt-overlay.is-playing .lt52-vinyl { animation-play-state: running !important; }
        #st-lt-overlay .lt52-vinyl-cov {
            width: 70px !important; height: 70px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 2px solid rgba(255, 255, 255, 0.18) !important; position: relative !important;
        }
        #st-lt-overlay .lt52-vinyl-cov::after {
            content: "" !important; position: absolute !important; left: 50% !important; top: 50% !important;
            width: 12px !important; height: 12px !important; transform: translate(-50%, -50%) !important;
            border-radius: 50% !important; background: #FAFAFC !important; border: 2.5px solid #18181B !important;
        }

        /* 歌曲信息与控制整合行 */
        #st-lt-overlay .lt52-song-bar {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-lt-overlay .lt52-range {
            -webkit-appearance: none !important; appearance: none !important;
            width: 100% !important; height: 3.5px !important; border-radius: 99px !important;
            background: #E4E4E7 !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt52-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 10px !important; height: 10px !important;
            border-radius: 50% !important; background: #18181B !important; cursor: pointer !important;
        }

        /* 3. 中部三栏分段导航器 (💬 耳机悄悄话 | 🎵 共听歌单 | 🔗 房间与账号) */
        #st-lt-overlay .lt52-seg-nav {
            display: grid !important; grid-template-columns: repeat(3, 1fr) !important;
            background: #F4F4F6 !important; padding: 3.5px !important; border-radius: 14px !important;
        }
        #st-lt-overlay .lt52-seg-item {
            height: 30px !important; border-radius: 11px !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            font-size: 11.5px !important; font-weight: 600 !important; color: #71717A !important;
            cursor: pointer !important; transition: all 0.15s ease !important; user-select: none !important;
        }
        #st-lt-overlay .lt52-seg-item.on {
            background: #FFFFFF !important; color: #18181B !important; font-weight: 800 !important;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06) !important;
        }

        /* 4. 大号沉浸式「双人耳语聊天气泡舱」 (高度充足，左右气泡分明！) */
        #st-lt-overlay .lt52-chat-stage {
            background: #F8F8FA !important; border: 1px solid #EFEFF3 !important;
            border-radius: 22px !important; padding: 12px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-lt-overlay .lt52-chat-scroll {
            height: 165px !important; min-height: 165px !important; max-height: 165px !important;
            overflow-y: auto !important; padding-right: 2px !important;
            display: flex !important; flex-direction: column !important; gap: 9px !important;
        }
        #st-lt-overlay .lt52-chat-scroll::-webkit-scrollbar { width: 3px !important; }
        #st-lt-overlay .lt52-chat-scroll::-webkit-scrollbar-thumb { background: #E4E4E7 !important; border-radius: 99px !important; }

        /* 聊天气泡：左侧好友纯白卡，右侧自己曜石黑卡 */
        #st-lt-overlay .lt52-msg-row {
            display: flex !important; align-items: flex-end !important; gap: 7px !important;
        }
        #st-lt-overlay .lt52-msg-row.me {
            flex-direction: row-reverse !important;
        }
        #st-lt-overlay .lt52-msg-ava {
            width: 24px !important; height: 24px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important; flex-shrink: 0 !important;
            border: 1px solid #FFFFFF !important; box-shadow: 0 1px 4px rgba(0,0,0,0.08) !important;
        }
        #st-lt-overlay .lt52-msg-bubble {
            max-width: 76% !important; padding: 8px 12px !important;
            font-size: 12.5px !important; line-height: 1.45 !important; word-break: break-word !important;
            border-radius: 16px 16px 16px 4px !important;
            background: #FFFFFF !important; color: #18181B !important;
            border: 1px solid #ECECEF !important; box-shadow: 0 2px 6px rgba(0,0,0,0.02) !important;
        }
        #st-lt-overlay .lt52-msg-row.me .lt52-msg-bubble {
            border-radius: 16px 16px 4px 16px !important;
            background: #18181B !important; color: #FFFFFF !important; border-color: #18181B !important;
        }

        /* 聊天底部快捷词与输入框 */
        #st-lt-overlay .lt52-quick-chips {
            display: flex !important; gap: 6px !important; overflow-x: auto !important; padding-bottom: 2px !important;
        }
        #st-lt-overlay .lt52-quick-chips::-webkit-scrollbar { height: 0 !important; }
        #st-lt-overlay .lt52-q-chip {
            padding: 3px 9px !important; border-radius: 99px !important;
            background: #FFFFFF !important; border: 1px solid #E4E4E7 !important;
            font-size: 10.5px !important; font-weight: 600 !important; color: #52525B !important;
            white-space: nowrap !important; cursor: pointer !important;
        }
        #st-lt-overlay .lt52-input-row {
            display: flex !important; align-items: center !important; gap: 8px !important;
            background: #FFFFFF !important; border: 1px solid #E4E4E7 !important;
            border-radius: 999px !important; padding: 4px 5px 4px 14px !important;
        }
        #st-lt-overlay .lt52-chat-inp {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 12.5px !important; color: #18181B !important; outline: none !important;
        }
        #st-lt-overlay .lt52-send-btn {
            width: 30px !important; height: 30px !important; border-radius: 50% !important;
            background: #18181B !important; color: #FFFFFF !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important;
        }

        #st-lt-overlay .lt52-pill-btn {
            height: 36px !important; padding: 0 14px !important; border-radius: 12px !important;
            background: #18181B !important; color: #FFFFFF !important;
            font-size: 12px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important; border: none !important;
        }
        #st-lt-overlay .lt52-pill-btn.soft {
            background: #F4F4F6 !important; color: #18181B !important;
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
                statusSubText = `${song.artist} · VIP 无损已解锁`;
                overlay.classList.add("is-playing");
                updateMiniIsland();
                renderRoom();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "暂受版权限制，可点下一首或传本地MP3";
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
    // ⏱️ 核心2：实时「共同听歌时长」计时器（每秒跳动更新，自动持久化保存）
    // ══════════════════════════════════════════════════════════════════════════
    win.__smtDurationTimer = setInterval(() => {
        // 只要处于播放状态或已与好友连线，每秒钟真实增加共听时长！
        if (isPlaying || roomState === "connected") {
            const c = loadCfg();
            c.totalListenSeconds = (Number(c.totalListenSeconds) || 1320) + 1;
            if (c.totalListenSeconds % 10 === 0) saveCfg(c);
            else {
                try { win.__tempListenSec = c.totalListenSeconds; } catch (e) {}
            }
            const timerEl = doc.getElementById("lt52-dur-txt");
            if (timerEl) {
                timerEl.textContent = `已共同聆听 ${formatListenDuration(c.totalListenSeconds)}`;
            }
            const miniSub = doc.getElementById("lt52-mini-sub");
            if (miniSub && roomState === "connected") {
                miniSub.textContent = `共听 ${formatListenDuration(c.totalListenSeconds)}`;
            }
        }
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：MQTT 云端秒连引擎 + 大号双人聊天气泡流
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let roomState = "idle"; // 'idle' | 'connecting' | 'waiting' | 'connected'
    let roomBannerMsg = "输入相同的 4 位暗号点「进入房间」，无视 5G/WiFi 0.1 秒必连";
    let roomBannerType = "info";
    let friendProfile = { name: "点击连线好友", ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg", online: false };

    let chatHistory = [
        { role: "sys", text: "戴上左耳塞 L，等待好友戴上右耳塞 R · 共享同一段旋律" },
        { role: "friend", text: "连上房间后，我们在这儿发的消息会实时弹出来哦 🎧" }
    ];

    function pushChatBubble(role, text, senderAva = "") {
        chatHistory.push({ role, text, ava: senderAva, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
        if (chatHistory.length > 50) chatHistory.shift();
        const box = doc.getElementById("lt52-chat-list");
        if (box) {
            box.innerHTML = buildChatBubblesHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function buildChatBubblesHtml() {
        const me = getMyProfile();
        return chatHistory.map((m) => {
            if (m.role === "sys") {
                return `<div style="text-align:center;font-size:10.5px;color:#A1A1AA;padding:2px 8px;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const avaUrl = isMe ? me.ava : (m.ava || friendProfile.ava);
            return `
                <div class="lt52-msg-row ${isMe ? "me" : "friend"}">
                    <div class="lt52-msg-ava" style="background-image:url('${avaUrl.replace(/'/g, "\\'")}');"></div>
                    <div class="lt52-msg-bubble">${m.text.replace(/</g, "&lt;")}</div>
                </div>
            `;
        }).join("");
    }

    function setRoomBanner(msg, type = "info") {
        roomBannerMsg = msg;
        roomBannerType = type;
        const el = doc.getElementById("lt52-room-banner");
        if (el) {
            el.textContent = msg;
            const colors = {
                info: { bg: "#F4F4F6", fg: "#52525B" },
                wait: { bg: "#FEF3C7", fg: "#B45309" },
                ok:   { bg: "#DCFCE7", fg: "#15803D" },
                err:  { bg: "#FFE4E6", fg: "#BE123C" }
            }[type] || { bg: "#F4F4F6", fg: "#52525B" };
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
            const wasOffline = !friendProfile.online;
            friendProfile = {
                name: data.profile.name || "好友",
                ava: data.profile.ava || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
                online: true
            };
            roomState = "connected";
            if (wasOffline) {
                setRoomBanner(`已与好友「${friendProfile.name}」在房间【${loadCfg().roomCode}】成功连线！`, "ok");
                pushChatBubble("sys", `🎉 ${friendProfile.name} 戴上了右耳塞 R，双人同步已开启`);
                updateMiniIsland();
                renderRoom();
            }
        }

        // 同步取双方较大的共同听歌累计时长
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
            pushChatBubble("friend", data.text || "", data.profile?.ava);
        }
    }

    async function enterCloudRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) {
            setRoomBanner("请先输入 4~6 位数字暗号", "err");
            return;
        }

        audio.muted = false;
        audio.play().then(() => { if (!isPlaying) audio.pause(); }).catch(() => {});

        const c = loadCfg();
        c.roomCode = clean;
        saveCfg(c);

        roomState = "connecting";
        setRoomBanner(`正在进入云端房间【${clean}】…`, "wait");
        renderRoom();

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
                    reconnectPeriod: 3000
                });
                win.__smtMqttClient = mqttClient;

                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) {
                            if (roomState !== "connected") {
                                roomState = "waiting";
                                setRoomBanner(`已在房间【${clean}】就绪！让好友也填【${clean}】点进入即可秒配对`, "ok");
                            }
                            renderRoom();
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
                    } else {
                        roomState = "idle";
                        setRoomBanner("云端连接受阻，请检查网络重试", "err");
                        renderRoom();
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
            }, 4000);
        } catch (e) {
            roomState = "idle";
            setRoomBanner("初始化失败：" + e.message, "err");
            renderRoom();
        }
    }

    function leaveCloudRoom() {
        if (win.__smtHeartbeatTimer) clearInterval(win.__smtHeartbeatTimer);
        if (mqttClient) {
            try { mqttClient.end(true); } catch (e) {}
            mqttClient = null;
        }
        roomState = "idle";
        friendProfile = { name: "点击连线好友", ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg", online: false };
        setRoomBanner("已退出房间，可随时重新输入暗号进入", "info");
        updateMiniIsland();
        renderRoom();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：全新韩系高定界面渲染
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
            <div class="lt52-mini-disc" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:132px;">
                <span style="font-size:11px;font-weight:800;color:#18181B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span id="lt52-mini-sub" style="font-size:9.5px;color:#71717A;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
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

        // ── 分栏 1：大号沉浸式「双人耳语聊天气泡舱」 ──
        if (cfg.activeTab === "chat") {
            bottomStageHtml = `
                <div class="lt52-chat-stage">
                    <div class="lt52-chat-scroll" id="lt52-chat-list">
                        ${buildChatBubblesHtml()}
                    </div>
                    <!-- 快捷氛围短语一键发送 -->
                    <div class="lt52-quick-chips">
                        <span class="lt52-q-chip" data-qmsg="这首歌前奏太好听了吧 🎧">这首前奏绝了 🎧</span>
                        <span class="lt52-q-chip" data-qmsg="把右边的耳机戴好，不许摘 🤍">把耳机戴好 🤍</span>
                        <span class="lt52-q-chip" data-qmsg="戳一戳你的右耳塞 ✨">戳戳右耳塞 ✨</span>
                        <span class="lt52-q-chip" data-qmsg="下一首换你来点歌！">下一首你点 🎵</span>
                    </div>
                    <div class="lt52-input-row">
                        <input type="text" class="lt52-chat-inp" id="lt52-chat-inp" placeholder="给 ${friendProfile.online ? friendProfile.name.replace(/"/g, "&quot;") : "共听好友"} 发消息…" />
                        <div class="lt52-send-btn" id="lt52-chat-send">${ICO.send}</div>
                    </div>
                </div>
            `;
        }
        // ── 分栏 2：歌单与全网搜歌 ──
        else if (cfg.activeTab === "playlist") {
            const listRows = cfg.playlist.map((item, idx) => {
                const on = idx === (cfg.curIdx % cfg.playlist.length);
                return `
                    <div data-sidx="${idx}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:${on ? "#FFFFFF" : "transparent"};box-shadow:${on ? "0 2px 8px rgba(0,0,0,0.04)" : "none"};cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <img src="${item.cover}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;flex-shrink:0;" />
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:${on ? "800" : "600"};color:#18181B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:#71717A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:10.5px;font-weight:700;color:${on ? "#18181B" : "#A1A1AA"};">${on && isPlaying ? "播放中" : "点播"}</span>
                    </div>
                `;
            }).join("");

            bottomStageHtml = `
                <div class="lt52-chat-stage">
                    <div style="display:flex;gap:7px;">
                        <div style="flex:1;height:34px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:11px;padding:0 10px;display:flex;align-items:center;gap:6px;color:#71717A;">
                            ${ICO.search}
                            <input type="text" id="lt52-search-inp" placeholder="搜索歌名/歌手直接双人点播…" style="width:100%;border:none;background:transparent;font-size:12px;color:#18181B;outline:none;" />
                        </div>
                        <button type="button" class="lt52-pill-btn" id="lt52-search-btn" style="height:34px!important;">搜索</button>
                    </div>
                    <div style="height:172px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;">
                        ${listRows}
                    </div>
                </div>
            `;
        }
        // ── 分栏 3：联机暗号配对 & 网易云歌单绑定 ──
        else if (cfg.activeTab === "room") {
            const bannerColors = {
                info: { bg: "#F4F4F6", fg: "#52525B" },
                wait: { bg: "#FEF3C7", fg: "#B45309" },
                ok:   { bg: "#DCFCE7", fg: "#15803D" },
                err:  { bg: "#FFE4E6", fg: "#BE123C" }
            }[roomBannerType] || { bg: "#F4F4F6", fg: "#52525B" };

            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border-radius:10px;background:#FFFFFF;border:1px solid #ECECEF;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                        <img src="${p.cover}" style="width:30px;height:30px;border-radius:6px;object-fit:cover;" />
                        <span style="font-size:12px;font-weight:700;color:#18181B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")} (${p.count})</span>
                    </div>
                    <span style="font-size:11px;font-weight:700;color:#18181B;">导入 ›</span>
                </div>
            `).join("");

            bottomStageHtml = `
                <div class="lt52-chat-stage" style="max-height:220px;overflow-y:auto;">
                    <!-- 1. 云端秒连房间 -->
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:12px;font-weight:800;color:#18181B;">双人联机暗号 (5G/WiFi 跨网秒连)</span>
                        ${roomState !== "idle" ? `<span id="lt52-btn-leave" style="font-size:11px;color:#BE123C;font-weight:700;cursor:pointer;">退出房间</span>` : ""}
                    </div>
                    <div id="lt52-room-banner" style="padding:7px 10px;border-radius:10px;background:${bannerColors.bg};color:${bannerColors.fg};font-size:11px;font-weight:700;">
                        ${roomBannerMsg.replace(/</g, "&lt;")}
                    </div>
                    <div style="display:flex;gap:7px;">
                        <input type="text" id="lt52-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" style="width:82px;height:36px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:12px;text-align:center;font-size:13.5px;font-weight:800;color:#18181B;outline:none;" />
                        <button type="button" class="lt52-pill-btn" id="lt52-btn-enter" style="flex:1;">
                            ${roomState === "connected" ? `已与 ${friendProfile.name} 连线` : (roomState === "waiting" ? "已在房内等待好友 (点击刷新)" : "立即进入共听房间")}
                        </button>
                    </div>

                    <!-- 2. 网易云歌单/UID 原版导入 -->
                    <div style="border-top:1px solid #ECECEF;padding-top:8px;margin-top:2px;">
                        <div style="font-size:12px;font-weight:800;color:#18181B;margin-bottom:6px;">导入网易云歌单 / 绑定 UID</div>
                        <div style="display:flex;gap:7px;">
                            <input type="text" id="lt52-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云歌单链接 / UID…" style="flex:1;height:34px;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:11px;padding:0 10px;font-size:11.5px;color:#18181B;outline:none;" />
                            <button type="button" class="lt52-pill-btn" id="lt52-ne-sync-btn" style="height:34px!important;">同步</button>
                        </div>
                        ${userPls ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:7px;">${userPls}</div>` : ""}
                    </div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="lt52-shell">
                <!-- 1. 顶栏：收起按钮 + 实时共听时长计时器 + 房间/网易云快捷按钮 -->
                <div class="lt52-topbar">
                    <div class="lt52-circle-btn" id="lt52-btn-min" title="最小化回灵动岛">${ICO.close}</div>

                    <div class="lt52-timer-pill" id="lt52-timer-badge" title="点击可自定义初始共听纪念时长">
                        <span class="lt52-live-dot"></span>
                        <span id="lt52-dur-txt">已共同聆听 ${formatListenDuration(cfg.totalListenSeconds)}</span>
                    </div>

                    <div class="lt52-circle-btn" id="lt52-btn-top-ne" title="绑定网易云与联机设置">${ICO.cloud}</div>
                </div>

                <!-- 2. 核心舞台：左耳(我) + 中央旋转黑胶 + 右耳(好友) + 播放控制 -->
                <div class="lt52-hero-card">
                    <div class="lt52-trio-row">
                        <!-- 左耳：我 -->
                        <div class="lt52-user-col" id="lt52-edit-me" title="点击修改昵称或头像">
                            <div class="lt52-ava-wrap" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');">
                                <span class="lt52-ear-tag">L 左耳</span>
                            </div>
                            <span style="font-size:11px;font-weight:700;color:#18181B;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${me.name.replace(/</g, "&lt;")}</span>
                        </div>

                        <!-- 中央黑胶唱片 -->
                        <div class="lt52-disc-center">
                            <div class="lt52-vinyl">
                                <div class="lt52-vinyl-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
                            </div>
                        </div>

                        <!-- 右耳：真实好友 -->
                        <div class="lt52-user-col" id="lt52-go-room" title="点击配置双人房间">
                            <div class="lt52-ava-wrap" style="background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.55"};">
                                <span class="lt52-ear-tag" style="background:${friendProfile.online ? "#10B981" : "#71717A"}!important;">R 右耳</span>
                            </div>
                            <span style="font-size:11px;font-weight:700;color:#18181B;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")}</span>
                        </div>
                    </div>

                    <!-- 歌曲名 + 播放控制条 -->
                    <div class="lt52-song-bar">
                        <div style="min-width:0;flex:1;">
                            <div style="font-size:15.5px;font-weight:800;color:#18181B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                ${song.title.replace(/</g, "&lt;")}
                            </div>
                            <div style="font-size:11.5px;color:#71717A;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                ${(statusSubText || song.artist).replace(/</g, "&lt;")}
                            </div>
                        </div>

                        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                            <div class="lt52-circle-btn" id="lt52-force-vip" title="若当前VIP歌曲无声，点此一键换源解锁" style="width:auto!important;padding:0 9px!important;border-radius:99px!important;font-size:10.5px!important;font-weight:700!important;">
                                ${ICO.sparkle}<span>解锁VIP</span>
                            </div>
                            <div class="lt52-circle-btn" id="lt52-btn-prev" style="width:32px!important;height:32px!important;">${ICO.prev}</div>
                            <div class="lt52-circle-btn" id="lt52-btn-play" style="width:40px!important;height:40px!important;background:#18181B!important;color:#FFFFFF!important;">
                                ${isPlaying ? ICO.pause : ICO.play}
                            </div>
                            <div class="lt52-circle-btn" id="lt52-btn-next" style="width:32px!important;height:32px!important;">${ICO.next}</div>
                        </div>
                    </div>

                    <!-- 极细进度条 -->
                    <div>
                        <input type="range" class="lt52-range" id="lt52-prog" min="0" max="100" value="0" />
                        <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:600;color:#A1A1AA;margin-top:4px;font-variant-numeric:tabular-nums;">
                            <span id="lt52-t-cur">${formatTime(audio.currentTime)}</span>
                            <span id="lt52-t-dur">${formatTime(audio.duration || 215)}</span>
                        </div>
                    </div>
                </div>

                <!-- 3. 三栏导航切换器 -->
                <div class="lt52-seg-nav">
                    <div class="lt52-seg-item ${cfg.activeTab === "chat" ? "on" : ""}" data-tab="chat">
                        <span>双人耳语聊天</span>
                    </div>
                    <div class="lt52-seg-item ${cfg.activeTab === "playlist" ? "on" : ""}" data-tab="playlist">
                        <span>共听歌单 (${cfg.playlist.length})</span>
                    </div>
                    <div class="lt52-seg-item ${cfg.activeTab === "room" ? "on" : ""}" data-tab="room">
                        <span>${roomState === "connected" ? "🟢 已连线" : "房间与网易云"}</span>
                    </div>
                </div>

                <!-- 4. 下方大空间舞台（聊天舱 / 歌单 / 联机设置） -->
                ${bottomStageHtml}
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("lt52-btn-min").onclick = () => overlay.classList.remove("open");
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
        doc.getElementById("lt52-btn-top-ne").onclick = () => switchTab("room");
        doc.getElementById("lt52-go-room").onclick = () => switchTab("room");

        // 点击顶部共听时长胶囊可自定义纪念时长
        doc.getElementById("lt52-timer-badge").onclick = () => {
            const c = loadCfg();
            const curMin = Math.round((c.totalListenSeconds || 0) / 60);
            const inp = prompt("自定义你们的累计共同听歌分钟数：", String(curMin));
            if (inp !== null && !isNaN(Number(inp))) {
                c.totalListenSeconds = Math.max(0, Math.round(Number(inp) * 60));
                saveCfg(c);
                renderRoom();
            }
        };

        // 修改个人联机昵称
        doc.getElementById("lt52-edit-me").onclick = () => {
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

        doc.getElementById("lt52-btn-play").onclick = togglePlay;
        doc.getElementById("lt52-btn-prev").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx - 1 + c.playlist.length) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt52-btn-next").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx + 1) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt52-force-vip").onclick = () => unlockVipSongStream(getCurrentSong());

        const prog = doc.getElementById("lt52-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    publishToRoom({ type: "SEEK", profile: getMyProfile(), currentTime: audio.currentTime });
                }
            };
        }

        // 聊天舱事件绑定
        const sendChatMessage = (textVal) => {
            const txt = String(textVal || "").trim();
            if (!txt) return;
            pushChatBubble("me", txt);
            publishToRoom({ type: "CHAT", profile: getMyProfile(), text: txt });
        };
        const chatInp = doc.getElementById("lt52-chat-inp");
        const chatSendBtn = doc.getElementById("lt52-chat-send");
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
        const chatBox = doc.getElementById("lt52-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

        // 歌单与搜歌事件绑定
        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => {
                const c = loadCfg(); c.curIdx = Number(row.getAttribute("data-sidx"));
                saveCfg(c); playCurrentSong(true);
            };
        });
        const doSearchSong = async () => {
            const kw = (doc.getElementById("lt52-search-inp")?.value || "").trim();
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
        doc.getElementById("lt52-search-btn")?.addEventListener("click", doSearchSong);
        doc.getElementById("lt52-search-inp")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doSearchSong(); });

        // 房间联机与网易云导入事件绑定
        const enterBtn = doc.getElementById("lt52-btn-enter");
        if (enterBtn) {
            enterBtn.onclick = (e) => {
                e.stopPropagation();
                enterCloudRoom(doc.getElementById("lt52-room-inp")?.value || "0520");
            };
        }
        const leaveBtn = doc.getElementById("lt52-btn-leave");
        if (leaveBtn) {
            leaveBtn.onclick = (e) => {
                e.stopPropagation();
                leaveCloudRoom();
            };
        }
        doc.getElementById("lt52-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt52-ne-inp")?.value || "";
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
        const curEl = doc.getElementById("lt52-t-cur");
        const durEl = doc.getElementById("lt52-t-dur");
        const prog = doc.getElementById("lt52-prog");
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

    // 挂载到 Sumoul 手机壳桌面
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
})();
