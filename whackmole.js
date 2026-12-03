// ==========================================================================
// 🔨🕳️🖤🤍 【Sumoul 独立联机大作：《双人联机打地鼠 · 谁是小地鼠 (두더지 대결 · Whack-A-Partner)》v1.0】
// 📌 用法：这是一整份 100% 完整闭合的独立代码！可保存为独立 JS 或替换你闲置的游戏脚本，自动在 Sumoul 手机壳桌面生成「打地鼠」图标！
// 核心亮点：
// 1. 【真人当地鼠 vs 真人拿锤子 (双机毫秒级实时联机)】：
//    ▫ 当地鼠：点击 9 个洞自由钻出偷吃芝士、缩回地底、往其他洞塞【替身炸弹】骗对方砸、戴【铁锅头盔】挡锤子！被打倒(扣光3格血)就输了！
//    ▫ 拿锤子：看破假身，预判真地鼠冒头瞬间一锤敲晕！敲倒对方 3 次即获胜！
// 2. 【韩国 Toss 极简黑白灰高定 UI + 0 Emoji 全高定线性 SVG + 1080P 超清字 + 真实自由打字聊天 + 支持显示对方真实头像】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_whackmole_v1";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_whack1_room_";
    const MY_CLIENT_ID = "wk_" + Math.random().toString(36).slice(2, 8);

    // 清理旧实例与定时器
    if (win.__smtWhackMqtt) { try { win.__smtWhackMqtt.end(true); } catch (e) {} }
    if (win.__smtWhackLoop) clearInterval(win.__smtWhackLoop);
    if (win.__smtWhackMountTimer) clearInterval(win.__smtWhackMountTimer);
    if (win.__smtWhackHbTimer) clearInterval(win.__smtWhackHbTimer);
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
    // ✒️ 核心1：韩国 Toss 极细高定线性 SVG 图标库 (全界面 0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        hammer: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></svg>`,
        shield: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
        bomb: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="13" r="9"/><path d="M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95"/><path d="m22 2-1.5 1.5"/></svg>`,
        heartFull: `<svg viewBox="0 0 24 24" width="14" height="14" fill="#191F28" stroke="#191F28" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        heartEmpty: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#B0B8C1" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`
    };

    // 精绘矢量软萌小地鼠 SVG（正常探头 / 戴防弹铁锅盔 / 替身假人炸弹 / 被锤扁晕倒）
    function getMoleIllustrationSvg(state = "up", nameText = "地鼠") {
        if (state === "bomb") {
            // 替身炸弹假地鼠（带滋滋冒火花的引线）
            return `
                <svg viewBox="0 0 80 80" width="100%" height="100%">
                    <path d="M40 16 Q48 4 58 10" fill="none" stroke="#191F28" stroke-width="2.8" stroke-linecap="round"/>
                    <polygon points="58,4 61,9 66,10 61,13 59,18 56,13 51,11 56,9" fill="#191F28"/>
                    <path d="M20 72 C18 42, 62 42, 60 72 Z" fill="#333D4B" stroke="#191F28" stroke-width="2.8"/>
                    <line x1="30" y1="48" x2="36" y2="54" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
                    <line x1="36" y1="48" x2="30" y2="54" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
                    <line x1="44" y1="48" x2="50" y2="54" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
                    <line x1="50" y1="48" x2="44" y2="54" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
                    <rect x="34" y="59" width="12" height="5" rx="2" fill="#FFFFFF"/>
                </svg>
            `;
        }

        const isShield = state === "shield";
        const isDizzy = state === "dizzy";

        return `
            <svg viewBox="0 0 80 80" width="100%" height="100%">
                <!-- 圆耳朵 -->
                <circle cx="22" cy="34" r="7" fill="#FFFFFF" stroke="#191F28" stroke-width="2.6"/>
                <circle cx="58" cy="34" r="7" fill="#FFFFFF" stroke="#191F28" stroke-width="2.6"/>
                <!-- 糯米团子地鼠身体 -->
                <path d="M18 74 C16 32, 64 32, 62 74 Z" fill="#FFFFFF" stroke="#191F28" stroke-width="2.8" stroke-linejoin="round"/>
                <!-- 腮红 -->
                <ellipse cx="26" cy="54" rx="4" ry="2.2" fill="#D1D6DB"/>
                <ellipse cx="54" cy="54" rx="4" ry="2.2" fill="#D1D6DB"/>
                ${isDizzy ? `
                    <!-- 被锤晕的圈圈叉叉眼 + 头顶冒星星 -->
                    <path d="M27 46 L33 52 M33 46 L27 52" stroke="#191F28" stroke-width="2.5" stroke-linecap="round"/>
                    <path d="M47 46 L53 52 M53 46 L47 52" stroke="#191F28" stroke-width="2.5" stroke-linecap="round"/>
                    <ellipse cx="40" cy="60" rx="4" ry="5" fill="#191F28"/>
                    <ellipse cx="40" cy="20" rx="16" ry="5" fill="none" stroke="#191F28" stroke-width="2" stroke-dasharray="4 3"/>
                ` : `
                    <!-- 水灵黑豆眼与大门牙 -->
                    <circle cx="31" cy="49" r="3" fill="#191F28"/>
                    <circle cx="30" cy="48" r="1" fill="#FFFFFF"/>
                    <circle cx="49" cy="49" r="3" fill="#191F28"/>
                    <circle cx="48" cy="48" r="1" fill="#FFFFFF"/>
                    <ellipse cx="40" cy="53" rx="3" ry="2" fill="#191F28"/>
                    <rect x="37" y="56" width="6" height="5" rx="1.5" fill="#FFFFFF" stroke="#191F28" stroke-width="1.8"/>
                `}
                ${isShield ? `
                    <!-- 防弹铁锅头盔 -->
                    <path d="M15 42 C15 20, 65 20, 65 42 Z" fill="#333D4B" stroke="#191F28" stroke-width="2.6"/>
                    <rect x="36" y="18" width="8" height="5" rx="2" fill="#191F28"/>
                ` : ""}
                <!-- 捧在胸前偷吃的芝士块 -->
                <polygon points="32,66 48,62 46,73 32,73" fill="#E5E8EB" stroke="#191F28" stroke-width="2" stroke-linejoin="round"/>
            </svg>
        `;
    }

    function loadSave() {
        let rCode = "0520", mName = "我", fName = "好友";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
            if (ls.savedFriendProfile?.name) fName = ls.savedFriendProfile.name;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            myName: mName,
            friendName: fName,
            myRole: "MOLE", // 'MOLE' (我当地鼠钻洞，对方拿锤子打我) | 'HAMMER' (我拿锤子打对方地鼠)
            myWins: 0,
            friendWins: 0,
            chatCollapsed: true,
            chatMsgs: [{ sender: "SYS", text: "一局45秒：地鼠被打中3次即败，偷满100%芝士即胜！" }]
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
    // 🖤🤍 核心2：韩国 Toss 纯正黑白灰 UI 样式 (0 Emoji · 超清字体 · 丝滑出锤动效)
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-wk-css";
    st.textContent = `
        @keyframes wkPopUp { 0% { transform: translateY(70%) scale(0.8); opacity: 0; } 100% { transform: translateY(0) scale(1); opacity: 1; } }
        @keyframes wkHammerHit { 0% { transform: rotate(25deg) scale(1.2); opacity: 1; } 50% { transform: rotate(-45deg) scale(1); opacity: 1; } 100% { transform: rotate(0deg) scale(0.8); opacity: 0; } }
        @keyframes wkShake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }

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
        #st-wk-toast.show { display: flex !important; }

        #st-wk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #F2F4F7 !important; color: #191F28 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-wk-overlay.open { display: flex !important; }

        /* 1. 顶部安全区导航栏 */
        #st-wk-overlay .wk-header {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-bottom: 1px solid #E5E8EB !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 16px 10px 16px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-wk-overlay .wk-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: #F2F4F7 !important; border: 1px solid #D1D6DB !important; color: #191F28 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-wk-overlay .wk-pill.dark {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }
        #st-wk-overlay .wk-pill:active { transform: scale(0.95) !important; }

        /* 2. 中间对战计分板 + 3×3 九宫格地洞舞台 */
        #st-wk-overlay .wk-body {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important; max-width: 480px !important;
            margin: 0 auto !important; padding: 12px 16px !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important; gap: 10px !important;
        }

        /* 顶部实时对抗状态卡（地鼠血量 3颗心 + 偷吃芝士进度条 + 倒计时） */
        #st-wk-overlay .wk-status-card {
            background: #FFFFFF !important; border: 1.5px solid #E5E8EB !important; border-radius: 20px !important;
            padding: 12px 14px !important; display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-wk-overlay .wk-bar-track {
            width: 100% !important; height: 10px !important; background: #F2F4F7 !important;
            border-radius: 999px !important; overflow: hidden !important; border: 1px solid #D1D6DB !important;
        }
        #st-wk-overlay .wk-bar-fill {
            height: 100% !important; background: #191F28 !important; border-radius: 999px !important;
            transition: width 0.15s ease !important;
        }

        /* 🕳️ 3×3 九宫格地洞矩阵 */
        #st-wk-overlay .wk-grid {
            flex: 1 1 0% !important; min-height: 0 !important;
            display: grid !important; grid-template-columns: repeat(3, 1fr) !important; grid-template-rows: repeat(3, 1fr) !important;
            gap: 10px !important;
        }
        #st-wk-overlay .wk-hole-cell {
            position: relative !important; background: #FFFFFF !important;
            border: 1.8px solid #D1D6DB !important; border-radius: 22px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: flex-end !important;
            padding-bottom: 10px !important; overflow: hidden !important; cursor: pointer !important;
        }
        #st-wk-overlay .wk-hole-cell:active { background: #F7F8FA !important; }
        #st-wk-overlay .wk-hole-cell.shake-hit { animation: wkShake 0.25s ease !important; border-color: #191F28 !important; }

        /* 黑色椭圆地洞口 */
        #st-wk-overlay .wk-pit {
            width: 74% !important; height: 22px !important; border-radius: 50% !important;
            background: #191F28 !important; border: 2px solid #333D4B !important;
            position: relative !important; z-index: 2 !important;
        }
        /* 从洞里钻出来的地鼠容器 */
        #st-wk-overlay .wk-mole-sprite {
            position: absolute !important; bottom: 14px !important; width: 68px !important; height: 68px !important;
            z-index: 3 !important; pointer-events: none !important;
            animation: wkPopUp 0.14s ease-out forwards !important;
        }
        /* 落锤打击特效 */
        #st-wk-overlay .wk-hammer-fx {
            position: absolute !important; top: 8px !important; right: 12px !important;
            width: 42px !important; height: 42px !important; color: #191F28 !important;
            z-index: 5 !important; pointer-events: none !important;
            animation: wkHammerHit 0.28s ease-out forwards !important;
        }

        /* 3. 底部心机技能栏 + 身份切换台 */
        #st-wk-overlay .wk-footer {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-top: 1px solid #E5E8EB !important;
            padding: 10px 16px calc(14px + env(safe-area-inset-bottom, 6px)) 16px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-wk-overlay .wk-skill-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-wk-overlay .wk-skill-btn {
            flex: 1 !important; height: 42px !important; border-radius: 14px !important;
            background: #F2F4F7 !important; border: 1.5px solid #D1D6DB !important; color: #191F28 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important;
        }
        #st-wk-overlay .wk-skill-btn.on {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }

        /* 右下角真实自由打字聊天悬浮窗 */
        #st-wk-overlay .wk-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(118px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 40 !important; width: min(64vw, 248px) !important;
            background: rgba(255, 255, 255, 0.96) !important;
            border: 1.8px solid #191F28 !important; border-radius: 16px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-wk-overlay .wk-chat-hud.collapsed {
            width: auto !important; height: 30px !important; padding: 0 12px !important;
            border-radius: 999px !important; background: #191F28 !important; justify-content: center !important;
        }
        #st-wk-overlay .wk-chat-hud.collapsed .wk-chat-body { display: none !important; }
        #st-wk-overlay .wk-chat-hud.collapsed #wk-toggle-chat span { color: #FFFFFF !important; font-size: 10.5px !important; }
        #st-wk-overlay .wk-chat-list {
            max-height: 68px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important; font-size: 10.5px !important;
        }
        #st-wk-overlay .wk-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 28px !important;
            background: #F2F4F7 !important; border: 1px solid #D1D6DB !important; border-radius: 8px !important;
            padding: 0 8px !important; font-size: 11.5px !important; font-weight: 700 !important; color: #191F28 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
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
    // ⚙️ 核心3：双人实时非对称打地鼠状态机 (真人地鼠钻洞 vs 真人猎人落锤 + 智能AI陪练)
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false;

    // 局内实时状态
    let gameState = {
        running: true,
        timeLeft: 45,          // 每局 45 秒
        moleHp: 3,             // 地鼠有 3 颗心，被打倒 3 次即输！
        cheesePct: 0,          // 地鼠钻出洞外时每秒偷吃芝士，满 100% 地鼠获胜！
        activeHole: -1,        // 当前真地鼠所在的洞口 (0~8，-1表示缩在地底安全状态)
        bombHole: -1,          // 地鼠放了替身炸弹的洞口 (0~8)
        moleShieldUntil: 0,    // 地鼠铁锅头盔无敌截止时间
        moleDizzyUntil: 0,     // 地鼠被锤晕硬直截止时间
        hammerStunUntil: 0,    // 猎人砸中炸弹被震晕截止时间
        placingBombMode: false,// 地鼠当前点击下一个洞是否为塞炸弹
        lastHitHole: -1,
        lastHitTime: 0,
        lastBubble: "",
        lastBubbleUntil: 0
    };

    function resetRound(broadcast = false) {
        gameState.running = true;
        gameState.timeLeft = 45;
        gameState.moleHp = 3;
        gameState.cheesePct = 0;
        gameState.activeHole = -1;
        gameState.bombHole = -1;
        gameState.moleShieldUntil = 0;
        gameState.moleDizzyUntil = 0;
        gameState.hammerStunUntil = 0;
        gameState.placingBombMode = false;
        refreshBoardDOM();

        if (broadcast) {
            publish({ type: "NEW_ROUND" });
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
                clientId: "sumoul_wk_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtWhackMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", name: cur.myName, role: cur.myRole });
                        refreshBoardDOM();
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
                    if (data.name) { cur.friendName = data.name; saveGame(cur); }

                    if (data.type === "JOIN") {
                        // 如果对方当了地鼠，我自动变成拿锤猎人（反之亦然，保证一人当地鼠一人打！）
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "MOLE" ? "HAMMER" : "MOLE";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", name: cur.myName, role: cur.myRole });
                        showToast(`好友「${cur.friendName}」已连线！${cur.myRole === "MOLE" ? "你当地鼠钻洞，小心TA的锤子！" : "TA当地鼠，快拿锤子敲TA！"}`);
                        resetRound(false);
                    } else if (data.type === "ACK") {
                        refreshBoardDOM();
                    } else if (data.type === "SWAP_ROLE") {
                        cur.myRole = data.theirNewRole === "MOLE" ? "HAMMER" : "MOLE";
                        saveGame(cur);
                        showToast(`双方已互换身份！现在由你扮演：${cur.myRole === "MOLE" ? "小地鼠" : "持锤猎人"}`);
                        resetRound(false);
                    } else if (data.type === "MOLE_MOVE") {
                        // 对方（真地鼠）钻出了某个洞或放了炸弹！
                        gameState.activeHole = data.activeHole;
                        gameState.bombHole = data.bombHole;
                        gameState.moleShieldUntil = data.shieldUntil || 0;
                        gameState.cheesePct = data.cheesePct || gameState.cheesePct;
                        refreshBoardDOM();
                    } else if (data.type === "HAMMER_STRIKE") {
                        // 对方（持锤猎人）一锤子砸向了 holeIdx 号洞！
                        handleHammerStrikeOnHole(data.holeIdx, false);
                    } else if (data.type === "NEW_ROUND") {
                        resetRound(false);
                        showToast("新一局打地鼠对决开始！");
                    } else if (data.type === "CHAT" && data.text) {
                        gameState.lastBubble = `${data.name || cur.friendName}: ${data.text}`;
                        gameState.lastBubbleUntil = Date.now() + 4500;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", name: data.name || cur.friendName, text: data.text });
                        saveGame(cur);
                        refreshChatListDOM();
                        refreshBoardDOM();
                    }
                } catch (e) {}
            });

            win.__smtWhackHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) publish({ type: "HB", name: loadSave().myName });
            }, 3500);
        } catch (e) {}
    }

    // 处理猎人一锤子砸向某个地洞的判定逻辑
    function handleHammerStrikeOnHole(holeIdx, isLocalClick) {
        if (!gameState.running) return;
        const now = Date.now();
        if (now < gameState.hammerStunUntil) {
            if (isLocalClick) showToast("锤子被炸弹震麻中，请稍候！");
            return;
        }

        gameState.lastHitHole = holeIdx;
        gameState.lastHitTime = now;

        if (isLocalClick) {
            publish({ type: "HAMMER_STRIKE", holeIdx });
        }

        // 1. 检查是否砸中了地鼠塞的【替身炸弹】！
        if (holeIdx === gameState.bombHole) {
            gameState.bombHole = -1;
            gameState.hammerStunUntil = now + 2400;
            showToast("BOOM！砸中了地鼠放的【替身假人炸弹】，锤子麻痹 2.4 秒！");
            refreshBoardDOM();
            return;
        }

        // 2. 检查是否砸中了正在该洞口探头的【真地鼠】！
        if (holeIdx === gameState.activeHole) {
            if (now < gameState.moleShieldUntil) {
                gameState.moleShieldUntil = 0;
                showToast("铛！！地鼠戴着【防弹铁锅盔】挡住了这一锤！");
            } else {
                // 结结实实砸中真地鼠！扣 1 颗心！
                gameState.moleHp = Math.max(0, gameState.moleHp - 1);
                gameState.moleDizzyUntil = now + 900;
                showToast(`暴击命中！！地鼠被打晕，剩余生命 ${gameState.moleHp}/3`);

                if (gameState.moleHp <= 0) {
                    finishRound("HAMMER", "地鼠被彻底打倒晕厥！持锤猎人大获全胜！");
                    return;
                }
            }
        }
        refreshBoardDOM();
    }

    function finishRound(winnerRole, reasonMsg) {
        if (!gameState.running) return;
        gameState.running = false;
        const s = loadSave();
        if (s.myRole === winnerRole) s.myWins = (s.myWins || 0) + 1;
        else s.friendWins = (s.friendWins || 0) + 1;
        saveGame(s);
        showToast(reasonMsg);
        refreshBoardDOM();
    }

    // 每 200ms 步进一次：计算地鼠偷吃芝士进度、倒计时与单机智能 AI 陪练
    function stepGameTick() {
        if (!overlay.classList.contains("open") || !gameState.running) return;
        const now = Date.now();
        const s = loadSave();

        // 1. 如果地鼠正从洞口探出头且没被砸晕，持续偷吃芝士 (+3.2% / 0.2秒)！
        if (gameState.activeHole !== -1 && now >= gameState.moleDizzyUntil) {
            gameState.cheesePct = Math.min(100, +(gameState.cheesePct + 2.8).toFixed(1));
            if (gameState.cheesePct >= 100) {
                finishRound("MOLE", "地鼠偷吃光了 100% 芝士且未被击倒！小地鼠大获全胜！");
                return;
            }
        }

        // 被砸晕结束后自动缩回洞底保护自己
        if (gameState.moleDizzyUntil > 0 && now >= gameState.moleDizzyUntil) {
            gameState.moleDizzyUntil = 0;
            gameState.activeHole = -1;
        }

        // 2. 当好友暂未连线时，由高智商 AI 自动扮演你的对手，保证单人也能爽玩！
        if (!friendOnline) {
            if (s.myRole === "HAMMER") {
                // 我拿锤子 ➔ AI 扮演狡猾小地鼠随机钻洞偷芝士、放假身炸弹
                if (Math.random() < 0.28 && now >= gameState.moleDizzyUntil) {
                    if (gameState.activeHole === -1 || Math.random() < 0.45) {
                        gameState.activeHole = Math.floor(Math.random() * 9);
                        if (Math.random() < 0.25 && gameState.bombHole === -1) {
                            let bh = Math.floor(Math.random() * 9);
                            if (bh !== gameState.activeHole) gameState.bombHole = bh;
                        }
                    } else {
                        gameState.activeHole = -1;
                    }
                }
            } else {
                // 我当地鼠钻洞 ➔ AI 扮演猎人反应追击我钻出的洞！
                if (gameState.activeHole !== -1 && now >= gameState.hammerStunUntil && Math.random() < 0.24) {
                    // AI 有 75% 概率砸向真地鼠，25% 概率误砸旁边或炸弹
                    const target = (Math.random() < 0.72)
                        ? gameState.activeHole
                        : (gameState.bombHole !== -1 && Math.random() < 0.5 ? gameState.bombHole : Math.floor(Math.random() * 9));
                    handleHammerStrikeOnHole(target, false);
                }
            }
        }

        // 3. 每秒倒计时递减
        win.__wkTickCounter = (win.__wkTickCounter || 0) + 1;
        if (win.__wkTickCounter % 5 === 0) {
            gameState.timeLeft = Math.max(0, gameState.timeLeft - 1);
            if (gameState.timeLeft <= 0) {
                finishRound("MOLE", "45秒时间到！小地鼠成功存活未被击倒，地鼠获胜！");
                return;
            }
        }

        refreshBoardDOM();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：实时更新 9 宫格地洞与状态面板 DOM
    // ══════════════════════════════════════════════════════════════════════════
    function refreshBoardDOM() {
        const s = loadSave();
        const now = Date.now();
        const isMeMole = s.myRole === "MOLE";
        const molePlayerName = isMeMole ? `${s.myName}(我)` : s.friendName;
        const hammerPlayerName = isMeMole ? s.friendName : `${s.myName}(我)`;

        const roleBanner = doc.getElementById("wk-role-banner");
        if (roleBanner) {
            roleBanner.textContent = isMeMole
                ? `当前你是【小地鼠】：点击任意地洞钻出偷吃芝士，再次点击立刻缩回躲避锤子！`
                : `当前你是【持锤猎人】：紧盯 9 个地洞，趁「${s.friendName}」冒头瞬间一锤打倒TA！`;
        }

        const hpBox = doc.getElementById("wk-hp-box");
        if (hpBox) {
            hpBox.innerHTML = [1, 2, 3].map((i) => i <= gameState.moleHp ? SVG.heartFull : SVG.heartEmpty).join("");
        }

        const timeEl = doc.getElementById("wk-time-txt");
        if (timeEl) timeEl.textContent = `${gameState.timeLeft}s`;

        const cheeseFill = doc.getElementById("wk-cheese-fill");
        const cheeseTxt = doc.getElementById("wk-cheese-txt");
        if (cheeseFill) cheeseFill.style.width = `${gameState.cheesePct}%`;
        if (cheeseTxt) cheeseTxt.textContent = `地鼠偷吃芝士进度: ${Math.floor(gameState.cheesePct)}% (满100%地鼠胜)`;

        const scoreEl = doc.getElementById("wk-score-pill");
        if (scoreEl) scoreEl.textContent = `比分 ${s.myWins || 0} : ${s.friendWins || 0}`;

        const bubbleBar = doc.getElementById("wk-top-bubble");
        if (bubbleBar) {
            if (gameState.lastBubble && now < gameState.lastBubbleUntil) {
                bubbleBar.textContent = `💬 ${gameState.lastBubble}`;
                bubbleBar.style.display = "block";
            } else {
                bubbleBar.style.display = "none";
            }
        }

        // 渲染 9 个地洞内的地鼠、炸弹与锤击特效
        for (let i = 0; i < 9; i++) {
            const cell = doc.getElementById(`wk-hole-${i}`);
            if (!cell) continue;

            const isHitNow = (gameState.lastHitHole === i && now - gameState.lastHitTime < 280);
            cell.classList.toggle("shake-hit", isHitNow);

            let inner = `<div class="wk-pit"></div>`;
            if (gameState.activeHole === i) {
                const mState = now < gameState.moleDizzyUntil ? "dizzy" : (now < gameState.moleShieldUntil ? "shield" : "up");
                inner += `
                    <div class="wk-mole-sprite">
                        ${getMoleIllustrationSvg(mState, molePlayerName)}
                    </div>
                    <div style="position:absolute;top:6px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;color:#191F28;z-index:4;">
                        ${molePlayerName}
                    </div>
                `;
            } else if (gameState.bombHole === i) {
                inner += `
                    <div class="wk-mole-sprite">
                        ${getMoleIllustrationSvg("bomb")}
                    </div>
                    <div style="position:absolute;top:6px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;color:#4E5968;z-index:4;">
                        ${isMeMole ? "替身炸弹" : molePlayerName}
                    </div>
                `;
            }

            if (isHitNow) {
                inner += `<div class="wk-hammer-fx">${SVG.hammer}</div>`;
            }

            if (cell.__lastHtml !== inner) {
                cell.__lastHtml = inner;
                cell.innerHTML = inner;
            }
        }

        // 更新底部专属技能栏
        const skillRow = doc.getElementById("wk-skill-row");
        if (skillRow) {
            if (!gameState.running) {
                skillRow.innerHTML = `
                    <div class="wk-skill-btn on" id="wk-btn-restart" style="height:44px!important;font-size:13px!important;">
                        ${SVG.play}<span>再来一局 (点此重开)</span>
                    </div>
                `;
                const rb = doc.getElementById("wk-btn-restart");
                if (rb) rb.onclick = () => resetRound(true);
            } else if (isMeMole) {
                const expectedMode = "MOLE_SKILLS_" + (gameState.placingBombMode ? "1" : "0");
                if (skillRow.getAttribute("data-mode") !== expectedMode) {
                    skillRow.setAttribute("data-mode", expectedMode);
                    skillRow.innerHTML = `
                        <div class="wk-skill-btn ${gameState.placingBombMode ? "on" : ""}" id="wk-sk-bomb">
                            ${SVG.bomb}<span>${gameState.placingBombMode ? "点任意洞塞炸弹" : "塞替身炸弹"}</span>
                        </div>
                        <div class="wk-skill-btn" id="wk-sk-shield">
                            ${SVG.shield}<span>戴防弹铁锅(3秒)</span>
                        </div>
                        <div class="wk-skill-btn" id="wk-sk-hide">
                            <span>立刻缩回地底</span>
                        </div>
                    `;
                    doc.getElementById("wk-sk-bomb").onclick = () => {
                        gameState.placingBombMode = !gameState.placingBombMode;
                        refreshBoardDOM();
                    };
                    doc.getElementById("wk-sk-shield").onclick = () => {
                        gameState.moleShieldUntil = Date.now() + 3000;
                        publish({ type: "MOLE_MOVE", activeHole: gameState.activeHole, bombHole: gameState.bombHole, shieldUntil: gameState.moleShieldUntil, cheesePct: gameState.cheesePct });
                        showToast("已戴上【防弹铁锅盔】3 秒无敌！");
                        refreshBoardDOM();
                    };
                    doc.getElementById("wk-sk-hide").onclick = () => {
                        gameState.activeHole = -1;
                        publish({ type: "MOLE_MOVE", activeHole: -1, bombHole: gameState.bombHole, shieldUntil: gameState.moleShieldUntil, cheesePct: gameState.cheesePct });
                        refreshBoardDOM();
                    };
                }
            } else {
                if (skillRow.getAttribute("data-mode") !== "HAMMER_SKILLS") {
                    skillRow.setAttribute("data-mode", "HAMMER_SKILLS");
                    skillRow.innerHTML = `
                        <div class="wk-skill-btn on" style="pointer-events:none;">
                            ${SVG.hammer}<span>点击冒头的地鼠即可落锤敲击（注意避开带引线的替身炸弹！）</span>
                        </div>
                    `;
                }
            }
        }
    }

    function sendChatMessage(rawText) {
        const txt = String(rawText || "").trim();
        if (!txt) return;
        const s = loadSave();
        gameState.lastBubble = `${s.myName}: ${txt}`;
        gameState.lastBubbleUntil = Date.now() + 4500;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", name: s.myName, text: txt });
        if (s.chatMsgs.length > 35) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", name: s.myName, text: txt });
        refreshChatListDOM();
        refreshBoardDOM();
    }

    function refreshChatListDOM() {
        const listEl = doc.getElementById("wk-chat-list");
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

    function renderApp() {
        const s = loadSave();
        const holesHtml = Array.from({ length: 9 }, (_, idx) => `
            <div class="wk-hole-cell" id="wk-hole-${idx}" data-hidx="${idx}">
                <div class="wk-pit"></div>
            </div>
        `).join("");

        overlay.innerHTML = `
            <!-- 1. 顶部安全区导航栏 -->
            <div class="wk-header">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="wk-pill" id="wk-btn-exit">${SVG.back}<span>退出</span></span>
                    <span style="font-size:13px;font-weight:800;">双人打地鼠</span>
                    <span class="wk-pill" id="wk-score-pill">比分 ${s.myWins || 0} : ${s.friendWins || 0}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="wk-pill" id="wk-btn-swap">${SVG.swap}<span>互换身份</span></span>
                    <span class="wk-pill dark" id="wk-btn-room">房间 #${s.roomCode}</span>
                </div>
            </div>

            <!-- 2. 中间状态卡 + 3×3 九宫格地洞 -->
            <div class="wk-body">
                <div class="wk-status-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;">地鼠生命:</span>
                            <div id="wk-hp-box" style="display:inline-flex;align-items:center;gap:4px;"></div>
                        </div>
                        <span id="wk-time-txt" style="font-size:13px;font-weight:800;background:#F2F4F7;padding:2px 10px;border-radius:999px;border:1px solid #D1D6DB;">45s</span>
                    </div>

                    <div class="wk-bar-track">
                        <div class="wk-bar-fill" id="wk-cheese-fill" style="width:0%;"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span id="wk-cheese-txt" style="font-size:10.5px;font-weight:700;color:#4E5968;">地鼠偷吃芝士进度: 0%</span>
                        <span id="wk-btn-rename" style="font-size:10.5px;font-weight:800;color:#191F28;cursor:pointer;text-decoration:underline;">修改名字</span>
                    </div>
                    <div id="wk-role-banner" style="font-size:11px;font-weight:800;color:#191F28;background:#F2F4F7;padding:6px 10px;border-radius:10px;"></div>
                    <div id="wk-top-bubble" style="display:none;font-size:11.5px;font-weight:800;color:#FFFFFF;background:#191F28;padding:5px 12px;border-radius:999px;text-align:center;"></div>
                </div>

                <div class="wk-grid" id="wk-grid">
                    ${holesHtml}
                </div>
            </div>

            <!-- 3. 右下角真实自由打字聊天悬浮窗 -->
            <div class="wk-chat-hud ${s.chatCollapsed ? "collapsed" : ""}" id="wk-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="wk-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;">
                        ${SVG.chat}<span id="wk-chat-fold-txt">${s.chatCollapsed ? "打字聊天" : "消息记录 (收起)"}</span>
                    </span>
                </div>
                <div class="wk-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="wk-chat-list" id="wk-chat-list"></div>
                    <div style="display:flex;align-items:center;gap:4px;">
                        <input type="text" class="wk-chat-inp" id="wk-chat-inp" placeholder="点此真实打字挑衅对方…" autocomplete="off" />
                        <span class="wk-pill dark" id="wk-chat-send" style="height:28px!important;padding:0 9px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <!-- 4. 底部心机技能栏 -->
            <div class="wk-footer">
                <div class="wk-skill-row" id="wk-skill-row"></div>
            </div>
        `;

        refreshBoardDOM();
        refreshChatListDOM();

        doc.getElementById("wk-btn-exit").onclick = () => overlay.classList.remove("open");

        // 一键互换「我当地鼠」或「我拿锤子」
        doc.getElementById("wk-btn-swap").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "MOLE" ? "HAMMER" : "MOLE";
            saveGame(cur);
            publish({ type: "SWAP_ROLE", theirNewRole: cur.myRole });
            showToast(`已切换身份！现在由你扮演：${cur.myRole === "MOLE" ? "小地鼠 (钻洞偷芝士)" : "持锤猎人 (敲打地鼠)"}`);
            resetRound(false);
        };

        doc.getElementById("wk-btn-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号（一人当地鼠，一人拿锤子）：", loadSave().roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                showToast(`已进入打地鼠房间 #${r.trim()}`);
            }
        };

        doc.getElementById("wk-btn-rename").onclick = () => {
            const cur = loadSave();
            const n = prompt("输入你的专属昵称：", cur.myName || "我");
            if (n && n.trim()) {
                cur.myName = n.trim();
                saveGame(cur);
                publish({ type: "JOIN", name: cur.myName, role: cur.myRole });
                refreshBoardDOM();
            }
        };

        // 绑定 9 个地洞的点击事件（地鼠点击=钻出/缩回/塞炸弹；猎人点击=一锤砸下！）
        overlay.querySelectorAll("[data-hidx]").forEach((cell) => {
            cell.onclick = () => {
                if (!gameState.running) return;
                const hIdx = Number(cell.getAttribute("data-hidx"));
                const cur = loadSave();

                if (cur.myRole === "MOLE") {
                    if (Date.now() < gameState.moleDizzyUntil) {
                        showToast("正在被锤晕硬直中，暂时动不了！");
                        return;
                    }
                    if (gameState.placingBombMode) {
                        gameState.bombHole = hIdx;
                        gameState.placingBombMode = false;
                        showToast(`已在 ${hIdx + 1} 号洞布下【替身炸弹】！`);
                    } else {
                        // 点同一个洞立刻缩回地底，点别的洞立刻闪现钻出！
                        gameState.activeHole = (gameState.activeHole === hIdx) ? -1 : hIdx;
                    }
                    publish({
                        type: "MOLE_MOVE",
                        activeHole: gameState.activeHole,
                        bombHole: gameState.bombHole,
                        shieldUntil: gameState.moleShieldUntil,
                        cheesePct: gameState.cheesePct
                    });
                    refreshBoardDOM();
                } else {
                    // 我是持锤猎人：一锤砸向该洞！
                    handleHammerStrikeOnHole(hIdx, true);
                }
            };
        });

        // 绑定右下角真实打字聊天窗
        const chatHud = doc.getElementById("wk-chat-hud");
        doc.getElementById("wk-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatCollapsed = !cur.chatCollapsed;
            saveGame(cur);
            chatHud.classList.toggle("collapsed", cur.chatCollapsed);
            const ft = doc.getElementById("wk-chat-fold-txt");
            if (ft) ft.textContent = cur.chatCollapsed ? "打字聊天" : "消息记录 (收起)";
        };

        const chatInp = doc.getElementById("wk-chat-inp");
        const doSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("wk-chat-send").onclick = doSend;
        chatInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                doSend();
                chatInp.blur();
            }
        });
    }

    function openWhackApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        overlay.classList.add("open");
        renderApp();
        resetRound(false);
    }
    win.__smtOpenWhackApp = openWhackApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-whack")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-whack"; tile.setAttribute("data-app", "whack");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "打地鼠";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "두더지 대결";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "1V1";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#191F28" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><ellipse cx="15" cy="20" rx="6" ry="2"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openWhackApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtWhackMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtWhackLoop = setInterval(stepGameTick, 200);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
