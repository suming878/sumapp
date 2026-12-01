// ==========================================================================
// 🌾🎮 【Sumoul 星露谷物语 × 我的世界：真·16-Bit 像素方块联机沙盒 v3.0 (Pixel Art Tilemap Engine)】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心重制：
// 1. 【真·16×16 像素画引擎 (image-rendering: pixelated)】：彻底告别普通网页卡片与Emoji！所有草地、耕地、木屋、栅栏、作物、小鸡、农具、农夫小人全部采用 16-Bit 像素矩阵绘制！
// 2. 【星露谷韩系柔和美化包配色 (Pastel Pixel UI)】：采用星露谷经典羊皮纸像素双线木框 + 底部像素方格物品栏 (Hotbar) + 像素字体感 UI！
// 3. 【双人同屏像素小人联机】：点击地图任意方格，你的像素小人自动走过去耕地/浇水/种菜/收获；好友在线时，她的像素小人实时在你的地图上同屏走动！
// 4. 【贴边半隐藏悬浮窗 + 长按星轨圆环】：保留悬浮球自动靠边半隐藏与长按呼出星轨圆环轮盘！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_pixel_valley_v3";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_pxv3_room_";
    const MY_CLIENT_ID = "px_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmLoop) cancelAnimationFrame(win.__smtFarmLoop);
    if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "st-orbit-ring", "ab-app-farm"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心1：16×16 原生像素精灵图生成器 (Pixel Sprite Matrix Renderer)
    // 用字符矩阵直接生成真正的 16-Bit 像素贴图，无需任何外部图片，100% 刀锋级像素颗粒感！
    // ══════════════════════════════════════════════════════════════════════════
    const PALETTE = {
        ".": null,
        "K": "#3A322C", // 像素深褐描边 (韩系星露谷柔和深褐，不刺眼)
        "W": "#FFFFFF", // 纯白高光
        "S": "#FFE3D3", // 角色奶油肤色
        "P": "#F4B6C2", // 腮红/粉猪/粉花
        "H": "#8C6D5E", // 柔和摩卡发色/木头深色
        "M": "#B89984", // 浅木色/柵栏/木箱
        "L": "#DEC8B5", // 羊皮纸浅木高光
        "B": "#7B9ACC", // 背带裤复古灰蓝/水壶蓝
        "D": "#5A759E", // 深灰蓝阴影
        "R": "#E26D75", // 草莓红/屋顶红
        "O": "#F0A35E", // 防风草橘/南瓜橙/杨桃金
        "Y": "#F7D468", // 麦穗黄/星星金/小鸡黄
        "G": "#88B87A", // 嫩叶绿
        "E": "#5E8F53", // 深叶绿
        "I": "#9DA7B3", // 铁器银灰
        "V": "#9D7BB0"  // 葡萄/甜菜紫
    };

    // 16×16 像素图矩阵库
    const SPRITE_MATRICES = {
        // 像素农夫小人 (我：粉白草帽背带裤小人)
        playerMe: [
            "....KKKKKKKK....",
            "...KLLLLLLLLK...",
            "..KLLLLLLLLLLK..",
            ".KRRRRRRRRRRRRK.",
            "..KHHHHHHHHHHK..",
            "..KHSWSSSSWSHK..",
            "..KHSPSSSSPSHK..",
            "...KSSSSSSSSK...",
            "...KBBBBBBBBK...",
            "..KBBWBBBBWBBK..",
            "..KBBBBBBBBBBK..",
            "..KSSSSSSSSSSK..",
            "...KDDDDDDDDK...",
            "...KDDK..KDDK...",
            "...KHHK..KHHK...",
            "....KK....KK...."
        ],
        // 像素好友小人 (好友：蓝白贝雷帽小人)
        playerFriend: [
            "....KKKKKKKK....",
            "...KBBBBBBBBK...",
            "..KBBBBBBBBBBK..",
            "..KHHHHHHHHHHK..",
            "..KHSWSSSSWSHK..",
            "..KHSPSSSSPSHK..",
            "...KSSSSSSSSK...",
            "...KRRRRRRRRK...",
            "..KRRWRRRRWRRK..",
            "..KRRRRRRRRRRK..",
            "..KSSSSSSSSSSK..",
            "...KDDDDDDDDK...",
            "...KDDK..KDDK...",
            "...KHHK..KHHK...",
            "....KK....KK....",
            "................"
        ],
        // 像素锄头 (Hoe)
        hoe: [
            ".......KKKKK....",
            "......KIIIIIK...",
            ".....KIIKKKKK...",
            "....KIIK.KMK....",
            "...KIIK...KMK...",
            "...KKK.....KMK..",
            "............KMK.",
            ".............KMK",
            "..............KK",
            "................"
        ],
        // 像素喷壶 (Watering Can)
        water: [
            "......KKKKK.....",
            ".....KBBBBBK....",
            ".KKK.KBKKKBK....",
            "KBBBKBBBBBBBBKK.",
            ".KBBBBBBBBBBBBBK",
            "..KBBBBWWBBBBBBK",
            "...KBBBBBBBBBBK.",
            "...KDDDDDDDDDDK.",
            "....KKKKKKKKKK.."
        ],
        // 像素镰刀/采摘篮 (Basket)
        basket: [
            "....KKKKKKKK....",
            "...KMMMMMMMMK...",
            "..KMK......KMK..",
            ".KKKKKKKKKKKKKK.",
            ".KLLLLLLLLLLLLK.",
            ".KMMMMMMMMMMMMK.",
            "..KLLLLLLLLLLK..",
            "..KMMMMMMMMMMK..",
            "...KKKKKKKKKK..."
        ],
        // 作物幼苗 Stage 1 (发芽)
        sprout: [
            "................",
            "................",
            "......KK..KK....",
            ".....KGGKKGGK...",
            ".....KGGGGGGK...",
            "......KKGGKK....",
            ".......KGGK.....",
            ".......KGGK.....",
            "........KK......"
        ],
        // 作物生长 Stage 2 (枝叶花蕾)
        growing: [
            "......KKKK......",
            ".....KGGGGK.....",
            "...KKGGWWGGKK...",
            "..KGGGGGGGGGGK..",
            "..KGGEEGGGGEEK..",
            "...KKGGGGGGKK...",
            ".....KGGGGK.....",
            "......KGGK......",
            "......KKKK......"
        ],
        // 成熟：甜心草莓 (Strawberry)
        strawberry: [
            ".....KKKKKK.....",
            "....KGGGGGGK....",
            "...KRRRRRRRRK...",
            "..KRRWRRRRWRRK..",
            "..KRRRRRRRRRRK..",
            "..KRRWRRRRWRRK..",
            "...KRRRRRRRRK...",
            "....KRRRRRRK....",
            ".....KKKKKK....."
        ],
        // 成熟：防风草 (Parsnip)
        parsnip: [
            "....KK.KK.KK....",
            "...KGGKGGKGGK...",
            "....KGGGGGGK....",
            ".....KLLLLK.....",
            "....KLLLLLLK....",
            "....KLLWWLLK....",
            ".....KLLLLK.....",
            "......KLLK......",
            ".......KK......."
        ],
        // 成熟：星之杨桃 (Starfruit)
        starfruit: [
            ".......KK.......",
            "......KYYK......",
            "..KKKKYYYYKKKK..",
            ".KYYYYYYYYYYYYK.",
            "..KYYWWYYYYYYK..",
            "...KYYYYYYYYK...",
            "..KYYYYKKYYYYK..",
            ".KYYKK....KKYYK.",
            "..KK........KK.."
        ],
        // 成熟：黄金南瓜 (Pumpkin)
        pumpkin: [
            "......KKKK......",
            ".....KGGGGK.....",
            "...KKKKKKKKKK...",
            "..KOOOOOOOOOOK..",
            ".KOOWOOOOOOWOOK.",
            ".KOOOOOOOOOOOOK.",
            "..KOOOOOOOOOOK..",
            "...KKKKKKKKKK...",
            "................"
        ],
        // 像素小母鸡 (Chicken)
        chicken: [
            ".....KKKK.......",
            "....KRRRRK......",
            "...KWWWWWWK.....",
            "..KWWKWWWWWK.KK.",
            "..KWWWWWWWWWKWK.",
            ".KOOOOOOOOWWWWWK",
            "..KWWWWWWWWWWWK.",
            "...KWWWWWWWWWK..",
            "....KKKKKKKKK...",
            ".....KOK.KOK...."
        ],
        // 像素橡木酿酒桶 (Keg)
        keg: [
            "...KKKKKKKKKK...",
            "..KMMMMMMMMMMK..",
            ".KIIIIIIIIIIIIK.",
            ".KLLLLLLLLLLLLK.",
            ".KMMMMKKKKMMMMK.",
            ".KMMMMKYYKMMMMK.",
            ".KIIIIIIIIIIIIK.",
            "..KMMMMMMMMMMK..",
            "...KKKKKKKKKK..."
        ]
    };

    // 将字符矩阵预编译为高清离屏 Canvas 贴图缓存
    const spriteCache = {};
    function getPixelSprite(key) {
        if (spriteCache[key]) return spriteCache[key];
        const mat = SPRITE_MATRICES[key];
        if (!mat) return null;
        const rows = mat.length;
        const cols = mat[0].length;
        const c = doc.createElement("canvas");
        c.width = cols;
        c.height = rows;
        const ctx = c.getContext("2d");
        for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
                const ch = mat[r][col];
                const hex = PALETTE[ch];
                if (hex) {
                    ctx.fillStyle = hex;
                    ctx.fillRect(col, r, 1, 1);
                }
            }
        }
        spriteCache[key] = c;
        return c;
    }

    function getSpriteDataUrl(key) {
        const c = getPixelSprite(key);
        return c ? c.toDataURL() : "";
    }

    // 物品与种子配置 (10格物品栏 Hotbar)
    const HOTBAR_ITEMS = [
        { id: "hoe",        type: "tool", name: "铁锄头",   desc: "点击草地开垦为农田", sprite: "hoe" },
        { id: "water",      type: "tool", name: "铜喷壶",   desc: "给耕地浇水加速生长", sprite: "water" },
        { id: "basket",     type: "tool", name: "采摘篮",   desc: "收获熟菜或偷好友的菜", sprite: "basket" },
        { id: "strawberry", type: "seed", name: "草莓种子", desc: "种下甜心草莓 (售130G)", sprite: "strawberry", cost: 30, sell: 130, growSec: 35 },
        { id: "parsnip",    type: "seed", name: "防风草籽", desc: "种下防风草 (售65G)",   sprite: "parsnip",    cost: 15, sell: 65,  growSec: 20 },
        { id: "pumpkin",    type: "seed", name: "南瓜种子", desc: "种下黄金南瓜 (售240G)", sprite: "pumpkin",    cost: 55, sell: 240, growSec: 50 },
        { id: "starfruit",  type: "seed", name: "杨桃种子", desc: "种下星之杨桃 (售520G)", sprite: "starfruit",  cost: 120,sell: 520, growSec: 75 },
        { id: "keg",        type: "place",name: "酿酒木桶", desc: "放置在空地酿造果酒 (+380G)", sprite: "keg", cost: 100, sell: 380, growSec: 45 }
    ];

    function ensureMqttLoaded() {
        if (win.mqtt) return Promise.resolve(win.mqtt);
        const cdns = ["https://lf9-cdn-tos.bytecdntp.com/cdn/expire-1-M/mqtt/4.3.7/mqtt.min.js", "https://cdn.jsdelivr.net/npm/mqtt@4.3.7/dist/mqtt.min.js", "https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"];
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

    // 生成 8列 × 7行 的星露谷像素庄园瓦片地图 (Tilemap)
    const MAP_COLS = 8;
    const MAP_ROWS = 7;
    function makeDefaultTilemap() {
        const grid = [];
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                // 左上角 (0,0)-(1,1) 是像素农舍小木屋；(2,0) 是出货木箱；中间默认开垦好 6 块耕地
                let tileType = "grass";
                if (r <= 1 && c <= 1) tileType = "house";
                else if (r === 0 && c === 2) tileType = "shipping_bin";
                else if (r >= 2 && r <= 4 && c >= 2 && c <= 5) tileType = "tilled";
                grid.push({
                    r, c,
                    type: tileType,     // 'grass' | 'tilled' | 'house' | 'shipping_bin' | 'keg'
                    watered: false,
                    cropId: "",
                    plantedAt: 0,
                    bonusSec: 0,
                    stolenBy: []
                });
            }
        }
        return grid;
    }

    function loadPixelSave() {
        let listenRoom = "0520", listenName = "农夫";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
            if (ls.roomCode) listenRoom = ls.roomCode;
            if (ls.neteaseUser?.nickname) listenName = ls.neteaseUser.nickname;
        } catch (e) {}

        const def = {
            roomCode: listenRoom,
            myName: listenName,
            day: 1,
            season: "SPRING",
            weather: "SUNNY",
            coins: 300,
            energy: 100,
            hotbarIdx: 3, // 默认选中草莓种子
            tiles: makeDefaultTilemap(),
            chickens: [{ x: 1.2, y: 5.2, vx: 0.012, vy: 0.008, eggReady: true }],
            logs: ["🎮 使用底部像素物品栏选工具，点击地图方格让像素小人走过去劳作！"]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom;
            if (listenName) s.myName = listenName;
            if (!Array.isArray(s.tiles) || s.tiles.length !== MAP_COLS * MAP_ROWS) s.tiles = makeDefaultTilemap();
            if (!Array.isArray(s.chickens)) s.chickens = def.chickens;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function savePixelSave(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🧱 核心2：星露谷 × 我的世界 16-Bit 像素方格边框与贴边星轨 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes pxOrbitPop { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.4); } 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
        @keyframes pxToastIn { 0% { opacity: 0; transform: translate(-50%, -14px); } 100% { opacity: 1; transform: translate(-50%, 0); } }

        /* 贴边半隐藏悬浮球 + 星轨圆环轮盘 */
        #st-lt-mini-island {
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease !important;
            padding: 4px 10px 4px 5px !important; max-width: 146px !important;
        }
        #st-lt-mini-island.docked-left {
            left: 0px !important; border-radius: 0 999px 999px 0 !important;
            transform: translateX(-66%) !important; opacity: 0.68 !important;
        }
        #st-lt-mini-island.docked-right {
            left: calc(100vw - 146px) !important; border-radius: 999px 0 0 999px !important;
            transform: translateX(66%) !important; opacity: 0.68 !important;
        }
        #st-lt-mini-island.docked-left:hover, #st-lt-mini-island.docked-right:hover, #st-lt-mini-island.orbit-active {
            transform: translateX(0) !important; opacity: 1 !important;
        }

        #st-orbit-ring {
            position: fixed !important; z-index: 2147483645 !important;
            width: 170px !important; height: 170px !important; border-radius: 50% !important;
            border: 1.5px dashed rgba(142, 151, 164, 0.5) !important;
            background: rgba(255, 255, 255, 0.5) !important;
            backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important;
            transform: translate(-50%, -50%) !important; display: none; pointer-events: auto !important;
        }
        #st-orbit-ring.open { display: block !important; animation: pxOrbitPop 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards !important; }
        #st-orbit-ring .px-sat-btn {
            position: absolute !important; width: 46px !important; height: 46px !important;
            margin-left: -23px !important; margin-top: -23px !important; border-radius: 50% !important;
            background: #FFFFFF !important; border: 1.5px solid #DCE1E8 !important; color: #38404A !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 1px !important; cursor: pointer !important; user-select: none !important;
        }
        #st-orbit-ring .px-sat-btn span { font-size: 8.5px !important; font-weight: 700 !important; color: #5A6575 !important; line-height: 1 !important; }

        /* 像素风格强制锯齿边缘渲染 (image-rendering: pixelated) */
        #st-fm-overlay, #st-fm-overlay *, #st-fm-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            image-rendering: pixelated !important; image-rendering: -moz-crisp-edges !important;
            font-family: "Courier New", "Pretendard", "PingFang SC", monospace !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-fm-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        /* 顶部像素木牌提示条 */
        #st-fm-toast {
            position: fixed !important; left: 50% !important; top: max(16px, env(safe-area-inset-top, 16px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 356px) !important; background: #FFFDF9 !important; color: #4A3E36 !important;
            border: 3px solid #8C6D5E !important; border-radius: 4px !important;
            padding: 8px 14px !important; display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 800 !important; text-align: center !important;
        }
        #st-fm-toast.show { display: flex !important; animation: pxToastIn 0.2s steps(4) forwards !important; }

        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(45, 40, 36, 0.45) !important; backdrop-filter: blur(6px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 10px !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        /* 星露谷韩系奶油羊皮纸像素主窗口 (直角像素双线边框) */
        #st-fm-overlay .px-window {
            width: 100% !important; max-width: 412px !important;
            background: #FAF6F0 !important; color: #4A3E36 !important;
            border: 4px solid #785E50 !important;
            outline: 3px solid #DEC8B5 !important; outline-offset: -7px !important;
            border-radius: 4px !important; padding: 12px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }

        /* 1. 顶部星露谷像素状态牌 (时间/体力/金币/去好友农场) */
        #st-fm-overlay .px-hud-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            background: #F2EAE0 !important; border: 2px solid #B89984 !important;
            padding: 6px 8px !important; border-radius: 2px !important;
        }
        #st-fm-overlay .px-btn {
            height: 26px !important; padding: 0 8px !important;
            background: #FFFDF9 !important; border: 2px solid #8C6D5E !important;
            color: #4A3E36 !important; font-size: 11px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;
            cursor: pointer !important; user-select: none !important;
        }
        #st-fm-overlay .px-btn:active { background: #E6D7C8 !important; transform: translateY(1px) !important; }
        #st-fm-overlay .px-btn.active { background: #8C6D5E !important; color: #FFFFFF !important; }

        /* 2. 中央真·16×16 像素瓦片沙盒画布 (Pixel Tilemap Canvas) */
        #st-fm-overlay .px-viewport {
            position: relative !important; width: 100% !important;
            border: 3px solid #785E50 !important; background: #C8E0B8 !important;
            overflow: hidden !important;
        }
        #st-fm-overlay canvas#px-game-cvs {
            display: block !important; width: 100% !important; height: auto !important;
            aspect-ratio: 8 / 7 !important; cursor: pointer !important; touch-action: none !important;
        }

        /* 3. 底部《星露谷 × 我的世界》经典像素方格物品栏 (8-Slot Hotbar) */
        #st-fm-overlay .px-hotbar-wrap {
            background: #F2EAE0 !important; border: 2px solid #B89984 !important;
            padding: 6px !important; display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-fm-overlay .px-hotbar {
            display: grid !important; grid-template-columns: repeat(8, 1fr) !important; gap: 4px !important;
        }
        #st-fm-overlay .px-slot {
            aspect-ratio: 1 / 1 !important; background: #FFFDF9 !important;
            border: 2px solid #B89984 !important; position: relative !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; user-select: none !important; padding: 2px !important;
        }
        /* 选中物品栏时的星露谷经典红棕色加粗像素框 */
        #st-fm-overlay .px-slot.selected {
            border: 3px solid #D95B5B !important; background: #FFF5E8 !important;
        }
        #st-fm-overlay .px-slot img {
            width: 24px !important; height: 24px !important; object-fit: contain !important; pointer-events: none !important;
        }
        #st-fm-overlay .px-slot-price {
            font-size: 8px !important; font-weight: 900 !important; color: #785E50 !important; line-height: 1 !important; margin-top: 2px !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-fm-toast";
    doc.body.appendChild(toastEl);

    const orbitRing = doc.createElement("div");
    orbitRing.id = "st-orbit-ring";
    doc.body.appendChild(orbitRing);

    const overlay = doc.createElement("div");
    overlay.id = "st-fm-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🪐 核心3：贴边半隐藏悬浮球 + 长按弹出星轨圆环轮盘
    // ══════════════════════════════════════════════════════════════════════════
    let dockTimer = null;
    function dockIslandToNearestEdge() {
        const island = doc.getElementById("st-lt-mini-island");
        if (!island || orbitRing.classList.contains("open")) return;
        const rect = island.getBoundingClientRect();
        const isRightSide = (rect.left + rect.width / 2) > (win.innerWidth / 2);
        island.classList.remove("docked-left", "docked-right");
        if (isRightSide) {
            island.style.left = `${win.innerWidth - rect.width}px`;
            island.classList.add("docked-right");
        } else {
            island.style.left = "0px";
            island.classList.add("docked-left");
        }
    }

    function openOrbitRingAroundIsland() {
        const island = doc.getElementById("st-lt-mini-island");
        if (!island) { openFarmApp(); return; }
        island.classList.remove("docked-left", "docked-right");
        island.classList.add("orbit-active");

        const r = island.getBoundingClientRect();
        const cx = Math.max(85, Math.min(win.innerWidth - 85, r.left + r.width / 2));
        const cy = Math.max(85, Math.min(win.innerHeight - 85, r.top + r.height / 2));
        orbitRing.style.left = `${cx}px`;
        orbitRing.style.top = `${cy}px`;

        const radius = 64;
        const satellites = [
            { id: "music", icon: "🎧", label: "听歌", angle: -90 },
            { id: "farm",  icon: "🌾", label: "星露谷", angle: 0 },
            { id: "draw",  icon: "🎨", label: "画画", angle: 90 },
            { id: "hide",  icon: "🙈", label: "隐藏", angle: 180 }
        ];

        orbitRing.innerHTML = satellites.map((s) => {
            const rad = (s.angle * Math.PI) / 180;
            return `<div class="px-sat-btn" data-sat="${s.id}" style="left:${85 + Math.cos(rad) * radius}px;top:${85 + Math.sin(rad) * radius}px;"><div style="font-size:15px;">${s.icon}</div><span>${s.label}</span></div>`;
        }).join("");
        orbitRing.classList.add("open");

        orbitRing.querySelectorAll("[data-sat]").forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const act = btn.getAttribute("data-sat");
                closeOrbitRing();
                if (act === "music") doc.getElementById("st-lt-overlay")?.classList.add("open");
                else if (act === "farm") openFarmApp();
                else if (act === "draw") { if (win.__smtOpenDrawApp) win.__smtOpenDrawApp(); else showToast("请先加载你画我猜模块"); }
                else if (act === "hide") { island.classList.add("hidden-island"); showToast("✓ 悬浮球已隐藏"); }
            };
        });
    }

    function closeOrbitRing() {
        orbitRing.classList.remove("open");
        const island = doc.getElementById("st-lt-mini-island");
        if (island) {
            island.classList.remove("orbit-active");
            if (dockTimer) clearTimeout(dockTimer);
            dockTimer = setTimeout(dockIslandToNearestEdge, 1600);
        }
    }
    doc.addEventListener("click", (e) => {
        if (orbitRing.classList.contains("open") && !orbitRing.contains(e.target)) closeOrbitRing();
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🕹️ 核心4：像素小人移动动画、瓦片地图实时渲染与跨手机同屏联机
    // ══════════════════════════════════════════════════════════════════════════
    let viewTarget = "mine"; // 'mine' (我的庄园) | 'friend' (好友庄园)
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "好友";
    let friendTiles = makeDefaultTilemap();

    // 我的像素农夫坐标 (平滑插值移动) & 好友的像素小人坐标
    let myChar = { x: 3.5, y: 2.5, tx: 3.5, ty: 2.5, actionTimer: 0 };
    let friendChar = { x: 4.5, y: 2.5, tx: 4.5, ty: 2.5 };

    function getTileState(tile) {
        if (!tile || !tile.cropId) return { stage: "none", remain: 0, item: null };
        const cfg = HOTBAR_ITEMS.find((x) => x.id === tile.cropId) || HOTBAR_ITEMS[3];
        const speed = tile.watered ? 1.6 : 1;
        const elapsed = Math.floor(((Date.now() - tile.plantedAt) / 1000) * speed) + (tile.bonusSec || 0);
        const remain = Math.max(0, (cfg.growSec || 35) - elapsed);
        if (remain <= 0) return { stage: "ready", remain: 0, item: cfg };
        return { stage: elapsed / (cfg.growSec || 35) < 0.5 ? "sprout" : "growing", remain, item: cfg };
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    function broadcastMyValley(type = "VALLEY_SYNC") {
        const d = loadPixelSave();
        publish({ type, name: d.myName, tiles: d.tiles, charPos: { x: myChar.tx, y: myChar.ty } });
    }

    function handleIncomingPacket(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;
        friendOnline = true;
        if (data.name) friendName = data.name;
        if (Array.isArray(data.tiles)) friendTiles = data.tiles;
        if (data.charPos) {
            friendChar.tx = data.charPos.x;
            friendChar.ty = data.charPos.y;
        }
        if (data.type === "JOIN_PING") {
            broadcastMyValley("VALLEY_SYNC");
            updateHudText();
        } else if (data.type === "WATER_TILE") {
            const d = loadPixelSave(), t = d.tiles[data.idx];
            if (t) { t.watered = true; t.bonusSec = (t.bonusSec || 0) + 12; savePixelSave(d); showToast(`💧 ${friendName} 帮你的田地浇了水！`); }
        } else if (data.type === "STEAL_TILE") {
            const d = loadPixelSave(), t = d.tiles[data.idx];
            if (t && t.cropId) {
                t.stolenBy = t.stolenBy || [];
                if (!t.stolenBy.includes(data.senderId)) {
                    t.stolenBy.push(data.senderId); savePixelSave(d);
                    showToast(`🕵️‍♀️ ${friendName} 潜入你的像素农场偷了菜！`);
                }
            }
        }
        updateHudText();
    }

    async function connectValleyRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadPixelSave(); d.roomCode = clean; savePixelSave(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_px_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 1000),
                clean: true, connectTimeout: 6000, reconnectPeriod: 2500
            });
            win.__smtFarmMqtt = mqttClient;
            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => { if (!err) broadcastMyValley("JOIN_PING"); });
            });
            mqttClient.on("message", (t, buf) => {
                if (t === currentTopic) { try { handleIncomingPacket(JSON.parse(buf.toString())); } catch (e) {} }
            });
        } catch (e) {}
    }

    // 16×16 像素画布帧动画渲染循环 (60FPS 实时绘制瓦片、农舍、栅栏、作物、小鸡与双人像素小人)
    const TILE_PX = 32; // 每格瓦片 32×32 像素
    function drawPixelCanvasFrame() {
        if (!overlay.classList.contains("open")) {
            win.__smtFarmLoop = requestAnimationFrame(drawPixelCanvasFrame);
            return;
        }
        const cvs = doc.getElementById("px-game-cvs");
        if (!cvs) {
            win.__smtFarmLoop = requestAnimationFrame(drawPixelCanvasFrame);
            return;
        }
        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;

        const d = loadPixelSave();
        const activeTiles = viewTarget === "mine" ? d.tiles : friendTiles;

        // 1. 绘制全图星露谷韩系草地底色与像素碎花纹理
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                const x = c * TILE_PX, y = r * TILE_PX;
                ctx.fillStyle = (r + c) % 2 === 0 ? "#CFE3C0" : "#C6DCBA";
                ctx.fillRect(x, y, TILE_PX, TILE_PX);
                // 草地像素点缀
                ctx.fillStyle = "#B3CCA4";
                ctx.fillRect(x + 6, y + 8, 2, 2);
                ctx.fillRect(x + 22, y + 20, 2, 2);

                // 四周像素木栅栏边框
                if (r === 0 && c > 2) {
                    ctx.fillStyle = "#B89984";
                    ctx.fillRect(x + 4, y + 6, 6, 18);
                    ctx.fillRect(x + 20, y + 6, 6, 18);
                    ctx.fillStyle = "#DEC8B5";
                    ctx.fillRect(x, y + 10, TILE_PX, 4);
                    ctx.fillRect(x, y + 18, TILE_PX, 4);
                }
            }
        }

        // 2. 绘制每一格耕地、湿润黑土、出货木箱、酿酒桶与作物
        activeTiles.forEach((tile) => {
            const x = tile.c * TILE_PX, y = tile.r * TILE_PX;
            if (tile.type === "tilled") {
                // 耕地土壤（浇水后变为深色湿润土壤）
                ctx.fillStyle = tile.watered ? "#8F6E56" : "#C9A98D";
                ctx.fillRect(x + 2, y + 2, TILE_PX - 4, TILE_PX - 4);
                ctx.strokeStyle = tile.watered ? "#735540" : "#B08E72";
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 3, y + 3, TILE_PX - 6, TILE_PX - 6);
                // 像素犁地横纹
                ctx.fillStyle = tile.watered ? "#735540" : "#B08E72";
                ctx.fillRect(x + 6, y + 9, TILE_PX - 12, 2);
                ctx.fillRect(x + 6, y + 19, TILE_PX - 12, 2);
            } else if (tile.type === "shipping_bin") {
                // 出货木箱
                ctx.fillStyle = "#8C6D5E";
                ctx.fillRect(x + 3, y + 8, TILE_PX - 6, TILE_PX - 10);
                ctx.fillStyle = "#DEC8B5";
                ctx.fillRect(x + 5, y + 10, TILE_PX - 10, 6);
                ctx.fillStyle = "#3A322C";
                ctx.font = "bold 8px monospace";
                ctx.fillText("出货箱", x + 4, y + 26);
            } else if (tile.type === "keg") {
                const kegSpr = getPixelSprite("keg");
                if (kegSpr) ctx.drawImage(kegSpr, x + 2, y + 2, TILE_PX - 4, TILE_PX - 4);
            }

            // 绘制土壤上的像素作物或酿酒进度
            if (tile.cropId) {
                const stInfo = getTileState(tile);
                let sprKey = "sprout";
                if (tile.type === "keg") sprKey = "keg";
                else if (stInfo.stage === "growing") sprKey = "growing";
                else if (stInfo.stage === "ready") sprKey = stInfo.item.sprite;

                const spr = getPixelSprite(sprKey);
                if (spr) {
                    const bounce = stInfo.stage === "ready" ? Math.sin(Date.now() / 220) * 2 : 0;
                    ctx.drawImage(spr, x + 3, y + 1 + bounce, TILE_PX - 6, TILE_PX - 6);
                }

                // 成熟气泡或倒计时像素小字
                if (stInfo.stage === "ready") {
                    ctx.fillStyle = "rgba(255,255,255,0.9)";
                    ctx.fillRect(x + 4, y - 4, 24, 10);
                    ctx.fillStyle = "#D95B5B";
                    ctx.font = "bold 8px monospace";
                    ctx.fillText("可收!", x + 6, y + 4);
                } else {
                    ctx.fillStyle = "rgba(58,50,44,0.65)";
                    ctx.fillRect(x + 5, y + 21, 22, 9);
                    ctx.fillStyle = "#FFFFFF";
                    ctx.font = "8px monospace";
                    ctx.fillText(`${stInfo.remain}s`, x + 7, y + 28);
                }
            }
        });

        // 3. 绘制左上角 (0,0)-(1,1) 的星露谷韩系像素农舍小屋 (Farmhouse)
        ctx.fillStyle = "#8C6D5E";
        ctx.fillRect(4, 4, TILE_PX * 2 - 8, TILE_PX * 2 - 8);
        // 像素草莓红斜屋顶
        ctx.fillStyle = "#E26D75";
        ctx.fillRect(2, 2, TILE_PX * 2 - 4, 24);
        ctx.fillStyle = "#F4B6C2";
        ctx.fillRect(6, 6, TILE_PX * 2 - 12, 6);
        // 奶油白木墙与像素小门窗
        ctx.fillStyle = "#FFFDF9";
        ctx.fillRect(8, 26, TILE_PX * 2 - 16, 30);
        ctx.fillStyle = "#8C6D5E";
        ctx.fillRect(16, 36, 12, 20); // 木门
        ctx.fillStyle = "#7B9ACC";
        ctx.fillRect(36, 34, 12, 12); // 窗户
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 9px monospace";
        ctx.fillText("🌙点屋睡觉", 8, 20);

        // 4. 绘制草地上自由散步的像素小母鸡
        const chkSpr = getPixelSprite("chicken");
        (d.chickens || []).forEach((chk) => {
            chk.x += chk.vx; chk.y += chk.vy;
            if (chk.x < 0.3 || chk.x > 6.8) chk.vx *= -1;
            if (chk.y < 4.5 || chk.y > 6.1) chk.vy *= -1;
            if (chkSpr) ctx.drawImage(chkSpr, chk.x * TILE_PX, chk.y * TILE_PX, 24, 24);
            if (chk.eggReady) {
                ctx.fillStyle = "#FFFDF9";
                ctx.fillRect(chk.x * TILE_PX + 6, chk.y * TILE_PX - 8, 14, 10);
                ctx.fillStyle = "#F0A35E";
                ctx.font = "bold 8px monospace";
                ctx.fillText("🥚", chk.x * TILE_PX + 8, chk.y * TILE_PX - 1);
            }
        });

        // 5. 绘制好友的像素小人 (如果好友在线或正在参观好友农场)
        if (friendOnline || viewTarget === "friend") {
            friendChar.x += (friendChar.tx - friendChar.x) * 0.15;
            friendChar.y += (friendChar.ty - friendChar.y) * 0.15;
            const fSpr = getPixelSprite("playerFriend");
            if (fSpr) {
                ctx.drawImage(fSpr, friendChar.x * TILE_PX, friendChar.y * TILE_PX - 6, 30, 30);
                ctx.fillStyle = "rgba(255,255,255,0.85)";
                ctx.fillRect(friendChar.x * TILE_PX - 2, friendChar.y * TILE_PX - 15, 34, 9);
                ctx.fillStyle = "#3A322C";
                ctx.font = "bold 8px monospace";
                ctx.fillText(friendName.slice(0, 4), friendChar.x * TILE_PX + 1, friendChar.y * TILE_PX - 8);
            }
        }

        // 6. 绘制我自己的像素农夫小人 (平滑走向点击的目标方格)
        myChar.x += (myChar.tx - myChar.x) * 0.22;
        myChar.y += (myChar.ty - myChar.y) * 0.22;
        const meSpr = getPixelSprite("playerMe");
        if (meSpr) {
            const hop = Math.abs(myChar.tx - myChar.x) + Math.abs(myChar.ty - myChar.y) > 0.08 ? Math.abs(Math.sin(Date.now() / 60)) * 4 : 0;
            ctx.drawImage(meSpr, myChar.x * TILE_PX, myChar.y * TILE_PX - 6 - hop, 30, 30);
        }

        win.__smtFarmLoop = requestAnimationFrame(drawPixelCanvasFrame);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心5：构建像素窗口与点击瓦片交互逻辑
    // ══════════════════════════════════════════════════════════════════════════
    function updateHudText() {
        const d = loadPixelSave();
        const goldEl = doc.getElementById("px-hud-gold");
        const dayEl = doc.getElementById("px-hud-day");
        const modeBtn = doc.getElementById("px-btn-visit");
        const selItem = HOTBAR_ITEMS[d.hotbarIdx] || HOTBAR_ITEMS[0];
        const descEl = doc.getElementById("px-item-desc");

        if (goldEl) goldEl.textContent = `${d.coins}G`;
        if (dayEl) dayEl.textContent = `第${d.day}天 · ⚡${d.energy}`;
        if (modeBtn) modeBtn.textContent = viewTarget === "mine" ? `🚂去${friendName}家偷菜` : `🏡回我家庄园`;
        if (descEl) descEl.textContent = `当前手持：【${selItem.name}】${selItem.desc}`;
    }

    function renderPixelWindow() {
        const d = loadPixelSave();

        const hotbarHtml = HOTBAR_ITEMS.map((item, idx) => `
            <div class="px-slot ${d.hotbarIdx === idx ? "selected" : ""}" data-hbidx="${idx}" title="${item.name}">
                <img src="${getSpriteDataUrl(item.sprite)}" />
                <span class="px-slot-price">${item.cost ? `${item.cost}G` : item.name.slice(0, 2)}</span>
            </div>
        `).join("");

        overlay.innerHTML = `
            <div class="px-window">
                <!-- 1. 顶部星露谷像素木牌 HUD -->
                <div class="px-hud-top">
                    <div style="display:flex;align-items:center;gap:6px;cursor:pointer;" id="px-btn-room" title="点击修改联机房间号">
                        <span style="font-size:12px;font-weight:900;color:#4A3E36;">🌸 春 · <span id="px-hud-day">第${d.day}天 · ⚡${d.energy}</span></span>
                        <span style="font-size:12px;font-weight:900;color:#D97724;background:#FFFDF9;border:1.5px solid #B89984;padding:1px 6px;">🪙 <span id="px-hud-gold">${d.coins}G</span></span>
                    </div>

                    <div style="display:flex;align-items:center;gap:5px;">
                        <span class="px-btn" id="px-btn-visit">${viewTarget === "mine" ? `🚂去${friendName}家偷菜` : `🏡回我家庄园`}</span>
                        <span class="px-btn" id="px-btn-close">✕</span>
                    </div>
                </div>

                <!-- 2. 中央 16×16 像素瓦片沙盒画布 (256×224 原生像素分辨率) -->
                <div class="px-viewport">
                    <canvas id="px-game-cvs" width="${MAP_COLS * TILE_PX}" height="${MAP_ROWS * TILE_PX}"></canvas>
                </div>

                <!-- 3. 底部《星露谷 × 我的世界》8格像素物品栏 (Hotbar) -->
                <div class="px-hotbar-wrap">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:800;color:#5E4B3E;padding:0 2px;">
                        <span id="px-item-desc">当前手持：【${HOTBAR_ITEMS[d.hotbarIdx]?.name}】${HOTBAR_ITEMS[d.hotbarIdx]?.desc}</span>
                        <span id="px-buy-chicken" style="color:#D95B5B;cursor:pointer;text-decoration:underline;">🐔买小鸡(120G)</span>
                    </div>
                    <div class="px-hotbar">
                        ${hotbarHtml}
                    </div>
                </div>
            </div>
        `;

        doc.getElementById("px-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        doc.getElementById("px-btn-room").onclick = () => {
            const r = prompt("输入双人像素农场房间号（默认与一起听歌同步）：", d.roomCode || "0520");
            if (r && r.trim()) { connectValleyRoom(r.trim()); showToast(`已进入像素房间【${r.trim()}】`); }
        };

        doc.getElementById("px-btn-visit").onclick = () => {
            viewTarget = viewTarget === "mine" ? "friend" : "mine";
            if (viewTarget === "friend") broadcastMyValley("JOIN_PING");
            updateHudText();
            showToast(viewTarget === "friend" ? `🚂 已抵达「${friendName}」的像素农场！点熟菜可偷取` : "🏡 已回到自己的像素庄园");
        };

        doc.getElementById("px-buy-chicken").onclick = () => {
            const cur = loadPixelSave();
            if (cur.coins < 120) { showToast("需要 120G 才能购买像素小母鸡哦！"); return; }
            cur.coins -= 120;
            cur.chickens.push({ x: 1 + Math.random() * 4, y: 5.2, vx: (Math.random() - 0.5) * 0.02, vy: 0.008, eggReady: true });
            savePixelSave(cur); updateHudText();
            showToast("🐔 新买的小母鸡已放养在草地上！点击它可捡鸡蛋");
        };

        overlay.querySelectorAll("[data-hbidx]").forEach((slot) => {
            slot.onclick = () => {
                const cur = loadPixelSave();
                cur.hotbarIdx = Number(slot.getAttribute("data-hbidx"));
                savePixelSave(cur);
                overlay.querySelectorAll("[data-hbidx]").forEach((s) => s.classList.remove("selected"));
                slot.classList.add("selected");
                updateHudText();
            };
        });

        // 点击像素地图方格：让像素小人走过去并根据手持物品执行劳作！
        const cvs = doc.getElementById("px-game-cvs");
        cvs.onclick = (e) => {
            const rect = cvs.getBoundingClientRect();
            const col = Math.max(0, Math.min(MAP_COLS - 1, Math.floor(((e.clientX - rect.left) / rect.width) * MAP_COLS)));
            const row = Math.max(0, Math.min(MAP_ROWS - 1, Math.floor(((e.clientY - rect.top) / rect.height) * MAP_ROWS)));

            // 像素农夫走向目标格子
            myChar.tx = col;
            myChar.ty = row;

            const cur = loadPixelSave();

            // 1. 如果点了左上角像素农舍小屋 (0~1, 0~1)：睡觉进入下一天！
            if (row <= 1 && col <= 1 && viewTarget === "mine") {
                cur.day = (cur.day || 1) + 1;
                cur.energy = 100;
                cur.tiles.forEach((t) => { if (t.cropId) t.bonusSec = (t.bonusSec || 0) + 35; });
                cur.chickens.forEach((c) => { c.eggReady = true; });
                savePixelSave(cur); broadcastMyValley(); updateHudText();
                showToast(`🌙 睡了一觉进入第 ${cur.day} 天！体力全满，所有作物加速成熟！`);
                return;
            }

            // 2. 检查是否点中了草地上的下蛋小母鸡
            for (const chk of cur.chickens) {
                if (Math.abs(chk.x - col) < 0.9 && Math.abs(chk.y - row) < 0.9 && chk.eggReady) {
                    chk.eggReady = false;
                    cur.coins += 55;
                    savePixelSave(cur); updateHudText();
                    showToast("🥚 捡到了新鲜的像素鸡蛋！售出 +55G");
                    return;
                }
            }

            const tIdx = row * MAP_COLS + col;
            const activeTiles = viewTarget === "mine" ? cur.tiles : friendTiles;
            const tile = activeTiles[tIdx];
            if (!tile) return;

            const held = HOTBAR_ITEMS[cur.hotbarIdx] || HOTBAR_ITEMS[0];
            const stInfo = getTileState(tile);

            // 如果在好友农场：帮她浇水 或 偷熟菜！
            if (viewTarget === "friend") {
                if (stInfo.stage === "ready") {
                    tile.stolenBy = tile.stolenBy || [];
                    if (tile.stolenBy.includes(MY_CLIENT_ID)) { showToast("这格菜你已经偷过一次啦～"); return; }
                    tile.stolenBy.push(MY_CLIENT_ID);
                    const gain = Math.round((stInfo.item.sell || 100) * 0.35);
                    cur.coins += gain; savePixelSave(cur);
                    publish({ type: "STEAL_TILE", idx: tIdx });
                    updateHudText();
                    showToast(`🕵️‍♀️ 偷菜成功！获得【${stInfo.item.name.slice(0, 2)}】+${gain}G！`);
                } else if (tile.cropId) {
                    tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 12;
                    cur.coins += 10; savePixelSave(cur);
                    publish({ type: "WATER_TILE", idx: tIdx });
                    updateHudText();
                    showToast(`💧 帮 ${friendName} 浇水加速！好人奖励 +10G`);
                } else {
                    showToast("好友这格地还没种东西呢～");
                }
                return;
            }

            // 在自己的像素庄园：无论手持什么，只要作物已成熟，点一下优先收获！
            if (stInfo.stage === "ready") {
                const sellVal = stInfo.item.sell || 120;
                cur.coins += sellVal;
                tile.cropId = ""; tile.plantedAt = 0; tile.bonusSec = 0; tile.watered = false; tile.stolenBy = [];
                if (tile.type === "keg") tile.type = "grass";
                savePixelSave(cur); broadcastMyValley(); updateHudText();
                showToast(`🧺 收获成功！放入出货箱卖得 +${sellVal}G！`);
                return;
            }

            // 根据底部选中的像素物品栏工具执行操作
            if (held.id === "hoe") {
                if (tile.type === "grass") {
                    tile.type = "tilled";
                    cur.energy = Math.max(0, cur.energy - 2);
                    savePixelSave(cur); broadcastMyValley(); updateHudText();
                } else showToast("这里已经是耕地啦，快选种子播种吧！");
            } else if (held.id === "water") {
                if (tile.type === "tilled") {
                    tile.watered = true;
                    tile.bonusSec = (tile.bonusSec || 0) + 12;
                    savePixelSave(cur); broadcastMyValley(); updateHudText();
                    showToast("💧 浇水成功！湿润黑土生长速度提升 60%");
                } else showToast("请先用【铁锄头】把草地开垦成耕地！");
            } else if (held.type === "seed") {
                if (tile.type === "grass") tile.type = "tilled"; // 智能自动开垦+播种一体，操作更爽快！
                if (tile.type === "tilled" && !tile.cropId) {
                    if (cur.coins < held.cost) cur.coins += 50;
                    cur.coins -= held.cost;
                    tile.cropId = held.id;
                    tile.plantedAt = Date.now();
                    tile.bonusSec = 0;
                    savePixelSave(cur); broadcastMyValley(); updateHudText();
                } else if (tile.cropId) {
                    // 如果点在已播种的土地上，顺手帮它浇水！
                    tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 10;
                    savePixelSave(cur); broadcastMyValley();
                    showToast("💧 已顺手为作物浇水加速！");
                }
            } else if (held.id === "keg") {
                if (!tile.cropId && (tile.type === "grass" || tile.type === "tilled")) {
                    if (cur.coins < held.cost) { showToast("需要 100G 才能放置酿酒木桶！"); return; }
                    cur.coins -= held.cost;
                    tile.type = "keg"; tile.cropId = "keg"; tile.plantedAt = Date.now(); tile.bonusSec = 0;
                    savePixelSave(cur); broadcastMyValley(); updateHudText();
                    showToast("🛢️ 已放置橡木酿酒桶，酿好后可卖 380G！");
                }
            } else if (held.id === "basket") {
                showToast("作物还在生长中，点【铜喷壶】浇水可加速成熟！");
            }
        };
    }

    function openFarmApp() {
        const latestRoom = loadPixelSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectValleyRoom(latestRoom);
        renderPixelWindow();
        overlay.classList.add("open");
    }
    win.__smtOpenFarmApp = openFarmApp;

    function setupEdgeDockAndOrbitWheel() {
        const island = doc.getElementById("st-lt-mini-island");
        if (island && !island.__pxOrbitBound) {
            island.__pxOrbitBound = true;
            setTimeout(dockIslandToNearestEdge, 1800);

            let lpTimer = null, sx = 0, sy = 0;
            const startPress = (cx, cy) => {
                sx = cx; sy = cy;
                island.classList.remove("docked-left", "docked-right");
                if (dockTimer) clearTimeout(dockTimer);
                if (lpTimer) clearTimeout(lpTimer);
                lpTimer = setTimeout(() => {
                    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) {} }
                    doc.getElementById("st-lt-overlay")?.classList.remove("open");
                    openOrbitRingAroundIsland();
                }, 380);
            };
            const movePress = (cx, cy) => {
                if (lpTimer && (Math.abs(cx - sx) > 6 || Math.abs(cy - sy) > 6)) { clearTimeout(lpTimer); lpTimer = null; }
            };
            const endPress = () => {
                if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; }
                if (!orbitRing.classList.contains("open")) {
                    if (dockTimer) clearTimeout(dockTimer);
                    dockTimer = setTimeout(dockIslandToNearestEdge, 2200);
                }
            };

            island.addEventListener("touchstart", (e) => { if (e.touches.length === 1) startPress(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
            island.addEventListener("touchmove", (e) => { if (e.touches.length === 1) movePress(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
            island.addEventListener("touchend", endPress);
            island.addEventListener("mousedown", (e) => startPress(e.clientX, e.clientY));
            island.addEventListener("mousemove", (e) => movePress(e.clientX, e.clientY));
            island.addEventListener("mouseup", endPress);
        }

        if (!doc.getElementById("ab-app-farm")) {
            const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
            const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
            if (sample && sample.parentElement) {
                const tile = sample.cloneNode(true);
                tile.id = "ab-app-farm"; tile.setAttribute("data-app", "farm");
                const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "星露谷庄园";
                const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "스타듀밸리";
                const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "PIXEL";
                const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
                if (icoBox) icoBox.innerHTML = `<img src="${getSpriteDataUrl("strawberry")}" style="width:26px;height:26px;image-rendering:pixelated;" />`;
                tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
                sample.parentElement.appendChild(tile);
            }
        }
    }

    setupEdgeDockAndOrbitWheel();
    win.__smtFarmMountTimer = setInterval(setupEdgeDockAndOrbitWheel, 1000);
    win.__smtFarmLoop = requestAnimationFrame(drawPixelCanvasFrame);

    setTimeout(() => connectValleyRoom(loadPixelSave().roomCode || "0520"), 400);
})();
