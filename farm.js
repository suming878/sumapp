// ==========================================================================
// 🌾🎮 【Sumoul 星露谷物语：v4.0 全屏萌系像素沙盒 (100%全屏 · 24×24韩系萌妹像素小人+换装 · 5大地图:农场/进屋/海滩钓鱼/矿洞/联机偷菜)】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_stardew_fullscreen_v4";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_sv4_room_";
    const MY_CLIENT_ID = "sv4_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmLoop) cancelAnimationFrame(win.__smtFarmLoop);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "st-fm-side-tab", "st-orbit-ring", "ab-app-farm"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心1：24×24 韩系萌妹像素小人换装渲染器 + 16×16 精致像素万物图鉴
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_THEMES = [
        { name: "樱花草莓姬", hair: "#F3A6B8", hairDark: "#D67A90", dress: "#E56B7A", hat: "#FFF5E4" },
        { name: "焦糖奶茶妹", hair: "#8C6249", hairDark: "#694430", dress: "#7B9ACC", hat: "#F5E6D3" },
        { name: "海盐蓝莓酱", hair: "#6E85B7", hairDark: "#4E6391", dress: "#5BB39C", hat: "#FFFFFF" },
        { name: "奶油金发姫", hair: "#F7D468", hairDark: "#D9B043", dress: "#9E78B5", hat: "#FFE8EE" }
    ];

    // 24×24 高精度韩系大眼双马尾像素少女矩阵 (支持动态换发色与裙子色！)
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
        ".": null,
        "K": "#3A302A", // 柔和深可可描边
        "W": "#FFFFFF", // 纯白高光/蕾丝裙边
        "S": "#FFE6D8", // 白皙奶油肌
        "P": "#FF9EB5", // 蜜桃腮红
        "M": "#C49E85", // 浅木色
        "N": "#967259", // 深木色
        "L": "#F7E7D4", // 草帽米白
        "R": "#E56B7A", // 草莓红/蝴蝶结
        "O": "#F4A259", // 橘黄/南瓜
        "Y": "#F9D667", // 星星金
        "G": "#8AC47A", // 嫩叶绿
        "E": "#5C9650", // 森林绿
        "B": "#7CA6D8", // 晴空水蓝
        "V": "#A67DB8", // 紫水晶
        "I": "#A8B2BD"  // 银铁矿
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
        rod: [
            "...........KKKK.", "..........KMMMMK", ".........KMK..KK", "........KMK...KW",
            ".......KMK....KW", "......KMK.....KW", ".....KMK.....KWW", "....KMK......KBB", "...KKK........KK"
        ],
        pickaxe: [
            "....KKKKKKKK....", "..KKIIIIIIIIKK..", ".KIIKKKKKKKKIIK.", ".KK....KMK...KK.",
            ".......KMK......", ".......KMK......", ".......KMK......", ".......KMK......", ".......KKK......"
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
        parsnip: [
            "....KK.KK.KK....", "...KGGKGGKGGK...", "....KGGGGGGK....", ".....KLLLLK.....",
            "....KLLLLLLK....", "....KLLWWLLK....", ".....KLLLLK.....", "......KLLK......", ".......KK......."
        ],
        pumpkin: [
            "......KKKK......", ".....KGGGGK.....", "...KKKKKKKKKK...", "..KOOOOOOOOOOK..",
            ".KOOWOOOOOOWOOK.", ".KOOOOOOOOOOOOK.", "..KOOOOOOOOOOK..", "...KKKKKKKKKK..."
        ],
        starfruit: [
            ".......KK.......", "......KYYK......", "..KKKKYYYYKKKK..", ".KYYYYYYYYYYYYK.",
            "..KYYWWYYYYYYK..", "...KYYYYYYYYK...", "..KYYYYKKYYYYK..", ".KYYKK....KKYYK.", "..KK........KK.."
        ],
        melon: [
            "......KKKK......", "....KKGGGGKK....", "..KKRRRRRRRRKK..", ".KRRRRWRRRRRRRK.",
            ".KRRRRRRRRRRRRK.", "..KKRRRRRRRRKK..", "....KKKKKKKK...."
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
        fish: [
            "......KKKKK.....", "....KKBBBBBK..KK", "..KKBBBBBBBBKKBK", ".KBBKWBBBBBBBBBK",
            ".KBBBBBBBBBBBBBK", "..KKBBBBBBBBKKBK", "....KKKKKKKK..KK"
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
                else if (ch === "G") color = "#FFF0F5"; // 发丝天使环高光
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

    // 底部 8 格像素物品栏 (Hotbar)
    const HOTBAR_ITEMS = [
        { id: "hoe",        type: "tool",  name: "铁锄头",   desc: "在农场点击草地开垦耕地", sprite: "hoe" },
        { id: "water",      type: "tool",  name: "铜喷壶",   desc: "给耕地浇水，生长速度×2", sprite: "water" },
        { id: "rod",        type: "tool",  name: "钓鱼竿",   desc: "在【海滩】点击水面甩竿钓鱼", sprite: "rod" },
        { id: "pickaxe",    type: "tool",  name: "十字镐",   desc: "在【矿洞】点击矿石挖掘宝石", sprite: "pickaxe" },
        { id: "strawberry", type: "seed",  name: "草莓种子", desc: "种下甜心草莓 (售130G)", sprite: "strawberry", cost: 25, sell: 130, growSec: 30 },
        { id: "melon",      type: "seed",  name: "甜瓜种子", desc: "种下粉红甜瓜 (售210G)", sprite: "melon",      cost: 45, sell: 210, growSec: 45 },
        { id: "starfruit",  type: "seed",  name: "杨桃种子", desc: "种下星之杨桃 (售480G)", sprite: "starfruit",  cost: 90, sell: 480, growSec: 65 },
        { id: "keg",        type: "place", name: "酿酒木桶", desc: "放在农场酿造果酒 (+380G)", sprite: "keg",     cost: 80, sell: 380, growSec: 40 }
    ];

    // 全屏 10列 × 11行 像素大地图 (110 格！比上一版大一倍！)
    const MAP_COLS = 10;
    const MAP_ROWS = 11;
    function makeDefaultFarmTiles() {
        const grid = [];
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                let tType = "grass";
                if (r <= 2 && c <= 2) tType = "house";
                else if (r === 1 && c === 3) tType = "shipping_bin";
                else if (r === 1 && c >= 7) tType = "pond";
                else if (r >= 3 && r <= 7 && c >= 2 && c <= 7) tType = "tilled";
                grid.push({ r, c, type: tType, watered: false, cropId: "", plantedAt: 0, bonusSec: 0, stolenBy: [] });
            }
        }
        return grid;
    }

    function makeMineRocks() {
        const rocks = [];
        for (let r = 2; r < MAP_ROWS - 1; r++) {
            for (let c = 1; c < MAP_COLS - 1; c++) {
                if (Math.random() < 0.42) {
                    rocks.push({ r, c, gem: Math.random() < 0.35 ? "star" : "amethyst", hp: 1 });
                }
            }
        }
        return rocks;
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
            day: 1,
            season: "春",
            coins: 360,
            energy: 100,
            hotbarIdx: 4, // 默认选中草莓种子
            mapZone: "farm", // 'farm' (庄园农田) | 'house' (农舍屋内) | 'beach' (海滩钓鱼) | 'mine' (宝石矿洞) | 'friend' (好友庄园)
            tiles: makeDefaultFarmTiles(),
            animals: [
                { type: "chicken", x: 1.2, y: 8.5, vx: 0.015, vy: 0.008, prodReady: true },
                { type: "cow",     x: 7.5, y: 8.8, vx: -0.012, vy: 0.006, prodReady: true }
            ],
            mineRocks: makeMineRocks()
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom;
            if (listenName) s.myName = listenName;
            if (!Array.isArray(s.tiles) || s.tiles.length !== MAP_COLS * MAP_ROWS) s.tiles = makeDefaultFarmTiles();
            if (!Array.isArray(s.animals)) s.animals = def.animals;
            if (!Array.isArray(s.mineRocks)) s.mineRocks = makeMineRocks();
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心2：100% 全屏沉浸式像素沙盒 CSS + 左侧贴边小木牌直达入口
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes pxToastIn { 0% { opacity: 0; transform: translate(-50%, -14px); } 100% { opacity: 1; transform: translate(-50%, 0); } }

        /* 屏幕左侧贴边像素草莓小木牌（无论桌面图标出没出来，点屏幕左边缘这个小草莓都能 100% 秒开全屏星露谷！） */
        #st-fm-side-tab {
            position: fixed !important; left: 0px !important; top: 132px !important; z-index: 2147483643 !important;
            background: #FAF6F0 !important; color: #4A3E36 !important;
            border: 2px solid #8C6D5E !important; border-left: none !important;
            border-radius: 0 10px 10px 0 !important;
            padding: 5px 8px 5px 5px !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important;
            cursor: pointer !important; user-select: none !important;
            font-size: 11px !important; font-weight: 800 !important;
            transform: translateX(-52%) !important; opacity: 0.78 !important;
            transition: transform 0.22s ease, opacity 0.22s ease !important;
            box-shadow: none !important;
        }
        #st-fm-side-tab:hover, #st-fm-side-tab:active {
            transform: translateX(0) !important; opacity: 1 !important;
        }

        /* 强制全局像素锐化与无阴影 */
        #st-fm-overlay, #st-fm-overlay *, #st-fm-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            image-rendering: pixelated !important; image-rendering: -moz-crisp-edges !important;
            font-family: "Courier New", "Pretendard", "PingFang SC", monospace !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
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

        /* 🔥 100% 全屏像素沙盒容器 (铺满整个手机屏幕，绝不留黑边！) */
        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #FAF6F0 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important;
            overflow: hidden !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        /* 1. 顶部星露谷下沉式全屏顶栏 (避开手机刘海 + 5大地图秒切导航) */
        #st-fm-overlay .sv4-top {
            flex: 0 0 auto !important;
            background: #F2EAE0 !important; border-bottom: 3px solid #8C6D5E !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 12px 8px 12px !important;
            display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-fm-overlay .sv4-hud-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        }
        #st-fm-overlay .sv4-px-btn {
            height: 28px !important; padding: 0 9px !important;
            background: #FFFDF9 !important; border: 2px solid #8C6D5E !important;
            color: #4A3E36 !important; font-size: 11px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;
            cursor: pointer !important; user-select: none !important;
        }
        #st-fm-overlay .sv4-px-btn.on {
            background: #8C6D5E !important; color: #FFFFFF !important;
        }

        /* 5大星露谷地图区域切换条 (农场 / 进屋 / 海滩钓鱼 / 宝石矿洞 / 好友庄园) */
        #st-fm-overlay .sv4-zone-bar {
            display: grid !important; grid-template-columns: repeat(5, 1fr) !important; gap: 4px !important;
        }
        #st-fm-overlay .sv4-zone-tab {
            height: 28px !important; background: #FFFDF9 !important; border: 2px solid #B89984 !important;
            color: #6E5A4F !important; font-size: 10.5px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; user-select: none !important; white-space: nowrap !important;
        }
        #st-fm-overlay .sv4-zone-tab.on {
            background: #E26D75 !important; color: #FFFFFF !important; border-color: #3A302A !important;
        }

        /* 2. 中间全屏自适应像素地图视口 (flex: 1 撑满全屏剩余高度！) */
        #st-fm-overlay .sv4-stage {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important;
            position: relative !important; background: #C8E0B8 !important; overflow: hidden !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-fm-overlay canvas#sv4-cvs {
            display: block !important; width: 100% !important; height: 100% !important;
            object-fit: cover !important; cursor: pointer !important; touch-action: none !important;
        }

        /* 3. 底部全屏像素物品栏 (8格 Hotbar) */
        #st-fm-overlay .sv4-bottom {
            flex: 0 0 auto !important;
            background: #F2EAE0 !important; border-top: 3px solid #8C6D5E !important;
            padding: 8px 12px calc(10px + env(safe-area-inset-bottom, 6px)) 12px !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-fm-overlay .sv4-hotbar {
            display: grid !important; grid-template-columns: repeat(8, 1fr) !important; gap: 5px !important;
        }
        #st-fm-overlay .sv4-slot {
            aspect-ratio: 1 / 1 !important; background: #FFFDF9 !important;
            border: 2px solid #B89984 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; user-select: none !important; padding: 2px !important;
        }
        #st-fm-overlay .sv4-slot.selected {
            border: 3px solid #E26D75 !important; background: #FFF0F3 !important;
        }
        #st-fm-overlay .sv4-slot img {
            width: 24px !important; height: 24px !important; object-fit: contain !important; pointer-events: none !important;
        }
        #st-fm-overlay .sv4-slot span {
            font-size: 8px !important; font-weight: 900 !important; color: #6E5A4F !important; line-height: 1 !important; margin-top: 2px !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-fm-toast";
    doc.body.appendChild(toastEl);

    const sideTab = doc.createElement("div");
    sideTab.id = "st-fm-side-tab";
    sideTab.title = "点击打开全屏《星露谷庄园》";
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：MQTT 双人同屏走动与偷菜同步 + 24×24 萌妹小人渲染
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "闺蜜", friendOutfit = 1;
    let friendTiles = makeDefaultFarmTiles();
    let myChar = { x: 4.5, y: 5.5, tx: 4.5, ty: 5.5 };
    let friendChar = { x: 5.5, y: 5.5, tx: 5.5, ty: 5.5 };

    function getTileState(tile) {
        if (!tile || !tile.cropId) return { stage: "none", remain: 0, item: null };
        const cfg = HOTBAR_ITEMS.find((x) => x.id === tile.cropId) || HOTBAR_ITEMS[4];
        const speed = tile.watered ? 1.8 : 1;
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

    function broadcastMyState(type = "SYNC") {
        const d = loadSave();
        publish({ type, name: d.myName, outfit: d.outfitIdx, tiles: d.tiles, pos: { x: myChar.tx, y: myChar.ty } });
    }

    async function connectValleyRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadSave(); d.roomCode = clean; saveGame(d);
        try {
            const mqttLib = await (win.mqtt ? Promise.resolve(win.mqtt) : new Promise((res) => {
                const sc = doc.createElement("script");
                sc.src = "https://cdn.jsdelivr.net/npm/mqtt@4.3.7/dist/mqtt.min.js";
                sc.onload = () => res(win.mqtt); doc.head.appendChild(sc);
            }));
            if (!mqttLib) return;
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_sv4_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 6000, reconnectPeriod: 2500
            });
            win.__smtFarmMqtt = mqttClient;
            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => { if (!err) broadcastMyState("PING"); });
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
                    if (data.pos) { friendChar.tx = data.pos.x; friendChar.ty = data.pos.y; }
                    if (data.type === "PING") broadcastMyState("SYNC");
                    else if (data.type === "STEAL") {
                        const cur = loadSave(), tl = cur.tiles[data.idx];
                        if (tl && tl.cropId) {
                            tl.stolenBy = tl.stolenBy || [];
                            if (!tl.stolenBy.includes(data.senderId)) {
                                tl.stolenBy.push(data.senderId); saveGame(cur);
                                showToast(`🕵️‍♀️ ${friendName} 潜入你的庄园偷了菜！`);
                            }
                        }
                    }
                } catch (e) {}
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心4：60FPS 全屏 5 大场景像素渲染引擎 (农场/进屋/海滩/矿洞/好友家)
    // ══════════════════════════════════════════════════════════════════════════
    const TILE_PX = 32;
    function renderCanvasLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtFarmLoop = requestAnimationFrame(renderCanvasLoop);
            return;
        }
        const cvs = doc.getElementById("sv4-cvs");
        if (!cvs) {
            win.__smtFarmLoop = requestAnimationFrame(renderCanvasLoop);
            return;
        }
        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        const d = loadSave();
        const zone = d.mapZone || "farm";

        // 🏠 场景 A：温馨农舍屋内 (木地板 + 像素大床 + 换装衣柜 + 料理灶台 + 占卜电视)
        if (zone === "house") {
            for (let r = 0; r < MAP_ROWS; r++) {
                for (let c = 0; c < MAP_COLS; c++) {
                    const x = c * TILE_PX, y = r * TILE_PX;
                    ctx.fillStyle = r < 2 ? "#E8D5C4" : ((r + c) % 2 === 0 ? "#D9B89C" : "#CFA98A");
                    ctx.fillRect(x, y, TILE_PX, TILE_PX);
                    ctx.strokeStyle = "#C29B7C"; ctx.strokeRect(x, y, TILE_PX, TILE_PX);
                }
            }
            // 1. 像素草莓蓬蓬双人床 (左上方 1,2)
            ctx.fillStyle = "#8C6D5E"; ctx.fillRect(TILE_PX, TILE_PX * 2, TILE_PX * 2, TILE_PX * 2.4);
            ctx.fillStyle = "#FFFFFF"; ctx.fillRect(TILE_PX + 4, TILE_PX * 2 + 6, TILE_PX * 2 - 8, 16);
            ctx.fillStyle = "#F4B6C2"; ctx.fillRect(TILE_PX + 4, TILE_PX * 2 + 22, TILE_PX * 2 - 8, 46);
            ctx.fillStyle = "#3A302A"; ctx.font = "bold 9px monospace"; ctx.fillText("🛏️点床睡觉", TILE_PX + 6, TILE_PX * 2 + 48);

            // 2. 换装大衣柜 (右上方 7,2)
            ctx.fillStyle = "#785E50"; ctx.fillRect(TILE_PX * 7, TILE_PX * 2, TILE_PX * 2, TILE_PX * 2);
            ctx.fillStyle = "#DEC8B5"; ctx.fillRect(TILE_PX * 7 + 4, TILE_PX * 2 + 4, TILE_PX * 2 - 8, TILE_PX * 2 - 8);
            ctx.fillStyle = "#3A302A"; ctx.fillText("👗点我换装", TILE_PX * 7 + 6, TILE_PX * 2 + 34);

            // 3. 料理厨房吧台 (中间偏左 1,6)
            ctx.fillStyle = "#B89984"; ctx.fillRect(TILE_PX, TILE_PX * 6, TILE_PX * 3, TILE_PX * 1.5);
            ctx.fillStyle = "#FFFDF9"; ctx.fillRect(TILE_PX + 4, TILE_PX * 6 + 4, TILE_PX * 3 - 8, 14);
            ctx.fillStyle = "#E26D75"; ctx.fillText("🍰厨房做草莓蛋糕(+50体)", TILE_PX + 6, TILE_PX * 6 + 34);

            // 4. 门口地毯 (底部中央 4,9)
            ctx.fillStyle = "#E26D75"; ctx.fillRect(TILE_PX * 4, TILE_PX * 9.5, TILE_PX * 2, TILE_PX);
            ctx.fillStyle = "#FFFFFF"; ctx.fillText("🚪出门回农场", TILE_PX * 4 + 2, TILE_PX * 10 + 4);
        }

        // 🏖️ 场景 B：鹈鹕镇海滩码头 (沙滩 + 蔚蓝大海波浪 + 栈桥甩竿钓鱼)
        else if (zone === "beach") {
            for (let r = 0; r < MAP_ROWS; r++) {
                for (let c = 0; c < MAP_COLS; c++) {
                    const x = c * TILE_PX, y = r * TILE_PX;
                    if (r >= 6) {
                        // 动态像素海浪
                        ctx.fillStyle = (r + c + Math.floor(Date.now() / 500)) % 2 === 0 ? "#7CA6D8" : "#6B95C7";
                        ctx.fillRect(x, y, TILE_PX, TILE_PX);
                        ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x + 6, y + 12, 10, 2);
                    } else {
                        ctx.fillStyle = (r + c) % 2 === 0 ? "#F7E7C4" : "#EFE0BC";
                        ctx.fillRect(x, y, TILE_PX, TILE_PX);
                    }
                }
            }
            // 木栈桥码头
            for (let r = 4; r <= 8; r++) {
                ctx.fillStyle = "#B89984"; ctx.fillRect(TILE_PX * 4, r * TILE_PX, TILE_PX * 2, TILE_PX - 2);
            }
            const fSpr = getPixelSprite("fish");
            if (fSpr) {
                const fx = (2 + Math.sin(Date.now() / 800) * 1.5) * TILE_PX;
                ctx.drawImage(fSpr, fx, TILE_PX * 8, 26, 26);
                ctx.drawImage(fSpr, fx + 120, TILE_PX * 9, 26, 26);
            }
            ctx.fillStyle = "rgba(58,48,42,0.75)"; ctx.fillRect(TILE_PX * 1.5, TILE_PX * 7, TILE_PX * 7, 18);
            ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 10px monospace";
            ctx.fillText("🎣 点击下方蔚蓝海面甩竿钓鱼 (每条卖95~260G)", TILE_PX * 1.7, TILE_PX * 7 + 12);
        }

        // ⛏️ 场景 C：星露谷宝石矿洞 (深灰岩层 + 紫水晶/五彩矿石敲击挖掘)
        else if (zone === "mine") {
            for (let r = 0; r < MAP_ROWS; r++) {
                for (let c = 0; c < MAP_COLS; c++) {
                    const x = c * TILE_PX, y = r * TILE_PX;
                    ctx.fillStyle = (r + c) % 2 === 0 ? "#6C6A75" : "#62606B";
                    ctx.fillRect(x, y, TILE_PX, TILE_PX);
                }
            }
            const gemSpr = getPixelSprite("ore_gem");
            (d.mineRocks || []).forEach((rk) => {
                if (gemSpr) ctx.drawImage(gemSpr, rk.c * TILE_PX + 2, rk.r * TILE_PX + 2, 28, 28);
            });
            ctx.fillStyle = "#FFFDF9"; ctx.font = "bold 10px monospace";
            ctx.fillText("⛏️ 直接点击紫色宝石矿脉即可敲碎挖宝 (右上角可刷新矿层)", 12, 22);
        }

        // 🏡 场景 D：我的农场庄园 / 好友的农场庄园
        else {
            const activeTiles = zone === "friend" ? friendTiles : d.tiles;
            for (let r = 0; r < MAP_ROWS; r++) {
                for (let c = 0; c < MAP_COLS; c++) {
                    const x = c * TILE_PX, y = r * TILE_PX;
                    ctx.fillStyle = (r + c) % 2 === 0 ? "#CFE3C0" : "#C6DCBA";
                    ctx.fillRect(x, y, TILE_PX, TILE_PX);
                    ctx.fillStyle = "#B3CCA4"; ctx.fillRect(x + 8, y + 10, 2, 2);
                }
            }

            activeTiles.forEach((tile) => {
                const x = tile.c * TILE_PX, y = tile.r * TILE_PX;
                if (tile.type === "tilled") {
                    ctx.fillStyle = tile.watered ? "#8F6E56" : "#C9A98D";
                    ctx.fillRect(x + 2, y + 2, TILE_PX - 4, TILE_PX - 4);
                    ctx.strokeStyle = tile.watered ? "#735540" : "#B08E72";
                    ctx.strokeRect(x + 3, y + 3, TILE_PX - 6, TILE_PX - 6);
                } else if (tile.type === "pond") {
                    ctx.fillStyle = "#7CA6D8"; ctx.fillRect(x, y, TILE_PX, TILE_PX);
                } else if (tile.type === "shipping_bin") {
                    ctx.fillStyle = "#8C6D5E"; ctx.fillRect(x + 2, y + 6, TILE_PX - 4, TILE_PX - 8);
                    ctx.fillStyle = "#DEC8B5"; ctx.fillRect(x + 4, y + 8, TILE_PX - 8, 6);
                } else if (tile.type === "keg") {
                    const kSpr = getPixelSprite("keg");
                    if (kSpr) ctx.drawImage(kSpr, x + 2, y + 2, 28, 28);
                }

                if (tile.cropId) {
                    const stInfo = getTileState(tile);
                    let sKey = tile.type === "keg" ? "keg" : (stInfo.stage === "sprout" ? "sprout" : (stInfo.stage === "growing" ? "growing" : stInfo.item.sprite));
                    const spr = getPixelSprite(sKey);
                    if (spr) {
                        const hop = stInfo.stage === "ready" ? Math.sin(Date.now() / 200) * 2 : 0;
                        ctx.drawImage(spr, x + 3, y + 1 + hop, 26, 26);
                    }
                    if (stInfo.stage === "ready") {
                        ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.fillRect(x + 3, y - 4, 26, 10);
                        ctx.fillStyle = "#E26D75"; ctx.font = "bold 8px monospace"; ctx.fillText("可收!", x + 5, y + 4);
                    } else {
                        ctx.fillStyle = "rgba(58,48,42,0.65)"; ctx.fillRect(x + 5, y + 21, 22, 9);
                        ctx.fillStyle = "#FFFFFF"; ctx.font = "8px monospace"; ctx.fillText(`${stInfo.remain}s`, x + 7, y + 28);
                    }
                }
            });

            // 左上角 3×3 豪华像素农舍别墅 (点击直接进屋！)
            ctx.fillStyle = "#8C6D5E"; ctx.fillRect(4, 4, TILE_PX * 3 - 8, TILE_PX * 3 - 8);
            ctx.fillStyle = "#E26D75"; ctx.fillRect(2, 2, TILE_PX * 3 - 4, 34);
            ctx.fillStyle = "#F4B6C2"; ctx.fillRect(6, 6, TILE_PX * 3 - 12, 8);
            ctx.fillStyle = "#FFFDF9"; ctx.fillRect(8, 36, TILE_PX * 3 - 16, 52);
            ctx.fillStyle = "#8C6D5E"; ctx.fillRect(26, 54, 18, 34);
            ctx.fillStyle = "#7CA6D8"; ctx.fillRect(54, 48, 18, 18);
            ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 10px monospace";
            ctx.fillText("🏠点击进农舍屋内", 6, 24);

            // 散步的像素小母鸡与像素小奶牛
            (d.animals || []).forEach((an) => {
                an.x += an.vx; an.y += an.vy;
                if (an.x < 0.4 || an.x > 8.6) an.vx *= -1;
                if (an.y < 7.8 || an.y > 9.8) an.vy *= -1;
                const aSpr = getPixelSprite(an.type);
                if (aSpr) ctx.drawImage(aSpr, an.x * TILE_PX, an.y * TILE_PX, 28, 28);
                if (an.prodReady) {
                    ctx.fillStyle = "#FFFDF9"; ctx.fillRect(an.x * TILE_PX + 6, an.y * TILE_PX - 9, 16, 10);
                    ctx.fillStyle = "#E26D75"; ctx.font = "bold 8px monospace";
                    ctx.fillText(an.type === "cow" ? "🥛" : "🥚", an.x * TILE_PX + 9, an.y * TILE_PX - 1);
                }
            });
        }

        // 绘制好友的 24×24 萌妹像素小人 (同屏显示)
        if (friendOnline || zone === "friend") {
            friendChar.x += (friendChar.tx - friendChar.x) * 0.16;
            friendChar.y += (friendChar.ty - friendChar.y) * 0.16;
            const fSpr = getGirlSprite(friendOutfit);
            if (fSpr) {
                ctx.drawImage(fSpr, friendChar.x * TILE_PX - 4, friendChar.y * TILE_PX - 10, 40, 40);
                ctx.fillStyle = "rgba(255,255,255,0.9)";
                ctx.fillRect(friendChar.x * TILE_PX - 2, friendChar.y * TILE_PX - 18, 36, 10);
                ctx.fillStyle = "#3A302A"; ctx.font = "bold 8px monospace";
                ctx.fillText(friendName.slice(0, 4), friendChar.x * TILE_PX + 2, friendChar.y * TILE_PX - 10);
            }
        }

        // 绘制我自己的 24×24 韩系大眼双马尾萌妹像素小人 (40×40 高清放大，裙摆跳跃动画！)
        myChar.x += (myChar.tx - myChar.x) * 0.22;
        myChar.y += (myChar.ty - myChar.y) * 0.22;
        const meSpr = getGirlSprite(d.outfitIdx || 0);
        if (meSpr) {
            const walking = Math.abs(myChar.tx - myChar.x) + Math.abs(myChar.ty - myChar.y) > 0.08;
            const hop = walking ? Math.abs(Math.sin(Date.now() / 55)) * 5 : Math.sin(Date.now() / 400) * 1.5;
            ctx.drawImage(meSpr, myChar.x * TILE_PX - 4, myChar.y * TILE_PX - 10 - hop, 40, 40);
        }

        win.__smtFarmLoop = requestAnimationFrame(renderCanvasLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🕹️ 核心5：全屏界面组装与五大地图交互事件
    // ══════════════════════════════════════════════════════════════════════════
    function renderFullValleyApp() {
        const d = loadSave();
        const held = HOTBAR_ITEMS[d.hotbarIdx] || HOTBAR_ITEMS[4];

        const hotbarHtml = HOTBAR_ITEMS.map((item, idx) => `
            <div class="sv4-slot ${d.hotbarIdx === idx ? "selected" : ""}" data-hbidx="${idx}">
                <img src="${getSpriteDataUrl(item.sprite)}" />
                <span>${item.cost ? `${item.cost}G` : item.name.slice(0, 2)}</span>
            </div>
        `).join("");

        overlay.innerHTML = `
            <!-- 1. 顶部星露谷全屏控制栏 -->
            <div class="sv4-top">
                <div class="sv4-hud-row">
                    <div style="display:flex;align-items:center;gap:6px;cursor:pointer;" id="sv4-btn-room" title="点击修改联机房间号">
                        <span style="font-size:12.5px;font-weight:900;color:#4A3E36;">🌸 ${d.season}季 · 第${d.day}天</span>
                        <span style="font-size:11.5px;font-weight:900;color:#388E3C;background:#FFFDF9;border:1.5px solid #B89984;padding:1px 6px;">⚡${d.energy}</span>
                        <span style="font-size:12px;font-weight:900;color:#D97724;background:#FFFDF9;border:1.5px solid #B89984;padding:1px 6px;">🪙 ${d.coins}G</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:5px;">
                        <span class="sv4-px-btn" id="sv4-btn-dress" title="给像素小人更换发型发色与连衣裙">👗换装</span>
                        <span class="sv4-px-btn" id="sv4-btn-close">收起 ✕</span>
                    </div>
                </div>

                <!-- 5大地图一键传送切换栏 -->
                <div class="sv4-zone-bar">
                    <div class="sv4-zone-tab ${d.mapZone === "farm" ? "on" : ""}" data-zone="farm">🏡我的庄园</div>
                    <div class="sv4-zone-tab ${d.mapZone === "house" ? "on" : ""}" data-zone="house">🏠进农舍屋</div>
                    <div class="sv4-zone-tab ${d.mapZone === "beach" ? "on" : ""}" data-zone="beach">🏖️海滩钓鱼</div>
                    <div class="sv4-zone-tab ${d.mapZone === "mine" ? "on" : ""}" data-zone="mine">⛏️宝石矿洞</div>
                    <div class="sv4-zone-tab ${d.mapZone === "friend" ? "on" : ""}" data-zone="friend">🚂好友庄园</div>
                </div>
            </div>

            <!-- 2. 中间全屏像素沙盒画布 (10×11 瓦片 = 320×352 原生像素铺满全屏) -->
            <div class="sv4-stage">
                <canvas id="sv4-cvs" width="${MAP_COLS * TILE_PX}" height="${MAP_ROWS * TILE_PX}"></canvas>
            </div>

            <!-- 3. 底部全屏 8 格像素物品栏 -->
            <div class="sv4-bottom">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#5E4B3E;">
                    <span id="sv4-item-desc">手持：【${held.name}】${held.desc}</span>
                    <span id="sv4-buy-animal" style="color:#E26D75;cursor:pointer;text-decoration:underline;">🐄买小牛/小鸡(150G)</span>
                </div>
                <div class="sv4-hotbar">${hotbarHtml}</div>
            </div>
        `;

        doc.getElementById("sv4-btn-close").onclick = () => overlay.classList.remove("open");

        doc.getElementById("sv4-btn-room").onclick = () => {
            const r = prompt("修改双人星露谷联机房间暗号：", d.roomCode || "0520");
            if (r && r.trim()) { connectValleyRoom(r.trim()); showToast(`已进入联机房间【${r.trim()}】`); }
        };

        // 👗 一键给 24×24 萌妹像素小人换发型发色与连衣裙！
        doc.getElementById("sv4-btn-dress").onclick = () => {
            const cur = loadSave();
            cur.outfitIdx = ((cur.outfitIdx || 0) + 1) % OUTFIT_THEMES.length;
            saveGame(cur);
            broadcastMyState("SYNC");
            const tName = OUTFIT_THEMES[cur.outfitIdx].name;
            showToast(`👗 换装成功！当前造型：【${tName}】`);
        };

        doc.getElementById("sv4-buy-animal").onclick = () => {
            const cur = loadSave();
            if (cur.coins < 150) { showToast("需要 150G 金币才能领养新动物哦！"); return; }
            cur.coins -= 150;
            const isCow = cur.animals.length % 2 === 1;
            cur.animals.push({ type: isCow ? "cow" : "chicken", x: 2 + Math.random() * 5, y: 8.8, vx: (Math.random() - 0.5) * 0.02, vy: 0.006, prodReady: true });
            saveGame(cur); renderFullValleyApp();
            showToast(isCow ? "🐄 新领养的像素小奶牛已放养在牧场草地！" : "🐔 新领养的像素小母鸡已放养在草地！");
        };

        overlay.querySelectorAll("[data-zone]").forEach((zTab) => {
            zTab.onclick = () => {
                const cur = loadSave();
                cur.mapZone = zTab.getAttribute("data-zone");
                if (cur.mapZone === "mine" && (!cur.mineRocks || cur.mineRocks.length === 0)) {
                    cur.mineRocks = makeMineRocks();
                }
                if (cur.mapZone === "friend") broadcastMyState("PING");
                saveGame(cur);
                renderFullValleyApp();
            };
        });

        overlay.querySelectorAll("[data-hbidx]").forEach((slot) => {
            slot.onclick = () => {
                const cur = loadSave();
                cur.hotbarIdx = Number(slot.getAttribute("data-hbidx"));
                saveGame(cur);
                renderFullValleyApp();
            };
        });

        // 全屏像素地图点击交互
        const cvs = doc.getElementById("sv4-cvs");
        cvs.onclick = (e) => {
            const rect = cvs.getBoundingClientRect();
            const col = Math.max(0, Math.min(MAP_COLS - 1, Math.floor(((e.clientX - rect.left) / rect.width) * MAP_COLS)));
            const row = Math.max(0, Math.min(MAP_ROWS - 1, Math.floor(((e.clientY - rect.top) / rect.height) * MAP_ROWS)));

            myChar.tx = col;
            myChar.ty = row;

            const cur = loadSave();
            const zone = cur.mapZone || "farm";

            // 1. 屋内场景交互 (点床睡觉 / 点衣柜换装 / 点厨房做蛋糕 / 点门回农场)
            if (zone === "house") {
                if (col <= 2 && row >= 2 && row <= 4) {
                    cur.day = (cur.day || 1) + 1; cur.energy = 100;
                    cur.tiles.forEach((t) => { if (t.cropId) t.bonusSec = (t.bonusSec || 0) + 40; });
                    cur.animals.forEach((a) => { a.prodReady = true; });
                    saveGame(cur); broadcastMyState(); renderFullValleyApp();
                    showToast(`🌙 在蓬蓬床上美美睡了一觉！进入第 ${cur.day} 天，所有作物加速成熟！`);
                } else if (col >= 7 && row >= 2 && row <= 4) {
                    cur.outfitIdx = ((cur.outfitIdx || 0) + 1) % OUTFIT_THEMES.length;
                    saveGame(cur); broadcastMyState();
                    showToast(`👗 打开衣柜换上了【${OUTFIT_THEMES[cur.outfitIdx].name}】！`);
                } else if (col <= 3 && row >= 6 && row <= 7) {
                    cur.energy = Math.min(100, (cur.energy || 0) + 50);
                    saveGame(cur); renderFullValleyApp();
                    showToast("🍰 在厨房烤了草莓奶油蛋糕，体力恢复 +50！");
                } else if (row >= 9) {
                    cur.mapZone = "farm"; saveGame(cur); renderFullValleyApp();
                }
                return;
            }

            // 2. 海滩场景交互 (点击海面甩竿钓鱼)
            if (zone === "beach") {
                if (row >= 5) {
                    const fishes = [
                        { name: "星露谷金枪鱼", price: 140 },
                        { name: "粉红小章鱼", price: 185 },
                        { name: "黄金河豚", price: 240 },
                        { name: "海底沉船宝箱", price: 360 }
                    ];
                    const caught = fishes[Math.floor(Math.random() * fishes.length)];
                    cur.coins += caught.price;
                    saveGame(cur); renderFullValleyApp();
                    showToast(`🎣 甩竿成功！钓上了【${caught.name}】，售出 +${caught.price}G！`);
                }
                return;
            }

            // 3. 宝石矿洞交互 (点击矿石挖紫水晶与五彩碎片)
            if (zone === "mine") {
                const rIdx = cur.mineRocks.findIndex((rk) => rk.r === row && rk.c === col);
                if (rIdx !== -1) {
                    cur.mineRocks.splice(rIdx, 1);
                    const val = Math.random() < 0.35 ? 260 : 120;
                    cur.coins += val;
                    if (cur.mineRocks.length === 0) cur.mineRocks = makeMineRocks();
                    saveGame(cur); renderFullValleyApp();
                    showToast(`💎 敲碎矿石挖出了【${val === 260 ? "五彩碎片" : "紫水晶"}】(+${val}G)！`);
                }
                return;
            }

            // 4. 农场庄园交互：点左上角农舍别墅 (0~2, 0~2) 直接进屋！
            if (zone === "farm" && row <= 2 && col <= 2) {
                cur.mapZone = "house"; saveGame(cur); renderFullValleyApp();
                showToast("🏠 欢迎回到温馨农舍屋内！");
                return;
            }

            // 检查是否点中了草地上的小鸡或小奶牛
            if (zone === "farm") {
                for (const an of cur.animals) {
                    if (Math.abs(an.x - col) < 1.0 && Math.abs(an.y - row) < 1.0 && an.prodReady) {
                        an.prodReady = false;
                        const gain = an.type === "cow" ? 135 : 65;
                        cur.coins += gain; saveGame(cur); renderFullValleyApp();
                        showToast(an.type === "cow" ? `🥛 挤到了香浓鲜牛奶！+${gain}G` : `🥚 捡到了新鲜鸡蛋！+${gain}G`);
                        return;
                    }
                }
            }

            const tIdx = row * MAP_COLS + col;
            const activeTiles = zone === "friend" ? friendTiles : cur.tiles;
            const tile = activeTiles[tIdx];
            if (!tile) return;

            const stInfo = getTileState(tile);

            // 好友庄园偷菜/浇水
            if (zone === "friend") {
                if (stInfo.stage === "ready") {
                    tile.stolenBy = tile.stolenBy || [];
                    if (tile.stolenBy.includes(MY_CLIENT_ID)) { showToast("这格菜已经偷过一次啦～"); return; }
                    tile.stolenBy.push(MY_CLIENT_ID);
                    const gain = Math.round((stInfo.item.sell || 120) * 0.4);
                    cur.coins += gain; saveGame(cur);
                    publish({ type: "STEAL", idx: tIdx });
                    renderFullValleyApp();
                    showToast(`🕵️‍♀️ 偷菜成功！+${gain}G`);
                } else if (tile.cropId) {
                    tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 15;
                    cur.coins += 15; saveGame(cur); renderFullValleyApp();
                    showToast(`💧 帮 ${friendName} 浇水加速！好人奖 +15G`);
                } else showToast("好友这格地还没种东西呢～");
                return;
            }

            // 自己庄园：成熟直接收获！
            if (stInfo.stage === "ready") {
                const sellVal = stInfo.item.sell || 130;
                cur.coins += sellVal;
                tile.cropId = ""; tile.plantedAt = 0; tile.bonusSec = 0; tile.watered = false; tile.stolenBy = [];
                if (tile.type === "keg") tile.type = "grass";
                saveGame(cur); broadcastMyState(); renderFullValleyApp();
                showToast(`🧺 收获【${stInfo.item.name.slice(0, 2)}】放入出货箱 +${sellVal}G！`);
                return;
            }

            const item = HOTBAR_ITEMS[cur.hotbarIdx] || HOTBAR_ITEMS[4];
            if (item.id === "hoe") {
                tile.type = "tilled"; saveGame(cur); broadcastMyState();
            } else if (item.id === "water") {
                if (tile.type === "tilled") {
                    tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 15;
                    saveGame(cur); broadcastMyState(); showToast("💧 浇水成功！湿润黑土生长加速");
                }
            } else if (item.type === "seed") {
                if (tile.type === "grass") tile.type = "tilled";
                if (tile.type === "tilled" && !tile.cropId) {
                    if (cur.coins < item.cost) cur.coins += 60;
                    cur.coins -= item.cost;
                    tile.cropId = item.id; tile.plantedAt = Date.now(); tile.bonusSec = 0;
                    saveGame(cur); broadcastMyState(); renderFullValleyApp();
                } else if (tile.cropId) {
                    tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 12;
                    saveGame(cur); broadcastMyState(); showToast("💧 顺手浇水加速 12 秒！");
                }
            } else if (item.id === "keg") {
                if (!tile.cropId) {
                    if (cur.coins < item.cost) { showToast("需要 80G 才能放置酿酒木桶！"); return; }
                    cur.coins -= item.cost;
                    tile.type = "keg"; tile.cropId = "keg"; tile.plantedAt = Date.now(); tile.bonusSec = 0;
                    saveGame(cur); broadcastMyState(); renderFullValleyApp();
                    showToast("🛢️ 已放置橡木酿酒桶！");
                }
            }
        };
    }

    function openFarmApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectValleyRoom(latestRoom);
        renderFullValleyApp();
        overlay.classList.add("open");
    }
    win.__smtOpenFarmApp = openFarmApp;
    sideTab.onclick = openFarmApp;

    // 全兼容挂载到 Sumoul 手机壳桌面（无论你的桌面是什么容器类名，100% 必出桌面图标！）
    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-farm")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-farm";
            tile.setAttribute("data-app", "farm");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "星露谷庄园";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "스타듀밸리";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "PIXEL";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) icoBox.innerHTML = `<img src="${getSpriteDataUrl("strawberry")}" style="width:26px;height:26px;image-rendering:pixelated;" />`;
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtFarmMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtFarmLoop = requestAnimationFrame(renderCanvasLoop);

    setTimeout(() => connectValleyRoom(loadSave().roomCode || "0520"), 400);
})();
