// ==========================================================================
// 👾🌈💬 【Sumoul 独立联机大作：《猫犬同行 v9.5 · 16-Bit 全彩像素真实打字完整版》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可（无需任何额外补丁）！
// 核心升级：
// 1. 【100% 真实自由打字聊天】：彻底解除横屏输入拦截！右下角聊天框随时可唤起手机输入法自由打字，同时支持「原生弹窗打字」防止横屏键盘挤压画面！
// 2. 【正统 16×16 逐格手绘像素小猫 & 像素修勾】：双帧踏步、眨眼、8套像素配饰商店（带高清像素预览）+ 自由给猫狗取名字！
// 3. 【10大关卡 = 10套独立梦幻马卡龙像素色板】：樱花粉、薄荷绿、海盐蓝、晚霞橘、薰衣草紫等每关自动换色！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_pixel_v95";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cdv95_room_";
    const MY_CLIENT_ID = "cd95_" + Math.random().toString(36).slice(2, 8);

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
    // ✒️ 核心1：极简线性 SVG 图标库与 8 套像素风时装商店数据
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        coin: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        kbd: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    };

    const OUTFIT_SHOP = [
        { id: "pure",    name: "原味像素萌宠",   price: 0,   desc: "奶白蜜桃像素猫 × 焦糖奶油像素小狗" },
        { id: "ribbon",  name: "三丽鸥粉蝴蝶结", price: 100, desc: "头顶佩戴甜美草莓粉像素大蝴蝶结" },
        { id: "sprout",  name: "森系幸运小豆芽", price: 150, desc: "头顶长出一棵嫩绿可爱的像素小草芽" },
        { id: "berry",   name: "奶油草莓针织帽", price: 200, desc: "戴着带绿叶点缀的粉红草莓像素小帽" },
        { id: "scarf",   name: "冬日恋歌红围巾", price: 250, desc: "脖子上围着暖融融的像素小红围巾" },
        { id: "glasses", name: "电玩酷盖像素镜", price: 320, desc: "戴上8-Bit街机风炫酷黑超墨镜" },
        { id: "angel",   name: "星光天使光环",   price: 400, desc: "头顶悬浮金黄像素光环配洁白小羽翼" },
        { id: "crown",   name: "黄金像素小王冠", price: 500, desc: "加冕流光金像素王冠与绯红小披风" }
    ];

    const CODEX_LIST = [
        { id: "c1", name: "樱花初遇卡带", desc: "第 01 关纪念：在樱花粉天台升起第一座桥", req: 1 },
        { id: "c2", name: "薄荷森林徽章", desc: "第 02 关纪念：穿越抹茶绿森林的激光封锁", req: 2 },
        { id: "c3", name: "海盐冰川结晶", desc: "第 03 关纪念：踩着像素云梯跃上冰蓝高台", req: 3 },
        { id: "c4", name: "落日钟楼齿轮", desc: "第 04 关纪念：在晚霞橘钟楼顶峰重逢",     req: 4 },
        { id: "c5", name: "星夜紫晶宝石", desc: "第 05 关纪念：飞跃薰衣草梦境弹力阵",     req: 5 },
        { id: "c6", name: "柠檬汽水瓶盖", desc: "第 06 关纪念：解开元气黄回廊双重机关",   req: 6 },
        { id: "c7", name: "棉花糖浮空石", desc: "第 07 关纪念：登上马卡龙粉蓝浮空群岛",   req: 7 },
        { id: "c8", name: "焦糖曲奇铃铛", desc: "第 08 关纪念：上下层默契护送伙伴通行",   req: 8 },
        { id: "c9", name: "极光琉璃碎片", desc: "第 09 关纪念：携手攀上幻彩青星辰高塔",   req: 9 },
        { id: "c10",name: "黄金圣殿奖杯", desc: "第 10 关终极收藏：全彩像素大冒险圆满通关", req: 10 }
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
            chatLogCollapsed: false,
            chatMsgs: [{ sender: "SYS", text: "点击下方输入框可直接打字，消息会飘在角色头顶" }]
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
    // 👾 核心2：16×16 逐格手绘像素小猫 & 像素修勾点阵渲染引擎
    // ══════════════════════════════════════════════════════════════════════════
    const PIXEL_PALETTE = {
        K: "#2D232E",
        W: "#FFFFFF",
        S: "#EDF0F5",
        P: "#FF9EB5",
        C: "#E6A176",
        R: "#FF5C77",
        Y: "#FFD45B",
        G: "#58C97E",
        B: "#68B5F5"
    };

    const CAT_GRID_IDLE = [
        "..KK........KK..",
        ".KWWK......KWWK.",
        ".KWPWKkkkkKWPWK.",
        ".KWWWWWWWWWWWWK.",
        "KWWWWWWWWWWWWWWK",
        "KWWKKWWWWWWKKWWK",
        "KWWKKWWWWWWKKWWK",
        "KWPWWWWPPWWWWPWK",
        "KWWWWWWWWWWWWWWK",
        ".KkkkkkkkkkkkkK.",
        "..KWWWWWWWWWWK KK",
        ".KWWWWWWWWWWWWKWK",
        ".KWWWWWWWWWWWWKWK",
        "..KWWKWWWWKWWK.K.",
        "...KK......KK...."
    ];

    const CAT_GRID_WALK = [
        "..KK........KK..",
        ".KWWK......KWWK.",
        ".KWPWKkkkkKWPWK.",
        ".KWWWWWWWWWWWWK.",
        "KWWWWWWWWWWWWWWK",
        "KWWKKWWWWWWKKWWK",
        "KWWKKWWWWWWKKWWK",
        "KWPWWWWPPWWWWPWK",
        "KWWWWWWWWWWWWWWK",
        ".KkkkkkkkkkkkkK.",
        "..KWWWWWWWWWWK.KK",
        ".KWWWWWWWWWWWWKWK",
        ".KWWWWWWWWWWWWK..",
        ".KWWK......KWWK..",
        "..KK........KK..."
    ];

    const DOG_GRID_IDLE = [
        "....KKKKKKKK....",
        "..KKCCCCCCCCKK..",
        ".KCCWWWWWWWWCCK.",
        "KCCWWWWWWWWWWCCK",
        "KCCWWWWWWWWWWCCK",
        "KCCWWKKWWWWKKCCK",
        "KCCWWKKWWWWKKCCK",
        ".KKWPWWKKWWPWKK.",
        "..KWWWWPPWWWWK..",
        "..KkkkkkkkkkkK..",
        "..KWWWWWWWWWWK.K.",
        ".KWWWWWWWWWWWWKK.",
        ".KWWCCCCCCCCWWK..",
        "..KWWKWWWWKWWK...",
        "...KK......KK...."
    ];

    const DOG_GRID_WALK = [
        "....KKKKKKKK....",
        "..KKCCCCCCCCKK..",
        ".KCCWWWWWWWWCCK.",
        "KCCWWWWWWWWWWCCK",
        "KCCWWWWWWWWWWCCK",
        "KCCWWKKWWWWKKCCK",
        "KCCWWKKWWWWKKCCK",
        ".KKWPWWKKWWPWKK.",
        "..KWWWWPPWWWWK..",
        "..KkkkkkkkkkkK..",
        "..KWWWWWWWWWWKK..",
        ".KWWWWWWWWWWWWK..",
        ".KWWCCCCCCCCWWK..",
        ".KWWK......KWWK..",
        "..KK........KK..."
    ];

    function drawPixelAccessory(ctx, pxSize, outfitId) {
        const p = (gx, gy, colKey) => {
            ctx.fillStyle = PIXEL_PALETTE[colKey] || colKey;
            ctx.fillRect(gx * pxSize, gy * pxSize, pxSize, pxSize);
        };

        if (outfitId === "ribbon") {
            p(5, -1, "K"); p(6, -1, "R"); p(7, -1, "K"); p(8, -1, "K"); p(9, -1, "R"); p(10, -1, "K");
            p(5, 0, "R"); p(6, 0, "R"); p(7, 0, "Y"); p(8, 0, "Y"); p(9, 0, "R"); p(10, 0, "R");
            p(6, 1, "R"); p(9, 1, "R");
        } else if (outfitId === "sprout") {
            p(7, -3, "G"); p(6, -3, "G"); p(9, -3, "G"); p(10, -3, "G");
            p(8, -2, "G"); p(8, -1, "G"); p(8, 0, "K");
        } else if (outfitId === "berry") {
            for (let x = 4; x <= 11; x++) { p(x, 0, "R"); p(x, 1, "R"); }
            p(7, -1, "G"); p(8, -1, "G"); p(5, 1, "W"); p(9, 1, "W");
        } else if (outfitId === "scarf") {
            for (let x = 3; x <= 12; x++) { p(x, 9, "R"); p(x, 10, "R"); }
            p(10, 11, "R"); p(11, 11, "R"); p(10, 12, "R");
        } else if (outfitId === "glasses") {
            for (let x = 2; x <= 6; x++) { p(x, 5, "K"); p(x, 6, "K"); }
            for (let x = 9; x <= 13; x++) { p(x, 5, "K"); p(x, 6, "K"); }
            p(7, 5, "K"); p(8, 5, "K");
            p(3, 5, "W"); p(10, 5, "W");
        } else if (outfitId === "angel") {
            for (let x = 5; x <= 10; x++) p(x, -2, "Y");
            p(-1, 10, "W"); p(-2, 10, "W"); p(-1, 11, "W");
            p(16, 10, "W"); p(17, 10, "W"); p(16, 11, "W");
        } else if (outfitId === "crown") {
            p(5, -2, "Y"); p(7, -2, "Y"); p(8, -2, "Y"); p(10, -2, "Y");
            for (let x = 5; x <= 10; x++) { p(x, -1, "Y"); p(x, 0, "Y"); }
            p(7, -1, "R"); p(8, -1, "R");
            p(1, 10, "R"); p(1, 11, "R"); p(1, 12, "R");
            p(14, 10, "R"); p(14, 11, "R"); p(14, 12, "R");
        }
    }

    function drawPixelPetActor(ctx, x, y, w, h, isCat, outfitIdx, vx, grounded, customName, isMine, bubbleText, bubbleUntil) {
        const of = OUTFIT_SHOP[outfitIdx % OUTFIT_SHOP.length] || OUTFIT_SHOP[0];
        const now = Date.now();
        const isMoving = Math.abs(vx) > 0.22;
        const useWalkFrame = isMoving && (Math.floor(now / 110) % 2 === 1);
        const isBlink = (now + (isCat ? 0 : 800)) % 3400 > 3220;
        const flipLeft = vx < -0.2;

        const grid = isCat
            ? (useWalkFrame ? CAT_GRID_WALK : CAT_GRID_IDLE)
            : (useWalkFrame ? DOG_GRID_WALK : DOG_GRID_IDLE);

        const pxSize = 2.4;
        const spriteW = 16 * pxSize;
        const spriteH = 15 * pxSize;
        const cx = x + w / 2;
        const botY = y + h;

        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fillRect(Math.round(cx - 14), Math.round(botY - 2), 28, 4);

        ctx.translate(Math.round(cx), Math.round(botY - spriteH));
        if (flipLeft) {
            ctx.scale(-1, 1);
        }
        ctx.translate(-Math.round(spriteW / 2), 0);

        for (let r = 0; r < grid.length; r++) {
            const rowStr = grid[r];
            for (let c = 0; c < rowStr.length; c++) {
                let ch = rowStr[c];
                if (ch === "." || ch === " ") continue;
                if (ch === "k") ch = "K";
                if (isBlink && r === 5 && ch === "K" && c >= 3 && c <= 12) {
                    ch = "W";
                }
                ctx.fillStyle = PIXEL_PALETTE[ch] || "#FFFFFF";
                ctx.fillRect(c * pxSize, r * pxSize, pxSize + 0.15, pxSize + 0.15);
            }
        }

        if (!isBlink) {
            ctx.fillStyle = "#FFFFFF";
            if (isCat) {
                ctx.fillRect(3 * pxSize, 5 * pxSize, pxSize, pxSize);
                ctx.fillRect(11 * pxSize, 5 * pxSize, pxSize, pxSize);
            } else {
                ctx.fillRect(5 * pxSize, 5 * pxSize, pxSize, pxSize);
                ctx.fillRect(11 * pxSize, 5 * pxSize, pxSize, pxSize);
            }
        }

        ctx.fillStyle = PIXEL_PALETTE.Y;
        ctx.fillRect(7 * pxSize, 9 * pxSize, pxSize * 2, pxSize * 1.5);

        drawPixelAccessory(ctx, pxSize, of.id);
        ctx.restore();

        ctx.save();
        if (customName) {
            ctx.font = "800 10.5px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = isMine ? "#2D232E" : "rgba(45, 35, 46, 0.65)";
            ctx.fillText(isMine ? `▼ ${customName}` : customName, cx, botY - spriteH - 10);
        }

        if (bubbleText && now < bubbleUntil) {
            ctx.font = "800 11.5px -apple-system, sans-serif";
            const tw = Math.min(240, Math.max(52, ctx.measureText(bubbleText).width + 20));
            const bx = Math.round(Math.max(8, Math.min(1000 - tw - 8, cx - tw / 2)));
            const by = Math.round(botY - spriteH - 38);

            ctx.fillStyle = "#2D232E";
            ctx.fillRect(bx - 2, by - 2, tw + 4, 26);
            ctx.fillStyle = isCat ? "#FFFFFF" : "#2D232E";
            ctx.fillRect(bx, by, tw, 22);

            ctx.fillStyle = isCat ? "#2D232E" : "#FFFFFF";
            ctx.textAlign = "center";
            ctx.fillText(bubbleText.slice(0, 22), bx + tw / 2, by + 15);
        }
        ctx.restore();
    }

    const previewUrlCache = {};
    function getOutfitPreviewDataUrl(outfitIdx) {
        if (previewUrlCache[outfitIdx]) return previewUrlCache[outfitIdx];
        const c = doc.createElement("canvas");
        c.width = 116;
        c.height = 60;
        const cCtx = c.getContext("2d");
        cCtx.imageSmoothingEnabled = false;
        drawPixelPetActor(cCtx, 14, 18, 30, 36, true, outfitIdx, 0, true, "", false, "", 0);
        drawPixelPetActor(cCtx, 66, 18, 30, 36, false, outfitIdx, 0, true, "", false, "", 0);
        const url = c.toDataURL();
        previewUrlCache[outfitIdx] = url;
        return url;
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🌈 核心3：10 大关卡 = 10 套截然不同的马卡龙像素主题色板
    // ══════════════════════════════════════════════════════════════════════════
    const LEVEL_THEMES = [
        { bg: "#FFF2F5", hill: "#FFE3EC", turf: "#FF9EB5", brick: "#F4C2CF", brickLine: "#D98A9E", mover: "#E06C88", tramp: "#58C97E", text: "#8C4A5E" },
        { bg: "#F2FBF6", hill: "#DDF5E7", turf: "#68D391", brick: "#D6C5B3", brickLine: "#B59E88", mover: "#48A86E", tramp: "#F6AD55", text: "#3B6E52" },
        { bg: "#F0F8FF", hill: "#DCEEFF", turf: "#76B9F0", brick: "#C6DEF5", brickLine: "#96BBE0", mover: "#4A90E2", tramp: "#FF85A2", text: "#38628C" },
        { bg: "#FFF8F0", hill: "#FDEBD3", turf: "#F6AD55", brick: "#E8C5A5", brickLine: "#C79C76", mover: "#DD6B20", tramp: "#68D391", text: "#8C522B" },
        { bg: "#F8F4FF", hill: "#EBE0FF", turf: "#B794F4", brick: "#D6C4F0", brickLine: "#AC92D4", mover: "#805AD5", tramp: "#F6E05E", text: "#553C9A" },
        { bg: "#FFFDF0", hill: "#FCF5C7", turf: "#F6CC4B", brick: "#E8D8A7", brickLine: "#C4B17A", mover: "#D69E2E", tramp: "#68D391", text: "#745B18" },
        { bg: "#F4FAFF", hill: "#FFE8F0", turf: "#FF9EB5", brick: "#C9E4FF", brickLine: "#99C2EB", mover: "#68B5F5", tramp: "#FFD45B", text: "#4A6984" },
        { bg: "#FAF5F0", hill: "#EFE4D8", turf: "#C7956D", brick: "#DEC6B0", brickLine: "#B8997E", mover: "#8C5A3C", tramp: "#68D391", text: "#5C402E" },
        { bg: "#F0FCFC", hill: "#D5F5F5", turf: "#4FD1C5", brick: "#BFE8E5", brickLine: "#8EC4C0", mover: "#319795", tramp: "#FF85A2", text: "#285E61" },
        { bg: "#FFFDF5", hill: "#FAF0CA", turf: "#ECC94B", brick: "#EAE6DF", brickLine: "#C4BEB2", mover: "#B7791F", tramp: "#FF6B8A", text: "#744210" }
    ];

    const LEVELS = [
        {
            name: "01 · 樱花初遇",
            sub: "一人踩住左侧开关升起中央像素桥，吃掉像素星(+50金币)共同进终点门",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 880, y: 184, w: 60, h: 76 },
            items: [{ x: 420, y: 360 }, { x: 640, y: 210 }],
            platforms: [{ x: 0, y: 450, w: 310, h: 90 }, { x: 530, y: 450, w: 470, h: 90 }, { x: 700, y: 260, w: 260, h: 24 }],
            trampolines: [{ x: 580, y: 436, w: 64, h: 14, power: -13.8 }],
            buttons: [{ id: "b1", x: 210, y: 440, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 320, y: 515, w: 200, h: 20, offX: 320, offY: 515, onX: 320, onY: 450, curX: 320, curY: 515 }],
            lasers: []
        },
        {
            name: "02 · 薄荷森林",
            sub: "踩弹力菇跳上二层踩住开关关闭激光墙，解救下层伙伴",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 880, y: 374, w: 60, h: 76 },
            items: [{ x: 330, y: 170 }, { x: 720, y: 390 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 220, y: 230, w: 380, h: 24 }],
            trampolines: [{ x: 130, y: 436, w: 64, h: 14, power: -14.2 }],
            buttons: [{ id: "b1", x: 480, y: 220, w: 50, h: 10, targetId: "l1" }],
            movers: [],
            lasers: [{ id: "l1", x: 560, y: 254, w: 12, h: 196, activeWhenUnpressed: true }]
        },
        {
            name: "03 · 海盐冰川",
            sub: "小猫按技能键生成像素云梯，两人交替踩开关升起冰川升降台",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 860, y: 94, w: 60, h: 76 },
            items: [{ x: 460, y: 270 }, { x: 760, y: 110 }],
            platforms: [{ x: 0, y: 450, w: 340, h: 90 }, { x: 450, y: 330, w: 280, h: 24 }, { x: 740, y: 170, w: 240, h: 24 }],
            trampolines: [],
            buttons: [{ id: "b1", x: 240, y: 440, w: 50, h: 10, targetId: "m1" }, { id: "b2", x: 640, y: 320, w: 50, h: 10, targetId: "m2" }],
            movers: [
                { id: "m1", x: 350, y: 450, w: 90, h: 20, offX: 350, offY: 450, onX: 350, onY: 330, curX: 350, curY: 450 },
                { id: "m2", x: 640, y: 450, w: 90, h: 20, offX: 640, offY: 450, onX: 640, onY: 170, curX: 640, curY: 450 }
            ],
            lasers: []
        },
        {
            name: "04 · 落日钟楼",
            sub: "左右分头攀登晚霞钟楼，左侧伙伴踩下开关为右侧升起登顶云梯",
            spawnP1: { x: 440, y: 390 }, spawnP2: { x: 510, y: 390 },
            goal: { x: 470, y: 74, w: 60, h: 76 },
            items: [{ x: 100, y: 260 }, { x: 880, y: 260 }],
            platforms: [{ x: 260, y: 450, w: 480, h: 90 }, { x: 40, y: 320, w: 220, h: 24 }, { x: 740, y: 320, w: 220, h: 24 }, { x: 360, y: 150, w: 280, h: 24 }],
            trampolines: [{ x: 280, y: 436, w: 60, h: 14, power: -13.5 }, { x: 660, y: 436, w: 60, h: 14, power: -13.5 }],
            buttons: [{ id: "b1", x: 80, y: 310, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 645, y: 320, w: 90, h: 20, offX: 645, offY: 320, onX: 645, onY: 150, curX: 645, curY: 320 }],
            lasers: []
        },
        {
            name: "05 · 薰衣草梦境",
            sub: "连续借助空中弹力垫跨越深渊，落后时可用小狗的牵引技能拉回同伴",
            spawnP1: { x: 50, y: 300 }, spawnP2: { x: 100, y: 300 },
            goal: { x: 880, y: 144, w: 60, h: 76 },
            items: [{ x: 340, y: 180 }, { x: 600, y: 140 }],
            platforms: [{ x: 0, y: 370, w: 200, h: 170 }, { x: 280, y: 430, w: 120, h: 24 }, { x: 520, y: 380, w: 120, h: 24 }, { x: 760, y: 220, w: 240, h: 24 }],
            trampolines: [{ x: 310, y: 416, w: 64, h: 14, power: -14.5 }, { x: 550, y: 366, w: 64, h: 14, power: -15.2 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "06 · 柠檬汽水回廊",
            sub: "两道激光交替封锁，上下双层配合开启通路",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 880, y: 374, w: 60, h: 76 },
            items: [{ x: 460, y: 390 }, { x: 680, y: 200 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 560, y: 260, w: 260, h: 24 }],
            trampolines: [{ x: 460, y: 436, w: 60, h: 14, power: -14.0 }],
            buttons: [{ id: "b1", x: 200, y: 440, w: 50, h: 10, targetId: "l1" }, { id: "b2", x: 660, y: 250, w: 50, h: 10, targetId: "l2" }],
            movers: [],
            lasers: [{ id: "l1", x: 340, y: 260, w: 12, h: 190, activeWhenUnpressed: true }, { id: "l2", x: 760, y: 284, w: 12, h: 166, activeWhenUnpressed: true }]
        },
        {
            name: "07 · 云端棉花糖",
            sub: "利用小猫的像素云梯与小狗的二段跳攀登四座马卡龙浮空岛",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 860, y: 74, w: 60, h: 76 },
            items: [{ x: 350, y: 310 }, { x: 620, y: 190 }],
            platforms: [{ x: 0, y: 450, w: 240, h: 90 }, { x: 300, y: 360, w: 160, h: 24 }, { x: 540, y: 250, w: 160, h: 24 }, { x: 760, y: 150, w: 220, h: 24 }],
            trampolines: [], buttons: [], movers: [], lasers: []
        },
        {
            name: "08 · 焦糖曲奇屋",
            sub: "下层伙伴踩住中央开关升起长桥，护送上层伙伴通行",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 880, y: 134, w: 60, h: 76 },
            items: [{ x: 500, y: 150 }, { x: 500, y: 390 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 180, y: 210, w: 200, h: 24 }, { x: 680, y: 210, w: 300, h: 24 }],
            trampolines: [{ x: 90, y: 436, w: 60, h: 14, power: -14.8 }],
            buttons: [{ id: "b1", x: 480, y: 440, w: 60, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 390, y: 360, w: 260, h: 20, offX: 390, offY: 360, onX: 390, onY: 210, curX: 390, curY: 360 }],
            lasers: []
        },
        {
            name: "09 · 极光星塔",
            sub: "借助三层交错弹力垫一路向上攀登至极光星辰塔顶",
            spawnP1: { x: 440, y: 390 }, spawnP2: { x: 500, y: 390 },
            goal: { x: 460, y: 54, w: 60, h: 76 },
            items: [{ x: 200, y: 290 }, { x: 780, y: 200 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 140, y: 340, w: 240, h: 24 }, { x: 620, y: 250, w: 240, h: 24 }, { x: 340, y: 130, w: 300, h: 24 }],
            trampolines: [{ x: 460, y: 436, w: 64, h: 14, power: -13.5 }, { x: 220, y: 326, w: 64, h: 14, power: -14.2 }, { x: 700, y: 236, w: 64, h: 14, power: -14.2 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "10 · 终章：黄金圣殿",
            sub: "综合运用像素云梯、开关、蹦床与牵引，携手踏入终章黄金圣殿",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 110, y: 390 },
            goal: { x: 880, y: 84, w: 64, h: 80 },
            items: [{ x: 420, y: 220 }, { x: 720, y: 100 }],
            platforms: [{ x: 0, y: 450, w: 300, h: 90 }, { x: 360, y: 340, w: 220, h: 24 }, { x: 660, y: 164, w: 320, h: 24 }],
            trampolines: [{ x: 440, y: 326, w: 64, h: 14, power: -15.0 }],
            buttons: [{ id: "b1", x: 200, y: 440, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 260, y: 450, w: 90, h: 20, offX: 260, offY: 450, onX: 260, onY: 340, curX: 260, curY: 450 }],
            lasers: []
        }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 👾 核心4：16-Bit 像素街机风全屏 UI + 100% 真实打字聊天窗
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes cd95Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", monospace !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-itt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #2D232E !important; color: #FFFFFF !important;
            border: 2px solid #FFFFFF !important; border-radius: 10px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 800 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: cd95Fade 0.16s ease forwards !important; }

        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #FFF2F5 !important; color: #2D232E !important;
            display: none; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: block !important; }

        #st-itt-overlay canvas#cd95-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            image-rendering: pixelated !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部安全区悬浮栏 */
        #st-itt-overlay .cd95-top-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd95-top-hud { top: 12px !important; left: 20px !important; right: 20px !important; }
        #st-itt-overlay .cd95-top-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd95-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 10px !important;
            background: rgba(255, 255, 255, 0.94) !important;
            border: 2px solid #2D232E !important; color: #2D232E !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd95-pill.dark {
            background: #2D232E !important; color: #FFFFFF !important; border-color: #2D232E !important;
        }
        #st-itt-overlay .cd95-pill:active { transform: scale(0.95) !important; }

        /* 💬 右下角真实打字消息小窗（支持一键收起为迷你胶囊 + 支持直接唤起输入法真实打字 + 支持原生弹窗打字！） */
        #st-itt-overlay .cd95-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(68px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 30 !important; width: min(62vw, 248px) !important;
            background: rgba(255, 255, 255, 0.95) !important;
            border: 2px solid #2D232E !important; border-radius: 14px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-itt-overlay.is-land .cd95-chat-hud { bottom: 64px !important; right: 20px !important; width: 256px !important; }
        #st-itt-overlay .cd95-chat-hud.collapsed {
            width: auto !important; height: 30px !important; padding: 0 12px !important;
            border-radius: 10px !important; background: #2D232E !important;
            justify-content: center !important;
        }
        #st-itt-overlay .cd95-chat-hud.collapsed .cd95-chat-body { display: none !important; }
        #st-itt-overlay .cd95-chat-hud.collapsed #cd95-toggle-chat span { color: #FFFFFF !important; font-size: 10.5px !important; }
        #st-itt-overlay .cd95-chat-list {
            max-height: 64px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important;
            font-size: 10.5px !important; line-height: 1.35 !important;
        }
        #st-itt-overlay .cd95-chat-inp-row { display: flex !important; align-items: center !important; gap: 4px !important; }
        #st-itt-overlay .cd95-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 28px !important;
            background: #F4F5F8 !important; border: 1.5px solid #2D232E !important; border-radius: 8px !important;
            padding: 0 8px !important; font-size: 11.5px !important; font-weight: 700 !important; color: #2D232E !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
            pointer-events: auto !important;
        }
        #st-itt-overlay .cd95-qtag {
            padding: 2px 6px !important; border-radius: 6px !important;
            background: #F4F5F8 !important; border: 1px solid #D1D6DB !important;
            font-size: 9.5px !important; font-weight: 700 !important; color: #2D232E !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd95-qtag:active { background: #2D232E !important; color: #FFFFFF !important; }

        /* 底部像素掌机按键 */
        #st-itt-overlay .cd95-bottom-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            bottom: max(14px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd95-bottom-hud { bottom: 12px !important; left: 20px !important; right: 20px !important; }
        #st-itt-overlay .cd95-bottom-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd95-pad-group { display: flex !important; align-items: center !important; gap: 10px !important; }
        #st-itt-overlay .cd95-key {
            width: 56px !important; height: 50px !important; border-radius: 14px !important;
            background: rgba(255, 255, 255, 0.94) !important;
            border: 2.2px solid #2D232E !important; color: #2D232E !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd95-key:active, #st-itt-overlay .cd95-key.held {
            background: #2D232E !important; color: #FFFFFF !important; transform: scale(0.94) !important;
        }
        #st-itt-overlay .cd95-key.skill {
            background: #FF6B8A !important; color: #FFFFFF !important; border-color: #2D232E !important;
        }

        /* 居中安全区弹窗 */
        #st-itt-overlay .cd95-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(45, 35, 46, 0.42) !important; backdrop-filter: blur(4px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-itt-overlay.is-land .cd95-modal-backdrop { padding: 16px 28px !important; }
        #st-itt-overlay .cd95-modal-backdrop.open { display: flex !important; }

        #st-itt-overlay .cd95-modal-sheet {
            width: min(100%, 540px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 2.5px solid #2D232E !important;
            border-radius: 20px !important; padding: 16px 18px !important;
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
    // ⚙️ 核心5：全彩像素世界渲染 + 物理与联机引擎
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false;
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    let p1 = { x: 60, y: 390, vx: 0, vy: 0, w: 32, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 120, y: 390, vx: 0, vy: 0, w: 32, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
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
            overlay.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vh}px!important;height:${vw}px!important;background:${theme.bg}!important;transform-origin:top left!important;transform:rotate(90deg) translateY(-${vw}px)!important;z-index:2147483646!important;display:block!important;`;
        } else {
            overlay.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vw}px!important;height:${vh}px!important;background:${theme.bg}!important;transform:none!important;z-index:2147483646!important;display:block!important;`;
        }
    }
    win.addEventListener("resize", syncFullscreenViewport);

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + LEVELS.length) % LEVELS.length;
        const s = loadSave(); s.levelIdx = curLevelIdx; saveGame(s);

        const raw = LEVELS[curLevelIdx];
        activeLevel = JSON.parse(JSON.stringify(raw));
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 32, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 32, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };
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
        myPet.bubbleUntil = Date.now() + 5000;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", roleName: petDisplayName, text: txt });
        if (s.chatMsgs.length > 35) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", role: s.myRole, roleName: petDisplayName, text: txt });
        refreshMiniChatLogUI();
    }

    function refreshMiniChatLogUI() {
        const listEl = doc.getElementById("cd95-chat-list");
        if (!listEl) return;
        const s = loadSave();
        const recent = (s.chatMsgs || []).slice(-6);
        listEl.innerHTML = recent.map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8C6270;font-size:10px;">${m.text}</div>`;
            return `
                <div style="color:#2D232E;word-break:break-all;">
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
            if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_cd95_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
                        targetPet.bubbleUntil = Date.now() + 5000;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", roleName: data.roleName || (data.role === "P1" ? cur.catName : cur.dogName), text: data.text });
                        saveGame(cur);
                        refreshMiniChatLogUI();
                    } else if (data.type === "PULL_CAT") {
                        p1.x = data.tx; p1.y = data.ty; p1.vx = 0; p1.vy = -2;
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
            me.vy = -10.2;
            me.grounded = false;
            me.jumps++;
        }
    }

    function doPetSkill() {
        const s = loadSave();
        if (s.myRole === "P1") {
            catCloudBridge = { x: Math.round(p1.x - 36), y: Math.round(p1.y + p1.h + 2), w: 104, h: 16, timer: 480 };
            publish({ type: "STATE", p1, bridge: catCloudBridge });
            showToast(`${s.catName}技能：已唤出像素云梯`);
        } else {
            p1.x = p2.x - 28; p1.y = p2.y - 6; p1.vx = 0; p1.vy = -2;
            tetherTimer = 28;
            publish({ type: "PULL_CAT", tx: p1.x, ty: p1.y });
            showToast(`${s.dogName}技能：已将${s.catName}拉至身边`);
        }
    }

    const WORLD_W = 1000, WORLD_H = 540;

    function renderLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(renderLoop);
            return;
        }
        const cvs = doc.getElementById("cd95-cvs");
        if (!cvs || !activeLevel) {
            win.__smtIttLoop = requestAnimationFrame(renderLoop);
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
            pet.x = Math.max(6, Math.min(WORLD_W - 6 - pet.w, pet.x + pet.vx));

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
            }
        };

        stepPet(p1, role === "P1");
        stepPet(p2, role === "P2");

        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            if (rectHit(p1, { x: it.x - 14, y: it.y - 14, w: 28, h: 28 }) || rectHit(p2, { x: it.x - 14, y: it.y - 14, w: 28, h: 28 })) {
                it.collected = true;
                const cur = loadSave();
                cur.coins = (cur.coins || 0) + 50;
                cur.collectedStars = cur.collectedStars || {};
                cur.collectedStars[curLevelIdx] = true;
                saveGame(cur);
                refreshHudText();
                showToast("吃到像素星 (+50 金币)");
            }
        });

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
            showToast("通关成功 (+150 金币)，即将切换下一关主题色！");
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

        const theme = LEVEL_THEMES[curLevelIdx % LEVEL_THEMES.length] || LEVEL_THEMES[0];
        const dpr = Math.min(2, win.devicePixelRatio || 1);
        const cssW = Math.max(300, overlay.offsetWidth || 360);
        const cssH = Math.max(200, overlay.offsetHeight || 260);
        if (cvs.width !== Math.floor(cssW * dpr) || cvs.height !== Math.floor(cssH * dpr)) {
            cvs.width = Math.floor(cssW * dpr);
            cvs.height = Math.floor(cssH * dpr);
        }

        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, cssW, cssH);

        const padX = 12, padY = 50;
        const fitScale = Math.min((cssW - padX * 2) / WORLD_W, (cssH - padY * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
        ctx.strokeStyle = "#2D232E";
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, WORLD_W, WORLD_H);

        ctx.fillStyle = theme.hill;
        for (let step = 0; step < 8; step++) {
            ctx.fillRect(80 + step * 20, 380 - step * 18, 280 - step * 40, 18);
            ctx.fillRect(540 + step * 22, 360 - step * 20, 360 - step * 44, 20);
        }

        const cloudX = Math.floor((now / 65) % 1100);
        const drawPixelCloud = (cx, cy) => {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(cx, cy, 64, 16);
            ctx.fillRect(cx + 12, cy - 10, 40, 10);
        };
        drawPixelCloud((cloudX + 100) % 1100 - 60, 75);
        drawPixelCloud((cloudX + 520) % 1100 - 60, 115);
        drawPixelCloud((cloudX + 860) % 1100 - 60, 65);

        ctx.fillStyle = theme.text;
        ctx.font = "800 13px -apple-system, sans-serif";
        ctx.fillText(activeLevel.sub, 28, 34);

        const g = activeLevel.goal;
        ctx.fillStyle = "#2D232E";
        ctx.fillRect(g.x - 3, g.y - 3, g.w + 6, g.h + 6);
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#68D391" : "#FFFFFF";
        ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.fillStyle = theme.mover;
        ctx.fillRect(g.x + 10, g.y + 14, g.w - 20, g.h - 14);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 10.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText("GOAL", g.x + g.w / 2, g.y + 34);
        ctx.fillText(`${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)}/2`, g.x + g.w / 2, g.y + 52);
        ctx.textAlign = "left";

        activeLevel.platforms.forEach((pl) => {
            ctx.fillStyle = theme.brick;
            ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

            ctx.strokeStyle = theme.brickLine;
            ctx.lineWidth = 2;
            for (let by = pl.y + 12; by < pl.y + pl.h; by += 16) {
                ctx.beginPath(); ctx.moveTo(pl.x, by); ctx.lineTo(pl.x + pl.w, by); ctx.stroke();
            }
            for (let bx = pl.x + 24; bx < pl.x + pl.w; bx += 24) {
                ctx.beginPath(); ctx.moveTo(bx, pl.y + 10); ctx.lineTo(bx, pl.y + pl.h); ctx.stroke();
            }

            ctx.fillStyle = theme.turf;
            ctx.fillRect(pl.x, pl.y, pl.w, 10);
            for (let tx = pl.x + 6; tx < pl.x + pl.w - 8; tx += 16) {
                ctx.fillRect(tx, pl.y + 10, 6, 4);
            }

            ctx.strokeStyle = "#2D232E";
            ctx.lineWidth = 2.5;
            ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
        });

        (activeLevel.trampolines || []).forEach((tr) => {
            ctx.fillStyle = theme.tramp;
            ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
            ctx.strokeStyle = "#2D232E";
            ctx.lineWidth = 2.2;
            ctx.strokeRect(tr.x, tr.y, tr.w, tr.h);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(tr.x + 10, tr.y + 4, tr.w - 20, 4);
        });

        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = theme.mover;
            ctx.fillRect(mv.curX, mv.curY, mv.w, mv.h);
            ctx.strokeStyle = "#2D232E";
            ctx.lineWidth = 2.4;
            ctx.strokeRect(mv.curX, mv.curY, mv.w, mv.h);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(mv.curX + mv.w / 2 - 14, mv.curY + 6, 28, 4);
        });

        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#58C97E" : "#FF6B8A";
            const bh = btn.pressed ? 4 : btn.h;
            ctx.fillRect(btn.x, btn.y + (btn.h - bh), btn.w, bh);
            ctx.strokeStyle = "#2D232E";
            ctx.lineWidth = 2;
            ctx.strokeRect(btn.x, btn.y + (btn.h - bh), btn.w, bh);
        });

        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "#FF5C77";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(ls.x + 4, ls.y, 4, ls.h);
        });

        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const fy = Math.round(it.y + Math.sin(now / 200) * 4);
            ctx.fillStyle = "#2D232E";
            ctx.fillRect(it.x - 10, fy - 4, 20, 8);
            ctx.fillRect(it.x - 4, fy - 10, 8, 20);
            ctx.fillStyle = "#FFD45B";
            ctx.fillRect(it.x - 8, fy - 2, 16, 4);
            ctx.fillRect(it.x - 2, fy - 8, 4, 16);
        });

        if (catCloudBridge) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h);
            ctx.strokeStyle = "#2D232E";
            ctx.lineWidth = 2.4;
            ctx.strokeRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h);
        }

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.lineTo(p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherTimer > 0 ? "#FF5C77" : "rgba(45, 35, 46, 0.28)";
        ctx.lineWidth = tetherTimer > 0 ? 3 : 2;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.restore();
        if (tetherTimer > 0) tetherTimer--;

        drawPixelPetActor(ctx, p1.x, p1.y, p1.w, p1.h, true, save.outfitIdx || 0, p1.vx, p1.grounded, save.catName || "咪咪", role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawPixelPetActor(ctx, p2.x, p2.y, p2.w, p2.h, false, save.outfitIdx || 0, p2.vx, p2.grounded, save.dogName || "汪汪", role === "P2", p2.bubbleText, p2.bubbleUntil);

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：全屏界面 + 100% 真实自由打字聊天框 (不拦截任何键盘输入！)
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("cd95-lv-title");
        const coinEl = doc.getElementById("cd95-coin-txt");
        const roleEl = doc.getElementById("cd95-role-txt");
        const skillEl = doc.getElementById("cd95-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控: ${s.catName || "咪咪"} (切${s.dogName || "汪汪"})`
                : `操控: ${s.dogName || "汪汪"} (切${s.catName || "咪咪"})`;
        }
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    function openAllInOneMenu(defaultTab = "hub") {
        const backdrop = doc.getElementById("cd95-modal-backdrop");
        const sheet = doc.getElementById("cd95-modal-sheet");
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
                    <div data-buyidx="${idx}" style="background:${eq ? "#2D232E" : "#F7F8FA"};color:${eq ? "#FFFFFF" : "#2D232E"};border:2px solid #2D232E;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="background:#FFFFFF;border:1.5px solid #2D232E;border-radius:10px;padding:4px 6px;flex-shrink:0;">
                                <img src="${pvUrl}" style="width:82px;height:44px;object-fit:contain;image-rendering:pixelated;display:block;" />
                            </div>
                            <div>
                                <div style="font-size:12.5px;font-weight:800;">${it.name}</div>
                                <div style="font-size:10px;opacity:0.78;margin-top:2px;">${it.desc}</div>
                            </div>
                        </div>
                        <span class="cd95-pill ${eq ? "" : "dark"}" style="flex-shrink:0;">${eq ? "穿戴中" : (owned ? "换上" : `${it.price} 金币`)}</span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #EAECEF;padding-bottom:10px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="cd95-pill" id="cd95-back-hub">${SVG.back}<span>返回菜单</span></span>
                        <span style="font-size:14px;font-weight:800;">像素萌宠时装店</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="cd95-pill" id="cd95-free-coin">+100金币</span>
                        <span class="cd95-pill dark">${SVG.coin}<span>${s.coins}</span></span>
                    </div>
                </div>

                <div style="background:#FFF2F5;border:2px solid #2D232E;border-radius:14px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <img src="${curPreviewUrl}" style="width:110px;height:58px;object-fit:contain;image-rendering:pixelated;background:#FFFFFF;border:1.5px solid #2D232E;border-radius:10px;padding:4px 8px;" />
                        <div>
                            <div style="font-size:12.5px;font-weight:800;color:#2D232E;">${s.catName} & ${s.dogName}</div>
                            <div style="font-size:10.5px;color:#8C4A5E;margin-top:2px;">当前穿戴：${curOutfitName}</div>
                        </div>
                    </div>
                    <span class="cd95-pill" id="cd95-close-top">关闭 ✕</span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${shopCards}</div>
            `;
            backdrop.classList.add("open");

            doc.getElementById("cd95-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd95-close-top").onclick = () => backdrop.classList.remove("open");
            doc.getElementById("cd95-free-coin").onclick = () => {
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
                        if (cur.coins < item.price) { showToast(`金币不足，还差 ${item.price - cur.coins} 金币`); return; }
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
                    <div data-picklv="${idx}" style="background:${isCur ? "#2D232E" : th.bg};color:${isCur ? "#FFFFFF" : "#2D232E"};border:2px solid #2D232E;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <div>
                            <div style="font-size:12px;font-weight:800;">${lv.name}</div>
                            <div style="font-size:10px;opacity:0.8;margin-top:2px;">${lv.sub}</div>
                        </div>
                        <span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;">
                            ${hasStar ? SVG.check : ""}<span>${hasStar ? "已收集" : "进入"}</span>
                        </span>
                    </div>
                `;
            }).join("");

            const codexHtml = CODEX_LIST.map((item, idx) => {
                const unlocked = starCount >= item.req || (s.clearedLevels || []).includes(idx + 1);
                return `
                    <div style="background:#F7F8FA;border:2px solid #2D232E;border-radius:12px;padding:10px 12px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                        <div style="width:34px;height:34px;border-radius:8px;background:#FFD45B;border:1.5px solid #2D232E;display:flex;align-items:center;justify-content:center;">
                            ${unlocked ? SVG.star : SVG.lock}
                        </div>
                        <div>
                            <div style="font-size:12px;font-weight:800;">${item.name}</div>
                            <div style="font-size:10px;color:#6E7785;margin-top:2px;">${item.desc}</div>
                        </div>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #EAECEF;padding-bottom:10px;">
                    <span class="cd95-pill" id="cd95-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:13.5px;font-weight:800;">10彩像素选关 & 图鉴 (${starCount}/10)</span>
                    <span class="cd95-pill dark" id="cd95-close-codex">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${lvHtml}</div>
                <div style="font-size:12px;font-weight:800;color:#2D232E;margin-top:4px;">像素卡带纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${codexHtml}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("cd95-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd95-close-codex").onclick = () => backdrop.classList.remove("open");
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
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #EAECEF;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">像素猫犬同行 · 菜单与取名</span>
                <span class="cd95-pill dark" id="cd95-close-modal">返回游戏 ✕</span>
            </div>

            <div style="background:#FFF2F5;border:2px solid #2D232E;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <img src="${curPv}" style="width:104px;height:56px;object-fit:contain;image-rendering:pixelated;background:#FFFFFF;border:1.5px solid #2D232E;border-radius:10px;padding:4px 6px;flex-shrink:0;" />
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#2D232E;min-width:54px;">小猫名字</span>
                            <input type="text" id="cd95-inp-catname" value="${(s.catName || "咪咪").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1.5px solid #2D232E;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#2D232E;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#2D232E;min-width:54px;">小狗名字</span>
                            <input type="text" id="cd95-inp-dogname" value="${(s.dogName || "汪汪").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1.5px solid #2D232E;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#2D232E;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                    </div>
                    <span class="cd95-pill dark" id="cd95-save-names" style="height:32px!important;flex-shrink:0;">保存名字</span>
                </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="cd95-m-shop" style="background:#F2FBF6;border:2px solid #2D232E;border-radius:14px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">像素时装商店</div>
                    <div style="font-size:10.5px;color:#3B6E52;margin-top:3px;">当前金币: ${s.coins} · 8套像素配饰</div>
                </div>
                <div id="cd95-m-codex" style="background:#F0F8FF;border:2px solid #2D232E;border-radius:14px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">10彩关卡 & 图鉴</div>
                    <div style="font-size:10.5px;color:#38628C;margin-top:3px;">每关不同马卡龙主题色</div>
                </div>
                <div id="cd95-m-orient" style="background:#FFF8F0;border:2px solid #2D232E;border-radius:14px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10.5px;color:#8C522B;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="cd95-m-room" style="background:#F8F4FF;border:2px solid #2D232E;border-radius:14px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10.5px;color:#553C9A;margin-top:3px;">${friendOnline ? "已连线同屏中" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <button type="button" id="cd95-bot-close" style="height:38px;width:100%;background:#2D232E;color:#FFFFFF;border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;margin-top:2px;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("cd95-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("cd95-bot-close").onclick = () => backdrop.classList.remove("open");

        doc.getElementById("cd95-save-names").onclick = () => {
            const cn = (doc.getElementById("cd95-inp-catname")?.value || "咪咪").trim() || "咪咪";
            const dn = (doc.getElementById("cd95-inp-dogname")?.value || "汪汪").trim() || "汪汪";
            const cur = loadSave();
            cur.catName = cn; cur.dogName = dn;
            saveGame(cur);
            publish({ type: "RENAME", catName: cn, dogName: dn });
            refreshHudText();
            showToast(`已保存名字：小猫「${cn}」& 小狗「${dn}」`);
        };

        doc.getElementById("cd95-m-shop").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd95-m-codex").onclick = () => openAllInOneMenu("codex");
        doc.getElementById("cd95-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshHudText();
        };
        doc.getElementById("cd95-m-room").onclick = () => {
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
            <canvas id="cd95-cvs"></canvas>

            <div class="cd95-top-hud">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd95-pill" id="cd95-btn-exit">${SVG.back}<span>退出</span></span>
                    <span id="cd95-lv-title" style="font-size:12.5px;font-weight:800;color:#2D232E;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd95-pill" id="cd95-btn-shop-quick">${SVG.coin}<span id="cd95-coin-txt">${s.coins}</span></span>
                    <span class="cd95-pill dark" id="cd95-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <!-- 💬 右下角真实自由打字聊天小窗（默认展开或收起均可记忆，直接点击输入框即可调起手机键盘真实打字！） -->
            <div class="cd95-chat-hud ${s.chatLogCollapsed ? "collapsed" : ""}" id="cd95-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="cd95-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;">
                        ${SVG.chat}<span id="cd95-chat-fold-txt">${s.chatLogCollapsed ? "打字聊天" : "消息记录 (点此收起)"}</span>
                    </span>
                </div>
                <div class="cd95-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="cd95-chat-list" id="cd95-chat-list"></div>
                    <!-- 真实打字输入框 + 原生弹窗打字按钮 + 发送键 -->
                    <div class="cd95-chat-inp-row">
                        <input type="text" class="cd95-chat-inp" id="cd95-chat-inp" placeholder="点此直接打字聊天…" autocomplete="off" />
                        <span class="cd95-pill" id="cd95-native-prompt" title="横屏不顶歪画面快速打字" style="height:28px!important;padding:0 7px!important;">${SVG.kbd}</span>
                        <span class="cd95-pill dark" id="cd95-chat-send" style="height:28px!important;padding:0 9px!important;">${SVG.send}</span>
                    </div>
                    <!-- 辅助快捷词条（一触即发） -->
                    <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:1px;">
                        <span class="cd95-qtag" data-qword="踩住开关别动">踩开关</span>
                        <span class="cd95-qtag" data-qword="放技能拉我一下">拉我一下</span>
                        <span class="cd95-qtag" data-qword="架个云梯">架云梯</span>
                        <span class="cd95-qtag" data-qword="进终点门！">进终点</span>
                    </div>
                </div>
            </div>

            <div class="cd95-bottom-hud">
                <div class="cd95-pad-group">
                    <div class="cd95-key" id="cd95-k-left">${SVG.arrLeft}</div>
                    <div class="cd95-key" id="cd95-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd95-pill dark" id="cd95-btn-role" style="height:30px!important;font-size:11px!important;">
                        ${SVG.swap}<span id="cd95-role-txt">操控: ${s.catName} (切${s.dogName})</span>
                    </span>
                    <span id="cd95-btn-reset" style="font-size:10px;font-weight:800;color:#2D232E;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="cd95-pad-group">
                    <div class="cd95-key skill" id="cd95-k-skill">
                        ${SVG.spark}
                        <span id="cd95-skill-txt" style="font-size:9.5px;font-weight:800;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd95-key" id="cd95-k-jump">
                        ${SVG.arrUp}
                        <span style="font-size:9.5px;font-weight:800;">跳跃</span>
                    </div>
                </div>
            </div>

            <div class="cd95-modal-backdrop" id="cd95-modal-backdrop">
                <div class="cd95-modal-sheet" id="cd95-modal-sheet"></div>
            </div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("cd95-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("cd95-btn-menu").onclick = () => openAllInOneMenu("hub");
        doc.getElementById("cd95-btn-shop-quick").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd95-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("cd95-modal-backdrop").onclick = (e) => {
            if (e.target.id === "cd95-modal-backdrop") e.currentTarget.classList.remove("open");
        };

        doc.getElementById("cd95-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        // 切换右下角聊天框展开/收起
        const chatHud = doc.getElementById("cd95-chat-hud");
        doc.getElementById("cd95-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatLogCollapsed = !cur.chatLogCollapsed;
            saveGame(cur);
            chatHud.classList.toggle("collapsed", cur.chatLogCollapsed);
            const ft = doc.getElementById("cd95-chat-fold-txt");
            if (ft) ft.textContent = cur.chatLogCollapsed ? "打字聊天" : "消息记录 (点此收起)";
        };

        // 🔥 1. 直接点击 <input> 真实打字发送（绝不拦截，支持手机原生键盘输入任何文字！）
        const chatInp = doc.getElementById("cd95-chat-inp");
        const triggerChatSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("cd95-chat-send").onclick = triggerChatSend;
        chatInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                triggerChatSend();
                chatInp.blur();
            }
        });

        // 🔥 2. 旁边的「⌨️ 原生弹窗打字」按钮：横屏时点击可直接调起系统级输入弹窗真实打字，完全不挤压游戏画面！
        doc.getElementById("cd95-native-prompt").onclick = (e) => {
            e.stopPropagation();
            const typed = prompt("输入你想对搭档说的话（发出去会直接飘在角色头顶）：", "");
            if (typed && typed.trim()) {
                sendChatMessage(typed.trim());
            }
        };

        // 3. 辅助快捷词条点击即发
        overlay.querySelectorAll("[data-qword]").forEach((tag) => {
            tag.onclick = (e) => {
                e.stopPropagation();
                sendChatMessage(tag.getAttribute("data-qword"));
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
        bindHold("cd95-k-left", "left");
        bindHold("cd95-k-right", "right");

        const jBtn = doc.getElementById("cd95-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd95-k-skill");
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
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#2D232E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10h.01M16 10h.01M10 15h4"/></svg>`;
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
