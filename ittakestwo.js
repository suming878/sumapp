// ==========================================================================
// 🧩🤍 【Sumoul 独立联机游戏 #1：《双人同行 (둘이서 함께 · It Takes Two 2D)》v1.0】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心玩法：
// 1. 【正统《双人成行》非对称物理机关闯关】：
//    ▫ P1 (秩序之影)：按「⚡技能」可在空中生成【实体悬浮光桥】让队友踩着过深渊，身体重可压下重型机关！
//    ▫ P2 (灵动之光)：支持【空中二段跳】，按「⚡技能」可发动【共生引力绳】将队友直接拉到自己身边！
// 2. 【真实双机同屏物理同步】：与「一起听歌」共用 4 位房间号与真实好友头像！双方各自控制 P1 / P2 踩机关、搭人梯、开激光门，共同抵达双人终点门！
// 3. 【韩国 Toss/Monument 极简几何白灰美学】：0阴影纯平几何关卡 + 共生引力连线特效 + 自动挂载 Sumoul 手机壳桌面！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_ittakestwo_v1";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_itt1_room_";
    const MY_CLIENT_ID = "itt_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtIttMqtt) { try { win.__smtIttMqtt.end(true); } catch (e) {} }
    if (win.__smtIttLoop) cancelAnimationFrame(win.__smtIttLoop);
    if (win.__smtIttMountTimer) clearInterval(win.__smtIttMountTimer);
    if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);
    ["st-itt-css", "st-itt-overlay", "st-itt-toast", "ab-app-itt"].forEach((id) => {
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

    function loadCfg() {
        let rCode = "0520", mName = "P1 玩家";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
        } catch (e) {}
        const def = { roomCode: rCode, myName: mName, myRole: "P1", levelIdx: 0 };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode) s.roomCode = rCode;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心1：5 大精心设计的《双人同行》合作解谜物理关卡 (虚拟坐标系 800 × 460)
    // 每个关卡必须 P1 和 P2 互相踩按钮、开激光门、搭升降梯、架光桥才能一起到达终点！
    // ══════════════════════════════════════════════════════════════════════════
    const LEVELS = [
        {
            name: "第 1 关 · 羁绊初遇 (一人踩机关，一人过吊桥)",
            hint: "💡 提示：一人踩住下方的【A按钮】，中间的深渊吊桥才会升起！P1按技能可架光桥，P2按技能可把队友拉过来！",
            spawnP1: { x: 60, y: 340 },
            spawnP2: { x: 110, y: 340 },
            goal: { x: 710, y: 150, w: 48, h: 66 },
            platforms: [
                { x: 0, y: 400, w: 280, h: 60 },
                { x: 520, y: 400, w: 280, h: 60 },
                { x: 580, y: 216, w: 200, h: 20 }
            ],
            buttons: [
                { id: "b1", x: 190, y: 390, w: 44, h: 10, targetId: "m1" },
                { id: "b2", x: 620, y: 390, w: 44, h: 10, targetId: "m2" }
            ],
            movers: [
                // m1: 被 b1 触发时从深渊底部升起变成桥梁！
                { id: "m1", x: 290, y: 450, w: 220, h: 18, offX: 290, offY: 450, onX: 290, onY: 400, curX: 290, curY: 450 },
                // m2: 被 b2 触发时上下接送队友去右上角终点高台！
                { id: "m2", x: 480, y: 390, w: 76, h: 16, offX: 480, offY: 390, onX: 480, onY: 220, curX: 480, curY: 390 }
            ],
            lasers: []
        },
        {
            name: "第 2 关 · 光栅封锁 (帮队友关闭致命激光墙)",
            hint: "💡 提示：红色激光墙会弹开玩家！一人留在下层踩住按钮关闭激光，另一人去上层踩联动开关接应！",
            spawnP1: { x: 50, y: 340 },
            spawnP2: { x: 95, y: 340 },
            goal: { x: 720, y: 110, w: 48, h: 66 },
            platforms: [
                { x: 0, y: 400, w: 800, h: 60 },
                { x: 240, y: 280, w: 260, h: 18 },
                { x: 540, y: 176, w: 260, h: 18 }
            ],
            buttons: [
                { id: "b1", x: 150, y: 390, w: 44, h: 10, targetId: "l1" },
                { id: "b2", x: 430, y: 270, w: 44, h: 10, targetId: "m1" }
            ],
            movers: [
                { id: "m1", x: 160, y: 390, w: 70, h: 16, offX: 160, offY: 390, onX: 160, onY: 280, curX: 160, curY: 390 }
            ],
            lasers: [
                { id: "l1", x: 340, y: 298, w: 10, h: 102, activeWhenUnpressed: true }
            ]
        },
        {
            name: "第 3 关 · 交替云梯 (双升降梯接力登顶)",
            hint: "💡 提示：利用 P1 的【悬浮光桥】垫脚跳上第一层，再配合踩下高低两个重力开关，护送彼此登顶！",
            spawnP1: { x: 50, y: 340 },
            spawnP2: { x: 100, y: 340 },
            goal: { x: 60, y: 74, w: 48, h: 66 },
            platforms: [
                { x: 0, y: 400, w: 340, h: 60 },
                { x: 460, y: 310, w: 320, h: 18 },
                { x: 200, y: 210, w: 240, h: 18 },
                { x: 20, y: 140, w: 180, h: 18 }
            ],
            buttons: [
                { id: "b1", x: 260, y: 390, w: 44, h: 10, targetId: "m1" },
                { id: "b2", x: 680, y: 300, w: 44, h: 10, targetId: "m2" }
            ],
            movers: [
                { id: "m1", x: 360, y: 400, w: 84, h: 16, offX: 360, offY: 400, onX: 360, onY: 310, curX: 360, curY: 400 },
                { id: "m2", x: 460, y: 300, w: 80, h: 16, offX: 460, offY: 300, onX: 460, onY: 210, curX: 460, curY: 300 }
            ],
            lasers: []
        },
        {
            name: "第 4 关 · 双子高塔 (分头行动，顶峰相见)",
            hint: "💡 提示：两人分别走左右两条路线互相为对方开门，或在山顶用 P2 的【引力牵引】把同伴直接拉上来！",
            spawnP1: { x: 360, y: 340 },
            spawnP2: { x: 420, y: 340 },
            goal: { x: 376, y: 64, w: 48, h: 66 },
            platforms: [
                { x: 220, y: 400, w: 360, h: 60 },
                { x: 20, y: 290, w: 200, h: 18 },
                { x: 580, y: 290, w: 200, h: 18 },
                { x: 140, y: 190, w: 180, h: 18 },
                { x: 480, y: 190, w: 180, h: 18 },
                { x: 310, y: 130, w: 180, h: 18 }
            ],
            buttons: [
                { id: "b1", x: 80, y: 280, w: 44, h: 10, targetId: "l1" },
                { id: "b2", x: 680, y: 280, w: 44, h: 10, targetId: "m1" }
            ],
            movers: [
                { id: "m1", x: 350, y: 390, w: 100, h: 16, offX: 350, offY: 390, onX: 350, onY: 190, curX: 350, curY: 390 }
            ],
            lasers: [
                { id: "l1", x: 620, y: 190, w: 10, h: 100, activeWhenUnpressed: true }
            ]
        },
        {
            name: "第 5 关 · 终章：共生之门 (双人默契终极考验)",
            hint: "💡 提示：跨越三段断崖，灵活运用【架设光桥】与【共生牵引】，两人共同站在神殿大门前即可通关！",
            spawnP1: { x: 40, y: 340 },
            spawnP2: { x: 85, y: 340 },
            goal: { x: 720, y: 94, w: 48, h: 66 },
            platforms: [
                { x: 0, y: 400, w: 180, h: 60 },
                { x: 270, y: 330, w: 150, h: 18 },
                { x: 500, y: 250, w: 150, h: 18 },
                { x: 660, y: 160, w: 140, h: 18 }
            ],
            buttons: [
                { id: "b1", x: 320, y: 320, w: 44, h: 10, targetId: "m1" }
            ],
            movers: [
                { id: "m1", x: 185, y: 420, w: 80, h: 16, offX: 185, offY: 420, onX: 185, onY: 330, curX: 185, curY: 420 }
            ],
            lasers: []
        }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心2：韩国 Toss / 纪念碑谷 极简几何白灰 0 阴影全屏 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes ittToastIn { 0% { opacity: 0; transform: translateY(-10px); } 100% { opacity: 1; transform: translateY(0); } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
        }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(16px, env(safe-area-inset-top, 16px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(92vw, 360px) !important; background: #262C36 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: ittToastIn 0.18s ease-out forwards !important; }

        #st-itt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #F7F8FA !important; color: #262C36 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: flex !important; }

        /* 1. 顶部极简白灰导航与联机控制栏 */
        #st-itt-overlay .itt-header {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-bottom: 1px solid #EBEEF2 !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 14px 10px 14px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-itt-overlay .itt-top-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        }
        #st-itt-overlay .itt-pill-btn {
            height: 30px !important; padding: 0 11px !important; border-radius: 999px !important;
            background: #F4F5F8 !important; color: #3B424F !important; border: 1px solid #E5E8EF !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .itt-pill-btn.dark {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }
        #st-itt-overlay .itt-pill-btn:active { opacity: 0.8 !important; }

        /* 2. 中间物理关卡舞台 */
        #st-itt-overlay .itt-stage-wrap {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important;
            position: relative !important; background: #F4F6F9 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            padding: 8px !important; overflow: hidden !important;
        }
        #st-itt-overlay canvas#itt-game-cvs {
            width: 100% !important; max-width: 800px !important; height: auto !important; max-height: 100% !important;
            aspect-ratio: 800 / 460 !important;
            background: #FFFFFF !important; border: 1.5px solid #E2E6EE !important; border-radius: 20px !important;
            display: block !important; touch-action: none !important;
        }

        /* 3. 底部韩系极简手柄操控台 (左：◀ ▶ 方向键 | 中：切角色/重玩 | 右：▲跳跃 + ⚡专属技能) */
        #st-itt-overlay .itt-controls {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-top: 1px solid #EBEEF2 !important;
            padding: 12px 18px calc(16px + env(safe-area-inset-bottom, 8px)) 18px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important;
        }
        #st-itt-overlay .itt-key-group {
            display: flex !important; align-items: center !important; gap: 10px !important;
        }
        #st-itt-overlay .itt-pad-btn {
            width: 58px !important; height: 54px !important; border-radius: 16px !important;
            background: #F4F5F8 !important; border: 1.5px solid #E2E6EE !important; color: #262C36 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            font-size: 18px !important; font-weight: 800 !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .itt-pad-btn:active, #st-itt-overlay .itt-pad-btn.held {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important; transform: scale(0.95) !important;
        }
        #st-itt-overlay .itt-pad-btn.skill {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #3B424F !important;
        }
    `;
    doc.head.appendChild(st);
    const toastEl = doc.createElement("div");
    toastEl.id = "st-itt-toast";
    doc.body.appendChild(toastEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-itt-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心3：2D 双人物理引擎 + 机关联动 + 共生引力绳 + 实时联机同步
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "搭档";
    let curLevelIdx = loadCfg().levelIdx || 0;
    let activeLevel = null;

    // P1 (秩序之影：深炭灰，可架设实体光桥) & P2 (灵动之光：纯白雾灰，可二段跳+引力拉队友)
    let p1 = { x: 60, y: 340, vx: 0, vy: 0, w: 28, h: 36, grounded: false, jumps: 0, atGoal: false };
    let p2 = { x: 110, y: 340, vx: 0, vy: 0, w: 28, h: 36, grounded: false, jumps: 0, atGoal: false };
    let lightBridge = null; // P1 释放的悬浮实体光桥 { x, y, w: 96, h: 12, timer: 360 }
    let tetherEffectTimer = 0;
    let moveInput = { left: false, right: false };
    let levelClearLock = false;
    let lastNetSync = 0;

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + LEVELS.length) % LEVELS.length;
        const c = loadCfg(); c.levelIdx = curLevelIdx; saveCfg(c);

        const raw = LEVELS[curLevelIdx];
        activeLevel = JSON.parse(JSON.stringify(raw));
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 28, h: 36, grounded: false, jumps: 0, atGoal: false };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 28, h: 36, grounded: false, jumps: 0, atGoal: false };
        lightBridge = null;
        levelClearLock = false;
        updateHeaderUI();

        if (broadcast) {
            publish({ type: "CHANGE_LEVEL", levelIdx: curLevelIdx });
        }
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    async function connectRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const c = loadCfg(); c.roomCode = clean; saveCfg(c);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_itt_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtIttMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        publish({ type: "JOIN", name: loadCfg().myName, role: loadCfg().myRole, levelIdx: curLevelIdx });
                        updateHeaderUI();
                    }
                });
            });

            mqttClient.on("message", (t, buf) => {
                if (t !== currentTopic) return;
                try {
                    const data = JSON.parse(buf.toString());
                    if (!data || data.senderId === MY_CLIENT_ID) return;
                    friendOnline = true;
                    if (data.name) friendName = data.name;

                    if (data.type === "JOIN") {
                        // 如果对方选了 P1，我自动变成 P2 配合她！
                        const cfg = loadCfg();
                        if (data.role === cfg.myRole) {
                            cfg.myRole = data.role === "P1" ? "P2" : "P1";
                            saveCfg(cfg);
                        }
                        publish({ type: "ACK", name: cfg.myName, role: cfg.myRole, levelIdx: curLevelIdx });
                        showToast(`🤝 好友「${friendName}」已连线！你们分别操控 P1 与 P2 配合闯关`);
                        updateHeaderUI();
                    } else if (data.type === "ACK") {
                        updateHeaderUI();
                    } else if (data.type === "STATE") {
                        const myRole = loadCfg().myRole;
                        if (myRole === "P1" && data.p2) {
                            p2.x = data.p2.x; p2.y = data.p2.y; p2.vx = data.p2.vx; p2.vy = data.p2.vy;
                        } else if (myRole === "P2" && data.p1) {
                            p1.x = data.p1.x; p1.y = data.p1.y; p1.vx = data.p1.vx; p1.vy = data.p1.vy;
                        }
                        if (data.bridge !== undefined) lightBridge = data.bridge;
                    } else if (data.type === "PULL_ME") {
                        // 被队友的引力绳拉过去！
                        const me = loadCfg().myRole === "P1" ? p1 : p2;
                        me.x = data.tx; me.y = data.ty; me.vx = 0; me.vy = -2;
                        tetherEffectTimer = 25;
                        showToast("⚡ 搭档发动【共生引力绳】把你拉了过来！");
                    } else if (data.type === "CHANGE_LEVEL" && Number.isFinite(data.levelIdx)) {
                        initLevel(data.levelIdx, false);
                        showToast(`✨ 已同步进入 ${LEVELS[curLevelIdx].name}`);
                    }
                } catch (e) {}
            });

            win.__smtIttHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) {
                    publish({ type: "HB", name: loadCfg().myName });
                }
            }, 3500);
        } catch (e) {}
    }

    // 碰撞检测辅助函数
    function rectOverlap(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    // 执行当前操控角色的跳跃
    function triggerJump() {
        const me = loadCfg().myRole === "P1" ? p1 : p2;
        const maxJumps = loadCfg().myRole === "P2" ? 2 : 1; // P2 拥有空中二段跳特权！
        if (me.grounded || me.jumps < maxJumps) {
            me.vy = -9.6;
            me.grounded = false;
            me.jumps++;
        }
    }

    // 执行当前操控角色的专属非对称技能 (⚡ Skill)
    function triggerUniqueSkill() {
        const role = loadCfg().myRole;
        if (role === "P1") {
            // P1 专属技能：在脚下或前方架设持续 8 秒的【悬浮实体光桥】！
            lightBridge = { x: Math.round(p1.x - 34), y: Math.round(p1.y + p1.h + 2), w: 96, h: 12, timer: 480 };
            publish({ type: "STATE", p1, bridge: lightBridge });
            showToast("🧱 P1 发动技能：已架设【悬浮实体光桥】！");
        } else {
            // P2 专属技能：发动【共生引力绳】，把 P1 直接拉到自己身边！
            p1.x = p2.x - 24;
            p1.y = p2.y - 6;
            p1.vx = 0; p1.vy = -2;
            tetherEffectTimer = 28;
            publish({ type: "PULL_ME", tx: p1.x, ty: p1.y });
            showToast("⚡ P2 发动技能：【共生引力绳】已将队友拉至身边！");
        }
    }

    // 60FPS 物理步进与渲染循环
    function stepAndRenderGame() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(stepAndRenderGame);
            return;
        }
        const cvs = doc.getElementById("itt-game-cvs");
        if (!cvs || !activeLevel) {
            win.__smtIttLoop = requestAnimationFrame(stepAndRenderGame);
            return;
        }

        const role = loadCfg().myRole;
        const me = role === "P1" ? p1 : p2;

        // 1. 施加水平移动与重力
        if (moveInput.left) me.vx = -4.2;
        else if (moveInput.right) me.vx = 4.2;
        else me.vx *= 0.72;

        // 收集当前所有实体平台（静态平台 + 移动升降梯 + P1架设的光桥）
        const allSolids = [...activeLevel.platforms];
        activeLevel.movers.forEach((mv) => {
            allSolids.push({ x: mv.curX, y: mv.curY, w: mv.w, h: mv.h, isMover: true });
        });
        if (lightBridge) {
            lightBridge.timer--;
            if (lightBridge.timer <= 0) lightBridge = null;
            else allSolids.push(lightBridge);
        }

        // 物理更新函数（对 P1 和 P2 均生效）
        const updateActorPhysics = (actor, isControlled) => {
            if (!isControlled && friendOnline) return; // 好友在线时，另一角色坐标由网络同步驱动
            actor.vy = Math.min(11, actor.vy + 0.46); // 重力加速度
            actor.x = Math.max(4, Math.min(796 - actor.w, actor.x + actor.vx));

            // 垂直移动与平台着陆检测
            const prevBottom = actor.y + actor.h;
            actor.y += actor.vy;
            actor.grounded = false;

            for (const plat of allSolids) {
                if (actor.x + actor.w > plat.x + 3 && actor.x < plat.x + plat.w - 3) {
                    if (actor.vy >= 0 && prevBottom <= plat.y + 10 && actor.y + actor.h >= plat.y) {
                        actor.y = plat.y - actor.h;
                        actor.vy = 0;
                        actor.grounded = true;
                        actor.jumps = 0;
                    }
                }
            }

            // 掉入深渊自动共生拉回安全点
            if (actor.y > 465) {
                const raw = LEVELS[curLevelIdx];
                const sp = actor === p1 ? raw.spawnP1 : raw.spawnP2;
                actor.x = sp.x; actor.y = sp.y; actor.vx = 0; actor.vy = 0;
                showToast("💫 跌落深渊，已由共生纽带拉回起点");
            }
        };

        updateActorPhysics(p1, role === "P1");
        updateActorPhysics(p2, role === "P2");

        // 2. 检测重力开关按钮是否被 P1 或 P2 踩下！
        const pressedTargetIds = new Set();
        activeLevel.buttons.forEach((btn) => {
            const p1Foot = { x: p1.x + 2, y: p1.y + p1.h - 4, w: p1.w - 4, h: 10 };
            const p2Foot = { x: p2.x + 2, y: p2.y + p2.h - 4, w: p2.w - 4, h: 10 };
            btn.pressed = rectOverlap(p1Foot, btn) || rectOverlap(p2Foot, btn);
            if (btn.pressed) pressedTargetIds.add(btn.targetId);
        });

        // 3. 更新联动升降梯/吊桥平滑移动
        activeLevel.movers.forEach((mv) => {
            const isOn = pressedTargetIds.has(mv.id);
            const tx = isOn ? mv.onX : mv.offX;
            const ty = isOn ? mv.onY : mv.offY;
            const dy = (ty - mv.curY) * 0.08;
            mv.curX += (tx - mv.curX) * 0.08;
            mv.curY += dy;
            // 如果玩家正站在升降梯上，随电梯一起升降
            [p1, p2].forEach((act) => {
                if (act.grounded && Math.abs((act.y + act.h) - mv.curY) < 6 && act.x + act.w > mv.curX && act.x < mv.curX + mv.w) {
                    act.y += dy;
                }
            });
        });

        // 4. 检测激光门拦截
        activeLevel.lasers.forEach((ls) => {
            const isLaserActive = ls.activeWhenUnpressed ? !pressedTargetIds.has(ls.id) : pressedTargetIds.has(ls.id);
            ls.active = isLaserActive;
            if (isLaserActive) {
                [p1, p2].forEach((act) => {
                    if (rectOverlap(act, ls)) {
                        act.vx = act.x < ls.x ? -7 : 7;
                        act.vy = -4;
                    }
                });
            }
        });

        // 5. 检测双人是否同时抵达终点大门！
        p1.atGoal = rectOverlap(p1, activeLevel.goal);
        p2.atGoal = rectOverlap(p2, activeLevel.goal);
        if (p1.atGoal && p2.atGoal && !levelClearLock) {
            levelClearLock = true;
            showToast(`🎉 默契满分！成功通关【${activeLevel.name.split("·")[0]}】，即将进入下一关！`);
            setTimeout(() => initLevel(curLevelIdx + 1, true), 1400);
        }

        // 网络同步广播
        const now = Date.now();
        if (now - lastNetSync > 55) {
            lastNetSync = now;
            publish({
                type: "STATE",
                p1: role === "P1" ? { x: Math.round(p1.x), y: Math.round(p1.y), vx: p1.vx, vy: p1.vy } : undefined,
                p2: role === "P2" ? { x: Math.round(p2.x), y: Math.round(p2.y), vx: p2.vx, vy: p2.vy } : undefined,
                bridge: lightBridge
            });
        }

        // ══════════════════════════════════════════════════════════════════════
        // 🎨 绘制韩国极简几何白灰关卡画面 (800 × 460)
        // ══════════════════════════════════════════════════════════════════════
        const ctx = cvs.getContext("2d");
        ctx.clearRect(0, 0, 800, 460);

        // 背景极浅几何网格线
        ctx.strokeStyle = "#F2F4F8";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < 800; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 460); ctx.stroke(); }
        for (let gy = 0; gy < 460; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(800, gy); ctx.stroke(); }

        // 顶部关卡提示文字
        ctx.fillStyle = "#8B95A1";
        ctx.font = "600 13px -apple-system, sans-serif";
        ctx.fillText(activeLevel.hint, 24, 30);

        // 1. 绘制终点共生之门 (双人同时站立亮起薄荷绿光)
        const g = activeLevel.goal;
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#E6F8F0" : "#F4F5F8";
        ctx.strokeStyle = (p1.atGoal || p2.atGoal) ? "#34C78A" : "#C9D0DA";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(g.x, g.y, g.w, g.h, [24, 24, 4, 4]);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4E5968";
        ctx.font = "800 11px sans-serif";
        ctx.fillText("终点门", g.x + 7, g.y + 34);
        ctx.font = "700 10px sans-serif";
        ctx.fillText(`${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)}/2人`, g.x + 11, g.y + 50);

        // 2. 绘制静态建筑平台
        activeLevel.platforms.forEach((pl) => {
            ctx.fillStyle = "#EAECEF";
            ctx.strokeStyle = "#D0D6E0";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 6);
            ctx.fill(); ctx.stroke();
        });

        // 3. 绘制联动升降梯 / 移动吊桥
        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = "#3B424F";
            ctx.beginPath();
            ctx.roundRect(mv.curX, mv.curY, mv.w, mv.h, 6);
            ctx.fill();
            // 升降梯指示点
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(mv.curX + mv.w / 2 - 12, mv.curY + 6, 24, 3);
        });

        // 4. 绘制重力踩踏按钮与虚线联动轨迹
        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#34C78A" : "#F59E0B";
            const bh = btn.pressed ? 4 : btn.h;
            const by = btn.y + (btn.h - bh);
            ctx.beginPath();
            ctx.roundRect(btn.x, by, btn.w, bh, 3);
            ctx.fill();
            ctx.fillStyle = "#8B95A1";
            ctx.font = "700 10px sans-serif";
            ctx.fillText(btn.pressed ? "✓已触发" : "▼踩住开关", btn.x - 4, btn.y - 6);
        });

        // 5. 绘制激光门
        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "rgba(229, 90, 110, 0.85)";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
        });

        // 6. 绘制 P1 释放的【悬浮实体光桥】
        if (lightBridge) {
            ctx.fillStyle = "#5B82AD";
            ctx.beginPath();
            ctx.roundRect(lightBridge.x, lightBridge.y, lightBridge.w, lightBridge.h, 6);
            ctx.fill();
        }

        // 7. 绘制 P1 与 P2 之间的【共生引力丝线 (Tether)】
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.max(p1.y, p2.y) + 28, p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherEffectTimer > 0 ? "#34C78A" : "rgba(139, 149, 161, 0.45)";
        ctx.lineWidth = tetherEffectTimer > 0 ? 3.5 : 1.5;
        ctx.setLineDash(tetherEffectTimer > 0 ? [] : [5, 5]);
        ctx.stroke();
        ctx.restore();
        if (tetherEffectTimer > 0) tetherEffectTimer--;

        // 8. 绘制 P1 (秩序之影：深炭灰圆润几何小人) 与 P2 (灵动之光：纯白微边框小人)
        const drawPlayer = (act, isP1) => {
            ctx.save();
            ctx.fillStyle = isP1 ? "#262C36" : "#FFFFFF";
            ctx.strokeStyle = "#262C36";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(act.x, act.y, act.w, act.h, 10);
            ctx.fill(); ctx.stroke();

            // 灵动小眼睛
            ctx.fillStyle = isP1 ? "#FFFFFF" : "#262C36";
            const eyeOffset = act.vx > 0.2 ? 3 : (act.vx < -0.2 ? -3 : 0);
            ctx.beginPath();
            ctx.arc(act.x + 10 + eyeOffset, act.y + 13, 2.2, 0, Math.PI * 2);
            ctx.arc(act.x + 18 + eyeOffset, act.y + 13, 2.2, 0, Math.PI * 2);
            ctx.fill();

            // 头顶身份标签与当前操控指示器
            const isMyControl = (loadCfg().myRole === (isP1 ? "P1" : "P2"));
            ctx.fillStyle = isMyControl ? "#262C36" : "#8B95A1";
            ctx.font = "800 10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(isP1 ? (isMyControl ? "▼ P1(我)" : "P1") : (isMyControl ? "▼ P2(我)" : "P2"), act.x + act.w / 2, act.y - 7);
            ctx.restore();
        };

        drawPlayer(p1, true);
        drawPlayer(p2, false);

        win.__smtIttLoop = requestAnimationFrame(stepAndRenderGame);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：全屏操控面板组装与事件绑定
    // ══════════════════════════════════════════════════════════════════════════
    function updateHeaderUI() {
        const cfg = loadCfg();
        const lvTitle = doc.getElementById("itt-lv-title");
        const roleBtn = doc.getElementById("itt-role-btn");
        const roomBtn = doc.getElementById("itt-room-btn");
        const skillDesc = doc.getElementById("itt-skill-lbl");

        if (lvTitle && activeLevel) lvTitle.textContent = activeLevel.name;
        if (roleBtn) roleBtn.textContent = `当前操控: ${cfg.myRole} (点此切换P1/P2)`;
        if (roomBtn) roomBtn.textContent = friendOnline ? `🟢 已连线:${friendName}(#${cfg.roomCode})` : `🤝 房间:#${cfg.roomCode}`;
        if (skillDesc) skillDesc.textContent = cfg.myRole === "P1" ? "⚡架光桥" : "⚡拉队友";
    }

    function renderIttApp() {
        const cfg = loadCfg();
        if (!activeLevel) initLevel(cfg.levelIdx || 0, false);

        overlay.innerHTML = `
            <div class="itt-header">
                <div class="itt-top-row">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="itt-pill-btn" id="itt-btn-close">‹ 收起</span>
                        <span id="itt-lv-title" style="font-size:13px;font-weight:800;color:#262C36;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46vw;">
                            ${activeLevel.name}
                        </span>
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;">
                        <span class="itt-pill-btn" id="itt-prev-lv">上一关</span>
                        <span class="itt-pill-btn" id="itt-next-lv">下一关</span>
                        <span class="itt-pill-btn dark" id="itt-room-btn">🤝 房间:#${cfg.roomCode}</span>
                    </div>
                </div>
            </div>

            <div class="itt-stage-wrap">
                <canvas id="itt-game-cvs" width="800" height="460"></canvas>
            </div>

            <div class="itt-controls">
                <!-- 左侧：左右移动键 -->
                <div class="itt-key-group">
                    <div class="itt-pad-btn" id="itt-k-left">◀</div>
                    <div class="itt-pad-btn" id="itt-k-right">▶</div>
                </div>

                <!-- 中间：一键切换操控 P1/P2 (单人也能分身解谜，双人则各自操控一个！) + 重置本关 -->
                <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
                    <span class="itt-pill-btn dark" id="itt-role-btn" style="height:32px!important;padding:0 14px!important;">
                        当前操控: ${cfg.myRole} (点此切换P1/P2)
                    </span>
                    <span id="itt-reset-lv" style="font-size:11px;font-weight:700;color:#8B95A1;cursor:pointer;">↻ 重置本关位置</span>
                </div>

                <!-- 右侧：跳跃键 + 角色专属非对称技能键 -->
                <div class="itt-key-group">
                    <div class="itt-pad-btn skill" id="itt-k-skill">
                        <span style="font-size:14px;">⚡</span>
                        <span id="itt-skill-lbl" style="font-size:9.5px;font-weight:700;margin-top:1px;">${cfg.myRole === "P1" ? "架光桥" : "拉队友"}</span>
                    </div>
                    <div class="itt-pad-btn" id="itt-k-jump">
                        <span style="font-size:15px;">▲</span>
                        <span style="font-size:9.5px;font-weight:700;margin-top:1px;">跳跃</span>
                    </div>
                </div>
            </div>
        `;

        doc.getElementById("itt-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("itt-prev-lv").onclick = () => initLevel(curLevelIdx - 1, true);
        doc.getElementById("itt-next-lv").onclick = () => initLevel(curLevelIdx + 1, true);
        doc.getElementById("itt-reset-lv").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("itt-role-btn").onclick = () => {
            const c = loadCfg();
            c.myRole = c.myRole === "P1" ? "P2" : "P1";
            saveCfg(c);
            updateHeaderUI();
            showToast(c.myRole === "P1" ? "🖤 已切换操控【P1 秩序行者】(技能：架设悬浮光桥)" : "🤍 已切换操控【P2 灵动行者】(技能：二段跳 + 拉队友)");
        };

        doc.getElementById("itt-room-btn").onclick = () => {
            const r = prompt("输入和好友约定的 4 位房间号（一人控 P1，一人控 P2 同屏闯关）：", loadCfg().roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                showToast(`正在连接双人同行房间【#${r.trim()}】…`);
            }
        };

        // 绑定左右移动长按
        const bindHoldKey = (id, dirKey) => {
            const el = doc.getElementById(id);
            if (!el) return;
            const start = (e) => { e.preventDefault(); el.classList.add("held"); moveInput[dirKey] = true; };
            const end = () => { el.classList.remove("held"); moveInput[dirKey] = false; };
            el.addEventListener("touchstart", start, { passive: false });
            el.addEventListener("touchend", end);
            el.addEventListener("mousedown", start);
            el.addEventListener("mouseup", end);
            el.addEventListener("mouseleave", end);
        };
        bindHoldKey("itt-k-left", "left");
        bindHoldKey("itt-k-right", "right");

        // 绑定跳跃与专属技能
        const jumpBtn = doc.getElementById("itt-k-jump");
        jumpBtn.addEventListener("touchstart", (e) => { e.preventDefault(); triggerJump(); }, { passive: false });
        jumpBtn.addEventListener("mousedown", triggerJump);

        const skillBtn = doc.getElementById("itt-k-skill");
        skillBtn.addEventListener("touchstart", (e) => { e.preventDefault(); triggerUniqueSkill(); }, { passive: false });
        skillBtn.addEventListener("mousedown", triggerUniqueSkill);

        // 支持电脑键盘 A/D/W/空格/E 操控
        win.onkeydown = (e) => {
            if (!overlay.classList.contains("open")) return;
            if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveInput.left = true;
            else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveInput.right = true;
            else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") triggerJump();
            else if (e.key === "e" || e.key === "E") triggerUniqueSkill();
        };
        win.onkeyup = (e) => {
            if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveInput.left = false;
            else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveInput.right = false;
        };
    }

    function openIttApp() {
        const latestRoom = loadCfg().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        renderIttApp();
        overlay.classList.add("open");
    }
    win.__smtOpenIttApp = openIttApp;

    // 自动挂载《双人同行》独立图标到 Sumoul 手机壳桌面
    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-itt")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-itt"; tile.setAttribute("data-app", "itt");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "双人同行";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "둘이서 함께";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "CO-OP";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#3B424F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M3 19v-2a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v2"/><path d="M13 19v-2a4 4 0 0 1 4-4h2a3 3 0 0 1 3 3v3"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openIttApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    initLevel(loadCfg().levelIdx || 0, false);
    mountDesktopIcon();
    win.__smtIttMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtIttLoop = requestAnimationFrame(stepAndRenderGame);

    setTimeout(() => connectRoom(loadCfg().roomCode || "0520"), 400);
})();
