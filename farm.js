// ==========================================================================
// 🌾🕹️ 【Sumoul 星露谷物语：v5.0 开放大世界版 (虚拟摇杆/十字键走路 + 自由放大缩小视野 + 28×28无缝生态小镇)】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心升级：
// 1. 【左下角虚拟摇杆 & 十字方向键 + 右下角 A/B 键】：支持推摇杆或按上下左右键丝滑走路，面前自动显示星露谷金色瞄准框，按 A 键互动劳作！
// 2. 【自由放大与缩小视野 (Zoom 0.65x ~ 1.6x)】：顶栏内置 [➖缩小] [➕放大] 按钮（支持双指缩放），人物精致小巧，视野超开阔！
// 3. 【28×28 (784格) 无缝开放小镇】：一张大图无缝包含「农庄田地 + 秘密森林(砍树采果) + 鹈鹕镇商店与NPC(对话送礼加好感) + 阳光牧场 + 宝石矿区 + 黄金海滩钓鱼」+ 跨手机去好友庄园同屏跑图偷菜！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_stardew_world_v5";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_sv5_room_";
    const MY_CLIENT_ID = "sv5_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmLoop) cancelAnimationFrame(win.__smtFarmLoop);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "st-fm-side-tab", "st-orbit-ring", "ab-app-farm"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心1：精致小巧像素精灵矩阵库 (24×24 萌妹角色 + 树木/NPC/矿石/作物/农具)
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_THEMES = [
        { name: "樱花草莓姬", hair: "#F3A6B8", hairDark: "#D67A90", dress: "#E56B7A", hat: "#FFF5E4" },
        { name: "焦糖奶茶妹", hair: "#8C6249", hairDark: "#694430", dress: "#7B9ACC", hat: "#F5E6D3" },
        { name: "海盐蓝莓酱", hair: "#6E85B7", hairDark: "#4E6391", dress: "#5BB39C", hat: "#FFFFFF" },
        { name: "奶油金发姬", hair: "#F7D468", hairDark: "#D9B043", dress: "#9E78B5", hat: "#FFE8EE" }
    ];

    const CUTE_GIRL_24 = [
        "......KKKKKKKKKKKK......",
        "....KKLLLLLLLLLLLLKK....",
        "...KLLLLLLLLLLLLLLLLK...",
        "..KLLRRRRLLLLLLRRRRLLK..",
        ".KLLLLLLLLLLLLLLLLLLLLK.",
        "..KKKKKKKKKKKKKKKKKKKK..",
        "..KDDDDHHHHHHHHHHDDDDK..",
        ".KDDHHHGGGGGGGGGGHHHDDK.",
        ".KDHGGGHHHHHHHHHHGGGHDK.",
        "KDHGGHHSSSSSSSSSSHHGGHDK",
        "KDHGHSSKWSWWWWKWSSSHGHDK",
        "KDHGHSSKWKSSSSKWKSSHGHDK",
        "KDHGHSSPPSSSSSSPPSSHGHDK",
        ".KDHGHSSSSSSSSSSSSHGHDK.",
        "..KK..KSSSSSSSSSSK..KK..",
        ".....KCCCCCCCCCCCCK.....",
        "....KCCWWCCCCCCWWCCK....",
        "...KCCCCCCCCCCCCCCCCK...",
        "...KSSKCCCCCCCCCCKSSK...",
        "...KKKKCCCCCCCCCCKKKK...",
        "......KWWWWWWWWWWK......",
        "......KSSK....KSSK......",
        "......KRRK....KRRK......",
        "......KKKK....KKKK......"
    ];

    const BASE_PAL = {
        ".": null, "K": "#3A302A", "W": "#FFFFFF", "S": "#FFE6D8", "P": "#FF9EB5",
        "M": "#C49E85", "N": "#967259", "L": "#F7E7D4", "R": "#E56B7A", "O": "#F4A259",
        "Y": "#F9D667", "G": "#8AC47A", "E": "#5C9650", "B": "#7CA6D8", "V": "#A67DB8", "I": "#A8B2BD"
    };

    const SPRITES_16 = {
        hoe: [
            ".......KKKKK....", "......KIIIIIK...", ".....KIIKKKKK...", "....KIIK.KMK....",
            "...KIIK...KMK...", "...KKK.....KMK..", "............KMK.", ".............KMK", "..............KK"
        ],
        water: [
            "......KKKKK.....", ".....KBBBBBK....", ".KKK.KBKKKBK....", "KBBBKBBBBBBBBKK.",
            ".KBBBBBBBBBBBBBK", "..KBBBBWWBBBBBBK", "...KBBBBBBBBBBK.", "...KBBBBBBBBBBK.", "....KKKKKKKKKK.."
        ],
        axe: [
            ".....KKKKKK.....", "....KIIIIIIK....", "...KIIIKKKKK....", "...KIIK..KMK....",
            "....KK....KMK...", "...........KMK..", "............KMK.", ".............KK."
        ],
        pickaxe: [
            "....KKKKKKKK....", "..KKIIIIIIIIKK..", ".KIIKKKKKKKKIIK.", ".KK....KMK...KK.",
            ".......KMK......", ".......KMK......", ".......KMK......", ".......KMK......", ".......KKK......"
        ],
        rod: [
            "...........KKKK.", "..........KMMMMK", ".........KMK..KK", "........KMK...KW",
            ".......KMK....KW", "......KMK.....KW", ".....KMK.....KWW", "....KMK......KBB", "...KKK........KK"
        ],
        sprout: [
            "................", "......KK..KK....", ".....KGGKKGGK...", ".....KGGGGGGK...",
            "......KKGGKK....", ".......KGGK.....", ".......KGGK.....", "........KK......"
        ],
        growing: [
            "......KKKK......", ".....KGGGGK.....", "...KKGGWWGGKK...", "..KGGGGGGGGGGK..",
            "..KGGEEGGGGEEK..", "...KKGGGGGGKK...", ".....KGGGGK.....", "......KKKK......"
        ],
        strawberry: [
            ".....KKKKKK.....", "....KGGGGGGK....", "...KRRRRRRRRK...", "..KRRWRRRRWRRK..",
            "..KRRRRRRRRRRK..", "..KRRWRRRRWRRK..", "...KRRRRRRRRK...", "....KRRRRRRK....", ".....KKKKKK....."
        ],
        melon: [
            "......KKKK......", "....KKGGGGKK....", "..KKRRRRRRRRKK..", ".KRRRRWRRRRRRRK.",
            ".KRRRRRRRRRRRRK.", "..KKRRRRRRRRKK..", "....KKKKKKKK...."
        ],
        starfruit: [
            ".......KK.......", "......KYYK......", "..KKKKYYYYKKKK..", ".KYYYYYYYYYYYYK.",
            "..KYYWWYYYYYYK..", "...KYYYYYYYYK...", "..KYYYYKKYYYYK..", ".KYYKK....KKYYK.", "..KK........KK.."
        ],
        pumpkin: [
            "......KKKK......", ".....KGGGGK.....", "...KKKKKKKKKK...", "..KOOOOOOOOOOK..",
            ".KOOWOOOOOOWOOK.", ".KOOOOOOOOOOOOK.", "..KOOOOOOOOOOK..", "...KKKKKKKKKK..."
        ],
        tree: [
            "....KKKKKKKK....", "..KKGGGGGGGGKK..", ".KGGGGGGGGGGGGK.", ".KGGWWGGGGGGGGK.",
            "KGGGGGGGGGGGGGGK", "KGGEEGGGGGGEEGGK", ".KGGGGGGGGGGGGK.", "..KKGGGGGGGGKK..",
            "....KKMMMMKK....", ".....KMMMMK.....", ".....KMMMMK.....", "....KKKKKKKK...."
        ],
        chicken: [
            ".....KKKK.......", "....KRRRRK......", "...KWWWWWWK.....", "..KWWKWWWWWK.KK.",
            "..KWWWWWWWWWKWK.", ".KOOOOOOOOWWWWWK", "..KWWWWWWWWWWWK.", "...KWWWWWWWWWK..", "....KKKKKKKKK...", ".....KOK.KOK...."
        ],
        cow: [
            "..KK........KK..", ".KWWKKKKKKKKWWK.", ".KWWWWWWWWWWWWK.", ".KWWKWWKKWWKWWK.",
            ".KWWWWWWWWWWWWK.", "..KPPPPPPPPPPK..", "..KPPKPPPPKPPK..", "...KKKKKKKKKK...", "...KWWK..KWWK..."
        ],
        keg: [
            "...KKKKKKKKKK...", "..KMMMMMMMMMMK..", ".KIIIIIIIIIIIIK.", ".KLLLLLLLLLLLLK.",
            ".KMMMMKKKKMMMMK.", ".KMMMMKYYKMMMMK.", ".KIIIIIIIIIIIIK.", "..KMMMMMMMMMMK..", "...KKKKKKKKKK..."
        ],
        ore_gem: [
            ".....KKKKKK.....", "...KKVVVVVVKK...", "..KVVWWVVVVVVK..", ".KVVVVVVVVVVVVK.",
            ".KVVVVVWWVVVVVK.", "..KVVVVVVVVVVK..", "...KKKKKKKKKK..."
        ],
        gift: [
            "....KKRRRRKK....", "...KRRRRRRRRK...", "..KKKKKKKKKKKK..", "..KYYYYYYYYYYK..",
            "..KYYYYRRYYYYK..", "..KYYYYRRYYYYK..", "..KYYYYYYYYYYK..", "...KKKKKKKKKK..."
        ]
    };

    const spriteCache = {};
    function getGirlSprite(outfitIdx = 0) {
        const key = "girl_" + outfitIdx;
        if (spriteCache[key]) return spriteCache[key];
        const theme = OUTFIT_THEMES[outfitIdx % OUTFIT_THEMES.length];
        const c = doc.createElement("canvas");
        c.width = 24; c.height = 24;
        const ctx = c.getContext("2d");
        for (let r = 0; r < 24; r++) {
            const rowStr = CUTE_GIRL_24[r] || "";
            for (let col = 0; col < 24; col++) {
                const ch = rowStr[col];
                if (!ch || ch === ".") continue;
                let color = BASE_PAL[ch];
                if (ch === "H") color = theme.hair;
                else if (ch === "D") color = theme.hairDark;
                else if (ch === "C") color = theme.dress;
                else if (ch === "L") color = theme.hat;
                else if (ch === "G") color = "#FFF0F5";
                if (color) { ctx.fillStyle = color; ctx.fillRect(col, r, 1, 1); }
            }
        }
        spriteCache[key] = c;
        return c;
    }

    function getPixelSprite(key) {
        if (spriteCache[key]) return spriteCache[key];
        const mat = SPRITES_16[key];
        if (!mat) return null;
        const c = doc.createElement("canvas");
        c.width = 16; c.height = mat.length;
        const ctx = c.getContext("2d");
        for (let r = 0; r < mat.length; r++) {
            for (let col = 0; col < 16; col++) {
                const hex = BASE_PAL[mat[r][col]];
                if (hex) { ctx.fillStyle = hex; ctx.fillRect(col, r, 1, 1); }
            }
        }
        spriteCache[key] = c;
        return c;
    }

    function getSpriteDataUrl(key) {
        const c = getPixelSprite(key);
        return c ? c.toDataURL() : "";
    }

    // 底部 9 格全能像素物品栏 (Hotbar)
    const HOTBAR_ITEMS = [
        { id: "hoe",        type: "tool",  name: "铁锄头",   desc: "面向草地按A键开垦农田", sprite: "hoe" },
        { id: "water",      type: "tool",  name: "铜喷壶",   desc: "面向耕地按A键浇水加速", sprite: "water" },
        { id: "axe",        type: "tool",  name: "伐木斧",   desc: "面向树木按A键砍伐掉木材(+35G)", sprite: "axe" },
        { id: "pickaxe",    type: "tool",  name: "十字镐",   desc: "面向矿石按A键挖紫水晶(+120G)", sprite: "pickaxe" },
        { id: "rod",        type: "tool",  name: "海钓竿",   desc: "面向水面按A键钓鱼(+160G)", sprite: "rod" },
        { id: "strawberry", type: "seed",  name: "草莓籽",   desc: "种下甜心草莓 (售130G)", sprite: "strawberry", cost: 25, sell: 130, growSec: 30 },
        { id: "melon",      type: "seed",  name: "甜瓜籽",   desc: "种下粉红甜瓜 (售220G)", sprite: "melon",      cost: 45, sell: 220, growSec: 45 },
        { id: "starfruit",  type: "seed",  name: "杨桃籽",   desc: "种下星之杨桃 (售480G)", sprite: "starfruit",  cost: 90, sell: 480, growSec: 65 },
        { id: "gift",       type: "gift",  name: "礼盒花束", desc: "面向NPC或好友按A键送礼加好感❤️", sprite: "gift", cost: 50 }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心2：26列 × 24行 (624格) 无缝星露谷开放大世界地图生成器！
    // 一张大地图包含：左上秘密森林、中上农舍与大农田、右上鹈鹕镇商店与矿区、左下阳光牧场、底部黄金海岸与钓鱼栈桥！
    // ══════════════════════════════════════════════════════════════════════════
    const WORLD_COLS = 26;
    const WORLD_ROWS = 24;

    function generateOpenWorldTiles() {
        const grid = [];
        for (let r = 0; r < WORLD_ROWS; r++) {
            for (let c = 0; c < WORLD_COLS; c++) {
                let tType = "grass";
                let obj = ""; // 'tree' | 'ore' | 'keg'

                // 1. 底部黄金海滩与蔚蓝大海 (r >= 18)
                if (r >= 20) {
                    tType = "water";
                    if (c >= 11 && c <= 13 && r <= 22) tType = "bridge"; // 海钓木栈桥
                } else if (r >= 18) {
                    tType = "sand";
                }
                // 2. 十字石板小镇主干道
                else if (r === 8 || c === 12) {
                    tType = "path";
                }
                // 3. 中央偏左：温馨农舍小屋 (r: 2~4, c: 6~8) & 出货箱 (r: 4, c: 9)
                else if (r >= 2 && r <= 4 && c >= 6 && c <= 8) {
                    tType = "house";
                } else if (r === 4 && c === 9) {
                    tType = "shipping_bin";
                }
                // 4. 中央大片星露谷开垦农田区 (r: 9~15, c: 4~10)
                else if (r >= 9 && r <= 15 && c >= 4 && c <= 10) {
                    tType = "tilled";
                }
                // 5. 东北角：鹈鹕镇皮埃尔杂货店 (r: 2~4, c: 15~17)
                else if (r >= 2 && r <= 4 && c >= 15 && c <= 17) {
                    tType = "shop";
                }
                // 6. 右侧：宝石矿洞采石区 (r: 9~15, c: 19~24)
                else if (r >= 9 && r <= 15 && c >= 19 && c <= 24) {
                    tType = "mine_floor";
                    if ((r + c) % 2 === 0 && Math.random() < 0.65) obj = "ore";
                }
                // 7. 左上角：秘密森林伐木区 (r: 1~6, c: 1~4)
                else if (r >= 1 && r <= 6 && c >= 1 && c <= 4) {
                    if ((r * c) % 2 === 1) obj = "tree";
                }

                grid.push({
                    r, c,
                    type: tType,
                    obj,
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

    function loadSave() {
        let listenRoom = "0520", listenName = "农夫";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
            if (ls.roomCode) listenRoom = ls.roomCode;
            if (ls.neteaseUser?.nickname) listenName = ls.neteaseUser.nickname;
        } catch (e) {}

        const def = {
            roomCode: listenRoom,
            myName: listenName,
            outfitIdx: 0,
            zoomLevel: 1.0,      // 默认标准缩放 1.0x (支持 0.65x ~ 1.6x 自由放大缩小！)
            ctrlMode: "dpad",    // 'dpad' (十字方向键) | 'stick' (虚拟摇杆)
            day: 1,
            season: "春",
            coins: 420,
            wood: 10,
            energy: 100,
            hotbarIdx: 5,        // 默认选中草莓籽
            tiles: generateOpenWorldTiles(),
            npcs: [
                { id: "seb",   name: "塞巴斯蒂安", outfit: 2, x: 14.5, y: 6.5, hearts: 2, line: "今天海边的风很舒服，要一起去钓鱼吗？" },
                { id: "haley", name: "海莉",       outfit: 3, x: 16.5, y: 7.5, hearts: 3, line: "哇，你种的甜心草莓看起来好漂亮！" }
            ],
            animals: [
                { type: "chicken", x: 2.5, y: 12.5, vx: 0.015, vy: 0.008, prodReady: true },
                { type: "cow",     x: 2.8, y: 15.2, vx: -0.012, vy: 0.006, prodReady: true }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom;
            if (listenName) s.myName = listenName;
            if (!Array.isArray(s.tiles) || s.tiles.length !== WORLD_COLS * WORLD_ROWS) s.tiles = generateOpenWorldTiles();
            if (!Array.isArray(s.npcs)) s.npcs = def.npcs;
            if (!Array.isArray(s.animals)) s.animals = def.animals;
            if (!Number.isFinite(s.zoomLevel)) s.zoomLevel = 1.0;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🕹️ 核心3：全屏开放世界 CSS + 左下角虚拟摇杆/十字方向键 + 右下角 A/B 动作键 + 缩放按钮
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes pxToastIn { 0% { opacity: 0; transform: translate(-50%, -14px); } 100% { opacity: 1; transform: translate(-50%, 0); } }

        #st-fm-side-tab {
            position: fixed !important; left: 0px !important; top: 132px !important; z-index: 2147483643 !important;
            background: #FAF6F0 !important; color: #4A3E36 !important;
            border: 2px solid #8C6D5E !important; border-left: none !important;
            border-radius: 0 10px 10px 0 !important; padding: 5px 8px 5px 5px !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important;
            cursor: pointer !important; user-select: none !important;
            font-size: 11px !important; font-weight: 800 !important;
            transform: translateX(-52%) !important; opacity: 0.78 !important;
            transition: transform 0.22s ease, opacity 0.22s ease !important; box-shadow: none !important;
        }
        #st-fm-side-tab:hover, #st-fm-side-tab:active { transform: translateX(0) !important; opacity: 1 !important; }

        #st-fm-overlay, #st-fm-overlay *, #st-fm-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            image-rendering: pixelated !important; image-rendering: -moz-crisp-edges !important;
            font-family: "Courier New", "Pretendard", "PingFang SC", monospace !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
            user-select: none !important; -webkit-user-select: none !important;
        }
        #st-fm-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-fm-toast {
            position: fixed !important; left: 50% !important; top: max(18px, env(safe-area-inset-top, 18px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 360px) !important; background: #FFFDF9 !important; color: #4A3E36 !important;
            border: 3px solid #8C6D5E !important; border-radius: 4px !important;
            padding: 8px 14px !important; display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 900 !important; text-align: center !important;
        }
        #st-fm-toast.show { display: flex !important; animation: pxToastIn 0.2s steps(4) forwards !important; }

        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important; background: #FAF6F0 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        /* 1. 顶部星露谷 HUD + 自由放大缩小按钮 */
        #st-fm-overlay .sv5-top {
            flex: 0 0 auto !important; background: #F2EAE0 !important; border-bottom: 3px solid #8C6D5E !important;
            padding: max(34px, env(safe-area-inset-top, 34px)) 10px 7px 10px !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important; z-index: 20 !important;
        }
        #st-fm-overlay .sv5-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 5px !important;
        }
        #st-fm-overlay .sv5-btn {
            height: 26px !important; padding: 0 8px !important;
            background: #FFFDF9 !important; border: 2px solid #8C6D5E !important;
            color: #4A3E36 !important; font-size: 10.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 2px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-fm-overlay .sv5-btn:active { background: #E6D7C8 !important; }

        /* 2. 中间全屏开放世界画布视口 + 悬浮摇杆/十字键控制器 */
        #st-fm-overlay .sv5-viewport {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important;
            position: relative !important; background: #C8E0B8 !important; overflow: hidden !important;
        }
        #st-fm-overlay canvas#sv5-world-cvs {
            display: block !important; width: 100% !important; height: 100% !important;
            touch-action: none !important;
        }

        /* 🕹️ 左下角：十字方向键 (D-Pad) 与 虚拟摇杆 (Joystick) */
        #st-fm-overlay .sv5-ctrl-left {
            position: absolute !important; left: 16px !important; bottom: 16px !important; z-index: 15 !important;
            width: 114px !important; height: 114px !important;
        }
        /* 十字键模式 */
        #st-fm-overlay .sv5-dpad {
            position: relative !important; width: 114px !important; height: 114px !important;
        }
        #st-fm-overlay .sv5-dkey {
            position: absolute !important; width: 38px !important; height: 38px !important;
            background: rgba(255, 253, 249, 0.86) !important; border: 2.5px solid #785E50 !important;
            color: #4A3E36 !important; font-size: 15px !important; font-weight: 900 !important;
            border-radius: 6px !important; display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; touch-action: none !important;
        }
        #st-fm-overlay .sv5-dkey:active, #st-fm-overlay .sv5-dkey.pressed {
            background: #E26D75 !important; color: #FFFFFF !important;
        }
        #st-fm-overlay .sv5-dkey.up    { left: 38px !important; top: 0px !important; }
        #st-fm-overlay .sv5-dkey.down  { left: 38px !important; top: 76px !important; }
        #st-fm-overlay .sv5-dkey.left  { left: 0px !important;  top: 38px !important; }
        #st-fm-overlay .sv5-dkey.right { left: 76px !important; top: 38px !important; }
        #st-fm-overlay .sv5-dkey.mid   { left: 38px !important; top: 38px !important; background: rgba(242,234,224,0.6) !important; font-size: 9px !important; }

        /* 虚拟摇杆模式 */
        #st-fm-overlay .sv5-joystick-base {
            position: relative !important; width: 108px !important; height: 108px !important;
            border-radius: 50% !important; background: rgba(255, 253, 249, 0.68) !important;
            border: 3px solid #785E50 !important; touch-action: none !important;
        }
        #st-fm-overlay .sv5-joystick-knob {
            position: absolute !important; left: 50% !important; top: 50% !important;
            width: 44px !important; height: 44px !important; margin-left: -22px !important; margin-top: -22px !important;
            border-radius: 50% !important; background: #E26D75 !important; border: 2.5px solid #3A302A !important;
            pointer-events: none !important;
        }

        /* 🎯 右下角：A 键 (使用农具/种菜/对话/钓鱼) & B 键 (收获/偷菜/加速) */
        #st-fm-overlay .sv5-ctrl-right {
            position: absolute !important; right: 16px !important; bottom: 20px !important; z-index: 15 !important;
            display: flex !important; align-items: flex-end !important; gap: 12px !important;
        }
        #st-fm-overlay .sv5-ab-btn {
            width: 54px !important; height: 54px !important; border-radius: 50% !important;
            background: rgba(255, 253, 249, 0.90) !important; border: 3px solid #785E50 !important;
            color: #4A3E36 !important; display: flex !important; flex-direction: column !important;
            align-items: center !important; justify-content: center !important;
            cursor: pointer !important; touch-action: none !important;
        }
        #st-fm-overlay .sv5-ab-btn.btn-a {
            width: 62px !important; height: 62px !important;
            background: rgba(226, 109, 117, 0.92) !important; color: #FFFFFF !important; border-color: #3A302A !important;
            margin-bottom: 14px !important;
        }
        #st-fm-overlay .sv5-ab-btn:active { transform: scale(0.92) !important; }

        /* 3. 底部 9 格像素物品栏 (Hotbar) */
        #st-fm-overlay .sv5-bottom {
            flex: 0 0 auto !important; background: #F2EAE0 !important; border-top: 3px solid #8C6D5E !important;
            padding: 6px 10px calc(8px + env(safe-area-inset-bottom, 4px)) 10px !important;
            display: flex !important; flex-direction: column !important; gap: 5px !important; z-index: 20 !important;
        }
        #st-fm-overlay .sv5-hotbar {
            display: grid !important; grid-template-columns: repeat(9, 1fr) !important; gap: 4px !important;
        }
        #st-fm-overlay .sv5-slot {
            aspect-ratio: 1 / 1 !important; background: #FFFDF9 !important; border: 2px solid #B89984 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; padding: 1px !important;
        }
        #st-fm-overlay .sv5-slot.selected {
            border: 3px solid #E26D75 !important; background: #FFF0F3 !important;
        }
        #st-fm-overlay .sv5-slot img { width: 20px !important; height: 20px !important; object-fit: contain !important; pointer-events: none !important; }
        #st-fm-overlay .sv5-slot span { font-size: 7.5px !important; font-weight: 900 !important; color: #6E5A4F !important; line-height: 1 !important; margin-top: 1px !important; }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-fm-toast";
    doc.body.appendChild(toastEl);

    const sideTab = doc.createElement("div");
    sideTab.id = "st-fm-side-tab";
    sideTab.innerHTML = `<img src="${getSpriteDataUrl("strawberry")}" style="width:18px;height:18px;image-rendering:pixelated;" /><span>星露谷</span>`;
    doc.body.appendChild(sideTab);

    const overlay = doc.createElement("div");
    overlay.id = "st-fm-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心4：角色摇杆/方向键物理移动 + 镜头跟随 + 自由缩放 (Zoom) + 联机同步
    // ══════════════════════════════════════════════════════════════════════════
    let viewTarget = "mine"; // 'mine' | 'friend'
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "闺蜜", friendOutfit = 1;
    let friendTiles = generateOpenWorldTiles();

    // 我的角色坐标、朝向向量 (dirX, dirY) 与摇杆输入向量 (joyX, joyY)
    let mePlayer = { x: 7.5, y: 7.5, dirX: 0, dirY: 1, joyX: 0, joyY: 0 };
    let friendPlayer = { x: 9.5, y: 7.5, tx: 9.5, ty: 7.5 };
    let lastPosBroadcast = 0;

    // 算出我面前正对准的那一格瓦片坐标 (Target Tile)
    function getFacingTileCoord() {
        const tc = Math.max(0, Math.min(WORLD_COLS - 1, Math.floor(mePlayer.x + mePlayer.dirX * 0.85)));
        const tr = Math.max(0, Math.min(WORLD_ROWS - 1, Math.floor(mePlayer.y + mePlayer.dirY * 0.85)));
        return { r: tr, c: tc, idx: tr * WORLD_COLS + tc };
    }

    function getTileCropState(tile) {
        if (!tile || !tile.cropId) return { stage: "none", remain: 0, item: null };
        const cfg = HOTBAR_ITEMS.find((x) => x.id === tile.cropId) || HOTBAR_ITEMS[5];
        const speed = tile.watered ? 1.8 : 1;
        const elapsed = Math.floor(((Date.now() - tile.plantedAt) / 1000) * speed) + (tile.bonusSec || 0);
        const remain = Math.max(0, (cfg.growSec || 30) - elapsed);
        if (remain <= 0) return { stage: "ready", remain: 0, item: cfg };
        return { stage: elapsed / (cfg.growSec || 30) < 0.5 ? "sprout" : "growing", remain, item: cfg };
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    function broadcastWorldState(type = "SYNC") {
        const d = loadSave();
        publish({ type, name: d.myName, outfit: d.outfitIdx, tiles: d.tiles, pos: { x: mePlayer.x, y: mePlayer.y } });
    }

    async function connectValleyRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadSave(); d.roomCode = clean; saveGame(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_sv5_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 6000, reconnectPeriod: 2500
            });
            win.__smtFarmMqtt = mqttClient;
            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => { if (!err) broadcastWorldState("PING"); });
            });
            mqttClient.on("message", (t, buf) => {
                if (t !== currentTopic) return;
                try {
                    const data = JSON.parse(buf.toString());
                    if (!data || data.senderId === MY_CLIENT_ID) return;
                    friendOnline = true;
                    if (data.name) friendName = data.name;
                    if (Number.isFinite(data.outfit)) friendOutfit = data.outfit;
                    if (Array.isArray(data.tiles)) friendTiles = data.tiles;
                    if (data.pos) { friendPlayer.tx = data.pos.x; friendPlayer.ty = data.pos.y; }
                    if (data.type === "PING") broadcastWorldState("SYNC");
                } catch (e) {}
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心5：60FPS 镜头跟随 + 动态视野缩放 (Zoom) 渲染引擎
    // 人物大小克制精致（与单个瓦片同宽），可自由放大看细节或缩小看全镇全景！
    // ══════════════════════════════════════════════════════════════════════════
    function renderOpenWorldFrame() {
        if (!overlay.classList.contains("open")) {
            win.__smtFarmLoop = requestAnimationFrame(renderOpenWorldFrame);
            return;
        }
        const cvs = doc.getElementById("sv5-world-cvs");
        if (!cvs) {
            win.__smtFarmLoop = requestAnimationFrame(renderOpenWorldFrame);
            return;
        }

        const d = loadSave();
        // 1. 根据摇杆/十字键向量更新角色位置
        if (Math.abs(mePlayer.joyX) > 0.05 || Math.abs(mePlayer.joyY) > 0.05) {
            const speed = 0.095;
            mePlayer.x = Math.max(0.6, Math.min(WORLD_COLS - 0.6, mePlayer.x + mePlayer.joyX * speed));
            mePlayer.y = Math.max(0.6, Math.min(WORLD_ROWS - 0.6, mePlayer.y + mePlayer.joyY * speed));
            mePlayer.dirX = mePlayer.joyX;
            mePlayer.dirY = mePlayer.joyY;

            const now = Date.now();
            if (now - lastPosBroadcast > 180) {
                lastPosBroadcast = now;
                publish({ type: "MOVE", name: d.myName, outfit: d.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y } });
            }
        }

        // 动态适配画布像素尺寸与缩放比例 (Zoom: 0.65x ~ 1.6x，基础瓦片 28px，人物仅 26px 精致比例！)
        const rect = cvs.parentElement.getBoundingClientRect();
        if (cvs.width !== Math.floor(rect.width) || cvs.height !== Math.floor(rect.height)) {
            cvs.width = Math.max(300, Math.floor(rect.width));
            cvs.height = Math.max(300, Math.floor(rect.height));
        }

        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, cvs.width, cvs.height);

        const zoom = d.zoomLevel || 1.0;
        const tilePx = Math.round(28 * zoom); // 缩放为 1.0 时每格仅 28px，视野极其开阔！
        const worldW = WORLD_COLS * tilePx;
        const worldH = WORLD_ROWS * tilePx;

        // 计算摄像机 (Camera) 中心跟随我的小人
        let camX = mePlayer.x * tilePx - cvs.width / 2;
        let camY = mePlayer.y * tilePx - cvs.height / 2;
        camX = Math.max(0, Math.min(Math.max(0, worldW - cvs.width), camX));
        camY = Math.max(0, Math.min(Math.max(0, worldH - cvs.height), camY));

        ctx.save();
        ctx.translate(-Math.floor(camX), -Math.floor(camY));

        const activeTiles = viewTarget === "friend" ? friendTiles : d.tiles;

        // 2. 绘制 26×24 开放世界瓦片
        activeTiles.forEach((tile) => {
            const x = tile.c * tilePx, y = tile.r * tilePx;
            if (x + tilePx < camX || x > camX + cvs.width || y + tilePx < camY || y > camY + cvs.height) return;

            if (tile.type === "water") {
                ctx.fillStyle = (tile.r + tile.c + Math.floor(Date.now() / 600)) % 2 === 0 ? "#7CA6D8" : "#6B95C7";
                ctx.fillRect(x, y, tilePx, tilePx);
            } else if (tile.type === "bridge") {
                ctx.fillStyle = "#B89984"; ctx.fillRect(x, y, tilePx, tilePx);
                ctx.strokeStyle = "#8C6D5E"; ctx.strokeRect(x, y, tilePx, tilePx);
            } else if (tile.type === "sand") {
                ctx.fillStyle = (tile.r + tile.c) % 2 === 0 ? "#F7E7C4" : "#EFE0BC";
                ctx.fillRect(x, y, tilePx, tilePx);
            } else if (tile.type === "path") {
                ctx.fillStyle = "#E2D5C6"; ctx.fillRect(x, y, tilePx, tilePx);
                ctx.strokeStyle = "#D4C3B0"; ctx.strokeRect(x + 1, y + 1, tilePx - 2, tilePx - 2);
            } else if (tile.type === "mine_floor") {
                ctx.fillStyle = (tile.r + tile.c) % 2 === 0 ? "#7D7B87" : "#72707C";
                ctx.fillRect(x, y, tilePx, tilePx);
            } else {
                ctx.fillStyle = (tile.r + tile.c) % 2 === 0 ? "#CFE3C0" : "#C6DCBA";
                ctx.fillRect(x, y, tilePx, tilePx);
            }

            if (tile.type === "tilled") {
                ctx.fillStyle = tile.watered ? "#8F6E56" : "#C9A98D";
                ctx.fillRect(x + 2, y + 2, tilePx - 4, tilePx - 4);
            } else if (tile.type === "shipping_bin") {
                ctx.fillStyle = "#8C6D5E"; ctx.fillRect(x + 2, y + 4, tilePx - 4, tilePx - 6);
                ctx.fillStyle = "#DEC8B5"; ctx.fillRect(x + 4, y + 6, tilePx - 8, 5);
            }

            // 绘制树木与紫水晶矿石
            if (tile.obj === "tree") {
                const trSpr = getPixelSprite("tree");
                if (trSpr) ctx.drawImage(trSpr, x, y - tilePx * 0.35, tilePx, tilePx * 1.35);
            } else if (tile.obj === "ore") {
                const orSpr = getPixelSprite("ore_gem");
                if (orSpr) ctx.drawImage(orSpr, x + 2, y + 2, tilePx - 4, tilePx - 4);
            }

            // 绘制农作物
            if (tile.cropId) {
                const stInfo = getTileCropState(tile);
                const sKey = stInfo.stage === "sprout" ? "sprout" : (stInfo.stage === "growing" ? "growing" : stInfo.item.sprite);
                const spr = getPixelSprite(sKey);
                if (spr) ctx.drawImage(spr, x + 3, y + 2, tilePx - 6, tilePx - 6);
                if (stInfo.stage === "ready") {
                    ctx.fillStyle = "#E26D75";
                    ctx.fillRect(x + tilePx / 2 - 3, y - 3, 6, 6);
                }
            }
        });

        // 3. 绘制农舍小屋 (c:6~8, r:2~4) 与 皮埃尔种子杂货店 (c:15~17, r:2~4)
        const drawBuilding = (cStart, rStart, roofColor, titleTxt) => {
            const bx = cStart * tilePx, by = rStart * tilePx, bw = tilePx * 3, bh = tilePx * 3;
            ctx.fillStyle = "#8C6D5E"; ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
            ctx.fillStyle = roofColor; ctx.fillRect(bx, by, bw, Math.round(bh * 0.42));
            ctx.fillStyle = "#FFFDF9"; ctx.fillRect(bx + 4, by + Math.round(bh * 0.42), bw - 8, Math.round(bh * 0.54));
            ctx.fillStyle = "#8C6D5E"; ctx.fillRect(bx + Math.round(bw * 0.38), by + Math.round(bh * 0.62), Math.round(bw * 0.24), Math.round(bh * 0.34));
            ctx.fillStyle = "#FFFFFF"; ctx.font = `bold ${Math.max(8, Math.round(9 * zoom))}px monospace`;
            ctx.fillText(titleTxt, bx + 4, by + Math.round(bh * 0.28));
        };
        drawBuilding(6, 2, "#E26D75", "🏠我的农舍(睡觉)");
        drawBuilding(15, 2, "#7B9ACC", "🏪皮埃尔杂货店");

        // 4. 绘制牧场动物与小镇 NPC 村民
        (d.animals || []).forEach((an) => {
            an.x += an.vx; an.y += an.vy;
            if (an.x < 1.2 || an.x > 4.5) an.vx *= -1;
            if (an.y < 11.2 || an.y > 16.5) an.vy *= -1;
            const aSpr = getPixelSprite(an.type);
            if (aSpr) ctx.drawImage(aSpr, an.x * tilePx - tilePx * 0.4, an.y * tilePx - tilePx * 0.4, tilePx * 0.85, tilePx * 0.85);
        });

        (d.npcs || []).forEach((npc) => {
            const nSpr = getGirlSprite(npc.outfit);
            if (nSpr) {
                ctx.drawImage(nSpr, npc.x * tilePx - tilePx * 0.45, npc.y * tilePx - tilePx * 0.6, tilePx * 0.95, tilePx * 0.95);
                ctx.fillStyle = "rgba(255,255,255,0.85)";
                ctx.fillRect(npc.x * tilePx - 16, npc.y * tilePx - tilePx * 0.85, 36, 9);
                ctx.fillStyle = "#3A302A"; ctx.font = "bold 8px monospace";
                ctx.fillText(`${npc.name.slice(0, 3)}❤️${npc.hearts}`, npc.x * tilePx - 14, npc.y * tilePx - tilePx * 0.85 + 7);
            }
        });

        // 5. 绘制我正前方的「星露谷金色像素瞄准框」
        const facing = getFacingTileCoord();
        ctx.strokeStyle = "#F9D667";
        ctx.lineWidth = 2;
        ctx.strokeRect(facing.c * tilePx + 2, facing.r * tilePx + 2, tilePx - 4, tilePx - 4);

        // 6. 绘制好友的像素小人
        if (friendOnline || viewTarget === "friend") {
            friendPlayer.x += (friendPlayer.tx - friendPlayer.x) * 0.18;
            friendPlayer.y += (friendPlayer.ty - friendPlayer.y) * 0.18;
            const fSpr = getGirlSprite(friendOutfit);
            if (fSpr) {
                ctx.drawImage(fSpr, friendPlayer.x * tilePx - tilePx * 0.48, friendPlayer.y * tilePx - tilePx * 0.65, tilePx, tilePx);
            }
        }

        // 7. 绘制我自己的小巧像素萌妹 (严格等于 1 格瓦片大小 tilePx，绝不傻大！)
        const meSpr = getGirlSprite(d.outfitIdx || 0);
        if (meSpr) {
            const moving = Math.abs(mePlayer.joyX) + Math.abs(mePlayer.joyY) > 0.05;
            const hop = moving ? Math.abs(Math.sin(Date.now() / 55)) * 3 : 0;
            ctx.drawImage(meSpr, mePlayer.x * tilePx - tilePx * 0.48, mePlayer.y * tilePx - tilePx * 0.65 - hop, tilePx, tilePx);
        }

        ctx.restore();
        win.__smtFarmLoop = requestAnimationFrame(renderOpenWorldFrame);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎯 核心6：A 键 (使用当前手持农具/对话/钓鱼) 与 B 键 (收获/偷菜/睡觉) 逻辑
    // ══════════════════════════════════════════════════════════════════════════
    function executeActionButtonA() {
        const cur = loadSave();
        const held = HOTBAR_ITEMS[cur.hotbarIdx] || HOTBAR_ITEMS[5];
        const facing = getFacingTileCoord();
        const activeTiles = viewTarget === "friend" ? friendTiles : cur.tiles;
        const tile = activeTiles[facing.idx];

        // 1. 检查面前是不是 NPC 村民
        for (const npc of cur.npcs) {
            if (Math.hypot(npc.x - mePlayer.x, npc.y - mePlayer.y) < 1.8) {
                if (held.id === "gift") {
                    npc.hearts = (npc.hearts || 1) + 1;
                    saveGame(cur);
                    showToast(`💝 送给${npc.name}礼盒花束！好感度升至 ❤️×${npc.hearts}`);
                } else {
                    showToast(`💬 ${npc.name}：“${npc.line}”`);
                }
                return;
            }
        }

        // 2. 检查面前是不是农舍大门 (睡觉恢复满体力并加速所有作物)
        if (tile && tile.type === "house") {
            cur.day = (cur.day || 1) + 1; cur.energy = 100;
            cur.tiles.forEach((t) => { if (t.cropId) t.bonusSec = (t.bonusSec || 0) + 40; });
            cur.animals.forEach((a) => { a.prodReady = true; });
            saveGame(cur); broadcastWorldState(); updateHudUI();
            showToast(`🌙 睡了一觉进入第 ${cur.day} 天！体力回满，全庄园作物加速成熟！`);
            return;
        }

        // 3. 检查面前是不是皮埃尔杂货店
        if (tile && tile.type === "shop") {
            cur.coins += 150; saveGame(cur); updateHudUI();
            showToast("🏪 皮埃尔收购了你的日常农产品，发放赏金 +150G！");
            return;
        }

        if (!tile) return;
        const stInfo = getTileCropState(tile);

        // 如果面前作物已经成熟，按 A 键直接收获或偷菜！
        if (stInfo.stage === "ready") {
            if (viewTarget === "friend") {
                tile.stolenBy = tile.stolenBy || [];
                if (tile.stolenBy.includes(MY_CLIENT_ID)) { showToast("这格菜已经偷过一次啦～"); return; }
                tile.stolenBy.push(MY_CLIENT_ID);
                const gain = Math.round((stInfo.item.sell || 120) * 0.4);
                cur.coins += gain; saveGame(cur); updateHudUI();
                showToast(`🕵️‍♀️ 偷菜成功！获得 +${gain}G！`);
            } else {
                const sellVal = stInfo.item.sell || 130;
                cur.coins += sellVal;
                tile.cropId = ""; tile.plantedAt = 0; tile.bonusSec = 0; tile.watered = false;
                saveGame(cur); broadcastWorldState(); updateHudUI();
                showToast(`🧺 收获【${stInfo.item.name.slice(0, 2)}】+${sellVal}G！`);
            }
            return;
        }

        // 砍树 / 挖矿 / 钓鱼 / 耕地 / 播种 / 浇水
        if (tile.obj === "tree") {
            tile.obj = ""; cur.wood = (cur.wood || 0) + 5; cur.coins += 35;
            saveGame(cur); updateHudUI();
            showToast("🪓 砍伐树木获得 木材×5 与 树液赏金 +35G！");
        } else if (tile.obj === "ore") {
            tile.obj = ""; cur.coins += 120;
            saveGame(cur); updateHudUI();
            showToast("⛏️ 敲碎矿脉挖出了【星露谷紫水晶】+120G！");
        } else if (tile.type === "water" || tile.type === "bridge") {
            cur.coins += 160; saveGame(cur); updateHudUI();
            showToast("🎣 甩竿钓上了【黄金金枪鱼】售出 +160G！");
        } else if (held.id === "hoe") {
            tile.type = "tilled"; saveGame(cur); broadcastWorldState();
        } else if (held.id === "water") {
            tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 15;
            saveGame(cur); broadcastWorldState();
            showToast("💧 浇水成功！生长速度翻倍");
        } else if (held.type === "seed") {
            if (tile.type === "grass") tile.type = "tilled";
            if (tile.type === "tilled" && !tile.cropId) {
                if (cur.coins < held.cost) cur.coins += 50;
                cur.coins -= held.cost;
                tile.cropId = held.id; tile.plantedAt = Date.now(); tile.bonusSec = 0;
                saveGame(cur); broadcastWorldState(); updateHudUI();
            } else if (tile.cropId) {
                tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 12;
                saveGame(cur); showToast("💧 顺手浇水加速！");
            }
        }
    }

    // B 键：一键收获角色周围 3×3 范围内的所有熟菜、鸡蛋、牛奶与矿石！
    function executeActionButtonB() {
        const cur = loadSave();
        let count = 0, earned = 0;
        cur.tiles.forEach((t) => {
            if (Math.abs(t.c - mePlayer.x) <= 2.2 && Math.abs(t.r - mePlayer.y) <= 2.2) {
                const stInfo = getTileCropState(t);
                if (stInfo.stage === "ready") {
                    earned += (stInfo.item.sell || 130); count++;
                    t.cropId = ""; t.plantedAt = 0; t.bonusSec = 0; t.watered = false;
                }
            }
        });
        cur.animals.forEach((an) => {
            if (an.prodReady) { an.prodReady = false; earned += (an.type === "cow" ? 135 : 65); count++; }
        });
        if (count > 0) {
            cur.coins += earned; saveGame(cur); broadcastWorldState(); updateHudUI();
            showToast(`🧺 范围收获了 ${count} 项产物，共得 +${earned}G！`);
        } else {
            // 如果周围没熟菜，B键给脚下土地快速浇水
            const facing = getFacingTileCoord();
            const tl = cur.tiles[facing.idx];
            if (tl) { tl.watered = true; tl.bonusSec = (tl.bonusSec || 0) + 15; saveGame(cur); showToast("💧 快速浇水催熟 +15s！"); }
        }
    }

    function updateHudUI() {
        const d = loadSave();
        const gEl = doc.getElementById("sv5-gold-txt");
        const zEl = doc.getElementById("sv5-zoom-txt");
        const descEl = doc.getElementById("sv5-item-desc");
        const held = HOTBAR_ITEMS[d.hotbarIdx] || HOTBAR_ITEMS[5];
        if (gEl) gEl.textContent = `🪙${d.coins}G · 🪵${d.wood || 0}`;
        if (zEl) zEl.textContent = `${Math.round((d.zoomLevel || 1) * 100)}%`;
        if (descEl) descEl.textContent = `手持：【${held.name}】${held.desc}`;
    }

    function renderWorldApp() {
        const d = loadSave();
        const held = HOTBAR_ITEMS[d.hotbarIdx] || HOTBAR_ITEMS[5];

        const hotbarHtml = HOTBAR_ITEMS.map((item, idx) => `
            <div class="sv5-slot ${d.hotbarIdx === idx ? "selected" : ""}" data-hbidx="${idx}">
                <img src="${getSpriteDataUrl(item.sprite)}" />
                <span>${item.cost ? `${item.cost}G` : item.name.slice(0, 2)}</span>
            </div>
        `).join("");

        const leftControlHtml = d.ctrlMode === "stick"
            ? `<div class="sv5-joystick-base" id="sv5-joy-base"><div class="sv5-joystick-knob" id="sv5-joy-knob"></div></div>`
            : `
                <div class="sv5-dpad">
                    <div class="sv5-dkey up" data-dx="0" data-dy="-1">▲</div>
                    <div class="sv5-dkey down" data-dx="0" data-dy="1">▼</div>
                    <div class="sv5-dkey left" data-dx="-1" data-dy="0">◀</div>
                    <div class="sv5-dkey right" data-dx="1" data-dy="0">▶</div>
                    <div class="sv5-dkey mid" id="sv5-switch-ctrl">摇杆</div>
                </div>
            `;

        overlay.innerHTML = `
            <!-- 1. 顶部星露谷状态栏 + 自由放大缩小按钮 -->
            <div class="sv5-top">
                <div class="sv5-row">
                    <div style="display:flex;align-items:center;gap:5px;cursor:pointer;" id="sv5-btn-room">
                        <span style="font-size:11.5px;font-weight:900;color:#4A3E36;">🌸第${d.day}天</span>
                        <span id="sv5-gold-txt" style="font-size:11px;font-weight:900;color:#D97724;background:#FFFDF9;border:1.5px solid #B89984;padding:1px 6px;">🪙${d.coins}G · 🪵${d.wood || 0}</span>
                    </div>

                    <!-- 🔍 自由放大缩小视野控制组 -->
                    <div style="display:flex;align-items:center;gap:4px;">
                        <span class="sv5-btn" id="sv5-zoom-out" title="缩小画面，看更大范围全景">➖缩小</span>
                        <span id="sv5-zoom-txt" style="font-size:10px;font-weight:900;color:#6E5A4F;min-width:30px;text-align:center;">${Math.round((d.zoomLevel || 1) * 100)}%</span>
                        <span class="sv5-btn" id="sv5-zoom-in" title="放大画面，看清像素细节">➕放大</span>
                        <span class="sv5-btn" id="sv5-btn-dress">👗换装</span>
                        <span class="sv5-btn" id="sv5-btn-visit">${viewTarget === "mine" ? "🚂偷菜" : "🏡回家"}</span>
                        <span class="sv5-btn" id="sv5-btn-close">✕</span>
                    </div>
                </div>
            </div>

            <!-- 2. 中间全屏 26×24 开放世界画布 + 左下角方向键/摇杆 + 右下角 A/B 键 -->
            <div class="sv5-viewport">
                <canvas id="sv5-world-cvs"></canvas>

                <!-- 左下角移动控制器 (十字键 / 虚拟摇杆一键切换) -->
                <div class="sv5-ctrl-left">${leftControlHtml}</div>

                <!-- 右下角星露谷 A / B 动作按钮 -->
                <div class="sv5-ctrl-right">
                    <div class="sv5-ab-btn btn-b" id="sv5-btn-b">
                        <span style="font-size:14px;font-weight:900;">B</span>
                        <span style="font-size:8.5px;font-weight:700;">全收/催熟</span>
                    </div>
                    <div class="sv5-ab-btn btn-a" id="sv5-btn-a">
                        <span style="font-size:16px;font-weight:900;">A</span>
                        <span style="font-size:9px;font-weight:700;">使用/互动</span>
                    </div>
                </div>
            </div>

            <!-- 3. 底部 9 格像素物品栏 -->
            <div class="sv5-bottom">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:800;color:#5E4B3E;">
                    <span id="sv5-item-desc">手持：【${held.name}】${held.desc}</span>
                    <span id="sv5-toggle-ctrl-mode" style="color:#E26D75;cursor:pointer;text-decoration:underline;">🕹️切为${d.ctrlMode === "stick" ? "十字键" : "虚拟摇杆"}</span>
                </div>
                <div class="sv5-hotbar">${hotbarHtml}</div>
            </div>
        `;

        doc.getElementById("sv5-btn-close").onclick = () => overlay.classList.remove("open");

        // 🔍 放大与缩小视野绑定 (0.60x 全镇远景 ~ 1.65x 特写近景)
        doc.getElementById("sv5-zoom-out").onclick = () => {
            const cur = loadSave();
            cur.zoomLevel = Math.max(0.6, Number(((cur.zoomLevel || 1.0) - 0.15).toFixed(2)));
            saveGame(cur); updateHudUI();
        };
        doc.getElementById("sv5-zoom-in").onclick = () => {
            const cur = loadSave();
            cur.zoomLevel = Math.min(1.65, Number(((cur.zoomLevel || 1.0) + 0.15).toFixed(2)));
            saveGame(cur); updateHudUI();
        };

        doc.getElementById("sv5-btn-dress").onclick = () => {
            const cur = loadSave();
            cur.outfitIdx = ((cur.outfitIdx || 0) + 1) % OUTFIT_THEMES.length;
            saveGame(cur); broadcastWorldState();
            showToast(`👗 换装：【${OUTFIT_THEMES[cur.outfitIdx].name}】`);
        };

        doc.getElementById("sv5-btn-visit").onclick = () => {
            viewTarget = viewTarget === "mine" ? "friend" : "mine";
            if (viewTarget === "friend") broadcastWorldState("PING");
            updateHudUI();
            showToast(viewTarget === "friend" ? `🚂 已抵达「${friendName}」的开放庄园！` : "🏡 已回到自己的星露谷");
        };

        doc.getElementById("sv5-btn-room").onclick = () => {
            const r = prompt("修改联机房间号：", d.roomCode || "0520");
            if (r && r.trim()) { connectValleyRoom(r.trim()); showToast(`已进入房间【${r.trim()}】`); }
        };

        const toggleCtrl = () => {
            const cur = loadSave();
            cur.ctrlMode = cur.ctrlMode === "stick" ? "dpad" : "stick";
            saveGame(cur); renderWorldApp();
        };
        doc.getElementById("sv5-toggle-ctrl-mode").onclick = toggleCtrl;
        doc.getElementById("sv5-switch-ctrl")?.addEventListener("click", toggleCtrl);

        overlay.querySelectorAll("[data-hbidx]").forEach((slot) => {
            slot.onclick = () => {
                const cur = loadSave();
                cur.hotbarIdx = Number(slot.getAttribute("data-hbidx"));
                saveGame(cur);
                overlay.querySelectorAll("[data-hbidx]").forEach((s) => s.classList.remove("selected"));
                slot.classList.add("selected");
                updateHudUI();
            };
        });

        // 绑定十字方向键长按连续走动
        overlay.querySelectorAll(".sv5-dkey[data-dx]").forEach((btn) => {
            const dx = Number(btn.getAttribute("data-dx")), dy = Number(btn.getAttribute("data-dy"));
            const startMove = (e) => {
                e.preventDefault();
                btn.classList.add("pressed");
                mePlayer.joyX = dx; mePlayer.joyY = dy;
            };
            const stopMove = () => {
                btn.classList.remove("pressed");
                mePlayer.joyX = 0; mePlayer.joyY = 0;
            };
            btn.addEventListener("touchstart", startMove, { passive: false });
            btn.addEventListener("touchend", stopMove);
            btn.addEventListener("mousedown", startMove);
            btn.addEventListener("mouseup", stopMove);
            btn.addEventListener("mouseleave", stopMove);
        });

        // 绑定虚拟摇杆 360 度丝滑拖动
        const joyBase = doc.getElementById("sv5-joy-base");
        const joyKnob = doc.getElementById("sv5-joy-knob");
        if (joyBase && joyKnob) {
            let stickActive = false;
            const handleStick = (cx, cy) => {
                const r = joyBase.getBoundingClientRect();
                const centerX = r.left + r.width / 2, centerY = r.top + r.height / 2;
                let dx = cx - centerX, dy = cy - centerY;
                const dist = Math.hypot(dx, dy), maxR = 34;
                if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
                joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
                mePlayer.joyX = dx / maxR;
                mePlayer.joyY = dy / maxR;
            };
            const resetStick = () => {
                stickActive = false;
                joyKnob.style.transform = "translate(0px, 0px)";
                mePlayer.joyX = 0; mePlayer.joyY = 0;
            };
            joyBase.addEventListener("touchstart", (e) => { e.preventDefault(); stickActive = true; handleStick(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
            joyBase.addEventListener("touchmove", (e) => { if (stickActive) { e.preventDefault(); handleStick(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
            joyBase.addEventListener("touchend", resetStick);
            joyBase.addEventListener("mousedown", (e) => { stickActive = true; handleStick(e.clientX, e.clientY); });
            win.addEventListener("mousemove", (e) => { if (stickActive) handleStick(e.clientX, e.clientY); });
            win.addEventListener("mouseup", resetStick);
        }

        // 绑定右下角 A / B 动作键
        doc.getElementById("sv5-btn-a").onclick = executeActionButtonA;
        doc.getElementById("sv5-btn-b").onclick = executeActionButtonB;

        // 点击画布任意位置也能直接对面前方格触发 A 键互动
        doc.getElementById("sv5-world-cvs").onclick = executeActionButtonA;
    }

    function openFarmApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectValleyRoom(latestRoom);
        renderWorldApp();
        overlay.classList.add("open");
    }
    win.__smtOpenFarmApp = openFarmApp;
    sideTab.onclick = openFarmApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-farm")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-farm"; tile.setAttribute("data-app", "farm");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "星露谷物语";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "스타듀밸리";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "WORLD";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) icoBox.innerHTML = `<img src="${getSpriteDataUrl("strawberry")}" style="width:26px;height:26px;image-rendering:pixelated;" />`;
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtFarmMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtFarmLoop = requestAnimationFrame(renderOpenWorldFrame);

    setTimeout(() => connectValleyRoom(loadSave().roomCode || "0520"), 400);
})();
