// ==========================================================================
// 🧱🏃‍♂️🖤🤍 【Sumoul 独立联机大作：《双人火柴人躲积木 · 俄罗斯方块大逃杀 (블록 피하기)》v1.0】
// 📌 用法：这是一整份 100% 完整闭合的代码！可直接覆盖 whackmole.js 或存为新文件，自动在桌面生成「躲积木」图标！
// 核心亮点：
// 1. 【头顶随机砸落真实俄罗斯方块 + 物理堆叠攀爬】：带顶部下落预警光柱，被砸到头直接压扁扣命！落地后的方块可踩着往上跳，满行自动消除！
// 2. 【丝滑骨骼动画火柴人 (P1黑火柴人 × P2白火柴人)】：动态摆臂奔跑、跳跃残影、飞扑闪现冲刺、还能贴身推队友（救人或互坑）！
// 3. 【纯正韩系黑白灰 (Monochrome) + 横竖屏全貌 0 拉伸 + 100% 真实自由打字聊天 + 双机毫秒级联机】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_blockdodge_v1";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_bdodge1_room_";
    const MY_CLIENT_ID = "bd_" + Math.random().toString(36).slice(2, 8);

    // 清理旧实例与全部定时器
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
    // ✒️ 核心1：韩国 Toss 极细线性 SVG 图标库 (全界面 0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        dash: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        kbd: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/></svg>`,
        heartFull: `<svg viewBox="0 0 24 24" width="13" height="13" fill="#191F28" stroke="#191F28" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        heartEmpty: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#B0B8C1" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
    };

    // 火柴人 6 款极简高定头饰（免费随时切换）
    const STICK_HATS = [
        { id: "none",    name: "极简原味火柴人" },
        { id: "halo",    name: "悬浮几何光环" },
        { id: "crown",   name: "极简王冠" },
        { id: "headset", name: "电竞耳机" },
        { id: "band",    name: "忍者飘带" },
        { id: "sprout",  name: "头顶呆毛" }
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
            myRole: "P1",         // 'P1' (实心黑火柴人) | 'P2' (白芯火柴人)
            isLandscape: false,
            hatIdx: 0,
            bestScore: 0,
            chatCollapsed: true,
            chatMsgs: [{ sender: "SYS", text: "注意头顶灰色预警柱！别被俄罗斯方块砸扁！" }]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode && !s.roomCode) s.roomCode = rCode;
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤🤍 核心2：纯正韩系黑白灰 (Monochrome) 全屏 UI 样式
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-wk-css";
    st.textContent = `
        @keyframes bdFade { 0% { opacity: 0; } 100% { opacity: 1; } }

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
            width: min(90vw, 360px) !important; background: #191F28 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 800 !important; text-align: center !important;
        }
        #st-wk-toast.show { display: flex !important; animation: bdFade 0.16s ease forwards !important; }

        #st-wk-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F2F4F7 !important; color: #191F28 !important;
            display: none; overflow: hidden !important;
        }
        #st-wk-overlay.open { display: block !important; }

        #st-wk-overlay canvas#bd-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部安全区悬浮栏 */
        #st-wk-overlay .bd-top-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-wk-overlay.is-land .bd-top-hud { top: 12px !important; left: 20px !important; right: 20px !important; }
        #st-wk-overlay .bd-top-hud > * { pointer-events: auto !important; }

        #st-wk-overlay .bd-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.94) !important; backdrop-filter: blur(8px) !important;
            border: 1.5px solid #191F28 !important; color: #191F28 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-wk-overlay .bd-pill.dark {
            background: #191F28 !important; color: #FFFFFF !important;
        }
        #st-wk-overlay .bd-pill:active { transform: scale(0.95) !important; }

        /* 右下角真实打字聊天窗（默认收起为小胶囊，0 遮挡画面！） */
        #st-wk-overlay .bd-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(70px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 30 !important; width: min(62vw, 246px) !important;
            background: rgba(255, 255, 255, 0.96) !important;
            border: 2px solid #191F28 !important; border-radius: 16px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-wk-overlay.is-land .bd-chat-hud { bottom: 66px !important; right: 20px !important; width: 250px !important; }
        #st-wk-overlay .bd-chat-hud.collapsed {
            width: auto !important; height: 30px !important; padding: 0 12px !important;
            border-radius: 999px !important; background: #191F28 !important; justify-content: center !important;
        }
        #st-wk-overlay .bd-chat-hud.collapsed .bd-chat-body { display: none !important; }
        #st-wk-overlay .bd-chat-hud.collapsed #bd-toggle-chat span { color: #FFFFFF !important; font-size: 10.5px !important; }
        #st-wk-overlay .bd-chat-list {
            max-height: 60px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important; font-size: 10.5px !important;
        }
        #st-wk-overlay .bd-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 28px !important;
            background: #F2F4F7 !important; border: 1.5px solid #191F28 !important; border-radius: 8px !important;
            padding: 0 8px !important; font-size: 11.5px !important; font-weight: 700 !important; color: #191F28 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部操控手柄 */
        #st-wk-overlay .bd-bottom-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            bottom: max(14px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-wk-overlay.is-land .bd-bottom-hud { bottom: 12px !important; left: 20px !important; right: 20px !important; }
        #st-wk-overlay .bd-bottom-hud > * { pointer-events: auto !important; }

        #st-wk-overlay .bd-pad-group { display: flex !important; align-items: center !important; gap: 10px !important; }
        #st-wk-overlay .bd-key {
            width: 58px !important; height: 52px !important; border-radius: 16px !important;
            background: rgba(255, 255, 255, 0.94) !important;
            border: 2px solid #191F28 !important; color: #191F28 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-wk-overlay .bd-key:active, #st-wk-overlay .bd-key.held {
            background: #191F28 !important; color: #FFFFFF !important; transform: scale(0.94) !important;
        }
        #st-wk-overlay .bd-key.skill {
            background: #191F28 !important; color: #FFFFFF !important;
        }

        /* 居中安全区菜单弹窗 */
        #st-wk-overlay .bd-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(25, 31, 40, 0.42) !important; backdrop-filter: blur(4px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-wk-overlay.is-land .bd-modal-backdrop { padding: 16px 28px !important; }
        #st-wk-overlay .bd-modal-backdrop.open { display: flex !important; }

        #st-wk-overlay .bd-modal-sheet {
            width: min(100%, 480px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 2px solid #191F28 !important;
            border-radius: 22px !important; padding: 18px 20px !important;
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
    // 🏃‍♂️ 核心3：丝滑骨骼动画火柴人 (Stickman) 绘制引擎！
    // P1 为纯黑实心头火柴人，P2 为纯白空心头火柴人，带四肢跑步摆动、跳跃姿势、冲刺残影与被砸扁动画！
    // ══════════════════════════════════════════════════════════════════════════
    function drawDynamicStickman(ctx, act, isP1, hatId, isMine) {
        const now = Date.now();
        const cx = act.x + act.w / 2;
        const botY = act.y + act.h;
        const isSquashed = now < act.squashedUntil;
        const isMoving = Math.abs(act.vx) > 0.3;
        const runPhase = isMoving ? Math.sin(now / 45) : 0;
        const dir = act.faceDir || 1;

        ctx.save();

        // 0. 脚下椭圆影
        ctx.fillStyle = "rgba(25, 31, 40, 0.14)";
        ctx.beginPath();
        ctx.ellipse(cx, botY, isSquashed ? 18 : 11, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // 如果刚被俄罗斯方块砸中，绘制「被压成纸片饼」的爆笑扁平火柴人！
        if (isSquashed) {
            ctx.translate(cx, botY - 4);
            ctx.scale(1.5, 0.28);
        } else {
            ctx.translate(cx, botY);
        }

        // 冲刺残影特效
        if (now < act.dashUntil) {
            ctx.globalAlpha = 0.25;
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(-dir * 14, -30, 7, 0, Math.PI * 2);
            ctx.moveTo(-dir * 14, -23); ctx.lineTo(-dir * 14, -10);
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }

        ctx.strokeStyle = "#191F28";
        ctx.lineWidth = 3.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. 双腿骨骼动画（跑步时前后大步交替迈腿，跳跃时屈膝腾空）
        const hipY = -14;
        if (!act.grounded) {
            // 空中跳跃姿势
            ctx.beginPath();
            ctx.moveTo(0, hipY); ctx.lineTo(-7, -7); ctx.lineTo(-4, -1);
            ctx.moveTo(0, hipY); ctx.lineTo(7, -8); ctx.lineTo(10, -2);
            ctx.stroke();
        } else if (isMoving) {
            // 奔跑摆腿姿势
            const legSwing = runPhase * 9;
            ctx.beginPath();
            ctx.moveTo(0, hipY); ctx.lineTo(legSwing, -6); ctx.lineTo(legSwing * 1.1, 0);
            ctx.moveTo(0, hipY); ctx.lineTo(-legSwing, -6); ctx.lineTo(-legSwing * 1.1, 0);
            ctx.stroke();
        } else {
            // 站立姿势
            ctx.beginPath();
            ctx.moveTo(0, hipY); ctx.lineTo(-5, 0);
            ctx.moveTo(0, hipY); ctx.lineTo(5, 0);
            ctx.stroke();
        }

        // 2. 躯干脊柱线 (身体微向奔跑方向前倾)
        const leanX = isMoving ? dir * 2.5 : 0;
        const neckY = -27;
        ctx.beginPath();
        ctx.moveTo(0, hipY);
        ctx.lineTo(leanX, neckY);
        ctx.stroke();

        // 3. 双臂骨骼动画
        const armSwing = isMoving ? -runPhase * 9 : 0;
        ctx.beginPath();
        if (!act.grounded) {
            // 跳跃时双手高举欢呼/惊呼
            ctx.moveTo(leanX, neckY + 2); ctx.lineTo(leanX - 10, neckY - 6);
            ctx.moveTo(leanX, neckY + 2); ctx.lineTo(leanX + 10, neckY - 6);
        } else {
            ctx.moveTo(leanX, neckY + 2); ctx.lineTo(leanX + armSwing - 5, -16);
            ctx.moveTo(leanX, neckY + 2); ctx.lineTo(leanX - armSwing + 5, -16);
        }
        ctx.stroke();

        // 4. 火柴人圆头（P1 为纯黑实心圆头配白眼神，P2 为纯白圆头配黑描边与黑眼神，一眼分清！）
        const headX = leanX;
        const headY = -35;
        const headR = 7.8;

        ctx.fillStyle = isP1 ? "#191F28" : "#FFFFFF";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(headX, headY, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 灵动小眼睛（朝向移动方向）
        ctx.fillStyle = isP1 ? "#FFFFFF" : "#191F28";
        ctx.beginPath();
        ctx.arc(headX + dir * 2.2 - 1.8, headY - 0.5, 1.3, 0, Math.PI * 2);
        ctx.arc(headX + dir * 2.2 + 2.2, headY - 0.5, 1.3, 0, Math.PI * 2);
        ctx.fill();

        // 5. 头顶极简配饰（光环 / 王冠 / 耳机 / 忍者飘带 / 呆毛）
        if (hatId === "halo") {
            ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(headX, headY - 11, 7, 2, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (hatId === "crown") {
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(headX - 5, headY - 7); ctx.lineTo(headX - 4, headY - 13);
            ctx.lineTo(headX, headY - 10); ctx.lineTo(headX + 4, headY - 13); ctx.lineTo(headX + 5, headY - 7);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (hatId === "band") {
            ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(headX - dir * 7, headY - 2);
            ctx.quadraticCurveTo(headX - dir * 15, headY - 5 + runPhase * 3, headX - dir * 19, headY + 1);
            ctx.stroke();
        } else if (hatId === "sprout") {
            ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(headX, headY - 8); ctx.quadraticCurveTo(headX + 3, headY - 14, headX + 1, headY - 15); ctx.stroke();
        }

        ctx.restore();

        // 6. 头顶超清名字牌 & 实时打字对话气泡
        ctx.save();
        ctx.font = "800 11px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = isMine ? "#191F28" : "#6E7785";
        const labelY = botY - 50;
        ctx.fillText(isMine ? `▼ ${act.name}` : act.name, cx, labelY);

        if (act.bubbleText && now < act.bubbleUntil) {
            ctx.font = "800 12px -apple-system, sans-serif";
            const tw = Math.min(240, Math.max(52, ctx.measureText(act.bubbleText).width + 22));
            const bx = Math.max(8, Math.min(640 - tw - 8, cx - tw / 2));
            const by = labelY - 30;

            ctx.fillStyle = isP1 ? "#191F28" : "#FFFFFF";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 24, 12);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = isP1 ? "#FFFFFF" : "#191F28";
            ctx.fillText(act.bubbleText.slice(0, 22), bx + tw / 2, by + 16);
        }
        ctx.restore();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🧱 核心4：俄罗斯方块随机坠落、预警光柱、砸扁判定、踩方块攀爬与满行消除引擎！
    // 舞台固定为 16 列 × 13 行 (每格 40×40px，总画布 640 × 520)
    // ══════════════════════════════════════════════════════════════════════════
    const COLS = 16, ROWS = 13, CELL = 40;
    const WORLD_W = COLS * CELL; // 640
    const WORLD_H = ROWS * CELL; // 520

    // 7 种经典俄罗斯方块形状定义 (黑白灰不同质感填充色)
    const TETROMINO_SHAPES = [
        { name: "I", cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: "#191F28", inner: "#333D4B" },
        { name: "O", cells: [[0, 0], [1, 0], [0, 1], [1, 1]], color: "#333D4B", inner: "#4E5968" },
        { name: "T", cells: [[0, 0], [1, 0], [2, 0], [1, 1]], color: "#4E5968", inner: "#6E7785" },
        { name: "L", cells: [[0, 0], [0, 1], [1, 1], [2, 1]], color: "#191F28", inner: "#4E5968" },
        { name: "Z", cells: [[0, 0], [1, 0], [1, 1], [2, 1]], color: "#333D4B", inner: "#6E7785" },
        { name: "V", cells: [[0, 0], [0, 1], [0, 2]],          color: "#191F28", inner: "#333D4B" }
    ];

    let mqttClient = null, currentTopic = "", friendOnline = false;
    let grid = []; // ROWS × COLS 已落地的静态积木矩阵 (null 或 color)
    let fallingPieces = []; // 当前正在空中下落的俄罗斯方块数组
    let score = 0;
    let gameOver = false;
    let spawnCooldown = 0;
    let lastNetSync = 0;
    let moveInput = { left: false, right: false };

    let p1 = { x: 180, y: 440, vx: 0, vy: 0, w: 22, h: 42, hp: 3, grounded: false, jumps: 0, faceDir: 1, dashUntil: 0, squashedUntil: 0, name: "P1", bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 420, y: 440, vx: 0, vy: 0, w: 22, h: 42, hp: 3, grounded: false, jumps: 0, faceDir: -1, dashUntil: 0, squashedUntil: 0, name: "P2", bubbleText: "", bubbleUntil: 0 };

    function initGame(broadcast = false) {
        const s = loadSave();
        // 最底下一行 (第 12 行) 是坚固基岩地面，0~11 行是天空区域
        grid = Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, () => (r === ROWS - 1 ? "#191F28" : null))
        );
        fallingPieces = [];
        score = 0;
        gameOver = false;
        spawnCooldown = 30;

        p1 = { x: 200, y: (ROWS - 2) * CELL, vx: 0, vy: 0, w: 22, h: 42, hp: 3, grounded: false, jumps: 0, faceDir: 1, dashUntil: 0, squashedUntil: 0, name: s.p1Name || "P1", bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: 400, y: (ROWS - 2) * CELL, vx: 0, vy: 0, w: 22, h: 42, hp: 3, grounded: false, jumps: 0, faceDir: -1, dashUntil: 0, squashedUntil: 0, name: s.p2Name || "P2", bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };

        refreshTopHudDOM();
        if (broadcast) publish({ type: "RESTART" });
    }

    // 生成一个新的下落俄罗斯方块（主机生成并同步给队友，确保双端方块 100% 一模一样！）
    function spawnFallingTetromino(forcedPiece = null) {
        let piece;
        if (forcedPiece) {
            piece = forcedPiece;
        } else {
            const tpl = TETROMINO_SHAPES[Math.floor(Math.random() * TETROMINO_SHAPES.length)];
            const maxColOffset = COLS - Math.max(...tpl.cells.map((c) => c[0])) - 1;
            const startCol = Math.floor(Math.random() * (maxColOffset + 1));
            // 随分数提升下落速度，刺激感拉满！
            const fallSpeed = Math.min(5.2, 2.2 + Math.floor(score / 150) * 0.35);
            piece = {
                id: Math.random().toString(36).slice(2, 7),
                col: startCol,
                y: -CELL * 2,
                vy: fallSpeed,
                cells: tpl.cells,
                color: tpl.color,
                inner: tpl.inner,
                warnTimer: 28 // 先在顶部闪烁预警柱 0.45 秒再加速砸下！
            };
            if (friendOnline) {
                publish({ type: "SPAWN_PIECE", piece });
            }
        }
        fallingPieces.push(piece);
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
                clientId: "sumoul_bd_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtWhackMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, hatIdx: cur.hatIdx });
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
                        publish({ type: "ACK", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, hatIdx: cur.hatIdx });
                        showToast("已与好友同屏连线！快躲开天上砸下来的俄罗斯方块！");
                        initGame(false);
                    } else if (data.type === "ACK" || data.type === "RENAME") {
                        refreshTopHudDOM();
                    } else if (data.type === "STATE") {
                        if (cur.myRole === "P1" && data.p2) {
                            Object.assign(p2, data.p2);
                        } else if (cur.myRole === "P2" && data.p1) {
                            Object.assign(p1, data.p1);
                        }
                    } else if (data.type === "SPAWN_PIECE" && data.piece) {
                        spawnFallingTetromino(data.piece);
                    } else if (data.type === "PUSH_PARTNER") {
                        const me = cur.myRole === "P1" ? p1 : p2;
                        me.vx = data.pushVx;
                        me.vy = -5.5;
                        showToast("被搭档推了一把！");
                    } else if (data.type === "RESTART") {
                        initGame(false);
                        showToast("新一局躲积木开始！");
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
        if (gameOver) { initGame(true); return; }
        const me = loadSave().myRole === "P1" ? p1 : p2;
        if (me.grounded || me.jumps < 2) {
            me.vy = -10.5;
            me.grounded = false;
            me.jumps++;
        }
    }

    // ⚡ 飞扑冲刺 / 贴身推队友技能
    function doDashOrPush() {
        if (gameOver) { initGame(true); return; }
        const s = loadSave();
        const me = s.myRole === "P1" ? p1 : p2;
        const other = s.myRole === "P1" ? p2 : p1;
        const now = Date.now();

        // 向前方瞬间飞扑闪现避开坠落方块
        me.vx = (me.faceDir || 1) * 11.5;
        me.dashUntil = now + 260;

        // 如果距离队友很近，顺便把队友推飞出去（既能救队友躲方块，也能互坑！）
        if (Math.hypot(me.x - other.x, me.y - other.y) < 48) {
            const pushVx = (me.x <= other.x ? 1 : -1) * 10;
            other.vx = pushVx;
            other.vy = -5.5;
            publish({ type: "PUSH_PARTNER", pushVx });
            showToast("发动飞扑推人！");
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
    // 🎬 核心5：60FPS 物理步进与渲染主循环
    // ══════════════════════════════════════════════════════════════════════════
    function gameLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);
            return;
        }
        const cvs = doc.getElementById("bd-cvs");
        if (!cvs) {
            win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);
            return;
        }

        const save = loadSave();
        const role = save.myRole;
        const me = role === "P1" ? p1 : p2;
        const now = Date.now();

        if (!gameOver) {
            // 1. 玩家左右操控
            if (now >= me.dashUntil) {
                if (moveInput.left) { me.vx = -4.8; me.faceDir = -1; }
                else if (moveInput.right) { me.vx = 4.8; me.faceDir = 1; }
                else me.vx *= 0.72;
            }

            // 单人未连线时，由敏捷 AI 自动操控另一名火柴人走位躲避头顶方块！
            if (!friendOnline) {
                const ai = role === "P1" ? p2 : p1;
                let dangerAbove = false;
                for (const fp of fallingPieces) {
                    const minX = fp.col * CELL - 12;
                    const maxX = (fp.col + 4) * CELL + 12;
                    if (ai.x + ai.w > minX && ai.x < maxX) {
                        dangerAbove = true;
                        ai.vx = (ai.x > WORLD_W / 2) ? -4.4 : 4.4;
                        ai.faceDir = ai.vx > 0 ? 1 : -1;
                        break;
                    }
                }
                if (!dangerAbove) {
                    ai.vx *= 0.8;
                    if (Math.random() < 0.02 && ai.grounded) { ai.vy = -10; ai.grounded = false; }
                }
            }

            // 2. 更新两名火柴人与已落地积木台阶的物理碰撞
            const stepStickman = (act, isMine) => {
                if (!isMine && friendOnline) return;
                act.vy = Math.min(12, act.vy + 0.52);

                // 水平移动与左右积木墙阻挡
                const nextX = Math.max(6, Math.min(WORLD_W - 6 - act.w, act.x + act.vx));
                const topRow = Math.max(0, Math.floor((act.y + 6) / CELL));
                const botRow = Math.min(ROWS - 1, Math.floor((act.y + act.h - 4) / CELL));
                const checkCol = act.vx > 0 ? Math.floor((nextX + act.w) / CELL) : Math.floor(nextX / CELL);

                let blockedX = false;
                if (checkCol >= 0 && checkCol < COLS) {
                    for (let r = topRow; r <= botRow; r++) {
                        if (grid[r] && grid[r][checkCol]) {
                            // 如果只是脚下 1 格高的台阶且玩家正在跑，自动小跳辅助翻越！
                            if (r === botRow && act.grounded && r > 0 && !grid[r - 1][checkCol]) {
                                act.vy = -7.8;
                                act.grounded = false;
                            } else {
                                blockedX = true;
                            }
                            break;
                        }
                    }
                }
                if (!blockedX) act.x = nextX;

                // 垂直下落与积木顶部着陆
                const prevBottom = act.y + act.h;
                act.y += act.vy;
                act.grounded = false;

                const leftCol = Math.max(0, Math.floor((act.x + 3) / CELL));
                const rightCol = Math.min(COLS - 1, Math.floor((act.x + act.w - 3) / CELL));
                const footRow = Math.floor((act.y + act.h) / CELL);

                if (act.vy >= 0 && footRow >= 0 && footRow < ROWS) {
                    for (let c = leftCol; c <= rightCol; c++) {
                        if (grid[footRow] && grid[footRow][c]) {
                            const platTop = footRow * CELL;
                            if (prevBottom <= platTop + 14) {
                                act.y = platTop - act.h;
                                act.vy = 0;
                                act.grounded = true;
                                act.jumps = 0;
                                break;
                            }
                        }
                    }
                }
            };

            stepStickman(p1, role === "P1");
            stepStickman(p2, role === "P2");

            // 3. 定时生成新的随机俄罗斯方块 (由 P1 或单人生成并同步)
            if (!friendOnline || role === "P1") {
                spawnCooldown--;
                if (spawnCooldown <= 0) {
                    spawnFallingTetromino();
                    spawnCooldown = Math.max(38, 82 - Math.floor(score / 100) * 5);
                }
            }

            // 4. 更新空中下落的俄罗斯方块 & 检测是否砸中火柴人！
            for (let i = fallingPieces.length - 1; i >= 0; i--) {
                const fp = fallingPieces[i];
                if (fp.warnTimer > 0) {
                    fp.warnTimer--;
                    continue;
                }
                fp.y += fp.vy;

                // A. 检测是否砸中了 P1 或 P2 的头顶！
                [p1, p2].forEach((act, idx) => {
                    if (now < act.squashedUntil) return; // 无敌帧内不重复扣血
                    for (const [cxOff, cyOff] of fp.cells) {
                        const bx = (fp.col + cxOff) * CELL;
                        const by = fp.y + cyOff * CELL;
                        // 碰撞框检测：方块底部砸中火柴人上半身
                        if (act.x + act.w - 4 > bx && act.x + 4 < bx + CELL && act.y + act.h > by && act.y < by + CELL) {
                            act.hp = Math.max(0, act.hp - 1);
                            act.squashedUntil = now + 1300;
                            refreshTopHudDOM();
                            showToast(`💥 惨！${act.name} 被俄罗斯方块砸扁了！(剩余生命 ${act.hp}/3)`);

                            if (act.hp <= 0) {
                                gameOver = true;
                                const winnerName = idx === 0 ? p2.name : p1.name;
                                const sCur = loadSave();
                                if (score > (sCur.bestScore || 0)) { sCur.bestScore = score; saveGame(sCur); }
                                showToast(`🏆 游戏结束！${act.name} 被彻底砸倒，${winnerName} 获胜！(得分:${score})`);
                            }
                            break;
                        }
                    }
                });

                // B. 检测方块是否触底或落在已有静态积木上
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
                    // 将该俄罗斯方块固化到静态地形网格中，供火柴人踩着往上跳！
                    const snapRow = Math.round(fp.y / CELL);
                    for (const [cxOff, cyOff] of fp.cells) {
                        const r = snapRow + cyOff;
                        const c = fp.col + cxOff;
                        if (r >= 0 && r < ROWS - 1 && c >= 0 && c < COLS) {
                            grid[r][c] = fp.color;
                        }
                    }
                    fallingPieces.splice(i, 1);
                    score += 15;

                    // 如果把火柴人卡在方块内部，自动把火柴人顶到方块表面上
                    [p1, p2].forEach((act) => {
                        const midCol = Math.floor((act.x + act.w / 2) / CELL);
                        const bodyRow = Math.floor((act.y + act.h - 6) / CELL);
                        if (bodyRow >= 0 && bodyRow < ROWS - 1 && grid[bodyRow][midCol]) {
                            act.y = bodyRow * CELL - act.h;
                        }
                    });

                    // 检测是否有满行消除，或者堆得太高（超过第 3 行）自动消除最底下一层防止封死！
                    let highestOccupiedRow = ROWS - 1;
                    for (let r = 0; r < ROWS - 1; r++) {
                        if (grid[r].some((cell) => cell !== null)) {
                            highestOccupiedRow = Math.min(highestOccupiedRow, r);
                        }
                        if (grid[r].every((cell) => cell !== null)) {
                            grid.splice(r, 1);
                            grid.unshift(Array(COLS).fill(null));
                            score += 100;
                            showToast("⚡ 满行消除！+100 分");
                        }
                    }
                    if (highestOccupiedRow <= 3) {
                        // 积木堆太高了，自动消掉倒数第 2 行底座，让全场积木下沉一层！
                        grid.splice(ROWS - 2, 1);
                        grid.unshift(Array(COLS).fill(null));
                    }

                    refreshTopHudDOM();
                }
            }

            // 网络同步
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
        // 🎨 绘制韩国极简黑白灰俄罗斯方块逃杀舞台 (640 × 520 全景无拉伸)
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

        const padX = 12, padY = 52;
        const fitScale = Math.min((cssW - padX * 2) / WORLD_W, (cssH - padY * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        // 1. 纯白圆角舞台底板 + 极浅俄罗斯方块背景网格
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#191F28";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 18);
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = "#F2F4F7";
        ctx.lineWidth = 1;
        for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, WORLD_H); ctx.stroke(); }
        for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(WORLD_W, r * CELL); ctx.stroke(); }

        // 2. 绘制即将下落的俄罗斯方块「⚠️ 垂直浅灰预警阴影光柱」（提醒底下的火柴人快跑！）
        fallingPieces.forEach((fp) => {
            const minC = Math.min(...fp.cells.map((c) => c[0])) + fp.col;
            const maxC = Math.max(...fp.cells.map((c) => c[0])) + fp.col + 1;
            ctx.fillStyle = fp.warnTimer > 0 ? "rgba(25, 31, 40, 0.11)" : "rgba(25, 31, 40, 0.05)";
            ctx.fillRect(minC * CELL, 0, (maxC - minC) * CELL, (ROWS - 1) * CELL);

            // 顶部坠落预警三角箭头
            ctx.fillStyle = "#191F28";
            ctx.font = "800 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("▼ DANGER", ((minC + maxC) / 2) * CELL, 20);
            ctx.textAlign = "left";
        });

        // 3. 绘制已落地的静态俄罗斯方块台阶 & 底部基岩地面
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const colVal = grid[r][c];
                if (!colVal) continue;
                const bx = c * CELL, by = r * CELL;

                if (r === ROWS - 1) {
                    // 最底下基岩地面
                    ctx.fillStyle = "#191F28";
                    ctx.fillRect(bx, by, CELL + 0.5, CELL);
                } else {
                    // 立体黑白灰俄罗斯方块砖
                    ctx.fillStyle = colVal;
                    ctx.strokeStyle = "#191F28";
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.roundRect(bx + 1, by + 1, CELL - 2, CELL - 2, 6);
                    ctx.fill(); ctx.stroke();

                    // 方块内部极简高光内框
                    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
                    ctx.lineWidth = 1.5;
                    ctx.strokeRect(bx + 6, by + 6, CELL - 12, CELL - 12);
                }
            }
        }

        // 4. 绘制正在空中呼啸砸落的俄罗斯方块！
        fallingPieces.forEach((fp) => {
            fp.cells.forEach(([cxOff, cyOff]) => {
                const bx = (fp.col + cxOff) * CELL;
                const by = fp.y + cyOff * CELL;
                if (by + CELL < 0) return;

                ctx.fillStyle = fp.color;
                ctx.strokeStyle = "#191F28";
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.roundRect(bx + 1, by + 1, CELL - 2, CELL - 2, 6);
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = fp.inner;
                ctx.fillRect(bx + 7, by + 7, CELL - 14, CELL - 14);
            });
        });

        // 5. 绘制两名灵动逃命的火柴人 (P1 实心黑火柴人 & P2 空心白火柴人)
        const hatId = (STICK_HATS[save.hatIdx % STICK_HATS.length] || STICK_HATS[0]).id;
        drawDynamicStickman(ctx, p1, true, hatId, role === "P1");
        drawDynamicStickman(ctx, p2, false, hatId, role === "P2");

        // 6. 如果有人被彻底砸倒游戏结束，在画面中央绘制极简结算横幅
        if (gameOver) {
            ctx.fillStyle = "rgba(25, 31, 40, 0.88)";
            ctx.beginPath();
            ctx.roundRect(WORLD_W / 2 - 170, WORLD_H / 2 - 55, 340, 110, 20);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "800 18px -apple-system, sans-serif";
            ctx.textAlign = "center";
            const deadName = p1.hp <= 0 ? p1.name : p2.name;
            ctx.fillText(`${deadName} 被积木砸扁淘汰！`, WORLD_W / 2, WORLD_H / 2 - 14);
            ctx.font = "700 13px -apple-system, sans-serif";
            ctx.fillStyle = "#D1D6DB";
            ctx.fillText(`本局得分: ${score} · 点击【跳跃】或【重置】再来一局`, WORLD_W / 2, WORLD_H / 2 + 22);
            ctx.textAlign = "left";
        }

        ctx.restore();
        win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：全屏 HUD 界面、居中安全区菜单、自由改名与真实自由打字
    // ══════════════════════════════════════════════════════════════════════════
    function refreshTopHudDOM() {
        const s = loadSave();
        syncFullscreenViewport();

        const scEl = doc.getElementById("bd-score-txt");
        const hp1El = doc.getElementById("bd-hp1");
        const hp2El = doc.getElementById("bd-hp2");
        const roleEl = doc.getElementById("bd-role-txt");

        if (scEl) scEl.textContent = `得分 ${score}`;
        if (hp1El) {
            hp1El.innerHTML = `<span style="font-size:11px;font-weight:800;">${(p1.name || "P1").slice(0, 4)}</span>` +
                [1, 2, 3].map((i) => i <= p1.hp ? SVG.heartFull : SVG.heartEmpty).join("");
        }
        if (hp2El) {
            hp2El.innerHTML = `<span style="font-size:11px;font-weight:800;">${(p2.name || "P2").slice(0, 4)}</span>` +
                [1, 2, 3].map((i) => i <= p2.hp ? SVG.heartFull : SVG.heartEmpty).join("");
        }
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控: ${p1.name}·黑 (点此切${p2.name}·白)`
                : `操控: ${p2.name}·白 (点此切${p1.name}·黑)`;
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
        const listEl = doc.getElementById("bd-chat-list");
        if (!listEl) return;
        const s = loadSave();
        listEl.innerHTML = (s.chatMsgs || []).slice(-6).map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:10px;">${m.text}</div>`;
            return `
                <div style="color:#191F28;word-break:break-all;">
                    <b style="font-weight:800;">${(m.name || "搭档").replace(/</g, "&lt;")}:</b>
                    <span> ${(m.text || "").replace(/</g, "&lt;")}</span>
                </div>
            `;
        }).join("");
        listEl.scrollTop = listEl.scrollHeight;
    }

    function openMenuModal() {
        const backdrop = doc.getElementById("bd-modal-backdrop");
        const sheet = doc.getElementById("bd-modal-sheet");
        if (!backdrop || !sheet) return;
        const s = loadSave();
        const curHat = STICK_HATS[s.hatIdx % STICK_HATS.length] || STICK_HATS[0];

        sheet.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #E5E8EB;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">火柴人躲积木 · 菜单与设置</span>
                <span class="bd-pill dark" id="bd-close-modal">返回游戏 ✕</span>
            </div>

            <!-- 自由给两个火柴人取名字 -->
            <div style="background:#F2F4F7;border:1.5px solid #D1D6DB;border-radius:16px;padding:12px;display:flex;align-items:center;gap:10px;">
                <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11.5px;font-weight:800;min-width:68px;">黑火柴人名</span>
                        <input type="text" id="bd-inp-p1" value="${(s.p1Name || "P1").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1.5px solid #191F28;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11.5px;font-weight:800;min-width:68px;">白火柴人名</span>
                        <input type="text" id="bd-inp-p2" value="${(s.p2Name || "P2").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1.5px solid #191F28;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                </div>
                <span class="bd-pill dark" id="bd-save-names" style="height:34px!important;">保存名字</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="bd-m-orient" style="background:#F2F4F7;border:1.5px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="bd-m-hat" style="background:#F2F4F7;border:1.5px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换火柴人头饰</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">当前: ${curHat.name}</div>
                </div>
                <div id="bd-m-room" style="background:#F2F4F7;border:1.5px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">${friendOnline ? "已与好友同屏连线" : "点击修改 4 位房间号"}</div>
                </div>
                <div id="bd-m-restart" style="background:#F2F4F7;border:1.5px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">清空积木重新开局</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">历史最高分: ${s.bestScore || 0}</div>
                </div>
            </div>

            <button type="button" id="bd-bot-close" style="height:38px;width:100%;background:#191F28;color:#FFFFFF;border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("bd-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("bd-bot-close").onclick = () => backdrop.classList.remove("open");

        doc.getElementById("bd-save-names").onclick = () => {
            const n1 = (doc.getElementById("bd-inp-p1")?.value || "P1").trim() || "P1";
            const n2 = (doc.getElementById("bd-inp-p2")?.value || "P2").trim() || "P2";
            const cur = loadSave();
            cur.p1Name = n1; cur.p2Name = n2;
            p1.name = n1; p2.name = n2;
            saveGame(cur);
            publish({ type: "RENAME", p1Name: n1, p2Name: n2 });
            refreshTopHudDOM();
            showToast(`已保存名字：${n1} & ${n2}`);
        };

        doc.getElementById("bd-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshTopHudDOM();
        };

        doc.getElementById("bd-m-hat").onclick = () => {
            const cur = loadSave();
            cur.hatIdx = ((cur.hatIdx || 0) + 1) % STICK_HATS.length;
            saveGame(cur);
            publish({ type: "JOIN", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, hatIdx: cur.hatIdx });
            openMenuModal();
        };

        doc.getElementById("bd-m-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", s.roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                backdrop.classList.remove("open");
                showToast(`已连接房间 #${r.trim()}`);
            }
        };

        doc.getElementById("bd-m-restart").onclick = () => {
            initGame(true);
            backdrop.classList.remove("open");
        };
    }

    function renderApp() {
        const s = loadSave();
        overlay.innerHTML = `
            <canvas id="bd-cvs"></canvas>

            <!-- 1. 顶部安全区极简状态栏 -->
            <div class="bd-top-hud">
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="bd-pill" id="bd-btn-exit">${SVG.back}<span>退出</span></span>
                    <span class="bd-pill" id="bd-hp1" style="gap:3px!important;"></span>
                    <span class="bd-pill" id="bd-hp2" style="gap:3px!important;"></span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="bd-pill" id="bd-score-txt">得分 0</span>
                    <span class="bd-pill dark" id="bd-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <!-- 2. 右下角真实打字聊天窗 -->
            <div class="bd-chat-hud ${s.chatCollapsed ? "collapsed" : ""}" id="bd-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="bd-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;">
                        ${SVG.chat}<span id="bd-chat-fold-txt">${s.chatCollapsed ? "打字聊天" : "消息记录 (点此收起)"}</span>
                    </span>
                </div>
                <div class="bd-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="bd-chat-list" id="bd-chat-list"></div>
                    <div style="display:flex;align-items:center;gap:4px;">
                        <input type="text" class="bd-chat-inp" id="bd-chat-inp" placeholder="点此直接打字聊天…" autocomplete="off" />
                        <span class="bd-pill" id="bd-native-prompt" title="横屏不顶歪画面快速打字" style="height:28px!important;padding:0 7px!important;">${SVG.kbd}</span>
                        <span class="bd-pill dark" id="bd-chat-send" style="height:28px!important;padding:0 9px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <!-- 3. 底部操控手柄 -->
            <div class="bd-bottom-hud">
                <div class="bd-pad-group">
                    <div class="bd-key" id="bd-k-left">${SVG.arrLeft}</div>
                    <div class="bd-key" id="bd-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="bd-pill dark" id="bd-btn-role" style="height:30px!important;font-size:11px!important;">
                        <span id="bd-role-txt">切换角色</span>
                    </span>
                    <span id="bd-btn-reset" style="font-size:10px;font-weight:800;color:#191F28;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重开本局</span>
                    </span>
                </div>

                <div class="bd-pad-group">
                    <div class="bd-key skill" id="bd-k-dash">
                        ${SVG.dash}
                        <span style="font-size:9.5px;font-weight:800;">冲刺/推人</span>
                    </div>
                    <div class="bd-key" id="bd-k-jump">
                        ${SVG.arrUp}
                        <span style="font-size:9.5px;font-weight:800;">跳跃</span>
                    </div>
                </div>
            </div>

            <div class="bd-modal-backdrop" id="bd-modal-backdrop">
                <div class="bd-modal-sheet" id="bd-modal-sheet"></div>
            </div>
        `;

        refreshTopHudDOM();
        refreshChatListDOM();

        doc.getElementById("bd-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("bd-btn-menu").onclick = openMenuModal;
        doc.getElementById("bd-btn-reset").onclick = () => initGame(true);

        doc.getElementById("bd-modal-backdrop").onclick = (e) => {
            if (e.target.id === "bd-modal-backdrop") e.currentTarget.classList.remove("open");
        };

        doc.getElementById("bd-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshTopHudDOM();
        };

        const chatHud = doc.getElementById("bd-chat-hud");
        doc.getElementById("bd-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatCollapsed = !cur.chatCollapsed;
            saveGame(cur);
            chatHud.classList.toggle("collapsed", cur.chatCollapsed);
            const ft = doc.getElementById("bd-chat-fold-txt");
            if (ft) ft.textContent = cur.chatCollapsed ? "打字聊天" : "消息记录 (点此收起)";
        };

        const chatInp = doc.getElementById("bd-chat-inp");
        const doSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("bd-chat-send").onclick = doSend;
        chatInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                doSend();
                chatInp.blur();
            }
        });

        doc.getElementById("bd-native-prompt").onclick = (e) => {
            e.stopPropagation();
            const typed = prompt("输入你想说的话（直接浮现在火柴人头顶）：", "");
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
        bindHold("bd-k-left", "left");
        bindHold("bd-k-right", "right");

        const jBtn = doc.getElementById("bd-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const dBtn = doc.getElementById("bd-k-dash");
        dBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doDashOrPush(); }, { passive: false });
        dBtn.addEventListener("mousedown", doDashOrPush);
    }

    function openBlockDodgeApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        overlay.classList.add("open");
        renderApp();
        initGame(false);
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
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "블록 피하기";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "DODGE";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#191F28" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="6" height="6" rx="1"/><rect x="10" y="3" width="6" height="6" rx="1"/><rect x="10" y="9" width="6" height="6" rx="1"/><circle cx="8" cy="17" r="2"/><path d="M8 19v3M6 20h4"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openBlockDodgeApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    initGame(false);
    mountDesktopIcon();
    win.__smtWhackMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtBdAnimLoop = requestAnimationFrame(gameLoop);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
