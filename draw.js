// ==========================================================================
// 🎨🤍 【Sumoul App 双核联机小游戏：真人好友「你画我猜」v3.0 (韩国全扁平0阴影白灰风 · 随机抽人画 · 答对揭晓庆典卡)】
// 核心机制：
// 1. 【系统随机抽人 & 自动轮流】：支持「🎲 随机抽人开局」，系统在你和好友间随机指定画手；每局答对后自动轮换给对方画！
// 2. 【三选一选词卡 + 60秒倒计时】：被抽中的画手可从3个随机词中选1个（或自定义词）；倒计时剩25秒自动送出提示，超时自动揭晓！
// 3. 【答对全屏揭晓庆典卡】：猜中瞬间双方同时弹出「🎉 答对啦！」庆典覆盖卡 + 欢快和弦音 + 自动加10分 + 一键开启下一局！
// 4. 【画手/猜题人视角分离】：好友作画时你的画板自动锁定防误触并隐藏调色盘；100% 韩国全扁平0阴影纯白浅灰风格！
// 5. 【灵动岛二合一】：继续嵌入「一起听歌」左上角悬浮球（长按悬浮球或点右侧🎨按钮呼出，亦可从桌面图标打开）！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_draw_guess_v3";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21";
    const TOPIC_PREFIX = "sumoul_dg1_room_";
    const MY_CLIENT_ID = "dg_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtDrawMqtt) {
        try { win.__smtDrawMqtt.end(true); } catch (e) {}
    }
    if (win.__smtDrawMountTimer) clearInterval(win.__smtDrawMountTimer);
    if (win.__smtDrawHbTimer) clearInterval(win.__smtDrawHbTimer);
    if (win.__smtDrawRoundTimer) clearInterval(win.__smtDrawRoundTimer);
    ["st-dg-css", "st-dg-overlay", "st-dg-toast", "ab-app-draw"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    function makeSvgUri(s) {
        return "data:image/svg+xml;utf8," + encodeURIComponent(s.trim());
    }
    const FALLBACK_AVA_ME = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#EFF1F5"/><circle cx="60" cy="46" r="22" fill="#9AA3AE"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#9AA3AE"/></svg>`);
    const FALLBACK_AVA_FRIEND = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F2F3F5"/><circle cx="60" cy="46" r="22" fill="#A6AEB8"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#A6AEB8"/></svg>`);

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
        close: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        paletteMini: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/></svg>`,
        paletteApp: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#5A6575" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 0-10 10c0 5.52 4.48 10 10 10 1.38 0 2.5-1.12 2.5-2.5 0-.62-.23-1.2-.62-1.63-.38-.42-.63-.97-.63-1.62 0-1.38 1.12-2.5 2.5-2.5H16c3.31 0 6-2.69 6-6 0-4.96-4.48-9.75-10-9.75z"/><circle cx="7.5" cy="10.5" r="1" fill="#5A6575"/><circle cx="12" cy="7.5" r="1" fill="#5A6575"/><circle cx="16.5" cy="10.5" r="1" fill="#5A6575"/></svg>`,
        musicMini: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
        undo: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
        eraser: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
        save: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        dice: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="4" ry="4"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/></svg>`,
        bulb: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`
    };

    const WORD_BANK = [
        { word: "珍珠奶茶", cat: "饮品" }, { word: "煎饼果子", cat: "小吃" }, { word: "炸鸡啤酒", cat: "宵夜" },
        { word: "鸳鸯火锅", cat: "美食" }, { word: "榴莲", cat: "水果" }, { word: "小猫钓鱼", cat: "画面" },
        { word: "企鹅", cat: "动物" }, { word: "章鱼小丸子", cat: "小吃" }, { word: "猪八戒", cat: "角色" },
        { word: "奥特曼", cat: "角色" }, { word: "海绵宝宝", cat: "动画" }, { word: "蜡笔小新", cat: "动画" },
        { word: "熬夜玩手机", cat: "日常" }, { word: "赖床", cat: "日常" }, { word: "吹风机", cat: "电器" },
        { word: "蓝牙耳机", cat: "数码" }, { word: "高跟鞋", cat: "穿搭" }, { word: "口红", cat: "美妆" },
        { word: "敷面膜", cat: "日常" }, { word: "摩天轮", cat: "游乐场" }, { word: "仙人掌", cat: "植物" },
        { word: "向日葵", cat: "植物" }, { word: "流星雨", cat: "天象" }, { word: "堆雪人", cat: "冬天" },
        { word: "美人鱼", cat: "童话" }, { word: "一见钟情", cat: "成语" }, { word: "对牛弹琴", cat: "成语" },
        { word: "画蛇添足", cat: "成语" }, { word: "荷包蛋", cat: "食物" }, { word: "乌龟", cat: "动物" },
        { word: "冰糖葫芦", cat: "小吃" }, { word: "旋转木马", cat: "游乐场" }, { word: "哆啦A梦", cat: "动画" },
        { word: "皮卡丘", cat: "动画" }, { word: "方便面", cat: "食物" }, { word: "太阳镜", cat: "配饰" },
        { word: "长颈鹿", cat: "动物" }, { word: "大熊猫", cat: "动物" }, { word: "生日蛋糕", cat: "美食" },
        { word: "降落伞", cat: "物品" }
    ];

    const BRUSH_COLORS = [
        { hex: "#38404A", name: "炭灰" },
        { hex: "#E56B7A", name: "郁金香粉" },
        { hex: "#F29E5B", name: "杏子橘" },
        { hex: "#EBC351", name: "奶酪黄" },
        { hex: "#5BB39C", name: "薄荷青" },
        { hex: "#6294ED", name: "盐湖蓝" },
        { hex: "#9E78B5", name: "香芋紫" },
        { hex: "#A89387", name: "焦糖棕" }
    ];

    function pickThreeRandomWords() {
        const shuffled = [...WORD_BANK].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, 3).map((item) => ({
            word: item.word,
            cat: item.cat,
            hint: `${item.word.length}个字 · ${item.cat}`
        }));
    }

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
            if (listenRoom) s.roomCode = listenRoom;
            if (listenAva) s.myAva = listenAva;
            if (listenName) s.myName = listenName;
            if (listenFriend && listenFriend.name && listenFriend.name !== "未连线好友" && listenFriend.name !== "等待好友") {
                s.savedFriend = listenFriend;
            }
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    function getMyProfile(forNetwork = false) {
        const cfg = loadCfg();
        let name = cfg.myName || "我";
        let localUhd = "";
        try { localUhd = localStorage.getItem(LOCAL_HD_AVA_KEY) || ""; } catch (e) {}
        let ava = (!forNetwork && localUhd) ? localUhd : (cfg.myAva || localUhd || "");
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (!cfg.myName && ctx?.name1) name = ctx.name1;
        } catch (e) {}
        return { name, ava: cleanAva(ava, true) };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 韩国全扁平 0 阴影纯白雾灰 CSS（Zero-Shadow Flat White & Grey）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-dg-css";
    st.textContent = `
        @keyframes dgToastIn {
            0%   { opacity: 0; transform: translate(-50%, -14px); }
            100% { opacity: 1; transform: translate(-50%, 0); }
        }
        @keyframes dgPopCard {
            0%   { opacity: 0; transform: scale(0.95); }
            100% { opacity: 1; transform: scale(1); }
        }

        /* 嵌入在「一起听歌」左上角悬浮球右侧的画板小圆钮（0阴影扁平） */
        #st-lt-mini-island .dg-island-addon {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background: #F6F7F9 !important; color: #5A6575 !important;
            border: 1px solid #E2E6EC !important; box-shadow: none !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            margin-left: 2px !important; flex-shrink: 0 !important;
            pointer-events: auto !important; cursor: pointer !important;
        }
        #st-lt-mini-island .dg-island-addon:active { background: #E8ECEF !important; }

        /* 强制全局零阴影 */
        #st-dg-overlay, #st-dg-overlay *, #st-dg-toast {
            box-sizing: border-box !important;
            box-shadow: none !important;
            text-shadow: none !important;
            line-height: 1.38 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }
        #st-dg-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        /* 顶部扁平通知胶囊 */
        #st-dg-toast {
            position: fixed !important; left: 50% !important;
            top: max(16px, env(safe-area-inset-top, 16px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 350px) !important;
            background: #FFFFFF !important; color: #38404A !important;
            border: 1.5px solid #E2E6EC !important; border-radius: 999px !important;
            padding: 8px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-dg-toast.show {
            display: flex !important;
            animation: dgToastIn 0.22s ease forwards !important;
        }

        /* 悬浮小游戏遮罩 */
        #st-dg-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(240, 242, 245, 0.74) !important;
            backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
            display: none; align-items: center !important; justify-content: center !important;
            padding: 12px !important;
        }
        #st-dg-overlay.open { display: flex !important; }

        /* 韩国全扁平纯白浅灰小游戏主卡（0阴影，1px 冷灰细边） */
        #st-dg-overlay .dg-card {
            width: 100% !important; max-width: 396px !important;
            background: #FFFFFF !important; color: #38404A !important;
            border-radius: 26px !important;
            border: 1.5px solid #E5E8EC !important;
            padding: 14px 15px 15px 15px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
            animation: dgPopCard 0.2s ease forwards !important;
        }

        /* 1. 顶栏 */
        #st-dg-overlay .dg-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-duo-pill {
            display: inline-flex !important; align-items: center !important; gap: 8px !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 999px !important; padding: 4px 11px 4px 5px !important;
            cursor: pointer !important;
        }
        #st-dg-overlay .dg-ava-sm {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            object-fit: cover !important; border: 1px solid #FFFFFF !important;
            background: #EFF1F5 !important; display: block !important;
        }
        .dg-dot {
            display: inline-block !important; width: 6.5px !important; height: 6.5px !important;
            border-radius: 50% !important; background: #CFD4DC !important;
        }
        .dg-dot.online { background: #34C78A !important; }

        #st-dg-overlay .dg-icon-circle {
            width: 30px !important; height: 30px !important; border-radius: 8px !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important; color: #5A6575 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; flex-shrink: 0 !important;
        }

        /* 2. 题目提示与随机分配控制条 */
        #st-dg-overlay .dg-topic-bar {
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 14px !important; padding: 7px 10px 7px 12px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-mini-btn {
            height: 27px !important; padding: 0 9px !important; border-radius: 8px !important;
            background: #FFFFFF !important; border: 1px solid #E5E8EC !important;
            color: #4E5968 !important; font-size: 11px !important; font-weight: 600 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-dg-overlay .dg-mini-btn.primary {
            background: #5A6575 !important; color: #FFFFFF !important; border-color: #5A6575 !important;
        }

        /* 3. 韩国点阵手账画纸舞台 + 选词/揭晓庆典覆盖层 */
        #st-dg-overlay .dg-paper-wrap {
            position: relative !important;
            border-radius: 18px !important;
            border: 1px solid #E5E8EC !important;
            background-color: #FFFFFF !important;
            background-image: radial-gradient(#E5E8EC 1.1px, transparent 1.1px) !important;
            background-size: 16px 16px !important;
            overflow: hidden !important;
        }
        #st-dg-overlay canvas#dg-board {
            display: block !important;
            width: 100% !important;
            height: 246px !important;
            background: transparent !important;
            touch-action: none !important;
            cursor: crosshair !important;
        }

        /* 画布中央「选词卡 / 答对揭晓庆典卡」扁平弹窗覆盖层 */
        #st-dg-overlay .dg-stage-modal {
            position: absolute !important; inset: 0 !important; z-index: 10 !important;
            background: rgba(255, 255, 255, 0.94) !important;
            backdrop-filter: blur(6px) !important; -webkit-backdrop-filter: blur(6px) !important;
            padding: 18px 20px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            text-align: center !important; gap: 10px !important;
            animation: dgPopCard 0.18s ease forwards !important;
        }

        /* 画布右上角悬浮微型工具胶囊 */
        #st-dg-overlay .dg-floating-tools {
            position: absolute !important; top: 8px !important; right: 8px !important; z-index: 4 !important;
            display: flex !important; align-items: center !important; gap: 4px !important;
            background: #FFFFFF !important;
            padding: 3px 6px !important; border-radius: 10px !important;
            border: 1px solid #E8EBEF !important;
        }
        #st-dg-overlay .dg-ft-ico {
            width: 24px !important; height: 24px !important; border-radius: 6px !important;
            color: #5A6575 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }
        #st-dg-overlay .dg-ft-ico:active { background: #F6F7F9 !important; }

        /* 画布左上角倒计时徽章 */
        #st-dg-overlay .dg-timer-tag {
            position: absolute !important; top: 8px !important; left: 10px !important; z-index: 4 !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            color: #5A6575 !important; font-size: 10.5px !important; font-weight: 700 !important;
            padding: 3px 9px !important; border-radius: 8px !important;
            font-variant-numeric: tabular-nums !important;
        }

        /* 4. 莫兰迪调色盘（仅在自己是画手时显示；好友作画时显示「正在观看好友作画」提示条） */
        #st-dg-overlay .dg-palette-bar {
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 14px !important; padding: 7px 11px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-dg-overlay .dg-color-list {
            display: flex !important; align-items: center !important; gap: 7px !important;
        }
        #st-dg-overlay .dg-swatch {
            width: 20px !important; height: 20px !important; border-radius: 50% !important;
            cursor: pointer !important; border: 1.5px solid #FFFFFF !important;
            transition: transform 0.12s ease !important;
        }
        #st-dg-overlay .dg-swatch.active {
            transform: scale(1.22) !important;
            border: 2px solid #38404A !important;
        }

        /* 5. 底部猜词弹幕流与输入框 */
        #st-dg-overlay .dg-guess-box {
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 16px !important; padding: 8px 10px !important;
            display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-dg-overlay .dg-danmaku-list {
            max-height: 78px !important; min-height: 54px !important;
            overflow-y: auto !important; padding: 2px 4px !important;
            display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-dg-overlay .dg-dm-item {
            font-size: 11.5px !important; color: #4E5968 !important;
            display: flex !important; align-items: baseline !important; gap: 5px !important;
        }
        #st-dg-overlay .dg-dm-item.win {
            background: #EBFBEE !important; color: #1B7A43 !important;
            padding: 3px 8px !important; border-radius: 6px !important; font-weight: 700 !important;
        }
        #st-dg-overlay .dg-dm-item.sys {
            color: #8E97A4 !important; font-size: 10.5px !important;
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3500);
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
                g.gain.setValueAtTime(0.08, now + i * 0.08);
                g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.22);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(now + i * 0.08);
                osc.stop(now + i * 0.08 + 0.24);
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖌️ 核心1：游戏状态机（idle | choosing | drawing | solved | timeout）与画板
    // ══════════════════════════════════════════════════════════════════════════
    let strokesHistory = [];
    let currentStroke = null;
    let brushColor = BRUSH_COLORS[0].hex;
    let brushSize = 4; // 3 | 7 | 12
    let isEraserMode = false;

    let candidateWords = pickThreeRandomWords();
    let gameRound = {
        phase: "idle",      // 'idle' (未开局) | 'choosing' (抽中画手正在选词) | 'drawing' (作画猜词中) | 'solved' (已猜中庆典) | 'timeout' (超时揭晓)
        drawerId: "",
        drawerName: "",
        word: "",
        cat: "",
        hint: "点右侧「随机开局」分配画手",
        extraHintGiven: false,
        winnerName: "",
        timeLeft: 60
    };

    function isMyTurnToDraw() {
        if (gameRound.phase === "idle") return true; // 空闲时允许随便涂鸦试笔
        return gameRound.drawerId === MY_CLIENT_ID;
    }

    // 60秒回合倒计时器（剩25秒自动送出额外提示，0秒自动揭晓答案）
    win.__smtDrawRoundTimer = setInterval(() => {
        if (gameRound.phase !== "drawing") return;
        gameRound.timeLeft = Math.max(0, (gameRound.timeLeft || 60) - 1);
        const tEl = doc.getElementById("dg-timer-txt");
        if (tEl) tEl.textContent = `${gameRound.timeLeft}s`;

        // 只有在画手端负责触发 25秒 自动提示与 0秒 超时揭晓广播，保证双端严格同步
        if (gameRound.drawerId === MY_CLIENT_ID) {
            if (gameRound.timeLeft === 25 && !gameRound.extraHintGiven && gameRound.word.length >= 2) {
                gameRound.extraHintGiven = true;
                const firstChar = gameRound.word[0];
                const newHint = `${gameRound.word.length}个字 · ${gameRound.cat || "提示"} (首字：${firstChar}___)`;
                gameRound.hint = newHint;
                publish({ type: "HINT_UPDATE", hint: newHint, msg: `💡 倒计时25秒提示：第一个字是「${firstChar}」！` });
                pushChat("系统", `💡 已自动为好友送出首字提示：「${firstChar}___」`, false, true);
                updateStageAndHeaderUI();
            }
            if (gameRound.timeLeft <= 0) {
                gameRound.phase = "timeout";
                publish({ type: "ROUND_TIMEOUT", round: gameRound });
                pushChat("系统", `⏰ 时间到！本局正确答案是【${gameRound.word}】`, false, true);
                renderDrawApp();
            }
        }
    }, 1000);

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
                ctx.strokeStyle = stItem.color || "#38404A";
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
    // 🌐 核心2：MQTT 云端实时联机同步（含系统随机分配画手 & 答对揭晓庆典）
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null;
    let currentTopic = "";
    let friendLastSeen = 0;
    let friendOnline = false;
    let friendClientId = "";

    const initCfg = loadCfg();
    let friendProfile = initCfg.savedFriend || {
        name: "等待好友",
        ava: FALLBACK_AVA_FRIEND
    };
    friendProfile.ava = cleanAva(friendProfile.ava, false);

    let chatMessages = [
        { sender: "系统", text: "点上方「🎲 随机开局」，系统将随机抽取一人作画、一人猜词！", win: false, sys: true }
    ];

    function pushChat(sender, text, winFlag = false, sysFlag = false) {
        chatMessages.push({ sender, text, win: winFlag, sys: sysFlag });
        if (chatMessages.length > 35) chatMessages.shift();
        const box = doc.getElementById("dg-danmaku-list");
        if (box) {
            box.innerHTML = renderDanmakuHtml();
            box.scrollTop = box.scrollHeight;
        }
    }

    function renderDanmakuHtml() {
        return chatMessages.map((m) => {
            if (m.sys) {
                return `<div class="dg-dm-item sys"><span>· ${m.text.replace(/</g, "&lt;")}</span></div>`;
            }
            return `
                <div class="dg-dm-item ${m.win ? "win" : ""}">
                    <span style="font-weight:700;color:${m.win ? "#1B7A43" : "#38404A"};flex-shrink:0;">${m.sender.replace(/</g, "&lt;")}:</span>
                    <span style="word-break:break-word;">${m.text.replace(/</g, "&lt;")}</span>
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

    // 🎲 系统随机抽取本轮画手（或者指定轮换给下一位画手）
    function assignDrawerAndStartChoosing(mode = "random") {
        const me = getMyProfile(false);
        let pickMe = true;

        if (friendOnline && friendClientId) {
            if (mode === "random") {
                pickMe = Math.random() < 0.5;
            } else if (mode === "rotate") {
                // 自动轮换：上一局如果是自己画，这一局就换好友画！
                pickMe = (gameRound.drawerId !== MY_CLIENT_ID);
            } else if (mode === "friend") {
                pickMe = false;
            } else if (mode === "me") {
                pickMe = true;
            }
        }

        strokesHistory = [];
        currentStroke = null;
        candidateWords = pickThreeRandomWords();

        gameRound = {
            phase: "choosing",
            drawerId: pickMe ? MY_CLIENT_ID : friendClientId,
            drawerName: pickMe ? me.name : friendProfile.name,
            word: "",
            cat: "",
            hint: `🎲 系统抽中「${pickMe ? me.name : friendProfile.name}」选词作画中…`,
            extraHintGiven: false,
            winnerName: "",
            timeLeft: 60
        };

        publish({
            type: "ASSIGN_DRAWER",
            profile: getMyProfile(true),
            round: gameRound
        });

        pushChat("系统", `🎲 系统随机抽中「${gameRound.drawerName}」担任本局画手！`, false, true);
        showToast(`🎲 本局由「${gameRound.drawerName}」作画！`);
        renderDrawApp();
    }

    // 当被抽中的画手选定一个题目后，正式进入 60秒 作画阶段
    function confirmWordAndBeginDrawing(wordObj) {
        const me = getMyProfile(false);
        strokesHistory = [];
        currentStroke = null;
        gameRound = {
            phase: "drawing",
            drawerId: MY_CLIENT_ID,
            drawerName: me.name,
            word: wordObj.word,
            cat: wordObj.cat || "自定",
            hint: wordObj.hint || `${wordObj.word.length}个字 · ${wordObj.cat || "自定"}`,
            extraHintGiven: false,
            winnerName: "",
            timeLeft: 60
        };

        publish({
            type: "START_DRAWING",
            profile: getMyProfile(true),
            round: gameRound
        });

        pushChat("系统", `🎨 「${me.name}」已选好题目（提示：${gameRound.hint}），开始计时60秒！`, false, true);
        renderDrawApp();
    }

    // 检查某句聊天文本是否命中了正确答案（忽略空格与标点，支持包含匹配或精确匹配）
    function isAnswerMatch(guessText, targetWord) {
        if (!guessText || !targetWord) return false;
        const g = guessText.replace(/\s+/g, "").toLowerCase();
        const w = targetWord.replace(/\s+/g, "").toLowerCase();
        return g === w || (w.length >= 2 && g.includes(w));
    }

    function handleIncomingData(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;

        friendLastSeen = Date.now();
        friendClientId = data.senderId;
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

        if (wasOffline) updateStageAndHeaderUI();

        if (data.type === "JOIN_PING") {
            publish({
                type: "WELCOME_SYNC",
                profile: getMyProfile(true),
                strokes: strokesHistory,
                round: gameRound
            });
        } else if (data.type === "WELCOME_SYNC") {
            if (Array.isArray(data.strokes) && data.strokes.length > strokesHistory.length) {
                strokesHistory = data.strokes;
            }
            if (data.round && data.round.phase !== "idle" && gameRound.phase === "idle") {
                gameRound = data.round;
            }
            renderDrawApp();
        } else if (data.type === "ASSIGN_DRAWER") {
            strokesHistory = [];
            currentStroke = null;
            candidateWords = pickThreeRandomWords();
            gameRound = data.round;
            pushChat("系统", `🎲 系统抽中「${gameRound.drawerName}」担任本局画手！`, false, true);
            showToast(`🎲 本局由「${gameRound.drawerName}」作画！`);
            renderDrawApp();
        } else if (data.type === "START_DRAWING") {
            strokesHistory = [];
            currentStroke = null;
            gameRound = data.round;
            pushChat("系统", `🎨 「${friendProfile.name}」已选好词 (${gameRound.hint})，快在底部输入答案吧！`, false, true);
            showToast(`🎨 ${friendProfile.name} 开始画了！(${gameRound.hint})`);
            renderDrawApp();
        } else if (data.type === "HINT_UPDATE") {
            gameRound.hint = data.hint || gameRound.hint;
            if (data.msg) pushChat("系统", data.msg, false, true);
            showToast(data.msg || `💡 提示更新：${gameRound.hint}`);
            updateStageAndHeaderUI();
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
        } else if (data.type === "GUESS_CHAT") {
            const txt = (data.text || "").trim();
            if (!txt) return;
            // 如果我是画手，且对方发来的猜测命中了我的答案！
            if (gameRound.phase === "drawing" && gameRound.word && isAnswerMatch(txt, gameRound.word)) {
                gameRound.phase = "solved";
                gameRound.winnerName = friendProfile.name;
                playWinChime();
                const c = loadCfg();
                c.myScore = (c.myScore || 0) + 10;
                c.friendScore = (c.friendScore || 0) + 10;
                saveCfg(c);
                pushChat(friendProfile.name, `🎉 猜中啦！答案是【${gameRound.word}】(+10分)`, true, false);
                showToast(`🎉 ${friendProfile.name} 猜中了你的画【${gameRound.word}】！`);
                publish({
                    type: "ROUND_SOLVED",
                    winnerName: friendProfile.name,
                    word: gameRound.word
                });
                renderDrawApp();
            } else {
                pushChat(friendProfile.name, txt, false, false);
            }
        } else if (data.type === "ROUND_SOLVED") {
            gameRound.phase = "solved";
            gameRound.winnerName = data.winnerName || getMyProfile(false).name;
            if (data.word) gameRound.word = data.word;
            playWinChime();
            const c = loadCfg();
            c.myScore = (c.myScore || 0) + 10;
            c.friendScore = (c.friendScore || 0) + 10;
            saveCfg(c);
            pushChat("系统", `🎉 「${gameRound.winnerName}」猜中正确答案【${gameRound.word}】！双方各 +10 分！`, true, false);
            showToast(`🎉 答对啦！答案就是【${gameRound.word}】！`);
            renderDrawApp();
        } else if (data.type === "ROUND_TIMEOUT") {
            gameRound = data.round;
            gameRound.phase = "timeout";
            pushChat("系统", `⏰ 时间到！正确答案是【${gameRound.word}】`, false, true);
            showToast(`⏰ 时间到！答案是【${gameRound.word}】`);
            renderDrawApp();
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
                            publish({ type: "JOIN_PING", profile: getMyProfile(true) });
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
                    updateStageAndHeaderUI();
                }
                if (mqttClient && mqttClient.connected && currentTopic) {
                    const p = getMyProfile(false);
                    publish({ type: "HEARTBEAT", profile: { name: p.name } });
                }
            }, 3500);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心3：界面渲染（含选词覆盖卡 & 答对全屏庆典覆盖卡）
    // ══════════════════════════════════════════════════════════════════════════
    const overlay = doc.createElement("div");
    overlay.id = "st-dg-overlay";
    doc.body.appendChild(overlay);

    function updateStageAndHeaderUI() {
        const cfg = loadCfg();
        const dotEl = doc.getElementById("dg-friend-dot");
        const fAvaEl = doc.getElementById("dg-friend-ava");
        const fNameEl = doc.getElementById("dg-friend-name");
        const scoreEl = doc.getElementById("dg-score-txt");

        if (dotEl) dotEl.className = `dg-dot ${friendOnline ? "online" : ""}`;
        if (fAvaEl && fAvaEl.src !== friendProfile.ava) fAvaEl.src = friendProfile.ava;
        if (fNameEl) fNameEl.textContent = friendProfile.name;
        if (scoreEl) scoreEl.textContent = `${cfg.myScore || 0} : ${cfg.friendScore || 0}`;

        const box = doc.getElementById("dg-word-text");
        if (!box) return;
        const isMeDrawer = gameRound.drawerId === MY_CLIENT_ID;

        if (gameRound.phase === "idle") {
            box.innerHTML = `<span style="color:#8E97A4;">点右侧「🎲 随机开局」由系统抽人作画</span>`;
        } else if (gameRound.phase === "choosing") {
            box.innerHTML = `<span style="color:#5A6575;">🎲 <b>${gameRound.drawerName.replace(/</g, "&lt;")}</b> 正在挑选本局题目…</span>`;
        } else if (gameRound.phase === "drawing") {
            if (isMeDrawer) {
                box.innerHTML = `<span>请画：<b style="color:#E56B7A;font-size:13.5px;">【${gameRound.word.replace(/</g, "&lt;")}】</b> <span style="color:#8E97A4;font-size:10.5px;">(${gameRound.cat})</span></span>`;
            } else {
                box.innerHTML = `<span>猜词提示：<b style="color:#38404A;">${gameRound.hint.replace(/</g, "&lt;")}</b></span>`;
            }
        } else if (gameRound.phase === "solved") {
            box.innerHTML = `<span style="color:#1B7A43;font-weight:700;">🎉 已猜中答案：【${gameRound.word.replace(/</g, "&lt;")}】</span>`;
        } else if (gameRound.phase === "timeout") {
            box.innerHTML = `<span style="color:#8E97A4;font-weight:700;">⏰ 时间到 · 答案：【${gameRound.word.replace(/</g, "&lt;")}】</span>`;
        }
    }

    function renderDrawApp() {
        const cfg = loadCfg();
        const me = getMyProfile(false);
        const isMeDrawer = isMyTurnToDraw();

        const colorDotsHtml = BRUSH_COLORS.map((c) => `
            <span class="dg-swatch ${!isEraserMode && brushColor === c.hex ? "active" : ""}" data-bcol="${c.hex}" style="background:${c.hex};" title="${c.name}"></span>
        `).join("");

        // 画布中央覆盖层（根据 phase 展示：1.三选一选词卡  2.等待好友选词卡  3.🎉答对揭晓庆典卡  4.⏰超时揭晓卡）
        let stageModalHtml = "";
        if (gameRound.phase === "choosing") {
            if (gameRound.drawerId === MY_CLIENT_ID) {
                const wordBtns = candidateWords.map((w, idx) => `
                    <div data-pickidx="${idx}" style="width:100%;max-width:240px;padding:9px 14px;border-radius:10px;background:#F6F7F9;border:1px solid #E5E8EC;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <span style="font-size:13px;font-weight:700;color:#38404A;">${w.word}</span>
                        <span style="font-size:10.5px;color:#8E97A4;">${w.hint} ›</span>
                    </div>
                `).join("");
                stageModalHtml = `
                    <div class="dg-stage-modal">
                        <div style="font-size:13.5px;font-weight:800;color:#38404A;">🎲 系统随机抽中【你】来作画！</div>
                        <div style="font-size:11px;color:#8E97A4;margin-bottom:2px;">请从下方选择一个词开始画（好友看不到答案）：</div>
                        ${wordBtns}
                        <div style="display:flex;gap:8px;margin-top:2px;">
                            <span class="dg-mini-btn" id="dg-modal-refresh-words">🔄 换一批词</span>
                            <span class="dg-mini-btn" id="dg-modal-custom-word">✍️ 自己写词</span>
                            ${friendOnline ? `<span class="dg-mini-btn" id="dg-modal-pass-turn">🔁 让给好友画</span>` : ""}
                        </div>
                    </div>
                `;
            } else {
                stageModalHtml = `
                    <div class="dg-stage-modal">
                        <img class="dg-ava-sm" src="${friendProfile.ava}" style="width:48px!important;height:48px!important;border:1.5px solid #E5E8EC!important;" />
                        <div style="font-size:13.5px;font-weight:800;color:#38404A;">🎲 系统抽中「${gameRound.drawerName.replace(/</g, "&lt;")}」担任本局画手</div>
                        <div style="font-size:11.5px;color:#8E97A4;">对方正在挑选题目，请做好猜词准备…</div>
                        <span class="dg-mini-btn" id="dg-modal-take-turn" style="margin-top:6px;">🙋 切换由我来画</span>
                    </div>
                `;
            }
        } else if (gameRound.phase === "solved" || gameRound.phase === "timeout") {
            const isWin = gameRound.phase === "solved";
            stageModalHtml = `
                <div class="dg-stage-modal" style="background:rgba(255,255,255,0.88)!important;">
                    <div style="font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px;background:${isWin ? "#EBFBEE" : "#F6F7F9"};color:${isWin ? "#1B7A43" : "#5A6575"};">
                        ${isWin ? `🎉 恭喜「${(gameRound.winnerName || "好友").replace(/</g, "&lt;")}」猜中答案！双方 +10 分` : "⏰ 60秒时间到 · 回合结束"}
                    </div>
                    <div style="font-size:18px;font-weight:800;color:#38404A;margin:2px 0;">
                        正确答案：【${(gameRound.word || "未知").replace(/</g, "&lt;")}】
                    </div>
                    <div style="font-size:11px;color:#8E97A4;">
                        本局画手：${(gameRound.drawerName || me.name).replace(/</g, "&lt;")} · 下一局将自动轮换画手
                    </div>
                    <div style="display:flex;gap:8px;margin-top:6px;">
                        <span class="dg-mini-btn primary" id="dg-modal-next-rotate" style="height:32px!important;padding:0 14px!important;font-size:12px!important;">
                            ⚡ 轮换下一局
                        </span>
                        <span class="dg-mini-btn" id="dg-modal-next-random" style="height:32px!important;padding:0 12px!important;">
                            🎲 重新随机抽人
                        </span>
                    </div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="dg-card">
                <!-- 1. 顶栏 -->
                <div class="dg-top">
                    <div class="dg-duo-pill" id="dg-btn-room" title="点击切换房间号 (当前: ${cfg.roomCode})">
                        <div style="display:flex;align-items:center;">
                            <img class="dg-ava-sm" src="${me.ava}" referrerpolicy="no-referrer" onerror="window.__smtDgImgErr(this,true)" />
                            <img id="dg-friend-ava" class="dg-ava-sm" src="${friendProfile.ava}" referrerpolicy="no-referrer" onerror="window.__smtDgImgErr(this,false)" style="margin-left:-7px;" />
                        </div>
                        <span id="dg-score-txt" style="font-size:12.5px;font-weight:800;color:#38404A;font-variant-numeric:tabular-nums;">${cfg.myScore || 0} : ${cfg.friendScore || 0}</span>
                        <span id="dg-friend-dot" class="dg-dot ${friendOnline ? "online" : ""}"></span>
                        <span id="dg-friend-name" style="font-size:11px;font-weight:600;color:#8E97A4;max-width:65px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${friendProfile.name.replace(/</g, "&lt;")}</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="dg-mini-btn" id="dg-switch-to-music" title="切回一起听歌面板">
                            ${ICO.musicMini}<span>听歌</span>
                        </span>
                        <div class="dg-icon-circle" id="dg-btn-close" title="收起小游戏">${ICO.close}</div>
                    </div>
                </div>

                <!-- 2. 题目提示与随机分配控制条 -->
                <div class="dg-topic-bar">
                    <div id="dg-word-text" style="font-size:12px;font-weight:600;color:#38404A;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></div>
                    <div style="display:flex;gap:5px;flex-shrink:0;">
                        ${gameRound.phase === "drawing" && gameRound.drawerId === MY_CLIENT_ID ? `
                            <span class="dg-mini-btn" id="dg-btn-give-hint" title="给好友送出第一个字提示">
                                ${ICO.bulb}<span>给提示</span>
                            </span>
                        ` : ""}
                        <span class="dg-mini-btn primary" id="dg-btn-random-start" title="系统随机抽取你或好友来画">
                            ${ICO.dice}<span>${gameRound.phase === "drawing" ? "重抽" : "随机开局"}</span>
                        </span>
                    </div>
                </div>

                <!-- 3. 韩国点阵手账画纸 + 倒计时角标 + 选词/庆典覆盖层 -->
                <div class="dg-paper-wrap">
                    ${gameRound.phase === "drawing" ? `<div class="dg-timer-tag" id="dg-timer-txt">${gameRound.timeLeft || 60}s</div>` : ""}

                    <div class="dg-floating-tools">
                        ${isMeDrawer ? `
                            <span class="dg-ft-ico" id="dg-btn-undo" title="撤回上一笔">${ICO.undo}</span>
                            <span class="dg-ft-ico" id="dg-btn-clear" title="清空画纸">${ICO.trash}</span>
                        ` : ""}
                        <span class="dg-ft-ico" id="dg-btn-save" title="保存画作到手机相册">${ICO.save}</span>
                    </div>

                    <canvas id="dg-board" width="700" height="460" style="pointer-events:${isMeDrawer ? "auto" : "none"};"></canvas>
                    ${stageModalHtml}
                </div>

                <!-- 4. 莫兰迪调色盘（若轮到好友画，则自动变成「正在观看好友作画」状态条，防误触！） -->
                ${isMeDrawer ? `
                    <div class="dg-palette-bar">
                        <div class="dg-color-list">
                            ${colorDotsHtml}
                        </div>
                        <div style="display:flex;align-items:center;gap:5px;">
                            <span class="dg-mini-btn" id="dg-btn-size" style="height:24px!important;padding:0 8px!important;font-size:10px!important;">
                                ${brushSize === 3 ? "细笔" : (brushSize === 7 ? "中笔" : "粗笔")}
                            </span>
                            <span class="dg-mini-btn ${isEraserMode ? "primary" : ""}" id="dg-btn-eraser" style="height:24px!important;padding:0 7px!important;" title="橡皮擦">
                                ${ICO.eraser}
                            </span>
                        </div>
                    </div>
                ` : `
                    <div class="dg-palette-bar" style="justify-content:center!important;color:#8E97A4!important;font-size:11px!important;font-weight:600!important;">
                        <span>👀 正在观看「${gameRound.drawerName.replace(/</g, "&lt;")}」实时作画 · 请在下方输入你猜的词</span>
                    </div>
                `}

                <!-- 5. 实时猜词弹幕流 + 胶囊输入框 -->
                <div class="dg-guess-box">
                    <div class="dg-danmaku-list" id="dg-danmaku-list">
                        ${renderDanmakuHtml()}
                    </div>
                    <div style="display:flex;align-items:center;gap:7px;background:#FFFFFF;border:1px solid #E5E8EC;border-radius:99px;padding:3px 4px 3px 13px;">
                        <input type="text" id="dg-chat-inp" placeholder="${gameRound.phase === "drawing" && !isMeDrawer ? "输入你猜的答案（答对自动加分）…" : "发弹幕聊天，或输入你猜的词…"}" style="flex:1;border:none;background:transparent;font-size:12.5px;color:#38404A;outline:none;" />
                        <div id="dg-chat-send" style="width:27px;height:27px;border-radius:50%;background:#5A6575;color:#FFF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">${ICO.send}</div>
                    </div>
                </div>
            </div>
        `;

        updateStageAndHeaderUI();
        redrawAllStrokes();

        // 绑定顶栏与房间切换
        doc.getElementById("dg-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        doc.getElementById("dg-switch-to-music").onclick = () => {
            overlay.classList.remove("open");
            doc.getElementById("st-lt-overlay")?.classList.add("open");
        };

        doc.getElementById("dg-btn-room").onclick = () => {
            const r = prompt("修改双人画板房间号（默认与一起听歌同步）：", loadCfg().roomCode || "0520");
            if (r && r.trim()) {
                connectDrawRoom(r.trim());
                renderDrawApp();
                showToast(`已切换至房间【${r.trim()}】`);
            }
        };

        // 🎲 随机抽人开局 / 给提示 / 选词弹窗按钮绑定
        doc.getElementById("dg-btn-random-start").onclick = () => {
            assignDrawerAndStartChoosing("random");
        };

        doc.getElementById("dg-btn-give-hint")?.addEventListener("click", () => {
            if (!gameRound.word) return;
            const firstChar = gameRound.word[0];
            const newHint = `${gameRound.word.length}个字 · ${gameRound.cat || "提示"} (首字：${firstChar}___)`;
            gameRound.hint = newHint;
            gameRound.extraHintGiven = true;
            publish({ type: "HINT_UPDATE", hint: newHint, msg: `💡 画手送出提示：第一个字是「${firstChar}」！` });
            pushChat("系统", `💡 你已向好友送出首字提示：「${firstChar}___」`, false, true);
            showToast(`💡 已提示首字：${firstChar}___`);
            updateStageAndHeaderUI();
        });

        overlay.querySelectorAll("[data-pickidx]").forEach((row) => {
            row.onclick = () => {
                const idx = Number(row.getAttribute("data-pickidx"));
                const picked = candidateWords[idx];
                if (picked) confirmWordAndBeginDrawing(picked);
            };
        });
        doc.getElementById("dg-modal-refresh-words")?.addEventListener("click", () => {
            candidateWords = pickThreeRandomWords();
            renderDrawApp();
        });
        doc.getElementById("dg-modal-custom-word")?.addEventListener("click", () => {
            const w = prompt("偷偷输入你要画的词（好友不会看到答案）：");
            if (!w || !w.trim()) return;
            const cleanW = w.trim();
            const c = prompt("给好友一个分类提示（如：美食 / 某个人名）：", "自定词") || "自定词";
            confirmWordAndBeginDrawing({
                word: cleanW,
                cat: c.trim(),
                hint: `${cleanW.length}个字 · ${c.trim()}`
            });
        });
        doc.getElementById("dg-modal-pass-turn")?.addEventListener("click", () => {
            assignDrawerAndStartChoosing("friend");
        });
        doc.getElementById("dg-modal-take-turn")?.addEventListener("click", () => {
            assignDrawerAndStartChoosing("me");
        });
        doc.getElementById("dg-modal-next-rotate")?.addEventListener("click", () => {
            assignDrawerAndStartChoosing("rotate");
        });
        doc.getElementById("dg-modal-next-random")?.addEventListener("click", () => {
            assignDrawerAndStartChoosing("random");
        });

        // 画笔工具栏事件
        overlay.querySelectorAll("[data-bcol]").forEach((dot) => {
            dot.onclick = () => {
                brushColor = dot.getAttribute("data-bcol");
                isEraserMode = false;
                renderDrawApp();
            };
        });
        doc.getElementById("dg-btn-size")?.addEventListener("click", () => {
            const sizes = [3, 7, 12];
            brushSize = sizes[(sizes.indexOf(brushSize) + 1) % sizes.length] || 3;
            isEraserMode = false;
            renderDrawApp();
        });
        doc.getElementById("dg-btn-eraser")?.addEventListener("click", () => {
            isEraserMode = !isEraserMode;
            renderDrawApp();
        });
        doc.getElementById("dg-btn-undo")?.addEventListener("click", () => {
            strokesHistory.pop();
            currentStroke = null;
            redrawAllStrokes();
            publish({ type: "CANVAS_UNDO" });
        });
        doc.getElementById("dg-btn-clear")?.addEventListener("click", () => {
            strokesHistory = [];
            currentStroke = null;
            redrawAllStrokes();
            publish({ type: "CANVAS_CLEAR" });
        });
        doc.getElementById("dg-btn-save")?.addEventListener("click", () => {
            const cvs = doc.getElementById("dg-board");
            if (!cvs) return;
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
            showToast("📸 画作已保存至手机相册！");
        });

        // 绑定 Canvas 丝滑手绘与实时广播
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
            if (!isMyTurnToDraw()) return;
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

        // 猜词与弹幕输入判题
        const sendGuessOrChat = () => {
            const inp = doc.getElementById("dg-chat-inp");
            const txt = (inp?.value || "").trim();
            if (!txt) return;
            inp.value = "";

            // 如果当前在作画猜词阶段，且我是猜题人，且我输入的词命中了正确答案！
            if (gameRound.phase === "drawing" && gameRound.word && gameRound.drawerId !== MY_CLIENT_ID && isAnswerMatch(txt, gameRound.word)) {
                gameRound.phase = "solved";
                gameRound.winnerName = me.name;
                playWinChime();
                const c = loadCfg();
                c.myScore = (c.myScore || 0) + 10;
                c.friendScore = (c.friendScore || 0) + 10;
                saveCfg(c);
                pushChat(me.name, `🎉 我猜中啦！答案是【${gameRound.word}】(+10分)`, true, false);
                showToast(`🎉 答对啦！正确答案就是【${gameRound.word}】！`);
                publish({
                    type: "ROUND_SOLVED",
                    winnerName: me.name,
                    word: gameRound.word
                });
                renderDrawApp();
                return;
            }

            pushChat(me.name, txt, false, false);
            publish({ type: "GUESS_CHAT", profile: getMyProfile(true), text: txt });
        };

        doc.getElementById("dg-chat-send").onclick = sendGuessOrChat;
        doc.getElementById("dg-chat-inp").onkeydown = (e) => {
            if (e.key === "Enter") sendGuessOrChat();
        };

        const dmBox = doc.getElementById("dg-danmaku-list");
        if (dmBox) dmBox.scrollTop = dmBox.scrollHeight;
    }

    function openDrawApp() {
        const latestRoom = loadCfg().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) {
            connectDrawRoom(latestRoom);
        }
        renderDrawApp();
        overlay.classList.add("open");
    }
    win.__smtOpenDrawApp = openDrawApp;

    // ══════════════════════════════════════════════════════════════════════════
    // 🏝️ 核心4：与「一起听歌」左上角灵动岛二合一 + 桌面图标挂载
    // ══════════════════════════════════════════════════════════════════════════
    function fuseWithListenAndHome() {
        // 1. 嵌入「一起听歌」左上角悬浮球右侧 + 注入长按 0.42 秒呼出画板手势
        const island = doc.getElementById("st-lt-mini-island");
        if (island) {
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

            if (!island.__dgLongPressBound) {
                island.__dgLongPressBound = true;
                let lpTimer = null, sx = 0, sy = 0;
                const startLp = (cx, cy) => {
                    sx = cx; sy = cy;
                    if (lpTimer) clearTimeout(lpTimer);
                    lpTimer = setTimeout(() => {
                        if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) {} }
                        doc.getElementById("st-lt-overlay")?.classList.remove("open");
                        openDrawApp();
                    }, 430);
                };
                const moveLp = (cx, cy) => {
                    if (lpTimer && (Math.abs(cx - sx) > 6 || Math.abs(cy - sy) > 6)) {
                        clearTimeout(lpTimer); lpTimer = null;
                    }
                };
                const endLp = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };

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
        }

        // 2. 在「一起听歌」的聊天页顶栏自动塞一个「🎨 画画」快捷切换按钮
        const kakaoTop = doc.querySelector("#st-lt-overlay .lt22-kakao-top, #st-lt-overlay .lt21-kakao-top, #st-lt-overlay .lt20-kakao-top");
        if (kakaoTop && !kakaoTop.querySelector("#dg-in-music-btn")) {
            const rightGroup = kakaoTop.lastElementChild;
            if (rightGroup) {
                const gBtn = doc.createElement("span");
                gBtn.id = "dg-in-music-btn";
                gBtn.style.cssText = "font-size:10.5px;font-weight:600;background:var(--lt-bg-sub,#F6F7F9);border:1px solid var(--lt-border,#E8EBEF);color:var(--lt-text-main,#38404A);padding:4px 9px;border-radius:7px;cursor:pointer;display:inline-flex;align-items:center;gap:3px;";
                gBtn.innerHTML = `${ICO.paletteMini}<span>画画</span>`;
                gBtn.onclick = (e) => {
                    e.stopPropagation();
                    doc.getElementById("st-lt-overlay")?.classList.remove("open");
                    openDrawApp();
                };
                rightGroup.insertBefore(gBtn, rightGroup.firstChild);
            }
        }

        // 3. 同时挂载到 Sumoul 手机壳桌面网格
        if (!doc.getElementById("ab-app-draw")) {
            const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
            const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
            if (sample && sample.parentElement) {
                const tile = sample.cloneNode(true);
                tile.id = "ab-app-draw";
                tile.setAttribute("data-app", "draw");
                const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "你画我猜";
                const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "캐치마인드";
                const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "GAME";
                const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
                if (icoBox) icoBox.innerHTML = ICO.paletteApp;
                tile.onclick = (e) => {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                    openDrawApp();
                };
                sample.parentElement.appendChild(tile);
            }
        }
    }

    fuseWithListenAndHome();
    win.__smtDrawMountTimer = setInterval(fuseWithListenAndHome, 900);

    setTimeout(() => {
        connectDrawRoom(loadCfg().roomCode || "0520");
    }, 400);
})();
