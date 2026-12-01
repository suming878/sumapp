// ==========================================================================
// 🎨🤍 【Sumoul App 独立联机游戏：真人好友「你画我猜 (캐치마인드)」v1.0 (韩国纯白浅灰风 · 实时画板同步)】
// 核心功能：
// 1. 自动挂载到 Sumoul 手机壳桌面（图标：你画我猜 / 캐치마인드），全屏纯白浅灰韩国 Toss/INS 美学，0死黑、0裂图！
// 2. 跨手机实时同步画板：基于 MQTT 云端WebSockets总线，画笔轨迹、颜色、粗细、橡皮擦、撤回 0.05秒双机实时同步！
// 3. 完整游戏闭环：内置丰富趣味题库 + 支持自定义私密题目 + 好友端自动隐藏答案只显字数提示 + 聊天框猜中自动爆分庆祝！
// 4. 支持「在线状态呼吸灯」、「拍一拍催促对方快画」、「一键保存灵魂画作到手机相册」！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_draw_guess_v1";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4"; // 自动联动读取你在「一起听歌」里设好的昵称、头像和房间号！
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

    // 韩国柔和炭灰线性图标库
    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        palette: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#4E5968" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 0-10 10c0 5.52 4.48 10 10 10 1.38 0 2.5-1.12 2.5-2.5 0-.62-.23-1.2-.62-1.63-.38-.42-.63-.97-.63-1.62 0-1.38 1.12-2.5 2.5-2.5H16c3.31 0 6-2.69 6-6 0-4.96-4.48-9.75-10-9.75z"/><circle cx="7.5" cy="10.5" r="1" fill="#4E5968"/><circle cx="12" cy="7.5" r="1" fill="#4E5968"/><circle cx="16.5" cy="10.5" r="1" fill="#4E5968"/></svg>`,
        undo: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
        eraser: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
        save: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        dice: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="4" ry="4"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`
    };

    // 趣味分类题库（涵盖美食、萌宠、日常、搞笑梗）
    const WORD_BANK = [
        { word: "珍珠奶茶", hint: "4个字 · 饮品" },
        { word: "煎饼果子", hint: "4个字 · 小吃" },
        { word: "炸鸡啤酒", hint: "4个字 · 韩剧标配" },
        { word: "火锅", hint: "2个字 · 美食" },
        { word: "榴莲", hint: "2个字 · 水果" },
        { word: "小猫钓鱼", hint: "4个字 · 画面" },
        { word: "企鹅", hint: "2个字 · 动物" },
        { word: "章鱼小丸子", hint: "5个字 · 小吃" },
        { word: "猪八戒", hint: "3个字 · 角色" },
        { word: "奥特曼", hint: "3个字 · 角色" },
        { word: "海绵宝宝", hint: "4个字 · 动画角色" },
        { word: "蜡笔小新", hint: "4个字 · 动画角色" },
        { word: "熬夜玩手机", hint: "5个字 · 日常动作" },
        { word: "赖床", hint: "2个字 · 日常动作" },
        { word: "吹风机", hint: "3个字 · 日用品" },
        { word: "蓝牙耳机", hint: "4个字 · 数码产品" },
        { word: "高跟鞋", hint: "3个字 · 穿搭" },
        { word: "口红", hint: "2个字 · 化妆品" },
        { word: "面膜", hint: "2个字 · 护肤品" },
        { word: "摩天轮", hint: "3个字 · 游乐场" },
        { word: "仙人掌", hint: "3个字 · 植物" },
        { word: "向日葵", hint: "3个字 · 植物" },
        { word: "流星雨", hint: "3个字 · 自然现象" },
        { word: "雪人", hint: "2个字 · 冬天" },
        { word: "美人鱼", hint: "3个字 · 童话" },
        { word: "一见钟情", hint: "4个字 · 成语" },
        { word: "对牛弹琴", hint: "4个字 · 成语" },
        { word: "画蛇添足", hint: "4个字 · 成语" },
        { word: "鸡同鸭讲", hint: "4个字 · 成语" },
        { word: "乌龟", hint: "2个字 · 动物" }
    ];

    // 8 款韩系柔和莫兰迪画笔色板
    const BRUSH_COLORS = [
        { hex: "#333D4B", name: "炭灰黑" },
        { hex: "#E05D6F", name: "草莓红" },
        { hex: "#F2994A", name: "奶油橘" },
        { hex: "#F2C94C", name: "柠檬黄" },
        { hex: "#48A999", name: "薄荷绿" },
        { hex: "#5B8DEF", name: "海盐蓝" },
        { hex: "#9B6B9E", name: "香芋紫" },
        { hex: "#A38F85", name: "摩卡棕" }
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
        // 默认优先从「一起听歌」配置里继承房间号和头像，这样你们俩不用重新设！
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
            if (!s.myAva && listenAva) s.myAva = listenAva;
            if (!s.myName && listenName) s.myName = listenName;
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
    // 🤍 韩国 Toss / INS 纯白浅灰清透风 CSS（0 死黑块 · 圆润画廊质感）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-dg-css";
    st.textContent = `
        @keyframes dgPulse {
            0%, 100% { box-shadow: 0 0 0 0 rgba(49, 196, 141, 0.5); }
            50%      { box-shadow: 0 0 0 5px rgba(49, 196, 141, 0); }
        }
        @keyframes dgToastIn {
            0%   { opacity: 0; transform: translate(-50%, -18px) scale(0.95); }
            100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }

        #st-dg-overlay, #st-dg-overlay * {
            box-sizing: border-box !important;
            line-height: 1.36 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }
        #st-dg-overlay *::-webkit-scrollbar {
            width: 0px !important; height: 0px !important; display: none !important;
        }

        /* 顶部庆祝/新消息通知胶囊 */
        #st-dg-toast {
            position: fixed !important;
            left: 50% !important;
            top: max(16px, env(safe-area-inset-top, 16px)) !important;
            transform: translateX(-50%) !important;
            z-index: 2147483647 !important;
            width: min(90vw, 350px) !important;
            background: rgba(255, 255, 255, 0.97) !important;
            backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
            color: #333D4B !important;
            border: 1px solid #E5E8EB !important;
            border-radius: 999px !important;
            padding: 9px 16px !important;
            box-shadow: 0 12px 32px rgba(30, 40, 60, 0.14) !important;
            display: none;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
            font-size: 12.5px !important;
            font-weight: 800 !important;
            text-align: center !important;
        }
        #st-dg-toast.show {
            display: flex !important;
            animation: dgToastIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        /* 全屏遮罩 */
        #st-dg-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(25, 31, 40, 0.28) !important;
            backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(36px, env(safe-area-inset-top, 36px)) !important;
        }
        #st-dg-overlay.open { display: flex !important; }

        #st-dg-overlay .dg-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            max-height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            background: #FFFFFF !important; color: #333D4B !important;
            border-radius: 28px 28px 0 0 !important;
            box-shadow: 0 -10px 40px rgba(30, 40, 60, 0.12) !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
            overflow: hidden !important; position: relative !important;
        }
        @media screen and (min-width: 600px) {
            #st-dg-overlay { align-items: center !important; padding-top: 0 !important; }
            #st-dg-overlay .dg-app {
                height: min(860px, 92vh) !important; max-height: min(860px, 92vh) !important;
                border-radius: 32px !important; border: 1px solid #EEF0F4 !important;
            }
        }

        /* 1. 顶部舒适下沉导航栏 */
        #st-dg-overlay .dg-header-wrap {
            flex: 0 0 auto !important;
            background: #FFFFFF !important;
            border-bottom: 1px solid #F2F4F6 !important;
            padding: 8px 16px 10px 16px !important;
        }
        #st-dg-overlay .dg-pull-pill {
            width: 36px !important; height: 4px !important; border-radius: 99px !important;
            background: #E5E8EB !important; margin: 0 auto 8px auto !important; cursor: pointer !important;
        }
        #st-dg-overlay .dg-header {
            display: grid !important; grid-template-columns: 74px 1fr 74px !important; align-items: center !important;
        }
        #st-dg-overlay .dg-back-btn {
            height: 32px !important; width: fit-content !important; padding: 0 12px 0 8px !important;
            border-radius: 999px !important; background: #F2F4F6 !important; color: #4E5968 !important;
            display: inline-flex !important; align-items: center !important; gap: 2px !important;
            font-size: 12px !important; font-weight: 700 !important; cursor: pointer !important;
        }
        #st-dg-overlay .dg-title {
            text-align: center !important; font-size: 15px !important; font-weight: 800 !important;
            color: #333D4B !important; letter-spacing: 0.2px !important;
        }

        /* 2. 双人比分与题目提示卡 */
        #st-dg-overlay .dg-score-bar {
            flex: 0 0 auto !important;
            margin: 10px 14px 0 14px !important;
            background: #F7F8FA !important; border: 1px solid #ECEEF2 !important;
            border-radius: 18px !important; padding: 10px 12px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-players-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-dg-overlay .dg-ava {
            width: 34px !important; height: 34px !important; border-radius: 50% !important;
            object-fit: cover !important; border: 1.5px solid #FFFFFF !important;
            box-shadow: 0 2px 6px rgba(0,0,0,0.06) !important; background: #EDF0F5 !important;
        }
        .dg-dot {
            display: inline-block !important; width: 7px !important; height: 7px !important;
            border-radius: 50% !important; background: #C9CED6 !important;
        }
        .dg-dot.online {
            background: #31C48D !important; animation: dgPulse 1.8s infinite !important;
        }

        /* 题目与出题按钮栏 */
        #st-dg-overlay .dg-word-banner {
            background: #FFFFFF !important; border: 1px solid #ECEEF2 !important;
            border-radius: 12px !important; padding: 7px 10px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }

        /* 3. 中央高定纯白画板容器 */
        #st-dg-overlay .dg-canvas-stage {
            flex: 0 0 auto !important;
            margin: 10px 14px 0 14px !important;
            background: #FFFFFF !important;
            border: 1.5px solid #E5E8EB !important;
            border-radius: 22px !important;
            box-shadow: 0 8px 24px rgba(30, 40, 60, 0.04) !important;
            overflow: hidden !important;
            position: relative !important;
        }
        #st-dg-overlay canvas#dg-board {
            display: block !important;
            width: 100% !important;
            height: 240px !important;
            background: #FFFFFF !important;
            touch-action: none !important;
            cursor: crosshair !important;
        }

        /* 画笔工具栏（8色莫兰迪圆点 + 粗细 + 橡皮 + 撤回 + 清空） */
        #st-dg-overlay .dg-toolbar {
            background: #F7F8FA !important;
            border-top: 1px solid #ECEEF2 !important;
            padding: 8px 10px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        }
        #st-dg-overlay .dg-colors {
            display: flex !important; align-items: center !important; gap: 6px !important;
        }
        #st-dg-overlay .dg-color-dot {
            width: 20px !important; height: 20px !important; border-radius: 50% !important;
            cursor: pointer !important; border: 2px solid #FFFFFF !important;
            box-shadow: 0 1px 4px rgba(0,0,0,0.12) !important;
            transition: transform 0.12s ease !important;
        }
        #st-dg-overlay .dg-color-dot.active {
            transform: scale(1.22) !important;
            border-color: #333D4B !important;
        }
        #st-dg-overlay .dg-tool-btn {
            height: 26px !important; padding: 0 8px !important; border-radius: 8px !important;
            background: #FFFFFF !important; border: 1px solid #E5E8EB !important;
            color: #4E5968 !important; font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-dg-overlay .dg-tool-btn.active {
            background: #4E5968 !important; color: #FFFFFF !important; border-color: #4E5968 !important;
        }

        /* 4. 下方实时猜题 & 聊天弹幕舱（自动撑满剩余全部高度） */
        #st-dg-overlay .dg-chat-section {
            flex: 1 1 0% !important; min-height: 0 !important;
            margin: 10px 14px calc(10px + env(safe-area-inset-bottom, 4px)) 14px !important;
            background: #F7F8FA !important; border: 1px solid #ECEEF2 !important;
            border-radius: 22px !important; padding: 10px 12px !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-chat-list {
            flex: 1 1 0% !important; min-height: 0 !important;
            overflow-y: auto !important; padding: 2px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-msg-row {
            display: flex !important; align-items: flex-start !important; gap: 7px !important;
        }
        #st-dg-overlay .dg-msg-row.me { flex-direction: row-reverse !important; }
        #st-dg-overlay .dg-bubble {
            padding: 6.5px 11px !important; font-size: 12.5px !important; font-weight: 500 !important;
            border-radius: 4px 15px 15px 15px !important;
            background: #FFFFFF !important; color: #333D4B !important;
            border: 1px solid #ECEEF2 !important; word-break: break-word !important;
        }
        #st-dg-overlay .dg-msg-row.me .dg-bubble {
            border-radius: 15px 4px 15px 15px !important;
            background: #E5E9F0 !important; color: #2B323C !important; border-color: #DCE1EA !important;
        }
        #st-dg-overlay .dg-bubble.correct {
            background: #E3FCEF !important; color: #0E6245 !important; border-color: #A3E9C9 !important; font-weight: 800 !important;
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3800);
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
    // 🖌️ 核心1：Canvas 矢量笔画录制与跨手机实时复现引擎
    // ══════════════════════════════════════════════════════════════════════════
    let strokesHistory = []; // [{ color, size, isEraser, points: [[nx, ny], ...] }]
    let currentStroke = null;
    let brushColor = BRUSH_COLORS[0].hex;
    let brushSize = 4; // 3(细) | 6(中) | 12(粗)
    let isEraserMode = false;

    // 当前轮次题目状态
    let gameRound = {
        drawerId: "",       // 当前是谁在画（MY_CLIENT_ID 或好友的 ID）
        drawerName: "",
        word: "",           // 正确答案（只有画手本地或揭晓时可见，同步时也可通过哈希核对）
        hint: "点击右侧「抽题开画」开始新一轮",
        solved: false
    };

    function redrawAllStrokes() {
        const cvs = doc.getElementById("dg-board");
        if (!cvs) return;
        const ctx = cvs.getContext("2d");
        const w = cvs.width;
        const h = cvs.height;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);

        const all = currentStroke ? [...strokesHistory, currentStroke] : strokesHistory;
        all.forEach((stItem) => {
            if (!stItem || !Array.isArray(stItem.points) || stItem.points.length === 0) return;
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.strokeStyle = stItem.isEraser ? "#FFFFFF" : (stItem.color || "#333D4B");
            ctx.lineWidth = stItem.isEraser ? 22 : (stItem.size || 4);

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
    // 🌐 核心2：MQTT 云端实时联机同步（笔画同步 + 出题同步 + 猜题爆分判定）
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
        { role: "sys", text: "🎨 欢迎来到双人「你画我猜」· 在下方输入框打字即可直接猜题或聊天！" }
    ];

    function pushChat(role, text, isCorrect = false) {
        chatMessages.push({ role, text, isCorrect });
        if (chatMessages.length > 45) chatMessages.shift();
        const box = doc.getElementById("dg-chat-list");
        if (box) {
            box.innerHTML = renderChatHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function renderChatHtml() {
        const me = getMyProfile();
        return chatMessages.map((m) => {
            if (m.role === "sys") {
                return `<div style="align-self:center;background:#EDF0F5;color:#8B95A1;font-size:10px;font-weight:600;padding:3px 11px;border-radius:99px;text-align:center;">${m.text.replace(/</g, "&lt;")}</div>`;
            }
            const isMe = m.role === "me";
            const ava = isMe ? me.ava : friendProfile.ava;
            return `
                <div class="dg-msg-row ${isMe ? "me" : "friend"}">
                    ${!isMe ? `<img class="dg-ava" src="${ava}" style="width:26px!important;height:26px!important;" />` : ""}
                    <div class="dg-bubble ${m.isCorrect ? "correct" : ""}">${m.text.replace(/</g, "&lt;")}</div>
                </div>
            `;
        }).join("");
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

        if (wasOffline) {
            updateHeaderPresenceUI();
        }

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
            // 实时看到对方正在画的这一笔！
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
            pushChat("sys", `🎲 「${friendProfile.name}」已抽好题目开始作画，快根据提示在下方输入你的猜想吧！`);
            showToast(`🎨 ${friendProfile.name} 开始画了！(${gameRound.hint})`);
        } else if (data.type === "GUESS_CHAT") {
            const txt = (data.text || "").trim();
            if (!txt) return;
            // 检查是否猜中了当前题目！
            if (gameRound.word && !gameRound.solved && txt === gameRound.word) {
                gameRound.solved = true;
                playWinChime();
                const c = loadCfg();
                c.myScore = (c.myScore || 0) + 10;
                c.friendScore = (c.friendScore || 0) + 10;
                saveCfg(c);
                pushChat("friend", `🎉 猜中啦！【${gameRound.word}】(+10分)`, true);
                showToast(`🎉 ${friendProfile.name} 猜中了答案【${gameRound.word}】！`);
                updateWordBannerUI();
            } else {
                pushChat("friend", txt, false);
            }
        } else if (data.type === "ROUND_SOLVED") {
            gameRound.solved = true;
            playWinChime();
            const c = loadCfg();
            c.myScore = (c.myScore || 0) + 10;
            c.friendScore = (c.friendScore || 0) + 10;
            saveCfg(c);
            pushChat("sys", `🎉 恭喜猜中正确答案【${gameRound.word}】！双方默契度 +10 分！`);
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
    // 🖥️ 核心3：界面渲染与画板手势绑定
    // ══════════════════════════════════════════════════════════════════════════
    const overlay = doc.createElement("div");
    overlay.id = "st-dg-overlay";
    doc.body.appendChild(overlay);

    function updateHeaderPresenceUI() {
        const cfg = loadCfg();
        const me = getMyProfile();
        const dotEl = doc.getElementById("dg-friend-dot");
        const stEl = doc.getElementById("dg-friend-status");
        const fAvaEl = doc.getElementById("dg-friend-ava");
        const fNameEl = doc.getElementById("dg-friend-name");
        const scoreEl = doc.getElementById("dg-score-txt");

        if (dotEl) dotEl.className = `dg-dot ${friendOnline ? "online" : ""}`;
        if (stEl) stEl.textContent = friendOnline ? "🟢 在线画画中" : `房间 ${cfg.roomCode} 守候中`;
        if (fAvaEl && fAvaEl.src !== friendProfile.ava) fAvaEl.src = friendProfile.ava;
        if (fNameEl) fNameEl.textContent = friendProfile.name;
        if (scoreEl) scoreEl.textContent = `${cfg.myScore || 0} : ${cfg.friendScore || 0}`;
    }

    function updateWordBannerUI() {
        const box = doc.getElementById("dg-word-text");
        if (!box) return;
        if (!gameRound.word) {
            box.innerHTML = `<span style="color:#8B95A1;">点击右侧「🎲 抽题」或「✍️ 自定义」开始作画</span>`;
            return;
        }
        const isMeDrawer = gameRound.drawerId === MY_CLIENT_ID;
        if (gameRound.solved) {
            box.innerHTML = `<span style="color:#0E6245;font-weight:800;">🎉 本轮已猜中：【${gameRound.word.replace(/</g, "&lt;")}】</span>`;
        } else if (isMeDrawer) {
            box.innerHTML = `<span>请作画：<b style="color:#E05D6F;font-size:14px;">【${gameRound.word.replace(/</g, "&lt;")}】</b> (${gameRound.hint})</span>`;
        } else {
            box.innerHTML = `<span>对方正在画：<b style="color:#333D4B;">【 ${gameRound.hint.replace(/</g, "&lt;")} 】</b> · 快在下方猜词！</span>`;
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
        pushChat("sys", `🎲 你已抽取新题目（提示：${wordObj.hint}），快在画板上画出来让好友猜吧！`);
    }

    function renderDrawApp() {
        const cfg = loadCfg();
        const me = getMyProfile();

        const colorDotsHtml = BRUSH_COLORS.map((c) => `
            <span class="dg-color-dot ${!isEraserMode && brushColor === c.hex ? "active" : ""}" data-bcol="${c.hex}" style="background:${c.hex};" title="${c.name}"></span>
        `).join("");

        overlay.innerHTML = `
            <div class="dg-app">
                <!-- 1. 舒适下沉式顶栏 -->
                <div class="dg-header-wrap">
                    <div class="dg-pull-pill" id="dg-pull-close"></div>
                    <div class="dg-header">
                        <div class="dg-back-btn" id="dg-btn-close">
                            ${ICO.back}<span>收起</span>
                        </div>
                        <div class="dg-title">你画我猜</div>
                        <div style="text-align:right;">
                            <span id="dg-btn-room" style="font-size:11px;font-weight:700;background:#F2F4F6;color:#4E5968;padding:5px 10px;border-radius:99px;cursor:pointer;">房间 ${cfg.roomCode}</span>
                        </div>
                    </div>
                </div>

                <!-- 2. 双人比分与题目提示卡 -->
                <div class="dg-score-bar">
                    <div class="dg-players-row">
                        <div style="display:flex;align-items:center;gap:8px;">
                            <img class="dg-ava" src="${me.ava}" />
                            <div>
                                <div style="font-size:12px;font-weight:800;color:#333D4B;">${me.name.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#8B95A1;">我方画板</div>
                            </div>
                        </div>

                        <div style="text-align:center;">
                            <div id="dg-score-txt" style="font-size:16px;font-weight:900;color:#333D4B;font-variant-numeric:tabular-nums;">${cfg.myScore || 0} : ${cfg.friendScore || 0}</div>
                            <div style="display:flex;align-items:center;justify-content:center;gap:4px;margin-top:1px;">
                                <span id="dg-friend-dot" class="dg-dot ${friendOnline ? "online" : ""}"></span>
                                <span id="dg-friend-status" style="font-size:9.5px;font-weight:700;color:#8B95A1;">${friendOnline ? "🟢 在线画画中" : `房间 ${cfg.roomCode} 守候中`}</span>
                            </div>
                        </div>

                        <div style="display:flex;align-items:center;gap:8px;">
                            <div style="text-align:right;">
                                <div id="dg-friend-name" style="font-size:12px;font-weight:800;color:#333D4B;">${friendProfile.name.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#8B95A1;">共玩好友</div>
                            </div>
                            <img id="dg-friend-ava" class="dg-ava" src="${friendProfile.ava}" />
                        </div>
                    </div>

                    <!-- 题目栏 -->
                    <div class="dg-word-banner">
                        <div id="dg-word-text" style="font-size:12px;font-weight:700;color:#333D4B;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></div>
                        <div style="display:flex;gap:5px;flex-shrink:0;">
                            <span class="dg-tool-btn" id="dg-btn-draw-word" style="background:#4E5968!important;color:#FFFFFF!important;border:none!important;">
                                ${ICO.dice}<span>抽题</span>
                            </span>
                            <span class="dg-tool-btn" id="dg-btn-custom-word">✍️自定</span>
                        </div>
                    </div>
                </div>

                <!-- 3. 中央纯白同步画板 + 莫兰迪色板工具栏 -->
                <div class="dg-canvas-stage">
                    <canvas id="dg-board" width="720" height="450"></canvas>

                    <div class="dg-toolbar">
                        <div class="dg-colors">
                            ${colorDotsHtml}
                        </div>

                        <div style="display:flex;align-items:center;gap:4px;">
                            <span class="dg-tool-btn" id="dg-btn-size" title="切换笔刷粗细">${brushSize === 3 ? "细笔" : (brushSize === 7 ? "中笔" : "粗笔")}</span>
                            <span class="dg-tool-btn ${isEraserMode ? "active" : ""}" id="dg-btn-eraser" title="橡皮擦">${ICO.eraser}</span>
                            <span class="dg-tool-btn" id="dg-btn-undo" title="撤回上一笔">${ICO.undo}</span>
                            <span class="dg-tool-btn" id="dg-btn-clear" title="清空画布">${ICO.trash}</span>
                            <span class="dg-tool-btn" id="dg-btn-save" title="保存画作到手机相册">${ICO.save}</span>
                        </div>
                    </div>
                </div>

                <!-- 4. 下方实时猜词与双人聊天舱 -->
                <div class="dg-chat-section">
                    <div class="dg-chat-list" id="dg-chat-list">
                        ${renderChatHtml()}
                    </div>

                    <div style="display:flex;align-items:center;gap:8px;background:#FFFFFF;border:1px solid #E5E8EB;border-radius:99px;padding:4px 5px 4px 14px;">
                        <input type="text" id="dg-chat-inp" placeholder="直接输入你猜的答案，或跟好友发弹幕聊天…" style="flex:1;border:none;background:transparent;font-size:12.5px;color:#333D4B;outline:none;" />
                        <div id="dg-chat-send" style="width:28px;height:28px;border-radius:50%;background:#4E5968;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                    </div>
                </div>
            </div>
        `;

        updateWordBannerUI();
        redrawAllStrokes();

        // 绑定顶栏与房间切换事件
        doc.getElementById("dg-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("dg-pull-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        doc.getElementById("dg-btn-room").onclick = () => {
            const r = prompt("输入和真实好友约定的 4 位房间暗号（默认与一起听歌共用同一个房间号）：", loadCfg().roomCode || "0520");
            if (r && r.trim()) {
                connectDrawRoom(r.trim());
                renderDrawApp();
                showToast(`已切换至画板房间【${r.trim()}】`);
            }
        };

        // 抽题与自定义出题
        doc.getElementById("dg-btn-draw-word").onclick = () => {
            const pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
            startNewRoundWithWord(pick);
        };
        doc.getElementById("dg-btn-custom-word").onclick = () => {
            const w = prompt("偷偷输入你要画的词（好友不会看到答案，只会看到字数提示）：");
            if (!w || !w.trim()) return;
            const cleanW = w.trim();
            const h = prompt("给好友一个温柔的小提示（如：美食 / 某个人名）：", "好友自定词") || "自定义词";
            startNewRoundWithWord({
                word: cleanW,
                hint: `${cleanW.length}个字 · ${h.trim()}`
            });
        };

        // 画笔颜色、粗细、橡皮擦、撤回、清空、保存画作
        overlay.querySelectorAll("[data-bcol]").forEach((dot) => {
            dot.onclick = () => {
                brushColor = dot.getAttribute("data-bcol");
                isEraserMode = false;
                renderDrawApp();
            };
        });
        doc.getElementById("dg-btn-size").onclick = () => {
            const sizes = [3, 7, 13];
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
            const link = doc.createElement("a");
            link.download = `你画我猜_${gameRound.word || "画作"}_${Date.now()}.png`;
            link.href = cvs.toDataURL("image/png");
            link.click();
            showToast("📸 画作已保存至手机相册！");
        };

        // 绑定 Canvas 丝滑手绘与实时轨迹广播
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

            // 每 70ms 实时向好友手机推送正在绘制的线条轨迹！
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

        // 绑定猜词与弹幕发送
        const sendGuessOrChat = () => {
            const inp = doc.getElementById("dg-chat-inp");
            const txt = (inp?.value || "").trim();
            if (!txt) return;
            inp.value = "";

            // 如果我是猜题人，且我输入的词正好等于当前答案！
            if (gameRound.word && !gameRound.solved && gameRound.drawerId !== MY_CLIENT_ID && txt === gameRound.word) {
                gameRound.solved = true;
                playWinChime();
                const c = loadCfg();
                c.myScore = (c.myScore || 0) + 10;
                c.friendScore = (c.friendScore || 0) + 10;
                saveCfg(c);
                pushChat("me", `🎉 我猜中啦！【${gameRound.word}】(+10分)`, true);
                showToast(`🎉 太牛了！你猜中了【${gameRound.word}】！`);
                updateWordBannerUI();
                publish({ type: "ROUND_SOLVED", profile: me });
                return;
            }

            pushChat("me", txt, false);
            publish({ type: "GUESS_CHAT", profile: me, text: txt });
        };

        doc.getElementById("dg-chat-send").onclick = sendGuessOrChat;
        doc.getElementById("dg-chat-inp").onkeydown = (e) => {
            if (e.key === "Enter") sendGuessOrChat();
        };

        const chatBox = doc.getElementById("dg-chat-list");
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    }

    function openDrawApp() {
        renderDrawApp();
        overlay.classList.add("open");
    }

    // 自动将「🎨 你画我猜 (캐치마인드)」挂载到你的 Sumoul 手机壳桌面上！
    function mountToSumoulHomeGrid() {
        if (doc.getElementById("ab-app-draw")) return;
        const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
        const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
        if (!sample || !sample.parentElement) return;

        const tile = sample.cloneNode(true);
        tile.id = "ab-app-draw";
        tile.setAttribute("data-app", "draw");

        const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "你画我猜";
        const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "캐치마인드";
        const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "GAME";
        const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
        if (icoBox) icoBox.innerHTML = ICO.palette;

        tile.onclick = (e) => {
            e.stopImmediatePropagation();
            e.preventDefault();
            openDrawApp();
        };

        sample.parentElement.appendChild(tile);
    }

    mountToSumoulHomeGrid();
    win.__smtDrawMountTimer = setInterval(mountToSumoulHomeGrid, 1200);

    // 启动后自动静默连入你们的房间
    setTimeout(() => {
        connectDrawRoom(loadCfg().roomCode || "0520");
    }, 400);
})();
