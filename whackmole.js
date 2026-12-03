// ==========================================================================
// 🤍🗼🏃‍♂️ 【Sumoul 独立联机大作：《双人火柴人登塔躲积木 v2.0 · 24层极细空气感10大关卡版》】
// 📌 用法：这是一整份 100% 完整闭合的代码！直接覆盖你的 blockdodge.js 即可！
// 核心重做亮点：
// 1. 【告别厚重粗黑块！升级 1.2px 极细空气感几何美学 (Air-Light Monochrome)】：冰晶白、浅雾灰、银灰半透明几何方块 + 纤细灵动火柴人！
// 2. 【24层摩天高塔 + 10大硬核章节关卡】：不再是矮矮的小盒子！必须一边躲避高速双发砸落的俄罗斯方块，一边踩着方块往上爬，赶在【底部上涨的暗影潮水】吞没前，双人同时登顶【TARGET 云端通关线】才算过关！
// 3. 【保留全部神仙体验】：双角色自由改名 + 100%真实自由打字聊天 + 横竖屏全貌0拉伸 + 双机毫秒级联机！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_blockdodge_v2";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_bdodge2_room_";
    const MY_CLIENT_ID = "bd2_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtWhackMqtt) { try { win.__smtWhackMqtt.end(true); } catch (e) {} }
    if (win.__smtWhackLoop) clearInterval(win.__smtWhackLoop);
    if (win.__smtWhackMountTimer) clearInterval(win.__smtWhackMountTimer);
    if (win.__smtWhackHbTimer) clearInterval(win.__smtWhackHbTimer);
    if (win.__smtBdAnimLoop) cancelAnimationFrame(win.__smtBdAnimLoop);
    ["st-wk-css", "st-wk-overlay", "st-wk-toast", "ab-app-whack"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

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
                if (idx >= cdns.length) return reject(new Error("timeout"));
                const sc = doc.createElement("script"); sc.src = cdns[idx++];
                sc.onload = () => win.mqtt ? resolve(win.mqtt) : tryNext(); sc.onerror = tryNext;
                doc.head.appendChild(sc);
            }
            tryNext();
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ✒️ 核心1：1.5px 极细空气感线性 SVG 图标库 (全界面 0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        dash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        kbd: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/></svg>`,
        heartFull: `<svg viewBox="0 0 24 24" width="12" height="12" fill="#3B424F" stroke="#3B424F" stroke-width="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        heartEmpty: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#C9D0DA" stroke-width="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    };

    const STICK_HATS = [
        { id: "none",    name: "极简原味线条" },
        { id: "halo",    name: "细线悬浮光环" },
        { id: "crown",   name: "极细折纸王冠" },
        { id: "band",    name: "微风飘带" },
        { id: "sprout",  name: "单根呆毛" }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 🗼 核心2：10 大摩天高塔闯关章节（共 24 层高，每关必须躲开坠落方块并踩着方块爬上指定层数！）
    // ══════════════════════════════════════════════════════════════════════════
    const TOWER_LEVELS = [
        { id: 1,  name: "第 01 关 · 初阶试炼塔", targetHeight: 8,  fallSpeed: 2.8, spawnRate: 62, doubleDrop: false, risingLavaSpeed: 0,      desc: "躲避坠落积木，踩着堆起的方块爬上 8 层高空通关线" },
        { id: 2,  name: "第 02 关 · 疾风骤雨",   targetHeight: 10, fallSpeed: 3.3, spawnRate: 52, doubleDrop: false, risingLavaSpeed: 0,      desc: "方块坠落加速，需攀爬至 10 层云端线汇合" },
        { id: 3,  name: "第 03 关 · 暗潮涌动",   targetHeight: 11, fallSpeed: 3.5, spawnRate: 48, doubleDrop: false, risingLavaSpeed: 0.008,  desc: "底部出现上涨的暗影潮水！必须在被吞没前爬上 11 层" },
        { id: 4,  name: "第 04 关 · 双子陨落",   targetHeight: 12, fallSpeed: 3.8, spawnRate: 46, doubleDrop: true,  risingLavaSpeed: 0.010,  desc: "天空开始同时砸落双份方块！小心走位攀上 12 层" },
        { id: 5,  name: "第 05 关 · 断崖天梯",   targetHeight: 14, fallSpeed: 4.1, spawnRate: 42, doubleDrop: true,  risingLavaSpeed: 0.012,  desc: "中央地面悬空，利用密集落下的积木搭桥爬上 14 层" },
        { id: 6,  name: "第 06 关 · 极速风暴",   targetHeight: 15, fallSpeed: 4.6, spawnRate: 38, doubleDrop: true,  risingLavaSpeed: 0.015,  desc: "预警时间缩短，高速方块雨中冲刺 15 层" },
        { id: 7,  name: "第 07 关 · 摩天尖塔",   targetHeight: 16, fallSpeed: 4.9, spawnRate: 35, doubleDrop: true,  risingLavaSpeed: 0.018,  desc: "暗影潮水加速逼近，两人配合攀登 16 层高塔" },
        { id: 8,  name: "第 08 关 · 碎空乱流",   targetHeight: 17, fallSpeed: 5.3, spawnRate: 32, doubleDrop: true,  risingLavaSpeed: 0.020,  desc: "高密度长条与Z字块齐落，极限闪避爬上 17 层" },
        { id: 9,  name: "第 09 关 · 云顶天宫",   targetHeight: 18, fallSpeed: 5.7, spawnRate: 30, doubleDrop: true,  risingLavaSpeed: 0.023,  desc: "几乎没有喘息空间的方块暴雨，目标 18 层" },
        { id: 10, name: "第 10 关 · 终章：巴别之巅", targetHeight: 19, fallSpeed: 6.2, spawnRate: 27, doubleDrop: true,  risingLavaSpeed: 0.026,  desc: "终极魔王关：征服 19 层摩天之巅！" }
    ];

    function loadSave() {
        let rCode = "0520", mName = "P1", fName = "P2";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
            if (ls.savedFriendProfile?.name) fName = ls.savedFriendProfile.name;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            p1Name: mName,
            p2Name: fName,
            myRole: "P1",
            isLandscape: false,
            hatIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            chatCollapsed: true,
            chatMsgs: [{ sender: "SYS", text: "踩着落下的积木往上爬！两人同时抵达顶部TARGET虚线即过关！" }]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode && !s.roomCode) s.roomCode = rCode;
            if (!Array.isArray(s.clearedLevels)) s.clearedLevels = [0];
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心3：1.2px 极细空气感 UI 样式（彻底抛弃厚重黑框，轻盈通透！）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-wk-css";
    st.textContent = `
        @keyframes bd2Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-wk-overlay, #st-wk-overlay *, #st-wk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important;
        }
        #st-wk-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-wk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: rgba(45, 52, 64, 0.94) !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 8px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 600 !important; text-align: center !important;
        }
        #st-wk-toast.show { display: flex !important; animation: bd2Fade 0.16s ease forwards !important; }

        #st-wk-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F7F8FA !important; color: #2D3440 !important;
            display: none; overflow: hidden !important;
        }
        #st-wk-overlay.open { display: block !important; }

        #st-wk-overlay canvas#bd2-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部极简空气感悬浮栏（1px 极细淡灰边框，告别厚重感！） */
        #st-wk-overlay .bd2-top-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-wk-overlay.is-land .bd2-top-hud { top: 10px !important; left: 18px !important; right: 18px !important; }
        #st-wk-overlay .bd2-top-hud > * { pointer-events: auto !important; }

        #st-wk-overlay .bd2-pill {
            height: 30px !important; padding: 0 11px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.88) !important; backdrop-filter: blur(10px) !important;
            border: 1px solid #E2E6EE !important; color: #3B424F !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-wk-overlay .bd2-pill.dark {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #3B424F !important;
        }
        #st-wk-overlay .bd2-pill:active { opacity: 0.78 !important; }

        /* 右下角轻盈透明聊天窗 */
        #st-wk-overlay .bd2-chat-hud {
            position: absolute !important; right: 14px !important;
            bottom: calc(68px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 30 !important; width: min(60vw, 236px) !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(10px) !important;
            border: 1px solid #DCE1E8 !important; border-radius: 16px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-wk-overlay.is-land .bd2-chat-hud { bottom: 64px !important; right: 18px !important; width: 240px !important; }
        #st-wk-overlay .bd2-chat-hud.collapsed {
            width: auto !important; height: 28px !important; padding: 0 11px !important;
            border-radius: 999px !important; background: rgba(59, 66, 79, 0.85) !important;
            border-color: transparent !important; justify-content: center !important;
        }
        #st-wk-overlay .bd2-chat-hud.collapsed .bd2-chat-body { display: none !important; }
        #st-wk-overlay .bd2-chat-hud.collapsed #bd2-toggle-chat span { color: #FFFFFF !important; font-size: 10px !important; }
        #st-wk-overlay .bd2-chat-list {
            max-height: 58px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important; font-size: 10px !important;
        }
        #st-wk-overlay .bd2-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 26px !important;
            background: #F4F6F9 !important; border: 1px solid #DCE1E8 !important; border-radius: 999px !important;
            padding: 0 9px !important; font-size: 11px !important; color: #2D3440 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部空气感微晶手柄 */
        #st-wk-overlay .bd2-bottom-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            bottom: max(12px, env(safe-area-inset-bottom, 8px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-wk-overlay.is-land .bd2-bottom-hud { bottom: 10px !important; left: 18px !important; right: 18px !important; }
        #st-wk-overlay .bd2-bottom-hud > * { pointer-events: auto !important; }

        #st-wk-overlay .bd2-pad-group { display: flex !important; align-items: center !important; gap: 8px !important; }
        #st-wk-overlay .bd2-key {
            width: 54px !important; height: 48px !important; border-radius: 15px !important;
            background: rgba(255, 255, 255, 0.88) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #D5DBE3 !important; color: #3B424F !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-wk-overlay .bd2-key:active, #st-wk-overlay .bd2-key.held {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #3B424F !important; transform: scale(0.95) !important;
        }
        #st-wk-overlay .bd2-key.skill {
            background: rgba(59, 66, 79, 0.90) !important; color: #FFFFFF !important; border-color: #3B424F !important;
        }

        /* 居中安全区菜单与选关弹窗 */
        #st-wk-overlay .bd2-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(30, 36, 46, 0.32) !important; backdrop-filter: blur(5px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-wk-overlay.is-land .bd2-modal-backdrop { padding: 16px 28px !important; }
        #st-wk-overlay .bd2-modal-backdrop.open { display: flex !important; }

        #st-wk-overlay .bd2-modal-sheet {
            width: min(100%, 500px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 1px solid #E2E6EE !important;
            border-radius: 22px !important; padding: 16px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
            overflow-y: auto !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-wk-toast";
    doc.body.appendChild(toastEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-wk-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🏃‍♂️ 核心4：纤细灵动 1.8px 极简火柴人渲染器（轻盈优雅，告别粗重黑棍！）
    // ══════════════════════════════════════════════════════════════════════════
    function drawSlenderStickman(ctx, act, isP1, hatId, isMine) {
        const now = Date.now();
        const cx = act.x + act.w / 2;
        const botY = act.y + act.h;
        const isSquashed = now < act.squashedUntil;
        const isMoving = Math.abs(act.vx) > 0.25;
        const runPhase = isMoving ? Math.sin(now / 42) : 0;
        const dir = act.faceDir || 1;

        ctx.save();

        // 柔和脚底浅影
        ctx.fillStyle = "rgba(59, 66, 79, 0.10)";
        ctx.beginPath();
        ctx.ellipse(cx, botY, isSquashed ? 12 : 7, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isSquashed) {
            ctx.translate(cx, botY - 2);
            ctx.scale(1.45, 0.26);
        } else {
            ctx.translate(cx, botY);
        }

        // 纤细优雅的炭灰线条 (1.8px)
        const strokeCol = "#2D3440";
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 2.0;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. 修长双腿
        const hipY = -10;
        if (!act.grounded) {
            ctx.beginPath();
            ctx.moveTo(0, hipY); ctx.lineTo(-4.5, -5); ctx.lineTo(-2.5, -0.5);
            ctx.moveTo(0, hipY); ctx.lineTo(4.5, -6); ctx.lineTo(6.5, -1.5);
            ctx.stroke();
        } else if (isMoving) {
            const legSwing = runPhase * 6;
            ctx.beginPath();
            ctx.moveTo(0, hipY); ctx.lineTo(legSwing, -4.5); ctx.lineTo(legSwing * 1.1, 0);
            ctx.moveTo(0, hipY); ctx.lineTo(-legSwing, -4.5); ctx.lineTo(-legSwing * 1.1, 0);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(0, hipY); ctx.lineTo(-3.2, 0);
            ctx.moveTo(0, hipY); ctx.lineTo(3.2, 0);
            ctx.stroke();
        }

        // 2. 纤细腰身
        const leanX = isMoving ? dir * 1.6 : 0;
        const neckY = -19;
        ctx.beginPath();
        ctx.moveTo(0, hipY);
        ctx.lineTo(leanX, neckY);
        ctx.stroke();

        // 3. 灵动双臂
        const armSwing = isMoving ? -runPhase * 6 : 0;
        ctx.beginPath();
        if (!act.grounded) {
            ctx.moveTo(leanX, neckY + 1.5); ctx.lineTo(leanX - 6.5, neckY - 4);
            ctx.moveTo(leanX, neckY + 1.5); ctx.lineTo(leanX + 6.5, neckY - 4);
        } else {
            ctx.moveTo(leanX, neckY + 1.5); ctx.lineTo(leanX + armSwing - 3.5, -11.5);
            ctx.moveTo(leanX, neckY + 1.5); ctx.lineTo(leanX - armSwing + 3.5, -11.5);
        }
        ctx.stroke();

        // 4. 小巧精致圆头 (P1 为深雾灰实心头，P2 为纯白空心头)
        const headX = leanX;
        const headY = -24.5;
        const headR = 5.2;

        ctx.fillStyle = isP1 ? "#3B424F" : "#FFFFFF";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(headX, headY, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 眼神点
        ctx.fillStyle = isP1 ? "#FFFFFF" : "#3B424F";
        ctx.beginPath();
        ctx.arc(headX + dir * 1.5 - 1.2, headY - 0.3, 0.9, 0, Math.PI * 2);
        ctx.arc(headX + dir * 1.5 + 1.5, headY - 0.3, 0.9, 0, Math.PI * 2);
        ctx.fill();

        // 5. 极细头饰
        ctx.lineWidth = 1.4;
        if (hatId === "halo") {
            ctx.beginPath(); ctx.ellipse(headX, headY - 7.5, 5, 1.5, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (hatId === "crown") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(headX - 3.8, headY - 5); ctx.lineTo(headX - 3, headY - 9.5);
            ctx.lineTo(headX, headY - 7); ctx.lineTo(headX + 3, headY - 9.5); ctx.lineTo(headX + 3.8, headY - 5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (hatId === "band") {
            ctx.beginPath();
            ctx.moveTo(headX - dir * 5, headY - 1);
            ctx.quadraticCurveTo(headX - dir * 11, headY - 3 + runPhase * 2, headX - dir * 14, headY + 1);
            ctx.stroke();
        } else if (hatId === "sprout") {
            ctx.beginPath(); ctx.moveTo(headX, headY - 5.5); ctx.quadraticCurveTo(headX + 2, headY - 10, headX + 0.5, headY - 11); ctx.stroke();
        }

        ctx.restore();

        // 6. 头顶超清名字与实时对话气泡
        ctx.save();
        ctx.font = "700 9.5px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = isMine ? "#2D3440" : "#8B95A1";
        const labelY = botY - 35;
        ctx.fillText(isMine ? `▼ ${act.name}` : act.name, cx, labelY);

        if (act.bubbleText && now < act.bubbleUntil) {
            ctx.font = "700 10.5px -apple-system, sans-serif";
            const tw = Math.min(200, Math.max(44, ctx.measureText(act.bubbleText).width + 18));
            const bx = Math.max(6, Math.min(WORLD_W - tw - 6, cx - tw / 2));
            const by = labelY - 24;

            ctx.fillStyle = isP1 ? "#3B424F" : "#FFFFFF";
            ctx.strokeStyle = "#3B424F";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 20, 10);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = isP1 ? "#FFFFFF" : "#2D3440";
            ctx.fillText(act.bubbleText.slice(0, 22), bx + tw / 2, by + 13.5);
        }
        ctx.restore();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🗼 核心5：24 层摩天窄塔物理引擎 (18 列 × 24 层，每格 26×26px，高耸入云且挑战性拉满！)
    // ══════════════════════════════════════════════════════════════════════════
    const COLS = 18, ROWS = 24, CELL = 26;
    const WORLD_W = COLS * CELL; // 468
    const WORLD_H = ROWS * CELL; // 624

    // 空气感轻盈黑白灰俄罗斯方块色板（彻底告别沉重纯黑块！采用冰晶白、浅雾银、冷云灰半透明质感）
    const TETROMINO_SHAPES = [
        { name: "I", cells: [[0, 0], [1, 0], [2, 0], [3, 0]], fill: "#FFFFFF",   border: "#8B95A1" },
        { name: "O", cells: [[0, 0], [1, 0], [0, 1], [1, 1]], fill: "#F2F4F8",   border: "#7B8594" },
        { name: "T", cells: [[0, 0], [1, 0], [2, 0], [1, 1]], fill: "#E6E9F0",   border: "#6E7785" },
        { name: "L", cells: [[0, 0], [0, 1], [1, 1], [2, 1]], fill: "#FFFFFF",   border: "#7B8594" },
        { name: "Z", cells: [[0, 0], [1, 0], [1, 1], [2, 1]], fill: "#EDF0F5",   border: "#6E7785" },
        { name: "J", cells: [[2, 0], [0, 1], [1, 1], [2, 1]], fill: "#F5F7FA",   border: "#8B95A1" },
        { name: "V", cells: [[0, 0], [0, 1], [0, 2]],          fill: "#E2E6EE",   border: "#525C6B" }
    ];

    let mqttClient = null, currentTopic = "", friendOnline = false;
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLvCfg = TOWER_LEVELS[0];
    let grid = [];
    let fallingPieces = [];
    let risingWaterRows = 0; // 底部不断上涨的暗影湮灭潮水高度 (单位：格)
    let stateStatus = "PLAYING"; // 'PLAYING' | 'WIN' | 'LOSE'
    let statusReason = "";
    let spawnCooldown = 0;
    let lastNetSync = 0;
    let moveInput = { left: false, right: false };

    let p1 = { x: 140, y: 560, vx: 0, vy: 0, w: 14, h: 28, hp: 3, grounded: false, jumps: 0, faceDir: 1, dashUntil: 0, squashedUntil: 0, atGoal: false, name: "P1", bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 300, y: 560, vx: 0, vy: 0, w: 14, h: 28, hp: 3, grounded: false, jumps: 0, faceDir: -1, dashUntil: 0, squashedUntil: 0, atGoal: false, name: "P2", bubbleText: "", bubbleUntil: 0 };

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + TOWER_LEVELS.length) % TOWER_LEVELS.length;
        const s = loadSave(); s.levelIdx = curLevelIdx; saveGame(s);
        activeLvCfg = TOWER_LEVELS[curLevelIdx];

        // 初始化 24 层网格（最底下第 23 层为纤细基岩底座；第 5 关以后中央掏空增加难度！）
        grid = Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (__, c) => {
                if (r === ROWS - 1) {
                    if (curLevelIdx >= 4 && c >= 7 && c <= 10) return null; // 中央深渊断崖
                    return { fill: "#DCE1E8", border: "#6E7785", isBase: true };
                }
                return null;
            })
        );

        fallingPieces = [];
        risingWaterRows = 0;
        stateStatus = "PLAYING";
        statusReason = "";
        spawnCooldown = 20;

        p1 = { x: 110, y: (ROWS - 2) * CELL - 4, vx: 0, vy: 0, w: 14, h: 28, hp: 3, grounded: false, jumps: 0, faceDir: 1, dashUntil: 0, squashedUntil: 0, atGoal: false, name: s.p1Name || "P1", bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: 340, y: (ROWS - 2) * CELL - 4, vx: 0, vy: 0, w: 14, h: 28, hp: 3, grounded: false, jumps: 0, faceDir: -1, dashUntil: 0, squashedUntil: 0, atGoal: false, name: s.p2Name || "P2", bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };

        refreshTopHudDOM();
        if (broadcast) publish({ type: "CHANGE_LV", levelIdx: curLevelIdx });
    }

    function spawnFallingTetromino(forcedPiece = null) {
        if (forcedPiece) {
            fallingPieces.push(forcedPiece);
            return;
        }
        const createOne = () => {
            const tpl = TETROMINO_SHAPES[Math.floor(Math.random() * TETROMINO_SHAPES.length)];
            const maxColOffset = COLS - Math.max(...tpl.cells.map((c) => c[0])) - 1;
            const startCol = Math.floor(Math.random() * (maxColOffset + 1));
            return {
                id: Math.random().toString(36).slice(2, 7),
                col: startCol,
                y: -CELL * 2,
                vy: activeLvCfg.fallSpeed,
                cells: tpl.cells,
                fill: tpl.fill,
                border: tpl.border,
                warnTimer: 22
            };
        };

        const pA = createOne();
        fallingPieces.push(pA);
        if (friendOnline) publish({ type: "SPAWN_PIECE", piece: pA });

        // 高难关卡支持双发齐落！
        if (activeLvCfg.doubleDrop && Math.random() < 0.55) {
            const pB = createOne();
            if (Math.abs(pB.col - pA.col) >= 3) {
                fallingPieces.push(pB);
                if (friendOnline) publish({ type: "SPAWN_PIECE", piece: pB });
            }
        }
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    async function connectRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const s = loadSave(); s.roomCode = clean; saveGame(s);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            if (win.__smtWhackHbTimer) clearInterval(win.__smtWhackHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_bd2_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtWhackMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, hatIdx: cur.hatIdx, levelIdx: curLevelIdx });
                        refreshTopHudDOM();
                    }
                });
            });

            mqttClient.on("message", (t, buf) => {
                if (t !== currentTopic) return;
                try {
                    const data = JSON.parse(buf.toString());
                    if (!data || data.senderId === MY_CLIENT_ID) return;
                    friendOnline = true;

                    const cur = loadSave();
                    if (data.p1Name) { cur.p1Name = data.p1Name; p1.name = data.p1Name; }
                    if (data.p2Name) { cur.p2Name = data.p2Name; p2.name = data.p2Name; }
                    if (Number.isFinite(data.hatIdx)) cur.hatIdx = data.hatIdx;
                    saveGame(cur);

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "P1" ? "P2" : "P1";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, hatIdx: cur.hatIdx, levelIdx: curLevelIdx });
                        showToast("已与好友同屏连线！一起踩着积木爬上顶部通关线！");
                        initLevel(curLevelIdx, false);
                    } else if (data.type === "ACK" || data.type === "RENAME") {
                        refreshTopHudDOM();
                    } else if (data.type === "STATE") {
                        if (cur.myRole === "P1" && data.p2) Object.assign(p2, data.p2);
                        else if (cur.myRole === "P2" && data.p1) Object.assign(p1, data.p1);
                    } else if (data.type === "SPAWN_PIECE" && data.piece) {
                        spawnFallingTetromino(data.piece);
                    } else if (data.type === "PUSH_PARTNER") {
                        const me = cur.myRole === "P1" ? p1 : p2;
                        me.vx = data.pushVx;
                        me.vy = -5.5;
                    } else if (data.type === "CHANGE_LV" && Number.isFinite(data.levelIdx)) {
                        initLevel(data.levelIdx, false);
                    } else if (data.type === "CHAT" && data.text) {
                        const target = data.role === "P1" ? p1 : p2;
                        target.bubbleText = data.text;
                        target.bubbleUntil = Date.now() + 5000;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", name: data.name || target.name, text: data.text });
                        saveGame(cur);
                        refreshChatListDOM();
                    }
                } catch (e) {}
            });

            win.__smtWhackHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) publish({ type: "HB" });
            }, 3500);
        } catch (e) {}
    }

    function doJump() {
        if (stateStatus === "WIN") { initLevel(curLevelIdx + 1, true); return; }
        if (stateStatus === "LOSE") { initLevel(curLevelIdx, true); return; }
        const me = loadSave().myRole === "P1" ? p1 : p2;
        if (me.grounded || me.jumps < 2) {
            me.vy = -8.6;
            me.grounded = false;
            me.jumps++;
        }
    }

    function doDashOrPush() {
        if (stateStatus !== "PLAYING") { initLevel(curLevelIdx, true); return; }
        const s = loadSave();
        const me = s.myRole === "P1" ? p1 : p2;
        const other = s.myRole === "P1" ? p2 : p1;
        const now = Date.now();

        me.vx = (me.faceDir || 1) * 9.5;
        me.dashUntil = now + 220;

        if (Math.hypot(me.x - other.x, me.y - other.y) < 36) {
            const pushVx = (me.x <= other.x ? 1 : -1) * 8.5;
            other.vx = pushVx;
            other.vy = -5;
            publish({ type: "PUSH_PARTNER", pushVx });
            showToast("发动推人！");
        }
    }

    function syncFullscreenViewport() {
        if (!overlay.classList.contains("open")) return;
        const s = loadSave();
        const vw = win.innerWidth || doc.documentElement.clientWidth;
        const vh = win.innerHeight || doc.documentElement.clientHeight;
        overlay.classList.toggle("is-land", Boolean(s.isLandscape));

        if (s.isLandscape && vw < vh) {
            overlay.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vh}px!important;height:${vw}px!important;transform-origin:top left!important;transform:rotate(90deg) translateY(-${vw}px)!important;z-index:2147483646!important;display:block!important;`;
        } else {
            overlay.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vw}px!important;height:${vh}px!important;transform:none!important;z-index:2147483646!important;display:block!important;`;
        }
    }
    win.addEventListener("resize", syncFullscreenViewport);

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心6：60FPS 物理步进与极细空气感渲染主循环
    // ══════════════════════════════════════════════════════════════════════════
    function gameLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);
            return;
        }
        const cvs = doc.getElementById("bd2-cvs");
        if (!cvs) {
            win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);
            return;
        }

        const save = loadSave();
        const role = save.myRole;
        const me = role === "P1" ? p1 : p2;
        const now = Date.now();
        const goalRow = ROWS - 1 - activeLvCfg.targetHeight; // 顶部通关目标行坐标
        const goalY = goalRow * CELL;

        if (stateStatus === "PLAYING") {
            if (now >= me.dashUntil) {
                if (moveInput.left) { me.vx = -3.8; me.faceDir = -1; }
                else if (moveInput.right) { me.vx = 3.8; me.faceDir = 1; }
                else me.vx *= 0.72;
            }

            // 单人未连线时，高智商登山 AI 自动躲避头顶方块并寻找最高积木往上跳！
            if (!friendOnline) {
                const ai = role === "P1" ? p2 : p1;
                let danger = false;
                for (const fp of fallingPieces) {
                    const minX = fp.col * CELL - 10;
                    const maxX = (fp.col + 4) * CELL + 10;
                    if (ai.x + ai.w > minX && ai.x < maxX) {
                        danger = true;
                        ai.vx = (ai.x > WORLD_W / 2) ? -3.6 : 3.6;
                        ai.faceDir = ai.vx > 0 ? 1 : -1;
                        break;
                    }
                }
                if (!danger) {
                    // 寻找场上最高的积木列并往那边跳着爬
                    let bestCol = Math.floor(COLS / 2), highestR = ROWS - 1;
                    for (let c = 1; c < COLS - 1; c++) {
                        for (let r = 0; r < ROWS - 1; r++) {
                            if (grid[r][c] && r < highestR) { highestR = r; bestCol = c; break; }
                        }
                    }
                    const targetX = bestCol * CELL;
                    if (Math.abs(ai.x - targetX) > 12) {
                        ai.vx = ai.x < targetX ? 2.8 : -2.8;
                        ai.faceDir = ai.vx > 0 ? 1 : -1;
                    } else {
                        ai.vx *= 0.7;
                    }
                    if (ai.grounded && Math.random() < 0.08) { ai.vy = -8.6; ai.grounded = false; }
                }
            }

            const stepStickman = (act, isMine) => {
                if (!isMine && friendOnline) return;
                act.vy = Math.min(10, act.vy + 0.44);

                const nextX = Math.max(4, Math.min(WORLD_W - 4 - act.w, act.x + act.vx));
                const topRow = Math.max(0, Math.floor((act.y + 4) / CELL));
                const botRow = Math.min(ROWS - 1, Math.floor((act.y + act.h - 3) / CELL));
                const checkCol = act.vx > 0 ? Math.floor((nextX + act.w) / CELL) : Math.floor(nextX / CELL);

                let blockedX = false;
                if (checkCol >= 0 && checkCol < COLS) {
                    for (let r = topRow; r <= botRow; r++) {
                        if (grid[r] && grid[r][checkCol]) {
                            if (r === botRow && act.grounded && r > 0 && !grid[r - 1][checkCol]) {
                                act.vy = -6.8;
                                act.grounded = false;
                            } else {
                                blockedX = true;
                            }
                            break;
                        }
                    }
                }
                if (!blockedX) act.x = nextX;

                const prevBottom = act.y + act.h;
                act.y += act.vy;
                act.grounded = false;

                const leftCol = Math.max(0, Math.floor((act.x + 2) / CELL));
                const rightCol = Math.min(COLS - 1, Math.floor((act.x + act.w - 2) / CELL));
                const footRow = Math.floor((act.y + act.h) / CELL);

                if (act.vy >= 0 && footRow >= 0 && footRow < ROWS) {
                    for (let c = leftCol; c <= rightCol; c++) {
                        if (grid[footRow] && grid[footRow][c]) {
                            const platTop = footRow * CELL;
                            if (prevBottom <= platTop + 12) {
                                act.y = platTop - act.h;
                                act.vy = 0;
                                act.grounded = true;
                                act.jumps = 0;
                                break;
                            }
                        }
                    }
                }

                // 掉进断崖或被底部上涨的暗影潮水吞没判定
                const waterTopY = WORLD_H - risingWaterRows * CELL;
                if (act.y + act.h > waterTopY + 6 || act.y > WORLD_H) {
                    stateStatus = "LOSE";
                    statusReason = `${act.name} 被底部暗影潮水吞没！挑战失败`;
                }
            };

            stepStickman(p1, role === "P1");
            stepStickman(p2, role === "P2");

            // 底部暗影潮水缓缓上涨
            if (activeLvCfg.risingLavaSpeed > 0) {
                risingWaterRows = Math.min(ROWS - 4, risingWaterRows + activeLvCfg.risingLavaSpeed * 0.15);
            }

            // 生成下落俄罗斯方块
            if (!friendOnline || role === "P1") {
                spawnCooldown--;
                if (spawnCooldown <= 0) {
                    spawnFallingTetromino();
                    spawnCooldown = activeLvCfg.spawnRate;
                }
            }

            // 更新下落方块与砸扁判定
            for (let i = fallingPieces.length - 1; i >= 0; i--) {
                const fp = fallingPieces[i];
                if (fp.warnTimer > 0) { fp.warnTimer--; continue; }
                fp.y += fp.vy;

                [p1, p2].forEach((act) => {
                    if (now < act.squashedUntil || stateStatus !== "PLAYING") return;
                    for (const [cxOff, cyOff] of fp.cells) {
                        const bx = (fp.col + cxOff) * CELL;
                        const by = fp.y + cyOff * CELL;
                        if (act.x + act.w - 2 > bx && act.x + 2 < bx + CELL && act.y + act.h > by && act.y < by + CELL) {
                            act.hp = Math.max(0, act.hp - 1);
                            act.squashedUntil = now + 1200;
                            refreshTopHudDOM();
                            showToast(`${act.name} 被积木砸扁了！(剩余生命 ${act.hp}/3)`);

                            if (act.hp <= 0) {
                                stateStatus = "LOSE";
                                statusReason = `${act.name} 被砸倒3次耗尽体力！闯关失败`;
                            }
                            break;
                        }
                    }
                });

                let landed = false;
                for (const [cxOff, cyOff] of fp.cells) {
                    const c = fp.col + cxOff;
                    const bottomY = fp.y + (cyOff + 1) * CELL;
                    const targetRow = Math.floor(bottomY / CELL);
                    if (targetRow >= ROWS - 1 || (targetRow >= 0 && grid[targetRow] && grid[targetRow][c])) {
                        landed = true;
                        break;
                    }
                }

                if (landed) {
                    const snapRow = Math.round(fp.y / CELL);
                    for (const [cxOff, cyOff] of fp.cells) {
                        const r = snapRow + cyOff;
                        const c = fp.col + cxOff;
                        if (r >= 0 && r < ROWS - 1 && c >= 0 && c < COLS) {
                            grid[r][c] = { fill: fp.fill, border: fp.border };
                        }
                    }
                    fallingPieces.splice(i, 1);

                    [p1, p2].forEach((act) => {
                        const midCol = Math.floor((act.x + act.w / 2) / CELL);
                        const bodyRow = Math.floor((act.y + act.h - 4) / CELL);
                        if (bodyRow >= 0 && bodyRow < ROWS - 1 && grid[bodyRow][midCol]) {
                            act.y = bodyRow * CELL - act.h;
                        }
                    });
                }
            }

            // 检测双人是否同时爬到了顶部 TARGET 通关虚线之上！
            p1.atGoal = (p1.y + p1.h <= goalY + 8) && p1.grounded;
            p2.atGoal = (p2.y + p2.h <= goalY + 8) && p2.grounded;
            if (p1.atGoal && p2.atGoal && stateStatus === "PLAYING") {
                stateStatus = "WIN";
                statusReason = `成功登顶 ${activeLvCfg.targetHeight} 层通关线！`;
                const sCur = loadSave();
                if (!sCur.clearedLevels.includes(curLevelIdx + 1)) sCur.clearedLevels.push(curLevelIdx + 1);
                saveGame(sCur);
                showToast(`🎉 恭喜通关【${activeLvCfg.name}】！点击跳跃进入下一关`);
            }

            if (now - lastNetSync > 55) {
                lastNetSync = now;
                publish({
                    type: "STATE",
                    p1: role === "P1" ? { x: Math.round(p1.x), y: Math.round(p1.y), vx: p1.vx, vy: p1.vy, grounded: p1.grounded, faceDir: p1.faceDir, hp: p1.hp, squashedUntil: p1.squashedUntil } : undefined,
                    p2: role === "P2" ? { x: Math.round(p2.x), y: Math.round(p2.y), vx: p2.vx, vy: p2.vy, grounded: p2.grounded, faceDir: p2.faceDir, hp: p2.hp, squashedUntil: p2.squashedUntil } : undefined
                });
            }
        }

        // ══════════════════════════════════════════════════════════════════════
        // 🤍 绘制 1.2px 极细空气感 24 层摩天高塔舞台 (468 × 624)
        // ══════════════════════════════════════════════════════════════════════
        const dpr = Math.min(2, win.devicePixelRatio || 1);
        const cssW = Math.max(300, overlay.offsetWidth || 360);
        const cssH = Math.max(200, overlay.offsetHeight || 260);
        if (cvs.width !== Math.floor(cssW * dpr) || cvs.height !== Math.floor(cssH * dpr)) {
            cvs.width = Math.floor(cssW * dpr);
            cvs.height = Math.floor(cssH * dpr);
        }

        const ctx = cvs.getContext("2d");
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        const padX = 12, padY = 48;
        const fitScale = Math.min((cssW - padX * 2) / WORLD_W, (cssH - padY * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        // 1. 纯白微晶高塔画框 (1.2px 极细银灰描边，通透轻盈！)
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#DCE1E8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 16);
        ctx.fill(); ctx.stroke();

        // 极细建筑网格线 (0.6px 浅雾线)
        ctx.strokeStyle = "#F4F6F9";
        ctx.lineWidth = 0.8;
        for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, WORLD_H); ctx.stroke(); }
        for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(WORLD_W, r * CELL); ctx.stroke(); }

        // 右侧楼层高度标尺 (5F, 10F, 15F, 20F)
        ctx.fillStyle = "#C9D0DA";
        ctx.font = "600 9px sans-serif";
        ctx.textAlign = "right";
        for (let h = 4; h < ROWS - 1; h += 4) {
            const ry = (ROWS - 1 - h) * CELL;
            ctx.fillText(`${h}F`, WORLD_W - 6, ry + 10);
        }
        ctx.textAlign = "left";

        // 2. 绘制高空「🏁 TARGET 云端通关目标虚线」
        ctx.save();
        ctx.fillStyle = "rgba(59, 66, 79, 0.04)";
        ctx.fillRect(2, 2, WORLD_W - 4, goalY);
        ctx.strokeStyle = "#3B424F";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(0, goalY);
        ctx.lineTo(WORLD_W, goalY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#3B424F";
        ctx.font = "800 10px -apple-system, sans-serif";
        ctx.fillText(`▲ TARGET 登顶通关线 (${activeLvCfg.targetHeight}F) · 已到位 ${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)}/2人`, 12, goalY - 6);
        ctx.restore();

        // 3. 绘制下落方块的极淡空气感预警光束
        fallingPieces.forEach((fp) => {
            const minC = Math.min(...fp.cells.map((c) => c[0])) + fp.col;
            const maxC = Math.max(...fp.cells.map((c) => c[0])) + fp.col + 1;
            ctx.fillStyle = fp.warnTimer > 0 ? "rgba(59, 66, 79, 0.07)" : "rgba(59, 66, 79, 0.03)";
            ctx.fillRect(minC * CELL, 0, (maxC - minC) * CELL, WORLD_H);

            ctx.fillStyle = "#8B95A1";
            ctx.font = "700 9px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("▼", ((minC + maxC) / 2) * CELL, 14);
            ctx.textAlign = "left";
        });

        // 4. 绘制已落地的静态轻盈几何积木 (1.2px 极细描边 + 冰晶白/雾银填充)
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cellObj = grid[r][c];
                if (!cellObj) continue;
                const bx = c * CELL, by = r * CELL;

                ctx.fillStyle = cellObj.fill;
                ctx.strokeStyle = cellObj.border;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.roundRect(bx + 1, by + 1, CELL - 2, CELL - 2, 4);
                ctx.fill(); ctx.stroke();

                if (!cellObj.isBase) {
                    // 内部微晶细对角高光点缀
                    ctx.strokeStyle = "rgba(139, 149, 161, 0.25)";
                    ctx.lineWidth = 0.8;
                    ctx.strokeRect(bx + 4.5, by + 4.5, CELL - 9, CELL - 9);
                }
            }
        }

        // 5. 绘制空中下落的轻盈俄罗斯方块
        fallingPieces.forEach((fp) => {
            fp.cells.forEach(([cxOff, cyOff]) => {
                const bx = (fp.col + cxOff) * CELL;
                const by = fp.y + cyOff * CELL;
                if (by + CELL < 0) return;

                ctx.fillStyle = fp.fill;
                ctx.strokeStyle = "#3B424F";
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.roundRect(bx + 1, by + 1, CELL - 2, CELL - 2, 4);
                ctx.fill(); ctx.stroke();
            });
        });

        // 6. 绘制底部上涨的「暗影湮灭潮水」
        if (risingWaterRows > 0) {
            const wy = WORLD_H - risingWaterRows * CELL;
            ctx.fillStyle = "rgba(45, 52, 64, 0.16)";
            ctx.fillRect(0, wy, WORLD_W, risingWaterRows * CELL);
            ctx.strokeStyle = "#3B424F";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, wy);
            ctx.lineTo(WORLD_W, wy);
            ctx.stroke();
        }

        // 7. 绘制两名纤细灵动的火柴人
        const hatId = (STICK_HATS[save.hatIdx % STICK_HATS.length] || STICK_HATS[0]).id;
        drawSlenderStickman(ctx, p1, true, hatId, role === "P1");
        drawSlenderStickman(ctx, p2, false, hatId, role === "P2");

        // 8. 过关或失败结算悬浮轻卡片
        if (stateStatus !== "PLAYING") {
            ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
            ctx.strokeStyle = "#3B424F";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(WORLD_W / 2 - 150, WORLD_H / 2 - 50, 300, 100, 18);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = "#2D3440";
            ctx.font = "800 15px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(stateStatus === "WIN" ? `✦ 恭喜通关 ${activeLvCfg.name.split("·")[0]} ✦` : "✕ 闯关失败", WORLD_W / 2, WORLD_H / 2 - 12);
            ctx.font = "600 11.5px -apple-system, sans-serif";
            ctx.fillStyle = "#6E7785";
            ctx.fillText(statusReason, WORLD_W / 2, WORLD_H / 2 + 10);
            ctx.fillStyle = "#3B424F";
            ctx.font = "700 11px -apple-system, sans-serif";
            ctx.fillText(stateStatus === "WIN" ? "点击右下角【跳跃】进入下一关 ›" : "点击右下角【跳跃】重新挑战本关 ↻", WORLD_W / 2, WORLD_H / 2 + 32);
            ctx.textAlign = "left";
        }

        ctx.restore();
        win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：全屏 HUD 界面 + 10大关卡选关弹窗 + 自由改名与真实自由打字
    // ══════════════════════════════════════════════════════════════════════════
    function refreshTopHudDOM() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("bd2-lv-txt");
        const hp1El = doc.getElementById("bd2-hp1");
        const hp2El = doc.getElementById("bd2-hp2");
        const roleEl = doc.getElementById("bd2-role-txt");

        if (lvEl && activeLvCfg) lvEl.textContent = `${activeLvCfg.name} (目标:${activeLvCfg.targetHeight}F)`;
        if (hp1El) {
            hp1El.innerHTML = `<span style="font-size:10.5px;font-weight:700;">${(p1.name || "P1").slice(0, 4)}</span>` +
                [1, 2, 3].map((i) => i <= p1.hp ? SVG.heartFull : SVG.heartEmpty).join("");
        }
        if (hp2El) {
            hp2El.innerHTML = `<span style="font-size:10.5px;font-weight:700;">${(p2.name || "P2").slice(0, 4)}</span>` +
                [1, 2, 3].map((i) => i <= p2.hp ? SVG.heartFull : SVG.heartEmpty).join("");
        }
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控: ${p1.name} (切${p2.name})`
                : `操控: ${p2.name} (切${p1.name})`;
        }
    }

    function sendChatMessage(rawText) {
        const txt = String(rawText || "").trim();
        if (!txt) return;
        const s = loadSave();
        const myActor = s.myRole === "P1" ? p1 : p2;
        myActor.bubbleText = txt;
        myActor.bubbleUntil = Date.now() + 5000;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", name: myActor.name, text: txt });
        if (s.chatMsgs.length > 35) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", role: s.myRole, name: myActor.name, text: txt });
        refreshChatListDOM();
    }

    function refreshChatListDOM() {
        const listEl = doc.getElementById("bd2-chat-list");
        if (!listEl) return;
        const s = loadSave();
        listEl.innerHTML = (s.chatMsgs || []).slice(-6).map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:9.5px;">${m.text}</div>`;
            return `
                <div style="color:#2D3440;word-break:break-all;">
                    <b style="font-weight:800;">${(m.name || "搭档").replace(/</g, "&lt;")}:</b>
                    <span> ${(m.text || "").replace(/</g, "&lt;")}</span>
                </div>
            `;
        }).join("");
        listEl.scrollTop = listEl.scrollHeight;
    }

    function openMenuModal(tab = "hub") {
        const backdrop = doc.getElementById("bd2-modal-backdrop");
        const sheet = doc.getElementById("bd2-modal-sheet");
        if (!backdrop || !sheet) return;
        const s = loadSave();

        if (tab === "levels") {
            const lvCards = TOWER_LEVELS.map((lv, idx) => {
                const isCur = curLevelIdx === idx;
                const cleared = (s.clearedLevels || []).includes(idx + 1);
                return `
                    <div data-picklv="${idx}" style="background:${isCur ? "#3B424F" : "#F7F8FA"};color:${isCur ? "#FFFFFF" : "#2D3440"};border:1px solid #E2E6EE;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <div>
                            <div style="font-size:12px;font-weight:800;">${lv.name} · 目标高度 ${lv.targetHeight}F</div>
                            <div style="font-size:10px;opacity:0.75;margin-top:2px;">${lv.desc}</div>
                        </div>
                        <span style="font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:3px;">
                            ${cleared ? SVG.check : ""}<span>${cleared ? "已通关" : "挑战"}</span>
                        </span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EEF0F4;padding-bottom:10px;">
                    <span class="bd2-pill" id="bd2-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:14px;font-weight:800;">10大高塔章节选关</span>
                    <span class="bd2-pill dark" id="bd2-close-lv">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${lvCards}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("bd2-back-hub").onclick = () => openMenuModal("hub");
            doc.getElementById("bd2-close-lv").onclick = () => backdrop.classList.remove("open");
            sheet.querySelectorAll("[data-picklv]").forEach((card) => {
                card.onclick = () => {
                    initLevel(Number(card.getAttribute("data-picklv")), true);
                    backdrop.classList.remove("open");
                };
            });
            return;
        }

        const curHat = STICK_HATS[s.hatIdx % STICK_HATS.length] || STICK_HATS[0];
        sheet.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EEF0F4;padding-bottom:10px;">
                <span style="font-size:14.5px;font-weight:800;">火柴人登塔躲积木 · 菜单</span>
                <span class="bd2-pill dark" id="bd2-close-modal">返回游戏 ✕</span>
            </div>

            <div style="background:#F7F8FA;border:1px solid #E2E6EE;border-radius:14px;padding:12px;display:flex;align-items:center;gap:10px;">
                <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11px;font-weight:700;min-width:64px;">P1角色名</span>
                        <input type="text" id="bd2-inp-p1" value="${(s.p1Name || "P1").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1px solid #D5DBE3;border-radius:8px;padding:0 8px;font-size:11.5px;font-weight:700;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11px;font-weight:700;min-width:64px;">P2角色名</span>
                        <input type="text" id="bd2-inp-p2" value="${(s.p2Name || "P2").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1px solid #D5DBE3;border-radius:8px;padding:0 8px;font-size:11.5px;font-weight:700;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                </div>
                <span class="bd2-pill dark" id="bd2-save-names" style="height:32px!important;">保存名字</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                <div id="bd2-m-levels" style="background:#F7F8FA;border:1px solid #E2E6EE;border-radius:14px;padding:13px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:800;">10大高塔章节选关</div>
                    <div style="font-size:10px;color:#6E7785;margin-top:3px;">当前: ${activeLvCfg.name.split("·")[0]}</div>
                </div>
                <div id="bd2-m-orient" style="background:#F7F8FA;border:1px solid #E2E6EE;border-radius:14px;padding:13px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10px;color:#6E7785;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="bd2-m-hat" style="background:#F7F8FA;border:1px solid #E2E6EE;border-radius:14px;padding:13px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:800;">切换极简头饰</div>
                    <div style="font-size:10px;color:#6E7785;margin-top:3px;">当前: ${curHat.name}</div>
                </div>
                <div id="bd2-m-room" style="background:#F7F8FA;border:1px solid #E2E6EE;border-radius:14px;padding:13px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10px;color:#6E7785;margin-top:3px;">${friendOnline ? "已与好友同屏连线" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <button type="button" id="bd2-bot-close" style="height:36px;width:100%;background:#3B424F;color:#FFFFFF;border:none;border-radius:10px;font-size:12.5px;font-weight:700;cursor:pointer;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("bd2-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("bd2-bot-close").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("bd2-m-levels").onclick = () => openMenuModal("levels");

        doc.getElementById("bd2-save-names").onclick = () => {
            const n1 = (doc.getElementById("bd2-inp-p1")?.value || "P1").trim() || "P1";
            const n2 = (doc.getElementById("bd2-inp-p2")?.value || "P2").trim() || "P2";
            const cur = loadSave();
            cur.p1Name = n1; cur.p2Name = n2;
            p1.name = n1; p2.name = n2;
            saveGame(cur);
            publish({ type: "RENAME", p1Name: n1, p2Name: n2 });
            refreshTopHudDOM();
            showToast(`已保存名字：${n1} & ${n2}`);
        };

        doc.getElementById("bd2-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshTopHudDOM();
        };

        doc.getElementById("bd2-m-hat").onclick = () => {
            const cur = loadSave();
            cur.hatIdx = ((cur.hatIdx || 0) + 1) % STICK_HATS.length;
            saveGame(cur);
            publish({ type: "JOIN", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, hatIdx: cur.hatIdx, levelIdx: curLevelIdx });
            openMenuModal("hub");
        };

        doc.getElementById("bd2-m-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", s.roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                backdrop.classList.remove("open");
                showToast(`已连接房间 #${r.trim()}`);
            }
        };
    }

    function renderApp() {
        const s = loadSave();
        overlay.innerHTML = `
            <canvas id="bd2-cvs"></canvas>

            <div class="bd2-top-hud">
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="bd2-pill" id="bd2-btn-exit">${SVG.back}<span>退出</span></span>
                    <span class="bd2-pill" id="bd2-lv-txt" style="cursor:pointer;"></span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="bd2-pill" id="bd2-hp1" style="gap:3px!important;"></span>
                    <span class="bd2-pill" id="bd2-hp2" style="gap:3px!important;"></span>
                    <span class="bd2-pill dark" id="bd2-btn-menu">${SVG.menu}<span>菜单/选关</span></span>
                </div>
            </div>

            <div class="bd2-chat-hud ${s.chatCollapsed ? "collapsed" : ""}" id="bd2-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="bd2-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:700;">
                        ${SVG.chat}<span id="bd2-chat-fold-txt">${s.chatCollapsed ? "打字聊天" : "消息记录 (收起)"}</span>
                    </span>
                </div>
                <div class="bd2-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="bd2-chat-list" id="bd2-chat-list"></div>
                    <div style="display:flex;align-items:center;gap:4px;">
                        <input type="text" class="bd2-chat-inp" id="bd2-chat-inp" placeholder="点此直接打字聊天…" autocomplete="off" />
                        <span class="bd2-pill" id="bd2-native-prompt" style="height:26px!important;padding:0 7px!important;">${SVG.kbd}</span>
                        <span class="bd2-pill dark" id="bd2-chat-send" style="height:26px!important;padding:0 9px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <div class="bd2-bottom-hud">
                <div class="bd2-pad-group">
                    <div class="bd2-key" id="bd2-k-left">${SVG.arrLeft}</div>
                    <div class="bd2-key" id="bd2-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="bd2-pill dark" id="bd2-btn-role" style="height:28px!important;font-size:10.5px!important;">
                        <span id="bd2-role-txt">切换角色</span>
                    </span>
                    <span id="bd2-btn-reset" style="font-size:10px;font-weight:700;color:#6E7785;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重开本关</span>
                    </span>
                </div>

                <div class="bd2-pad-group">
                    <div class="bd2-key skill" id="bd2-k-dash">
                        ${SVG.dash}
                        <span style="font-size:9px;font-weight:700;">冲刺/推人</span>
                    </div>
                    <div class="bd2-key" id="bd2-k-jump">
                        ${SVG.arrUp}
                        <span style="font-size:9px;font-weight:700;">跳跃</span>
                    </div>
                </div>
            </div>

            <div class="bd2-modal-backdrop" id="bd2-modal-backdrop">
                <div class="bd2-modal-sheet" id="bd2-modal-sheet"></div>
            </div>
        `;

        refreshTopHudDOM();
        refreshChatListDOM();

        doc.getElementById("bd2-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("bd2-btn-menu").onclick = () => openMenuModal("hub");
        doc.getElementById("bd2-lv-txt").onclick = () => openMenuModal("levels");
        doc.getElementById("bd2-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("bd2-modal-backdrop").onclick = (e) => {
            if (e.target.id === "bd2-modal-backdrop") e.currentTarget.classList.remove("open");
        };

        doc.getElementById("bd2-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshTopHudDOM();
        };

        const chatHud = doc.getElementById("bd2-chat-hud");
        doc.getElementById("bd2-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatCollapsed = !cur.chatCollapsed;
            saveGame(cur);
            chatHud.classList.toggle("collapsed", cur.chatCollapsed);
            const ft = doc.getElementById("bd2-chat-fold-txt");
            if (ft) ft.textContent = cur.chatCollapsed ? "打字聊天" : "消息记录 (收起)";
        };

        const chatInp = doc.getElementById("bd2-chat-inp");
        const doSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("bd2-chat-send").onclick = doSend;
        chatInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                doSend();
                chatInp.blur();
            }
        });

        doc.getElementById("bd2-native-prompt").onclick = (e) => {
            e.stopPropagation();
            const typed = prompt("输入你想说的话（浮现在火柴人头顶）：", "");
            if (typed && typed.trim()) sendChatMessage(typed.trim());
        };

        const bindHold = (id, k) => {
            const el = doc.getElementById(id);
            const on = (e) => { e.preventDefault(); el.classList.add("held"); moveInput[k] = true; };
            const off = () => { el.classList.remove("held"); moveInput[k] = false; };
            el.addEventListener("touchstart", on, { passive: false });
            el.addEventListener("touchend", off);
            el.addEventListener("mousedown", on);
            el.addEventListener("mouseup", off);
            el.addEventListener("mouseleave", off);
        };
        bindHold("bd2-k-left", "left");
        bindHold("bd2-k-right", "right");

        const jBtn = doc.getElementById("bd2-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const dBtn = doc.getElementById("bd2-k-dash");
        dBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doDashOrPush(); }, { passive: false });
        dBtn.addEventListener("mousedown", doDashOrPush);
    }

    function openBlockDodgeApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        overlay.classList.add("open");
        renderApp();
        initLevel(loadSave().levelIdx || 0, false);
        syncFullscreenViewport();
    }
    win.__smtOpenWhackApp = openBlockDodgeApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-whack")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-whack"; tile.setAttribute("data-app", "whack");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "躲积木";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "블록 타워";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "TOWER";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#3B424F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="6" height="6" rx="1"/><rect x="10" y="3" width="6" height="6" rx="1"/><rect x="10" y="9" width="6" height="6" rx="1"/><circle cx="8" cy="17" r="2"/><path d="M8 19v3M6 20h4"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openBlockDodgeApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    initLevel(loadSave().levelIdx || 0, false);
    mountDesktopIcon();
    win.__smtWhackMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
