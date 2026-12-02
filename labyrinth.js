// ==========================================================================
// 🔦🖤🤍 【Sumoul 独立联机大作 #2：《微光迷宫 · 盲人与提灯 (미광 미로 · Blind & Lantern)》v1.0】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心玩法：
// 1. 【非对称视野信息差解谜逃脱】：
//    ▫ P1 (提灯人·白猫)：看得见所有迷宫墙壁、钥匙与出口大门，但【完全看不见幽灵与地刺陷阱】！技能可放置引路光标！
//    ▫ P2 (聆听者·灰狗)：看得见所有巡逻幽灵与地刺陷阱，但【看不见迷宫墙壁与钥匙】！技能可释放声波冻结幽灵 4 秒！
// 2. 【纯正韩系黑白灰 (Monochrome) + 0 Emoji 全高定线性 SVG + 横竖屏全貌 0 拉伸 + 迷你折叠消息球 + 横屏顺向快捷打字盘】！
// 3. 【8大精心设计的非对称迷宫章节 + 收集图鉴 + 金币商店 + 双角色自由取名】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_labyrinth_v1";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_lab1_room_";
    const MY_CLIENT_ID = "lab_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtLabMqtt) { try { win.__smtLabMqtt.end(true); } catch (e) {} }
    if (win.__smtLabLoop) cancelAnimationFrame(win.__smtLabLoop);
    if (win.__smtLabMountTimer) clearInterval(win.__smtLabMountTimer);
    if (win.__smtLabHbTimer) clearInterval(win.__smtLabHbTimer);
    ["st-lab-css", "st-lab-overlay", "st-lab-toast", "ab-app-lab"].forEach((id) => {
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
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        coin: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/></svg>`,
        eye: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
        spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        arrDown: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
    };

    const SHOP_ITEMS = [
        { id: "pure",   name: "极简水墨团子", price: 0,   desc: "纯净冷白提灯猫 × 深雾灰聆听犬" },
        { id: "halo",   name: "微光星环冠冕", price: 120, desc: "头顶悬浮银白几何光环，迷雾中更醒目" },
        { id: "cape",   name: "守夜人斗篷",   price: 200, desc: "身披炭黑高领斗篷与银色胸针" },
        { id: "ribbon", name: "暗夜丝绸领结", price: 280, desc: "佩戴黑白双色高定蝴蝶结" },
        { id: "wings",  name: "白鸦羽毛双翼", price: 360, desc: "背后展开极简线条羽翼" },
        { id: "crown",  name: "迷宫君主王冠", price: 500, desc: "加冕纯银几何王冠" }
    ];

    const CODEX_LIST = [
        { id: "l1", name: "煤油古灯", desc: "第 01 章通关纪念：照亮彼此的第一束微光", req: 1 },
        { id: "l2", name: "盲音怀表", desc: "第 02 章通关纪念：在黑暗中辨别幽灵的脚步", req: 2 },
        { id: "l3", name: "白银钥匙", desc: "第 03 章通关纪念：跨越死胡同开启紧锁之门", req: 3 },
        { id: "l4", name: "双生罗盘", desc: "第 04 章通关纪念：即使分头行动也指向对方", req: 4 },
        { id: "l5", name: "共鸣音叉", desc: "第 05 章通关纪念：用声波震碎暗影的围堵", req: 5 },
        { id: "l6", name: "守夜手札", desc: "第 06 章通关纪念：零失误穿越地刺回廊", req: 6 },
        { id: "l7", name: "星象棱镜", desc: "第 07 章通关纪念：折射出隐藏在迷雾中的真相", req: 7 },
        { id: "l8", name: "黎明契约", desc: "第 08 章终极收藏：携手走出漫长黑夜迎接破晓", req: 8 }
    ];

    function loadSave() {
        let rCode = "0520";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            p1Name: "白昼",       // P1 提灯人名字
            p2Name: "夜歌",       // P2 聆听者名字
            myRole: "P1",         // P1 (看得见墙和钥匙，看不见幽灵) | P2 (看得见幽灵和陷阱，看不见墙)
            isLandscape: false,
            coins: 200,
            ownedSkins: ["pure"],
            skinIdx: 0,
            levelIdx: 0,
            clearedLevels: [],
            chatMsgs: [{ sender: "SYS", text: "P1看路拿钥匙，P2看幽灵报陷阱" }]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode && !s.roomCode) s.roomCode = rCode;
            if (!Array.isArray(s.ownedSkins) || s.ownedSkins.length === 0) s.ownedSkins = ["pure"];
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心2：8 大《微光迷宫》非对称视野合作关卡 (俯视角 900 × 520 迷宫矩阵)
    // 规则：
    // ▫ walls (墙壁) 与 keys (密码钥匙)：只有 P1 (提灯人) 看得见！P2 撞墙会被挡住但看不见墙在哪！
    // ▫ ghosts (巡逻暗影幽灵) 与 traps (地刺陷阱)：只有 P2 (聆听者) 看得见！P1 撞上幽灵或地刺会直接被抓回起点！
    // ══════════════════════════════════════════════════════════════════════════
    const LEVELS = [
        {
            name: "01 · 盲途初遇",
            sub: "P1 看得见墙壁与钥匙，P2 看得见游荡的幽灵与地刺，互相指挥拿到钥匙去出口！",
            spawnP1: { x: 70, y: 260 }, spawnP2: { x: 115, y: 260 },
            exit: { x: 800, y: 230, w: 54, h: 60 },
            keys: [{ x: 450, y: 120 }],
            walls: [
                { x: 220, y: 0, w: 22, h: 340 },
                { x: 560, y: 180, w: 22, h: 340 }
            ],
            traps: [
                { x: 340, y: 380, w: 70, h: 70 },
                { x: 660, y: 110, w: 70, h: 70 }
            ],
            ghosts: [
                { x: 400, y: 240, vx: 0, vy: 2.2, minX: 400, maxX: 400, minY: 80, maxY: 440, r: 18 }
            ]
        },
        {
            name: "02 · 双重回廊",
            sub: "两把钥匙藏在上下死胡同里，P2 必须用【声波】冻结守门幽灵掩护 P1 拿钥匙！",
            spawnP1: { x: 60, y: 260 }, spawnP2: { x: 105, y: 260 },
            exit: { x: 810, y: 230, w: 54, h: 60 },
            keys: [{ x: 350, y: 80 }, { x: 350, y: 440 }],
            walls: [
                { x: 200, y: 120, w: 22, h: 280 },
                { x: 460, y: 0, w: 22, h: 200 },
                { x: 460, y: 320, w: 22, h: 200 },
                { x: 660, y: 120, w: 22, h: 280 }
            ],
            traps: [
                { x: 280, y: 230, w: 90, h: 60 },
                { x: 530, y: 230, w: 80, h: 60 }
            ],
            ghosts: [
                { x: 350, y: 150, vx: 2.5, vy: 0, minX: 250, maxX: 430, minY: 150, maxY: 150, r: 18 },
                { x: 560, y: 260, vx: 0, vy: 2.8, minX: 560, maxX: 560, minY: 70, maxY: 450, r: 18 }
            ]
        },
        {
            name: "03 · 十字迷雾",
            sub: "中央十字路口布满隐形地刺，P1 用【引路信标】标记缺口，P2 播报幽灵位置！",
            spawnP1: { x: 60, y: 80 }, spawnP2: { x: 105, y: 80 },
            exit: { x: 810, y: 420, w: 54, h: 60 },
            keys: [{ x: 800, y: 80 }, { x: 100, y: 440 }],
            walls: [
                { x: 260, y: 0, w: 22, h: 210 },
                { x: 260, y: 310, w: 22, h: 210 },
                { x: 620, y: 0, w: 22, h: 210 },
                { x: 620, y: 310, w: 22, h: 210 },
                { x: 360, y: 250, w: 180, h: 22 }
            ],
            traps: [
                { x: 140, y: 230, w: 70, h: 60 },
                { x: 420, y: 110, w: 60, h: 80 },
                { x: 420, y: 330, w: 60, h: 80 }
            ],
            ghosts: [
                { x: 450, y: 70, vx: 3.0, vy: 0, minX: 300, maxX: 590, minY: 70, maxY: 70, r: 18 },
                { x: 450, y: 450, vx: -3.0, vy: 0, minX: 300, maxX: 590, minY: 450, maxY: 450, r: 18 }
            ]
        },
        {
            name: "04 · 镜像囚笼",
            sub: "两人分处上下两条通道，隔墙配合绕开地刺与高速幽灵！",
            spawnP1: { x: 60, y: 120 }, spawnP2: { x: 60, y: 400 },
            exit: { x: 810, y: 230, w: 54, h: 60 },
            keys: [{ x: 450, y: 90 }, { x: 450, y: 430 }],
            walls: [
                { x: 0, y: 250, w: 680, h: 22 },
                { x: 260, y: 0, w: 22, h: 160 },
                { x: 260, y: 360, w: 22, h: 160 },
                { x: 540, y: 90, w: 22, h: 160 },
                { x: 540, y: 272, w: 22, h: 160 }
            ],
            traps: [
                { x: 360, y: 160, w: 60, h: 60 },
                { x: 360, y: 300, w: 60, h: 60 }
            ],
            ghosts: [
                { x: 660, y: 130, vx: 0, vy: 3.2, minX: 660, maxX: 660, minY: 60, maxY: 460, r: 19 },
                { x: 740, y: 390, vx: 0, vy: -3.2, minX: 740, maxX: 740, minY: 60, maxY: 460, r: 19 }
            ]
        },
        {
            name: "05 · 螺旋深渊",
            sub: "由外向内深入螺旋迷宫中心取回核心钥匙，再原路杀出重围！",
            spawnP1: { x: 55, y: 60 }, spawnP2: { x: 55, y: 110 },
            exit: { x: 430, y: 230, w: 54, h: 60 },
            keys: [{ x: 820, y: 450 }, { x: 820, y: 70 }],
            walls: [
                { x: 160, y: 0, w: 22, h: 400 },
                { x: 160, y: 400, w: 560, h: 22 },
                { x: 700, y: 120, w: 22, h: 300 },
                { x: 300, y: 120, w: 420, h: 22 },
                { x: 300, y: 120, w: 22, h: 190 }
            ],
            traps: [
                { x: 70, y: 320, w: 60, h: 60 },
                { x: 500, y: 440, w: 70, h: 60 },
                { x: 500, y: 40, w: 70, h: 60 }
            ],
            ghosts: [
                { x: 240, y: 260, vx: 0, vy: 3.0, minX: 240, maxX: 240, minY: 50, maxY: 370, r: 18 },
                { x: 600, y: 260, vx: 0, vy: -3.0, minX: 600, maxX: 600, minY: 160, maxY: 370, r: 18 }
            ]
        },
        {
            name: "06 · 幽影矩阵",
            sub: "三只暗影幽灵交叉巡逻，紧跟在 P2 身边利用声波定身突破封锁！",
            spawnP1: { x: 60, y: 260 }, spawnP2: { x: 105, y: 260 },
            exit: { x: 815, y: 230, w: 54, h: 60 },
            keys: [{ x: 300, y: 90 }, { x: 580, y: 430 }],
            walls: [
                { x: 200, y: 70, w: 22, h: 240 },
                { x: 440, y: 210, w: 22, h: 240 },
                { x: 680, y: 70, w: 22, h: 240 }
            ],
            traps: [
                { x: 200, y: 380, w: 70, h: 70 },
                { x: 440, y: 70, w: 70, h: 70 },
                { x: 680, y: 380, w: 70, h: 70 }
            ],
            ghosts: [
                { x: 320, y: 260, vx: 0, vy: 3.4, minX: 320, maxX: 320, minY: 60, maxY: 460, r: 19 },
                { x: 560, y: 260, vx: 0, vy: -3.4, minX: 560, maxX: 560, minY: 60, maxY: 460, r: 19 },
                { x: 450, y: 260, vx: 3.2, vy: 0, minX: 250, maxX: 650, minY: 260, maxY: 260, r: 19 }
            ]
        },
        {
            name: "07 · 绝境长廊",
            sub: "狭窄的蛇形折返通道，一步踏错就会踩中隐形地刺！",
            spawnP1: { x: 55, y: 440 }, spawnP2: { x: 100, y: 440 },
            exit: { x: 815, y: 60, w: 54, h: 60 },
            keys: [{ x: 250, y: 80 }, { x: 550, y: 440 }, { x: 720, y: 260 }],
            walls: [
                { x: 170, y: 130, w: 22, h: 390 },
                { x: 370, y: 0, w: 22, h: 390 },
                { x: 570, y: 130, w: 22, h: 390 },
                { x: 750, y: 0, w: 22, h: 390 }
            ],
            traps: [
                { x: 250, y: 250, w: 65, h: 65 },
                { x: 450, y: 250, w: 65, h: 65 },
                { x: 640, y: 70, w: 65, h: 65 }
            ],
            ghosts: [
                { x: 270, y: 180, vx: 0, vy: 3.2, minX: 270, maxX: 270, minY: 60, maxY: 460, r: 18 },
                { x: 470, y: 340, vx: 0, vy: -3.2, minX: 470, maxX: 470, minY: 60, maxY: 460, r: 18 }
            ]
        },
        {
            name: "08 · 终章：破晓圣殿",
            sub: "集齐全部三枚圣殿密钥，在四重暗影守卫的围堵下携手踏入破晓之门！",
            spawnP1: { x: 60, y: 260 }, spawnP2: { x: 105, y: 260 },
            exit: { x: 815, y: 230, w: 56, h: 64 },
            keys: [{ x: 280, y: 80 }, { x: 280, y: 440 }, { x: 620, y: 260 }],
            walls: [
                { x: 180, y: 110, w: 22, h: 300 },
                { x: 380, y: 0, w: 22, h: 190 },
                { x: 380, y: 330, w: 22, h: 190 },
                { x: 540, y: 130, w: 180, h: 22 },
                { x: 540, y: 368, w: 180, h: 22 }
            ],
            traps: [
                { x: 260, y: 230, w: 65, h: 65 },
                { x: 450, y: 120, w: 60, h: 60 },
                { x: 450, y: 340, w: 60, h: 60 },
                { x: 720, y: 120, w: 60, h: 60 },
                { x: 720, y: 340, w: 60, h: 60 }
            ],
            ghosts: [
                { x: 480, y: 260, vx: 0, vy: 3.6, minX: 480, maxX: 480, minY: 60, maxY: 460, r: 19 },
                { x: 640, y: 80, vx: 3.4, vy: 0, minX: 430, maxX: 780, minY: 80, maxY: 80, r: 19 },
                { x: 640, y: 440, vx: -3.4, vy: 0, minX: 430, maxX: 780, minY: 440, maxY: 440, r: 19 }
            ]
        }
    ];
    // ══════════════════════════════════════════════════════════════════════════
    // 🖤🤍 核心3：纯正韩系黑白灰 (Monochrome) 全屏悬浮 UI + 0遮挡迷你消息球 + 横屏顺向键盘
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lab-css";
    st.textContent = `
        @keyframes labFade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-lab-overlay, #st-lab-overlay *, #st-lab-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-lab-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-lab-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #191F28 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-lab-toast.show { display: flex !important; animation: labFade 0.16s ease forwards !important; }

        #st-lab-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F2F4F7 !important; color: #191F28 !important;
            display: none; overflow: hidden !important;
        }
        #st-lab-overlay.open { display: block !important; }

        #st-lab-overlay canvas#lab-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部安全区极简悬浮栏（仅保留左：退出+章节名 | 右：金币+唯一菜单按钮） */
        #st-lab-overlay .lab-top-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-lab-overlay.is-land .lab-top-hud { top: 12px !important; left: 20px !important; right: 20px !important; }
        #st-lab-overlay .lab-top-hud > * { pointer-events: auto !important; }

        #st-lab-overlay .lab-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #D1D6DB !important; color: #191F28 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-lab-overlay .lab-pill.dark {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }
        #st-lab-overlay .lab-pill:active { transform: scale(0.96) !important; }

        /* 右下角迷你折叠消息球（平时缩成 28px 小胶囊，0 遮挡跑图画面！） */
        #st-lab-overlay .lab-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(68px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 25 !important; width: min(46vw, 195px) !important;
            background: rgba(255, 255, 255, 0.88) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #D1D6DB !important; border-radius: 14px !important;
            padding: 6px 9px !important; display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-lab-overlay.is-land .lab-chat-hud { bottom: 64px !important; right: 20px !important; width: 185px !important; }
        #st-lab-overlay .lab-chat-hud.collapsed {
            width: auto !important; height: 28px !important; padding: 0 11px !important;
            border-radius: 999px !important; background: rgba(25, 31, 40, 0.82) !important;
            border-color: #191F28 !important; justify-content: center !important;
        }
        #st-lab-overlay .lab-chat-hud.collapsed .lab-chat-body { display: none !important; }
        #st-lab-overlay .lab-chat-hud.collapsed #lab-toggle-chat span { color: #FFFFFF !important; font-size: 10px !important; }
        #st-lab-overlay .lab-chat-list {
            max-height: 54px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important;
            font-size: 10px !important; line-height: 1.35 !important;
        }
        #st-lab-overlay .lab-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 25px !important;
            background: #F2F4F7 !important; border: 1px solid #D1D6DB !important; border-radius: 999px !important;
            padding: 0 9px !important; font-size: 10.5px !important; color: #191F28 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部四向十字键 + 专属非对称技能键 */
        #st-lab-overlay .lab-bottom-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            bottom: max(12px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-lab-overlay.is-land .lab-bottom-hud { bottom: 10px !important; left: 20px !important; right: 20px !important; }
        #st-lab-overlay .lab-bottom-hud > * { pointer-events: auto !important; }

        #st-lab-overlay .lab-dpad {
            display: grid !important; grid-template-columns: repeat(3, 44px) !important; grid-template-rows: repeat(2, 42px) !important; gap: 5px !important;
        }
        #st-lab-overlay .lab-key {
            width: 100% !important; height: 100% !important; border-radius: 12px !important;
            background: rgba(255, 255, 255, 0.90) !important; backdrop-filter: blur(8px) !important;
            border: 1.5px solid #D1D6DB !important; color: #191F28 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; touch-action: none !important;
        }
        #st-lab-overlay .lab-key:active, #st-lab-overlay .lab-key.held {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important; transform: scale(0.94) !important;
        }
        #st-lab-overlay .lab-skill-btn {
            width: 68px !important; height: 54px !important; border-radius: 16px !important;
            background: #191F28 !important; color: #FFFFFF !important; border: 1.5px solid #191F28 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important;
        }
        #st-lab-overlay .lab-skill-btn:active { transform: scale(0.94) !important; opacity: 0.85 !important; }

        /* 居中安全区菜单弹窗 */
        #st-lab-overlay .lab-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(25, 31, 40, 0.38) !important; backdrop-filter: blur(5px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-lab-overlay.is-land .lab-modal-backdrop { padding: 16px 28px !important; }
        #st-lab-overlay .lab-modal-backdrop.open { display: flex !important; }

        #st-lab-overlay .lab-modal-sheet {
            width: min(100%, 540px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 1.5px solid #E5E8EB !important;
            border-radius: 22px !important; padding: 16px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
            overflow-y: auto !important;
        }

        /* 横屏顺向免歪头快捷打字盘 */
        #lab-land-kb-modal {
            position: absolute !important; left: 50% !important; bottom: 14px !important;
            transform: translateX(-50%) !important; z-index: 80 !important;
            width: min(92%, 520px) !important; background: rgba(255, 255, 255, 0.97) !important;
            backdrop-filter: blur(12px) !important; border: 1.5px solid #D1D6DB !important;
            border-radius: 20px !important; padding: 12px 14px !important;
            display: none; flex-direction: column !important; gap: 8px !important;
        }
        #lab-land-kb-modal.open { display: flex !important; }
        .lab-phrase-grid { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
        .lab-phrase-chip {
            height: 30px !important; background: #F2F4F7 !important; border: 1px solid #E5E8EB !important;
            border-radius: 8px !important; color: #191F28 !important; font-size: 11px !important; font-weight: 700 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
            white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; padding: 0 6px !important;
        }
        .lab-phrase-chip:active { background: #191F28 !important; color: #FFFFFF !important; }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-lab-toast";
    doc.body.appendChild(toastEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-lab-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🐱🐶 核心4：水墨黑白灰「一笔连贯梨形糯米团子」角色渲染器 + 试穿预览生成
    // ══════════════════════════════════════════════════════════════════════════
    function drawMonochromeMochiPet(ctx, cx, cy, isCat, skinIdx, vx, vy, customName, isMine, bubbleText, bubbleUntil) {
        const sk = SHOP_ITEMS[skinIdx % SHOP_ITEMS.length] || SHOP_ITEMS[0];
        const now = Date.now();
        const isMoving = Math.hypot(vx, vy) > 0.2;
        const walkPhase = isMoving ? Math.sin(now / 50) : 0;
        const hopY = isMoving ? Math.abs(Math.sin(now / 50)) * 2.5 : 0;
        const isBlink = (now + (isCat ? 0 : 800)) % 3300 > 3140;
        const lookX = vx > 0.2 ? 2 : (vx < -0.2 ? -2 : 0);

        ctx.save();
        ctx.fillStyle = "rgba(25, 31, 40, 0.12)";
        ctx.beginPath(); ctx.ellipse(cx, cy + 16, 13, 3.5, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(cx, cy + 15 - hopY);
        ctx.strokeStyle = "#191F28";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 背部白鸦羽翼
        if (sk.id === "wings") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(-14, -13, 6, 3.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(14, -13, 6, 3.5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 一笔连贯梨形糯米团子身体
        const lFoot = isMoving ? walkPhase * 2 : 0;
        const rFoot = isMoving ? -walkPhase * 2 : 0;
        ctx.fillStyle = isCat ? "#FFFFFF" : "#E5E8EB";
        ctx.beginPath();
        if (isCat) {
            ctx.moveTo(-6, -32);
            ctx.quadraticCurveTo(-12, -40, -14, -37);
            ctx.quadraticCurveTo(-16, -33, -13, -26);
            ctx.bezierCurveTo(-18, -20, -16, -12, -12, -5);
            ctx.quadraticCurveTo(-10, 0 + lFoot, -5, -1 + lFoot);
            ctx.quadraticCurveTo(0, -2, 5, -1 + rFoot);
            ctx.quadraticCurveTo(10, 0 + rFoot, 12, -5);
            ctx.bezierCurveTo(16, -12, 18, -20, 13, -26);
            ctx.quadraticCurveTo(16, -33, 14, -37);
            ctx.quadraticCurveTo(12, -40, 6, -32);
            ctx.quadraticCurveTo(0, -34, -6, -32);
        } else {
            ctx.moveTo(0, -33);
            ctx.bezierCurveTo(-12, -33, -17, -23, -14, -16);
            ctx.bezierCurveTo(-15, -10, -13, -4, -10, -2);
            ctx.quadraticCurveTo(-7, 1 + lFoot, -4, -1 + lFoot);
            ctx.quadraticCurveTo(0, -2, 4, -1 + rFoot);
            ctx.quadraticCurveTo(7, 1 + rFoot, 10, -2);
            ctx.bezierCurveTo(13, -4, 15, -10, 14, -16);
            ctx.bezierCurveTo(17, -23, 12, -33, 0, -33);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // 小狗两侧炭灰垂耳
        if (!isCat) {
            ctx.fillStyle = "#4E5968";
            ctx.beginPath(); ctx.ellipse(-13.5, -22, 3.8, 7, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(13.5, -22, 3.8, 7, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 配饰：守夜人斗篷 / 领结 / 星环 / 王冠
        if (sk.id === "cape") {
            ctx.fillStyle = "#191F28";
            ctx.beginPath(); ctx.roundRect(-10, -14, 20, 7, 3); ctx.fill();
        } else if (sk.id === "ribbon") {
            ctx.fillStyle = "#191F28";
            ctx.beginPath(); ctx.moveTo(-5, -14); ctx.lineTo(5, -10); ctx.lineTo(5, -14); ctx.lineTo(-5, -10); ctx.closePath(); ctx.fill();
        } else if (sk.id === "halo") {
            ctx.strokeStyle = "#8B95A1"; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.ellipse(0, -39, 8, 2.2, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2.2;
        } else if (sk.id === "crown") {
            ctx.fillStyle = "#D1D6DB";
            ctx.beginPath(); ctx.moveTo(-6, -33); ctx.lineTo(-5, -40); ctx.lineTo(0, -36); ctx.lineTo(5, -40); ctx.lineTo(6, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // 低眼位豆豆眼与小鼻头
        const ey = -21;
        ctx.fillStyle = "#D1D6DB";
        ctx.beginPath(); ctx.ellipse(lookX - 8, ey + 2.4, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(lookX + 8, ey + 2.4, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();

        if (isBlink) {
            ctx.beginPath();
            ctx.moveTo(lookX - 6.5, ey); ctx.lineTo(lookX - 3.5, ey);
            ctx.moveTo(lookX + 3.5, ey); ctx.lineTo(lookX + 6.5, ey);
            ctx.stroke();
        } else {
            ctx.fillStyle = "#191F28";
            ctx.beginPath();
            ctx.arc(lookX - 5, ey, 2.2, 0, Math.PI * 2);
            ctx.arc(lookX + 5, ey, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(lookX - 5.6, ey - 0.7, 0.85, 0, Math.PI * 2);
            ctx.arc(lookX + 4.4, ey - 0.7, 0.85, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.beginPath();
        ctx.moveTo(lookX - 2.4, ey + 3);
        ctx.quadraticCurveTo(lookX - 1.2, ey + 4.4, lookX, ey + 2.6);
        ctx.quadraticCurveTo(lookX + 1.2, ey + 4.4, lookX + 2.4, ey + 3);
        ctx.stroke();

        ctx.restore();

        // 头顶名字与实时对话气泡
        ctx.save();
        if (customName) {
            ctx.font = "800 10.5px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = isMine ? "#191F28" : "#8B95A1";
            ctx.fillText(isMine ? `▼ ${customName}` : customName, cx, cy - 28 - hopY);
        }
        if (bubbleText && now < bubbleUntil) {
            ctx.font = "700 11.5px -apple-system, sans-serif";
            const tw = Math.min(220, Math.max(48, ctx.measureText(bubbleText).width + 20));
            const bx = Math.max(8, Math.min(900 - tw - 8, cx - tw / 2));
            const by = cy - 55 - hopY;

            ctx.fillStyle = isCat ? "#191F28" : "#FFFFFF";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.roundRect(bx, by, tw, 23, 11.5); ctx.fill(); ctx.stroke();

            ctx.fillStyle = isCat ? "#FFFFFF" : "#191F28";
            ctx.textAlign = "center";
            ctx.fillText(bubbleText.slice(0, 18), bx + tw / 2, by + 15.5);
        }
        ctx.restore();
    }

    const previewCache = {};
    function getSkinPreviewUrl(skinIdx) {
        if (previewCache[skinIdx]) return previewCache[skinIdx];
        const c = doc.createElement("canvas");
        c.width = 104; c.height = 56;
        const cCtx = c.getContext("2d");
        drawMonochromeMochiPet(cCtx, 28, 34, true, skinIdx, 0, 0, "", false, "", 0);
        drawMonochromeMochiPet(cCtx, 76, 34, false, skinIdx, 0, 0, "", false, "", 0);
        const u = c.toDataURL();
        previewCache[skinIdx] = u;
        return u;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🔦 核心5：非对称视野迷宫引擎 (P1看墙与钥匙，P2看幽灵与陷阱 + 声波冻结与引路光标)
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false;
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    let p1 = { x: 70, y: 260, vx: 0, vy: 0, r: 14, atExit: false, bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 115, y: 260, vx: 0, vy: 0, r: 14, atExit: false, bubbleText: "", bubbleUntil: 0 };
    let beacons = []; // P1 放置的全图可见引路光标 [{x, y, timer}]
    let sonarPulse = null; // P2 释放的声波净化圆环 {x, y, r, maxR}
    let ghostsFrozenUntil = 0;
    let moveDir = { up: false, down: false, left: false, right: false };
    let clearLock = false;
    let lastNetSync = 0;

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

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + LEVELS.length) % LEVELS.length;
        const s = loadSave(); s.levelIdx = curLevelIdx; saveGame(s);

        const raw = LEVELS[curLevelIdx];
        activeLevel = JSON.parse(JSON.stringify(raw));
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, r: 14, atExit: false, bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, r: 14, atExit: false, bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };
        beacons = [];
        sonarPulse = null;
        ghostsFrozenUntil = 0;
        clearLock = false;
        refreshHudText();

        if (broadcast) publish({ type: "CHANGE_LV", levelIdx: curLevelIdx });
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    function sendChatMessage(rawText) {
        const txt = String(rawText || "").trim();
        if (!txt) return;
        const s = loadSave();
        const myPet = s.myRole === "P1" ? p1 : p2;
        const myName = s.myRole === "P1" ? (s.p1Name || "白昼") : (s.p2Name || "夜歌");
        myPet.bubbleText = txt;
        myPet.bubbleUntil = Date.now() + 4500;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", roleName: myName, text: txt });
        if (s.chatMsgs.length > 30) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", role: s.myRole, roleName: myName, text: txt });
        refreshMiniChatLogUI();
    }

    function refreshMiniChatLogUI() {
        const listEl = doc.getElementById("lab-chat-list");
        if (!listEl) return;
        const s = loadSave();
        listEl.innerHTML = (s.chatMsgs || []).slice(-6).map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:10px;">${m.text}</div>`;
            return `
                <div style="color:#191F28;word-break:break-all;">
                    <b style="font-weight:800;">${(m.roleName || "搭档").replace(/</g, "&lt;")}:</b>
                    <span> ${(m.text || "").replace(/</g, "&lt;")}</span>
                </div>
            `;
        }).join("");
        listEl.scrollTop = listEl.scrollHeight;
    }

    async function connectRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const s = loadSave(); s.roomCode = clean; saveGame(s);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            if (win.__smtLabHbTimer) clearInterval(win.__smtLabHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_lab_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtLabMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, skinIdx: cur.skinIdx, levelIdx: curLevelIdx });
                        refreshHudText();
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
                    if (data.p1Name) cur.p1Name = data.p1Name;
                    if (data.p2Name) cur.p2Name = data.p2Name;
                    if (Number.isFinite(data.skinIdx)) cur.skinIdx = data.skinIdx;
                    saveGame(cur);

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "P1" ? "P2" : "P1";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, skinIdx: cur.skinIdx, levelIdx: curLevelIdx });
                        showToast("已与搭档连线：一人看迷宫墙壁，一人看暗影幽灵");
                        refreshHudText();
                    } else if (data.type === "ACK" || data.type === "RENAME") {
                        refreshHudText();
                    } else if (data.type === "STATE") {
                        if (cur.myRole === "P1" && data.p2) { p2.x = data.p2.x; p2.y = data.p2.y; p2.vx = data.p2.vx; p2.vy = data.p2.vy; }
                        else if (cur.myRole === "P2" && data.p1) { p1.x = data.p1.x; p1.y = data.p1.y; p1.vx = data.p1.vx; p1.vy = data.p1.vy; }
                    } else if (data.type === "SKILL_BEACON") {
                        beacons.push({ x: data.x, y: data.y, timer: 600 });
                        showToast("提灯人放置了一枚【引路光标】");
                    } else if (data.type === "SKILL_SONAR") {
                        sonarPulse = { x: data.x, y: data.y, r: 10, maxR: 220 };
                        ghostsFrozenUntil = Date.now() + 4000;
                        showToast("聆听者释放【声波净化】：全场幽灵已冻结 4 秒");
                    } else if (data.type === "CHAT" && data.text) {
                        const targetPet = data.role === "P1" ? p1 : p2;
                        targetPet.bubbleText = data.text;
                        targetPet.bubbleUntil = Date.now() + 4800;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", roleName: data.roleName || "搭档", text: data.text });
                        saveGame(cur);
                        refreshMiniChatLogUI();
                    } else if (data.type === "CHANGE_LV" && Number.isFinite(data.levelIdx)) {
                        initLevel(data.levelIdx, false);
                    }
                } catch (e) {}
            });

            win.__smtLabHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) publish({ type: "HB" });
            }, 3500);
        } catch (e) {}
    }

    function triggerRoleSkill() {
        const s = loadSave();
        if (s.myRole === "P1") {
            // P1 提灯人专属技能：在脚下放置一枚 P2 也能清晰看见的【引路光标】
            beacons.push({ x: Math.round(p1.x), y: Math.round(p1.y), timer: 600 });
            publish({ type: "SKILL_BEACON", x: Math.round(p1.x), y: Math.round(p1.y) });
            showToast("已放置【引路光标】，搭档在黑暗中也能看见此标记");
        } else {
            // P2 聆听者专属技能：释放【声波脉冲】，将全场暗影幽灵定身冻结 4 秒并短暂照亮给 P1 看！
            sonarPulse = { x: Math.round(p2.x), y: Math.round(p2.y), r: 10, maxR: 220 };
            ghostsFrozenUntil = Date.now() + 4000;
            publish({ type: "SKILL_SONAR", x: Math.round(p2.x), y: Math.round(p2.y) });
            showToast("已释放【声波净化】：全场暗影幽灵冻结 4 秒");
        }
    }

    function circleRectHit(cx, cy, cr, rx, ry, rw, rh) {
        const testX = Math.max(rx, Math.min(cx, rx + rw));
        const testY = Math.max(ry, Math.min(cy, ry + rh));
        return Math.hypot(cx - testX, cy - testY) <= cr;
    }

    const WORLD_W = 900, WORLD_H = 520;

    function renderLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtLabLoop = requestAnimationFrame(renderLoop);
            return;
        }
        const cvs = doc.getElementById("lab-cvs");
        if (!cvs || !activeLevel) {
            win.__smtLabLoop = requestAnimationFrame(renderLoop);
            return;
        }

        const save = loadSave();
        const role = save.myRole;
        const me = role === "P1" ? p1 : p2;

        // 1. 四向移动与迷宫墙壁碰撞检测 (即使 P2 看不见墙壁，撞上墙壁也会被实体阻挡！)
        const spd = 3.6;
        me.vx = (moveDir.right ? spd : 0) - (moveDir.left ? spd : 0);
        me.vy = (moveDir.down ? spd : 0) - (moveDir.up ? spd : 0);

        const moveActorWithWalls = (act, isMine) => {
            if (!isMine && friendOnline) return;
            const nextX = Math.max(24, Math.min(WORLD_W - 24, act.x + act.vx));
            let hitX = false;
            for (const w of activeLevel.walls) {
                if (circleRectHit(nextX, act.y, act.r, w.x, w.y, w.w, w.h)) { hitX = true; break; }
            }
            if (!hitX) act.x = nextX;

            const nextY = Math.max(28, Math.min(WORLD_H - 24, act.y + act.vy));
            let hitY = false;
            for (const w of activeLevel.walls) {
                if (circleRectHit(act.x, nextY, act.r, w.x, w.y, w.w, w.h)) { hitY = true; break; }
            }
            if (!hitY) act.y = nextY;
        };

        moveActorWithWalls(p1, role === "P1");
        moveActorWithWalls(p2, role === "P2");

        // 2. 更新暗影幽灵巡逻与碰撞判定
        const now = Date.now();
        const isFrozen = now < ghostsFrozenUntil;
        activeLevel.ghosts.forEach((gh) => {
            if (!isFrozen) {
                gh.x += gh.vx; gh.y += gh.vy;
                if (gh.vx !== 0 && (gh.x <= gh.minX || gh.x >= gh.maxX)) gh.vx *= -1;
                if (gh.vy !== 0 && (gh.y <= gh.minY || gh.y >= gh.maxY)) gh.vy *= -1;
            }
            // 检测玩家是否撞上幽灵
            [p1, p2].forEach((act, idx) => {
                if (Math.hypot(act.x - gh.x, act.y - gh.y) < act.r + gh.r - 2) {
                    const sp = idx === 0 ? LEVELS[curLevelIdx].spawnP1 : LEVELS[curLevelIdx].spawnP2;
                    act.x = sp.x; act.y = sp.y;
                    showToast("触碰暗影幽灵，已被送回起点");
                }
            });
        });

        // 3. 检测地刺陷阱碰撞
        activeLevel.traps.forEach((tr) => {
            [p1, p2].forEach((act, idx) => {
                if (circleRectHit(act.x, act.y, act.r - 2, tr.x, tr.y, tr.w, tr.h)) {
                    const sp = idx === 0 ? LEVELS[curLevelIdx].spawnP1 : LEVELS[curLevelIdx].spawnP2;
                    act.x = sp.x; act.y = sp.y;
                    showToast("误入隐形地刺禁区，已返回起点");
                }
            });
        });

        // 4. 拾取密码钥匙
        let allKeysCollected = true;
        activeLevel.keys.forEach((k) => {
            if (k.collected) return;
            if (Math.hypot(p1.x - k.x, p1.y - k.y) < 24 || Math.hypot(p2.x - k.x, p2.y - k.y) < 24) {
                k.collected = true;
                const cur = loadSave(); cur.coins = (cur.coins || 0) + 50; saveGame(cur);
                refreshHudText();
                showToast("已拾取圣殿密钥 (+50 金币)");
            } else {
                allKeysCollected = false;
            }
        });

        // 5. 检测双人是否集齐钥匙并同时抵达破晓出口大门
        const ex = activeLevel.exit;
        p1.atExit = circleRectHit(p1.x, p1.y, p1.r, ex.x, ex.y, ex.w, ex.h);
        p2.atExit = circleRectHit(p2.x, p2.y, p2.r, ex.x, ex.y, ex.w, ex.h);
        if (allKeysCollected && p1.atExit && p2.atExit && !clearLock) {
            clearLock = true;
            const cur = loadSave();
            cur.coins = (cur.coins || 0) + 150;
            if (!cur.clearedLevels.includes(curLevelIdx + 1)) cur.clearedLevels.push(curLevelIdx + 1);
            saveGame(cur);
            refreshHudText();
            showToast("成功逃出微光迷宫 (+150 金币)，即将进入下一章");
            setTimeout(() => initLevel(curLevelIdx + 1, true), 1300);
        }

        if (now - lastNetSync > 55) {
            lastNetSync = now;
            publish({
                type: "STATE",
                p1: role === "P1" ? { x: Math.round(p1.x), y: Math.round(p1.y), vx: p1.vx, vy: p1.vy } : undefined,
                p2: role === "P2" ? { x: Math.round(p2.x), y: Math.round(p2.y), vx: p2.vx, vy: p2.vy } : undefined
            });
        }

        // ══════════════════════════════════════════════════════════════════════
        // 🎬 非对称视野渲染 (P1 视角显示墙壁与钥匙，P2 视角显示幽灵与陷阱！)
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

        const padX = 12, padY = 50;
        const fitScale = Math.min((cssW - padX * 2) / WORLD_W, (cssH - padY * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        // 1. 迷宫画板底色（P1 为白昼提灯视野，P2 为暗夜声波视野）
        ctx.fillStyle = role === "P1" ? "#FFFFFF" : "#EAECEF";
        ctx.strokeStyle = "#191F28";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(0, 0, WORLD_W, WORLD_H, 22); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = role === "P1" ? "#F2F4F7" : "#DCE1E8";
        ctx.lineWidth = 1;
        for (let gx = 45; gx < WORLD_W; gx += 45) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD_H); ctx.stroke(); }
        for (let gy = 45; gy < WORLD_H; gy += 45) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(WORLD_W, gy); ctx.stroke(); }

        ctx.fillStyle = "#4E5968";
        ctx.font = "700 12.5px -apple-system, sans-serif";
        ctx.fillText(
            role === "P1"
                ? `【当前：P1 提灯视野】你能看见墙壁与密钥，但看不见幽灵与地刺，请听从 P2 指引`
                : `【当前：P2 聆听视野】你能看见巡逻幽灵与地刺禁区，但看不见迷宫墙壁，请为 P1 护航`,
            26, 32
        );

        // 2. 绘制出口破晓大门 (双方均可见)
        ctx.fillStyle = allKeysCollected ? "#E5E8EB" : "#F2F4F7";
        ctx.strokeStyle = "#191F28";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#191F28";
        ctx.font = "800 10.5px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(allKeysCollected ? "EXIT (OPEN)" : "LOCKED", ex.x + ex.w / 2, ex.y + 26);
        ctx.fillText(`${(p1.atExit ? 1 : 0) + (p2.atExit ? 1 : 0)}/2`, ex.x + ex.w / 2, ex.y + 44);
        ctx.textAlign = "left";

        // 3. 🧱 迷宫实体墙壁与密钥：仅 P1 (提灯人) 可见！（或当 P2 贴墙极近时显出微弱轮廓）
        if (role === "P1") {
            activeLevel.walls.forEach((w) => {
                ctx.fillStyle = "#191F28";
                ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 6); ctx.fill();
            });
            activeLevel.keys.forEach((k) => {
                if (k.collected) return;
                ctx.save();
                ctx.translate(k.x, k.y + Math.sin(now / 200) * 3);
                ctx.fillStyle = "#191F28"; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(0, -5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillRect(-2, 1, 4, 11); ctx.fillRect(2, 7, 4, 3);
                ctx.fillStyle = "#191F28"; ctx.font = "800 10px sans-serif"; ctx.fillText("KEY", -10, -15);
                ctx.restore();
            });
        }

        // 4. 👻 暗影幽灵与地刺禁区：仅 P2 (聆听者) 可见！（或当 P2 释放声波冻结期间短暂显形给 P1 看！）
        if (role === "P2" || isFrozen) {
            activeLevel.traps.forEach((tr) => {
                ctx.fillStyle = "rgba(25, 31, 40, 0.14)";
                ctx.strokeStyle = "#191F28";
                ctx.lineWidth = 1.6;
                ctx.setLineDash([4, 4]);
                ctx.strokeRect(tr.x, tr.y, tr.w, tr.h);
                ctx.setLineDash([]);
                ctx.fillStyle = "#191F28";
                ctx.font = "800 10px sans-serif";
                ctx.textAlign = "center";
                ctx.fillText("TRAP 禁区", tr.x + tr.w / 2, tr.y + tr.h / 2 + 4);
                ctx.textAlign = "left";
            });

            activeLevel.ghosts.forEach((gh) => {
                ctx.save();
                ctx.translate(gh.x, gh.y);
                ctx.fillStyle = isFrozen ? "#8B95A1" : "#191F28";
                ctx.beginPath();
                ctx.arc(0, -4, gh.r, Math.PI, 0);
                ctx.lineTo(gh.r, gh.r);
                ctx.lineTo(gh.r * 0.4, gh.r * 0.65);
                ctx.lineTo(0, gh.r);
                ctx.lineTo(-gh.r * 0.4, gh.r * 0.65);
                ctx.lineTo(-gh.r, gh.r);
                ctx.closePath();
                ctx.fill();
                // 幽灵白色空洞眼
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath(); ctx.arc(-6, -4, 3, 0, Math.PI * 2); ctx.arc(6, -4, 3, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#191F28";
                ctx.font = "800 9.5px sans-serif";
                ctx.textAlign = "center";
                ctx.fillText(isFrozen ? "FROZEN" : "SHADOW", 0, -gh.r - 8);
                ctx.restore();
            });
        }

        // 5. 绘制 P1 放置的引路光标与 P2 释放的声波脉冲环 (双方均可见！)
        for (let i = beacons.length - 1; i >= 0; i--) {
            const b = beacons[i];
            b.timer--;
            if (b.timer <= 0) { beacons.splice(i, 1); continue; }
            ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(b.x, b.y, 10 + Math.sin(now / 150) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = "#191F28"; ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2); ctx.fill();
        }

        if (sonarPulse) {
            sonarPulse.r += 6;
            ctx.strokeStyle = "#191F28"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(sonarPulse.x, sonarPulse.y, sonarPulse.r, 0, Math.PI * 2); ctx.stroke();
            if (sonarPulse.r >= sonarPulse.maxR) sonarPulse = null;
        }

        // 6. 绘制 P1 (提灯白猫) 与 P2 (聆听灰狗)
        drawMonochromeMochiPet(ctx, p1.x, p1.y, true, save.skinIdx || 0, p1.vx, p1.vy, save.p1Name || "白昼", role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawMonochromeMochiPet(ctx, p2.x, p2.y, false, save.skinIdx || 0, p2.vx, p2.vy, save.p2Name || "夜歌", role === "P2", p2.bubbleText, p2.bubbleUntil);

        ctx.restore();
        win.__smtLabLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：全屏界面、居中安全区菜单、横屏顺向打字盘与桌面图标挂载
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("lab-lv-title");
        const coinEl = doc.getElementById("lab-coin-txt");
        const roleEl = doc.getElementById("lab-role-txt");
        const skillEl = doc.getElementById("lab-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `视角: ${s.p1Name}·看墙 (点此切${s.p2Name}·看怪)`
                : `视角: ${s.p2Name}·看怪 (点此切${s.p1Name}·看墙)`;
        }
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "放光标" : "冻幽灵";
    }

    function openMenuModal(tab = "hub") {
        const backdrop = doc.getElementById("lab-modal-backdrop");
        const sheet = doc.getElementById("lab-modal-sheet");
        if (!backdrop || !sheet) return;
        const s = loadSave();

        if (tab === "shop") {
            const curPv = getSkinPreviewUrl(s.skinIdx || 0);
            const cards = SHOP_ITEMS.map((it, idx) => {
                const owned = s.ownedSkins.includes(it.id);
                const eq = s.skinIdx === idx;
                const pv = getSkinPreviewUrl(idx);
                return `
                    <div data-buyidx="${idx}" style="background:${eq ? "#191F28" : "#F2F4F7"};color:${eq ? "#FFFFFF" : "#191F28"};border:1px solid #D1D6DB;border-radius:16px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${pv}" style="width:76px;height:42px;object-fit:contain;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:10px;padding:2px 4px;flex-shrink:0;" />
                            <div>
                                <div style="font-size:12.5px;font-weight:800;">${it.name}</div>
                                <div style="font-size:10px;opacity:0.75;margin-top:2px;">${it.desc}</div>
                            </div>
                        </div>
                        <span class="lab-pill ${eq ? "" : "dark"}">${eq ? "穿戴中" : (owned ? "换上" : `${it.price} 金币`)}</span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E5E8EB;padding-bottom:10px;">
                    <span class="lab-pill" id="lab-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:14px;font-weight:800;">水墨装扮商店</span>
                    <span class="lab-pill" id="lab-free-coin">+100金币 (${s.coins})</span>
                </div>
                <div style="background:#F2F4F7;border-radius:16px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;">
                    <img src="${curPv}" style="width:100px;height:54px;object-fit:contain;background:#FFFFFF;border-radius:12px;padding:4px;" />
                    <span class="lab-pill dark" id="lab-close-shop">返回游戏 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">${cards}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("lab-back-hub").onclick = () => openMenuModal("hub");
            doc.getElementById("lab-close-shop").onclick = () => backdrop.classList.remove("open");
            doc.getElementById("lab-free-coin").onclick = () => {
                const cur = loadSave(); cur.coins += 100; saveGame(cur);
                refreshHudText(); openMenuModal("shop");
            };
            sheet.querySelectorAll("[data-buyidx]").forEach((c) => {
                c.onclick = () => {
                    const idx = Number(c.getAttribute("data-buyidx"));
                    const item = SHOP_ITEMS[idx];
                    const cur = loadSave();
                    if (cur.ownedSkins.includes(item.id)) {
                        cur.skinIdx = idx; saveGame(cur);
                    } else {
                        if (cur.coins < item.price) { showToast("金币不足"); return; }
                        cur.coins -= item.price; cur.ownedSkins.push(item.id); cur.skinIdx = idx; saveGame(cur);
                    }
                    publish({ type: "JOIN", p1Name: cur.p1Name, p2Name: cur.p2Name, role: cur.myRole, skinIdx: cur.skinIdx, levelIdx: curLevelIdx });
                    refreshHudText(); openMenuModal("shop");
                };
            });
            return;
        }

        if (tab === "codex") {
            const lvHtml = LEVELS.map((lv, idx) => `
                <div data-picklv="${idx}" style="background:${curLevelIdx === idx ? "#191F28" : "#F2F4F7"};color:${curLevelIdx === idx ? "#FFFFFF" : "#191F28"};border:1px solid #D1D6DB;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div>
                        <div style="font-size:12px;font-weight:800;">${lv.name}</div>
                        <div style="font-size:10px;opacity:0.75;margin-top:2px;">${lv.sub}</div>
                    </div>
                    <span style="font-size:11px;font-weight:700;">进入</span>
                </div>
            `).join("");

            const codexHtml = CODEX_LIST.map((it, idx) => {
                const unlocked = (s.clearedLevels || []).includes(idx + 1);
                return `
                    <div style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                        <div style="width:32px;height:32px;border-radius:8px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;">${unlocked ? SVG.star : SVG.lock}</div>
                        <div>
                            <div style="font-size:12px;font-weight:800;">${it.name}</div>
                            <div style="font-size:10px;color:#4E5968;margin-top:2px;">${it.desc}</div>
                        </div>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E5E8EB;padding-bottom:10px;">
                    <span class="lab-pill" id="lab-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:13.5px;font-weight:800;">8大迷宫选关 & 纪念图鉴</span>
                    <span class="lab-pill dark" id="lab-close-codex">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${lvHtml}</div>
                <div style="font-size:12px;font-weight:800;color:#4E5968;margin-top:4px;">破晓纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${codexHtml}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("lab-back-hub").onclick = () => openMenuModal("hub");
            doc.getElementById("lab-close-codex").onclick = () => backdrop.classList.remove("open");
            sheet.querySelectorAll("[data-picklv]").forEach((r) => {
                r.onclick = () => { initLevel(Number(r.getAttribute("data-picklv")), true); backdrop.classList.remove("open"); };
            });
            return;
        }

        const curPv = getSkinPreviewUrl(s.skinIdx || 0);
        sheet.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E5E8EB;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">微光迷宫 · 菜单与角色取名</span>
                <span class="lab-pill dark" id="lab-close-modal">返回游戏 ✕</span>
            </div>

            <div style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:12px;display:flex;align-items:center;gap:12px;">
                <img src="${curPv}" style="width:96px;height:52px;object-fit:contain;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:12px;padding:4px;flex-shrink:0;" />
                <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11px;font-weight:800;min-width:56px;">提灯名字</span>
                        <input type="text" id="lab-inp-p1" value="${(s.p1Name || "白昼").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:26px;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:6px;padding:0 8px;font-size:11.5px;font-weight:700;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11px;font-weight:800;min-width:56px;">聆听名字</span>
                        <input type="text" id="lab-inp-p2" value="${(s.p2Name || "夜歌").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:26px;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:6px;padding:0 8px;font-size:11.5px;font-weight:700;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                </div>
                <span class="lab-pill dark" id="lab-save-names">保存</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="lab-m-shop" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">水墨装扮商店</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">当前金币: ${s.coins} · 实时预览</div>
                </div>
                <div id="lab-m-codex" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">8大迷宫 & 图鉴</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">自由选关 · 查看破晓纪念物</div>
                </div>
                <div id="lab-m-orient" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="lab-m-room" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">${friendOnline ? "已与搭档连线" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <button type="button" id="lab-bot-close" style="height:38px;width:100%;background:#191F28;color:#FFFFFF;border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("lab-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("lab-bot-close").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("lab-save-names").onclick = () => {
            const n1 = (doc.getElementById("lab-inp-p1")?.value || "白昼").trim() || "白昼";
            const n2 = (doc.getElementById("lab-inp-p2")?.value || "夜歌").trim() || "夜歌";
            const cur = loadSave(); cur.p1Name = n1; cur.p2Name = n2; saveGame(cur);
            publish({ type: "RENAME", p1Name: n1, p2Name: n2 });
            refreshHudText();
            showToast(`已保存名字：${n1} & ${n2}`);
        };
        doc.getElementById("lab-m-shop").onclick = () => openMenuModal("shop");
        doc.getElementById("lab-m-codex").onclick = () => openMenuModal("codex");
        doc.getElementById("lab-m-orient").onclick = () => {
            const cur = loadSave(); cur.isLandscape = !cur.isLandscape; saveGame(cur);
            backdrop.classList.remove("open"); refreshHudText();
        };
        doc.getElementById("lab-m-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", s.roomCode || "0520");
            if (r && r.trim()) { connectRoom(r.trim()); backdrop.classList.remove("open"); }
        };
    }

    const QUICK_PHRASES = [
        "左边有幽灵别动", "右边有隐形地刺", "跟着我的光标走", "快放声波冻住怪",
        "钥匙在上面路口", "钥匙在下面死角", "门开了快去出口", "跟紧我别走丢！"
    ];

    function renderApp() {
        const s = loadSave();
        if (!activeLevel) initLevel(s.levelIdx || 0, false);

        overlay.innerHTML = `
            <canvas id="lab-cvs"></canvas>

            <div class="lab-top-hud">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="lab-pill" id="lab-btn-exit">${SVG.back}<span>退出</span></span>
                    <span id="lab-lv-title" style="font-size:12.5px;font-weight:800;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="lab-pill" id="lab-btn-shop-quick">${SVG.coin}<span id="lab-coin-txt">${s.coins}</span></span>
                    <span class="lab-pill dark" id="lab-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <!-- 右下角默认收起的迷你消息胶囊 (0遮挡跑图视野！) -->
            <div class="lab-chat-hud collapsed" id="lab-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="lab-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:800;">
                        ${SVG.chat}<span id="lab-chat-fold-txt">发话</span>
                    </span>
                </div>
                <div class="lab-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="lab-chat-list" id="lab-chat-list"></div>
                    <div style="display:flex;align-items:center;gap:4px;">
                        <input type="text" class="lab-chat-inp" id="lab-chat-inp" placeholder="发话指挥…" />
                        <span class="lab-pill dark" id="lab-chat-send" style="height:25px!important;padding:0 8px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <!-- 横屏顺向快捷打字盘 -->
            <div id="lab-land-kb-modal">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:12px;font-weight:800;">点击战术短语直接发头顶气泡</span>
                    <span class="lab-pill" id="lab-kb-close" style="height:26px!important;">关闭 ✕</span>
                </div>
                <div class="lab-phrase-grid">
                    ${QUICK_PHRASES.map((p) => `<div class="lab-phrase-chip" data-lphrase="${p}">${p}</div>`).join("")}
                </div>
            </div>

            <!-- 底部四向十字键 + 视角切换 + 专属技能 -->
            <div class="lab-bottom-hud">
                <div class="lab-dpad">
                    <div></div>
                    <div class="lab-key" id="lab-k-up">${SVG.arrUp}</div>
                    <div></div>
                    <div class="lab-key" id="lab-k-left">${SVG.arrLeft}</div>
                    <div class="lab-key" id="lab-k-down">${SVG.arrDown}</div>
                    <div class="lab-key" id="lab-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="lab-pill dark" id="lab-btn-role" style="height:30px!important;font-size:11px!important;">
                        ${SVG.eye}<span id="lab-role-txt">切换视角</span>
                    </span>
                    <span id="lab-btn-reset" style="font-size:10px;font-weight:700;color:#4E5968;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="lab-skill-btn" id="lab-k-skill">
                    ${SVG.spark}
                    <span id="lab-skill-txt" style="font-size:10px;font-weight:800;">放光标</span>
                </div>
            </div>

            <div class="lab-modal-backdrop" id="lab-modal-backdrop">
                <div class="lab-modal-sheet" id="lab-modal-sheet"></div>
            </div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("lab-btn-exit").onclick = () => { overlay.classList.remove("open"); overlay.style.display = "none"; };
        doc.getElementById("lab-btn-menu").onclick = () => openMenuModal("hub");
        doc.getElementById("lab-btn-shop-quick").onclick = () => openMenuModal("shop");
        doc.getElementById("lab-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("lab-modal-backdrop").onclick = (e) => {
            if (e.target.id === "lab-modal-backdrop") e.currentTarget.classList.remove("open");
        };

        doc.getElementById("lab-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        const chatHud = doc.getElementById("lab-chat-hud");
        const kbModal = doc.getElementById("lab-land-kb-modal");
        doc.getElementById("lab-toggle-chat").onclick = () => {
            if (overlay.classList.contains("is-land")) {
                kbModal.classList.toggle("open");
            } else {
                chatHud.classList.toggle("collapsed");
            }
        };
        doc.getElementById("lab-kb-close").onclick = () => kbModal.classList.remove("open");
        kbModal.querySelectorAll("[data-lphrase]").forEach((ch) => {
            ch.onclick = () => {
                sendChatMessage(ch.getAttribute("data-lphrase"));
                kbModal.classList.remove("open");
            };
        });

        const chatInp = doc.getElementById("lab-chat-inp");
        const doSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
            chatHud.classList.add("collapsed");
        };
        doc.getElementById("lab-chat-send").onclick = doSend;
        chatInp.onkeydown = (e) => { if (e.key === "Enter") { e.stopPropagation(); doSend(); } };

        const bindHold = (id, dir) => {
            const el = doc.getElementById(id);
            const on = (e) => { e.preventDefault(); el.classList.add("held"); moveDir[dir] = true; };
            const off = () => { el.classList.remove("held"); moveDir[dir] = false; };
            el.addEventListener("touchstart", on, { passive: false });
            el.addEventListener("touchend", off);
            el.addEventListener("mousedown", on);
            el.addEventListener("mouseup", off);
            el.addEventListener("mouseleave", off);
        };
        bindHold("lab-k-up", "up");
        bindHold("lab-k-down", "down");
        bindHold("lab-k-left", "left");
        bindHold("lab-k-right", "right");

        const sBtn = doc.getElementById("lab-k-skill");
        sBtn.addEventListener("touchstart", (e) => { e.preventDefault(); triggerRoleSkill(); }, { passive: false });
        sBtn.addEventListener("mousedown", triggerRoleSkill);
    }

    function openLabApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        overlay.classList.add("open");
        renderApp();
        syncFullscreenViewport();
    }
    win.__smtOpenLabApp = openLabApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-lab")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-lab"; tile.setAttribute("data-app", "lab");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "微光迷宫";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "미광 미로";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "BLIND";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#191F28" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openLabApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    initLevel(loadSave().levelIdx || 0, false);
    mountDesktopIcon();
    win.__smtLabMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtLabLoop = requestAnimationFrame(renderLoop);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
