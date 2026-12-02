// ==========================================================================
// 🐱🐶🧩 【Sumoul 独立联机大作：《双人同行 v2.0：猫犬奇缘 (냥멍 투게더)》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心升级：
// 1. 【横屏 / 竖屏一键自由切换 + 100%满屏镜头跟随】：彻底告别小画面！支持一键旋转为「90°横屏掌机模式」或「竖屏满屏模式」！
// 2. 【小猫(P1) × 小狗(P2) 矢量萌宠角色 + 8套情侣装扮衣橱】：实时摇耳朵、摇尾巴、眨眼动画，支持互换猫狗装扮（蝴蝶结/天使翼/侦探帽/草莓头套等）！
// 3. 【10大合作机关关卡 + 鱼干/骨头收集 + 12件纪念品图鉴面板】：包含蹦床、钥匙门、激光阵、联动云梯、双机实时同屏闯关！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_itt_v2";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cditt2_room_";
    const MY_CLIENT_ID = "cd_" + Math.random().toString(36).slice(2, 8);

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

    // ══════════════════════════════════════════════════════════════════════════
    // 🎀 核心1：小猫与小狗的 8 套韩系情侣装扮库 + 12 件收集品图鉴库
    // ══════════════════════════════════════════════════════════════════════════
    const PET_SKINS = [
        { id: "default",   name: "原味奶fufu",   desc: "经典黑巧猫 × 奶油修勾", catCol: "#363C48", dogCol: "#FFFFFF", acc: "none" },
        { id: "ribbon",    name: "三丽鸥蝴蝶结", desc: "头顶甜美粉色蝴蝶结发箍", catCol: "#363C48", dogCol: "#FFFDF9", acc: "ribbon" },
        { id: "angel",     name: "纯白天使羽翼", desc: "背后长出软绵绵小翅膀",   catCol: "#4A5261", dogCol: "#FFFFFF", acc: "wings" },
        { id: "detective", name: "福尔摩斯礼帽", desc: "英伦侦探小高帽与领结",   catCol: "#2E333D", dogCol: "#F5EFE6", acc: "hat" },
        { id: "straw",     name: "甜心草莓头套", desc: "戴着粉红草莓针织小帽",   catCol: "#3B3742", dogCol: "#FFF8F8", acc: "berry" },
        { id: "crown",     name: "星光王子公主", desc: "金色迷你小皇冠加冕",     catCol: "#2C303A", dogCol: "#FFFDF5", acc: "crown" },
        { id: "calico",    name: "樱花粉耳限定", desc: "蜜桃粉猫猫 × 焦糖小奶狗", catCol: "#F4A6B8", dogCol: "#E8C3A5", acc: "ribbon" },
        { id: "cool",      name: "汉南洞墨镜潮宠", desc: "酷盖像素小墨镜造型",   catCol: "#22262E", dogCol: "#EAECEF", acc: "glasses" }
    ];

    // 12 件星光收集图鉴（每通关或吃到关卡里的 🐟小鱼干 / 🦴肉骨头 即可自动解锁！）
    const CODEX_ITEMS = [
        { id: "c1", icon: "🐟", name: "金枪鱼猫罐头", desc: "第1关收集品：小猫最爱的汉南洞手作罐头", reqStar: 1 },
        { id: "c2", icon: "🦴", name: "牛奶磨牙骨头", desc: "第2关收集品：修勾藏在枕头底下的宝贝", reqStar: 2 },
        { id: "c3", icon: "🧶", name: "彩色羊绒毛线球", desc: "第3关收集品：两只小家伙滚作一团的玩具", reqStar: 3 },
        { id: "c4", icon: "🔔", name: "纯银双子铃铛", desc: "第4关收集品：只要走近就会叮当作响的默契铃", reqStar: 4 },
        { id: "c5", icon: "🐾", name: "粉色肉垫印章", desc: "第5关收集品：按下了猫猫与狗狗的专属契约", reqStar: 5 },
        { id: "c6", icon: "🍼", name: "温热羊奶瓶",   desc: "第6关收集品：闯关累了就喝一口补充元气", reqStar: 6 },
        { id: "c7", icon: "🎀", name: "蕾丝情侣项圈", desc: "第7关收集品：刻着房间暗号的定制项圈", reqStar: 7 },
        { id: "c8", icon: "🏠", name: "双层毛绒猫狗窝", desc: "第8关收集品：冬天也要挤在一起睡的暖窝", reqStar: 8 },
        { id: "c9", icon: "👑", name: "双人同行纪念章", desc: "第9关收集品：跨越重重机关的黄金勋章", reqStar: 9 },
        { id: "c10",icon: "💌", name: "永恒共生契约书", desc: "第10关终极图鉴：无论多难的关卡都有你陪我过", reqStar: 10 }
    ];

    function loadSave() {
        let rCode = "0520", mName = "铲屎官";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            myName: mName,
            myRole: "P1",         // 'P1' (小猫咪) | 'P2' (小修勾)
            isLandscape: false,   // false: 竖屏满屏模式 | true: 90°横屏掌机满屏模式
            catSkinIdx: 1,
            dogSkinIdx: 1,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {}    // { levelIdx: true }
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode) s.roomCode = rCode;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心2：10 大《双人同行：猫犬奇缘》合作物理关卡 (1000 × 560 宽幅大世界)
    // 包含：重力开关、联动升降梯、弹力猫抓板蹦床(trampoline)、激光墙、专属收集品(🐟鱼干 / 🦴骨头)！
    // ══════════════════════════════════════════════════════════════════════════
    const LEVELS = [
        {
            name: "01 · 屋顶初遇 (踩开关升起断桥)",
            sub: "一人踩住黄色肉垫开关，帮同伴升起吊桥，并吃掉空中的小鱼干与骨头！",
            spawnP1: { x: 70, y: 400 }, spawnP2: { x: 130, y: 400 },
            goal: { x: 860, y: 194, w: 60, h: 76 },
            items: [{ x: 400, y: 340, type: "fish" }, { x: 640, y: 220, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 310, h: 100 },
                { x: 530, y: 460, w: 470, h: 100 },
                { x: 700, y: 270, w: 260, h: 22 }
            ],
            trampolines: [{ x: 580, y: 446, w: 64, h: 14, power: -13.8 }],
            buttons: [{ id: "b1", x: 210, y: 450, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 320, y: 520, w: 200, h: 20, offX: 320, offY: 520, onX: 320, onY: 460, curX: 320, curY: 520 }],
            lasers: []
        },
        {
            name: "02 · 弹力猫抓板 (蹦床与激光门)",
            sub: "踩上绿色弹力蹦床跳上二楼关闭激光墙，解救下层的伙伴！",
            spawnP1: { x: 60, y: 400 }, spawnP2: { x: 115, y: 400 },
            goal: { x: 880, y: 384, w: 60, h: 76 },
            items: [{ x: 320, y: 170, type: "fish" }, { x: 720, y: 390, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 1000, h: 100 },
                { x: 220, y: 230, w: 380, h: 22 }
            ],
            trampolines: [{ x: 130, y: 446, w: 64, h: 14, power: -14.2 }],
            buttons: [{ id: "b1", x: 480, y: 220, w: 50, h: 10, targetId: "l1" }],
            movers: [],
            lasers: [{ id: "l1", x: 560, y: 252, w: 12, h: 208, activeWhenUnpressed: true }]
        },
        {
            name: "03 · 云端猫爪梯 (双电梯空中接力)",
            sub: "小猫按【⚡技能】可在脚下造猫爪云朵垫脚，两人交替踩开关升起双电梯！",
            spawnP1: { x: 60, y: 400 }, spawnP2: { x: 120, y: 400 },
            goal: { x: 860, y: 94, w: 60, h: 76 },
            items: [{ x: 460, y: 270, type: "fish" }, { x: 760, y: 110, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 340, h: 100 },
                { x: 450, y: 330, w: 280, h: 22 },
                { x: 740, y: 170, w: 240, h: 22 }
            ],
            trampolines: [],
            buttons: [
                { id: "b1", x: 240, y: 450, w: 50, h: 10, targetId: "m1" },
                { id: "b2", x: 640, y: 320, w: 50, h: 10, targetId: "m2" }
            ],
            movers: [
                { id: "m1", x: 350, y: 460, w: 90, h: 18, offX: 350, offY: 460, onX: 350, onY: 330, curX: 350, curY: 460 },
                { id: "m2", x: 640, y: 460, w: 90, h: 18, offX: 640, offY: 460, onX: 640, onY: 170, curX: 640, curY: 460 }
            ],
            lasers: []
        },
        {
            name: "04 · 双子钟楼 (左右分头行动)",
            sub: "小猫与小狗分别走左右高台互相踩开关，最后在中央钟楼顶汇合！",
            spawnP1: { x: 440, y: 400 }, spawnP2: { x: 510, y: 400 },
            goal: { x: 470, y: 74, w: 60, h: 76 },
            items: [{ x: 100, y: 260, type: "fish" }, { x: 880, y: 260, type: "bone" }],
            platforms: [
                { x: 260, y: 460, w: 480, h: 100 },
                { x: 40, y: 320, w: 220, h: 20 },
                { x: 740, y: 320, w: 220, h: 20 },
                { x: 360, y: 150, w: 280, h: 22 }
            ],
            trampolines: [
                { x: 280, y: 446, w: 60, h: 14, power: -13.5 },
                { x: 660, y: 446, w: 60, h: 14, power: -13.5 }
            ],
            buttons: [{ id: "b1", x: 80, y: 310, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 645, y: 320, w: 90, h: 18, offX: 645, offY: 320, onX: 645, onY: 150, curX: 645, curY: 320 }],
            lasers: []
        },
        {
            name: "05 · 深渊蹦床群 (空中飞跃大挑战)",
            sub: "连续借助三座高弹力蹦床飞跃深渊，如果队友掉下去就用修勾的【牵引绳】拉上来！",
            spawnP1: { x: 50, y: 300 }, spawnP2: { x: 100, y: 300 },
            goal: { x: 880, y: 144, w: 60, h: 76 },
            items: [{ x: 340, y: 180, type: "fish" }, { x: 600, y: 140, type: "bone" }],
            platforms: [
                { x: 0, y: 370, w: 200, h: 190 },
                { x: 280, y: 430, w: 120, h: 20 },
                { x: 520, y: 380, w: 120, h: 20 },
                { x: 760, y: 220, w: 240, h: 22 }
            ],
            trampolines: [
                { x: 310, y: 416, w: 64, h: 14, power: -14.5 },
                { x: 550, y: 366, w: 64, h: 14, power: -15.2 }
            ],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "06 · 三重光栅迷城 (默契开关配合)",
            sub: "两道激光门交替封锁，一人进门后踩住内部开关接应同伴！",
            spawnP1: { x: 50, y: 400 }, spawnP2: { x: 100, y: 400 },
            goal: { x: 880, y: 384, w: 60, h: 76 },
            items: [{ x: 460, y: 400, type: "fish" }, { x: 680, y: 200, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 1000, h: 100 },
                { x: 560, y: 260, w: 260, h: 20 }
            ],
            trampolines: [{ x: 460, y: 446, w: 60, h: 14, power: -14.0 }],
            buttons: [
                { id: "b1", x: 200, y: 450, w: 50, h: 10, targetId: "l1" },
                { id: "b2", x: 660, y: 250, w: 50, h: 10, targetId: "l2" }
            ],
            movers: [],
            lasers: [
                { id: "l1", x: 340, y: 260, w: 12, h: 200, activeWhenUnpressed: true },
                { id: "l2", x: 760, y: 280, w: 12, h: 180, activeWhenUnpressed: true }
            ]
        },
        {
            name: "07 · 浮空阶梯 (小猫云朵造桥专场)",
            sub: "灵活使用小猫的【⚡猫爪云梯】与小狗的【⚡二段跳+牵引】攀登浮空岛！",
            spawnP1: { x: 50, y: 400 }, spawnP2: { x: 100, y: 400 },
            goal: { x: 860, y: 74, w: 60, h: 76 },
            items: [{ x: 350, y: 310, type: "fish" }, { x: 620, y: 190, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 240, h: 100 },
                { x: 300, y: 370, w: 160, h: 20 },
                { x: 540, y: 260, w: 160, h: 20 },
                { x: 760, y: 150, w: 220, h: 22 }
            ],
            trampolines: [], buttons: [], movers: [], lasers: []
        },
        {
            name: "08 · 升降回廊 (上下层双人护送)",
            sub: "下层伙伴控制移动浮台护送上层伙伴过关！",
            spawnP1: { x: 50, y: 400 }, spawnP2: { x: 100, y: 400 },
            goal: { x: 880, y: 134, w: 60, h: 76 },
            items: [{ x: 500, y: 150, type: "fish" }, { x: 500, y: 400, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 1000, h: 100 },
                { x: 180, y: 210, w: 200, h: 20 },
                { x: 680, y: 210, w: 300, h: 20 }
            ],
            trampolines: [{ x: 90, y: 446, w: 60, h: 14, power: -14.8 }],
            buttons: [{ id: "b1", x: 480, y: 450, w: 60, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 390, y: 360, w: 260, h: 18, offX: 390, offY: 360, onX: 390, onY: 210, curX: 390, curY: 360 }],
            lasers: []
        },
        {
            name: "09 · 星辰之塔 (垂直攀爬配合)",
            sub: "一路向上攀登星辰之塔，沿途收集鱼干与骨头！",
            spawnP1: { x: 440, y: 400 }, spawnP2: { x: 500, y: 400 },
            goal: { x: 460, y: 54, w: 60, h: 76 },
            items: [{ x: 200, y: 300, type: "fish" }, { x: 780, y: 200, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 1000, h: 100 },
                { x: 140, y: 350, w: 240, h: 20 },
                { x: 620, y: 260, w: 240, h: 20 },
                { x: 340, y: 130, w: 300, h: 22 }
            ],
            trampolines: [
                { x: 460, y: 446, w: 64, h: 14, power: -13.5 },
                { x: 220, y: 336, w: 64, h: 14, power: -14.2 },
                { x: 700, y: 246, w: 64, h: 14, power: -14.2 }
            ],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "10 · 终章：猫犬星光神殿 (大结局)",
            sub: "综合运用蹦床、开关、猫爪云梯与狗狗牵引，一起踏入终极星光神殿！",
            spawnP1: { x: 50, y: 400 }, spawnP2: { x: 110, y: 400 },
            goal: { x: 880, y: 84, w: 64, h: 80 },
            items: [{ x: 420, y: 220, type: "fish" }, { x: 720, y: 100, type: "bone" }],
            platforms: [
                { x: 0, y: 460, w: 300, h: 100 },
                { x: 360, y: 340, w: 220, h: 20 },
                { x: 660, y: 164, w: 320, h: 22 }
            ],
            trampolines: [{ x: 440, y: 326, w: 64, h: 14, power: -15.0 }],
            buttons: [{ id: "b1", x: 200, y: 450, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 260, y: 460, w: 90, h: 18, offX: 260, offY: 460, onX: 260, onY: 340, curX: 260, curY: 460 }],
            lasers: []
        }
    ];
    // ══════════════════════════════════════════════════════════════════════════
    // 📱 核心3：支持「90°横屏满屏掌机模式 / 竖屏满屏模式」自由旋转的韩系白灰 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes ittFade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-itt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(18px, env(safe-area-inset-top, 18px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(92vw, 380px) !important; background: #262C36 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: ittFade 0.16s ease forwards !important; }

        /* 主容器：默认竖屏满屏；当加上 .landscape-mode 时，自动旋转 90° 变成全屏横屏掌机！ */
        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #FFFFFF !important; color: #262C36 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: flex !important; }

        /* 🔥 90° 横屏满屏掌机模式 (哪怕手机竖着拿，也能强制全屏横屏超宽视野玩！) */
        @media screen and (orientation: portrait) {
            #st-itt-overlay.landscape-mode {
                width: 100dvh !important;
                height: 100vw !important;
                transform-origin: top left !important;
                transform: rotate(90deg) translateY(-100vw) !important;
            }
        }

        /* 1. 顶部控制栏 */
        #st-itt-overlay .cd-header {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-bottom: 1px solid #EEF0F4 !important;
            padding: max(32px, env(safe-area-inset-top, 32px)) 12px 8px 12px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; z-index: 20 !important;
        }
        #st-itt-overlay.landscape-mode .cd-header {
            padding: 8px 16px !important;
        }
        #st-itt-overlay .cd-pill {
            height: 28px !important; padding: 0 10px !important; border-radius: 999px !important;
            background: #F4F5F8 !important; color: #3B424F !important; border: 1px solid #E5E8EF !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd-pill.dark {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }
        #st-itt-overlay .cd-pill:active { opacity: 0.78 !important; }

        /* 2. 中间 100% 满屏画布视口 (不再缩成小窄条，彻底撑满整个屏幕剩余空间！) */
        #st-itt-overlay .cd-stage {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important;
            position: relative !important; background: #F8F9FB !important; overflow: hidden !important;
        }
        #st-itt-overlay canvas#cd-game-cvs {
            display: block !important; width: 100% !important; height: 100% !important;
            touch-action: none !important;
        }

        /* 3. 底部手柄操控区 (横屏模式下变为左右下角悬浮半透明手柄，不占画布高度！) */
        #st-itt-overlay .cd-footer {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-top: 1px solid #EEF0F4 !important;
            padding: 10px 14px calc(14px + env(safe-area-inset-bottom, 6px)) 14px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; z-index: 20 !important;
        }
        #st-itt-overlay.landscape-mode .cd-footer {
            position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
            background: transparent !important; border-top: none !important; padding: 12px 22px !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.landscape-mode .cd-footer > * {
            pointer-events: auto !important;
        }

        #st-itt-overlay .cd-key-group {
            display: flex !important; align-items: center !important; gap: 8px !important;
        }
        #st-itt-overlay .cd-pad-btn {
            width: 56px !important; height: 52px !important; border-radius: 16px !important;
            background: rgba(244, 245, 248, 0.92) !important; border: 1.5px solid #DCE1E8 !important; color: #262C36 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            font-size: 17px !important; font-weight: 800 !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd-pad-btn:active, #st-itt-overlay .cd-pad-btn.held {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important; transform: scale(0.94) !important;
        }
        #st-itt-overlay .cd-pad-btn.skill {
            background: rgba(59, 66, 79, 0.94) !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }

        /* 4. 弹窗面板（📖 10大关卡选择 & 12件收集图鉴 | 👗 小猫小狗换装衣橱） */
        #st-itt-overlay .cd-modal {
            position: absolute !important; inset: 0 !important; z-index: 50 !important;
            background: rgba(255, 255, 255, 0.97) !important;
            padding: 16px 18px !important; display: none; flex-direction: column !important; gap: 12px !important;
            overflow-y: auto !important;
        }
        #st-itt-overlay .cd-modal.open { display: flex !important; }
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🐱🐶 核心4：Canvas 精绘矢量小猫咪 (P1) 与 小修勾 (P2) + 8套配饰 + 摇尾巴眨眼动画！
    // ══════════════════════════════════════════════════════════════════════════
    function drawCutePetCharacter(ctx, act, isCat, skinIdx, isControlledByMe) {
        const skin = PET_SKINS[skinIdx % PET_SKINS.length] || PET_SKINS[0];
        const x = act.x, y = act.y, w = act.w, h = act.h;
        const cx = x + w / 2;
        const moving = Math.abs(act.vx) > 0.2;
        const wag = Math.sin(Date.now() / (moving ? 70 : 180)) * 5;
        const hop = (moving && act.grounded) ? Math.abs(Math.sin(Date.now() / 65)) * 3 : 0;
        const isBlink = (Date.now() + (isCat ? 0 : 900)) % 3400 > 3220;

        ctx.save();
        ctx.translate(0, -hop);

        // 0. 脚下柔和椭圆投影
        ctx.fillStyle = "rgba(38, 44, 54, 0.14)";
        ctx.beginPath();
        ctx.ellipse(cx, y + h + hop, 14, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // 1. 背饰：纯白天使小翅膀 (如果装扮是 angel)
        if (skin.acc === "wings") {
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#262C36";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(x - 4, y + 18, 7, 4, -0.4, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(x + w + 4, y + 18, 7, 4, 0.4, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 2. 摇摆的猫尾巴 / 狗尾巴
        ctx.strokeStyle = "#262C36";
        ctx.lineWidth = isCat ? 4.5 : 5.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (isCat) {
            // 小猫修长弯曲的S型翘尾巴
            ctx.moveTo(x + 4, y + h - 8);
            ctx.quadraticCurveTo(x - 10, y + h - 18 + wag, x - 6, y + 8 + wag);
        } else {
            // 小狗欢快摇晃的圆绒短尾巴
            ctx.moveTo(x + w - 4, y + h - 8);
            ctx.lineTo(x + w + 9, y + h - 16 + wag);
        }
        ctx.stroke();

        // 3. 耳朵（小猫是尖尖立耳，小狗是软萌垂耳）
        const bodyCol = isCat ? skin.catCol : skin.dogCol;
        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = "#262C36";
        ctx.lineWidth = 2.2;

        if (isCat) {
            // 左尖猫耳
            ctx.beginPath();
            ctx.moveTo(x + 3, y + 12); ctx.lineTo(x + 2, y - 4); ctx.lineTo(x + 13, y + 6);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // 右尖猫耳
            ctx.beginPath();
            ctx.moveTo(x + w - 3, y + 12); ctx.lineTo(x + w - 2, y - 4); ctx.lineTo(x + w - 13, y + 6);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // 粉色内耳廓
            ctx.fillStyle = "#FFA8B8";
            ctx.beginPath(); ctx.moveTo(x + 4, y + 9); ctx.lineTo(x + 4, y); ctx.lineTo(x + 10, y + 6); ctx.fill();
            ctx.beginPath(); ctx.moveTo(x + w - 4, y + 9); ctx.lineTo(x + w - 4, y); ctx.lineTo(x + w - 10, y + 6); ctx.fill();
        } else {
            // 小狗左右软萌垂耳
            ctx.fillStyle = skin.id === "calico" ? "#B8866B" : "#D0D6E0";
            ctx.beginPath();
            ctx.ellipse(x + 2, y + 14, 5, 9, 0.35, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(x + w - 2, y + 14, 5, 9, -0.35, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 4. 圆润糯米团子身体
        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = "#262C36";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x, y + 4, w, h - 4, [14, 14, 10, 10]);
        ctx.fill(); ctx.stroke();

        // 小狗胸前奶油白肚皮或项圈铃铛
        ctx.fillStyle = isCat ? "#E55A6E" : "#6B96C7";
        ctx.fillRect(x + 4, y + h - 10, w - 8, 3);
        ctx.fillStyle = "#FAD96B";
        ctx.beginPath(); ctx.arc(cx, y + h - 8, 3, 0, Math.PI * 2); ctx.fill();

        // 5. 五官：灵动大眼、猫胡须、狗鼻子与吐舌头
        const lookDir = act.vx > 0.2 ? 2.5 : (act.vx < -0.2 ? -2.5 : 0);
        const eyeCol = (isCat && skin.id !== "calico") ? "#FAD96B" : "#262C36";

        if (skin.acc === "glasses") {
            // 酷盖墨镜
            ctx.fillStyle = "#181B20";
            ctx.fillRect(x + 4 + lookDir, y + 12, 9, 6);
            ctx.fillRect(x + 17 + lookDir, y + 12, 9, 6);
            ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 4 + lookDir, y + 12, 9, 6);
            ctx.strokeRect(x + 17 + lookDir, y + 12, 9, 6);
        } else if (isBlink) {
            ctx.strokeStyle = eyeCol; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 6 + lookDir, y + 15); ctx.lineTo(x + 11 + lookDir, y + 15);
            ctx.moveTo(x + 19 + lookDir, y + 15); ctx.lineTo(x + 24 + lookDir, y + 15);
            ctx.stroke();
        } else {
            ctx.fillStyle = eyeCol;
            ctx.beginPath();
            ctx.arc(x + 9 + lookDir, y + 15, 2.6, 0, Math.PI * 2);
            ctx.arc(x + 21 + lookDir, y + 15, 2.6, 0, Math.PI * 2);
            ctx.fill();
            // 眼神高光
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(x + 8.2 + lookDir, y + 14, 1, 0, Math.PI * 2);
            ctx.arc(x + 20.2 + lookDir, y + 14, 1, 0, Math.PI * 2);
            ctx.fill();
        }

        // 腮红与鼻嘴
        ctx.fillStyle = "#FFA8B8";
        ctx.beginPath();
        ctx.arc(x + 5 + lookDir, y + 19, 2.2, 0, Math.PI * 2);
        ctx.arc(x + 25 + lookDir, y + 19, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (isCat) {
            // 猫咪胡须
            ctx.strokeStyle = (skin.id === "calico") ? "#6E4D36" : "#BAC2CE";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x - 2, y + 17); ctx.lineTo(x + 3, y + 18);
            ctx.moveTo(x + w + 2, y + 17); ctx.lineTo(x + w - 3, y + 18);
            ctx.stroke();
        } else {
            // 小狗黑鼻头与粉色小舌头
            ctx.fillStyle = "#262C36";
            ctx.beginPath(); ctx.arc(cx + lookDir, y + 18, 2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#FF758F";
            ctx.beginPath(); ctx.arc(cx + lookDir, y + 21.5, 2, 0, Math.PI); ctx.fill();
        }

        // 6. 头饰（三丽鸥蝴蝶结 / 侦探礼帽 / 草莓帽 / 小皇冠）
        if (skin.acc === "ribbon") {
            ctx.fillStyle = "#FF6B8A"; ctx.strokeStyle = "#262C36"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(x + 7, y + 3, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(x + 13, y + 3, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFF0B5"; ctx.beginPath(); ctx.arc(x + 10, y + 3, 2, 0, Math.PI * 2); ctx.fill();
        } else if (skin.acc === "hat") {
            ctx.fillStyle = "#4A5261"; ctx.strokeStyle = "#262C36"; ctx.lineWidth = 1.8;
            ctx.fillRect(x + 4, y - 3, w - 8, 7); ctx.strokeRect(x + 4, y - 3, w - 8, 7);
            ctx.fillRect(x + 1, y + 3, w - 2, 3);
        } else if (skin.acc === "crown") {
            ctx.fillStyle = "#FAD96B"; ctx.strokeStyle = "#262C36"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x + 8, y + 4); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x + 12, y);
            ctx.lineTo(cx, y - 5); ctx.lineTo(x + 18, y); ctx.lineTo(x + 22, y - 4); ctx.lineTo(x + 22, y + 4);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (skin.acc === "berry") {
            ctx.fillStyle = "#E55A6E"; ctx.strokeStyle = "#262C36"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(cx, y + 4, 9, Math.PI, 0); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#5ACA78"; ctx.fillRect(cx - 3, y - 7, 6, 3);
        }

        // 7. 头顶操控指示牌
        ctx.fillStyle = isControlledByMe ? "#262C36" : "#8B95A1";
        ctx.font = "800 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isCat ? (isControlledByMe ? "▼ 🐱小猫(我)" : "🐱小猫") : (isControlledByMe ? "▼ 🐶修勾(我)" : "🐶修勾"), cx, y - 10);

        ctx.restore();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心5：满屏动态摄像机跟随 + 物理步进 + 鱼干/骨头收集 + 实时联机引擎
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "搭档";
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    let p1 = { x: 70, y: 400, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false };
    let p2 = { x: 130, y: 400, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false };
    let catCloudBridge = null; // 小猫释放的猫爪云朵跳板
    let tetherTimer = 0;
    let moveInput = { left: false, right: false };
    let clearLock = false;
    let lastNetSync = 0;
    let camX = 0, camY = 0;

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + LEVELS.length) % LEVELS.length;
        const s = loadSave(); s.levelIdx = curLevelIdx; saveGame(s);

        const raw = LEVELS[curLevelIdx];
        activeLevel = JSON.parse(JSON.stringify(raw));
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false };
        catCloudBridge = null;
        clearLock = false;
        updateTopBarUI();

        if (broadcast) publish({ type: "CHANGE_LV", levelIdx: curLevelIdx });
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
            if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_cd_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtIttMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", name: cur.myName, role: cur.myRole, catSkin: cur.catSkinIdx, dogSkin: cur.dogSkinIdx, levelIdx: curLevelIdx });
                        updateTopBarUI();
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

                    const cur = loadSave();
                    if (Number.isFinite(data.catSkin)) cur.catSkinIdx = data.catSkin;
                    if (Number.isFinite(data.dogSkin)) cur.dogSkinIdx = data.dogSkin;
                    saveGame(cur);

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "P1" ? "P2" : "P1";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", name: cur.myName, role: cur.myRole, catSkin: cur.catSkinIdx, dogSkin: cur.dogSkinIdx, levelIdx: curLevelIdx });
                        showToast(`🐾 好友「${friendName}」已连线！猫犬搭档正式集结`);
                        updateTopBarUI();
                    } else if (data.type === "ACK") {
                        updateTopBarUI();
                    } else if (data.type === "STATE") {
                        if (cur.myRole === "P1" && data.p2) {
                            p2.x = data.p2.x; p2.y = data.p2.y; p2.vx = data.p2.vx; p2.vy = data.p2.vy;
                        } else if (cur.myRole === "P2" && data.p1) {
                            p1.x = data.p1.x; p1.y = data.p1.y; p1.vx = data.p1.vx; p1.vy = data.p1.vy;
                        }
                        if (data.bridge !== undefined) catCloudBridge = data.bridge;
                    } else if (data.type === "PULL_CAT") {
                        p1.x = data.tx; p1.y = data.ty; p1.vx = 0; p1.vy = -2;
                        tetherTimer = 25;
                        showToast("🐶 修勾发动【汪汪牵引绳】把小猫拉到了身边！");
                    } else if (data.type === "CHANGE_LV" && Number.isFinite(data.levelIdx)) {
                        initLevel(data.levelIdx, false);
                    }
                } catch (e) {}
            });

            win.__smtIttHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) publish({ type: "HB", name: loadSave().myName });
            }, 3500);
        } catch (e) {}
    }

    function rectHit(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function doJump() {
        const role = loadSave().myRole;
        const me = role === "P1" ? p1 : p2;
        const maxJ = role === "P2" ? 2 : 1; // 小狗 P2 可空中二段跳！
        if (me.grounded || me.jumps < maxJ) {
            me.vy = -10.2;
            me.grounded = false;
            me.jumps++;
        }
    }

    function doPetSkill() {
        const role = loadSave().myRole;
        if (role === "P1") {
            // 🐱 小猫专属技能：在脚下生成软绵绵的【猫爪云朵跳板】！
            catCloudBridge = { x: Math.round(p1.x - 36), y: Math.round(p1.y + p1.h + 2), w: 104, h: 14, timer: 480 };
            publish({ type: "STATE", p1, bridge: catCloudBridge });
            showToast("🐾 小猫发动技能：已唤出【喵喵肉垫云梯】！");
        } else {
            // 🐶 小狗专属技能：用共生牵引绳把小猫直接拉到身边！
            p1.x = p2.x - 26; p1.y = p2.y - 6; p1.vx = 0; p1.vy = -2;
            tetherTimer = 28;
            publish({ type: "PULL_CAT", tx: p1.x, ty: p1.y });
            showToast("🦴 修勾发动技能：已将小猫拉至身边！");
        }
    }

    // 60FPS 满屏自适应摄像机物理渲染循环
    const WORLD_W = 1000, WORLD_H = 560;
    function gameLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(gameLoop);
            return;
        }
        const cvs = doc.getElementById("cd-game-cvs");
        if (!cvs || !activeLevel) {
            win.__smtIttLoop = requestAnimationFrame(gameLoop);
            return;
        }

        const save = loadSave();
        const role = save.myRole;
        const me = role === "P1" ? p1 : p2;

        if (moveInput.left) me.vx = -4.5;
        else if (moveInput.right) me.vx = 4.5;
        else me.vx *= 0.72;

        const allSolids = [...activeLevel.platforms];
        activeLevel.movers.forEach((mv) => allSolids.push({ x: mv.curX, y: mv.curY, w: mv.w, h: mv.h }));
        if (catCloudBridge) {
            catCloudBridge.timer--;
            if (catCloudBridge.timer <= 0) catCloudBridge = null;
            else allSolids.push(catCloudBridge);
        }

        const stepPet = (pet, isMine) => {
            if (!isMine && friendOnline) return;
            pet.vy = Math.min(12, pet.vy + 0.48);
            pet.x = Math.max(4, Math.min(WORLD_W - 4 - pet.w, pet.x + pet.vx));

            const prevBot = pet.y + pet.h;
            pet.y += pet.vy;
            pet.grounded = false;

            for (const pl of allSolids) {
                if (pet.x + pet.w > pl.x + 3 && pet.x < pl.x + pl.w - 3) {
                    if (pet.vy >= 0 && prevBot <= pl.y + 12 && pet.y + pet.h >= pl.y) {
                        pet.y = pl.y - pet.h;
                        pet.vy = 0;
                        pet.grounded = true;
                        pet.jumps = 0;
                    }
                }
            }

            // 检测是否踩中了高弹力猫抓板蹦床！
            (activeLevel.trampolines || []).forEach((tr) => {
                if (rectHit(pet, tr) && pet.vy >= 0) {
                    pet.vy = tr.power || -14.2;
                    pet.grounded = false;
                    pet.jumps = 1;
                }
            });

            if (pet.y > WORLD_H + 10) {
                const raw = LEVELS[curLevelIdx];
                const sp = pet === p1 ? raw.spawnP1 : raw.spawnP2;
                pet.x = sp.x; pet.y = sp.y; pet.vx = 0; pet.vy = 0;
                showToast("💫 掉下天台啦，已回到安全起点");
            }
        };

        stepPet(p1, role === "P1");
        stepPet(p2, role === "P2");

        // 检测小鱼干与肉骨头收集（解锁图鉴！）
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            if (rectHit(p1, { x: it.x - 12, y: it.y - 12, w: 24, h: 24 }) || rectHit(p2, { x: it.x - 12, y: it.y - 12, w: 24, h: 24 })) {
                it.collected = true;
                const cur = loadSave();
                cur.collectedStars = cur.collectedStars || {};
                cur.collectedStars[curLevelIdx] = true;
                saveGame(cur);
                showToast(it.type === "fish" ? "🐟 吃到黄金小鱼干！已点亮本关图鉴收集！" : "🦴 吃到香浓肉骨头！已点亮本关图鉴收集！");
            }
        });

        // 按钮与联动电梯
        const activeIds = new Set();
        activeLevel.buttons.forEach((btn) => {
            btn.pressed = rectHit({ x: p1.x, y: p1.y + p1.h - 4, w: p1.w, h: 10 }, btn) || rectHit({ x: p2.x, y: p2.y + p2.h - 4, w: p2.w, h: 10 }, btn);
            if (btn.pressed) activeIds.add(btn.targetId);
        });

        activeLevel.movers.forEach((mv) => {
            const on = activeIds.has(mv.id);
            const dy = ((on ? mv.onY : mv.offY) - mv.curY) * 0.08;
            mv.curX += ((on ? mv.onX : mv.offX) - mv.curX) * 0.08;
            mv.curY += dy;
            [p1, p2].forEach((pet) => {
                if (pet.grounded && Math.abs((pet.y + pet.h) - mv.curY) < 7 && pet.x + pet.w > mv.curX && pet.x < mv.curX + mv.w) pet.y += dy;
            });
        });

        activeLevel.lasers.forEach((ls) => {
            ls.active = ls.activeWhenUnpressed ? !activeIds.has(ls.id) : activeIds.has(ls.id);
            if (ls.active) {
                [p1, p2].forEach((pet) => {
                    if (rectHit(pet, ls)) { pet.vx = pet.x < ls.x ? -8 : 8; pet.vy = -4; }
                });
            }
        });

        // 检测小猫与小狗是否同时到达终点猫狗窝大门！
        p1.atGoal = rectHit(p1, activeLevel.goal);
        p2.atGoal = rectHit(p2, activeLevel.goal);
        if (p1.atGoal && p2.atGoal && !clearLock) {
            clearLock = true;
            const cur = loadSave();
            if (!cur.clearedLevels.includes(curLevelIdx + 1)) cur.clearedLevels.push(curLevelIdx + 1);
            cur.collectedStars[curLevelIdx] = true;
            saveGame(cur);
            showToast(`🎉 猫犬默契满分！成功通关【${activeLevel.name.split(" ")[0]}】，已解锁新图鉴！`);
            setTimeout(() => initLevel(curLevelIdx + 1, true), 1400);
        }

        const now = Date.now();
        if (now - lastNetSync > 55) {
            lastNetSync = now;
            publish({
                type: "STATE",
                p1: role === "P1" ? { x: Math.round(p1.x), y: Math.round(p1.y), vx: p1.vx, vy: p1.vy } : undefined,
                p2: role === "P2" ? { x: Math.round(p2.x), y: Math.round(p2.y), vx: p2.vx, vy: p2.vy } : undefined,
                bridge: catCloudBridge
            });
        }

        // ══════════════════════════════════════════════════════════════════════
        // 🎬 满屏自适应摄像机渲染 (自动根据横屏/竖屏视口缩放并平滑追踪主角，画面大而清晰！)
        // ══════════════════════════════════════════════════════════════════════
        const rect = cvs.parentElement.getBoundingClientRect();
        const cw = Math.max(300, Math.floor(rect.width));
        const ch = Math.max(240, Math.floor(rect.height));
        if (cvs.width !== cw || cvs.height !== ch) { cvs.width = cw; cvs.height = ch; }

        const ctx = cvs.getContext("2d");
        ctx.clearRect(0, 0, cw, ch);

        // 动态计算最佳视野缩放比：横屏时几乎看全图，竖屏时放大到 1.15x 并由摄像机平滑跟随你操控的萌宠！
        const scale = Math.max(cw / WORLD_W, ch / WORLD_H, cw < ch ? 0.82 : 1.0);
        const viewW = cw / scale;
        const viewH = ch / scale;

        const targetCamX = Math.max(0, Math.min(WORLD_W - viewW, me.x + me.w / 2 - viewW / 2));
        const targetCamY = Math.max(0, Math.min(WORLD_H - viewH, me.y + me.h / 2 - viewH / 2));
        camX += (targetCamX - camX) * 0.14;
        camY += (targetCamY - camY) * 0.14;

        ctx.save();
        ctx.scale(scale, scale);
        ctx.translate(-Math.round(camX), -Math.round(camY));

        // 1. 背景极简韩系网格
        ctx.fillStyle = "#F8F9FB";
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
        ctx.strokeStyle = "#EFF1F6";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < WORLD_W; gx += 45) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD_H); ctx.stroke(); }
        for (let gy = 0; gy < WORLD_H; gy += 45) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(WORLD_W, gy); ctx.stroke(); }

        ctx.fillStyle = "#8B95A1";
        ctx.font = "700 13px sans-serif";
        ctx.fillText(`🐾 ${activeLevel.sub}`, 28, 36);

        // 2. 绘制终点【双层暖绒猫狗屋】
        const g = activeLevel.goal;
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#E6F8F0" : "#FFFFFF";
        ctx.strokeStyle = (p1.atGoal || p2.atGoal) ? "#34C78A" : "#3B424F";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(g.x, g.y, g.w, g.h, [28, 28, 6, 6]);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#262C36";
        ctx.font = "800 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🏠猫狗窝", g.x + g.w / 2, g.y + 34);
        ctx.font = "700 11px sans-serif";
        ctx.fillStyle = "#34C78A";
        ctx.fillText(`${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)}/2只到位`, g.x + g.w / 2, g.y + 54);
        ctx.textAlign = "left";

        // 3. 绘制静态平台
        activeLevel.platforms.forEach((pl) => {
            ctx.fillStyle = "#EAECEF";
            ctx.strokeStyle = "#CFD6E0";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 8);
            ctx.fill(); ctx.stroke();
        });

        // 4. 绘制高弹力猫抓板蹦床 (绿色弹力垫)
        (activeLevel.trampolines || []).forEach((tr) => {
            ctx.fillStyle = "#34C78A";
            ctx.strokeStyle = "#262C36";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 6);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#262C36";
            ctx.font = "800 10px sans-serif";
            ctx.fillText("▲弹力床", tr.x + 10, tr.y - 5);
        });

        // 5. 绘制移动升降梯
        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = "#3B424F";
            ctx.beginPath();
            ctx.roundRect(mv.curX, mv.curY, mv.w, mv.h, 8);
            ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(mv.curX + mv.w / 2 - 14, mv.curY + 7, 28, 3);
        });

        // 6. 绘制肉垫重力开关
        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#34C78A" : "#F59E0B";
            const bh = btn.pressed ? 4 : btn.h;
            ctx.beginPath();
            ctx.roundRect(btn.x, btn.y + (btn.h - bh), btn.w, bh, 4);
            ctx.fill();
            ctx.fillStyle = "#6E7785";
            ctx.font = "700 10px sans-serif";
            ctx.fillText(btn.pressed ? "🐾已踩住" : "🐾踩开关", btn.x + 2, btn.y - 6);
        });

        // 7. 绘制激光墙
        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "rgba(229, 90, 110, 0.85)";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
        });

        // 8. 绘制关卡里的收集品（🐟小鱼干 & 🦴肉骨头）
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const floatY = Math.sin(Date.now() / 220) * 4;
            ctx.font = "22px sans-serif";
            ctx.fillText(it.type === "fish" ? "🐟" : "🦴", it.x - 11, it.y + floatY);
        });

        // 9. 绘制小猫释放的【猫爪云朵跳板】
        if (catCloudBridge) {
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#3B424F";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h, 99);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFA8B8";
            ctx.font = "700 10px sans-serif";
            ctx.fillText("🐾 喵喵云梯", catCloudBridge.x + 22, catCloudBridge.y + 11);
        }

        // 10. 绘制小猫与小狗之间的【共生牵引红线】
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.max(p1.y, p2.y) + 30, p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherTimer > 0 ? "#E55A6E" : "rgba(139, 149, 161, 0.42)";
        ctx.lineWidth = tetherTimer > 0 ? 3.5 : 1.6;
        ctx.setLineDash(tetherTimer > 0 ? [] : [6, 5]);
        ctx.stroke();
        ctx.restore();
        if (tetherTimer > 0) tetherTimer--;

        // 11. 绘制小猫 (P1) 与 小修勾 (P2)！
        drawCutePetCharacter(ctx, p1, true, save.catSkinIdx || 0, role === "P1");
        drawCutePetCharacter(ctx, p2, false, save.dogSkinIdx || 0, role === "P2");

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(gameLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：全屏界面、横竖屏旋转、10关选关与图鉴面板、猫狗换装衣橱
    // ══════════════════════════════════════════════════════════════════════════
    function updateTopBarUI() {
        const s = loadSave();
        overlay.classList.toggle("landscape-mode", Boolean(s.isLandscape));

        const lvTitle = doc.getElementById("cd-lv-title");
        const rotBtn = doc.getElementById("cd-btn-rotate");
        const roleBtn = doc.getElementById("cd-role-btn");
        const roomBtn = doc.getElementById("cd-room-btn");
        const skillTxt = doc.getElementById("cd-skill-txt");

        if (lvTitle && activeLevel) lvTitle.textContent = activeLevel.name;
        if (rotBtn) rotBtn.textContent = s.isLandscape ? "📱切回竖屏" : "🔄横屏满屏";
        if (roleBtn) roleBtn.textContent = s.myRole === "P1" ? "🐱操控:小猫 (点此换修勾)" : "🐶操控:修勾 (点此换小猫)";
        if (roomBtn) roomBtn.textContent = friendOnline ? `🟢${friendName}(#${s.roomCode})` : `🤝房间:#${s.roomCode}`;
        if (skillTxt) skillTxt.textContent = s.myRole === "P1" ? "🐾猫云梯" : "🦴拉小猫";
    }

    function openCodexAndLevelModal() {
        const modal = doc.getElementById("cd-codex-modal");
        if (!modal) return;
        const s = loadSave();
        const starCount = Object.keys(s.collectedStars || {}).length;

        const lvGridHtml = LEVELS.map((lv, idx) => {
            const hasStar = s.collectedStars?.[idx];
            return `
                <div data-picklv="${idx}" style="background:${curLevelIdx === idx ? "#262C36" : "#F4F5F8"};color:${curLevelIdx === idx ? "#FFFFFF" : "#262C36"};border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div>
                        <div style="font-size:12px;font-weight:800;">${lv.name}</div>
                        <div style="font-size:10px;opacity:0.75;margin-top:2px;">${lv.sub}</div>
                    </div>
                    <span style="font-size:12px;font-weight:800;">${hasStar ? "🐟🦴已收集" : "点击进入 ›"}</span>
                </div>
            `;
        }).join("");

        const codexHtml = CODEX_ITEMS.map((item, idx) => {
            const unlocked = starCount >= item.reqStar || (s.clearedLevels || []).includes(idx + 1);
            return `
                <div style="background:#F4F5F8;border-radius:12px;padding:10px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                    <div style="width:40px;height:40px;border-radius:10px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:20px;">
                        ${unlocked ? item.icon : "🔒"}
                    </div>
                    <div style="flex:1;">
                        <div style="font-size:12px;font-weight:800;color:#262C36;">${item.name} ${unlocked ? "✓" : `(需通过第${item.reqStar}关)`}</div>
                        <div style="font-size:10.5px;color:#6E7785;margin-top:2px;">${item.desc}</div>
                    </div>
                </div>
            `;
        }).join("");

        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">📖 10大章节选关 & 猫犬收集图鉴 (${starCount}/10)</span>
                <span class="cd-pill dark" id="cd-close-codex">返回游戏 ✕</span>
            </div>
            <div style="font-size:13px;font-weight:800;color:#262C36;">🗺️ 点击任意章节立即传送挑战</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${lvGridHtml}</div>
            <div style="font-size:13px;font-weight:800;color:#262C36;margin-top:6px;">🎁 猫犬纪念品图鉴 (吃掉关卡里的鱼干与骨头即可解锁)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${codexHtml}</div>
        `;
        modal.classList.add("open");

        doc.getElementById("cd-close-codex").onclick = () => modal.classList.remove("open");
        modal.querySelectorAll("[data-picklv]").forEach((row) => {
            row.onclick = () => {
                initLevel(Number(row.getAttribute("data-picklv")), true);
                modal.classList.remove("open");
            };
        });
    }

    function openSkinWardrobeModal() {
        const modal = doc.getElementById("cd-skin-modal");
        if (!modal) return;
        const s = loadSave();

        const skinCards = PET_SKINS.map((sk, idx) => {
            const isEquipped = (s.catSkinIdx === idx && s.dogSkinIdx === idx);
            return `
                <div data-skinidx="${idx}" style="background:${isEquipped ? "#262C36" : "#F4F5F8"};color:${isEquipped ? "#FFFFFF" : "#262C36"};border-radius:14px;padding:12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div>
                        <div style="font-size:13px;font-weight:800;">🐱🐶 ${sk.name}</div>
                        <div style="font-size:10.5px;opacity:0.8;margin-top:2px;">${sk.desc}</div>
                    </div>
                    <span class="cd-pill ${isEquipped ? "" : "dark"}">${isEquipped ? "✓穿戴中" : "换上这套"}</span>
                </div>
            `;
        }).join("");

        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">👗 小猫与小狗情侣装扮衣橱 (8套全解锁)</span>
                <span class="cd-pill dark" id="cd-close-skin">返回游戏 ✕</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${skinCards}</div>
        `;
        modal.classList.add("open");

        doc.getElementById("cd-close-skin").onclick = () => modal.classList.remove("open");
        modal.querySelectorAll("[data-skinidx]").forEach((card) => {
            card.onclick = () => {
                const idx = Number(card.getAttribute("data-skinidx"));
                const cur = loadSave();
                cur.catSkinIdx = idx; cur.dogSkinIdx = idx;
                saveGame(cur);
                publish({ type: "JOIN", name: cur.myName, role: cur.myRole, catSkin: idx, dogSkin: idx, levelIdx: curLevelIdx });
                modal.classList.remove("open");
                showToast(`🎀 已为小猫与修勾换上情侣装：【${PET_SKINS[idx].name}】！`);
            };
        });
    }

    function renderApp() {
        const s = loadSave();
        if (!activeLevel) initLevel(s.levelIdx || 0, false);

        overlay.innerHTML = `
            <div class="cd-header">
                <div style="display:flex;align-items:center;gap:5px;">
                    <span class="cd-pill" id="cd-btn-close">‹ 退出</span>
                    <span id="cd-lv-title" style="font-size:12.5px;font-weight:800;color:#262C36;max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${activeLevel.name}
                    </span>
                </div>

                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span class="cd-pill dark" id="cd-btn-rotate">${s.isLandscape ? "📱切回竖屏" : "🔄横屏满屏"}</span>
                    <span class="cd-pill" id="cd-btn-codex">📖选关/图鉴</span>
                    <span class="cd-pill" id="cd-btn-skin">👗猫狗换装</span>
                    <span class="cd-pill" id="cd-room-btn">🤝房间:#${s.roomCode}</span>
                </div>
            </div>

            <div class="cd-stage">
                <canvas id="cd-game-cvs"></canvas>
                <div class="cd-modal" id="cd-codex-modal"></div>
                <div class="cd-modal" id="cd-skin-modal"></div>
            </div>

            <div class="cd-footer">
                <div class="cd-key-group">
                    <div class="cd-pad-btn" id="cd-k-left">◀</div>
                    <div class="cd-pad-btn" id="cd-k-right">▶</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd-pill dark" id="cd-role-btn" style="height:30px!important;padding:0 12px!important;">
                        ${s.myRole === "P1" ? "🐱操控:小猫 (点此换修勾)" : "🐶操控:修勾 (点此换小猫)"}
                    </span>
                    <span id="cd-reset-lv" style="font-size:10.5px;font-weight:700;color:#8B95A1;cursor:pointer;">↻ 重置本关</span>
                </div>

                <div class="cd-key-group">
                    <div class="cd-pad-btn skill" id="cd-k-skill">
                        <span style="font-size:15px;">⚡</span>
                        <span id="cd-skill-txt" style="font-size:9px;font-weight:800;">${s.myRole === "P1" ? "🐾猫云梯" : "🦴拉小猫"}</span>
                    </div>
                    <div class="cd-pad-btn" id="cd-k-jump">
                        <span style="font-size:15px;">▲</span>
                        <span style="font-size:9px;font-weight:800;">跳跃</span>
                    </div>
                </div>
            </div>
        `;

        updateTopBarUI();

        doc.getElementById("cd-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("cd-reset-lv").onclick = () => initLevel(curLevelIdx, true);
        doc.getElementById("cd-btn-codex").onclick = openCodexAndLevelModal;
        doc.getElementById("cd-btn-skin").onclick = openSkinWardrobeModal;

        // 🔄 一键在「90°横屏满屏掌机模式」与「竖屏满屏模式」之间自由切换！
        doc.getElementById("cd-btn-rotate").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            updateTopBarUI();
            showToast(cur.isLandscape ? "🔄 已切换为【横屏满屏掌机模式】！" : "📱 已切换回【竖屏满屏模式】！");
        };

        doc.getElementById("cd-role-btn").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            updateTopBarUI();
            showToast(cur.myRole === "P1" ? "🐱 已切换操控【P1 小猫咪】(技能：造猫爪云梯)" : "🐶 已切换操控【P2 小修勾】(技能：二段跳 + 拉小猫)");
        };

        doc.getElementById("cd-room-btn").onclick = () => {
            const r = prompt("输入和好友约定的 4 位房间号（一人扮小猫，一人扮修勾同屏闯关）：", loadSave().roomCode || "0520");
            if (r && r.trim()) { connectRoom(r.trim()); showToast(`正在连入房间【#${r.trim()}】…`); }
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
        bindHold("cd-k-left", "left");
        bindHold("cd-k-right", "right");

        const jBtn = doc.getElementById("cd-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd-k-skill");
        sBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doPetSkill(); }, { passive: false });
        sBtn.addEventListener("mousedown", doPetSkill);
    }

    function openIttApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        renderApp();
        overlay.classList.add("open");
    }
    win.__smtOpenIttApp = openIttApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-itt")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-itt"; tile.setAttribute("data-app", "itt");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "猫犬同行";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "냥멍 투게더";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "CO-OP";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#3B424F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3.1-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openIttApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    initLevel(loadSave().levelIdx || 0, false);
    mountDesktopIcon();
    win.__smtIttMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtIttLoop = requestAnimationFrame(gameLoop);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
