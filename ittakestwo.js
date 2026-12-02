// ==========================================================================
// 👾🌈🐾 【Sumoul 独立联机大作：《猫犬同行 v10.0 · 真320×180低分辨率像素主机重制版》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可（无需任何额外补丁）！
// 核心重制：
// 1. 【100% 真实打字输入】：彻底废除屏蔽输入框的蠢逻辑！无论横屏还是竖屏，点击右下角聊天框均可【真实打字输入任意内容】，并额外附带顺向软键盘辅助！
// 2. 【真·GBA 级 320×180 原生低分辨率像素帧缓冲】：全画面（背景山脉、砖块纹理、像素云、机关、UI阶梯边框）100% 呈现纯正大颗粒复古像素感！
// 3. 【24×24 星露谷/枫之谷级 4阶阴影高精度像素猫狗】：告别呆板火柴盒！自带毛发高光、立体暗部阴影、灵动双色眼眸与 8 套精细像素时装！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_truepixel_v10";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cdv10_room_";
    const MY_CLIENT_ID = "cd10_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtIttMqtt) { try { win.__smtIttMqtt.end(true); } catch (e) {} }
    if (win.__smtIttLoop) cancelAnimationFrame(win.__smtIttLoop);
    if (win.__smtIttMountTimer) clearInterval(win.__smtIttMountTimer);
    if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);
    if (win.__smtCd4PatchTimer) clearInterval(win.__smtCd4PatchTimer);
    if (win.__smtCd7MonoTimer) clearInterval(win.__smtCd7MonoTimer);
    ["st-itt-css", "st-cd4-patch-css", "st-cd7-mono-css", "st-itt-overlay", "st-itt-toast", "ab-app-itt"].forEach((id) => {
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
    // 👾 核心1：8 套像素时装商店与 10 大像素卡带图鉴
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_SHOP = [
        { id: "pure",    name: "原味布偶猫 × 奶黄犬", price: 0,   desc: "星露谷风立体阴影奶咖布偶猫与元气修勾" },
        { id: "ribbon",  name: "洛丽塔像素大蝴蝶结", price: 100, desc: "耳畔别着立体双层像素粉红蝴蝶结" },
        { id: "sprout",  name: "森系像素小豆芽",     price: 150, desc: "头顶长出两片嫩绿像素小叶子" },
        { id: "berry",   name: "草莓像素针织帽",     price: 200, desc: "包裹头顶的饱满草莓波点像素帽" },
        { id: "scarf",   name: "冬日像素红围巾",     price: 250, desc: "脖间垂落的暖红像素流苏围巾" },
        { id: "glasses", name: "赛博街机像素墨镜",   price: 320, desc: "反光白点的8-Bit酷盖黑超墨镜" },
        { id: "angel",   name: "神圣像素光环与羽翼", price: 400, desc: "头顶悬浮金黄像素光环与洁白像素翼" },
        { id: "crown",   name: "国王像素黄金冠",     price: 500, desc: "镶嵌红宝石的纯金像素王冠与披风" }
    ];

    const CODEX_LIST = [
        { id: "c1", name: "樱花初遇卡带", desc: "STAGE 01：在樱花粉天台升起第一座像素桥", req: 1 },
        { id: "c2", name: "薄荷森林徽章", desc: "STAGE 02：穿越抹茶绿森林的光栅封锁",     req: 2 },
        { id: "c3", name: "海盐冰川结晶", desc: "STAGE 03：踩着像素云梯跃上冰蓝高台",     req: 3 },
        { id: "c4", name: "落日钟楼齿轮", desc: "STAGE 04：在晚霞橘钟楼顶峰重逢",         req: 4 },
        { id: "c5", name: "星夜紫晶宝石", desc: "STAGE 05：飞跃薰衣草梦境弹簧阵",         req: 5 },
        { id: "c6", name: "柠檬汽水瓶盖", desc: "STAGE 06：解开元气黄回廊双重机关",       req: 6 },
        { id: "c7", name: "棉花糖浮空石", desc: "STAGE 07：登上马卡龙粉蓝浮空群岛",       req: 7 },
        { id: "c8", name: "焦糖曲奇铃铛", desc: "STAGE 08：上下层默契护送伙伴通行",       req: 8 },
        { id: "c9", name: "极光琉璃碎片", desc: "STAGE 09：携手攀上幻彩青星辰高塔",       req: 9 },
        { id: "c10",name: "黄金圣殿奖杯", desc: "STAGE 10：全彩像素大冒险圆满通关",       req: 10 }
    ];

    function loadSave() {
        let rCode = "0520";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            catName: "咪咪",
            dogName: "汪汪",
            myRole: "P1",
            isLandscape: false,
            coins: 300,
            ownedOutfits: ["pure"],
            outfitIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {},
            chatMsgs: [{ sender: "SYS", text: "点击右下角发话即可真实打字聊天！" }]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode && !s.roomCode) s.roomCode = rCode;
            if (!Array.isArray(s.ownedOutfits) || s.ownedOutfits.length === 0) s.ownedOutfits = ["pure"];
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            if (!Number.isFinite(s.coins)) s.coins = 300;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心2：星露谷 / 枫之谷级「20×20 多层明暗立体像素精灵」点阵矩阵！
    // 告别之前死板平涂的火柴盒！引入 5 阶细腻像素配色：
    // 'K'=深可可外框(#281E28)  'W'=高光纯白(#FFFFFF)  'S'=奶白柔和暗部阴影(#E2E6F0)
    // 'M'=布偶猫奶咖斑纹(#D9A78B)  'N'=奶咖深阴影(#B88266)  'P'=樱花粉耳/腮红(#FF94B2)
    // 'D'=修勾元气杏黄色(#F5C28B)  'E'=修勾耳朵焦糖色(#C98653)  'B'=清澈蓝/黑瞳孔(#281E28)
    // 'R'=绯红(#FF4D6D)  'Y'=流光金(#FFD152)  'G'=嫩芽绿(#52C478)
    // ══════════════════════════════════════════════════════════════════════════
    const PX_COLORS = {
        K: "#281E28", // 像素深轮廓线
        W: "#FFFFFF", // 纯白高光毛发
        S: "#DCE2ED", // 立体背光阴影白
        M: "#E0AE92", // 布偶猫浅奶咖色刘海
        N: "#BF886B", // 布偶猫深奶咖耳尖
        P: "#FF94B2", // 粉嫩腮红/内耳/小舌头
        D: "#F7CBA1", // 小狗奶油杏色毛发
        E: "#CC8B5A", // 小狗焦糖色垂耳
        R: "#FF4D6D", // 草莓红/围巾红
        Y: "#FFD152", // 皇冠金/铃铛金
        G: "#52C478"  // 豆芽绿
    };

    // 🐱 P1：星露谷级「奶咖布偶小猫」20×19 像素矩阵（带八字奶咖刘海、粉内耳、水灵高光眼、立体蓬松大尾巴）
    const CAT_SPRITE_IDLE = [
        "...KKK........KKK...",
        "..KNNMK......KMNNK..",
        ".KNMPMWKkkkkKWMPMNK.",
        ".KMMWWWWWWWWWWWWMMK.",
        "KMMWWWWWWWWWWWWWWMMK",
        "KMWWWWWWSSSSWWWWWWMW",
        "KMWKKWWWWWWWWWWKKWMK",
        "KMWKKWWWWWWWWWWKKWMK",
        "KWPPWWWWPPPPWWWWPPWK",
        "KSWWWWWWWWWWWWWWWWSK",
        ".KSSSSkkkkkkkkSSSSK.",
        "..KWWWWWWWWWWWWWWK..",
        ".KWWWWWWWWWWWWWWWWK.",
        ".KSWWWWWWWWWWWWWWSK.",
        ".KSSWWWWWWWWWWWWSSKK",
        "..KWWKSSSSSSSSKWWKMK",
        "..KWWK........KWWKMK",
        "...KK..........KKKK.",
        "...................."
    ];

    const CAT_SPRITE_WALK = [
        "...KKK........KKK...",
        "..KNNMK......KMNNK..",
        ".KNMPMWKkkkkKWMPMNK.",
        ".KMMWWWWWWWWWWWWMMK.",
        "KMMWWWWWWWWWWWWWWMMK",
        "KMWWWWWWSSSSWWWWWWMW",
        "KMWKKWWWWWWWWWWKKWMK",
        "KMWKKWWWWWWWWWWKKWMK",
        "KWPPWWWWPPPPWWWWPPWK",
        "KSWWWWWWWWWWWWWWWWSK",
        ".KSSSSkkkkkkkkSSSSK.",
        "..KWWWWWWWWWWWWWWK..",
        ".KWWWWWWWWWWWWWWWWKK",
        ".KSWWWWWWWWWWWWWWSKW",
        ".KSSWWWWWWWWWWWWSSK.",
        ".KWWK..........KWWK.",
        "..KK............KK..",
        "....................",
        "...................."
    ];

    // 🐶 P2：星露谷级「奶油柯基/马尔济斯修勾」20×19 像素矩阵（饱满焦糖垂耳、白眉点、雪白蓬松胸毛、吐粉舌）
    const DOG_SPRITE_IDLE = [
        ".....KKKKKKKKKK.....",
        "...KKDDDDDDDDDDKK...",
        "..KEEDDDWWWWDDDEEK..",
        ".KEEDWWWWWWWWWWDEEK.",
        "KEEDWWWWWWWWWWWWDEEK",
        "KEEWKKWWWWWWWWKKWEEK",
        "KEEWKKWWWWWWWWKKWEEK",
        "KEEWWWWWKKKKWWWWWEEK",
        ".KKWPPWWKPPKWWPPWKK.",
        "..KSWWWWWWWWWWWWSK..",
        "...KSSSSkkkkSSSSK...",
        "..KDDDDWWWWWWDDDDK..",
        ".KDDDDWWWWWWWWDDDDK.",
        ".KDDDWWWWWWWWWWDDDK.",
        ".KEDDDWWWWWWWWDDDEKK",
        "..KWWKDDDDDDDDKWWKWK",
        "..KWWK........KWWK..",
        "...KK..........KK...",
        "...................."
    ];

    const DOG_SPRITE_WALK = [
        ".....KKKKKKKKKK.....",
        "...KKDDDDDDDDDDKK...",
        "..KEEDDDWWWWDDDEEK..",
        ".KEEDWWWWWWWWWWDEEK.",
        "KEEDWWWWWWWWWWWWDEEK",
        "KEEWKKWWWWWWWWKKWEEK",
        "KEEWKKWWWWWWWWKKWEEK",
        "KEEWWWWWKKKKWWWWWEEK",
        ".KKWPPWWKPPKWWPPWKK.",
        "..KSWWWWWWWWWWWWSK..",
        "...KSSSSkkkkSSSSK...",
        "..KDDDDWWWWWWDDDDK..",
        ".KDDDDWWWWWWWWDDDDKK",
        ".KDDDWWWWWWWWWWDDDKW",
        ".KEDDDWWWWWWWWDDDEK.",
        ".KWWK..........KWWK.",
        "..KK............KK..",
        "....................",
        "...................."
    ];

    // 像素配饰绘制（严格对齐 20×19 像素网格）
    function drawPixelHatOnGrid(ctx, outfitId) {
        const px = (gx, gy, col) => {
            ctx.fillStyle = PX_COLORS[col] || col;
            ctx.fillRect(gx, gy, 1, 1);
        };

        if (outfitId === "ribbon") {
            for (let x = 6; x <= 13; x++) px(x, 0, "K");
            px(6, 1, "R"); px(7, 1, "R"); px(8, 1, "R"); px(9, 1, "Y"); px(10, 1, "Y"); px(11, 1, "R"); px(12, 1, "R"); px(13, 1, "R");
            px(6, 2, "R"); px(7, 2, "R"); px(12, 2, "R"); px(13, 2, "R");
        } else if (outfitId === "sprout") {
            px(9, -3, "G"); px(8, -3, "G"); px(7, -3, "G"); px(11, -3, "G"); px(12, -3, "G");
            px(9, -2, "G"); px(10, -2, "G"); px(10, -1, "G"); px(10, 0, "K");
        } else if (outfitId === "berry") {
            for (let x = 5; x <= 14; x++) { px(x, 0, "R"); px(x, 1, "R"); px(x, 2, "R"); }
            px(9, -1, "G"); px(10, -1, "G"); px(7, 1, "W"); px(11, 1, "W"); px(9, 2, "W");
        } else if (outfitId === "scarf") {
            for (let x = 4; x <= 15; x++) { px(x, 10, "R"); px(x, 11, "R"); }
            px(13, 12, "R"); px(14, 12, "R"); px(13, 13, "R"); px(14, 13, "Y");
        } else if (outfitId === "glasses") {
            for (let x = 3; x <= 8; x++) { px(x, 6, "K"); px(x, 7, "K"); }
            for (let x = 11; x <= 16; x++) { px(x, 6, "K"); px(x, 7, "K"); }
            px(9, 6, "K"); px(10, 6, "K");
            px(4, 6, "W"); px(5, 6, "W"); px(12, 6, "W"); px(13, 6, "W");
        } else if (outfitId === "angel") {
            for (let x = 6; x <= 13; x++) px(x, -2, "Y");
            px(-1, 11, "W"); px(-2, 11, "W"); px(-2, 12, "W"); px(-1, 12, "S");
            px(20, 11, "W"); px(21, 11, "W"); px(21, 12, "W"); px(20, 12, "S");
        } else if (outfitId === "crown") {
            px(6, -2, "Y"); px(9, -2, "Y"); px(10, -2, "Y"); px(13, -2, "Y");
            for (let x = 6; x <= 13; x++) { px(x, -1, "Y"); px(x, 0, "Y"); }
            px(9, -1, "R"); px(10, -1, "R");
            for (let y = 11; y <= 15; y++) { px(2, y, "R"); px(17, y, "R"); }
        }
    }

    // 在 320×180 原生像素画布上以 1:1 真实像素格绘制角色！
    function drawTruePixelPet(ctx, x, y, isCat, outfitIdx, vx, grounded, customName, isMine, bubbleText, bubbleUntil) {
        const of = OUTFIT_SHOP[outfitIdx % OUTFIT_SHOP.length] || OUTFIT_SHOP[0];
        const now = Date.now();
        const isMoving = Math.abs(vx) > 0.15;
        const walkFrame = isMoving && (Math.floor(now / 110) % 2 === 1);
        const isBlink = (now + (isCat ? 0 : 800)) % 3400 > 3220;
        const flipLeft = vx < -0.15;

        const grid = isCat
            ? (walkFrame ? CAT_SPRITE_WALK : CAT_SPRITE_IDLE)
            : (walkFrame ? DOG_SPRITE_WALK : DOG_SPRITE_IDLE);

        const rx = Math.round(x);
        const ry = Math.round(y);

        ctx.save();
        // 脚底像素阴影块
        ctx.fillStyle = "rgba(40, 30, 40, 0.18)";
        ctx.fillRect(rx + 2, ry + 17, 16, 2);

        if (flipLeft) {
            ctx.translate(rx + 20, ry);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(rx, ry);
        }

        for (let r = 0; r < grid.length; r++) {
            const row = grid[r];
            for (let c = 0; c < row.length; c++) {
                let ch = row[c];
                if (ch === "." || ch === " ") continue;
                if (ch === "k") ch = "K";
                if (isBlink && r === 6 && ch === "K" && c >= 3 && c <= 16) ch = "W";
                ctx.fillStyle = PX_COLORS[ch] || "#FFFFFF";
                ctx.fillRect(c, r, 1, 1);
            }
        }

        // 眼睛里的 1×1 像素星光点
        if (!isBlink) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(4, 6, 1, 1);
            ctx.fillRect(14, 6, 1, 1);
        }

        // 脖间小金铃铛
        ctx.fillStyle = PX_COLORS.Y;
        ctx.fillRect(9, 10, 2, 2);

        drawPixelHatOnGrid(ctx, of.id);
        ctx.restore();
    }

    // 生成商店里的高清放大像素预览图 (将 20×20 放大 3 倍)
    const previewUrlCache = {};
    function getOutfitPreviewDataUrl(outfitIdx) {
        if (previewUrlCache[outfitIdx]) return previewUrlCache[outfitIdx];
        const c = doc.createElement("canvas");
        c.width = 48;
        c.height = 24;
        const cCtx = c.getContext("2d");
        cCtx.imageSmoothingEnabled = false;
        drawTruePixelPet(cCtx, 2, 4, true, outfitIdx, 0, true, "", false, "", 0);
        drawTruePixelPet(cCtx, 26, 4, false, outfitIdx, 0, true, "", false, "", 0);
        const url = c.toDataURL();
        previewUrlCache[outfitIdx] = url;
        return url;
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🌈 核心3：10 大关卡 = 10 套马卡龙像素色板 + 320×180 原生像素关卡坐标！
    // 整个世界直接基于 320×180 (GBA / 星露谷级低分辨率像素网格) 构建，放大后每一格都是纯正大颗粒像素！
    // ══════════════════════════════════════════════════════════════════════════
    const LEVEL_THEMES = [
        // 01: 樱花初遇
        { bg: "#FFEBF0", sky2: "#FFD6E2", hill: "#FFC2D4", turf: "#FF7597", brick: "#F2BAC9", brickDark: "#D48C9E", mover: "#E05378", tramp: "#48C774", text: "#7A2E43" },
        // 02: 薄荷森林
        { bg: "#EBFBEE", sky2: "#D3F5DA", hill: "#B2E8BE", turf: "#48C774", brick: "#D9C3B0", brickDark: "#B59B84", mover: "#2F9E57", tramp: "#F59E0B", text: "#225434" },
        // 03: 海盐冰川
        { bg: "#EBF6FF", sky2: "#CFE8FF", hill: "#B0D8FF", turf: "#4DA6FF", brick: "#C4DFF7", brickDark: "#8EB8E0", mover: "#2B7DE9", tramp: "#FF6B8B", text: "#1E4976" },
        // 04: 落日钟楼
        { bg: "#FFF4E6", sky2: "#FFE4C4", hill: "#FFD09B", turf: "#F59E0B", brick: "#E6C29F", brickDark: "#BA926D", mover: "#D97706", tramp: "#48C774", text: "#78390F" },
        // 05: 星夜紫罗兰
        { bg: "#F5EEFF", sky2: "#E5D4FF", hill: "#D0B5FF", turf: "#9F7AEA", brick: "#D4C2F0", brickDark: "#A389CC", mover: "#6B46C1", tramp: "#ECC94B", text: "#44277A" },
        // 06: 柠檬汽水
        { bg: "#FFFDE8", sky2: "#FFF7B8", hill: "#F7EA88", turf: "#ECC94B", brick: "#E6D6A1", brickDark: "#BAA86E", mover: "#B7791F", tramp: "#48C774", text: "#6B4611" },
        // 07: 云端棉花糖
        { bg: "#EDF8FF", sky2: "#FFE6F0", hill: "#FFD1E3", turf: "#FF85A2", brick: "#BFE0FF", brickDark: "#8AB6E0", mover: "#4DA6FF", tramp: "#FFD152", text: "#325375" },
        // 08: 焦糖可可屋
        { bg: "#F7EFE8", sky2: "#EADBC8", hill: "#DBC3A9", turf: "#B87D56", brick: "#D6BDA6", brickDark: "#A88C73", mover: "#7D4E2D", tramp: "#48C774", text: "#4A2E1B" },
        // 09: 极光琉璃塔
        { bg: "#E8FCFC", sky2: "#C4F5F5", hill: "#9EE8E8", turf: "#38B2AC", brick: "#B8E3E0", brickDark: "#82B8B4", mover: "#2C7A7B", tramp: "#FF6B8B", text: "#1D4E4F" },
        // 10: 终章黄金圣殿
        { bg: "#FFFDF0", sky2: "#FDF3C7", hill: "#F7E29C", turf: "#D69E2E", brick: "#E8E2D5", brickDark: "#B8B0A0", mover: "#975A16", tramp: "#FF5C77", text: "#5C3709" }
    ];

    // 320×180 原生像素坐标系关卡
    const LEVELS = [
        {
            name: "STAGE 01 · 樱花初遇",
            sub: "踩左开关升起像素桥，吃星星(+50)一起进终点",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 38, y: 120 },
            goal: { x: 282, y: 58, w: 22, h: 28 },
            items: [{ x: 136, y: 112 }, { x: 204, y: 66 }],
            platforms: [{ x: 0, y: 146, w: 100, h: 34 }, { x: 170, y: 146, w: 150, h: 34 }, { x: 224, y: 86, w: 88, h: 10 }],
            trampolines: [{ x: 186, y: 140, w: 22, h: 6, power: -4.9 }],
            buttons: [{ id: "b1", x: 66, y: 142, w: 18, h: 4, targetId: "m1" }],
            movers: [{ id: "m1", x: 104, y: 170, w: 62, h: 8, offX: 104, offY: 170, onX: 104, onY: 146, curX: 104, curY: 170 }],
            lasers: []
        },
        {
            name: "STAGE 02 · 薄荷森林",
            sub: "踩弹簧垫跳上二楼踩开关关掉光栅门",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 38, y: 120 },
            goal: { x: 282, y: 118, w: 22, h: 28 },
            items: [{ x: 106, y: 54 }, { x: 230, y: 122 }],
            platforms: [{ x: 0, y: 146, w: 320, h: 34 }, { x: 70, y: 76, w: 122, h: 10 }],
            trampolines: [{ x: 42, y: 140, w: 22, h: 6, power: -5.1 }],
            buttons: [{ id: "b1", x: 154, y: 72, w: 18, h: 4, targetId: "l1" }],
            movers: [],
            lasers: [{ id: "l1", x: 180, y: 86, w: 5, h: 60, activeWhenUnpressed: true }]
        },
        {
            name: "STAGE 03 · 海盐冰川",
            sub: "小猫放像素云梯，交替踩开关升起双升降台",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 38, y: 120 },
            goal: { x: 276, y: 30, w: 22, h: 28 },
            items: [{ x: 148, y: 86 }, { x: 242, y: 36 }],
            platforms: [{ x: 0, y: 146, w: 110, h: 34 }, { x: 144, y: 108, w: 90, h: 10 }, { x: 236, y: 58, w: 78, h: 10 }],
            trampolines: [],
            buttons: [{ id: "b1", x: 76, y: 142, w: 18, h: 4, targetId: "m1" }, { id: "b2", x: 204, y: 104, w: 18, h: 4, targetId: "m2" }],
            movers: [
                { id: "m1", x: 112, y: 146, w: 28, h: 8, offX: 112, offY: 146, onX: 112, onY: 108, curX: 112, curY: 146 },
                { id: "m2", x: 204, y: 146, w: 28, h: 8, offX: 204, offY: 146, onX: 204, onY: 58, curX: 204, curY: 146 }
            ],
            lasers: []
        },
        {
            name: "STAGE 04 · 落日钟楼",
            sub: "左右分头攀登，左侧踩开关帮右侧升起云梯",
            spawnP1: { x: 140, y: 120 }, spawnP2: { x: 164, y: 120 },
            goal: { x: 150, y: 22, w: 22, h: 28 },
            items: [{ x: 32, y: 82 }, { x: 280, y: 82 }],
            platforms: [{ x: 84, y: 146, w: 152, h: 34 }, { x: 12, y: 104, w: 70, h: 10 }, { x: 238, y: 104, w: 70, h: 10 }, { x: 116, y: 50, w: 88, h: 10 }],
            trampolines: [{ x: 90, y: 140, w: 20, h: 6, power: -4.8 }, { x: 210, y: 140, w: 20, h: 6, power: -4.8 }],
            buttons: [{ id: "b1", x: 26, y: 100, w: 18, h: 4, targetId: "m1" }],
            movers: [{ id: "m1", x: 206, y: 104, w: 28, h: 8, offX: 206, offY: 104, onX: 206, onY: 50, curX: 206, curY: 104 }],
            lasers: []
        },
        {
            name: "STAGE 05 · 薰衣草梦境",
            sub: "连续踩空中弹簧垫飞跃深渊，用牵引技能拉同伴",
            spawnP1: { x: 16, y: 92 }, spawnP2: { x: 36, y: 92 },
            goal: { x: 282, y: 46, w: 22, h: 28 },
            items: [{ x: 110, y: 58 }, { x: 192, y: 44 }],
            platforms: [{ x: 0, y: 120, w: 64, h: 60 }, { x: 90, y: 140, w: 40, h: 10 }, { x: 166, y: 124, w: 40, h: 10 }, { x: 244, y: 74, w: 76, h: 10 }],
            trampolines: [{ x: 98, y: 134, w: 22, h: 6, power: -5.2 }, { x: 174, y: 118, w: 22, h: 6, power: -5.4 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "STAGE 06 · 柠檬汽水回廊",
            sub: "两道激光交替封锁，上下双层配合开启通路",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 36, y: 120 },
            goal: { x: 282, y: 118, w: 22, h: 28 },
            items: [{ x: 148, y: 122 }, { x: 218, y: 64 }],
            platforms: [{ x: 0, y: 146, w: 320, h: 34 }, { x: 180, y: 86, w: 84, h: 10 }],
            trampolines: [{ x: 148, y: 140, w: 20, h: 6, power: -5.0 }],
            buttons: [{ id: "b1", x: 64, y: 142, w: 18, h: 4, targetId: "l1" }, { id: "b2", x: 212, y: 82, w: 18, h: 4, targetId: "l2" }],
            movers: [],
            lasers: [{ id: "l1", x: 110, y: 86, w: 5, h: 60, activeWhenUnpressed: true }, { id: "l2", x: 244, y: 96, w: 5, h: 50, activeWhenUnpressed: true }]
        },
        {
            name: "STAGE 07 · 云端棉花糖",
            sub: "利用小猫的像素云梯与小狗的二段跳攀登四座浮空岛",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 36, y: 120 },
            goal: { x: 276, y: 22, w: 22, h: 28 },
            items: [{ x: 112, y: 98 }, { x: 198, y: 60 }],
            platforms: [{ x: 0, y: 146, w: 78, h: 34 }, { x: 96, y: 116, w: 52, h: 10 }, { x: 172, y: 82, w: 52, h: 10 }, { x: 244, y: 50, w: 72, h: 10 }],
            trampolines: [], buttons: [], movers: [], lasers: []
        },
        {
            name: "STAGE 08 · 焦糖可可屋",
            sub: "下层伙伴踩住中央开关升起长桥，护送上层伙伴通行",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 36, y: 120 },
            goal: { x: 282, y: 40, w: 22, h: 28 },
            items: [{ x: 160, y: 46 }, { x: 160, y: 122 }],
            platforms: [{ x: 0, y: 146, w: 320, h: 34 }, { x: 58, y: 68, w: 64, h: 10 }, { x: 218, y: 68, w: 96, h: 10 }],
            trampolines: [{ x: 28, y: 140, w: 20, h: 6, power: -5.2 }],
            buttons: [{ id: "b1", x: 154, y: 142, w: 20, h: 4, targetId: "m1" }],
            movers: [{ id: "m1", x: 126, y: 116, w: 84, h: 8, offX: 126, offY: 116, onX: 126, onY: 68, curX: 126, curY: 116 }],
            lasers: []
        },
        {
            name: "STAGE 09 · 极光琉璃塔",
            sub: "借助三层交错弹簧垫一路向上攀登至极光塔顶",
            spawnP1: { x: 140, y: 120 }, spawnP2: { x: 162, y: 120 },
            goal: { x: 148, y: 14, w: 22, h: 28 },
            items: [{ x: 64, y: 92 }, { x: 250, y: 62 }],
            platforms: [{ x: 0, y: 146, w: 320, h: 34 }, { x: 44, y: 110, w: 78, h: 10 }, { x: 198, y: 80, w: 78, h: 10 }, { x: 110, y: 42, w: 96, h: 10 }],
            trampolines: [{ x: 148, y: 140, w: 22, h: 6, power: -4.8 }, { x: 70, y: 104, w: 22, h: 6, power: -5.1 }, { x: 224, y: 74, w: 22, h: 6, power: -5.1 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "STAGE 10 · 终章：黄金圣殿",
            sub: "综合运用像素云梯、开关、蹦床与牵引，踏入黄金圣殿",
            spawnP1: { x: 16, y: 120 }, spawnP2: { x: 38, y: 120 },
            goal: { x: 282, y: 26, w: 22, h: 28 },
            items: [{ x: 134, y: 70 }, { x: 230, y: 32 }],
            platforms: [{ x: 0, y: 146, w: 96, h: 34 }, { x: 116, y: 110, w: 70, h: 10 }, { x: 212, y: 54, w: 102, h: 10 }],
            trampolines: [{ x: 142, y: 104, w: 22, h: 6, power: -5.3 }],
            buttons: [{ id: "b1", x: 64, y: 142, w: 18, h: 4, targetId: "m1" }],
            movers: [{ id: "m1", x: 84, y: 146, w: 28, h: 8, offX: 84, offY: 146, onX: 84, onY: 110, curX: 84, curY: 146 }],
            lasers: []
        }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 👾 核心4：复古像素阶梯边框 UI + 100% 真实自由打字聊天窗 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes cd10Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; text-shadow: none !important;
            font-family: "Courier New", -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", monospace !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-itt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #281E28 !important; color: #FFFFFF !important;
            border: 3px solid #FFFFFF !important; border-radius: 4px !important; padding: 8px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 800 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: cd10Fade 0.14s ease forwards !important; }

        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #FFEBF0 !important; color: #281E28 !important;
            display: none; align-items: center !important; justify-content: center !important; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: flex !important; }

        /* 🔥 真·320×180 原生低分辨率像素画布，通过 pixelated 硬件放大铺满全屏，每一格像素棱角分明！ */
        #st-itt-overlay canvas#cd10-cvs {
            width: 100% !important; height: 100% !important;
            object-fit: contain !important;
            image-rendering: -moz-crisp-edges !important;
            image-rendering: -webkit-optimize-contrast !important;
            image-rendering: crisp-edges !important;
            image-rendering: pixelated !important;
            display: block !important; touch-action: none !important; z-index: 1 !important;
        }

        /* 像素阶梯方框按钮 (0圆角复古街机像素质感) */
        #st-itt-overlay .cd10-top-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd10-top-hud { top: 10px !important; left: 18px !important; right: 18px !important; }
        #st-itt-overlay .cd10-top-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd10-pxbtn {
            height: 30px !important; padding: 0 11px !important; border-radius: 4px !important;
            background: #FFFFFF !important; border: 2.5px solid #281E28 !important; color: #281E28 !important;
            font-size: 11.5px !important; font-weight: 900 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd10-pxbtn.dark {
            background: #281E28 !important; color: #FFFFFF !important;
        }
        #st-itt-overlay .cd10-pxbtn:active { transform: translateY(2px) !important; }

        /* 🔥 右下角真实自由打字聊天面板 (无论横屏还是竖屏，100% 支持真实输入框打字 + 附带顺向软键盘辅助！) */
        #st-itt-overlay .cd10-chat-hud {
            position: absolute !important; right: 14px !important;
            bottom: calc(68px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 30 !important; width: min(76vw, 270px) !important;
            background: rgba(255, 255, 255, 0.96) !important;
            border: 2.5px solid #281E28 !important; border-radius: 6px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-itt-overlay.is-land .cd10-chat-hud { bottom: 64px !important; right: 18px !important; width: 280px !important; }
        #st-itt-overlay .cd10-chat-hud.collapsed {
            width: auto !important; height: 28px !important; padding: 0 11px !important;
            background: #281E28 !important; color: #FFFFFF !important; justify-content: center !important;
        }
        #st-itt-overlay .cd10-chat-hud.collapsed .cd10-chat-body { display: none !important; }
        #st-itt-overlay .cd10-chat-hud.collapsed #cd10-toggle-chat span { color: #FFFFFF !important; font-size: 10.5px !important; }

        #st-itt-overlay .cd10-chat-list {
            max-height: 64px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important;
            font-size: 10.5px !important; line-height: 1.35 !important;
            background: #F4F5F8 !important; border: 1.5px solid #281E28 !important; padding: 4px 6px !important;
        }
        #st-itt-overlay .cd10-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 28px !important;
            background: #FFFFFF !important; border: 2px solid #281E28 !important; border-radius: 4px !important;
            padding: 0 8px !important; font-size: 11.5px !important; font-weight: 700 !important; color: #281E28 !important;
            outline: none !important; user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部像素手柄 */
        #st-itt-overlay .cd10-bottom-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            bottom: max(12px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd10-bottom-hud { bottom: 10px !important; left: 18px !important; right: 18px !important; }
        #st-itt-overlay .cd10-bottom-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd10-pad-group { display: flex !important; align-items: center !important; gap: 8px !important; }
        #st-itt-overlay .cd10-key {
            width: 54px !important; height: 48px !important; border-radius: 6px !important;
            background: rgba(255, 255, 255, 0.94) !important;
            border: 2.5px solid #281E28 !important; color: #281E28 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            font-size: 16px !important; font-weight: 900 !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd10-key:active, #st-itt-overlay .cd10-key.held {
            background: #281E28 !important; color: #FFFFFF !important; transform: translateY(2px) !important;
        }
        #st-itt-overlay .cd10-key.skill {
            background: #FF5C77 !important; color: #FFFFFF !important;
        }

        /* 居中安全区像素弹窗 */
        #st-itt-overlay .cd10-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(40, 30, 40, 0.45) !important;
            padding: max(54px, env(safe-area-inset-top, 54px)) 14px max(22px, env(safe-area-inset-bottom, 22px)) 14px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-itt-overlay.is-land .cd10-modal-backdrop { padding: 14px 24px !important; }
        #st-itt-overlay .cd10-modal-backdrop.open { display: flex !important; }

        #st-itt-overlay .cd10-modal-sheet {
            width: min(100%, 520px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 3px solid #281E28 !important;
            border-radius: 8px !important; padding: 16px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
            overflow-y: auto !important;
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心5：真 320×180 GBA 像素物理引擎 + 联机同步
    // ══════════════════════════════════════════════════════════════════════════
    const NATIVE_W = 320, NATIVE_H = 180;
    let mqttClient = null, currentTopic = "", friendOnline = false;
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    let p1 = { x: 16, y: 120, vx: 0, vy: 0, w: 18, h: 18, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 38, y: 120, vx: 0, vy: 0, w: 18, h: 18, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let catCloudBridge = null;
    let tetherTimer = 0;
    let moveInput = { left: false, right: false };
    let clearLock = false;
    let lastNetSync = 0;

    function syncFullscreenViewport() {
        if (!overlay.classList.contains("open")) return;
        const s = loadSave();
        const theme = LEVEL_THEMES[curLevelIdx % LEVEL_THEMES.length] || LEVEL_THEMES[0];
        const vw = win.innerWidth || doc.documentElement.clientWidth;
        const vh = win.innerHeight || doc.documentElement.clientHeight;
        overlay.classList.toggle("is-land", Boolean(s.isLandscape));

        if (s.isLandscape && vw < vh) {
            overlay.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vh}px!important;height:${vw}px!important;background:${theme.bg}!important;transform-origin:top left!important;transform:rotate(90deg) translateY(-${vw}px)!important;z-index:2147483646!important;display:flex!important;`;
        } else {
            overlay.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vw}px!important;height:${vh}px!important;background:${theme.bg}!important;transform:none!important;z-index:2147483646!important;display:flex!important;`;
        }
    }
    win.addEventListener("resize", syncFullscreenViewport);

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + LEVELS.length) % LEVELS.length;
        const s = loadSave(); s.levelIdx = curLevelIdx; saveGame(s);

        const raw = LEVELS[curLevelIdx];
        activeLevel = JSON.parse(JSON.stringify(raw));
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 18, h: 18, grounded: false, jumps: 0, atGoal: false, bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 18, h: 18, grounded: false, jumps: 0, atGoal: false, bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };
        catCloudBridge = null;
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
        const petDisplayName = s.myRole === "P1" ? (s.catName || "咪咪") : (s.dogName || "汪汪");
        myPet.bubbleText = txt;
        myPet.bubbleUntil = Date.now() + 4500;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", roleName: petDisplayName, text: txt });
        if (s.chatMsgs.length > 30) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", role: s.myRole, roleName: petDisplayName, text: txt });
        refreshMiniChatLogUI();
    }

    function refreshMiniChatLogUI() {
        const listEl = doc.getElementById("cd10-chat-list");
        if (!listEl) return;
        const s = loadSave();
        const recent = (s.chatMsgs || []).slice(-6);
        listEl.innerHTML = recent.map((m) => {
            if (m.sender === "SYS") return `<div style="color:#7A2E43;font-size:10px;">${m.text}</div>`;
            return `
                <div style="color:#281E28;word-break:break-all;">
                    <b style="font-weight:900;">${(m.roleName || "搭档").replace(/</g, "&lt;")}:</b>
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
            if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_cd10_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtIttMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", catName: cur.catName, dogName: cur.dogName, role: cur.myRole, outfitIdx: cur.outfitIdx, levelIdx: curLevelIdx });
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
                    if (data.catName) cur.catName = data.catName;
                    if (data.dogName) cur.dogName = data.dogName;
                    if (Number.isFinite(data.outfitIdx)) cur.outfitIdx = data.outfitIdx;
                    saveGame(cur);

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "P1" ? "P2" : "P1";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", catName: cur.catName, dogName: cur.dogName, role: cur.myRole, outfitIdx: cur.outfitIdx, levelIdx: curLevelIdx });
                        showToast("已与搭档同屏连线");
                        refreshHudText();
                    } else if (data.type === "ACK" || data.type === "RENAME") {
                        refreshHudText();
                    } else if (data.type === "STATE") {
                        if (cur.myRole === "P1" && data.p2) {
                            p2.x = data.p2.x; p2.y = data.p2.y; p2.vx = data.p2.vx; p2.vy = data.p2.vy;
                        } else if (cur.myRole === "P2" && data.p1) {
                            p1.x = data.p1.x; p1.y = data.p1.y; p1.vx = data.p1.vx; p1.vy = data.p1.vy;
                        }
                        if (data.bridge !== undefined) catCloudBridge = data.bridge;
                    } else if (data.type === "CHAT" && data.text) {
                        const targetPet = data.role === "P1" ? p1 : p2;
                        targetPet.bubbleText = data.text;
                        targetPet.bubbleUntil = Date.now() + 4800;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", roleName: data.roleName || (data.role === "P1" ? cur.catName : cur.dogName), text: data.text });
                        saveGame(cur);
                        refreshMiniChatLogUI();
                    } else if (data.type === "PULL_CAT") {
                        p1.x = data.tx; p1.y = data.ty; p1.vx = 0; p1.vy = -1;
                        tetherTimer = 25;
                    } else if (data.type === "CHANGE_LV" && Number.isFinite(data.levelIdx)) {
                        initLevel(data.levelIdx, false);
                    }
                } catch (e) {}
            });

            win.__smtIttHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) publish({ type: "HB" });
            }, 3500);
        } catch (e) {}
    }

    function rectHit(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function doJump() {
        const role = loadSave().myRole;
        const me = role === "P1" ? p1 : p2;
        const maxJ = role === "P2" ? 2 : 1;
        if (me.grounded || me.jumps < maxJ) {
            me.vy = -3.7;
            me.grounded = false;
            me.jumps++;
        }
    }

    function doPetSkill() {
        const s = loadSave();
        if (s.myRole === "P1") {
            catCloudBridge = { x: Math.round(p1.x - 10), y: Math.round(p1.y + p1.h + 1), w: 38, h: 6, timer: 480 };
            publish({ type: "STATE", p1, bridge: catCloudBridge });
            showToast(`${s.catName}技能：已生成像素云梯`);
        } else {
            p1.x = p2.x - 12; p1.y = p2.y - 2; p1.vx = 0; p1.vy = -1;
            tetherTimer = 28;
            publish({ type: "PULL_CAT", tx: p1.x, ty: p1.y });
            showToast(`${s.dogName}技能：已将${s.catName}拉至身边`);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心6：真 320×180 GBA 原生低分辨率像素帧缓冲渲染循环！
    // 整个 canvas 的物理宽高锁死为 320×180，所有的图形全部用整数坐标 (Math.round) 绘制，呈现最纯粹的像素块美学！
    // ══════════════════════════════════════════════════════════════════════════
    function renderLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(renderLoop);
            return;
        }
        const cvs = doc.getElementById("cd10-cvs");
        if (!cvs || !activeLevel) {
            win.__smtIttLoop = requestAnimationFrame(renderLoop);
            return;
        }

        const save = loadSave();
        const role = save.myRole;
        const me = role === "P1" ? p1 : p2;

        if (moveInput.left) me.vx = -1.55;
        else if (moveInput.right) me.vx = 1.55;
        else me.vx *= 0.70;

        const allSolids = [...activeLevel.platforms];
        activeLevel.movers.forEach((mv) => allSolids.push({ x: mv.curX, y: mv.curY, w: mv.w, h: mv.h }));
        if (catCloudBridge) {
            catCloudBridge.timer--;
            if (catCloudBridge.timer <= 0) catCloudBridge = null;
            else allSolids.push(catCloudBridge);
        }

        const stepPet = (pet, isMine) => {
            if (!isMine && friendOnline) return;
            pet.vy = Math.min(4.2, pet.vy + 0.18);
            pet.x = Math.max(2, Math.min(NATIVE_W - 2 - pet.w, pet.x + pet.vx));

            const prevBot = pet.y + pet.h;
            pet.y += pet.vy;
            pet.grounded = false;

            for (const pl of allSolids) {
                if (pet.x + pet.w > pl.x + 1 && pet.x < pl.x + pl.w - 1) {
                    if (pet.vy >= 0 && prevBot <= pl.y + 5 && pet.y + pet.h >= pl.y) {
                        pet.y = pl.y - pet.h;
                        pet.vy = 0;
                        pet.grounded = true;
                        pet.jumps = 0;
                    }
                }
            }

            (activeLevel.trampolines || []).forEach((tr) => {
                if (rectHit(pet, tr) && pet.vy >= 0) {
                    pet.vy = tr.power || -5.0;
                    pet.grounded = false;
                    pet.jumps = 1;
                }
            });

            if (pet.y > NATIVE_H + 6) {
                const raw = LEVELS[curLevelIdx];
                const sp = pet === p1 ? raw.spawnP1 : raw.spawnP2;
                pet.x = sp.x; pet.y = sp.y; pet.vx = 0; pet.vy = 0;
            }
        };

        stepPet(p1, role === "P1");
        stepPet(p2, role === "P2");

        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            if (rectHit(p1, { x: it.x - 6, y: it.y - 6, w: 12, h: 12 }) || rectHit(p2, { x: it.x - 6, y: it.y - 6, w: 12, h: 12 })) {
                it.collected = true;
                const cur = loadSave();
                cur.coins = (cur.coins || 0) + 50;
                cur.collectedStars = cur.collectedStars || {};
                cur.collectedStars[curLevelIdx] = true;
                saveGame(cur);
                refreshHudText();
                showToast("吃到像素金币星 (+50)");
            }
        });

        const activeIds = new Set();
        activeLevel.buttons.forEach((btn) => {
            btn.pressed = rectHit({ x: p1.x, y: p1.y + p1.h - 2, w: p1.w, h: 4 }, btn) || rectHit({ x: p2.x, y: p2.y + p2.h - 2, w: p2.w, h: 4 }, btn);
            if (btn.pressed) activeIds.add(btn.targetId);
        });

        activeLevel.movers.forEach((mv) => {
            const on = activeIds.has(mv.id);
            const dy = ((on ? mv.onY : mv.offY) - mv.curY) * 0.08;
            mv.curX += ((on ? mv.onX : mv.offX) - mv.curX) * 0.08;
            mv.curY += dy;
            [p1, p2].forEach((pet) => {
                if (pet.grounded && Math.abs((pet.y + pet.h) - mv.curY) < 3 && pet.x + pet.w > mv.curX && pet.x < mv.curX + mv.w) pet.y += dy;
            });
        });

        activeLevel.lasers.forEach((ls) => {
            ls.active = ls.activeWhenUnpressed ? !activeIds.has(ls.id) : activeIds.has(ls.id);
            if (ls.active) {
                [p1, p2].forEach((pet) => {
                    if (rectHit(pet, ls)) { pet.vx = pet.x < ls.x ? -2.8 : 2.8; pet.vy = -1.5; }
                });
            }
        });

        p1.atGoal = rectHit(p1, activeLevel.goal);
        p2.atGoal = rectHit(p2, activeLevel.goal);
        if (p1.atGoal && p2.atGoal && !clearLock) {
            clearLock = true;
            const cur = loadSave();
            cur.coins = (cur.coins || 0) + 150;
            if (!cur.clearedLevels.includes(curLevelIdx + 1)) cur.clearedLevels.push(curLevelIdx + 1);
            cur.collectedStars[curLevelIdx] = true;
            saveGame(cur);
            refreshHudText();
            showToast("STAGE CLEAR! (+150 金币)");
            setTimeout(() => initLevel(curLevelIdx + 1, true), 1300);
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
        // 👾 真 320×180 低分辨率像素点阵绘制（无抗锯齿，每一格都是纯正复古像素颗粒！）
        // ══════════════════════════════════════════════════════════════════════
        if (cvs.width !== NATIVE_W || cvs.height !== NATIVE_H) {
            cvs.width = NATIVE_W;
            cvs.height = NATIVE_H;
        }
        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;

        const theme = LEVEL_THEMES[curLevelIdx % LEVEL_THEMES.length] || LEVEL_THEMES[0];

        // 1. 像素分阶天空背景 (顶部像素条带 + 主天空色)
        ctx.fillStyle = theme.sky2;
        ctx.fillRect(0, 0, NATIVE_W, 36);
        // 像素抖动过渡带 (Dithering)
        for (let dx = 0; dx < NATIVE_W; dx += 4) {
            ctx.fillRect(dx, 36, 2, 2);
            ctx.fillRect(dx + 2, 38, 2, 2);
        }
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 40, NATIVE_W, NATIVE_H - 40);

        // 2. 远景像素阶梯金字塔山脉
        ctx.fillStyle = theme.hill;
        for (let s = 0; s < 10; s++) {
            ctx.fillRect(20 + s * 6, 130 - s * 5, 96 - s * 12, 5);
            ctx.fillRect(170 + s * 7, 125 - s * 5, 112 - s * 14, 5);
        }

        // 3. 像素云朵
        const cxShift = Math.floor((now / 180) % 350);
        const drawPxCloud = (cx, cy) => {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(cx, cy, 22, 5);
            ctx.fillRect(cx + 4, cy - 3, 14, 3);
        };
        drawPxCloud((cxShift + 30) % 350 - 25, 22);
        drawPxCloud((cxShift + 160) % 350 - 25, 34);
        drawPxCloud((cxShift + 270) % 350 - 25, 18);

        // 4. 终点像素城堡拱门
        const g = activeLevel.goal;
        const gx = Math.round(g.x), gy = Math.round(g.y);
        ctx.fillStyle = "#281E28";
        ctx.fillRect(gx - 1, gy - 1, g.w + 2, g.h + 2);
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#52C478" : "#FFFFFF";
        ctx.fillRect(gx, gy, g.w, g.h);
        ctx.fillStyle = theme.mover;
        ctx.fillRect(gx + 3, gy + 5, g.w - 6, g.h - 5);
        // 像素门顶小旗帜
        ctx.fillStyle = "#281E28";
        ctx.fillRect(gx + 10, gy - 8, 2, 7);
        ctx.fillStyle = "#FF4D6D";
        ctx.fillRect(gx + 12, gy - 8, 6, 4);

        // 5. 像素砖块与锯齿草皮平台
        activeLevel.platforms.forEach((pl) => {
            const px = Math.round(pl.x), py = Math.round(pl.y), pw = Math.round(pl.w), ph = Math.round(pl.h);
            ctx.fillStyle = "#281E28";
            ctx.fillRect(px - 1, py - 1, pw + 2, ph + 2);

            ctx.fillStyle = theme.brick;
            ctx.fillRect(px, py, pw, ph);

            // 像素砖缝点阵
            ctx.fillStyle = theme.brickDark;
            for (let by = py + 5; by < py + ph; by += 6) {
                ctx.fillRect(px, by, pw, 1);
                const offset = ((by - py) % 12 === 5) ? 0 : 4;
                for (let bx = px + offset; bx < px + pw; bx += 8) {
                    ctx.fillRect(bx, by - 5, 1, 5);
                }
            }

            // 顶部马卡龙像素草皮层 + 锯齿像素草穗
            ctx.fillStyle = theme.turf;
            ctx.fillRect(px, py, pw, 3);
            for (let tx = px + 2; tx < px + pw - 2; tx += 4) {
                ctx.fillRect(tx, py + 3, 2, 2);
            }
        });

        // 6. 像素弹簧蹦床
        (activeLevel.trampolines || []).forEach((tr) => {
            const tx = Math.round(tr.x), ty = Math.round(tr.y);
            ctx.fillStyle = "#281E28";
            ctx.fillRect(tx - 1, ty - 1, tr.w + 2, tr.h + 2);
            ctx.fillStyle = theme.tramp;
            ctx.fillRect(tx, ty, tr.w, tr.h);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(tx + 3, ty + 1, tr.w - 6, 1);
        });

        // 7. 像素移动升降台
        activeLevel.movers.forEach((mv) => {
            const mx = Math.round(mv.curX), my = Math.round(mv.curY);
            ctx.fillStyle = "#281E28";
            ctx.fillRect(mx - 1, my - 1, mv.w + 2, mv.h + 2);
            ctx.fillStyle = theme.mover;
            ctx.fillRect(mx, my, mv.w, mv.h);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(mx + 4, my + 2, mv.w - 8, 2);
        });

        // 8. 像素开关与激光门
        activeLevel.buttons.forEach((btn) => {
            const bx = Math.round(btn.x), bh = btn.pressed ? 2 : btn.h, by = Math.round(btn.y + (btn.h - bh));
            ctx.fillStyle = "#281E28";
            ctx.fillRect(bx - 1, by - 1, btn.w + 2, bh + 2);
            ctx.fillStyle = btn.pressed ? "#52C478" : "#FF4D6D";
            ctx.fillRect(bx, by, btn.w, bh);
        });

        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            const lx = Math.round(ls.x), ly = Math.round(ls.y);
            ctx.fillStyle = "#FF4D6D";
            ctx.fillRect(lx, ly, ls.w, ls.h);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(lx + 1, ly, 2, ls.h);
        });

        // 9. 像素十字闪烁金币星
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const ix = Math.round(it.x), iy = Math.round(it.y + Math.sin(now / 200) * 2);
            ctx.fillStyle = "#281E28";
            ctx.fillRect(ix - 4, iy - 2, 8, 4);
            ctx.fillRect(ix - 2, iy - 4, 4, 8);
            ctx.fillStyle = "#FFD152";
            ctx.fillRect(ix - 3, iy - 1, 6, 2);
            ctx.fillRect(ix - 1, iy - 3, 2, 6);
        });

        // 10. 小猫像素云梯 & 像素点阵牵引绳
        if (catCloudBridge) {
            const bx = Math.round(catCloudBridge.x), by = Math.round(catCloudBridge.y);
            ctx.fillStyle = "#281E28";
            ctx.fillRect(bx - 1, by - 1, catCloudBridge.w + 2, catCloudBridge.h + 2);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(bx, by, catCloudBridge.w, catCloudBridge.h);
        }

        // 像素点阵共生虚线 (Bresenham 风格阶梯像素点)
        ctx.fillStyle = tetherTimer > 0 ? "#FF4D6D" : "rgba(40, 30, 40, 0.35)";
        const x1 = p1.x + 9, y1 = p1.y + 9, x2 = p2.x + 9, y2 = p2.y + 9;
        for (let step = 1; step < 12; step += 2) {
            const t = step / 12;
            const px = Math.round(x1 + (x2 - x1) * t);
            const py = Math.round(y1 + (y2 - y1) * t);
            ctx.fillRect(px, py, 2, 2);
        }
        if (tetherTimer > 0) tetherTimer--;

        // 11. 绘制 20×19 星露谷级多层阴影像素小猫 (P1) 与 像素修勾 (P2)！
        drawTruePixelPet(ctx, p1.x, p1.y, true, save.outfitIdx || 0, p1.vx, p1.grounded, save.catName || "咪咪", role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawTruePixelPet(ctx, p2.x, p2.y, false, save.outfitIdx || 0, p2.vx, p2.grounded, save.dogName || "汪汪", role === "P2", p2.bubbleText, p2.bubbleUntil);

        // 12. 绘制角色头顶名字与头顶实时聊天气泡
        const drawOverlayTag = (pet, nameStr, isMine, isCat) => {
            const cx = Math.round(pet.x + 10);
            const topY = Math.round(pet.y - 3);
            ctx.font = "900 6px monospace";
            ctx.textAlign = "center";
            ctx.fillStyle = isMine ? "#281E28" : "rgba(40,30,40,0.6)";
            ctx.fillText(isMine ? `▼${nameStr}` : nameStr, cx, topY);

            if (pet.bubbleText && now < pet.bubbleUntil) {
                const msg = pet.bubbleText.slice(0, 14);
                const bw = Math.max(26, msg.length * 6 + 8);
                const bx = Math.max(2, Math.min(NATIVE_W - bw - 2, cx - Math.floor(bw / 2)));
                const by = topY - 14;
                ctx.fillStyle = "#281E28";
                ctx.fillRect(bx - 1, by - 1, bw + 2, 11);
                ctx.fillStyle = isCat ? "#FFFFFF" : "#281E28";
                ctx.fillRect(bx, by, bw, 9);
                ctx.fillStyle = isCat ? "#281E28" : "#FFFFFF";
                ctx.fillText(msg, bx + Math.floor(bw / 2), by + 7);
            }
        };
        drawOverlayTag(p1, save.catName || "咪咪", role === "P1", true);
        drawOverlayTag(p2, save.dogName || "汪汪", role === "P2", false);

        win.__smtIttLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：全屏 UI + 100% 真实打字输入聊天窗 (横屏/竖屏均可自由打字！)
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("cd10-lv-title");
        const coinEl = doc.getElementById("cd10-coin-txt");
        const roleEl = doc.getElementById("cd10-role-txt");
        const skillEl = doc.getElementById("cd10-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控:${s.catName || "咪咪"} (切${s.dogName || "汪汪"})`
                : `操控:${s.dogName || "汪汪"} (切${s.catName || "咪咪"})`;
        }
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    function openAllInOneMenu(defaultTab = "hub") {
        const backdrop = doc.getElementById("cd10-modal-backdrop");
        const sheet = doc.getElementById("cd10-modal-sheet");
        if (!backdrop || !sheet) return;
        const s = loadSave();

        if (defaultTab === "shop") {
            const curPreviewUrl = getOutfitPreviewDataUrl(s.outfitIdx || 0);
            const curOutfitName = (OUTFIT_SHOP[s.outfitIdx || 0] || OUTFIT_SHOP[0]).name;

            const shopCards = OUTFIT_SHOP.map((it, idx) => {
                const owned = s.ownedOutfits.includes(it.id);
                const eq = s.outfitIdx === idx;
                const pvUrl = getOutfitPreviewDataUrl(idx);
                return `
                    <div data-buyidx="${idx}" style="background:${eq ? "#281E28" : "#F7F8FA"};color:${eq ? "#FFFFFF" : "#281E28"};border:2px solid #281E28;border-radius:6px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="background:#FFFFFF;border:2px solid #281E28;border-radius:4px;padding:4px;flex-shrink:0;">
                                <img src="${pvUrl}" style="width:76px;height:38px;object-fit:contain;image-rendering:pixelated;display:block;" />
                            </div>
                            <div>
                                <div style="font-size:12px;font-weight:900;">${it.name}</div>
                                <div style="font-size:10px;opacity:0.8;margin-top:2px;">${it.desc}</div>
                            </div>
                        </div>
                        <span class="cd10-pxbtn ${eq ? "" : "dark"}" style="flex-shrink:0;">${eq ? "穿戴中" : (owned ? "换上" : `${it.price}G`)}</span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #281E28;padding-bottom:8px;">
                    <span class="cd10-pxbtn" id="cd10-back-hub">‹ 返回菜单</span>
                    <span style="font-size:13.5px;font-weight:900;">像素萌宠时装店</span>
                    <span class="cd10-pxbtn" id="cd10-free-coin">+100G (${s.coins}G)</span>
                </div>

                <div style="background:#FFEBF0;border:2px solid #281E28;border-radius:6px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <img src="${curPreviewUrl}" style="width:96px;height:48px;object-fit:contain;image-rendering:pixelated;background:#FFFFFF;border:2px solid #281E28;padding:4px;" />
                        <div>
                            <div style="font-size:12px;font-weight:900;">${s.catName} & ${s.dogName}</div>
                            <div style="font-size:10px;margin-top:2px;">当前：${curOutfitName}</div>
                        </div>
                    </div>
                    <span class="cd10-pxbtn dark" id="cd10-close-top">关闭 ✕</span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">${shopCards}</div>
            `;
            backdrop.classList.add("open");

            doc.getElementById("cd10-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd10-close-top").onclick = () => backdrop.classList.remove("open");
            doc.getElementById("cd10-free-coin").onclick = () => {
                const cur = loadSave(); cur.coins += 100; saveGame(cur);
                refreshHudText(); openAllInOneMenu("shop");
            };
            sheet.querySelectorAll("[data-buyidx]").forEach((card) => {
                card.onclick = () => {
                    const idx = Number(card.getAttribute("data-buyidx"));
                    const item = OUTFIT_SHOP[idx];
                    const cur = loadSave();
                    if (cur.ownedOutfits.includes(item.id)) {
                        cur.outfitIdx = idx; saveGame(cur);
                    } else {
                        if (cur.coins < item.price) { showToast(`金币不足，还差 ${item.price - cur.coins}G`); return; }
                        cur.coins -= item.price;
                        cur.ownedOutfits.push(item.id);
                        cur.outfitIdx = idx;
                        saveGame(cur);
                    }
                    publish({ type: "JOIN", catName: cur.catName, dogName: cur.dogName, role: cur.myRole, outfitIdx: cur.outfitIdx, levelIdx: curLevelIdx });
                    refreshHudText();
                    openAllInOneMenu("shop");
                };
            });
            return;
        }

        if (defaultTab === "codex") {
            const starCount = Object.keys(s.collectedStars || {}).length;
            const lvHtml = LEVELS.map((lv, idx) => {
                const hasStar = s.collectedStars?.[idx];
                const isCur = curLevelIdx === idx;
                const th = LEVEL_THEMES[idx % LEVEL_THEMES.length];
                return `
                    <div data-picklv="${idx}" style="background:${isCur ? "#281E28" : th.bg};color:${isCur ? "#FFFFFF" : "#281E28"};border:2px solid #281E28;border-radius:6px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <div>
                            <div style="font-size:11.5px;font-weight:900;">${lv.name}</div>
                            <div style="font-size:9.5px;opacity:0.8;margin-top:2px;">${lv.sub}</div>
                        </div>
                        <span style="font-size:10.5px;font-weight:900;">${hasStar ? "★已收集" : "进入›"}</span>
                    </div>
                `;
            }).join("");

            const codexHtml = CODEX_LIST.map((item, idx) => {
                const unlocked = starCount >= item.req || (s.clearedLevels || []).includes(idx + 1);
                return `
                    <div style="background:#F7F8FA;border:2px solid #281E28;border-radius:6px;padding:8px 10px;display:flex;align-items:center;gap:8px;opacity:${unlocked ? "1" : "0.45"};">
                        <div style="width:28px;height:28px;background:#FFD152;border:2px solid #281E28;display:flex;align-items:center;justify-content:center;font-weight:900;">
                            ${unlocked ? "★" : "🔒"}
                        </div>
                        <div>
                            <div style="font-size:11.5px;font-weight:900;">${item.name}</div>
                            <div style="font-size:9.5px;color:#555;margin-top:2px;">${item.desc}</div>
                        </div>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #281E28;padding-bottom:8px;">
                    <span class="cd10-pxbtn" id="cd10-back-hub">‹ 返回菜单</span>
                    <span style="font-size:13px;font-weight:900;">10彩像素选关 & 图鉴 (${starCount}/10)</span>
                    <span class="cd10-pxbtn dark" id="cd10-close-codex">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;">${lvHtml}</div>
                <div style="font-size:11.5px;font-weight:900;margin-top:4px;">像素卡带纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;">${codexHtml}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("cd10-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd10-close-codex").onclick = () => backdrop.classList.remove("open");
            sheet.querySelectorAll("[data-picklv]").forEach((row) => {
                row.onclick = () => {
                    initLevel(Number(row.getAttribute("data-picklv")), true);
                    backdrop.classList.remove("open");
                };
            });
            return;
        }

        const curPv = getOutfitPreviewDataUrl(s.outfitIdx || 0);
        sheet.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #281E28;padding-bottom:8px;">
                <span style="font-size:14px;font-weight:900;">PIXEL CO-OP · 菜单与角色取名</span>
                <span class="cd10-pxbtn dark" id="cd10-close-modal">返回游戏 ✕</span>
            </div>

            <div style="background:#FFEBF0;border:2px solid #281E28;border-radius:6px;padding:10px;display:flex;align-items:center;gap:10px;">
                <img src="${curPv}" style="width:96px;height:48px;object-fit:contain;image-rendering:pixelated;background:#FFFFFF;border:2px solid #281E28;padding:4px;flex-shrink:0;" />
                <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11px;font-weight:900;min-width:52px;">小猫名字</span>
                        <input type="text" id="cd10-inp-catname" value="${(s.catName || "咪咪").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:26px;background:#FFFFFF;border:2px solid #281E28;padding:0 6px;font-size:11.5px;font-weight:800;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11px;font-weight:900;min-width:52px;">小狗名字</span>
                        <input type="text" id="cd10-inp-dogname" value="${(s.dogName || "汪汪").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:26px;background:#FFFFFF;border:2px solid #281E28;padding:0 6px;font-size:11.5px;font-weight:800;outline:none;user-select:text;-webkit-user-select:text;" />
                    </div>
                </div>
                <span class="cd10-pxbtn dark" id="cd10-save-names">保存</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                <div id="cd10-m-shop" style="background:#EBFBEE;border:2px solid #281E28;border-radius:6px;padding:12px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:900;">像素时装商店</div>
                    <div style="font-size:10px;margin-top:3px;">当前金币: ${s.coins}G · 实时预览</div>
                </div>
                <div id="cd10-m-codex" style="background:#EBF6FF;border:2px solid #281E28;border-radius:6px;padding:12px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:900;">10彩关卡 & 图鉴</div>
                    <div style="font-size:10px;margin-top:3px;">每关不同马卡龙像素色</div>
                </div>
                <div id="cd10-m-orient" style="background:#FFF4E6;border:2px solid #281E28;border-radius:6px;padding:12px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:900;">切换横屏 / 竖屏</div>
                    <div style="font-size:10px;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="cd10-m-room" style="background:#F5EEFF;border:2px solid #281E28;border-radius:6px;padding:12px;cursor:pointer;">
                    <div style="font-size:12.5px;font-weight:900;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10px;margin-top:3px;">${friendOnline ? "已连线同屏中" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <button type="button" id="cd10-bot-close" style="height:36px;width:100%;background:#281E28;color:#FFFFFF;border:none;border-radius:4px;font-size:12.5px;font-weight:900;cursor:pointer;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("cd10-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("cd10-bot-close").onclick = () => backdrop.classList.remove("open");

        doc.getElementById("cd10-save-names").onclick = () => {
            const cn = (doc.getElementById("cd10-inp-catname")?.value || "咪咪").trim() || "咪咪";
            const dn = (doc.getElementById("cd10-inp-dogname")?.value || "汪汪").trim() || "汪汪";
            const cur = loadSave();
            cur.catName = cn; cur.dogName = dn;
            saveGame(cur);
            publish({ type: "RENAME", catName: cn, dogName: dn });
            refreshHudText();
            showToast(`已保存名字：${cn} & ${dn}`);
        };

        doc.getElementById("cd10-m-shop").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd10-m-codex").onclick = () => openAllInOneMenu("codex");
        doc.getElementById("cd10-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshHudText();
        };
        doc.getElementById("cd10-m-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", s.roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                backdrop.classList.remove("open");
                showToast(`已切换至房间 #${r.trim()}`);
            }
        };
    }

    function renderApp() {
        const s = loadSave();
        if (!activeLevel) initLevel(s.levelIdx || 0, false);

        overlay.innerHTML = `
            <canvas id="cd10-cvs" width="320" height="180"></canvas>

            <div class="cd10-top-hud">
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="cd10-pxbtn" id="cd10-btn-exit">‹ 退出</span>
                    <span id="cd10-lv-title" style="font-size:12px;font-weight:900;background:rgba(255,255,255,0.9);border:2px solid #281E28;padding:3px 8px;border-radius:4px;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="cd10-pxbtn" id="cd10-btn-shop-quick">★ <span id="cd10-coin-txt">${s.coins}</span>G</span>
                    <span class="cd10-pxbtn dark" id="cd10-btn-menu">≡ 菜单</span>
                </div>
            </div>

            <!-- 💬 右下角真实打字聊天窗：无论是横屏还是竖屏，点开都能直接在输入框里真实打字！底下还附带顺向快捷词条！ -->
            <div class="cd10-chat-hud collapsed" id="cd10-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="cd10-toggle-chat">
                    <span style="font-size:10.5px;font-weight:900;">💬 局内打字聊天</span>
                    <span id="cd10-chat-fold-txt" style="font-size:10px;font-weight:800;margin-left:6px;">点此打字</span>
                </div>
                <div class="cd10-chat-body" style="display:flex;flex-direction:column;gap:6px;">
                    <div class="cd10-chat-list" id="cd10-chat-list"></div>
                    <!-- 真实自由打字输入框（绝不屏蔽！随时唤起键盘真实输入任何文字！） -->
                    <div style="display:flex;align-items:center;gap:4px;">
                        <input type="text" class="cd10-chat-inp" id="cd10-chat-inp" placeholder="点此输入任意文字发送…" />
                        <span class="cd10-pxbtn dark" id="cd10-chat-send" style="height:28px!important;padding:0 10px!important;">发送</span>
                    </div>
                    <!-- 顺向常用词点选辅助栏（点一下会直接追加到上面的输入框里，也可一键发！） -->
                    <div style="display:flex;gap:4px;flex-wrap:wrap;">
                        ${["踩开关", "拉我一下", "放云梯", "进终点", "等等我", "哈哈哈"].map((w) => `<span data-insword="${w}" style="background:#F4F5F8;border:1.5px solid #281E28;border-radius:4px;padding:2px 6px;font-size:10px;font-weight:800;cursor:pointer;">${w}</span>`).join("")}
                    </div>
                </div>
            </div>

            <div class="cd10-bottom-hud">
                <div class="cd10-pad-group">
                    <div class="cd10-key" id="cd10-k-left">◀</div>
                    <div class="cd10-key" id="cd10-k-right">▶</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd10-pxbtn dark" id="cd10-btn-role" style="height:28px!important;font-size:10.5px!important;">
                        <span id="cd10-role-txt">操控:${s.catName} (切${s.dogName})</span>
                    </span>
                    <span id="cd10-btn-reset" style="font-size:10px;font-weight:900;background:rgba(255,255,255,0.85);padding:1px 6px;border-radius:4px;cursor:pointer;">
                        ↻ 重置本关
                    </span>
                </div>

                <div class="cd10-pad-group">
                    <div class="cd10-key skill" id="cd10-k-skill">
                        <span style="font-size:13px;">★</span>
                        <span id="cd10-skill-txt" style="font-size:9.5px;font-weight:900;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd10-key" id="cd10-k-jump">
                        <span style="font-size:13px;">▲</span>
                        <span style="font-size:9.5px;font-weight:900;">跳跃</span>
                    </div>
                </div>
            </div>

            <div class="cd10-modal-backdrop" id="cd10-modal-backdrop">
                <div class="cd10-modal-sheet" id="cd10-modal-sheet"></div>
            </div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("cd10-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("cd10-btn-menu").onclick = () => openAllInOneMenu("hub");
        doc.getElementById("cd10-btn-shop-quick").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd10-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("cd10-modal-backdrop").onclick = (e) => {
            if (e.target.id === "cd10-modal-backdrop") e.currentTarget.classList.remove("open");
        };

        doc.getElementById("cd10-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        // 聊天框展开/收起 + 100% 真实打字支持！
        const chatHud = doc.getElementById("cd10-chat-hud");
        const chatInp = doc.getElementById("cd10-chat-inp");
        const foldTxt = doc.getElementById("cd10-chat-fold-txt");

        doc.getElementById("cd10-toggle-chat").onclick = () => {
            const isCol = chatHud.classList.toggle("collapsed");
            if (foldTxt) foldTxt.textContent = isCol ? "点此打字" : "收起 ✕";
            if (!isCol && chatInp) {
                setTimeout(() => chatInp.focus(), 60);
            }
        };

        const triggerChatSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
            chatHud.classList.add("collapsed");
            if (foldTxt) foldTxt.textContent = "点此打字";
        };
        doc.getElementById("cd10-chat-send").onclick = triggerChatSend;
        chatInp.onkeydown = (e) => {
            e.stopPropagation();
            if (e.key === "Enter") triggerChatSend();
        };

        // 点击下方辅助词条：直接填入真实输入框（也可继续打字修改后发送）
        overlay.querySelectorAll("[data-insword]").forEach((btn) => {
            btn.onclick = () => {
                chatInp.value += btn.getAttribute("data-insword");
                chatInp.focus();
            };
        });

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
        bindHold("cd10-k-left", "left");
        bindHold("cd10-k-right", "right");

        const jBtn = doc.getElementById("cd10-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd10-k-skill");
        sBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doPetSkill(); }, { passive: false });
        sBtn.addEventListener("mousedown", doPetSkill);
    }

    function openIttApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        overlay.classList.add("open");
        renderApp();
        syncFullscreenViewport();
    }
    win.__smtOpenIttApp = openIttApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-itt")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-itt"; tile.setAttribute("data-app", "itt");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "猫犬同行";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "픽셀 투게더";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "PIXEL";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#281E28" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"><rect x="3" y="3" width="18" height="18"/><path d="M8 10h2M14 10h2M9 15h6"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openIttApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    initLevel(loadSave().levelIdx || 0, false);
    mountDesktopIcon();
    win.__smtIttMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtIttLoop = requestAnimationFrame(renderLoop);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
// ==========================================================================
// 🐾✨ 【猫犬同行 · v10.8 黄金小巧三头身(12×15不胖不瘦) + 1080P超清锐利打字气泡与名字补丁】
// 📌 用法：直接粘贴在 ittakestwo.js 的最末尾（或替换刚才最末尾那段补丁）即可！
// 核心修复：
// 1. 【打字与名字 100% 超清锐利】：废除原本在 320×180 画布里糊成马赛克的 6px 像素字！改用原生超清矢量 DOM 图层实时跟随小猫小狗头顶，打出来的字清晰百倍！
// 2. 【角色调回「12宽×15高」黄金小巧比例】：稍微调矮、不胖不瘦，小巧玲珑的二头身萌宠比例！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_truepixel_v10";

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心1：「12宽 × 15高」黄金小巧三头身像素小猫 & 小修勾（稍微矮一点、不胖不瘦最协调！）
    // ══════════════════════════════════════════════════════════════════════════
    const PET_PAL = {
        K: "#281E28", // 深可可轮廓
        W: "#FFFFFF", // 纯白毛色
        S: "#E2E7F0", // 柔和阴影
        M: "#E0AE92", // 布偶猫浅奶咖色
        P: "#FF94B2", // 蜜桃粉耳/腮红
        D: "#F7CBA1", // 小狗奶油杏色
        E: "#CC8B5A", // 小狗焦糖垂耳
        B: "#68A2EB", // 小猫海盐蓝小背心
        R: "#FF637D", // 小狗草莓红小背心
        Y: "#FFD152", // 金铃铛/皇冠
        G: "#52C478"  // 嫩芽绿
    };

    // 🐱 P1：12宽 × 15高 黄金小巧布偶猫（尖耳 + 8格小圆脸 + 6格小巧身子 + 2格小短腿）
    constCHIBI_CAT_IDLE = [
        ".KK......KK.",
        "KMMKkkkkKMMK",
        "KMPWWWWWWPMK",
        "KMWWWWWWWWMK",
        "KWKWWWWWWKWK",
        "KWKWWWWWWKWK",
        "KWPWWWWWWPWK",
        ".KKKKKKKKKK.",
        "...KYYYYK...",
        "..KWBBBBWK..",
        "..KBBBBBBK.K",
        "...KBBBBK.KW",
        "...KWWWWKK..",
        "...KK..KK...",
        "............"
    ];

    const CHIBI_CAT_WALK = [
        ".KK......KK.",
        "KMMKkkkkKMMK",
        "KMPWWWWWWPMK",
        "KMWWWWWWWWMK",
        "KWKWWWWWWKWK",
        "KWKWWWWWWKWK",
        "KWPWWWWWWPWK",
        ".KKKKKKKKKK.",
        "...KYYYYK...",
        "..KWBBBBWK..",
        "..KBBBBBBKK.",
        "...KBBBBKWK.",
        "..KW....WK..",
        "..KK....KK..",
        "............"
    ];

    // 🐶 P2：12宽 × 15高 黄金小巧垂耳修勾（焦糖垂耳 + 奶油小圆脸 + 红色小背心 + 欢快小短腿）
    const CHIBI_DOG_IDLE = [
        "..KKKKKKKK..",
        ".KDDDDDDDDK.",
        "KEEDWWWWDEEK",
        "KEEWKKKKWEEK",
        "KEEWKKKKWEEK",
        "KEEWWWWWWEEK",
        ".KWPWWWWPWK.",
        "..KKKKKKKK..",
        "...KYYYYK...",
        "..KDRRRRDK..",
        "..KRRRRRRKK.",
        "...KRRRRKWK.",
        "...KWWWWK...",
        "...KK..KK...",
        "............"
    ];

    const CHIBI_DOG_WALK = [
        "..KKKKKKKK..",
        ".KDDDDDDDDK.",
        "KEEDWWWWDEEK",
        "KEEWKKKKWEEK",
        "KEEWKKKKWEEK",
        "KEEWWWWWWEEK",
        ".KWPWWWWPWK.",
        "..KKKKKKKK..",
        "...KYYYYK...",
        "..KDRRRRDK..",
        "..KRRRRRRK..",
        "...KRRRRK...",
        "..KW....WK..",
        "..KK....KK..",
        "............"
    ];

    function drawChibiHat(ctx, outfitId) {
        const px = (gx, gy, col) => {
            ctx.fillStyle = PET_PAL[col] || col;
            ctx.fillRect(gx, gy, 1, 1);
        };
        if (outfitId === "ribbon") {
            px(3, -1, "R"); px(4, -1, "R"); px(5, -1, "Y"); px(6, -1, "Y"); px(7, -1, "R"); px(8, -1, "R");
        } else if (outfitId === "sprout") {
            px(5, -2, "G"); px(4, -2, "G"); px(7, -2, "G"); px(6, -1, "G");
        } else if (outfitId === "berry") {
            for (let x = 3; x <= 8; x++) px(x, 0, "R");
            px(5, -1, "G"); px(6, -1, "G");
        } else if (outfitId === "scarf") {
            for (let x = 2; x <= 9; x++) px(x, 8, "R");
            px(8, 9, "R"); px(8, 10, "R");
        } else if (outfitId === "glasses") {
            for (let x = 2; x <= 4; x++) px(x, 4, "K");
            for (let x = 7; x <= 9; x++) px(x, 4, "K");
            px(5, 4, "K"); px(6, 4, "K");
        } else if (outfitId === "angel") {
            for (let x = 4; x <= 7; x++) px(x, -2, "Y");
            px(0, 9, "W"); px(11, 9, "W");
        } else if (outfitId === "crown") {
            px(3, -2, "Y"); px(5, -2, "Y"); px(6, -2, "Y"); px(8, -2, "Y");
            for (let x = 3; x <= 8; x++) px(x, -1, "Y");
        }
    }

    function renderCompactChibiAt(ctx, x, y, isCat, outfitId, isWalk, isBlink) {
        const grid = isCat
            ? (isWalk ? CHIBI_CAT_WALK : CHIBI_CAT_IDLE)
            : (isWalk ? CHIBI_DOG_WALK : CHIBI_DOG_IDLE);

        ctx.save();
        // 脚下小巧椭圆影
        ctx.fillStyle = "rgba(40, 30, 40, 0.15)";
        ctx.fillRect(Math.round(x + 5), Math.round(y + 17), 8, 2);

        // 12×15 的小巧比例，站在地面 (y+18) 上，头顶在 y+4，比之前矮了一截，玲珑可爱！
        const drawX = Math.round(x + 3);
        const drawY = Math.round(y + 4);
        ctx.translate(drawX, drawY);

        for (let r = 0; r < grid.length; r++) {
            const row = grid[r];
            for (let c = 0; c < row.length; c++) {
                let ch = row[c];
                if (ch === "." || ch === " ") continue;
                if (ch === "k") ch = "K";
                if (isBlink && (r === 3 || r === 4) && ch === "K" && c >= 2 && c <= 9) ch = "W";
                ctx.fillStyle = PET_PAL[ch] || "#FFFFFF";
                ctx.fillRect(c, r, 1, 1);
            }
        }
        drawChibiHat(ctx, outfitId);
        ctx.restore();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 💬 核心2：1080P 超清矢量头顶名字 & 打字对话气泡浮动层（彻底解决像素字模糊看不清！）
    // ══════════════════════════════════════════════════════════════════════════
    doc.getElementById("st-cd10-hdtext-css")?.remove();
    const hdCss = doc.createElement("style");
    hdCss.id = "st-cd10-hdtext-css";
    hdCss.textContent = `
        /* 超清矢量跟随层：与 320×180 画布完全同步对齐，但文字使用手机最高清视网膜字体渲染！ */
        #cd10-hd-label-layer {
            position: absolute !important;
            pointer-events: none !important;
            z-index: 15 !important;
            overflow: visible !important;
        }
        .cd10-hd-actor-tag {
            position: absolute !important;
            transform: translate(-50%, -100%) !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            gap: 3px !important;
            white-space: nowrap !important;
            will-change: left, top !important;
        }
        .cd10-hd-name {
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            font-size: 11px !important;
            font-weight: 800 !important;
            color: #281E28 !important;
            background: rgba(255, 255, 255, 0.85) !important;
            padding: 1px 6px !important;
            border-radius: 999px !important;
            border: 1.5px solid #281E28 !important;
            line-height: 1.2 !important;
        }
        .cd10-hd-bubble {
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            font-size: 12.5px !important;
            font-weight: 800 !important;
            color: #FFFFFF !important;
            background: #281E28 !important;
            border: 2px solid #FFFFFF !important;
            padding: 4px 10px !important;
            border-radius: 10px !important;
            max-width: 220px !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
            display: none;
        }
        .cd10-hd-bubble.show {
            display: block !important;
        }
    `;
    doc.head.appendChild(hdCss);

    let p1ScreenPos = { x: 20, y: 120, name: "咪咪", bubble: "" };
    let p2ScreenPos = { x: 42, y: 120, name: "汪汪", bubble: "" };

    function updateHdDomLabels() {
        const ov = doc.getElementById("st-itt-overlay");
        const cvs = doc.getElementById("cd10-cvs");
        if (!ov || !ov.classList.contains("open") || !cvs) return;

        let layer = doc.getElementById("cd10-hd-label-layer");
        if (!layer) {
            layer = doc.createElement("div");
            layer.id = "cd10-hd-label-layer";
            layer.innerHTML = `
                <div class="cd10-hd-actor-tag" id="cd10-hd-p1">
                    <div class="cd10-hd-bubble" id="cd10-hd-b1"></div>
                    <div class="cd10-hd-name" id="cd10-hd-n1">咪咪</div>
                </div>
                <div class="cd10-hd-actor-tag" id="cd10-hd-p2">
                    <div class="cd10-hd-bubble" id="cd10-hd-b2"></div>
                    <div class="cd10-hd-name" id="cd10-hd-n2">汪汪</div>
                </div>
            `;
            ov.appendChild(layer);
        }

        // 计算 320×180 画布在当前视口中的实际 object-fit: contain 矩形位置
        const boxW = ov.offsetWidth || 360;
        const boxH = ov.offsetHeight || 260;
        const scale = Math.min(boxW / 320, boxH / 180);
        const renderW = 320 * scale;
        const renderH = 180 * scale;
        const leftOff = (boxW - renderW) / 2;
        const topOff = (boxH - renderH) / 2;

        layer.style.cssText = `left:${leftOff}px!important;top:${topOff}px!important;width:${renderW}px!important;height:${renderH}px!important;`;

        const tag1 = doc.getElementById("cd10-hd-p1");
        const n1 = doc.getElementById("cd10-hd-n1");
        const b1 = doc.getElementById("cd10-hd-b1");
        if (tag1 && n1 && b1) {
            tag1.style.left = `${((p1ScreenPos.x + 9) / 320) * 100}%`;
            tag1.style.top = `${(Math.max(8, p1ScreenPos.y + 2) / 180) * 100}%`;
            n1.textContent = p1ScreenPos.name;
            if (p1ScreenPos.bubble) {
                b1.textContent = p1ScreenPos.bubble;
                b1.classList.add("show");
            } else {
                b1.classList.remove("show");
            }
        }

        const tag2 = doc.getElementById("cd10-hd-p2");
        const n2 = doc.getElementById("cd10-hd-n2");
        const b2 = doc.getElementById("cd10-hd-b2");
        if (tag2 && n2 && b2) {
            tag2.style.left = `${((p2ScreenPos.x + 9) / 320) * 100}%`;
            tag2.style.top = `${(Math.max(8, p2ScreenPos.y + 2) / 180) * 100}%`;
            n2.textContent = p2ScreenPos.name;
            if (p2ScreenPos.bubble) {
                b2.textContent = p2ScreenPos.bubble;
                b2.classList.add("show");
            } else {
                b2.classList.remove("show");
            }
        }
    }

    // 拦截旧版肥胖/竹竿像素绘制与模糊 6px 像素字，替换为「12×15 小巧三头身」+「1080P 超清 DOM 文字层」！
    const OUTFIT_IDS = ["pure", "ribbon", "sprout", "berry", "scarf", "glasses", "angel", "crown"];
    let skipCount = 0;
    let petSeq = 0;
    let lastTs = 0;
    let textCallSeq = 0;

    const origFillRect = CanvasRenderingContext2D.prototype.fillRect;
    CanvasRenderingContext2D.prototype.__slimPixelPatched = true;

    CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
        if (this.canvas && (this.canvas.id === "cd10-cvs" || this.canvas.width === 48)) {
            // 识别角色开始的脚底阴影特征
            if ((w === 16 || w === 8) && h === 2 && String(this.fillStyle).includes("0.1")) {
                const now = performance.now();
                if (now - lastTs > 8) { petSeq = 0; textCallSeq = 0; lastTs = now; }
                petSeq++;
                const isCat = (petSeq % 2 === 1);

                let outfitIdx = 0;
                try {
                    const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
                    outfitIdx = s.outfitIdx || 0;
                } catch (e) {}

                const realX = w === 16 ? x - 2 : x - 5;
                const realY = y - 17;
                if (this.canvas.id === "cd10-cvs") {
                    if (isCat) { p1ScreenPos.x = realX; p1ScreenPos.y = realY; p1ScreenPos.bubble = ""; }
                    else { p2ScreenPos.x = realX; p2ScreenPos.y = realY; p2ScreenPos.bubble = ""; }
                }

                this.__drawingChibi = true;
                const isBlink = (Date.now() + (isCat ? 0 : 800)) % 3400 > 3220;
                const isWalk = (Math.floor(Date.now() / 120) % 2 === 1) && this.canvas.id === "cd10-cvs";
                renderCompactChibiAt(this, realX, realY, isCat, OUTFIT_IDS[outfitIdx % OUTFIT_IDS.length], isWalk, isBlink);
                this.__drawingChibi = false;

                skipCount = 300;
                return;
            }

            if (skipCount > 0 && !this.__drawingChibi) {
                if (w > 3 || h > 3) {
                    skipCount = 0;
                    // 屏蔽旧版在低分辨率画布上画的粗糙气泡黑块
                    if (h === 11 || h === 9) return;
                } else {
                    skipCount--;
                    return;
                }
            }
        }
        return origFillRect.call(this, x, y, w, h);
    };

    // 拦截画布上模糊不清的 6px fillText，转交 1080P 超清 DOM 标签层显示！
    if (!CanvasRenderingContext2D.prototype.__hdTextPatched) {
        CanvasRenderingContext2D.prototype.__hdTextPatched = true;
        const origFillText = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (txt, x, y, ...rest) {
            if (this.canvas && this.canvas.id === "cd10-cvs") {
                const str = String(txt || "");
                // 根据 x 坐标判断这行字属于 P1 还是 P2
                const dist1 = Math.abs(x - (p1ScreenPos.x + 10));
                const dist2 = Math.abs(x - (p2ScreenPos.x + 10));
                const target = dist1 <= dist2 ? p1ScreenPos : p2ScreenPos;

                if (y >= target.y - 5) {
                    target.name = str;
                } else {
                    target.bubble = str;
                }
                updateHdDomLabels();
                return; // 不在 320×180 画布上画糊字！
            }
            return origFillText.call(this, txt, x, y, ...rest);
        };
    }
})();
