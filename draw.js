// ==========================================================================
// 🎨🎧 【Sumoul App 双核合体模块：听歌灵动岛 × 你画我猜 v2.0 (韩国 GoodNotes 点阵手账风 · 灵动岛长按/轻触双模合体)】
// 核心突破：
// 1. 【悬浮窗二合一】：不额外产生第二个悬浮球！直接与「一起听歌」的左上角灵动岛合体！
//    👉 轻触灵动岛左侧 = 打开「一起听歌」 | 👉 长按灵动岛 0.4秒 (或点右侧🎨小圆钮) = 打开「你画我猜」小游戏！
// 2. 【韩国 GoodNotes × Kakao 纯白浅灰手账画板 UI】：
//    ▫ 自带韩国文具店 Dot-Grid 极淡点阵手账画纸 + 悬浮胶囊调色盘 + 画布顶部实时磨砂猜词弹幕，0死黑块！
// 3. 【0.05秒跨手机同步】：与一起听歌共用同一个房间号与高清头像，边听歌边画画，猜中全屏撒花自动加分！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_draw_guess_v2";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_dg1_room_";
    const MY_CLIENT_ID = "dg_" + Math.random().toString(36).slice(2, 9);

    // 清理旧节点与定时器
    if (win.__smtDrawMqtt) {
        try { win.__smtDrawMqtt.end(true); } catch (e) {}
    }
    if (win.__smtDrawMountTimer) clearInterval(win.__smtDrawMountTimer);
    if (win.__smtDrawHbTimer) clearInterval(win.__smtDrawHbTimer);
    ["st-dg-css", "st-dg-overlay", "st-dg-toast", "ab-app-draw"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // 内置 100% 零裂图 SVG Base64 头像
    function makeSvgUri(s) {
        return "data:image/svg+xml;utf8," + encodeURIComponent(s.trim());
    }
    const FALLBACK_AVA_ME = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#EDF0F5"/><circle cx="60" cy="46" r="22" fill="#8B95A1"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#8B95A1"/></svg>`);
    const FALLBACK_AVA_FRIEND = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F2ECE9"/><circle cx="60" cy="46" r="22" fill="#9E948C"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#9E948C"/></svg>`);

    function cleanAva(u, isMe = true) {
        const fb = isMe ? FALLBACK_AVA_ME : FALLBACK_AVA_FRIEND;
        if (!u || typeof u !== "string") return fb;
        if (u.includes("unsplash.com") || u.includes("postimg.cc")) return fb;
        if (u.startsWith("http://")) return u.replace(/^http:\/\//i, "https://");
        return u;
    }

    win.__smtDgImgErr = function (el, isMe) {
        if (!el) return;
        el.onerror = null;
        el.src = isMe ? FALLBACK_AVA_ME : FALLBACK_AVA_FRIEND;
    };

    const ICO = {
        close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        paletteMini: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
        musicMini: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
        undo: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
        eraser: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
        save: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        dice: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="4" ry="4"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`
    };

    const WORD_BANK = [
        { word: "珍珠奶茶", hint: "4个字 · 饮品" },
        { word: "煎饼果子", hint: "4个字 · 小吃" },
        { word: "炸鸡啤酒", hint: "4个字 · 宵夜" },
        { word: "火锅", hint: "2个字 · 美食" },
        { word: "榴莲", hint: "2个字 · 水果" },
        { word: "小猫钓鱼", hint: "4个字 · 画面" },
        { word: "企鹅", hint: "2个字 · 动物" },
        { word: "章鱼小丸子", hint: "5个字 · 小吃" },
        { word: "猪八戒", hint: "3个字 · 角色" },
        { word: "奥特曼", hint: "3个字 · 角色" },
        { word: "海绵宝宝", hint: "4个字 · 动画" },
        { word: "蜡笔小新", hint: "4个字 · 动画" },
        { word: "熬夜玩手机", hint: "5个字 · 日常" },
        { word: "赖床", hint: "2个字 · 日常" },
        { word: "吹风机", hint: "3个字 · 电器" },
        { word: "蓝牙耳机", hint: "4个字 · 数码" },
        { word: "高跟鞋", hint: "3个字 · 穿搭" },
        { word: "口红", hint: "2个字 · 美妆" },
        { word: "面膜", hint: "2个字 · 护肤" },
        { word: "摩天轮", hint: "3个字 · 游乐场" },
        { word: "仙人掌", hint: "3个字 · 植物" },
        { word: "向日葵", hint: "3个字 · 植物" },
        { word: "流星雨", hint: "3个字 · 天象" },
        { word: "雪人", hint: "2个字 · 冬天" },
        { word: "美人鱼", hint: "3个字 · 童话" },
        { word: "一见钟情", hint: "4个字 · 成语" },
        { word: "对牛弹琴", hint: "4个字 · 成语" },
        { word: "画蛇添足", hint: "4个字 · 成语" },
        { word: "荷包蛋", hint: "3个字 · 食物" },
        { word: "乌龟", hint: "2个字 · 动物" }
    ];

    // 韩国 GoodNotes 莫兰迪手账水彩色板
    const BRUSH_COLORS = [
        { hex: "#3D4654", name: "炭灰" },
        { hex: "#E56B7A", name: "郁金香粉" },
        { hex: "#F29E5B", name: "杏子橘" },
        { hex: "#EBC351", name: "奶酪黄" },
        { hex: "#5BB39C", name: "薄荷青" },
        { hex: "#6294ED", name: "盐湖蓝" },
        { hex: "#9E78B5", name: "香芋紫" },
        { hex: "#A89387", name: "焦糖棕" }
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

    function loadCfg() {
        let listenRoom = "0520", listenAva = "", listenName = "", listenFriend = null;
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
            if (ls.roomCode) listenRoom = ls.roomCode;
            if (ls.customAvatar) listenAva = ls.customAvatar;
            if (ls.neteaseUser?.nickname) listenName = ls.neteaseUser.nickname;
            if (ls.savedFriendProfile) listenFriend = ls.savedFriendProfile;
        } catch (e) {}

        const def = {
            roomCode: listenRoom,
            myName: listenName,
            myAva: listenAva,
            savedFriend: listenFriend,
            myScore: 0,
            friendScore: 0
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom; // 始终与一起听歌房间号保持同步！
            if (listenAva) s.myAva = listenAva;
            if (listenName) s.myName = listenName;
            if (listenFriend && listenFriend.name && listenFriend.name !== "等待好友") s.savedFriend = listenFriend;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    function getMyProfile() {
        const cfg = loadCfg();
        let name = cfg.myName || "我";
        let ava = cleanAva(cfg.myAva, true);
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (!cfg.myName && ctx?.name1) name = ctx.name1;
        } catch (e) {}
        return { name, ava };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 韩国 GoodNotes 点阵手账风 CSS（纯白浅灰 · 精致悬浮卡片弹窗）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-dg-css";
    st.textContent = `
        @keyframes dgPulse {
            0%, 100% { box-shadow: 0 0 0 0 rgba(49, 196, 141, 0.5); }
            50%      { box-shadow: 0 0 0 5px rgba(49, 196, 141, 0); }
        }
        @keyframes dgPopIn {
            0%   { opacity: 0; transform: scale(0.94) translateY(10px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes dgToastIn {
            0%   { opacity: 0; transform: translate(-50%, -16px) scale(0.95); }
            100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }

        /* 嵌入在「一起听歌」左上角悬浮球右侧的合体画板小圆钮！ */
        #st-lt-mini-island .dg-island-addon {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background: #F2F4F6 !important; color: #4E5968 !important;
            border: 1px solid #E5E8EB !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            margin-left: 2px !important; flex-shrink: 0 !important;
            pointer-events: auto !important; cursor: pointer !important;
            transition: transform 0.15s ease, background 0.15s ease !important;
        }
        #st-lt-mini-island .dg-island-addon:active {
            transform: scale(0.88) !important;
            background: #E5E9F0 !important;
        }

        #st-dg-overlay, #st-dg-overlay * {
            box-sizing: border-box !important;
            line-height: 1.36 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }
        #st-dg-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        /* 顶部庆祝胶囊 */
        #st-dg-toast {
            position: fixed !important; left: 50% !important;
            top: max(18px, env(safe-area-inset-top, 18px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(90vw, 340px) !important;
            background: rgba(255, 255, 255, 0.97) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            color: #333D4B !important; border: 1px solid #E5E8EB !important;
            border-radius: 999px !important; padding: 9px 16px !important;
            box-shadow: 0 12px 32px rgba(30, 40, 60, 0.14) !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12.5px !important; font-weight: 800 !important; text-align: center !important;
        }
        #st-dg-toast.show {
            display: flex !important;
            animation: dgToastIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        /* 悬浮小游戏柔焦遮罩（居中悬浮精致圆角卡片，不死板铺满，更有小游戏灵动感！） */
        #st-dg-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(25, 31, 40, 0.26) !important;
            backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important;
            display: none; align-items: center !important; justify-content: center !important;
            padding: 14px !important;
        }
        #st-dg-overlay.open { display: flex !important; }

        /* 韩国手账级纯白浅灰小游戏主卡 */
        #st-dg-overlay .dg-card {
            width: 100% !important; max-width: 392px !important;
            background: #FFFFFF !important; color: #333D4B !important;
            border-radius: 30px !important;
            border: 1px solid #EEF0F4 !important;
            box-shadow: 0 24px 64px rgba(25, 35, 50, 0.16) !important;
            padding: 14px 16px 16px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 11px !important;
            animation: dgPopIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        /* 1. 顶栏：双人胶囊比分牌 + 切回听歌按钮 + 关闭圆钮 */
        #st-dg-overlay .dg-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-duo-pill {
            display: inline-flex !important; align-items: center !important; gap: 8px !important;
            background: #F7F8FA !important; border: 1px solid #ECEEF2 !important;
            border-radius: 999px !important; padding: 4px 12px 4px 5px !important;
            cursor: pointer !important;
        }
        #st-dg-overlay .dg-ava-sm {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            object-fit: cover !important; border: 1.5px solid #FFFFFF !important;
            background: #EDF0F5 !important; display: block !important;
        }
        .dg-dot {
            display: inline-block !important; width: 6.5px !important; height: 6.5px !important;
            border-radius: 50% !important; background: #C9CED6 !important;
        }
        .dg-dot.online {
            background: #31C48D !important; animation: dgPulse 1.8s infinite !important;
        }
        #st-dg-overlay .dg-icon-circle {
            width: 32px !important; height: 32px !important; border-radius: 50% !important;
            background: #F2F4F6 !important; color: #4E5968 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important;
        }

        /* 2. 题目提示与抽题一体条 */
        #st-dg-overlay .dg-topic-bar {
            background: #F7F8FA !important; border: 1px solid #ECEEF2 !important;
            border-radius: 16px !important; padding: 8px 10px 8px 13px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-mini-btn {
            height: 28px !important; padding: 0 10px !important; border-radius: 10px !important;
            background: #FFFFFF !important; border: 1px solid #E5E8EB !important;
            color: #4E5968 !important; font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-dg-overlay .dg-mini-btn.primary {
            background: #4E5968 !important; color: #FFFFFF !important; border-color: #4E5968 !important;
        }

        /* 3. 韩国 GoodNotes 点阵手账画纸舞台 */
        #st-dg-overlay .dg-paper-wrap {
            position: relative !important;
            border-radius: 22px !important;
            border: 1.5px solid #EAECEF !important;
            background-color: #FFFFFF !important;
            /* 韩国文具手账标志性的极淡点阵网格底纹 */
            background-image: radial-gradient(#E2E6EC 1.1px, transparent 1.1px) !important;
            background-size: 16px 16px !important;
            box-shadow: inset 0 2px 8px rgba(30, 40, 60, 0.02) !important;
            overflow: hidden !important;
        }
        #st-dg-overlay canvas#dg-board {
            display: block !important;
            width: 100% !important;
            height: 256px !important;
            background: transparent !important;
            touch-action: none !important;
            cursor: crosshair !important;
        }

        /* 画布右上角悬浮微型工具胶囊（撤回/清空/存图） */
        #st-dg-overlay .dg-floating-tools {
            position: absolute !important; top: 10px !important; right: 10px !important; z-index: 4 !important;
            display: flex !important; align-items: center !important; gap: 5px !important;
            background: rgba(255, 255, 255, 0.90) !important;
            backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important;
            padding: 4px 6px !important; border-radius: 999px !important;
            border: 1px solid #ECEEF2 !important;
            box-shadow: 0 4px 12px rgba(30, 40, 60, 0.06) !important;
        }
        #st-dg-overlay .dg-ft-ico {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            color: #4E5968 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }
        #st-dg-overlay .dg-ft-ico:active { background: #F2F4F6 !important; }

        /* 4. 韩国莫兰迪调色盘与笔尖粗细一体舱 */
        #st-dg-overlay .dg-palette-bar {
            background: #F7F8FA !important; border: 1px solid #ECEEF2 !important;
            border-radius: 16px !important; padding: 8px 12px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-color-list {
            display: flex !important; align-items: center !important; gap: 7px !important;
        }
        #st-dg-overlay .dg-swatch {
            width: 21px !important; height: 21px !important; border-radius: 50% !important;
            cursor: pointer !important; border: 2px solid #FFFFFF !important;
            box-shadow: 0 2px 5px rgba(0,0,0,0.10) !important;
            transition: transform 0.14s ease !important;
        }
        #st-dg-overlay .dg-swatch.active {
            transform: scale(1.24) !important;
            border-color: #4E5968 !important;
        }

        /* 5. 紧凑双行实时猜词弹幕流 + 胶囊输入框（不占画布空间！） */
        #st-dg-overlay .dg-guess-box {
            background: #F7F8FA !important; border: 1px solid #ECEEF2 !important;
            border-radius: 18px !important; padding: 8px 10px !important;
            display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-dg-overlay .dg-danmaku-list {
            max-height: 76px !important; min-height: 52px !important;
            overflow-y: auto !important; padding: 2px 4px !important;
            display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-dg-overlay .dg-dm-item {
            font-size: 11.5px !important; color: #4E5968 !important;
            display: flex !important; align-items: center !important; gap: 6px !important;
        }
        #st-dg-overlay .dg-dm-item.win {
            color: #0E6245 !important; font-weight: 800 !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-dg-toast";
    doc.body.appendChild(toastEl);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
    }

    function playWinChime() {
        try {
            const AudioCtx = win.AudioContext || win.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = "triangle";
                osc.frequency.setValueAtTime(f, now + i * 0.08);
                g.gain.setValueAtTime(0.09, now + i * 0.08);
                g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.22);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(now + i * 0.08);
                osc.stop(now + i * 0.08 + 0.24);
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖌️ 核心1：透明点阵手账 Canvas 矢量笔画录制与重绘
    // ══════════════════════════════════════════════════════════════════════════
    let strokesHistory = [];
    let currentStroke = null;
    let brushColor = BRUSH_COLORS[0].hex;
    let brushSize = 4; // 3 | 7 | 12
    let isEraserMode = false;

    let gameRound = {
        drawerId: "",
        drawerName: "",
        word: "",
        hint: "点右侧「抽题」开始作画",
        solved: false
    };

    function redrawAllStrokes() {
        const cvs = doc.getElementById("dg-board");
        if (!cvs) return;
        const ctx = cvs.getContext("2d");
        const w = cvs.width;
        const h = cvs.height;

        ctx.clearRect(0, 0, w, h);

        const all = currentStroke ? [...strokesHistory, currentStroke] : strokesHistory;
        all.forEach((stItem) => {
            if (!stItem || !Array.isArray(stItem.points) || stItem.points.length === 0) return;
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            if (stItem.isEraser) {
                ctx.globalCompositeOperation = "destination-out";
                ctx.lineWidth = 24;
            } else {
                ctx.globalCompositeOperation = "source-over";
                ctx.strokeStyle = stItem.color || "#3D4654";
                ctx.lineWidth = stItem.size || 4;
            }

            ctx.beginPath();
            const pts = stItem.points;
            ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
            for (let i = 1; i < pts.length; i++) {
                ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
            }
            if (pts.length === 1) {
                ctx.lineTo(pts[0][0] * w + 0.5, pts[0][1] * h + 0.5);
            }
            ctx.stroke();
            ctx.restore();
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心2：MQTT 云端实时联机同步
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let friendLastSeen = 0;
    let friendOnline = false;

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriend || {
        name: "等待好友",
        ava: FALLBACK_AVA_FRIEND
    };
    friendProfile.ava = cleanAva(friendProfile.ava, false);

    let chatMessages = [
        { sender: "提示", text: "长按左上角听歌悬浮球（或点🎨）即可随时呼出此画板！", win: false }
    ];

    function pushChat(sender, text, winFlag = false) {
        chatMessages.push({ sender, text, win: winFlag });
        if (chatMessages.length > 30) chatMessages.shift();
        const box = doc.getElementById("dg-danmaku-list");
        if (box) {
            box.innerHTML = renderDanmakuHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function renderDanmakuHtml() {
        return chatMessages.map((m) => `
            <div class="dg-dm-item ${m.win ? "win" : ""}">
                <span style="font-weight:800;color:${m.win ? "#0E6245" : "#333D4B"};flex-shrink:0;">${m.sender.replace(/</g, "&lt;")}:</span>
                <span style="word-break:break-word;">${m.text.replace(/</g, "&lt;")}</span>
            </div>
        `).join("");
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try {
                mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 });
            } catch (e) {}
        }
    }

    function handleIncomingData(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;

        friendLastSeen = Date.now();
        const wasOffline = !friendOnline;
        friendOnline = true;

        if (data.profile) {
            friendProfile.name = data.profile.name || friendProfile.name;
            if (data.profile.ava && data.profile.ava.length > 40) {
                friendProfile.ava = cleanAva(data.profile.ava, false);
            }
            const c = loadCfg();
            c.savedFriend = friendProfile;
            saveCfg(c);
        }

        if (wasOffline) updateHeaderPresenceUI();

        if (data.type === "JOIN_PING") {
            publish({
                type: "WELCOME_SYNC",
                profile: getMyProfile(),
                strokes: strokesHistory,
                round: gameRound
            });
        } else if (data.type === "WELCOME_SYNC") {
            if (Array.isArray(data.strokes) && data.strokes.length > strokesHistory.length) {
                strokesHistory = data.strokes;
                redrawAllStrokes();
            }
            if (data.round && data.round.word && !gameRound.word) {
                gameRound = data.round;
                updateWordBannerUI();
            }
            updateHeaderPresenceUI();
        } else if (data.type === "STROKE_LIVE") {
            currentStroke = data.stroke;
            redrawAllStrokes();
        } else if (data.type === "STROKE_END") {
            currentStroke = null;
            if (data.stroke) {
                strokesHistory.push(data.stroke);
                redrawAllStrokes();
            }
        } else if (data.type === "CANVAS_UNDO") {
            strokesHistory.pop();
            currentStroke = null;
            redrawAllStrokes();
        } else if (data.type === "CANVAS_CLEAR") {
            strokesHistory = [];
            currentStroke = null;
            redrawAllStrokes();
        } else if (data.type === "NEW_ROUND") {
            strokesHistory = [];
            currentStroke = null;
            gameRound = data.round;
            redrawAllStrokes();
            updateWordBannerUI();
            pushChat("系统", `🎲 ${friendProfile.name} 开始画了 (${gameRound.hint})，快猜是什么！`, false);
            showToast(`🎨 ${friendProfile.name} 出题了！(${gameRound.hint})`);
        } else if (data.type === "GUESS_CHAT") {
            const txt = (data.text || "").trim();
            if (!txt) return;
            if (gameRound.word && !gameRound.solved && txt === gameRound.word) {
                gameRound.solved = true;
                playWinChime();
                const c = loadCfg();
                c.myScore = (c.myScore || 0) + 10;
                c.friendScore = (c.friendScore || 0) + 10;
                saveCfg(c);
                pushChat(friendProfile.name, `🎉 猜中啦！【${gameRound.word}】(+10分)`, true);
                showToast(`🎉 ${friendProfile.name} 猜中了【${gameRound.word}】！`);
                updateWordBannerUI();
            } else {
                pushChat(friendProfile.name, txt, false);
            }
        } else if (data.type === "ROUND_SOLVED") {
            gameRound.solved = true;
            playWinChime();
            const c = loadCfg();
            c.myScore = (c.myScore || 0) + 10;
            c.friendScore = (c.friendScore || 0) + 10;
            saveCfg(c);
            pushChat("系统", `🎉 恭喜猜中答案【${gameRound.word}】！双方 +10 分！`, true);
            showToast(`🎉 答对啦！答案就是【${gameRound.word}】！`);
            updateWordBannerUI();
        }
    }

    async function connectDrawRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const c = loadCfg();
        c.roomCode = clean;
        saveCfg(c);

        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
            if (win.__smtDrawHbTimer) clearInterval(win.__smtDrawHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            const brokers = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
            let bIdx = 0;

            function doConn() {
                mqttClient = mqttLib.connect(brokers[bIdx % brokers.length], {
                    clientId: "sumoul_dg_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 1000),
                    clean: true,
                    connectTimeout: 6000,
                    reconnectPeriod: 2500
                });
                win.__smtDrawMqtt = mqttClient;

                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) {
                            publish({ type: "JOIN_PING", profile: getMyProfile() });
                        }
                    });
                });

                mqttClient.on("message", (t, buf) => {
                    if (t !== currentTopic) return;
                    try { handleIncomingData(JSON.parse(buf.toString())); } catch (e) {}
                });

                mqttClient.on("error", () => {
                    bIdx++;
                    if (bIdx < brokers.length) { try { mqttClient.end(true); } catch (e) {} doConn(); }
                });
            }
            doConn();

            win.__smtDrawHbTimer = setInterval(() => {
                if (friendOnline && friendLastSeen > 0 && Date.now() - friendLastSeen > 10500) {
                    friendOnline = false;
                    updateHeaderPresenceUI();
                }
                if (mqttClient && mqttClient.connected && currentTopic) {
                    const p = getMyProfile();
                    publish({ type: "HEARTBEAT", profile: { name: p.name } });
                }
            }, 3500);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心3：韩国 GoodNotes 点阵手账风小游戏界面渲染
    // ══════════════════════════════════════════════════════════════════════════
    const overlay = doc.createElement("div");
    overlay.id = "st-dg-overlay";
    doc.body.appendChild(overlay);

    function updateHeaderPresenceUI() {
        const cfg = loadCfg();
        const dotEl = doc.getElementById("dg-friend-dot");
        const fAvaEl = doc.getElementById("dg-friend-ava");
        const fNameEl = doc.getElementById("dg-friend-name");
        const scoreEl = doc.getElementById("dg-score-txt");

        if (dotEl) dotEl.className = `dg-dot ${friendOnline ? "online" : ""}`;
        if (fAvaEl && fAvaEl.src !== friendProfile.ava) fAvaEl.src = friendProfile.ava;
        if (fNameEl) fNameEl.textContent = friendProfile.name;
        if (scoreEl) scoreEl.textContent = `${cfg.myScore || 0} : ${cfg.friendScore || 0}`;
    }

    function updateWordBannerUI() {
        const box = doc.getElementById("dg-word-text");
        if (!box) return;
        if (!gameRound.word) {
            box.innerHTML = `<span style="color:#8B95A1;">点右侧「抽题」或「自定」开始画画</span>`;
            return;
        }
        const isMeDrawer = gameRound.drawerId === MY_CLIENT_ID;
        if (gameRound.solved) {
            box.innerHTML = `<span style="color:#0E6245;font-weight:800;">🎉 答案：【${gameRound.word.replace(/</g, "&lt;")}】</span>`;
        } else if (isMeDrawer) {
            box.innerHTML = `<span>请画：<b style="color:#E56B7A;font-size:13.5px;">${gameRound.word.replace(/</g, "&lt;")}</b> <span style="color:#8B95A1;font-size:11px;">(${gameRound.hint})</span></span>`;
        } else {
            box.innerHTML = `<span>提示：<b style="color:#333D4B;">${gameRound.hint.replace(/</g, "&lt;")}</b> · 在底部输入答案</span>`;
        }
        updateHeaderPresenceUI();
    }

    function startNewRoundWithWord(wordObj) {
        const me = getMyProfile();
        strokesHistory = [];
        currentStroke = null;
        gameRound = {
            drawerId: MY_CLIENT_ID,
            drawerName: me.name,
            word: wordObj.word,
            hint: wordObj.hint,
            solved: false
        };
        redrawAllStrokes();
        updateWordBannerUI();
        publish({
            type: "NEW_ROUND",
            profile: me,
            round: gameRound
        });
        pushChat("系统", `你已抽题（提示：${wordObj.hint}），快在点阵纸上作画吧！`, false);
    }

    function renderDrawApp() {
        const cfg = loadCfg();
        const me = getMyProfile();

        const colorDotsHtml = BRUSH_COLORS.map((c) => `
            <span class="dg-swatch ${!isEraserMode && brushColor === c.hex ? "active" : ""}" data-bcol="${c.hex}" style="background:${c.hex};" title="${c.name}"></span>
        `).join("");

        overlay.innerHTML = `
            <div class="dg-card">
                <!-- 1. 顶栏：双人头像比分胶囊 + 切回听歌按钮 + 关闭圆钮 -->
                <div class="dg-top">
                    <div class="dg-duo-pill" id="dg-btn-room" title="点击切换房间号 (当前: ${cfg.roomCode})">
                        <div style="display:flex;align-items:center;">
                            <img class="dg-ava-sm" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtDgImgErr(this,true)" />
                            <img id="dg-friend-ava" class="dg-ava-sm" src="${friendProfile.ava}" referrerpolicy="no-referrer" onerror="window.__smtDgImgErr(this,false)" style="margin-left:-7px;" />
                        </div>
                        <span id="dg-score-txt" style="font-size:13px;font-weight:900;color:#333D4B;font-variant-numeric:tabular-nums;">${cfg.myScore || 0} : ${cfg.friendScore || 0}</span>
                        <span id="dg-friend-dot" class="dg-dot ${friendOnline ? "online" : ""}"></span>
                        <span id="dg-friend-name" style="font-size:11px;font-weight:700;color:#8B95A1;max-width:65px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")}</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="dg-mini-btn" id="dg-switch-to-music" title="切到一起听歌面板">
                            ${ICO.musicMini}<span>听歌</span>
                        </span>
                        <div class="dg-icon-circle" id="dg-btn-close" title="收起小游戏">${ICO.close}</div>
                    </div>
                </div>

                <!-- 2. 题目提示与抽题一体条 -->
                <div class="dg-topic-bar">
                    <div id="dg-word-text" style="font-size:12px;font-weight:700;color:#333D4B;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></div>
                    <div style="display:flex;gap:5px;flex-shrink:0;">
                        <span class="dg-mini-btn primary" id="dg-btn-draw-word">
                            ${ICO.dice}<span>抽题</span>
                        </span>
                        <span class="dg-mini-btn" id="dg-btn-custom-word">自定</span>
                    </div>
                </div>

                <!-- 3. 韩国 GoodNotes 点阵手账画纸 + 右上角悬浮微型工具胶囊 -->
                <div class="dg-paper-wrap">
                    <div class="dg-floating-tools">
                        <span class="dg-ft-ico" id="dg-btn-undo" title="撤回上一笔">${ICO.undo}</span>
                        <span class="dg-ft-ico" id="dg-btn-clear" title="清空画纸">${ICO.trash}</span>
                        <span class="dg-ft-ico" id="dg-btn-save" title="保存手账画作到相册">${ICO.save}</span>
                    </div>
                    <canvas id="dg-board" width="700" height="480"></canvas>
                </div>

                <!-- 4. 莫兰迪水彩调色盘 + 笔刷粗细/橡皮擦 -->
                <div class="dg-palette-bar">
                    <div class="dg-color-list">
                        ${colorDotsHtml}
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;">
                        <span class="dg-mini-btn" id="dg-btn-size" style="height:25px!important;padding:0 8px!important;font-size:10.5px!important;">
                            ${brushSize === 3 ? "细笔" : (brushSize === 7 ? "中笔" : "粗笔")}
                        </span>
                        <span class="dg-mini-btn ${isEraserMode ? "primary" : ""}" id="dg-btn-eraser" style="height:25px!important;padding:0 7px!important;" title="橡皮擦">
                            ${ICO.eraser}
                        </span>
                    </div>
                </div>

                <!-- 5. 紧凑实时猜词弹幕流 + 胶囊输入框 -->
                <div class="dg-guess-box">
                    <div class="dg-danmaku-list" id="dg-danmaku-list">
                        ${renderDanmakuHtml()}
                    </div>
                    <div style="display:flex;align-items:center;gap:7px;background:#FFFFFF;border:1px solid #E5E8EB;border-radius:99px;padding:3px 4px 3px 13px;">
                        <input type="text" id="dg-chat-inp" placeholder="输入你猜的答案，或发弹幕聊天…" style="flex:1;border:none;background:transparent;font-size:12.5px;color:#333D4B;outline:none;" />
                        <div id="dg-chat-send" style="width:27px;height:27px;border-radius:50%;background:#4E5968;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                    </div>
                </div>
            </div>
        `;

        updateWordBannerUI();
        redrawAllStrokes();

        // 事件绑定
        doc.getElementById("dg-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        // 一键无缝切回「一起听歌」面板
        doc.getElementById("dg-switch-to-music").onclick = () => {
            overlay.classList.remove("open");
            const ltOverlay = doc.getElementById("st-lt-overlay");
            if (ltOverlay) ltOverlay.classList.add("open");
        };

        doc.getElementById("dg-btn-room").onclick = () => {
            const r = prompt("修改双人画板房间暗号（默认与一起听歌同步）：", loadCfg().roomCode || "0520");
            if (r && r.trim()) {
                connectDrawRoom(r.trim());
                renderDrawApp();
                showToast(`已切换至房间【${r.trim()}】`);
            }
        };

        doc.getElementById("dg-btn-draw-word").onclick = () => {
            const pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
            startNewRoundWithWord(pick);
        };
        doc.getElementById("dg-btn-custom-word").onclick = () => {
            const w = prompt("输入你要画的词（好友只会看到字数提示）：");
            if (!w || !w.trim()) return;
            const cleanW = w.trim();
            const h = prompt("给好友一个小提示（如：美食 / 动物）：", "好友自定词") || "自定词";
            startNewRoundWithWord({
                word: cleanW,
                hint: `${cleanW.length}个字 · ${h.trim()}`
            });
        };

        overlay.querySelectorAll("[data-bcol]").forEach((dot) => {
            dot.onclick = () => {
                brushColor = dot.getAttribute("data-bcol");
                isEraserMode = false;
                renderDrawApp();
            };
        });
        doc.getElementById("dg-btn-size").onclick = () => {
            const sizes = [3, 7, 12];
            brushSize = sizes[(sizes.indexOf(brushSize) + 1) % sizes.length] || 3;
            isEraserMode = false;
            renderDrawApp();
        };
        doc.getElementById("dg-btn-eraser").onclick = () => {
            isEraserMode = !isEraserMode;
            renderDrawApp();
        };
        doc.getElementById("dg-btn-undo").onclick = () => {
            strokesHistory.pop();
            currentStroke = null;
            redrawAllStrokes();
            publish({ type: "CANVAS_UNDO" });
        };
        doc.getElementById("dg-btn-clear").onclick = () => {
            strokesHistory = [];
            currentStroke = null;
            redrawAllStrokes();
            publish({ type: "CANVAS_CLEAR" });
        };
        doc.getElementById("dg-btn-save").onclick = () => {
            const cvs = doc.getElementById("dg-board");
            if (!cvs) return;
            // 导出带白底的完整图片
            const tmp = doc.createElement("canvas");
            tmp.width = cvs.width;
            tmp.height = cvs.height;
            const tCtx = tmp.getContext("2d");
            tCtx.fillStyle = "#FFFFFF";
            tCtx.fillRect(0, 0, tmp.width, tmp.height);
            tCtx.drawImage(cvs, 0, 0);
            const link = doc.createElement("a");
            link.download = `你画我猜_${gameRound.word || "手账"}_${Date.now()}.png`;
            link.href = tmp.toDataURL("image/png");
            link.click();
            showToast("📸 手账画作已保存至相册！");
        };

        // 绑定 Canvas 手绘与实时广播
        const board = doc.getElementById("dg-board");
        let drawing = false;
        let lastBroadcastTs = 0;

        function getNormalizedPos(clientX, clientY) {
            const rect = board.getBoundingClientRect();
            const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
            return [Number(nx.toFixed(4)), Number(ny.toFixed(4))];
        }

        function startStroke(cx, cy) {
            drawing = true;
            const pt = getNormalizedPos(cx, cy);
            currentStroke = {
                color: brushColor,
                size: brushSize,
                isEraser: isEraserMode,
                points: [pt]
            };
            redrawAllStrokes();
        }

        function moveStroke(cx, cy) {
            if (!drawing || !currentStroke) return;
            const pt = getNormalizedPos(cx, cy);
            currentStroke.points.push(pt);
            redrawAllStrokes();

            const now = Date.now();
            if (now - lastBroadcastTs > 70) {
                lastBroadcastTs = now;
                publish({ type: "STROKE_LIVE", stroke: currentStroke });
            }
        }

        function endStroke() {
            if (!drawing || !currentStroke) return;
            drawing = false;
            strokesHistory.push(currentStroke);
            publish({ type: "STROKE_END", stroke: currentStroke });
            currentStroke = null;
            redrawAllStrokes();
        }

        board.addEventListener("touchstart", (e) => {
            if (e.touches.length === 1) {
                e.preventDefault();
                startStroke(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });
        board.addEventListener("touchmove", (e) => {
            if (drawing && e.touches.length === 1) {
                e.preventDefault();
                moveStroke(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });
        board.addEventListener("touchend", endStroke);

        board.addEventListener("mousedown", (e) => startStroke(e.clientX, e.clientY));
        board.addEventListener("mousemove", (e) => moveStroke(e.clientX, e.clientY));
        win.addEventListener("mouseup", endStroke);

        const sendGuessOrChat = () => {
            const inp = doc.getElementById("dg-chat-inp");
            const txt = (inp?.value || "").trim();
            if (!txt) return;
            inp.value = "";

            if (gameRound.word && !gameRound.solved && gameRound.drawerId !== MY_CLIENT_ID && txt === gameRound.word) {
                gameRound.solved = true;
                playWinChime();
                const c = loadCfg();
                c.myScore = (c.myScore || 0) + 10;
                c.friendScore = (c.friendScore || 0) + 10;
                saveCfg(c);
                pushChat(me.name, `🎉 我猜中啦！【${gameRound.word}】(+10分)`, true);
                showToast(`🎉 答对啦！答案就是【${gameRound.word}】！`);
                updateWordBannerUI();
                publish({ type: "ROUND_SOLVED", profile: me });
                return;
            }

            pushChat(me.name, txt, false);
            publish({ type: "GUESS_CHAT", profile: me, text: txt });
        };

        doc.getElementById("dg-chat-send").onclick = sendGuessOrChat;
        doc.getElementById("dg-chat-inp").onkeydown = (e) => {
            if (e.key === "Enter") sendGuessOrChat();
        };

        const dmBox = doc.getElementById("dg-danmaku-list");
        if (dmBox) dmBox.scrollTop = dmBox.scrollHeight;
    }

    function openDrawApp() {
        // 先同步一次最新房间号与头像
        const latestRoom = loadCfg().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) {
            connectDrawRoom(latestRoom);
        }
        renderDrawApp();
        overlay.classList.add("open");
    }
    win.__smtOpenDrawApp = openDrawApp;

    // ══════════════════════════════════════════════════════════════════════════
    // 🏝️ 核心突破 4：与「一起听歌」左上角灵动岛二合一！（长按 0.45 秒或点右侧🎨按钮直接弹出画板！）
    // ══════════════════════════════════════════════════════════════════════════
    function fuseWithListenMiniIsland() {
        const island = doc.getElementById("st-lt-mini-island");
        if (!island) return;

        // 1. 在听歌灵动岛最右侧嵌入一枚精致的「🎨 画板小圆钮」（如果被听歌刷新冲掉会自动补上）
        if (!island.querySelector(".dg-island-addon")) {
            const btn = doc.createElement("span");
            btn.className = "dg-island-addon";
            btn.title = "点击或长按悬浮球打开「你画我猜」";
            btn.innerHTML = ICO.paletteMini;
            const stopAndOpen = (e) => {
                e.stopPropagation();
                e.stopImmediatePropagation();
                e.preventDefault();
                openDrawApp();
            };
            btn.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
            btn.addEventListener("mousedown", (e) => e.stopPropagation());
            btn.addEventListener("click", stopAndOpen);
            btn.addEventListener("touchend", stopAndOpen);
            island.appendChild(btn);
        }

        // 2. 给整个听歌悬浮球注入「长按 420ms 呼出你画我猜」手势识别！
        if (!island.__dgLongPressBound) {
            island.__dgLongPressBound = true;
            let lpTimer = null;
            let sx = 0, sy = 0;

            const startLp = (cx, cy) => {
                sx = cx; sy = cy;
                if (lpTimer) clearTimeout(lpTimer);
                lpTimer = setTimeout(() => {
                    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) {} }
                    // 关掉可能误触发的听歌弹窗，打开你画我猜！
                    doc.getElementById("st-lt-overlay")?.classList.remove("open");
                    openDrawApp();
                }, 430);
            };
            const moveLp = (cx, cy) => {
                if (lpTimer && (Math.abs(cx - sx) > 6 || Math.abs(cy - sy) > 6)) {
                    clearTimeout(lpTimer);
                    lpTimer = null;
                }
            };
            const endLp = () => {
                if (lpTimer) {
                    clearTimeout(lpTimer);
                    lpTimer = null;
                }
            };

            island.addEventListener("touchstart", (e) => {
                if (e.touches.length === 1) startLp(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });
            island.addEventListener("touchmove", (e) => {
                if (e.touches.length === 1) moveLp(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });
            island.addEventListener("touchend", endLp);
            island.addEventListener("mousedown", (e) => startLp(e.clientX, e.clientY));
            island.addEventListener("mousemove", (e) => moveLp(e.clientX, e.clientY));
            island.addEventListener("mouseup", endLp);
        }

        // 3. 在「一起听歌」的「双人一起听」聊天页顶栏也自动塞一个「🎨 你画我猜」快捷入口按钮！
        const kakaoTop = doc.querySelector("#st-lt-overlay .lt20-kakao-top, #st-lt-overlay .lt19-kakao-top, #st-lt-overlay .lt18-kakao-top");
        if (kakaoTop && !kakaoTop.querySelector("#dg-in-music-btn")) {
            const rightGroup = kakaoTop.lastElementChild;
            if (rightGroup) {
                const gBtn = doc.createElement("span");
                gBtn.id = "dg-in-music-btn";
                gBtn.style.cssText = "font-size:11px;font-weight:700;background:var(--lt-bg-soft,#F2F4F6);color:var(--lt-text-main,#4E5968);padding:5px 9px;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;gap:3px;";
                gBtn.innerHTML = `${ICO.paletteMini}<span>画画</span>`;
                gBtn.onclick = (e) => {
                    e.stopPropagation();
                    doc.getElementById("st-lt-overlay")?.classList.remove("open");
                    openDrawApp();
                };
                rightGroup.insertBefore(gBtn, rightGroup.firstChild);
            }
        }
    }

    fuseWithListenMiniIsland();
    win.__smtDrawMountTimer = setInterval(fuseWithListenMiniIsland, 900);

    setTimeout(() => {
        connectDrawRoom(loadCfg().roomCode || "0520");
    }, 400);
})();
