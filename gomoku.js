// ==========================================================================
// 🏴🏳️ 【Sumoul 独立联机小游戏 ①：双人五子棋 (오목 · Gomoku Duo) v1.0】
// 风格：韩国 Toss / Kakao 全扁平 0 阴影纯白浅灰风 · 自动复用「一起听歌」房间号与双方真实头像
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_gomoku_duo_v1";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21";
    const TOPIC_PREFIX = "sumoul_gmk1_room_";
    const MY_ID = "gmk_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtGmkMqtt) { try { win.__smtGmkMqtt.end(true); } catch (e) {} }
    if (win.__smtGmkMountTimer) clearInterval(win.__smtGmkMountTimer);
    if (win.__smtGmkHbTimer) clearInterval(win.__smtGmkHbTimer);
    ["st-gmk-css", "st-gmk-overlay", "st-gmk-toast", "ab-app-gomoku"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    function makeSvgUri(s) { return "data:image/svg+xml;utf8," + encodeURIComponent(s.trim()); }
    const DEF_AVA_ME = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F2F4F7"/><circle cx="60" cy="46" r="22" fill="#8B95A1"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#8B95A1"/></svg>`);
    const DEF_AVA_FR = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F5F6F8"/><circle cx="60" cy="46" r="22" fill="#A6AEB8"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#A6AEB8"/></svg>`);

    const ICO = {
        back: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
        undo: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
        restart: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        appIcon: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#4E5968" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><circle cx="9" cy="9" r="2.2" fill="#4E5968"/><circle cx="15" cy="15" r="2.2" fill="#FFFFFF" stroke="#4E5968" stroke-width="1.5"/></svg>`
    };

    function ensureMqtt() {
        if (win.mqtt) return Promise.resolve(win.mqtt);
        const cdns = [
            "https://lf9-cdn-tos.bytecdntp.com/cdn/expire-1-M/mqtt/4.3.7/mqtt.min.js",
            "https://cdn.jsdelivr.net/npm/mqtt@4.3.7/dist/mqtt.min.js",
            "https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"
        ];
        return new Promise((resolve, reject) => {
            let i = 0;
            function next() {
                if (win.mqtt) return resolve(win.mqtt);
                if (i >= cdns.length) return reject(new Error("timeout"));
                const s = doc.createElement("script"); s.src = cdns[i++];
                s.onload = () => win.mqtt ? resolve(win.mqtt) : next(); s.onerror = next;
                doc.head.appendChild(s);
            }
            next();
        });
    }

    function loadCfg() {
        let lsRoom = "0520", lsName = "我", lsAva = "", lsFriend = null;
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) lsRoom = ls.roomCode;
            if (ls.neteaseUser?.nickname) lsName = ls.neteaseUser.nickname;
            if (ls.customAvatar) lsAva = ls.customAvatar;
            if (ls.savedFriendProfile) lsFriend = ls.savedFriendProfile;
        } catch (e) {}

        const def = {
            roomCode: lsRoom,
            myName: lsName,
            myAva: lsAva,
            friend: lsFriend || { name: "好友", ava: DEF_AVA_FR },
            myScore: 0,
            friendScore: 0,
            myColor: 1 // 1: 我执黑先行 | 2: 我执白后行
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (lsRoom) s.roomCode = lsRoom;
            if (lsName && lsName !== "我") s.myName = lsName;
            if (lsAva) s.myAva = lsAva;
            if (lsFriend && lsFriend.ava && !lsFriend.ava.startsWith("data:image/svg+xml")) s.friend = lsFriend;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    function getMyProfile(forNet = false) {
        const c = loadCfg();
        let uhd = "";
        try { uhd = localStorage.getItem(LOCAL_HD_AVA_KEY) || ""; } catch (e) {}
        const ava = (!forNet && uhd) ? uhd : (c.myAva || DEF_AVA_ME);
        return { name: c.myName || "我", ava: (forNet && ava.length > 30000) ? DEF_AVA_ME : ava };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 韩国 Toss / Kakao 0阴影极简白灰 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-gmk-css";
    st.textContent = `
        @keyframes gmkFadeIn { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-gmk-overlay, #st-gmk-overlay *, #st-gmk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important; user-select: none !important;
        }

        #st-gmk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important;
            top: max(18px, env(safe-area-inset-top, 18px)) !important; margin: 0 auto !important;
            z-index: 2147483647 !important; width: min(90vw, 340px) !important;
            background: #2C3440 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 16px !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-gmk-toast.show { display: flex !important; animation: gmkFadeIn 0.16s ease forwards !important; }

        #st-gmk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(240, 242, 245, 0.78) !important;
            backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(36px, env(safe-area-inset-top, 36px)) !important;
        }
        #st-gmk-overlay.open { display: flex !important; }

        #st-gmk-overlay .gmk-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            background: #FFFFFF !important; color: #262C36 !important;
            border-radius: 26px 26px 0 0 !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important;
            overflow: hidden !important;
        }
        @media screen and (min-width: 600px) {
            #st-gmk-overlay { align-items: center !important; padding-top: 0 !important; }
            #st-gmk-overlay .gmk-app { height: min(820px, 90vh) !important; border-radius: 28px !important; border: 1px solid #EDF0F5 !important; }
        }

        /* 1. 顶栏 */
        #st-gmk-overlay .gmk-header {
            flex: 0 0 auto !important; padding: 12px 18px !important;
            border-bottom: 1px solid #F2F4F7 !important;
            display: grid !important; grid-template-columns: 76px 1fr 76px !important; align-items: center !important;
        }
        #st-gmk-overlay .gmk-pill-btn {
            height: 30px !important; width: fit-content !important; padding: 0 12px !important;
            border-radius: 999px !important; background: #F4F5F8 !important; color: #3B424F !important;
            font-size: 11.5px !important; font-weight: 600 !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important; cursor: pointer !important; border: none !important;
        }
        #st-gmk-overlay .gmk-pill-btn:active { background: #E6E9EF !important; }

        /* 2. 主体内容区 */
        #st-gmk-overlay .gmk-body {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 14px 18px !important; display: flex !important; flex-direction: column !important;
            justify-content: space-between !important; gap: 12px !important;
        }

        /* 双方对战选手席卡片 */
        #st-gmk-overlay .gmk-players-card {
            background: #F6F7FA !important; border-radius: 20px !important; padding: 12px 16px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
        }
        #st-gmk-overlay .gmk-p-side {
            display: flex !important; align-items: center !important; gap: 9px !important; min-width: 0 !important; flex: 1 !important;
        }
        #st-gmk-overlay .gmk-ava-wrap {
            position: relative !important; width: 42px !important; height: 42px !important; flex-shrink: 0 !important;
        }
        #st-gmk-overlay .gmk-ava {
            width: 42px !important; height: 42px !important; border-radius: 50% !important;
            object-fit: cover !important; background: #EDF0F5 !important; border: 2px solid #FFFFFF !important; display: block !important;
        }
        #st-gmk-overlay .gmk-ava.turn-on {
            border-color: #34C78A !important;
        }
        /* 棋子颜色小角标 */
        #st-gmk-overlay .gmk-stone-badge {
            position: absolute !important; right: -2px !important; bottom: -2px !important;
            width: 16px !important; height: 16px !important; border-radius: 50% !important;
            border: 1.5px solid #FFFFFF !important;
        }
        #st-gmk-overlay .gmk-stone-badge.black { background: #2C3440 !important; }
        #st-gmk-overlay .gmk-stone-badge.white { background: #FFFFFF !important; border: 1.5px solid #9AA3AE !important; }

        /* 3. 中央 1:1 极简高定五子棋盘 */
        #st-gmk-overlay .gmk-board-wrap {
            width: 100% !important; aspect-ratio: 1 / 1 !important;
            max-width: 386px !important; margin: 0 auto !important;
            background: #F7F8FA !important; border: 1.5px solid #EBEEF2 !important;
            border-radius: 20px !important; padding: 8px !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            position: relative !important;
        }
        #st-gmk-overlay canvas#gmk-cvs {
            width: 100% !important; height: 100% !important; display: block !important;
            cursor: pointer !important; touch-action: manipulation !important;
        }

        /* 棋盘操作工具栏 */
        #st-gmk-overlay .gmk-actions-row {
            display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 8px !important;
        }
        #st-gmk-overlay .gmk-act-btn {
            height: 36px !important; border-radius: 12px !important;
            background: #F6F7FA !important; color: #3B424F !important;
            font-size: 12px !important; font-weight: 700 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; border: none !important;
        }
        #st-gmk-overlay .gmk-act-btn:active { background: #E8EBF0 !important; }

        /* 4. 底部快捷气泡对话栏 */
        #st-gmk-overlay .gmk-footer {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-top: 1px solid #F2F4F7 !important;
            padding: 8px 16px calc(10px + env(safe-area-inset-bottom, 6px)) 16px !important;
            display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-gmk-overlay .gmk-q-chip {
            padding: 4px 11px !important; border-radius: 999px !important;
            background: #F5F6F9 !important; color: #4E5968 !important;
            font-size: 11px !important; font-weight: 600 !important; white-space: nowrap !important; cursor: pointer !important;
        }
        #st-gmk-overlay .gmk-q-chip:active { background: #3B424F !important; color: #FFFFFF !important; }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-gmk-toast";
    doc.body.appendChild(toastEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-gmk-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎯 核心1：15×15 五子棋规则引擎 (胜负判定 + 五子连珠高光连线 + 悔棋栈)
    // ══════════════════════════════════════════════════════════════════════════
    const SIZE = 15;
    let board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0)); // 0:空 | 1:黑 | 2:白
    let moveHistory = []; // [{ r, c, color }]
    let currentTurn = 1;  // 1:黑棋回合 | 2:白棋回合
    let winner = 0;       // 0:未分胜负 | 1:黑胜 | 2:白胜
    let winLine = null;   // [{r,c}, {r,c}] 五子连线首尾坐标
    let lastChatMsg = "点击棋盘交叉点即可落子 · 五子连珠获胜";

    function resetBoard(keepColor = true) {
        board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
        moveHistory = [];
        currentTurn = 1;
        winner = 0;
        winLine = null;
        if (!keepColor) {
            const c = loadCfg();
            c.myColor = c.myColor === 1 ? 2 : 1;
            saveCfg(c);
        }
        drawBoardCanvas();
        updateHeaderStatus();
    }

    function checkWinAt(r, c, color) {
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (const [dr, dc] of dirs) {
            let count = 1;
            let r1 = r, c1 = c, r2 = r, c2 = c;
            for (let step = 1; step < 5; step++) {
                const nr = r - dr * step, nc = c - dc * step;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === color) {
                    count++; r1 = nr; c1 = nc;
                } else break;
            }
            for (let step = 1; step < 5; step++) {
                const nr = r + dr * step, nc = c + dc * step;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === color) {
                    count++; r2 = nr; c2 = nc;
                } else break;
            }
            if (count >= 5) {
                return [{ r: r1, c: c1 }, { r: r2, c: c2 }];
            }
        }
        return null;
    }

    function placeStone(r, c, color, isFromRemote = false) {
        if (winner !== 0 || board[r][c] !== 0) return false;
        board[r][c] = color;
        moveHistory.push({ r, c, color });

        const wLine = checkWinAt(r, c, color);
        if (wLine) {
            winner = color;
            winLine = wLine;
            const cfg = loadCfg();
            if (color === cfg.myColor) {
                cfg.myScore = (cfg.myScore || 0) + 1;
                showToast("🎉 恭喜！你五子连珠赢下了这一局！");
            } else {
                cfg.friendScore = (cfg.friendScore || 0) + 1;
                showToast(`👏 ${cfg.friend.name} 五子连珠获胜！`);
            }
            saveCfg(cfg);
        } else {
            currentTurn = color === 1 ? 2 : 1;
        }

        drawBoardCanvas();
        updateHeaderStatus();

        if (!isFromRemote) {
            publish({ type: "MOVE", r, c, color, profile: getMyProfile(true) });
        }
        return true;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心2：韩国高定冷白棋盘与双色棋子 Canvas 渲染器
    // ══════════════════════════════════════════════════════════════════════════
    function drawBoardCanvas() {
        const cvs = doc.getElementById("gmk-cvs");
        if (!cvs) return;
        const dpr = win.devicePixelRatio || 2;
        const rect = cvs.getBoundingClientRect();
        if (rect.width === 0) return;

        cvs.width = rect.width * dpr;
        cvs.height = rect.height * dpr;
        const ctx = cvs.getContext("2d");
        ctx.scale(dpr, dpr);

        const W = rect.width, H = rect.height;
        const pad = 20;
        const cell = (W - pad * 2) / (SIZE - 1);

        ctx.clearRect(0, 0, W, H);

        // 1. 绘制 15×15 极细冷灰经纬网格线 (#DDE2EA)
        ctx.strokeStyle = "#DDE2EA";
        ctx.lineWidth = 1;
        for (let i = 0; i < SIZE; i++) {
            const pos = pad + i * cell;
            ctx.beginPath(); ctx.moveTo(pad, pos); ctx.lineTo(W - pad, pos); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(pos, pad); ctx.lineTo(pos, H - pad); ctx.stroke();
        }

        // 2. 绘制天元与四星位小圆点 (3, 7, 11)
        const stars = [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]];
        ctx.fillStyle = "#B0B8C4";
        stars.forEach(([sr, sc]) => {
            ctx.beginPath();
            ctx.arc(pad + sc * cell, pad + sr * cell, 2.6, 0, Math.PI * 2);
            ctx.fill();
        });

        // 3. 绘制所有已落下的黑白棋子
        const radius = cell * 0.43;
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                const v = board[r][c];
                if (v === 0) continue;
                const cx = pad + c * cell, cy = pad + r * cell;

                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                if (v === 1) {
                    // 黑子：韩国 Toss 深雾炭灰 (#2C3440)
                    ctx.fillStyle = "#2C3440";
                    ctx.fill();
                    // 右上角微高光点
                    ctx.beginPath();
                    ctx.arc(cx - radius * 0.28, cy - radius * 0.28, radius * 0.16, 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(255,255,255,0.28)";
                    ctx.fill();
                } else {
                    // 白子：纯白瓷底 (#FFFFFF) + 1.5px 柔和冷灰边 (#B8C0CC)
                    ctx.fillStyle = "#FFFFFF";
                    ctx.fill();
                    ctx.strokeStyle = "#B8C0CC";
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            }
        }

        // 4. 标记最后一手落子的中心呼吸圆点
        if (moveHistory.length > 0) {
            const last = moveHistory[moveHistory.length - 1];
            const lx = pad + last.c * cell, ly = pad + last.r * cell;
            ctx.beginPath();
            ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = last.color === 1 ? "#34C78A" : "#34C78A";
            ctx.fill();
        }

        // 5. 如果已分胜负，绘制五子连珠胜利高光连线
        if (winLine) {
            const [p1, p2] = winLine;
            ctx.beginPath();
            ctx.moveTo(pad + p1.c * cell, pad + p1.r * cell);
            ctx.lineTo(pad + p2.c * cell, pad + p2.r * cell);
            ctx.strokeStyle = "#34C78A";
            ctx.lineWidth = 3.5;
            ctx.lineCap = "round";
            ctx.stroke();
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：MQTT 双人实时落子 / 悔棋 / 换手 / 聊天气泡同步
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false, friendLastSeen = 0;

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    function handleRoomMessage(data) {
        if (!data || !data.type || data.senderId === MY_ID) return;
        friendLastSeen = Date.now();
        friendOnline = true;

        const cfg = loadCfg();
        if (data.profile) {
            cfg.friend.name = data.profile.name || cfg.friend.name;
            if (data.profile.ava && !data.profile.ava.startsWith("data:image/svg+xml")) {
                cfg.friend.ava = data.profile.ava;
            }
            saveCfg(cfg);
        }

        if (data.type === "JOIN_PING") {
            // 如果对方刚进房，把我的执子颜色协调给对方（确保一人执黑1，一人执白2）
            publish({
                type: "WELCOME_SYNC",
                profile: getMyProfile(true),
                hostColor: cfg.myColor,
                moves: moveHistory,
                turn: currentTurn
            });
            showToast(`🟢 好友「${cfg.friend.name}」已进入棋局！`);
            updateHeaderStatus();
        } else if (data.type === "WELCOME_SYNC") {
            if (data.hostColor) {
                cfg.myColor = data.hostColor === 1 ? 2 : 1;
                saveCfg(cfg);
            }
            if (Array.isArray(data.moves) && data.moves.length > moveHistory.length) {
                resetBoard(true);
                data.moves.forEach((m) => placeStone(m.r, m.c, m.color, true));
            }
            updateHeaderStatus();
        } else if (data.type === "MOVE") {
            if (cfg.myColor === data.color) {
                cfg.myColor = data.color === 1 ? 2 : 1;
                saveCfg(cfg);
            }
            placeStone(data.r, data.c, data.color, true);
        } else if (data.type === "UNDO_REQ") {
            if (confirm(`「${cfg.friend.name}」申请悔棋退回上一步，是否同意？`)) {
                performUndoStep();
                publish({ type: "UNDO_ACK", profile: getMyProfile(true) });
            }
        } else if (data.type === "UNDO_ACK") {
            performUndoStep();
            showToast(`🤍 ${cfg.friend.name} 同意了你的悔棋申请`);
        } else if (data.type === "RESTART") {
            resetBoard(true);
            showToast(`🔄 ${cfg.friend.name} 开启了新一局五子棋`);
        } else if (data.type === "SWAP_COLOR") {
            cfg.myColor = cfg.myColor === 1 ? 2 : 1;
            saveCfg(cfg);
            resetBoard(true);
            showToast(`🔄 已与 ${cfg.friend.name} 交换黑白执子顺序`);
        } else if (data.type === "CHAT") {
            lastChatMsg = `${cfg.friend.name}：“${data.text}”`;
            showToast(`💬 ${lastChatMsg}`);
            updateHeaderStatus();
        } else {
            updateHeaderStatus();
        }
    }

    function performUndoStep() {
        if (moveHistory.length === 0) return;
        const last = moveHistory.pop();
        board[last.r][last.c] = 0;
        winner = 0;
        winLine = null;
        currentTurn = last.color;
        drawBoardCanvas();
        updateHeaderStatus();
    }

    async function connectGomokuRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const cfg = loadCfg(); cfg.roomCode = clean; saveCfg(cfg);

        try {
            const mqttLib = await ensureMqtt();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            if (win.__smtGmkHbTimer) clearInterval(win.__smtGmkHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_gmk_" + MY_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtGmkMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) publish({ type: "JOIN_PING", profile: getMyProfile(true) });
                });
            });
            mqttClient.on("message", (t, buf) => {
                if (t === currentTopic) { try { handleRoomMessage(JSON.parse(buf.toString())); } catch (e) {} }
            });

            win.__smtGmkHbTimer = setInterval(() => {
                if (friendOnline && friendLastSeen > 0 && Date.now() - friendLastSeen > 10000) {
                    friendOnline = false; updateHeaderStatus();
                }
                if (mqttClient && mqttClient.connected && currentTopic) {
                    publish({ type: "HB", profile: getMyProfile(true) });
                }
            }, 3500);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：界面组装与交互绑定
    // ══════════════════════════════════════════════════════════════════════════
    function updateHeaderStatus() {
        const cfg = loadCfg();
        const me = getMyProfile(false);
        const myTurn = (winner === 0 && currentTurn === cfg.myColor);
        const frColor = cfg.myColor === 1 ? 2 : 1;

        const meAvaEl = doc.getElementById("gmk-me-ava");
        const frAvaEl = doc.getElementById("gmk-fr-ava");
        const meBadge = doc.getElementById("gmk-me-stone");
        const frBadge = doc.getElementById("gmk-fr-stone");
        const frNameEl = doc.getElementById("gmk-fr-name");
        const scoreEl = doc.getElementById("gmk-score-board");
        const turnBanner = doc.getElementById("gmk-turn-banner");
        const chatBar = doc.getElementById("gmk-chat-status");

        if (meAvaEl) { meAvaEl.src = me.ava; meAvaEl.classList.toggle("turn-on", myTurn); }
        if (frAvaEl) { frAvaEl.src = cfg.friend.ava || DEF_AVA_FR; frAvaEl.classList.toggle("turn-on", winner === 0 && !myTurn); }
        if (meBadge) meBadge.className = `gmk-stone-badge ${cfg.myColor === 1 ? "black" : "white"}`;
        if (frBadge) frBadge.className = `gmk-stone-badge ${frColor === 1 ? "black" : "white"}`;
        if (frNameEl) frNameEl.textContent = cfg.friend.name || "好友";
        if (scoreEl) scoreEl.textContent = `${cfg.myScore || 0} : ${cfg.friendScore || 0}`;

        if (turnBanner) {
            if (winner !== 0) {
                turnBanner.textContent = winner === cfg.myColor ? "🏆 本局你获胜了！点下方「新一局」继续" : `👏 ${cfg.friend.name} 赢下了本局`;
            } else {
                turnBanner.textContent = myTurn ? `🟢 轮到你落子 (${cfg.myColor === 1 ? "执黑" : "执白"})` : `⏳ 等待 ${cfg.friend.name} 落子…`;
            }
        }
        if (chatBar) chatBar.textContent = lastChatMsg;
    }

    function renderGomokuApp() {
        const cfg = loadCfg();
        const me = getMyProfile(false);
        const frColor = cfg.myColor === 1 ? 2 : 1;

        overlay.innerHTML = `
            <div class="gmk-app">
                <!-- 1. 顶栏 -->
                <div class="gmk-header">
                    <button type="button" class="gmk-pill-btn" id="gmk-btn-close">${ICO.back}<span>收起</span></button>
                    <div style="text-align:center;">
                        <div style="font-size:14.5px;font-weight:800;color:#262C36;">双人五子棋 · 오목</div>
                    </div>
                    <button type="button" class="gmk-pill-btn" id="gmk-btn-room" style="margin-left:auto;">#${cfg.roomCode}</button>
                </div>

                <!-- 2. 主体棋局区 -->
                <div class="gmk-body">
                    <!-- 双方真实头像与比分对阵卡 -->
                    <div class="gmk-players-card">
                        <div class="gmk-p-side">
                            <div class="gmk-ava-wrap">
                                <img class="gmk-ava" id="gmk-me-ava" src="${me.ava}" referrerpolicy="no-referrer" />
                                <span class="gmk-stone-badge ${cfg.myColor === 1 ? "black" : "white"}" id="gmk-me-stone"></span>
                            </div>
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:800;color:#262C36;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${me.name.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#8B95A1;margin-top:2px;">${cfg.myColor === 1 ? "黑棋先手" : "白棋后手"}</div>
                            </div>
                        </div>

                        <div style="display:flex;flex-direction:column;align-items:center;padding:0 8px;">
                            <div id="gmk-score-board" style="font-size:16px;font-weight:900;color:#262C36;font-variant-numeric:tabular-nums;">${cfg.myScore || 0} : ${cfg.friendScore || 0}</div>
                            <div id="gmk-turn-banner" style="font-size:10px;font-weight:700;color:#34C78A;margin-top:2px;white-space:nowrap;">轮到你落子</div>
                        </div>

                        <div class="gmk-p-side" style="flex-direction:row-reverse;text-align:right;">
                            <div class="gmk-ava-wrap">
                                <img class="gmk-ava" id="gmk-fr-ava" src="${cfg.friend.ava || DEF_AVA_FR}" referrerpolicy="no-referrer" />
                                <span class="gmk-stone-badge ${frColor === 1 ? "black" : "white"}" id="gmk-fr-stone"></span>
                            </div>
                            <div style="min-width:0;">
                                <div id="gmk-fr-name" style="font-size:12.5px;font-weight:800;color:#262C36;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(cfg.friend.name || "好友").replace(/</g, "&lt;")}</div>
                                <div style="font-size:10px;color:#8B95A1;margin-top:2px;">${friendOnline ? "在线对弈" : "联机守候"}</div>
                            </div>
                        </div>
                    </div>

                    <!-- 15×15 高定五子棋盘 -->
                    <div class="gmk-board-wrap">
                        <canvas id="gmk-cvs"></canvas>
                    </div>

                    <!-- 实时耳语状态条 + 悔棋/换手/重开三键 -->
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        <div id="gmk-chat-status" style="font-size:11.5px;font-weight:600;color:#6E7785;text-align:center;background:#F7F8FA;padding:6px 12px;border-radius:10px;">
                            ${lastChatMsg.replace(/</g, "&lt;")}
                        </div>
                        <div class="gmk-actions-row">
                            <button type="button" class="gmk-act-btn" id="gmk-act-undo">${ICO.undo}<span>申请悔棋</span></button>
                            <button type="button" class="gmk-act-btn" id="gmk-act-swap">${ICO.swap}<span>黑白换手</span></button>
                            <button type="button" class="gmk-act-btn" id="gmk-act-restart">${ICO.restart}<span>新一局</span></button>
                        </div>
                    </div>
                </div>

                <!-- 3. 底部快捷互动话术与输入框 -->
                <div class="gmk-footer">
                    <div style="display:flex;gap:6px;overflow-x:auto;">
                        <span class="gmk-q-chip" data-qtxt="快点下呀，等得花儿都谢了～">催促落子</span>
                        <span class="gmk-q-chip" data-qtxt="哇，这步棋算你狠！">夸奖好棋</span>
                        <span class="gmk-q-chip" data-qtxt="手下留情，让我一步嘛">撒娇求饶</span>
                        <span class="gmk-q-chip" data-qtxt="再来一局，这次我绝不放水！">再来一局</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px;background:#F5F6F9;border-radius:999px;padding:4px 5px 4px 14px;">
                        <input type="text" id="gmk-chat-inp" placeholder="边下棋边发句话给对方…" style="flex:1;border:none;background:transparent;font-size:12px;color:#262C36;outline:none;" />
                        <div id="gmk-chat-send" style="width:28px;height:28px;border-radius:50%;background:#3B424F;color:#FFFFFF;display:flex;align-items:center;justify-content:center;cursor:pointer;">${ICO.send}</div>
                    </div>
                </div>
            </div>
        `;

        doc.getElementById("gmk-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        doc.getElementById("gmk-btn-room").onclick = () => {
            const r = prompt("修改双人五子棋联机房间号（默认与一起听歌同步）：", cfg.roomCode || "0520");
            if (r && r.trim()) {
                connectGomokuRoom(r.trim());
                renderGomokuApp();
                showToast(`已进入五子棋房间 #${r.trim()}`);
            }
        };

        doc.getElementById("gmk-act-undo").onclick = () => {
            if (moveHistory.length === 0) return;
            if (friendOnline) {
                publish({ type: "UNDO_REQ", profile: getMyProfile(true) });
                showToast("已向对方发送悔棋请求…");
            } else {
                performUndoStep();
            }
        };

        doc.getElementById("gmk-act-swap").onclick = () => {
            const c = loadCfg();
            c.myColor = c.myColor === 1 ? 2 : 1;
            saveCfg(c);
            resetBoard(true);
            publish({ type: "SWAP_COLOR", profile: getMyProfile(true) });
            showToast(`已切换为${c.myColor === 1 ? "执黑先手" : "执白后手"}`);
        };

        doc.getElementById("gmk-act-restart").onclick = () => {
            resetBoard(true);
            publish({ type: "RESTART", profile: getMyProfile(true) });
            showToast("已开启新一局五子棋");
        };

        const sendMsg = (txt) => {
            const clean = String(txt || "").trim();
            if (!clean) return;
            lastChatMsg = `我：“${clean}”`;
            updateHeaderStatus();
            publish({ type: "CHAT", text: clean, profile: getMyProfile(true) });
        };

        overlay.querySelectorAll("[data-qtxt]").forEach((ch) => {
            ch.onclick = () => sendMsg(ch.getAttribute("data-qtxt"));
        });
        const inp = doc.getElementById("gmk-chat-inp");
        doc.getElementById("gmk-chat-send").onclick = () => { sendMsg(inp.value); inp.value = ""; };
        inp.onkeydown = (e) => { if (e.key === "Enter") { sendMsg(inp.value); inp.value = ""; } };

        // 点击棋盘交叉点落子（若好友在线则严格按回合轮流下；若好友暂未进房，允许你在本地自由双人同屏练棋！）
        const cvs = doc.getElementById("gmk-cvs");
        cvs.onclick = (e) => {
            if (winner !== 0) {
                showToast("本局已结束，请点击下方「新一局」");
                return;
            }
            const curCfg = loadCfg();
            if (friendOnline && currentTurn !== curCfg.myColor) {
                showToast(`当前是 ${curCfg.friend.name} 的回合哦～`);
                return;
            }
            const rect = cvs.getBoundingClientRect();
            const pad = 20;
            const cell = (rect.width - pad * 2) / (SIZE - 1);
            const col = Math.round((e.clientX - rect.left - pad) / cell);
            const row = Math.round((e.clientY - rect.top - pad) / cell);
            if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return;

            const stoneColor = friendOnline ? curCfg.myColor : currentTurn;
            placeStone(row, col, stoneColor, false);
        };

        setTimeout(() => {
            drawBoardCanvas();
            updateHeaderStatus();
        }, 40);
    }

    function openGomokuApp() {
        const latestRoom = loadCfg().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectGomokuRoom(latestRoom);
        renderGomokuApp();
        overlay.classList.add("open");
    }
    win.__smtOpenGomokuApp = openGomokuApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-gomoku")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-gomoku";
            tile.setAttribute("data-app", "gomoku");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "双人五子棋";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "둘이서 오목";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "GAME";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) icoBox.innerHTML = ICO.appIcon;
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openGomokuApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtGmkMountTimer = setInterval(mountDesktopIcon, 1000);
    setTimeout(() => connectGomokuRoom(loadCfg().roomCode || "0520"), 500);
})();
