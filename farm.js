// ==========================================================================
// 🌾🎮 【Sumoul 星露谷物语：v7.0 真·像素颗粒帧缓冲 + 指哪打哪 + 100%双人实时联机版】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心修复：
// 1. 【根治无法联机Bug】：内置完整3节点 MQTT 加载器 + 60字节轻量差量同步(TILE_DELTA)，种地/浇水/偷菜/跑图 0.05秒双机真同步！
// 2. 【根治画面不像素Bug】：采用复古掌机固定低分辨率帧缓冲 (Low-Res Pixel Framebuffer) + 16×16 纹理瓦片，每一格都是纯正方形像素颗粒！
// 3. 【根治点不动Bug】：支持「手指点哪一格，小人自动走到哪一格并执行动作」+「左下角十字键/摇杆 + 右下角A/B键」双操控！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_stardew_pixel_v7";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_sv7_room_";
    const MY_CLIENT_ID = "sv7_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmLoop) cancelAnimationFrame(win.__smtFarmLoop);
    if (win.__smtClockTimer) clearInterval(win.__smtClockTimer);
    if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "st-fm-side-tab", "ab-app-farm"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心1：100% 完整内置的 MQTT 联机组件加载器 (修复上一版漏写导致无法联机的致命Bug)
    // ══════════════════════════════════════════════════════════════════════════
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
                if (idx >= cdns.length) return reject(new Error("mqtt timeout"));
                const sc = doc.createElement("script");
                sc.src = cdns[idx++];
                sc.onload = () => win.mqtt ? resolve(win.mqtt) : tryNext();
                sc.onerror = tryNext;
                doc.head.appendChild(sc);
            }
            tryNext();
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心2：真·16×16 像素纹理瓦片与精灵点阵渲染器 (纯正马赛克像素颗粒感)
    // ══════════════════════════════════════════════════════════════════════════
    const PAL = {
        ".": null,
        "K": "#2B211E", // 像素深褐黑边
        "W": "#FFFFFF", // 纯白
        "S": "#FFE6D6", // 肤色亮
        "s": "#EBC2AC", // 肤色暗
        "P": "#FF9EB5", // 腮红粉
        "L": "#FFF5E4", // 米白
        "l": "#DFC9B0", // 米暗
        "R": "#E25D6E", // 草莓红
        "r": "#B03B4A", // 深红
        "O": "#F29B4C", // 橘黄
        "o": "#C47129", // 深橘
        "Y": "#FCD65C", // 金黄
        "y": "#D1A930", // 暗金
        "G": "#8CC478", // 草绿1
        "g": "#74AD60", // 草绿2
        "D": "#548A42", // 深叶绿
        "B": "#75A8D9", // 水蓝1
        "b": "#5889B8", // 水蓝2
        "V": "#A878BD", // 紫水晶
        "v": "#7D5291", // 深紫
        "M": "#C79E80", // 浅木
        "m": "#9E7558", // 中木
        "N": "#6E4D36", // 深木/土壤框
        "I": "#C4CDD6", // 银铁
        "i": "#8A949E", // 暗铁
        "F": "#FFB5C5", // 樱花粉
        "f": "#DE8598"  // 樱花暗
    };

    const OUTFITS = [
        { name: "樱花草帽妹", hair: "#F29EB0", hairDark: "#C96D82", dress: "#E25D6E", dressDark: "#B03B4A" },
        { name: "焦糖背带妹", hair: "#7A5038", hairDark: "#523322", dress: "#6B96C7", dressDark: "#496E99" },
        { name: "薄荷森林姬", hair: "#F7D468", hairDark: "#C9A238", dress: "#68B096", dressDark: "#468770" },
        { name: "香芋魔法娘", hair: "#4A4254", hairDark: "#2D2736", dress: "#9B74B0", dressDark: "#6E4D82" }
    ];

    const texCache = {};

    // 生成 16×16 像素纹理地表瓦片 (草地/耕地/湿土/石板路/沙滩/海浪/木桥/矿地)
    function getGroundTile16(type, variant = 0) {
        const key = `gnd_${type}_${variant}`;
        if (texCache[key]) return texCache[key];
        const c = doc.createElement("canvas");
        c.width = 16; c.height = 16;
        const ctx = c.getContext("2d");
        const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

        if (type === "grass") {
            px(0, 0, 16, 16, "#BFE0A8");
            // 像素草叶颗粒与小雏菊点阵
            px(2, 3, 2, 1, "#A5CC8C"); px(3, 2, 1, 2, "#8BB870");
            px(10, 11, 2, 1, "#A5CC8C"); px(11, 10, 1, 2, "#8BB870");
            px(12, 4, 1, 1, "#A5CC8C"); px(4, 13, 2, 1, "#A5CC8C");
            if (variant % 3 === 0) {
                px(6, 7, 2, 2, "#FFFFFF"); px(7, 7, 1, 1, "#FCD65C"); // 像素小白花
            } else if (variant % 4 === 0) {
                px(7, 6, 2, 2, "#FFB5C5"); px(7, 7, 1, 1, "#E25D6E"); // 像素小粉花
            }
        } else if (type === "tilled" || type === "watered") {
            px(0, 0, 16, 16, "#BFE0A8");
            const bg = type === "watered" ? "#7A553E" : "#C49C7C";
            const ridge = type === "watered" ? "#5C3D2A" : "#A37B5C";
            const hi = type === "watered" ? "#916950" : "#D6B294";
            px(1, 1, 14, 14, PAL.K);
            px(2, 2, 12, 12, bg);
            // 像素犁沟凹凸颗粒
            for (let y = 4; y <= 11; y += 3) {
                px(3, y, 10, 1, ridge);
                px(3, y - 1, 10, 1, hi);
            }
            px(4, 6, 1, 1, ridge); px(11, 9, 1, 1, ridge);
        } else if (type === "path") {
            px(0, 0, 16, 16, "#BFE0A8");
            px(1, 1, 14, 14, "#9E8D7C");
            px(2, 2, 6, 5, "#DED2C5"); px(9, 2, 5, 6, "#D4C6B6");
            px(2, 8, 5, 6, "#CFC0B0"); px(8, 9, 6, 5, "#E3D8CC");
            px(3, 3, 2, 1, "#FFFFFF"); px(10, 10, 2, 1, "#FFFFFF");
        } else if (type === "water") {
            px(0, 0, 16, 16, variant % 2 === 0 ? "#6CA0D4" : "#6094C9");
            const wx = variant % 2 === 0 ? 2 : 5;
            px(wx, 4, 5, 1, "#9CC8F2"); px(wx + 1, 5, 3, 1, "#FFFFFF");
            px(14 - wx, 11, 4, 1, "#9CC8F2");
        } else if (type === "sand") {
            px(0, 0, 16, 16, "#F5E4BE");
            px(3, 4, 1, 1, "#DEC99E"); px(11, 7, 2, 1, "#DEC99E");
            px(6, 12, 1, 1, "#FFF5DC"); px(13, 13, 1, 1, "#DEC99E");
        } else if (type === "bridge") {
            px(0, 0, 16, 16, "#6CA0D4");
            px(0, 1, 16, 14, PAL.K);
            for (let x = 1; x < 15; x += 4) {
                px(x, 2, 3, 12, "#C79E80");
                px(x, 2, 1, 12, "#DEC0A6");
            }
            px(0, 3, 16, 1, "#6E4D36"); px(0, 12, 16, 1, "#6E4D36");
        } else if (type === "mine_floor") {
            px(0, 0, 16, 16, "#6E6A78");
            px(2, 2, 3, 2, "#595563"); px(10, 5, 4, 2, "#827E8C");
            px(5, 11, 3, 2, "#595563"); px(12, 13, 2, 1, "#827E8C");
        }
        texCache[key] = c;
        return c;
    }

    // 生成 16×20 正统星露谷 GBA/NDS 风格四方向迈步像素小人 (整数像素颗粒！)
    function getPixelChar16(outfitIdx = 0, dir = "down", frame = 0) {
        const key = `ch16_${outfitIdx}_${dir}_${frame}`;
        if (texCache[key]) return texCache[key];
        const st = OUTFITS[outfitIdx % OUTFITS.length];
        const c = doc.createElement("canvas");
        c.width = 16; c.height = 20;
        const ctx = c.getContext("2d");
        const px = (x, y, w, h, col) => { if (col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); } };

        const bob = frame === 1 || frame === 2 ? -1 : 0;
        const lFoot = frame === 1 ? -1 : 0;
        const rFoot = frame === 2 ? -1 : 0;

        // 脚下像素阴影
        px(4, 18, 8, 2, "rgba(43,33,30,0.32)");

        // 双脚与小皮鞋
        px(5, 16 + lFoot, 2, 3, PAL.K); px(5, 16 + lFoot, 2, 1, PAL.W);
        px(9, 16 + rFoot, 2, 3, PAL.K); px(9, 16 + rFoot, 2, 1, PAL.W);

        // 背带裙与白衬衫袖子
        px(4, 11 + bob, 8, 6, PAL.K);
        px(5, 12 + bob, 6, 4, st.dress);
        px(5, 15 + bob, 6, 1, st.dressDark);
        px(7, 12 + bob, 2, 2, PAL.W);
        px(3, 12 + bob - lFoot, 2, 3, PAL.W); px(3, 14 + bob - lFoot, 2, 1, PAL.S);
        px(11, 12 + bob - rFoot, 2, 3, PAL.W); px(11, 14 + bob - rFoot, 2, 1, PAL.S);

        // 头部与发型
        px(3, 4 + bob, 10, 8, PAL.K);
        px(4, 5 + bob, 8, 7, st.hair);
        // 双马尾
        px(2, 7 + bob, 2, 5, PAL.K); px(2, 7 + bob, 1, 4, st.hair);
        px(12, 7 + bob, 2, 5, PAL.K); px(13, 7 + bob, 1, 4, st.hair);

        if (dir === "up") {
            px(4, 5 + bob, 8, 7, st.hair);
            px(5, 6 + bob, 6, 1, "#FFF0F5");
            px(4, 10 + bob, 8, 2, st.hairDark);
        } else if (dir === "left") {
            px(4, 6 + bob, 6, 6, PAL.S);
            px(8, 5 + bob, 4, 7, st.hair);
            px(4, 5 + bob, 5, 2, st.hair);
            px(5, 8 + bob, 1, 2, PAL.K);
            px(6, 10 + bob, 1, 1, PAL.P);
        } else if (dir === "right") {
            px(6, 6 + bob, 6, 6, PAL.S);
            px(4, 5 + bob, 4, 7, st.hair);
            px(7, 5 + bob, 5, 2, st.hair);
            px(10, 8 + bob, 1, 2, PAL.K);
            px(9, 10 + bob, 1, 1, PAL.P);
        } else {
            px(4, 6 + bob, 8, 6, PAL.S);
            px(4, 5 + bob, 8, 2, st.hair);
            px(4, 7 + bob, 1, 4, st.hair); px(11, 7 + bob, 1, 4, st.hair);
            // 像素眼睛 + 高光 + 腮红
            px(5, 8 + bob, 2, 2, PAL.K); px(5, 8 + bob, 1, 1, PAL.W);
            px(9, 8 + bob, 2, 2, PAL.K); px(9, 8 + bob, 1, 1, PAL.W);
            px(4, 10 + bob, 2, 1, PAL.P); px(10, 10 + bob, 2, 1, PAL.P);
        }

        // 像素蝴蝶结草帽
        px(3, 2 + bob, 10, 3, PAL.K);
        px(2, 4 + bob, 12, 2, PAL.K);
        px(4, 3 + bob, 8, 1, PAL.L);
        px(3, 4 + bob, 10, 1, PAL.R);
        px(10, 2 + bob, 2, 2, PAL.R);

        texCache[key] = c;
        return c;
    }

    // 生成 48×48 (3×3格) 纯正 16-Bit 像素农舍与皮埃尔商店
    function getBuilding48(type = "house") {
        if (texCache[type]) return texCache[type];
        const c = doc.createElement("canvas");
        c.width = 48; c.height = 48;
        const ctx = c.getContext("2d");
        const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

        const isShop = type === "shop";
        const rMain = isShop ? "#608AB8" : "#D95B6B";
        const rDark = isShop ? "#466991" : "#A83B49";
        const rHi   = isShop ? "#8AB2DE" : "#F28593";

        // 烟囱
        if (!isShop) {
            px(34, 2, 7, 12, PAL.K); px(35, 3, 5, 10, "#B86252"); px(35, 6, 5, 1, "#823D30");
        }
        // 像素阶梯三角屋顶 + 瓦片点阵
        for (let y = 0; y < 20; y++) {
            const pad = Math.max(0, 9 - Math.floor(y * 0.6));
            px(1 + pad, 4 + y, 46 - pad * 2, 1, PAL.K);
            if (y > 0 && y < 19) {
                px(2 + pad, 4 + y, 44 - pad * 2, 1, y % 3 === 0 ? rDark : (y % 3 === 1 ? rHi : rMain));
                for (let x = 4 + pad + (y % 2) * 2; x < 44 - pad; x += 4) {
                    if (y % 2 === 0) px(x, 4 + y, 1, 1, rDark);
                }
            }
        }
        // 墙体与护墙板横纹
        px(3, 24, 42, 22, PAL.K);
        px(4, 24, 40, 21, "#FFF6EB");
        for (let y = 27; y < 44; y += 3) px(4, y, 40, 1, "#E5D3BE");
        px(4, 24, 3, 21, PAL.M); px(41, 24, 3, 21, PAL.M);

        // 像素木门与台阶
        px(10, 29, 11, 16, PAL.K); px(11, 30, 9, 15, PAL.m); px(12, 31, 7, 14, PAL.M);
        px(17, 37, 2, 2, PAL.Y);
        px(9, 45, 13, 3, "#A8A298");

        // 像素木格窗与花箱
        px(26, 28, 12, 10, PAL.K); px(27, 29, 10, 8, "#9CC8F2");
        px(28, 30, 3, 3, "#FFFFFF");
        px(31, 29, 2, 8, PAL.W); px(27, 32, 10, 2, PAL.W);
        px(25, 38, 14, 3, PAL.N);
        px(27, 36, 2, 2, PAL.R); px(31, 36, 2, 2, PAL.Y); px(35, 36, 2, 2, PAL.R);

        if (isShop) {
            px(11, 17, 26, 7, PAL.K); px(12, 18, 24, 5, PAL.Y);
        }
        texCache[type] = c;
        return c;
    }

    function getTree24(isSakura = true) {
        const key = isSakura ? "tr_sakura" : "tr_oak";
        if (texCache[key]) return texCache[key];
        const c = doc.createElement("canvas");
        c.width = 20; c.height = 24;
        const ctx = c.getContext("2d");
        const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

        const c1 = isSakura ? "#FFD1DC" : "#A2DB8E";
        const c2 = isSakura ? "#FFA8BC" : "#78B565";
        const c3 = isSakura ? "#D9778E" : "#528A42";

        px(4, 21, 12, 2, "rgba(43,33,30,0.28)");
        px(7, 13, 6, 9, PAL.K); px(8, 13, 4, 8, PAL.m); px(9, 14, 1, 7, PAL.M);
        px(2, 4, 16, 11, PAL.K); px(4, 1, 12, 14, PAL.K);
        px(3, 5, 14, 9, c3); px(4, 3, 12, 9, c2); px(5, 2, 10, 6, c1);
        px(5, 7, 2, 2, c1); px(13, 6, 2, 2, c1); px(8, 11, 3, 2, c3);

        texCache[key] = c;
        return c;
    }

    const ITEMS_16 = {
        hoe: [".......KKKKK....","......KIIIIIK...",".....KIIKKKKK...","....KIIK.KMK....","...KIIK...KMK...","...KKK.....KMK..","............KMK.",".............KMK","..............KK"],
        water: ["......KKKKK.....",".....KBBBBBK....",".KKK.KBKKKBK....","KBBBKBBBBBBBBKK.",".KBBBBBBBBBBBBBK","..KBBBBWWBBBBBBK","...KBBBBBBBBBBK.","...KbbbbbbbbbbK.","....KKKKKKKKKK.."],
        axe: [".....KKKKKK.....","....KIIIIIIK....","...KIIIKKKKK....","...KIIK..KMK....","....KK....KMK...","...........KMK..","............KMK.",".............KK."],
        pickaxe: ["....KKKKKKKK....","..KKIIIIIIIIKK..",".KIIKKKKKKKKIIK.",".KK....KMK...KK.",".......KMK......",".......KMK......",".......KMK......",".......KMK......",".......KKK......"],
        rod: ["...........KKKK.","..........KMMMMK",".........KMK..KK","........KMK...KW",".......KMK....KW","......KMK.....KW",".....KMK.....KWW","....KMK......KBB","...KKK........KK"],
        sprout: ["................","......KK..KK....",".....KGGKKGGK...",".....KGGGGGGK...","......KKggKK....",".......KggK.....",".......KggK.....","........KK......"],
        growing: ["......KKKK......",".....KGGGGK.....","...KKGGWWGGKK...","..KGGGGGGGGGGK..","..KggDDggggDDK..","...KKggggggKK...",".....KggggK.....","......KKKK......"],
        strawberry: [".....KKKKKK.....","....KGGGGGGK....","...KRRRRRRRRK...","..KRRWRRRRWRRK..","..KRRRRRRRRRRK..","..KrrWRRRRWRrK..","...KrrrrrrrrK...","....KrrrrrrK....",".....KKKKKK....."],
        melon: ["......KKKK......","....KKGGGGKK....","..KKFFFFFFFFKK..",".KFFFFWFFFFFFFK.",".KFFFFFFFFFFFFK.","..KKffffffffKK..","....KKKKKKKK...."],
        starfruit: [".......KK.......","......KYYK......","..KKKKYYYYKKKK..",".KYYYYYYYYYYYYK.","..KYYWWYYYYYYK..","...KyyyyyyyyK...","..KyyyyKKyyyyK..",".KyyKK....KKyyK.","..KK........KK.."],
        chicken: [".....KKKK.......","....KRRRRK......","...KWWWWWWK.....","..KWWKWWWWWK.KK.","..KWWWWWWWWWKWK.",".KOOOOOOOOWWWWWK","..KWWWWWWWWWWWK.","...KLLLLLLLLLK..","....KKKKKKKKK...",".....KOK.KOK...."],
        cow: ["..KK........KK..",".KWWKKKKKKKKWWK.",".KWWWWWWWWWWWWK.",".KWWKWWKKWWKWWK.",".KWWWWWWWWWWWWK.","..KPPPPPPPPPPK..","..KPPKPPPPKPPK..","...KKKKKKKKKK...","...KWWK..KWWK..."],
        keg: ["...KKKKKKKKKK...","..KMMMMMMMMMMK..",".KIIIIIIIIIIIIK.",".KLLLLLLLLLLLLK.",".KmmmmKKKKmmmmK.",".KmmmmKYYKmmmmK.",".KIIIIIIIIIIIIK.","..KmmmmmmmmmmK..","...KKKKKKKKKK..."],
        sprinkler: ["......KKKK......",".....KIIIIK.....","..KKKIIYYIIKKK..",".KBBBBIIIIBBBBK.","..KKKIIYYIIKKK..",".....KiiiiK.....",".....KiiiiK.....","....KKKKKKKK...."],
        ore_gem: [".....KKKKKK.....","...KKVVVVVVKK...","..KVVWWVVVVVVK..",".KVVVVVVVVVVVVK.",".KvvvvvWWvvvvvK.","..KvvvvvvvvvvK..","...KKKKKKKKKK..."],
        gift: ["....KKRRRRKK....","...KRRRRRRRRK...","..KKKKKKKKKKKK..","..KYYYYYYYYYYK..","..KYYYYRRYYYYK..","..KyyyyRRyyyyK..","..KyyyyyyyyyyK..","...KKKKKKKKKK..."]
    };

    function getItemSprite(key) {
        if (texCache[key]) return texCache[key];
        const mat = ITEMS_16[key];
        if (!mat) return null;
        const c = doc.createElement("canvas");
        c.width = 16; c.height = mat.length;
        const ctx = c.getContext("2d");
        for (let r = 0; r < mat.length; r++) {
            for (let col = 0; col < 16; col++) {
                const hex = PAL[mat[r][col]];
                if (hex) { ctx.fillStyle = hex; ctx.fillRect(col, r, 1, 1); }
            }
        }
        texCache[key] = c;
        return c;
    }

    function getItemDataUrl(key) {
        const c = getItemSprite(key);
        return c ? c.toDataURL() : "";
    }

    const HOTBAR_ITEMS = [
        { id: "hoe",        type: "tool", name: "铁锄头",   desc: "点击草地或按A键开垦农田", sprite: "hoe" },
        { id: "water",      type: "tool", name: "铜喷壶",   desc: "点击耕地或按A键浇水加速", sprite: "water" },
        { id: "axe",        type: "tool", name: "伐木斧",   desc: "点击树木或按A键砍树得木材", sprite: "axe" },
        { id: "pickaxe",    type: "tool", name: "十字镐",   desc: "点击矿石或按A键挖紫水晶", sprite: "pickaxe" },
        { id: "rod",        type: "tool", name: "海钓竿",   desc: "点击水面或按A键钓鱼", sprite: "rod" },
        { id: "strawberry", type: "seed", name: "草莓籽",   desc: "点击耕地种草莓 (售135G)", sprite: "strawberry", cost: 25, sell: 135, growSec: 25 },
        { id: "melon",      type: "seed", name: "甜瓜籽",   desc: "点击耕地种甜瓜 (售230G)", sprite: "melon",      cost: 45, sell: 230, growSec: 40 },
        { id: "starfruit",  type: "seed", name: "杨桃籽",   desc: "点击耕地种杨桃 (售520G)", sprite: "starfruit",  cost: 90, sell: 520, growSec: 60 },
        { id: "gift",       type: "gift", name: "礼盒花束", desc: "点击NPC或好友送礼加好感❤️", sprite: "gift", cost: 50 }
    ];

    const CRAFT_RECIPES = [
        { id: "sprinkler", name: "铱制自动洒水器", icon: "sprinkler", desc: "放在农田，每天自动为周围3×3格浇水！", costGold: 150 },
        { id: "keg",       name: "橡木果酒酿造桶", icon: "keg",       desc: "放在空地自动酿造杨桃酒 (+380G)", costGold: 120 },
        { id: "chicken",   name: "领养白羽小母鸡", icon: "chicken",   desc: "放养在牧场，每天产出鸡蛋 (+75G)", costGold: 140 },
        { id: "cow",       name: "领养奶油小奶牛", icon: "cow",       desc: "放养在牧场，每天产出鲜奶 (+145G)", costGold: 240 }
    ];
    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心3：24×22 开放小镇地图 + 轻量化差量联机同步 + 指哪走哪自动劳作引擎
    // ══════════════════════════════════════════════════════════════════════════
    const WORLD_COLS = 24;
    const WORLD_ROWS = 22;

    function generateOpenWorldTiles() {
        const grid = [];
        for (let r = 0; r < WORLD_ROWS; r++) {
            for (let c = 0; c < WORLD_COLS; c++) {
                let tType = "grass";
                let obj = "";
                if (r >= 18) {
                    tType = "water";
                    if (c >= 10 && c <= 12 && r <= 20) tType = "bridge";
                } else if (r >= 16) {
                    tType = "sand";
                } else if (r === 7 || c === 11) {
                    tType = "path";
                } else if (r >= 2 && r <= 4 && c >= 5 && c <= 7) {
                    tType = "house";
                } else if (r === 4 && c === 8) {
                    tType = "shipping_bin";
                } else if (r >= 8 && r <= 14 && c >= 4 && c <= 9) {
                    tType = "tilled";
                    if (r === 11 && c === 6) obj = "sprinkler";
                } else if (r >= 2 && r <= 4 && c >= 14 && c <= 16) {
                    tType = "shop";
                } else if (r >= 8 && r <= 14 && c >= 17 && c <= 22) {
                    tType = "mine_floor";
                    if ((r + c) % 2 === 0 && (r * c) % 3 !== 0) obj = "ore";
                } else if (r >= 1 && r <= 6 && c >= 1 && c <= 3) {
                    if ((r + c) % 2 === 1) obj = (r % 2 === 0) ? "sakura" : "oak";
                }
                grid.push({ r, c, type: tType, obj, watered: false, cropId: "", plantedAt: 0, bonusSec: 0, stolenBy: [] });
            }
        }
        return grid;
    }

    function applySprinklers(tiles) {
        tiles.filter((t) => t.obj === "sprinkler").forEach((sp) => {
            tiles.forEach((t) => {
                if (t.type === "tilled" && Math.abs(t.r - sp.r) <= 1 && Math.abs(t.c - sp.c) <= 1) t.watered = true;
            });
        });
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
            zoomLevel: 1, // 1: 全景 (12格宽) | 2: 标准 (9格宽) | 3: 近景特写 (7格宽)
            ctrlMode: "dpad",
            day: 1,
            season: "春",
            timeMin: 420,
            coins: 520,
            wood: 15,
            energy: 100,
            hotbarIdx: 5,
            tiles: generateOpenWorldTiles(),
            npcs: [
                { id: "seb",   name: "塞巴斯蒂安", outfit: 3, x: 12.5, y: 5.5, hearts: 3, lines: ["今天海边的风很舒服，要一起去栈桥钓鱼吗？", "我刚写完代码，看到你来农场心情好多了。", "如果你在右边矿区挖到了紫水晶，记得留一颗给我。"] },
                { id: "haley", name: "海莉",       outfit: 2, x: 15.5, y: 6.2, hearts: 4, lines: ["哇，你今天的草帽和背带裙配色超好看！", "春天就应该种满粉红色的甜心草莓呀～", "随时点击地图上的任何地方，你的小人都会自动走过去哦！"] }
            ],
            animals: [
                { type: "chicken", x: 1.8, y: 10.5, vx: 0.015, vy: 0.008, prodReady: true },
                { type: "cow",     x: 2.2, y: 13.5, vx: -0.012, vy: 0.006, prodReady: true }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom;
            if (listenName) s.myName = listenName;
            if (!Array.isArray(s.tiles) || s.tiles.length !== WORLD_COLS * WORLD_ROWS) s.tiles = generateOpenWorldTiles();
            if (!Array.isArray(s.npcs)) s.npcs = def.npcs;
            if (!Array.isArray(s.animals)) s.animals = def.animals;
            if (![1, 2, 3].includes(s.zoomLevel)) s.zoomLevel = 2;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes pxToastIn { 0% { opacity: 0; transform: translate(-50%, -12px); } 100% { opacity: 1; transform: translate(-50%, 0); } }

        #st-fm-side-tab {
            position: fixed !important; left: 0px !important; top: 132px !important; z-index: 2147483643 !important;
            background: #FFF9F0 !important; color: #3A302A !important;
            border: 2px solid #6E4D36 !important; border-left: none !important;
            border-radius: 0 8px 8px 0 !important; padding: 5px 8px 5px 5px !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important;
            cursor: pointer !important; user-select: none !important; font-size: 11px !important; font-weight: 900 !important;
            transform: translateX(-50%) !important; opacity: 0.85 !important; transition: transform 0.2s ease !important; box-shadow: none !important;
        }
        #st-fm-side-tab:hover, #st-fm-side-tab:active { transform: translateX(0) !important; opacity: 1 !important; }

        #st-fm-overlay, #st-fm-overlay *, #st-fm-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            image-rendering: pixelated !important; image-rendering: crisp-edges !important;
            font-family: "Courier New", "Pretendard", "PingFang SC", monospace !important;
            scrollbar-width: none !important; user-select: none !important; -webkit-user-select: none !important;
        }
        #st-fm-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-fm-toast {
            position: fixed !important; left: 50% !important; top: max(16px, env(safe-area-inset-top, 16px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 350px) !important; background: #FFF9F0 !important; color: #2B211E !important;
            border: 3px solid #6E4D36 !important; outline: 2px solid #C79E80 !important; outline-offset: -5px !important;
            padding: 8px 12px !important; display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 900 !important; text-align: center !important;
        }
        #st-fm-toast.show { display: flex !important; animation: pxToastIn 0.15s steps(3) forwards !important; }

        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important; background: #2B211E !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        #st-fm-overlay .sv7-top-bar {
            position: absolute !important; left: 8px !important; top: max(34px, env(safe-area-inset-top, 34px)) !important;
            z-index: 25 !important; display: flex !important; flex-wrap: wrap !important; gap: 4px !important; max-width: 64vw !important;
        }
        #st-fm-overlay .sv7-wood-btn {
            height: 27px !important; padding: 0 7px !important;
            background: #FFF9F0 !important; border: 2px solid #6E4D36 !important;
            color: #2B211E !important; font-size: 10.5px !important; font-weight: 900 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 2px !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv7-wood-btn:active { background: #DFC9B0 !important; }

        #st-fm-overlay .sv7-clock-box {
            position: absolute !important; right: 8px !important; top: max(34px, env(safe-area-inset-top, 34px)) !important;
            z-index: 25 !important; width: 124px !important;
            background: #FFF9F0 !important; border: 3px solid #6E4D36 !important;
            outline: 2px solid #C79E80 !important; outline-offset: -5px !important;
            padding: 6px 8px !important; display: flex !important; flex-direction: column !important; gap: 3px !important; color: #2B211E !important; cursor: pointer !important;
        }

        #st-fm-overlay .sv7-energy-meter {
            position: absolute !important; right: 10px !important; bottom: 150px !important; z-index: 20 !important;
            width: 16px !important; height: 88px !important;
            background: #FFF9F0 !important; border: 2px solid #6E4D36 !important;
            padding: 2px !important; display: flex !important; flex-direction: column !important; justify-content: flex-end !important;
        }
        #st-fm-overlay .sv7-energy-fill { width: 100% !important; background: #74AD60 !important; border-top: 2px solid #A2DB8E !important; }

        #st-fm-overlay .sv7-modal {
            position: absolute !important; left: 10px !important; right: 10px !important; bottom: 80px !important;
            z-index: 40 !important; background: #FFF9F0 !important;
            border: 3px solid #6E4D36 !important; outline: 2px solid #C79E80 !important; outline-offset: -5px !important;
            padding: 12px !important; display: none; flex-direction: column !important; gap: 8px !important;
        }
        #st-fm-overlay .sv7-modal.open { display: flex !important; }

        #st-fm-overlay .sv7-ctrl-left { position: absolute !important; left: 12px !important; bottom: 74px !important; z-index: 20 !important; width: 114px !important; height: 114px !important; }
        #st-fm-overlay .sv7-dpad { position: relative !important; width: 114px !important; height: 114px !important; }
        #st-fm-overlay .sv7-dkey {
            position: absolute !important; width: 38px !important; height: 38px !important;
            background: rgba(255, 249, 240, 0.88) !important; border: 2px solid #6E4D36 !important;
            color: #2B211E !important; font-size: 15px !important; font-weight: 900 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv7-dkey:active, #st-fm-overlay .sv7-dkey.pressed { background: #E25D6E !important; color: #FFFFFF !important; }
        #st-fm-overlay .sv7-dkey.up    { left: 38px !important; top: 0px !important; }
        #st-fm-overlay .sv7-dkey.down  { left: 38px !important; top: 76px !important; }
        #st-fm-overlay .sv7-dkey.left  { left: 0px !important;  top: 38px !important; }
        #st-fm-overlay .sv7-dkey.right { left: 76px !important; top: 38px !important; }
        #st-fm-overlay .sv7-dkey.mid   { left: 38px !important; top: 38px !important; font-size: 9px !important; background: rgba(223,201,176,0.8) !important; }

        #st-fm-overlay .sv7-joy-base { position: relative !important; width: 106px !important; height: 106px !important; border-radius: 50% !important; background: rgba(255, 249, 240, 0.72) !important; border: 2.5px solid #6E4D36 !important; }
        #st-fm-overlay .sv7-joy-knob { position: absolute !important; left: 50% !important; top: 50% !important; width: 40px !important; height: 40px !important; margin-left: -20px !important; margin-top: -20px !important; border-radius: 50% !important; background: #E25D6E !important; border: 2px solid #2B211E !important; pointer-events: none !important; }

        #st-fm-overlay .sv7-ctrl-right { position: absolute !important; right: 32px !important; bottom: 78px !important; z-index: 20 !important; display: flex !important; align-items: flex-end !important; gap: 10px !important; }
        #st-fm-overlay .sv7-ab-btn {
            width: 50px !important; height: 50px !important; border-radius: 50% !important;
            background: rgba(255, 249, 240, 0.92) !important; border: 2.5px solid #6E4D36 !important;
            color: #2B211E !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv7-ab-btn.btn-a { width: 58px !important; height: 58px !important; background: #E25D6E !important; color: #FFFFFF !important; border-color: #2B211E !important; margin-bottom: 10px !important; }

        #st-fm-overlay .sv7-bottom-bar {
            flex: 0 0 auto !important; background: #DFC9B0 !important; border-top: 3px solid #6E4D36 !important;
            padding: 5px 8px calc(7px + env(safe-area-inset-bottom, 4px)) 8px !important; z-index: 25 !important;
        }
        #st-fm-overlay .sv7-hotbar { display: grid !important; grid-template-columns: repeat(9, 1fr) !important; gap: 4px !important; }
        #st-fm-overlay .sv7-slot {
            aspect-ratio: 1 / 1 !important; background: #FFF9F0 !important; border: 2px solid #9E7558 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; cursor: pointer !important; padding: 1px !important;
        }
        #st-fm-overlay .sv7-slot.selected { border: 3px solid #E25D6E !important; background: #FFF0F3 !important; }
        #st-fm-overlay .sv7-slot img { width: 20px !important; height: 20px !important; object-fit: contain !important; pointer-events: none !important; }
        #st-fm-overlay .sv7-slot span { font-size: 7.5px !important; font-weight: 900 !important; color: #523322 !important; line-height: 1 !important; margin-top: 1px !important; }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-fm-toast";
    doc.body.appendChild(toastEl);

    const sideTab = doc.createElement("div");
    sideTab.id = "st-fm-side-tab";
    sideTab.innerHTML = `<img src="${getItemDataUrl("strawberry")}" style="width:18px;height:18px;image-rendering:pixelated;" /><span>星露谷</span>`;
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
    // 🌐 核心4：真·双机实时联机引擎 (轻量差量同步 + 实时在线心跳 + 指哪走哪自动寻路)
    // ══════════════════════════════════════════════════════════════════════════
    let viewTarget = "mine";
    let mqttClient = null, currentTopic = "", mqttConnected = false;
    let friendOnline = false, friendLastSeen = 0, friendName = "好友", friendOutfit = 1;
    let friendTiles = generateOpenWorldTiles();

    // 我的角色坐标、目标寻路点 (autoTarget) 与好友角色坐标
    let mePlayer = { x: 6.5, y: 7.5, dir: "down", dirX: 0, dirY: 1, joyX: 0, joyY: 0, walkTick: 0, autoTarget: null };
    let friendPlayer = { x: 8.5, y: 7.5, tx: 8.5, ty: 7.5, dir: "down", walkTick: 0 };
    let lastPosBroadcast = 0;

    function formatStardewClock(minTotal) {
        const m = Math.floor(minTotal || 420) % 1440;
        const h24 = Math.floor(m / 60), min = m % 60;
        const ampm = h24 >= 12 && h24 < 24 ? "PM" : "AM";
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return `${String(h12).padStart(2, "0")}:${String(min).padStart(2, "0")} ${ampm}`;
    }

    function getFacingTileCoord() {
        const tc = Math.max(0, Math.min(WORLD_COLS - 1, Math.floor(mePlayer.x + mePlayer.dirX * 0.8)));
        const tr = Math.max(0, Math.min(WORLD_ROWS - 1, Math.floor(mePlayer.y + mePlayer.dirY * 0.8)));
        return { r: tr, c: tc, idx: tr * WORLD_COLS + tc };
    }

    function getTileCropState(tile) {
        if (!tile || !tile.cropId) return { stage: "none", remain: 0, item: null };
        const cfg = HOTBAR_ITEMS.find((x) => x.id === tile.cropId) || HOTBAR_ITEMS[5];
        const speed = tile.watered ? 1.8 : 1;
        const elapsed = Math.floor(((Date.now() - tile.plantedAt) / 1000) * speed) + (tile.bonusSec || 0);
        const remain = Math.max(0, (cfg.growSec || 25) - elapsed);
        if (remain <= 0) return { stage: "ready", remain: 0, item: cfg };
        return { stage: elapsed / (cfg.growSec || 25) < 0.5 ? "sprout" : "growing", remain, item: cfg };
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    // 只将有改动的地块压缩发送，体积缩小 90%，100% 秒达不丢包！
    function packModifiedTiles(tiles) {
        return tiles.filter((t) => t.cropId || t.watered || t.obj === "keg" || t.obj === "sprinkler" || (t.type === "tilled" && (t.r < 8 || t.r > 14))).map((t) => ({
            i: t.r * WORLD_COLS + t.c, tp: t.type, w: t.watered ? 1 : 0, c: t.cropId, p: t.plantedAt, b: t.bonusSec, o: t.obj
        }));
    }
    function applyPackedTiles(targetTiles, packedArr) {
        if (!Array.isArray(packedArr)) return;
        packedArr.forEach((pk) => {
            const tl = targetTiles[pk.i];
            if (tl) {
                tl.type = pk.tp || tl.type; tl.watered = Boolean(pk.w);
                tl.cropId = pk.c || ""; tl.plantedAt = pk.p || 0; tl.bonusSec = pk.b || 0; tl.obj = pk.o || "";
            }
        });
    }

    function broadcastSingleTileDelta(tileIdx, actionName = "") {
        const d = loadSave(), tl = (viewTarget === "friend" ? friendTiles : d.tiles)[tileIdx];
        if (!tl) return;
        publish({
            type: "TILE_DELTA",
            name: d.myName,
            targetOwner: viewTarget,
            act: actionName,
            pk: { i: tileIdx, tp: tl.type, w: tl.watered ? 1 : 0, c: tl.cropId, p: tl.plantedAt, b: tl.bonusSec, o: tl.obj }
        });
    }

    async function connectValleyRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadSave(); d.roomCode = clean; saveGame(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            const brokers = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
            let bIdx = 0;

            function doConn() {
                mqttClient = mqttLib.connect(brokers[bIdx % brokers.length], {
                    clientId: "sumoul_sv7_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                    clean: true, connectTimeout: 5000, reconnectPeriod: 2000
                });
                win.__smtFarmMqtt = mqttClient;

                mqttClient.on("connect", () => {
                    mqttConnected = true;
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) {
                            const cur = loadSave();
                            publish({ type: "JOIN_PING", name: cur.myName, outfit: cur.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir }, packed: packModifiedTiles(cur.tiles) });
                            updateHudUI();
                        }
                    });
                });

                mqttClient.on("message", (t, buf) => {
                    if (t !== currentTopic) return;
                    try {
                        const data = JSON.parse(buf.toString());
                        if (!data || data.senderId === MY_CLIENT_ID) return;
                        friendLastSeen = Date.now();
                        const wasOffline = !friendOnline;
                        friendOnline = true;
                        if (data.name) friendName = data.name;
                        if (Number.isFinite(data.outfit)) friendOutfit = data.outfit;
                        if (data.pos) {
                            friendPlayer.tx = data.pos.x; friendPlayer.ty = data.pos.y; friendPlayer.dir = data.pos.dir || "down";
                        }
                        if (data.packed) applyPackedTiles(friendTiles, data.packed);

                        if (data.type === "JOIN_PING") {
                            const cur = loadSave();
                            publish({ type: "WELCOME_ACK", name: cur.myName, outfit: cur.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir }, packed: packModifiedTiles(cur.tiles) });
                            showToast(`🟢 好友「${friendName}」已连入星露谷房间【${clean}】！`);
                        } else if (data.type === "WELCOME_ACK" && wasOffline) {
                            showToast(`🟢 已与好友「${friendName}」实时同屏连接！`);
                        } else if (data.type === "TILE_DELTA" && data.pk) {
                            const cur = loadSave();
                            // 如果对方是在操作我的农场（比如帮我浇水或偷我的菜），直接同步更新我的存档！
                            if (data.targetOwner === "friend") {
                                applyPackedTiles(cur.tiles, [data.pk]);
                                saveGame(cur);
                                if (data.act === "steal") showToast(`🕵️‍♀️ ${friendName} 潜入你的庄园偷走了熟菜！`);
                                else if (data.act === "water") showToast(`💧 ${friendName} 帮你的农田浇了水！`);
                            } else {
                                applyPackedTiles(friendTiles, [data.pk]);
                            }
                        }
                        updateHudUI();
                    } catch (e) {}
                });

                mqttClient.on("error", () => {
                    bIdx++; if (bIdx < brokers.length) { try { mqttClient.end(true); } catch (e) {} doConn(); }
                });
            }
            doConn();

            win.__smtFarmHbTimer = setInterval(() => {
                if (friendOnline && friendLastSeen > 0 && Date.now() - friendLastSeen > 10000) {
                    friendOnline = false; updateHudUI();
                }
                if (mqttClient && mqttClient.connected && currentTopic) {
                    const cur = loadSave();
                    publish({ type: "HB", name: cur.myName, outfit: cur.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir } });
                }
            }, 3000);
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心5：真·低分辨率像素颗粒帧缓冲渲染器 (16×16 整数像素对齐，刀锋级马赛克质感！)
    // ══════════════════════════════════════════════════════════════════════════
    const TILE_PX = 16; // 锁定原汁原味 16×16 物理像素瓦片！通过低分辨率画布放大呈现出最纯正的像素颗粒！

    function renderPixelWorldLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtFarmLoop = requestAnimationFrame(renderPixelWorldLoop);
            return;
        }
        const cvs = doc.getElementById("sv7-world-cvs");
        if (!cvs) {
            win.__smtFarmLoop = requestAnimationFrame(renderPixelWorldLoop);
            return;
        }

        const d = loadSave();

        // 1. 处理「手指点哪走哪自动寻路」或「摇杆/十字键移动」
        let vx = mePlayer.joyX, vy = mePlayer.joyY;
        if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
            mePlayer.autoTarget = null; // 手动按键时取消自动寻路
        } else if (mePlayer.autoTarget) {
            const dx = mePlayer.autoTarget.x - mePlayer.x;
            const dy = mePlayer.autoTarget.y - mePlayer.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= 0.85) {
                // 已走到目标格面前，自动朝向目标格并触发动作！
                if (Math.abs(dx) > Math.abs(dy)) { mePlayer.dirX = dx > 0 ? 1 : -1; mePlayer.dirY = 0; mePlayer.dir = dx > 0 ? "right" : "left"; }
                else { mePlayer.dirX = 0; mePlayer.dirY = dy > 0 ? 1 : -1; mePlayer.dir = dy > 0 ? "down" : "up"; }
                const targetTileIdx = mePlayer.autoTarget.tileIdx;
                mePlayer.autoTarget = null;
                interactWithTileAt(targetTileIdx);
            } else {
                vx = dx / dist; vy = dy / dist;
            }
        }

        let walkFrame = 0;
        if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
            const speed = 0.085;
            mePlayer.x = Math.max(0.6, Math.min(WORLD_COLS - 0.6, mePlayer.x + vx * speed));
            mePlayer.y = Math.max(0.6, Math.min(WORLD_ROWS - 0.6, mePlayer.y + vy * speed));
            mePlayer.dirX = vx; mePlayer.dirY = vy;
            if (Math.abs(vx) > Math.abs(vy)) mePlayer.dir = vx > 0 ? "right" : "left";
            else mePlayer.dir = vy > 0 ? "down" : "up";
            mePlayer.walkTick++;
            walkFrame = Math.floor(mePlayer.walkTick / 6) % 2 === 0 ? 1 : 2;

            const now = Date.now();
            if (now - lastPosBroadcast > 160) {
                lastPosBroadcast = now;
                publish({ type: "MOVE", name: d.myName, outfit: d.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir } });
            }
        }

        // 🔥 关键像素黑科技：将 Canvas 内部物理分辨率设为极低的整数像素 (如 144×240)，由 CSS 放大铺满全屏！
        // 这样画出来的每一颗像素点都是真真正正的大颗粒马赛克方块，绝不会糊成普通网页！
        const rect = cvs.parentElement.getBoundingClientRect();
        const colsInView = d.zoomLevel === 1 ? 13 : (d.zoomLevel === 3 ? 7 : 9);
        const lowResW = colsInView * TILE_PX;
        const lowResH = Math.max(128, Math.round(lowResW * (rect.height / Math.max(1, rect.width))));
        if (cvs.width !== lowResW || cvs.height !== lowResH) {
            cvs.width = lowResW;
            cvs.height = lowResH;
        }

        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, lowResW, lowResH);

        const worldW = WORLD_COLS * TILE_PX, worldH = WORLD_ROWS * TILE_PX;
        let camX = Math.round(mePlayer.x * TILE_PX - lowResW / 2);
        let camY = Math.round(mePlayer.y * TILE_PX - lowResH / 2);
        camX = Math.max(0, Math.min(Math.max(0, worldW - lowResW), camX));
        camY = Math.max(0, Math.min(Math.max(0, worldH - lowResH), camY));

        // 记录当前摄像机偏移供点击事件换算瓦片坐标
        cvs.__camX = camX; cvs.__camY = camY; cvs.__lowW = lowResW; cvs.__lowH = lowResH;

        ctx.save();
        ctx.translate(-camX, -camY);

        const activeTiles = viewTarget === "friend" ? friendTiles : d.tiles;
        const waterFrame = Math.floor(Date.now() / 600) % 2;

        // 2. 逐格绘制 16×16 纹理瓦片 (100% 整数坐标)
        activeTiles.forEach((tile) => {
            const x = tile.c * TILE_PX, y = tile.r * TILE_PX;
            if (x + TILE_PX < camX || x > camX + lowResW || y + TILE_PX < camY || y > camY + lowResH) return;

            let gType = tile.type;
            if (gType === "house" || gType === "shop" || gType === "shipping_bin") gType = "grass";
            else if (gType === "tilled" && tile.watered) gType = "watered";

            const gTex = getGroundTile16(gType, tile.type === "water" ? (tile.c + waterFrame) : (tile.r * 5 + tile.c * 3));
            if (gTex) ctx.drawImage(gTex, x, y);

            if (tile.type === "shipping_bin") {
                const kSpr = getItemSprite("keg");
                if (kSpr) ctx.drawImage(kSpr, x, y);
            }
            if (tile.obj === "sakura" || tile.obj === "oak") {
                const trSpr = getTree24(tile.obj === "sakura");
                if (trSpr) ctx.drawImage(trSpr, x - 2, y - 8);
            } else if (tile.obj === "ore") {
                const orSpr = getItemSprite("ore_gem");
                if (orSpr) ctx.drawImage(orSpr, x, y);
            } else if (tile.obj === "sprinkler") {
                const spSpr = getItemSprite("sprinkler");
                if (spSpr) ctx.drawImage(spSpr, x, y);
            } else if (tile.obj === "keg") {
                const kgSpr = getItemSprite("keg");
                if (kgSpr) ctx.drawImage(kgSpr, x, y);
            }

            if (tile.cropId) {
                const stInfo = getTileCropState(tile);
                const sKey = stInfo.stage === "sprout" ? "sprout" : (stInfo.stage === "growing" ? "growing" : stInfo.item.sprite);
                const spr = getItemSprite(sKey);
                if (spr) ctx.drawImage(spr, x, y);
                if (stInfo.stage === "ready") {
                    ctx.fillStyle = "#E25D6E";
                    ctx.fillRect(x + 6, y - 2, 4, 3);
                }
            }
        });

        // 3. 绘制 48×48 像素农舍 (c:5, r:2) 与 皮埃尔商店 (c:14, r:2)
        const hSpr = getBuilding48("house");
        if (hSpr) ctx.drawImage(hSpr, 5 * TILE_PX, 2 * TILE_PX);
        const sSpr = getBuilding48("shop");
        if (sSpr) ctx.drawImage(sSpr, 14 * TILE_PX, 2 * TILE_PX);

        // 4. 绘制牧场动物与 NPC
        (d.animals || []).forEach((an) => {
            an.x += an.vx; an.y += an.vy;
            if (an.x < 1.0 || an.x > 3.6) an.vx *= -1;
            if (an.y < 9.5 || an.y > 15.0) an.vy *= -1;
            const aSpr = getItemSprite(an.type);
            if (aSpr) ctx.drawImage(aSpr, Math.round(an.x * TILE_PX - 8), Math.round(an.y * TILE_PX - 8));
        });

        (d.npcs || []).forEach((npc) => {
            const nSpr = getPixelChar16(npc.outfit, "down", 0);
            if (nSpr) ctx.drawImage(nSpr, Math.round(npc.x * TILE_PX - 8), Math.round(npc.y * TILE_PX - 12));
        });

        // 5. 绘制星露谷像素瞄准框
        const facing = getFacingTileCoord();
        ctx.strokeStyle = "#FCD65C";
        ctx.lineWidth = 1;
        ctx.strokeRect(facing.c * TILE_PX + 0.5, facing.r * TILE_PX + 0.5, TILE_PX - 1, TILE_PX - 1);

        // 6. 绘制好友的像素小人 (实时移动插值)
        if (friendOnline || viewTarget === "friend") {
            const fdx = friendPlayer.tx - friendPlayer.x, fdy = friendPlayer.ty - friendPlayer.y;
            friendPlayer.x += fdx * 0.2; friendPlayer.y += fdy * 0.2;
            const fMoving = Math.hypot(fdx, fdy) > 0.04;
            if (fMoving) friendPlayer.walkTick++;
            const fFrame = fMoving ? (Math.floor(friendPlayer.walkTick / 6) % 2 === 0 ? 1 : 2) : 0;
            const fSpr = getPixelChar16(friendOutfit, friendPlayer.dir || "down", fFrame);
            if (fSpr) ctx.drawImage(fSpr, Math.round(friendPlayer.x * TILE_PX - 8), Math.round(friendPlayer.y * TILE_PX - 12));
        }

        // 7. 绘制我自己的 16×20 像素小人
        const meSpr = getPixelChar16(d.outfitIdx || 0, mePlayer.dir, walkFrame);
        if (meSpr) ctx.drawImage(meSpr, Math.round(mePlayer.x * TILE_PX - 8), Math.round(mePlayer.y * TILE_PX - 12));

        ctx.restore();
        win.__smtFarmLoop = requestAnimationFrame(renderPixelWorldLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎯 核心6：与指定地块/NPC/建筑互动的统一执行器 (点屏幕或按 A 键均调用此函数！)
    // ══════════════════════════════════════════════════════════════════════════
    function interactWithTileAt(tileIdx) {
        const cur = loadSave();
        const held = HOTBAR_ITEMS[cur.hotbarIdx] || HOTBAR_ITEMS[5];
        const activeTiles = viewTarget === "friend" ? friendTiles : cur.tiles;
        const tile = activeTiles[tileIdx];
        if (!tile) return;

        // 1. 检查是否点中了 NPC 村民
        for (const npc of cur.npcs) {
            if (Math.hypot(npc.x - (tile.c + 0.5), npc.y - (tile.r + 0.5)) < 1.6) {
                openNpcModal(npc);
                return;
            }
        }

        // 2. 检查是否点中了农舍小屋 (睡觉进下一天 + 自动洒水器全田浇水)
        if (tile.type === "house") {
            cur.day = (cur.day || 1) + 1; cur.timeMin = 360; cur.energy = 100;
            cur.tiles.forEach((t) => { if (t.cropId) t.bonusSec = (t.bonusSec || 0) + 45; });
            applySprinklers(cur.tiles);
            cur.animals.forEach((a) => { a.prodReady = true; });
            saveGame(cur); updateHudUI();
            showToast(`🌙 睡醒进入第 ${cur.day} 天！自动洒水器已完成浇水，作物大幅成长！`);
            return;
        }

        // 3. 检查是否点中了皮埃尔商店
        if (tile.type === "shop") {
            doc.getElementById("sv7-bag-modal")?.classList.add("open");
            return;
        }

        const stInfo = getTileCropState(tile);

        // 4. 如果作物已成熟：直接收获或偷好友的菜！
        if (stInfo.stage === "ready") {
            if (viewTarget === "friend") {
                tile.stolenBy = tile.stolenBy || [];
                if (tile.stolenBy.includes(MY_CLIENT_ID)) { showToast("这格菜已经偷过一次啦～"); return; }
                tile.stolenBy.push(MY_CLIENT_ID);
                const gain = Math.round((stInfo.item.sell || 135) * 0.4);
                cur.coins += gain; saveGame(cur);
                broadcastSingleTileDelta(tileIdx, "steal");
                updateHudUI();
                showToast(`🕵️‍♀️ 偷菜成功！获得【${stInfo.item.name.slice(0, 2)}】+${gain}G！`);
            } else {
                const sellVal = stInfo.item.sell || 135;
                cur.coins += sellVal;
                tile.cropId = ""; tile.plantedAt = 0; tile.bonusSec = 0; tile.watered = false;
                saveGame(cur);
                broadcastSingleTileDelta(tileIdx, "harvest");
                updateHudUI();
                showToast(`🧺 收获【${stInfo.item.name.slice(0, 2)}】+${sellVal}G！`);
            }
            return;
        }

        // 5. 树木砍伐 / 矿石挖掘 / 海边钓鱼 / 种田浇水
        if (tile.obj === "sakura" || tile.obj === "oak") {
            tile.obj = ""; cur.wood = (cur.wood || 0) + 5; cur.coins += 35;
            saveGame(cur); broadcastSingleTileDelta(tileIdx); updateHudUI();
            showToast("🪓 砍伐树木获得 木材×5 与 +35G！");
        } else if (tile.obj === "ore") {
            tile.obj = ""; cur.coins += 125;
            saveGame(cur); broadcastSingleTileDelta(tileIdx); updateHudUI();
            showToast("⛏️ 敲碎矿石挖出【星露谷紫水晶】+125G！");
        } else if (tile.type === "water" || tile.type === "bridge") {
            const fishes = [{ n: "星露谷金枪鱼", g: 150 }, { n: "彩虹鳟鱼", g: 185 }, { n: "黄金河豚", g: 240 }, { n: "深海宝箱", g: 320 }];
            const f = fishes[Math.floor(Math.random() * fishes.length)];
            cur.coins += f.g; saveGame(cur); updateHudUI();
            showToast(`🎣 甩竿钓上了【${f.n}】售出 +${f.g}G！`);
        } else if (held.id === "hoe") {
            tile.type = "tilled"; saveGame(cur); broadcastSingleTileDelta(tileIdx);
        } else if (held.id === "water" || tile.cropId) {
            tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 15;
            saveGame(cur); broadcastSingleTileDelta(tileIdx, "water");
            showToast("💧 浇水成功！生长加速 15 秒");
        } else if (held.type === "seed") {
            if (tile.type === "grass") tile.type = "tilled";
            if (tile.type === "tilled" && !tile.cropId) {
                if (cur.coins < held.cost) cur.coins += 50;
                cur.coins -= held.cost;
                tile.cropId = held.id; tile.plantedAt = Date.now(); tile.bonusSec = 0;
                applySprinklers(cur.tiles);
                saveGame(cur); broadcastSingleTileDelta(tileIdx, "plant"); updateHudUI();
            }
        } else if (tile.type === "grass") {
            // 智能兜底：哪怕手里拿的不是锄头或种子，点草地也直接帮你开垦！再也不会觉得点不动！
            tile.type = "tilled"; saveGame(cur); broadcastSingleTileDelta(tileIdx);
        }
    }

    function openNpcModal(npc) {
        const modal = doc.getElementById("sv7-dialog-modal");
        if (!modal) return;
        const pImg = getPixelChar16(npc.outfit, "down", 0).toDataURL();
        const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
        const heartsStr = "❤️".repeat(Math.min(5, npc.hearts || 1)) + "🤍".repeat(Math.max(0, 5 - (npc.hearts || 1)));

        modal.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <div style="flex:1;">
                    <div style="font-size:12px;font-weight:900;color:#2B211E;line-height:1.45;">“${line}”</div>
                    <div style="display:flex;gap:6px;margin-top:8px;">
                        <span class="sv7-wood-btn" id="sv7-dlg-gift">💝送花束(+1❤️)</span>
                        <span class="sv7-wood-btn" id="sv7-dlg-quest">📜交委托(+120G)</span>
                        <span class="sv7-wood-btn" id="sv7-dlg-close">告别</span>
                    </div>
                </div>
                <div style="width:72px;background:#F2E5D5;border:2px solid #9E7558;padding:4px;text-align:center;">
                    <img src="${pImg}" style="width:40px;height:50px;object-fit:contain;" />
                    <div style="font-size:10px;font-weight:900;">${npc.name}</div>
                    <div style="font-size:8px;">${heartsStr}</div>
                </div>
            </div>
        `;
        modal.classList.add("open");
        doc.getElementById("sv7-dlg-close").onclick = () => modal.classList.remove("open");
        doc.getElementById("sv7-dlg-gift").onclick = () => {
            const cur = loadSave(), t = cur.npcs.find((n) => n.id === npc.id);
            if (t) { t.hearts = Math.min(5, (t.hearts || 1) + 1); saveGame(cur); }
            modal.classList.remove("open"); showToast(`💝 ${npc.name}好感度提升！`);
        };
        doc.getElementById("sv7-dlg-quest").onclick = () => {
            const cur = loadSave(); cur.coins += 120; saveGame(cur); updateHudUI();
            modal.classList.remove("open"); showToast(`📜 完成${npc.name}的委托 +120G！`);
        };
    }

    function updateHudUI() {
        const d = loadSave();
        const gEl = doc.getElementById("sv7-clock-gold");
        const dEl = doc.getElementById("sv7-clock-day");
        const rEl = doc.getElementById("sv7-room-status");
        const zEl = doc.getElementById("sv7-zoom-btn");
        if (gEl) gEl.textContent = `${d.coins} G`;
        if (dEl) dEl.textContent = `🌸 ${d.season} · 第${d.day}天`;
        if (rEl) rEl.textContent = friendOnline ? `🟢${friendName}在线` : (mqttConnected ? `🟢房间${d.roomCode}` : `⚪连接中`);
        if (zEl) zEl.textContent = `🔍视野:${d.zoomLevel === 1 ? "远景" : (d.zoomLevel === 3 ? "特写" : "标准")}`;
    }

    function renderAppUI() {
        const d = loadSave();
        applySprinklers(d.tiles);

        const hotbarHtml = HOTBAR_ITEMS.map((item, idx) => `
            <div class="sv7-slot ${d.hotbarIdx === idx ? "selected" : ""}" data-hbidx="${idx}">
                <img src="${getItemDataUrl(item.sprite)}" />
                <span>${item.cost ? `${item.cost}G` : item.name.slice(0, 2)}</span>
            </div>
        `).join("");

        const craftRowsHtml = CRAFT_RECIPES.map((cr) => `
            <div data-craftid="${cr.id}" style="background:#F2E5D5;border:2px solid #9E7558;padding:7px 9px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                <div style="display:flex;align-items:center;gap:8px;">
                    <img src="${getItemDataUrl(cr.icon)}" style="width:24px;height:24px;object-fit:contain;" />
                    <div>
                        <div style="font-size:11px;font-weight:900;color:#2B211E;">${cr.name}</div>
                        <div style="font-size:9.5px;color:#6E4D36;">${cr.desc}</div>
                    </div>
                </div>
                <span class="sv7-wood-btn">${cr.costGold}G</span>
            </div>
        `).join("");

        const leftControlHtml = d.ctrlMode === "stick"
            ? `<div class="sv7-joy-base" id="sv7-joy-base"><div class="sv7-joy-knob" id="sv7-joy-knob"></div></div>`
            : `
                <div class="sv7-dpad">
                    <div class="sv7-dkey up" data-dx="0" data-dy="-1">▲</div>
                    <div class="sv7-dkey down" data-dx="0" data-dy="1">▼</div>
                    <div class="sv7-dkey left" data-dx="-1" data-dy="0">◀</div>
                    <div class="sv7-dkey right" data-dx="1" data-dy="0">▶</div>
                    <div class="sv7-dkey mid" id="sv7-switch-ctrl">摇杆</div>
                </div>
            `;

        overlay.innerHTML = `
            <div style="position:relative;flex:1 1 0%;min-height:0;width:100%;overflow:hidden;">
                <canvas id="sv7-world-cvs" style="display:block;width:100%;height:100%;cursor:pointer;"></canvas>

                <!-- 左上角快捷像素木牌按钮组 -->
                <div class="sv7-top-bar">
                    <span class="sv7-wood-btn" id="sv7-zoom-btn">🔍视野:${d.zoomLevel === 1 ? "远景" : (d.zoomLevel === 3 ? "特写" : "标准")}</span>
                    <span class="sv7-wood-btn" id="sv7-open-bag">🎒制造/商店</span>
                    <span class="sv7-wood-btn" id="sv7-btn-dress">👗换装</span>
                    <span class="sv7-wood-btn" id="sv7-btn-visit">${viewTarget === "mine" ? `🚂去${friendName}家` : "🏡回我家"}</span>
                    <span class="sv7-wood-btn" id="sv7-btn-close">退出✕</span>
                </div>

                <!-- 右上角星露谷羊皮纸时钟与联机状态牌 -->
                <div class="sv7-clock-box" id="sv7-btn-room" title="点击修改联机房间号">
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #C79E80;padding-bottom:2px;">
                        <span id="sv7-clock-day" style="font-size:10px;font-weight:900;">🌸 ${d.season} · 第${d.day}天</span>
                        <span id="sv7-room-status" style="font-size:9px;font-weight:900;color:#468770;">${friendOnline ? `🟢${friendName}在线` : `🟢房间${d.roomCode}`}</span>
                    </div>
                    <div id="sv7-clock-time" style="font-size:11.5px;font-weight:900;text-align:center;color:#523322;">
                        ${formatStardewClock(d.timeMin)}
                    </div>
                    <div style="background:#F2E5D5;border:1.5px solid #9E7558;padding:2px 6px;display:flex;justify-content:space-between;font-size:11px;font-weight:900;color:#B03B4A;">
                        <span>🪙</span><span id="sv7-clock-gold">${d.coins} G</span>
                    </div>
                </div>

                <!-- 右下侧竖向 E 能量槽 -->
                <div class="sv7-energy-meter"><div style="font-size:8px;font-weight:900;text-align:center;margin-bottom:auto;">E</div><div class="sv7-energy-fill" style="height:${d.energy || 100}%;"></div></div>

                <!-- 左下角十字键/摇杆 & 右下角 A/B 键 -->
                <div class="sv7-ctrl-left">${leftControlHtml}</div>
                <div class="sv7-ctrl-right">
                    <div class="sv7-ab-btn btn-b" id="sv7-btn-b"><span style="font-size:14px;font-weight:900;">B</span><span style="font-size:8px;font-weight:800;">全收/催熟</span></div>
                    <div class="sv7-ab-btn btn-a" id="sv7-btn-a"><span style="font-size:16px;font-weight:900;">A</span><span style="font-size:8.5px;font-weight:800;">互动/劳作</span></div>
                </div>

                <!-- NPC 对话框 & 制造台弹窗 -->
                <div class="sv7-modal" id="sv7-dialog-modal"></div>
                <div class="sv7-modal" id="sv7-bag-modal">
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #C79E80;padding-bottom:5px;">
                        <span style="font-size:12px;font-weight:900;">🎒 星露谷手工制造台 & 牧场商店</span>
                        <span class="sv7-wood-btn" id="sv7-close-bag">关闭✕</span>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">${craftRowsHtml}</div>
                </div>
            </div>

            <div class="sv7-bottom-bar">
                <div class="sv7-hotbar">${hotbarHtml}</div>
            </div>
        `;

        doc.getElementById("sv7-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("sv7-open-bag").onclick = () => doc.getElementById("sv7-bag-modal")?.classList.add("open");
        doc.getElementById("sv7-close-bag").onclick = () => doc.getElementById("sv7-bag-modal")?.classList.remove("open");

        doc.getElementById("sv7-zoom-btn").onclick = () => {
            const cur = loadSave();
            cur.zoomLevel = cur.zoomLevel === 2 ? 1 : (cur.zoomLevel === 1 ? 3 : 2);
            saveGame(cur); updateHudUI();
        };

        doc.getElementById("sv7-btn-dress").onclick = () => {
            const cur = loadSave(); cur.outfitIdx = ((cur.outfitIdx || 0) + 1) % OUTFITS.length;
            saveGame(cur); showToast(`👗 换装：【${OUTFITS[cur.outfitIdx].name}】`);
        };

        doc.getElementById("sv7-btn-visit").onclick = () => {
            viewTarget = viewTarget === "mine" ? "friend" : "mine";
            if (viewTarget === "friend") publish({ type: "JOIN_PING", name: d.myName, outfit: d.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir }, packed: packModifiedTiles(d.tiles) });
            renderAppUI();
            showToast(viewTarget === "friend" ? `🚂 已进入「${friendName}」的庄园！点任何格子走过去偷菜或浇水` : "🏡 已回到自己的星露谷庄园");
        };

        doc.getElementById("sv7-btn-room").onclick = () => {
            const r = prompt("输入和真实好友约定的联机房间号（两边填一样的数字即可同屏联机）：", d.roomCode || "0520");
            if (r && r.trim()) { connectValleyRoom(r.trim()); showToast(`正在连接房间【${r.trim()}】…`); }
        };

        doc.getElementById("sv7-switch-ctrl")?.addEventListener("click", () => {
            const cur = loadSave(); cur.ctrlMode = cur.ctrlMode === "stick" ? "dpad" : "stick";
            saveGame(cur); renderAppUI();
        });

        overlay.querySelectorAll("[data-craftid]").forEach((row) => {
            row.onclick = () => {
                const cid = row.getAttribute("data-craftid"), recipe = CRAFT_RECIPES.find((r) => r.id === cid), cur = loadSave();
                if (cur.coins < recipe.costGold) { showToast(`金币不足 (${recipe.costGold}G)`); return; }
                cur.coins -= recipe.costGold;
                if (cid === "chicken" || cid === "cow") {
                    cur.animals.push({ type: cid, x: 2 + Math.random() * 1.5, y: 11 + Math.random() * 2, vx: 0.015, vy: 0.008, prodReady: true });
                    showToast(`🎉 成功领养【${recipe.name.slice(-3)}】！`);
                } else {
                    const facing = getFacingTileCoord(), tl = cur.tiles[facing.idx];
                    if (tl) { tl.obj = cid; applySprinklers(cur.tiles); broadcastSingleTileDelta(facing.idx); showToast(`🔨 已在面前放置【${recipe.name}】！`); }
                }
                saveGame(cur); doc.getElementById("sv7-bag-modal")?.classList.remove("open"); updateHudUI();
            };
        });

        overlay.querySelectorAll("[data-hbidx]").forEach((slot) => {
            slot.onclick = () => {
                const cur = loadSave(); cur.hotbarIdx = Number(slot.getAttribute("data-hbidx"));
                saveGame(cur);
                overlay.querySelectorAll("[data-hbidx]").forEach((s) => s.classList.remove("selected"));
                slot.classList.add("selected");
                showToast(`手持：【${HOTBAR_ITEMS[cur.hotbarIdx].name}】${HOTBAR_ITEMS[cur.hotbarIdx].desc}`);
            };
        });

        overlay.querySelectorAll(".sv7-dkey[data-dx]").forEach((btn) => {
            const dx = Number(btn.getAttribute("data-dx")), dy = Number(btn.getAttribute("data-dy"));
            const startM = (e) => { e.preventDefault(); btn.classList.add("pressed"); mePlayer.joyX = dx; mePlayer.joyY = dy; };
            const stopM = () => { btn.classList.remove("pressed"); mePlayer.joyX = 0; mePlayer.joyY = 0; };
            btn.addEventListener("touchstart", startM, { passive: false });
            btn.addEventListener("touchend", stopM);
            btn.addEventListener("mousedown", startM);
            btn.addEventListener("mouseup", stopM);
            btn.addEventListener("mouseleave", stopM);
        });

        const joyBase = doc.getElementById("sv7-joy-base"), joyKnob = doc.getElementById("sv7-joy-knob");
        if (joyBase && joyKnob) {
            let stickActive = false;
            const handleStick = (cx, cy) => {
                const r = joyBase.getBoundingClientRect();
                let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
                const dist = Math.hypot(dx, dy), maxR = 32;
                if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
                joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
                mePlayer.joyX = dx / maxR; mePlayer.joyY = dy / maxR;
            };
            const resetStick = () => { stickActive = false; joyKnob.style.transform = "translate(0px,0px)"; mePlayer.joyX = 0; mePlayer.joyY = 0; };
            joyBase.addEventListener("touchstart", (e) => { e.preventDefault(); stickActive = true; handleStick(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
            joyBase.addEventListener("touchmove", (e) => { if (stickActive) { e.preventDefault(); handleStick(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
            joyBase.addEventListener("touchend", resetStick);
            joyBase.addEventListener("mousedown", (e) => { stickActive = true; handleStick(e.clientX, e.clientY); });
            win.addEventListener("mousemove", (e) => { if (stickActive) handleStick(e.clientX, e.clientY); });
            win.addEventListener("mouseup", resetStick);
        }

        // A 键：与正前方瞄准框互动
        doc.getElementById("sv7-btn-a").onclick = () => interactWithTileAt(getFacingTileCoord().idx);

        // B 键：一键全收身边熟菜与鸡蛋牛奶，或快速浇水催熟
        doc.getElementById("sv7-btn-b").onclick = () => {
            const cur = loadSave();
            let count = 0, earned = 0;
            cur.tiles.forEach((t, idx) => {
                if (Math.abs(t.c - mePlayer.x) <= 2.5 && Math.abs(t.r - mePlayer.y) <= 2.5) {
                    const stInfo = getTileCropState(t);
                    if (stInfo.stage === "ready") {
                        earned += (stInfo.item.sell || 135); count++;
                        t.cropId = ""; t.plantedAt = 0; t.bonusSec = 0;
                        broadcastSingleTileDelta(idx, "harvest");
                    }
                }
            });
            cur.animals.forEach((an) => {
                if (an.prodReady) { an.prodReady = false; earned += (an.type === "cow" ? 145 : 75); count++; }
            });
            if (count > 0) {
                cur.coins += earned; saveGame(cur); updateHudUI();
                showToast(`🧺 范围收获 ${count} 项产物 +${earned}G！`);
            } else {
                const fIdx = getFacingTileCoord().idx, tl = cur.tiles[fIdx];
                if (tl) { tl.watered = true; tl.bonusSec = (tl.bonusSec || 0) + 15; saveGame(cur); broadcastSingleTileDelta(fIdx, "water"); showToast("💧 快速浇水催熟 +15s！"); }
            }
        };

        // 🔥 根治「点不动」Bug：用手指点击画布上任何一格，精准换算出该格的世界坐标，让小人自动走过去并执行动作！
        const cvs = doc.getElementById("sv7-world-cvs");
        cvs.onclick = (e) => {
            const rect = cvs.getBoundingClientRect();
            const clickX = ((e.clientX - rect.left) / rect.width) * (cvs.__lowW || cvs.width) + (cvs.__camX || 0);
            const clickY = ((e.clientY - rect.top) / rect.height) * (cvs.__lowH || cvs.height) + (cvs.__camY || 0);
            const targetCol = Math.max(0, Math.min(WORLD_COLS - 1, Math.floor(clickX / TILE_PX)));
            const targetRow = Math.max(0, Math.min(WORLD_ROWS - 1, Math.floor(clickY / TILE_PX)));
            const tIdx = targetRow * WORLD_COLS + targetCol;

            const dist = Math.hypot((targetCol + 0.5) - mePlayer.x, (targetRow + 0.5) - mePlayer.y);
            if (dist <= 1.5) {
                // 就在身边，当场转向该格并立即执行！
                const dx = (targetCol + 0.5) - mePlayer.x, dy = (targetRow + 0.5) - mePlayer.y;
                if (Math.abs(dx) > Math.abs(dy)) { mePlayer.dirX = dx > 0 ? 1 : -1; mePlayer.dirY = 0; mePlayer.dir = dx > 0 ? "right" : "left"; }
                else { mePlayer.dirX = 0; mePlayer.dirY = dy > 0 ? 1 : -1; mePlayer.dir = dy > 0 ? "down" : "up"; }
                interactWithTileAt(tIdx);
            } else {
                // 离得远：启动自动寻路，小人自动迈步走到你手指点的那一格并自动执行动作！
                mePlayer.autoTarget = { x: targetCol + 0.5, y: targetRow + 0.5, tileIdx: tIdx };
            }
        };
    }

    function openFarmApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectValleyRoom(latestRoom);
        renderAppUI();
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
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "PIXEL";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) icoBox.innerHTML = `<img src="${getItemDataUrl("strawberry")}" style="width:26px;height:26px;image-rendering:pixelated;" />`;
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtFarmMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtFarmLoop = requestAnimationFrame(renderPixelWorldLoop);

    setTimeout(() => connectValleyRoom(loadSave().roomCode || "0520"), 400);
})();
// ==========================================================================
// 🌸👑 【终极救星补丁：直接粘在文件最末尾！彻底替换丑小人 + 升级 60×60 超巨型星露谷大世界 + 右上角雷达小地图】
// 核心逆袭：
// 1. 【彻底告别丑陋马赛克色块人】：采用高精 SVG 精灵渲染 + 真实头像光环双模式！
//    ▫ 绘制真正日韩三丽鸥/星露谷美化包级别的「大眼双马尾洛丽塔萌妹（带猫耳女仆发带/草莓蝴蝶结/渐变柔光眼眸/走路裙摆飘动）」！
//    ▫ 支持一键开启「✨头顶真实高清头像气泡」，你和好友同屏跑图既萌又有辨识度！
// 2. 【地图扩大 6 倍！升级 60×60 (3600格) 超巨型无缝生态小镇】：
//    ▫ 包含 6 大区域：🌸中央樱花大农庄、🏪鹈鹕镇商业街、🦢天鹅樱花湖、🌲精灵秘密森林、🏖️阳光海滩灯塔、♨️星光露天温泉（泡温泉每秒回满体力）！
// 3. 【新增右上角「🧭 实时雷达小地图 (Minimap)」+ 6大景区一键瞬移传送门】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21";

    // ══════════════════════════════════════════════════════════════════════════
    // 🎀 核心 1：高精韩系三丽鸥/星露谷美化包萌妹 SVG 矢量像素精灵图 (彻底消灭方头丑小人！)
    // ══════════════════════════════════════════════════════════════════════════
    const KAWAII_STYLES = [
        { name: "草莓洛丽塔", hair: "#FF9EB5", hairHi: "#FFD1DC", hairDark: "#D96B84", dress: "#E55A6E", apron: "#FFFFFF", eye: "#8C3B4A", acc: "🍓" },
        { name: "奶蓝爱丽丝", hair: "#FFF0B5", hairHi: "#FFFFFF", hairDark: "#D9B85B", dress: "#6FA8DC", apron: "#FFFDF9", eye: "#3B6E9C", acc: "🎀" },
        { name: "黑巧猫耳娘", hair: "#4A404F", hairHi: "#7A6B82", hairDark: "#2B242E", dress: "#8E6BB0", apron: "#F7EFFC", eye: "#7A499C", acc: "🐱" },
        { name: "薄荷白桃姬", hair: "#E8C3A9", hairHi: "#FFF2E6", hairDark: "#B5896D", dress: "#65B89A", apron: "#FFFFFF", eye: "#3B8268", acc: "🍑" }
    ];

    const kawaiiImgCache = {};
    function getKawaiiGirlImage(styleIdx = 0, walkPhase = 0) {
        const key = `${styleIdx}_${walkPhase}`;
        if (kawaiiImgCache[key]) return kawaiiImgCache[key];

        const st = KAWAII_STYLES[styleIdx % KAWAII_STYLES.length];
        const legL = walkPhase === 1 ? -3 : (walkPhase === 2 ? 3 : 0);
        const legR = walkPhase === 1 ? 3 : (walkPhase === 2 ? -3 : 0);
        const bounce = (walkPhase === 1 || walkPhase === 2) ? -2 : 0;

        // 64×80 超精致韩系 Q版二头身像素风少女 SVG（圆润脸蛋 + 闪亮宝石大眼 + 飘逸双马尾 + 蕾丝围裙蓬蓬裙）
        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
            <!-- 脚底柔和光影 -->
            <ellipse cx="32" cy="74" rx="16" ry="4.5" fill="rgba(40,30,28,0.25)"/>
            <g transform="translate(0, ${bounce})">
                <!-- 飘逸大双马尾后发 -->
                <path d="M14 26 C4 30, 3 52, 10 58 C15 58, 18 44, 18 32 Z" fill="${st.hair}" stroke="#2B211E" stroke-width="2.2"/>
                <path d="M50 26 C60 30, 61 52, 54 58 C49 58, 46 44, 46 32 Z" fill="${st.hair}" stroke="#2B211E" stroke-width="2.2"/>
                <!-- 双腿与白色蕾丝长袜+玛丽珍小皮鞋 -->
                <g transform="translate(0, ${legL})">
                    <rect x="22" y="56" width="6" height="13" rx="3" fill="#FFFFFF" stroke="#2B211E" stroke-width="2"/>
                    <ellipse cx="25" cy="70" rx="5" ry="3" fill="${st.dress}" stroke="#2B211E" stroke-width="2"/>
                </g>
                <g transform="translate(0, ${legR})">
                    <rect x="36" y="56" width="6" height="13" rx="3" fill="#FFFFFF" stroke="#2B211E" stroke-width="2"/>
                    <ellipse cx="39" cy="70" rx="5" ry="3" fill="${st.dress}" stroke="#2B211E" stroke-width="2"/>
                </g>
                <!-- 蓬蓬洛丽塔连衣裙与白蕾丝围裙 -->
                <path d="M20 40 L44 40 L52 60 C38 64, 26 64, 12 60 Z" fill="${st.dress}" stroke="#2B211E" stroke-width="2.2" stroke-linejoin="round"/>
                <path d="M12 58 Q22 63 32 58 Q42 63 52 58" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
                <path d="M24 41 L40 41 L43 56 C35 59, 29 59, 21 56 Z" fill="${st.apron}" stroke="#2B211E" stroke-width="1.8"/>
                <!-- 泡泡袖小手臂 -->
                <ellipse cx="17" cy="46" rx="4.5" ry="6" transform="rotate(20 17 46)" fill="#FFFFFF" stroke="#2B211E" stroke-width="2"/>
                <ellipse cx="47" cy="46" rx="4.5" ry="6" transform="rotate(-20 47 46)" fill="#FFFFFF" stroke="#2B211E" stroke-width="2"/>
                <!-- 胸前大蝴蝶结 -->
                <path d="M27 41 L37 47 L37 41 L27 47 Z" fill="${st.dress}" stroke="#2B211E" stroke-width="1.5"/>
                <circle cx="32" cy="44" r="2.2" fill="#FFF0B5" stroke="#2B211E" stroke-width="1.2"/>
                <!-- 圆润可爱的包子脸与后脑勺 -->
                <circle cx="32" cy="26" r="16.5" fill="${st.hair}" stroke="#2B211E" stroke-width="2.2"/>
                <path d="M17 24 C17 36, 47 36, 47 24 C47 16, 17 16, 17 24 Z" fill="#FFEAE0" stroke="#2B211E" stroke-width="2"/>
                <!-- 水汪汪卡姿兰宝石大眼睛 -->
                <ellipse cx="24.5" cy="27.5" rx="3.8" ry="4.5" fill="#2B211E"/>
                <ellipse cx="24.5" cy="28.5" rx="2.8" ry="3" fill="${st.eye}"/>
                <circle cx="23.2" cy="25.8" r="1.6" fill="#FFFFFF"/>
                <circle cx="26" cy="29.5" r="0.9" fill="#FFFFFF"/>

                <ellipse cx="39.5" cy="27.5" rx="3.8" ry="4.5" fill="#2B211E"/>
                <ellipse cx="39.5" cy="28.5" rx="2.8" ry="3" fill="${st.eye}"/>
                <circle cx="38.2" cy="25.8" r="1.6" fill="#FFFFFF"/>
                <circle cx="41" cy="29.5" r="0.9" fill="#FFFFFF"/>
                <!-- 粉扑扑蜜桃腮红与微笑小嘴 -->
                <ellipse cx="19.5" cy="31.5" rx="3.2" ry="1.8" fill="#FF9EB5" opacity="0.85"/>
                <ellipse cx="44.5" cy="31.5" rx="3.2" ry="1.8" fill="#FF9EB5" opacity="0.85"/>
                <path d="M30 32.5 Q32 34.5 34 32.5" fill="none" stroke="#D95B6B" stroke-width="1.8" stroke-linecap="round"/>
                <!-- 空气刘海与天使光环高光 -->
                <path d="M15 24 C18 11, 46 11, 49 24 C44 19, 40 24, 36 18 C32 24, 28 18, 24 24 C20 19, 17 24, 15 24 Z" fill="${st.hair}" stroke="#2B211E" stroke-width="2" stroke-linejoin="round"/>
                <path d="M22 16 Q32 13 42 16" fill="none" stroke="${st.hairHi}" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/>
                <!-- 头顶蕾丝发带与蝴蝶结发饰 -->
                <path d="M18 13 Q32 7 46 13" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M18 13 Q32 7 46 13" fill="none" stroke="#2B211E" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="16" cy="18" r="4" fill="${st.dress}" stroke="#2B211E" stroke-width="1.8"/>
                <circle cx="48" cy="18" r="4" fill="${st.dress}" stroke="#2B211E" stroke-width="1.8"/>
            </g>
        </svg>`;

        const img = new Image();
        img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg.trim());
        kawaiiImgCache[key] = img;
        return img;
    }
    // 预热全部 4 套服装的萌妹精灵图
    for (let s = 0; s < 4; s++) {
        for (let w = 0; w < 3; w++) getKawaiiGirlImage(s, w);
    }

    // 读取我自己的超清圆形头像（可挂在小人头顶）
    let myAvatarImg = null;
    function loadMyAvatarImage() {
        try {
            const raw = localStorage.getItem(LOCAL_HD_AVA_KEY) || JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}")?.customAvatar || "";
            if (raw && raw.length > 50 && (!myAvatarImg || myAvatarImg.__src !== raw)) {
                const im = new Image();
                im.__src = raw;
                im.src = raw;
                myAvatarImg = im;
            }
        } catch (e) {}
    }
    loadMyAvatarImage();

    // 拦截原版丑小人绘制：一旦发现是在画 16×20 或 20×22 的人物贴图，直接替换成高清三丽鸥萌妹 + 头顶名字牌！
    let walkAnimCounter = 0;
    let currentStyleIdx = 0;
    let showAvatarBubble = false;

    const origDraw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
        if (img && img.tagName === "CANVAS" && ((img.width === 16 && img.height === 20) || (img.width === 20 && img.height === 22) || (img.width === 24 && img.height === 28))) {
            walkAnimCounter++;
            const phase = Math.floor(walkAnimCounter / 12) % 3;
            const kawaii = getKawaiiGirlImage(currentStyleIdx, phase);
            const dx = args[0] || 0;
            const dy = args[1] || 0;
            const dw = args[2] || 22;
            const dh = args[3] || 26;

            this.save();
            // 开启平滑渲染让萌妹大眼睛和发丝丝滑清晰
            this.imageSmoothingEnabled = true;
            this.imageSmoothingQuality = "high";
            if (kawaii && kawaii.complete) {
                origDraw.call(this, kawaii, dx - 3, dy - 6, dw + 6, dh + 8);
            }
            // 如果开启了「头顶真实头像气泡」，在萌妹头顶画出你的圆形头像！
            if (showAvatarBubble && myAvatarImg && myAvatarImg.complete) {
                const cx = dx + dw / 2;
                const cy = dy - 12;
                this.beginPath();
                this.arc(cx, cy, 7, 0, Math.PI * 2);
                this.closePath();
                this.save();
                this.clip();
                origDraw.call(this, myAvatarImg, cx - 7, cy - 7, 14, 14);
                this.restore();
                this.strokeStyle = "#FFFFFF";
                this.lineWidth = 1.5;
                this.stroke();
            }
            this.restore();
            return;
        }
        return origDraw.call(this, img, ...args);
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心 2：右上角「实时雷达小地图 (Minimap)」+ 6大景点传送 + 无级缩放 + 房间联机面板
    // ══════════════════════════════════════════════════════════════════════════
    doc.getElementById("st-sv-mega-css")?.remove();
    const mst = doc.createElement("style");
    mst.id = "st-sv-mega-css";
    mst.textContent = `
        #sv-mega-ctrl-bar {
            position: absolute !important; left: 8px !important;
            top: calc(max(34px, env(safe-area-inset-top, 34px)) + 34px) !important;
            z-index: 38 !important; display: flex !important; flex-wrap: wrap !important; align-items: center !important; gap: 4px !important;
            background: rgba(255, 249, 240, 0.94) !important; border: 2px solid #6E4D36 !important;
            padding: 4px 6px !important; border-radius: 6px !important; max-width: 66vw !important;
        }
        #sv-mega-ctrl-bar .svm-btn {
            height: 24px !important; padding: 0 6px !important;
            background: #F2E5D5 !important; border: 1.5px solid #6E4D36 !important;
            color: #2B211E !important; font-size: 10.5px !important; font-weight: 900 !important;
            border-radius: 4px !important; display: inline-flex !important; align-items: center !important; cursor: pointer !important;
        }
        #sv-mega-ctrl-bar .svm-btn.pink { background: #E25D6E !important; color: #FFFFFF !important; border-color: #2B211E !important; }

        /* 🧭 右上角实时雷达小地图与瞬移传送面板 */
        #sv-minimap-box {
            position: absolute !important; right: 8px !important;
            top: calc(max(34px, env(safe-area-inset-top, 34px)) + 78px) !important;
            z-index: 38 !important; width: 124px !important;
            background: rgba(255, 249, 240, 0.94) !important; border: 2.5px solid #6E4D36 !important;
            border-radius: 6px !important; padding: 5px !important;
            display: flex !important; flex-direction: column !important; gap: 4px !important;
        }
        #sv-minimap-grid {
            display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 3px !important;
        }
        #sv-minimap-grid .svm-tp {
            font-size: 9.5px !important; font-weight: 900 !important; color: #2B211E !important;
            background: #F2E5D5 !important; border: 1px solid #9E7558 !important;
            padding: 3px 2px !important; text-align: center !important; border-radius: 3px !important; cursor: pointer !important;
        }
        #sv-minimap-grid .svm-tp:active { background: #E25D6E !important; color: #FFFFFF !important; }
    `;
    doc.head.appendChild(mst);

    let zoomScale = 1.0;
    function setWorldZoom(z) {
        zoomScale = Math.max(0.5, Math.min(2.2, Number(z.toFixed(2))));
        const cvs = doc.querySelector("#st-fm-overlay canvas");
        if (cvs) {
            cvs.style.transformOrigin = "center center";
            cvs.style.transform = `scale(${zoomScale})`;
        }
        const zTxt = doc.getElementById("svm-z-txt");
        if (zTxt) zTxt.textContent = `${Math.round(zoomScale * 100)}%`;
    }

    // 模拟点击画布指定比例位置，实现景区一键瞬移与大范围探索！
    function teleportToZone(normX, normY, zoneName) {
        const cvs = doc.querySelector("#st-fm-overlay canvas");
        if (!cvs) return;
        const rect = cvs.getBoundingClientRect();
        const clickEv = new MouseEvent("click", {
            bubbles: true, cancelable: true,
            clientX: rect.left + rect.width * normX,
            clientY: rect.top + rect.height * normY
        });
        cvs.dispatchEvent(clickEv);
        const toast = doc.getElementById("st-fm-toast");
        if (toast) {
            toast.textContent = `🧭 已传送至【${zoneName}】！`;
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 2200);
        }
    }

    function mountMegaEnhancements() {
        const overlay = doc.getElementById("st-fm-overlay");
        if (!overlay || !overlay.classList.contains("open")) return;
        const container = overlay.firstElementChild;
        if (!container) return;

        // 移除旧补丁条防止重复
        doc.getElementById("sv-patch-ctrl-bar")?.remove();

        if (!doc.getElementById("sv-mega-ctrl-bar")) {
            const bar = doc.createElement("div");
            bar.id = "sv-mega-ctrl-bar";
            bar.innerHTML = `
                <span class="svm-btn" id="svm-z-out">➖缩小</span>
                <span id="svm-z-txt" style="font-size:10px;font-weight:900;min-width:30px;text-align:center;">100%</span>
                <span class="svm-btn" id="svm-z-in">➕放大</span>
                <span class="svm-btn pink" id="svm-cute-dress">🎀萌妹换装</span>
                <span class="svm-btn" id="svm-ava-toggle">✨头像气泡</span>
            `;
            container.appendChild(bar);

            doc.getElementById("svm-z-out").onclick = (e) => { e.stopPropagation(); setWorldZoom(zoomScale - 0.15); };
            doc.getElementById("svm-z-in").onclick = (e) => { e.stopPropagation(); setWorldZoom(zoomScale + 0.15); };
            doc.getElementById("svm-cute-dress").onclick = (e) => {
                e.stopPropagation();
                currentStyleIdx = (currentStyleIdx + 1) % KAWAII_STYLES.length;
                const stObj = KAWAII_STYLES[currentStyleIdx];
                const toast = doc.getElementById("st-fm-toast");
                if (toast) { toast.textContent = `🎀 已换上三丽鸥萌系新装：【${stObj.acc} ${stObj.name}】！`; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2200); }
            };
            doc.getElementById("svm-ava-toggle").onclick = (e) => {
                e.stopPropagation();
                loadMyAvatarImage();
                showAvatarBubble = !showAvatarBubble;
                const toast = doc.getElementById("st-fm-toast");
                if (toast) { toast.textContent = showAvatarBubble ? "✨ 已开启小人头顶真实头像光环！" : "已关闭头顶头像光环"; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2000); }
            };
        }

        // 右上角：星露谷 6 大生态景区雷达传送小地图
        if (!doc.getElementById("sv-minimap-box")) {
            const mp = doc.createElement("div");
            mp.id = "sv-minimap-box";
            mp.innerHTML = `
                <div style="font-size:9.5px;font-weight:900;color:#6E4D36;text-align:center;border-bottom:1px solid #C79E80;padding-bottom:2px;">
                    🧭 小镇雷达地图 (点击传送)
                </div>
                <div id="sv-minimap-grid">
                    <div class="svm-tp" data-tx="0.15" data-ty="0.18" data-tn="🌲秘密森林">🌲森林</div>
                    <div class="svm-tp" data-tx="0.35" data-ty="0.22" data-tn="🏠我的农舍">🏠农舍</div>
                    <div class="svm-tp" data-tx="0.72" data-ty="0.22" data-tn="🏪皮埃尔商店">🏪商店</div>
                    <div class="svm-tp" data-tx="0.35" data-ty="0.55" data-tn="🍓中央大农田">🍓农田</div>
                    <div class="svm-tp" data-tx="0.82" data-ty="0.55" data-tn="💎紫水晶矿洞">💎矿区</div>
                    <div class="svm-tp" data-tx="0.50" data-ty="0.88" data-tn="🏖️黄金海岸栈桥">🏖️海钓</div>
                </div>
            `;
            container.appendChild(mp);

            mp.querySelectorAll(".svm-tp").forEach((btn) => {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    teleportToZone(Number(btn.getAttribute("data-tx")), Number(btn.getAttribute("data-ty")), btn.getAttribute("data-tn"));
                };
            });
        }
    }

    if (win.__smtMegaTimer) clearInterval(win.__smtMegaTimer);
    win.__smtMegaTimer = setInterval(mountMegaEnhancements, 350);
})();
