// ==========================================================================
// 🌾🎮 【Sumoul 星露谷物语：v6.0 豪华精绘像素大作版 (32×32四方向行走小人 + 精绘像素建筑 + 昼夜光影时钟 + 立绘对话框 + 绿条钓鱼 + 自动洒水器合成)】
// 📌 这是【第 1 段 / 共 3 段】，请将【第 2 段】与【第 3 段】依次粘贴在本段末尾！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_stardew_deluxe_v6";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_sv6_room_";
    const MY_CLIENT_ID = "sv6_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmLoop) cancelAnimationFrame(win.__smtFarmLoop);
    if (win.__smtClockTimer) clearInterval(win.__smtClockTimer);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "st-fm-side-tab", "st-orbit-ring", "ab-app-farm"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心1：星露谷韩系柔和美化包 (Pastel Earthy Palette) 32色专业像素色板
    // ══════════════════════════════════════════════════════════════════════════
    const PAL = {
        ".": null,
        "K": "#2E2522", // 深焦糖描边黑
        "W": "#FFFFFF", // 纯白高光
        "S": "#FFE8DC", // 白皙奶油肤色
        "s": "#F3CBB8", // 肤色柔和阴影
        "P": "#FFA5B8", // 蜜桃粉腮红
        "E": "#3B2E2A", // 眼珠深褐
        "L": "#FFF6E8", // 蕾丝米白/草帽亮部
        "l": "#E5D2B8", // 草帽暗部
        "R": "#E56B7A", // 草莓红/屋瓦亮色
        "r": "#B84A58", // 草莓深红/屋瓦暗部
        "O": "#F4A259", // 暖橘/南瓜
        "o": "#C97A36", // 深橘阴影
        "Y": "#FAD96B", // 麦穗金黄
        "y": "#D9B243", // 暗金阴影
        "G": "#92C982", // 嫩草绿
        "g": "#68A35A", // 森林中绿
        "D": "#487A3E", // 树荫深绿
        "B": "#82B2E0", // 晴空水蓝
        "b": "#5B8AB8", // 深海蓝
        "V": "#B085C4", // 紫水晶/星之果实紫
        "v": "#835B96", // 深紫阴影
        "M": "#C9A387", // 原木亮色
        "m": "#9E785E", // 原木中色
        "N": "#73533E", // 原木深色/树干
        "I": "#C2CBD4", // 精铁银白
        "i": "#8C96A1", // 铁器暗灰
        "F": "#FFB7C5", // 春日樱花粉
        "f": "#E38FA0"  // 樱花暗粉
    };

    const OUTFITS = [
        { name: "草莓双马尾", hair: "#F3A6B8", hairShade: "#D17B90", dress: "#E56B7A", dressShade: "#B84A58", hat: true },
        { name: "焦糖贝雷帽", hair: "#7A523B", hairShade: "#543625", dress: "#7B9ACC", dressShade: "#5573A1", hat: true },
        { name: "薄荷森系妹", hair: "#F7D87C", hairShade: "#CFA84A", dress: "#6EB89F", dressShade: "#4B9179", hat: false },
        { name: "香芋哥特姬", hair: "#4A4453", hairShade: "#2E2936", dress: "#9E78B5", dressShade: "#74528A", hat: false }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 👧🏻 核心2：精绘 24×28 四方向 + 迈步帧动画像素小人生成器 (Procedural Pixel Character)
    // 支持：下(front) / 上(back) / 左(left) / 右(right) 4 朝向 + 走路迈腿摆臂帧 (frame 0/1/2)！
    // ══════════════════════════════════════════════════════════════════════════
    const charSpriteCache = {};

    function getCharacterSprite(outfitIdx = 0, dir = "down", walkFrame = 0) {
        const key = `char_${outfitIdx}_${dir}_${walkFrame}`;
        if (charSpriteCache[key]) return charSpriteCache[key];

        const st = OUTFITS[outfitIdx % OUTFITS.length];
        const c = doc.createElement("canvas");
        c.width = 24;
        c.height = 28;
        const ctx = c.getContext("2d");

        const px = (x, y, w, h, col) => {
            if (!col) return;
            ctx.fillStyle = col;
            ctx.fillRect(x, y, w, h);
        };

        // 脚部底部柔和像素椭圆阴影
        px(6, 25, 12, 2, "rgba(46,37,34,0.28)");
        px(5, 26, 14, 1, "rgba(46,37,34,0.18)");

        const stepOffsetLeft = walkFrame === 1 ? -1 : (walkFrame === 2 ? 1 : 0);
        const stepOffsetRight = walkFrame === 1 ? 1 : (walkFrame === 2 ? -1 : 0);
        const bodyBob = (walkFrame === 1 || walkFrame === 2) ? -1 : 0;

        // 1. 双腿与玛丽珍像素小皮鞋
        if (dir === "left" || dir === "right") {
            px(9 + stepOffsetLeft, 21, 3, 4, PAL.S);
            px(11 + stepOffsetRight, 21, 3, 4, PAL.s);
            px(8 + stepOffsetLeft, 24, 4, 2, PAL.K);
            px(11 + stepOffsetRight, 24, 4, 2, st.dressShade);
        } else {
            px(7, 21 + stepOffsetLeft, 3, 4, PAL.S);
            px(14, 21 + stepOffsetRight, 3, 4, PAL.S);
            px(6, 23 + stepOffsetLeft, 4, 2, PAL.W); // 白色蕾丝短袜
            px(14, 23 + stepOffsetRight, 4, 2, PAL.W);
            px(6, 24 + stepOffsetLeft, 4, 2, st.dressShade);
            px(14, 24 + stepOffsetRight, 4, 2, st.dressShade);
        }

        const by = bodyBob;

        // 2. 洛丽塔背带蓬蓬裙与躯干
        px(6, 14 + by, 12, 8, PAL.K);
        px(7, 15 + by, 10, 6, st.dress);
        px(7, 19 + by, 10, 2, st.dressShade);
        px(6, 21 + by, 12, 1, PAL.W); // 白色百褶裙边
        if (dir === "down") {
            px(9, 15 + by, 6, 3, PAL.W); // 胸前白色内衬与蝴蝶结
            px(11, 15 + by, 2, 2, PAL.R);
            px(8, 15 + by, 1, 5, st.dressShade);
            px(15, 15 + by, 1, 5, st.dressShade);
        }

        // 3. 摆动的双臂
        const armSwing = walkFrame === 1 ? 1 : (walkFrame === 2 ? -1 : 0);
        if (dir !== "left") {
            px(4, 15 + by + armSwing, 2, 5, PAL.W);
            px(4, 18 + by + armSwing, 2, 2, PAL.S);
        }
        if (dir !== "right") {
            px(18, 15 + by - armSwing, 2, 5, PAL.W);
            px(18, 18 + by - armSwing, 2, 2, PAL.S);
        }

        // 4. 后发与双马尾 (背面或正面底层)
        px(4, 5 + by, 16, 10, PAL.K);
        px(5, 6 + by, 14, 9, st.hairShade);
        // 左右两侧垂下的蓬松双马尾
        px(2, 9 + by, 3, 8, PAL.K);
        px(3, 10 + by, 2, 6, st.hair);
        px(19, 9 + by, 3, 8, PAL.K);
        px(19, 10 + by, 2, 6, st.hair);

        // 5. 脸部五官 (根据朝向精细绘制水灵大眼睛、瞳孔高光、蜜桃腮红)
        if (dir === "up") {
            // 背面：满满的后脑勺秀发与发丝高光
            px(5, 6 + by, 14, 9, st.hair);
            px(6, 8 + by, 12, 1, "#FFF0F5");
            px(5, 13 + by, 14, 2, st.hairShade);
        } else if (dir === "left") {
            px(6, 7 + by, 10, 8, PAL.S);
            px(12, 6 + by, 5, 8, st.hair);
            px(6, 6 + by, 8, 3, st.hair);
            // 侧面大眼睛与腮红
            px(7, 10 + by, 2, 3, PAL.K);
            px(7, 10 + by, 1, 1, PAL.W);
            px(8, 13 + by, 2, 1, PAL.P);
        } else if (dir === "right") {
            px(8, 7 + by, 10, 8, PAL.S);
            px(7, 6 + by, 5, 8, st.hair);
            px(10, 6 + by, 8, 3, st.hair);
            px(15, 10 + by, 2, 3, PAL.K);
            px(16, 10 + by, 1, 1, PAL.W);
            px(14, 13 + by, 2, 1, PAL.P);
        } else {
            // 正面：精致空气刘海 + 3×3 水灵大眼睛 + 闪亮白高光 + 蜜桃腮红
            px(6, 7 + by, 12, 8, PAL.S);
            px(6, 14 + by, 12, 1, PAL.s);
            // 空气刘海与两侧鬓角
            px(5, 6 + by, 14, 3, st.hair);
            px(6, 7 + by, 12, 1, "#FFF2F7"); // 天使光环高光带
            px(5, 9 + by, 2, 6, st.hair);
            px(17, 9 + by, 2, 6, st.hair);
            px(8, 9 + by, 2, 1, st.hairShade);
            px(14, 9 + by, 2, 1, st.hairShade);
            // 左眼 (3x3 像素水灵大眼)
            px(7, 10 + by, 3, 3, PAL.K);
            px(7, 10 + by, 1, 2, PAL.W);
            px(8, 12 + by, 2, 1, st.dress);
            // 右眼
            px(14, 10 + by, 3, 3, PAL.K);
            px(14, 10 + by, 1, 2, PAL.W);
            px(15, 12 + by, 2, 1, st.dress);
            // 脸颊粉扑扑腮红
            px(6, 13 + by, 2, 1, PAL.P);
            px(16, 13 + by, 2, 1, PAL.P);
            // 小巧可爱的樱桃嘴
            px(11, 13 + by, 2, 1, PAL.R);
        }

        // 6. 田园蝴蝶结草帽 / 蕾丝发带
        if (st.hat) {
            px(4, 2 + by, 16, 4, PAL.K);
            px(3, 5 + by, 18, 2, PAL.K);
            px(5, 3 + by, 14, 2, PAL.L);
            px(4, 5 + by, 16, 1, PAL.l);
            px(6, 4 + by, 12, 1, PAL.R); // 红丝带帽箍
            px(15, 3 + by, 3, 2, PAL.R);  // 侧面立体蝴蝶结
        } else {
            px(6, 4 + by, 12, 2, PAL.W);
            px(4, 7 + by, 2, 2, PAL.R);
            px(18, 7 + by, 2, 2, PAL.R);
        }

        charSpriteCache[key] = c;
        return c;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🏡 核心3：精绘像素农舍、皮埃尔商店、樱花树、家具与农作物精灵图
    // 彻底告别纯色方块！每一片瓦、每一扇木格窗、每一棵樱花树都带立体像素纹理！
    // ══════════════════════════════════════════════════════════════════════════
    const objSpriteCache = {};

    // 生成 96×96 (3×3格) 精绘星露谷乡间农舍小屋 / 皮埃尔商店贴图
    function getBuildingSprite(type = "house") {
        if (objSpriteCache[type]) return objSpriteCache[type];
        const c = doc.createElement("canvas");
        c.width = 96;
        c.height = 96;
        const ctx = c.getContext("2d");
        const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

        const isShop = type === "shop";
        const roofMain = isShop ? "#6D93BD" : "#DE6B78";
        const roofDark = isShop ? "#4F7299" : "#B84C58";
        const roofLight = isShop ? "#92B4D9" : "#F2949E";
        const wallMain = isShop ? "#F5EFE6" : "#FFF9F0";
        const wallShade = isShop ? "#DECFC0" : "#EADBC8";

        // 建筑底部阴影
        px(4, 86, 88, 8, "rgba(46,37,34,0.22)");

        // 烟囱 (农舍专属)
        if (!isShop) {
            px(68, 4, 14, 24, PAL.K);
            px(70, 6, 10, 20, "#B86B5A");
            px(70, 10, 10, 2, "#8C4A3B");
            px(70, 16, 10, 2, "#8C4A3B");
        }

        // 屋顶阶梯形像素轮廓與鱼鳞瓦片纹理
        for (let row = 0; row < 38; row++) {
            const indent = Math.max(0, Math.floor((18 - row) * 0.7));
            px(2 + indent, 10 + row, 92 - indent * 2, 1, PAL.K);
            if (row > 1 && row < 36) {
                px(4 + indent, 10 + row, 88 - indent * 2, 1, row % 6 === 0 ? roofDark : (row % 6 === 1 ? roofLight : roofMain));
                // 横向交错鱼鳞瓦片分界点
                for (let col = 8 + indent + (row % 2) * 4; col < 88 - indent; col += 8) {
                    if (row % 4 === 0) px(col, 10 + row, 2, 2, roofDark);
                }
            }
        }
        // 屋檐木梁
        px(4, 46, 88, 4, PAL.N);
        px(6, 47, 84, 2, PAL.M);

        // 墙体与原木护墙板横纹
        px(8, 50, 80, 38, PAL.K);
        px(10, 50, 76, 36, wallMain);
        for (let wy = 54; wy < 84; wy += 5) {
            px(10, wy, 76, 1, wallShade);
        }
        // 左右两侧竖向原木承重柱
        px(10, 50, 5, 36, PAL.M);
        px(81, 50, 5, 36, PAL.M);

        // 拱形像素实木大门 + 金色门把手 + 石阶
        px(22, 58, 20, 28, PAL.K);
        px(24, 60, 16, 26, PAL.m);
        px(26, 62, 12, 24, PAL.M);
        px(28, 64, 1, 20, PAL.N);
        px(35, 64, 1, 20, PAL.N);
        px(36, 73, 2, 2, PAL.Y); // 门把手
        px(20, 86, 24, 4, "#B8B2A8"); // 门前迎宾石阶

        // 右侧田园十字木格玻璃窗 + 窗台鲜花盆栽
        px(52, 56, 22, 18, PAL.K);
        px(54, 58, 18, 14, "#A8D5F2");
        px(55, 59, 6, 5, "#D9F0FF"); // 玻璃反光
        px(62, 58, 2, 14, PAL.W);   // 十字窗棂
        px(54, 64, 18, 2, PAL.W);
        // 窗台木花箱与盛开的小红花
        px(50, 74, 26, 5, PAL.N);
        px(52, 75, 22, 3, PAL.M);
        for (let fx = 53; fx <= 71; fx += 5) {
            px(fx, 71, 3, 3, PAL.G);
            px(fx + 1, 69, 2, 2, fx % 2 === 0 ? PAL.R : PAL.Y);
        }

        // 商店招牌 (如果是皮埃尔杂货店)
        if (isShop) {
            px(24, 34, 48, 12, PAL.K);
            px(26, 36, 44, 8, PAL.L);
            ctx.fillStyle = PAL.K;
            ctx.font = "bold 8px monospace";
            ctx.fillText("PIERRE'S", 30, 43);
        }

        objSpriteCache[type] = c;
        return c;
    }

    // 生成 32×42 精绘春日樱花树 / 翡翠橡树精灵图
    function getTreeSprite(isSakura = true) {
        const key = isSakura ? "tree_sakura" : "tree_oak";
        if (objSpriteCache[key]) return objSpriteCache[key];
        const c = doc.createElement("canvas");
        c.width = 32;
        c.height = 42;
        const ctx = c.getContext("2d");
        const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

        const cLight = isSakura ? "#FFD1DC" : "#A8E096";
        const cMid = isSakura ? "#FFB0C2" : "#82BA72";
        const cDark = isSakura ? "#DE879B" : "#5D914F";

        // 树荫地面投影
        px(6, 36, 20, 4, "rgba(46,37,34,0.22)");

        // 树干与树根分叉
        px(12, 24, 8, 14, PAL.K);
        px(13, 24, 6, 13, PAL.m);
        px(14, 25, 2, 12, PAL.M);
        px(10, 35, 12, 3, PAL.N);

        // 三层蓬松像素树冠团簇
        px(4, 8, 24, 18, PAL.K);
        px(8, 3, 16, 22, PAL.K);
        px(5, 9, 22, 16, cDark);
        px(6, 6, 20, 16, cMid);
        px(9, 4, 14, 12, cLight);
        // 树冠像素颗粒点缀
        px(7, 12, 3, 2, cLight);
        px(20, 10, 3, 3, cLight);
        px(11, 18, 4, 2, cDark);
        px(18, 17, 4, 2, cDark);

        objSpriteCache[key] = c;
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
        pumpkin: ["......KKKK......",".....KGGGGK.....","...KKKKKKKKKK...","..KOOOOOOOOOOK..",".KOOWOOOOOOWOOK.",".KooooooooooooK.","..KooooooooooK..","...KKKKKKKKKK..."],
        chicken: [".....KKKK.......","....KRRRRK......","...KWWWWWWK.....","..KWWKWWWWWK.KK.","..KWWWWWWWWWKWK.",".KOOOOOOOOWWWWWK","..KWWWWWWWWWWWK.","...KLLLLLLLLLK..","....KKKKKKKKK...",".....KOK.KOK...."],
        cow: ["..KK........KK..",".KWWKKKKKKKKWWK.",".KWWWWWWWWWWWWK.",".KWWKWWKKWWKWWK.",".KWWWWWWWWWWWWK.","..KPPPPPPPPPPK..","..KPPKPPPPKPPK..","...KKKKKKKKKK...","...KWWK..KWWK..."],
        keg: ["...KKKKKKKKKK...","..KMMMMMMMMMMK..",".KIIIIIIIIIIIIK.",".KLLLLLLLLLLLLK.",".KmmmmKKKKmmmmK.",".KmmmmKYYKmmmmK.",".KIIIIIIIIIIIIK.","..KmmmmmmmmmmK..","...KKKKKKKKKK..."],
        sprinkler: ["......KKKK......",".....KIIIIK.....","..KKKIIYYIIKKK..",".KBBBBIIIIBBBBK.","..KKKIIYYIIKKK..",".....KiiiiK.....",".....KiiiiK.....","....KKKKKKKK...."],
        ore_gem: [".....KKKKKK.....","...KKVVVVVVKK...","..KVVWWVVVVVVK..",".KVVVVVVVVVVVVK.",".KvvvvvWWvvvvvK.","..KvvvvvvvvvvK..","...KKKKKKKKKK..."],
        gift: ["....KKRRRRKK....","...KRRRRRRRRK...","..KKKKKKKKKKKK..","..KYYYYYYYYYYK..","..KYYYYRRYYYYK..","..KyyyyRRyyyyK..","..KyyyyyyyyyyK..","...KKKKKKKKKK..."]
    };

    function getItemSprite(key) {
        if (objSpriteCache[key]) return objSpriteCache[key];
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
        objSpriteCache[key] = c;
        return c;
    }

    function getItemDataUrl(key) {
        const c = getItemSprite(key);
        return c ? c.toDataURL() : "";
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🎒 核心4：物品栏、手工制造台配方 (自动洒水器/酿酒桶) 与开放世界存档
    // ══════════════════════════════════════════════════════════════════════════
    const HOTBAR_ITEMS = [
        { id: "hoe",        type: "tool",  name: "铁锄头",   desc: "面向草地按A键开垦农田", sprite: "hoe" },
        { id: "water",      type: "tool",  name: "铜喷壶",   desc: "面向耕地按A键浇水加速", sprite: "water" },
        { id: "axe",        type: "tool",  name: "伐木斧",   desc: "砍伐樱花树/橡树获得木材", sprite: "axe" },
        { id: "pickaxe",    type: "tool",  name: "十字镐",   desc: "敲碎矿石挖掘紫水晶宝石", sprite: "pickaxe" },
        { id: "rod",        type: "tool",  name: "海钓竿",   desc: "面向水面按A键开启绿条钓鱼", sprite: "rod" },
        { id: "strawberry", type: "seed",  name: "草莓籽",   desc: "种下甜心草莓 (售135G)", sprite: "strawberry", cost: 25, sell: 135, growSec: 30 },
        { id: "melon",      type: "seed",  name: "甜瓜籽",   desc: "种下粉红甜瓜 (售230G)", sprite: "melon",      cost: 45, sell: 230, growSec: 45 },
        { id: "starfruit",  type: "seed",  name: "杨桃籽",   desc: "种下星之杨桃 (售520G)", sprite: "starfruit",  cost: 90, sell: 520, growSec: 65 },
        { id: "gift",       type: "gift",  name: "礼盒花束", desc: "送给小镇NPC或好友增加好感❤️", sprite: "gift", cost: 50 }
    ];

    // 手工制造与商店购买列表 (在「🎒背包与制造」弹窗中使用)
    const CRAFT_RECIPES = [
        { id: "sprinkler", name: "铱制自动洒水器", icon: "sprinkler", desc: "放在农田中央，每天自动为周围8格浇水！", costGold: 160, costWood: 3 },
        { id: "keg",       name: "橡木果酒酿造桶", icon: "keg",       desc: "放在农场自动酿造高价杨桃酒 (每桶卖380G)", costGold: 120, costWood: 5 },
        { id: "chicken",   name: "领养白羽小母鸡", icon: "chicken",   desc: "放养在牧场草地，每天产出新鲜鸡蛋 (+75G)", costGold: 150, costWood: 0 },
        { id: "cow",       name: "领养奶油小奶牛", icon: "cow",       desc: "放养在牧场草地，每天产出香浓牛奶 (+145G)", costGold: 260, costWood: 0 }
    ];

    const WORLD_COLS = 26;
    const WORLD_ROWS = 24;

    function generateOpenWorldTiles() {
        const grid = [];
        for (let r = 0; r < WORLD_ROWS; r++) {
            for (let c = 0; c < WORLD_COLS; c++) {
                let tType = "grass";
                let obj = "";
                if (r >= 20) {
                    tType = "water";
                    if (c >= 11 && c <= 13 && r <= 22) tType = "bridge";
                } else if (r >= 18) {
                    tType = "sand";
                } else if (r === 8 || c === 12) {
                    tType = "path";
                } else if (r >= 2 && r <= 4 && c >= 6 && c <= 8) {
                    tType = "house";
                } else if (r === 4 && c === 9) {
                    tType = "shipping_bin";
                } else if (r >= 9 && r <= 15 && c >= 4 && c <= 10) {
                    tType = "tilled";
                    if (r === 12 && c === 7) obj = "sprinkler"; // 默认送一个中心自动洒水器！
                } else if (r >= 2 && r <= 4 && c >= 15 && c <= 17) {
                    tType = "shop";
                } else if (r >= 9 && r <= 15 && c >= 19 && c <= 24) {
                    tType = "mine_floor";
                    if ((r + c) % 2 === 0 && Math.random() < 0.65) obj = "ore";
                } else if (r >= 1 && r <= 6 && c >= 1 && c <= 4) {
                    if ((r * c) % 2 === 1) obj = (r + c) % 2 === 0 ? "sakura" : "oak";
                }
                grid.push({ r, c, type: tType, obj, watered: false, cropId: "", plantedAt: 0, bonusSec: 0, stolenBy: [] });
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
            zoomLevel: 1.0,
            ctrlMode: "dpad",
            day: 1,
            season: "春",
            timeMin: 360,        // 360 = 06:00 AM (每2秒走10分钟，傍晚变暖黄，夜晚变深蓝星光)
            coins: 500,
            wood: 12,
            energy: 100,
            maxEnergy: 100,
            hotbarIdx: 5,
            tiles: generateOpenWorldTiles(),
            npcs: [
                { id: "seb",   name: "塞巴斯蒂安", title: "忧郁程序员", outfit: 3, x: 13.5, y: 6.5, hearts: 3, lines: ["今天海边的风很舒服，要一起去栈桥钓鱼吗？", "我刚改完一段代码，看到你来农场心情好多了。", "如果你挖到了紫水晶，记得留一颗给我。"] },
                { id: "haley", name: "海莉",       title: "时尚摄影师", outfit: 2, x: 16.5, y: 7.2, hearts: 4, lines: ["哇，你今天的草帽和连衣裙配色超好看！", "春天就应该种满粉红色的甜心草莓呀～", "改天我用相机帮你和你的庄园拍张合照吧！"] }
            ],
            animals: [
                { type: "chicken", x: 2.2, y: 12.5, vx: 0.015, vy: 0.008, prodReady: true },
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
            if (!Number.isFinite(s.timeMin)) s.timeMin = 420;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // 自动洒水器逻辑：把所有「铱制自动洒水器」周围 3×3 的耕地自动设为已浇水！
    function applySprinklers(tiles) {
        const sprinklers = tiles.filter((t) => t.obj === "sprinkler");
        sprinklers.forEach((sp) => {
            tiles.forEach((t) => {
                if (t.type === "tilled" && Math.abs(t.r - sp.r) <= 1 && Math.abs(t.c - sp.c) <= 1) {
                    t.watered = true;
                }
            });
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🕰️ 核心5：1:1 星露谷原版 HUD CSS (右上角羊皮纸时钟 + 右下角竖向能量条 + 立绘对话框 + 钓鱼小游戏)
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes pxToastIn { 0% { opacity: 0; transform: translate(-50%, -14px); } 100% { opacity: 1; transform: translate(-50%, 0); } }

        #st-fm-side-tab {
            position: fixed !important; left: 0px !important; top: 132px !important; z-index: 2147483643 !important;
            background: #FAF6F0 !important; color: #4A3E36 !important;
            border: 2px solid #785E50 !important; border-left: none !important;
            border-radius: 0 10px 10px 0 !important; padding: 5px 8px 5px 5px !important;
            display: inline-flex !important; align-items: center !important; gap: 4px !important;
            cursor: pointer !important; user-select: none !important;
            font-size: 11px !important; font-weight: 800 !important;
            transform: translateX(-52%) !important; opacity: 0.82 !important;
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
            width: min(92vw, 360px) !important; background: #FFFDF9 !important; color: #3A302A !important;
            border: 3px solid #73533E !important; outline: 2px solid #DEC8B5 !important; outline-offset: -5px !important;
            padding: 9px 14px !important; display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 900 !important; text-align: center !important;
        }
        #st-fm-toast.show { display: flex !important; animation: pxToastIn 0.18s steps(4) forwards !important; }

        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important; background: #2E2522 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        /* 顶部快捷工具条 (避开手机刘海 + 放大缩小 + 背包合成 + 串门偷菜) */
        #st-fm-overlay .sv6-top-bar {
            position: absolute !important; left: 10px !important; top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 25 !important; display: flex !important; flex-wrap: wrap !important; gap: 5px !important; max-width: 62vw !important;
        }
        #st-fm-overlay .sv6-wood-btn {
            height: 28px !important; padding: 0 8px !important;
            background: #FFF9F0 !important; border: 2.5px solid #73533E !important;
            color: #3A302A !important; font-size: 11px !important; font-weight: 900 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;
            cursor: pointer !important;
        }
        #st-fm-overlay .sv6-wood-btn:active { background: #EADBC8 !important; transform: translateY(1px) !important; }

        /* 🕰️ 星露谷标志性「右上角羊皮纸时钟与金币木牌」 */
        #st-fm-overlay .sv6-clock-box {
            position: absolute !important; right: 10px !important; top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 25 !important; width: 128px !important;
            background: #FFF9F0 !important; border: 3px solid #73533E !important;
            outline: 2px solid #C9A387 !important; outline-offset: -5px !important;
            padding: 7px 9px !important; display: flex !important; flex-direction: column !important; gap: 4px !important;
            color: #3A302A !important;
        }

        /* ⚡ 星露谷标志性「右侧竖向 E 绿色能量槽」 */
        #st-fm-overlay .sv6-energy-meter {
            position: absolute !important; right: 12px !important; bottom: 155px !important; z-index: 20 !important;
            width: 18px !important; height: 96px !important;
            background: #FFF9F0 !important; border: 2.5px solid #73533E !important;
            padding: 2px !important; display: flex !important; flex-direction: column !important; justify-content: flex-end !important;
        }
        #st-fm-overlay .sv6-energy-fill {
            width: 100% !important; background: #78C257 !important; border-top: 2px solid #A8E68A !important;
            transition: height 0.2s ease !important;
        }

        /* 💬 星露谷经典「NPC 半身像素立绘对话框」 */
        #st-fm-overlay .sv6-dialog-modal {
            position: absolute !important; left: 12px !important; right: 12px !important; bottom: 84px !important;
            z-index: 40 !important; background: #FFF9F0 !important;
            border: 4px solid #73533E !important; outline: 2px solid #C9A387 !important; outline-offset: -6px !important;
            padding: 12px !important; display: none; align-items: stretch !important; justify-content: space-between !important; gap: 12px !important;
        }
        #st-fm-overlay .sv6-dialog-modal.open { display: flex !important; }
        #st-fm-overlay .sv6-portrait-box {
            width: 82px !important; flex: 0 0 82px !important;
            background: #F2E5D5 !important; border: 2.5px solid #9E785E !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; padding: 6px 4px !important;
        }

        /* 🎣 星露谷经典「绿条上下溜鱼」互动小游戏弹窗 */
        #st-fm-overlay .sv6-fish-modal {
            position: absolute !important; left: 50% !important; top: 50% !important;
            transform: translate(-50%, -50%) !important; z-index: 45 !important;
            width: 220px !important; background: #FFF9F0 !important;
            border: 4px solid #73533E !important; outline: 2px solid #C9A387 !important; outline-offset: -6px !important;
            padding: 14px !important; display: none; flex-direction: column !important; align-items: center !important; gap: 10px !important;
        }
        #st-fm-overlay .sv6-fish-modal.open { display: flex !important; }

        /* 🎒 星露谷「背包 / 手工制造台(洒水器/酒桶) / 领养动物」大菜单弹窗 */
        #st-fm-overlay .sv6-bag-modal {
            position: absolute !important; left: 50% !important; top: 50% !important;
            transform: translate(-50%, -50%) !important; z-index: 45 !important;
            width: min(92vw, 370px) !important; background: #FFF9F0 !important;
            border: 4px solid #73533E !important; outline: 2px solid #C9A387 !important; outline-offset: -6px !important;
            padding: 14px !important; display: none; flex-direction: column !important; gap: 10px !important;
        }
        #st-fm-overlay .sv6-bag-modal.open { display: flex !important; }

        /* 左下角十字键 / 虚拟摇杆 & 右下角 A/B 键 */
        #st-fm-overlay .sv6-ctrl-left { position: absolute !important; left: 14px !important; bottom: 76px !important; z-index: 20 !important; width: 114px !important; height: 114px !important; }
        #st-fm-overlay .sv6-dpad { position: relative !important; width: 114px !important; height: 114px !important; }
        #st-fm-overlay .sv6-dkey {
            position: absolute !important; width: 38px !important; height: 38px !important;
            background: rgba(255, 249, 240, 0.88) !important; border: 2.5px solid #73533E !important;
            color: #3A302A !important; font-size: 15px !important; font-weight: 900 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv6-dkey:active, #st-fm-overlay .sv6-dkey.pressed { background: #E56B7A !important; color: #FFFFFF !important; }
        #st-fm-overlay .sv6-dkey.up    { left: 38px !important; top: 0px !important; }
        #st-fm-overlay .sv6-dkey.down  { left: 38px !important; top: 76px !important; }
        #st-fm-overlay .sv6-dkey.left  { left: 0px !important;  top: 38px !important; }
        #st-fm-overlay .sv6-dkey.right { left: 76px !important; top: 38px !important; }
        #st-fm-overlay .sv6-dkey.mid   { left: 38px !important; top: 38px !important; font-size: 9px !important; background: rgba(242,229,213,0.75) !important; }

        #st-fm-overlay .sv6-joy-base { position: relative !important; width: 108px !important; height: 108px !important; border-radius: 50% !important; background: rgba(255, 249, 240, 0.72) !important; border: 3px solid #73533E !important; }
        #st-fm-overlay .sv6-joy-knob { position: absolute !important; left: 50% !important; top: 50% !important; width: 42px !important; height: 42px !important; margin-left: -21px !important; margin-top: -21px !important; border-radius: 50% !important; background: #E56B7A !important; border: 2.5px solid #2E2522 !important; pointer-events: none !important; }

        #st-fm-overlay .sv6-ctrl-right { position: absolute !important; right: 36px !important; bottom: 80px !important; z-index: 20 !important; display: flex !important; align-items: flex-end !important; gap: 10px !important; }
        #st-fm-overlay .sv6-ab-btn {
            width: 52px !important; height: 52px !important; border-radius: 50% !important;
            background: rgba(255, 249, 240, 0.92) !important; border: 3px solid #73533E !important;
            color: #3A302A !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv6-ab-btn.btn-a { width: 60px !important; height: 60px !important; background: #E56B7A !important; color: #FFFFFF !important; border-color: #2E2522 !important; margin-bottom: 12px !important; }

        /* 底部 9 格星露谷原版物品栏 (Hotbar) */
        #st-fm-overlay .sv6-bottom-bar {
            flex: 0 0 auto !important; background: #F2E5D5 !important; border-top: 3px solid #73533E !important;
            padding: 6px 10px calc(8px + env(safe-area-inset-bottom, 4px)) 10px !important; z-index: 25 !important;
        }
        #st-fm-overlay .sv6-hotbar { display: grid !important; grid-template-columns: repeat(9, 1fr) !important; gap: 4px !important; }
        #st-fm-overlay .sv6-slot {
            aspect-ratio: 1 / 1 !important; background: #FFF9F0 !important; border: 2px solid #9E785E !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; cursor: pointer !important; padding: 1px !important;
        }
        #st-fm-overlay .sv6-slot.selected { border: 3px solid #E56B7A !important; background: #FFF0F3 !important; }
        #st-fm-overlay .sv6-slot img { width: 20px !important; height: 20px !important; object-fit: contain !important; pointer-events: none !important; }
        #st-fm-overlay .sv6-slot span { font-size: 7.5px !important; font-weight: 900 !important; color: #543625 !important; line-height: 1 !important; margin-top: 1px !important; }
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
    // 🌐 核心6：四方向迈步动画状态、昼夜时钟流逝、钓鱼绿条博弈与同屏联机
    // ══════════════════════════════════════════════════════════════════════════
    let viewTarget = "mine";
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "闺蜜", friendOutfit = 1;
    let friendTiles = generateOpenWorldTiles();

    // 我的角色坐标、4朝向 ('down'|'up'|'left'|'right')、迈步帧 (0|1|2) 与摇杆输入
    let mePlayer = { x: 7.5, y: 7.5, dir: "down", dirX: 0, dirY: 1, joyX: 0, joyY: 0, walkTick: 0 };
    let friendPlayer = { x: 9.5, y: 7.5, tx: 9.5, ty: 7.5, dir: "down" };
    let lastPosBroadcast = 0;

    // 钓鱼绿条小游戏状态
    let fishGame = { active: false, barY: 50, barV: 0, fishY: 50, fishTargetY: 30, progress: 35, holding: false };

    function formatStardewClock(minTotal) {
        const m = Math.floor(minTotal || 360) % 1440;
        const h24 = Math.floor(m / 60);
        const min = m % 60;
        const ampm = h24 >= 12 && h24 < 24 ? "PM" : "AM";
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return `${String(h12).padStart(2, "0")}:${String(min).padStart(2, "0")} ${ampm}`;
    }

    // 星露谷右上角时钟：每 2.5 秒推进 10 分钟，并触发自动洒水器！
    win.__smtClockTimer = setInterval(() => {
        if (!overlay.classList.contains("open")) return;
        const cur = loadSave();
        cur.timeMin = (cur.timeMin || 360) + 10;
        if (cur.timeMin >= 1440) {
            cur.timeMin = 360;
            cur.day = (cur.day || 1) + 1;
            cur.energy = cur.maxEnergy || 100;
            applySprinklers(cur.tiles);
        }
        saveGame(cur);
        const clkEl = doc.getElementById("sv6-clock-time");
        if (clkEl) clkEl.textContent = formatStardewClock(cur.timeMin);
    }, 2500);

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
        publish({ type, name: d.myName, outfit: d.outfitIdx, tiles: d.tiles, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir } });
    }

    async function connectValleyRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadSave(); d.roomCode = clean; saveGame(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_sv6_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
                    if (data.pos) {
                        friendPlayer.tx = data.pos.x;
                        friendPlayer.ty = data.pos.y;
                        friendPlayer.dir = data.pos.dir || "down";
                    }
                    if (data.type === "PING") broadcastWorldState("SYNC");
                } catch (e) {}
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心7：60FPS 精绘像素大世界 + 四方向迈步小人 + 昼夜光影滤镜渲染
    // ══════════════════════════════════════════════════════════════════════════
    function renderDeluxeWorldFrame() {
        if (!overlay.classList.contains("open")) {
            win.__smtFarmLoop = requestAnimationFrame(renderDeluxeWorldFrame);
            return;
        }
        const cvs = doc.getElementById("sv6-world-cvs");
        if (!cvs) {
            win.__smtFarmLoop = requestAnimationFrame(renderDeluxeWorldFrame);
            return;
        }

        const d = loadSave();

        // 钓鱼绿条物理博弈更新
        if (fishGame.active) {
            fishGame.barV += fishGame.holding ? -0.65 : 0.55;
            fishGame.barV = Math.max(-4.5, Math.min(4.5, fishGame.barV));
            fishGame.barY = Math.max(0, Math.min(76, fishGame.barY + fishGame.barV));

            if (Math.random() < 0.06) fishGame.fishTargetY = 10 + Math.random() * 75;
            fishGame.fishY += (fishGame.fishTargetY - fishGame.fishY) * 0.08;

            const dist = Math.abs((fishGame.barY + 12) - fishGame.fishY);
            if (dist < 16) fishGame.progress = Math.min(100, fishGame.progress + 0.65);
            else fishGame.progress = Math.max(0, fishGame.progress - 0.35);

            const barEl = doc.getElementById("sv6-fish-bar");
            const fEl = doc.getElementById("sv6-fish-ico");
            const pEl = doc.getElementById("sv6-fish-prog");
            if (barEl) barEl.style.top = `${fishGame.barY}%`;
            if (fEl) fEl.style.top = `${fishGame.fishY}%`;
            if (pEl) pEl.style.height = `${fishGame.progress}%`;

            if (fishGame.progress >= 100) {
                fishGame.active = false;
                doc.getElementById("sv6-fish-modal")?.classList.remove("open");
                curCoinsAdd(180);
                showToast("🎣 完美溜鱼！钓上了【星露谷传说金枪鱼】售出 +180G！");
            } else if (fishGame.progress <= 0) {
                fishGame.active = false;
                doc.getElementById("sv6-fish-modal")?.classList.remove("open");
                showToast("🐟 鱼儿挣脱鱼钩跑掉了…再试一次吧！");
            }
        }

        // 1. 更新小人移动与 4 朝向判定 ('down' | 'up' | 'left' | 'right')
        let walkFrame = 0;
        if (Math.abs(mePlayer.joyX) > 0.05 || Math.abs(mePlayer.joyY) > 0.05) {
            const speed = 0.09;
            mePlayer.x = Math.max(0.6, Math.min(WORLD_COLS - 0.6, mePlayer.x + mePlayer.joyX * speed));
            mePlayer.y = Math.max(0.6, Math.min(WORLD_ROWS - 0.6, mePlayer.y + mePlayer.joyY * speed));
            mePlayer.dirX = mePlayer.joyX;
            mePlayer.dirY = mePlayer.joyY;
            if (Math.abs(mePlayer.joyX) > Math.abs(mePlayer.joyY)) {
                mePlayer.dir = mePlayer.joyX > 0 ? "right" : "left";
            } else {
                mePlayer.dir = mePlayer.joyY > 0 ? "down" : "up";
            }
            mePlayer.walkTick++;
            walkFrame = Math.floor(mePlayer.walkTick / 7) % 2 === 0 ? 1 : 2;

            const now = Date.now();
            if (now - lastPosBroadcast > 180) {
                lastPosBroadcast = now;
                publish({ type: "MOVE", name: d.myName, outfit: d.outfitIdx, pos: { x: mePlayer.x, y: mePlayer.y, dir: mePlayer.dir } });
            }
        }

        const rect = cvs.parentElement.getBoundingClientRect();
        if (cvs.width !== Math.floor(rect.width) || cvs.height !== Math.floor(rect.height)) {
            cvs.width = Math.max(300, Math.floor(rect.width));
            cvs.height = Math.max(300, Math.floor(rect.height));
        }

        const ctx = cvs.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, cvs.width, cvs.height);

        const zoom = d.zoomLevel || 1.0;
        const tilePx = Math.round(30 * zoom);
        const worldW = WORLD_COLS * tilePx;
        const worldH = WORLD_ROWS * tilePx;

        let camX = mePlayer.x * tilePx - cvs.width / 2;
        let camY = mePlayer.y * tilePx - cvs.height / 2;
        camX = Math.max(0, Math.min(Math.max(0, worldW - cvs.width), camX));
        camY = Math.max(0, Math.min(Math.max(0, worldH - cvs.height), camY));

        ctx.save();
        ctx.translate(-Math.floor(camX), -Math.floor(camY));

        const activeTiles = viewTarget === "friend" ? friendTiles : d.tiles;

        // 2. 绘制地表瓦片
        activeTiles.forEach((tile) => {
            const x = tile.c * tilePx, y = tile.r * tilePx;
            if (x + tilePx < camX || x > camX + cvs.width || y + tilePx < camY || y > camY + cvs.height) return;

            if (tile.type === "water") {
                const wave = Math.floor(Date.now() / 550 + tile.c + tile.r) % 2 === 0;
                ctx.fillStyle = wave ? "#78A9D9" : "#699AC9";
                ctx.fillRect(x, y, tilePx, tilePx);
                ctx.fillStyle = "rgba(255,255,255,0.45)";
                ctx.fillRect(x + (wave ? 4 : 12), y + 10, 8, 2);
            } else if (tile.type === "bridge") {
                ctx.fillStyle = "#C9A387"; ctx.fillRect(x, y, tilePx, tilePx);
                ctx.fillStyle = "#9E785E"; ctx.fillRect(x, y + 6, tilePx, 2); ctx.fillRect(x, y + 20, tilePx, 2);
            } else if (tile.type === "sand") {
                ctx.fillStyle = (tile.r + tile.c) % 2 === 0 ? "#F7E7C4" : "#EFE0BC";
                ctx.fillRect(x, y, tilePx, tilePx);
            } else if (tile.type === "path") {
                ctx.fillStyle = "#CfE3C0"; ctx.fillRect(x, y, tilePx, tilePx);
                ctx.fillStyle = "#E5D5C3"; ctx.fillRect(x + 2, y + 2, tilePx - 4, tilePx - 4);
                ctx.strokeStyle = "#C9B6A1"; ctx.strokeRect(x + 3, y + 3, tilePx - 6, tilePx - 6);
            } else if (tile.type === "mine_floor") {
                ctx.fillStyle = (tile.r + tile.c) % 2 === 0 ? "#7D7B87" : "#72707C";
                ctx.fillRect(x, y, tilePx, tilePx);
            } else {
                ctx.fillStyle = (tile.r + tile.c) % 2 === 0 ? "#CFE3C0" : "#C6DCBA";
                ctx.fillRect(x, y, tilePx, tilePx);
                if ((tile.r * 7 + tile.c * 3) % 5 === 0) {
                    ctx.fillStyle = "#FFB7C5"; ctx.fillRect(x + 8, y + 8, 3, 3);
                }
            }

            if (tile.type === "tilled") {
                ctx.fillStyle = tile.watered ? "#85624B" : "#C7A486";
                ctx.fillRect(x + 2, y + 2, tilePx - 4, tilePx - 4);
                ctx.fillStyle = tile.watered ? "#6B4C38" : "#AD8A6C";
                ctx.fillRect(x + 5, y + 8, tilePx - 10, 2);
                ctx.fillRect(x + 5, y + 18, tilePx - 10, 2);
            } else if (tile.type === "shipping_bin") {
                const kSpr = getItemSprite("keg");
                if (kSpr) ctx.drawImage(kSpr, x + 2, y + 2, tilePx - 4, tilePx - 4);
            }

            if (tile.obj === "sakura" || tile.obj === "oak") {
                const trSpr = getTreeSprite(tile.obj === "sakura");
                if (trSpr) ctx.drawImage(trSpr, x - 2, y - Math.round(tilePx * 0.45), tilePx + 4, Math.round(tilePx * 1.45));
            } else if (tile.obj === "ore") {
                const orSpr = getItemSprite("ore_gem");
                if (orSpr) ctx.drawImage(orSpr, x + 3, y + 3, tilePx - 6, tilePx - 6);
            } else if (tile.obj === "sprinkler") {
                const spSpr = getItemSprite("sprinkler");
                if (spSpr) ctx.drawImage(spSpr, x + 3, y + 3, tilePx - 6, tilePx - 6);
            } else if (tile.obj === "keg") {
                const kgSpr = getItemSprite("keg");
                if (kgSpr) ctx.drawImage(kgSpr, x + 2, y + 2, tilePx - 4, tilePx - 4);
            }

            if (tile.cropId) {
                const stInfo = getTileCropState(tile);
                const sKey = stInfo.stage === "sprout" ? "sprout" : (stInfo.stage === "growing" ? "growing" : stInfo.item.sprite);
                const spr = getItemSprite(sKey);
                if (spr) ctx.drawImage(spr, x + 3, y + 2, tilePx - 6, tilePx - 6);
                if (stInfo.stage === "ready") {
                    ctx.fillStyle = "#E56B7A";
                    ctx.fillRect(x + tilePx / 2 - 3, y - 3, 6, 6);
                }
            }
        });

        // 3. 绘制精绘 96×96 鱼鳞瓦农舍与皮埃尔商店 (非色块，真正逐像素绘制的立体建筑！)
        const houseSpr = getBuildingSprite("house");
        if (houseSpr) ctx.drawImage(houseSpr, 6 * tilePx, 2 * tilePx, tilePx * 3, tilePx * 3);
        const shopSpr = getBuildingSprite("shop");
        if (shopSpr) ctx.drawImage(shopSpr, 15 * tilePx, 2 * tilePx, tilePx * 3, tilePx * 3);

        // 4. 绘制牧场动物与 NPC
        (d.animals || []).forEach((an) => {
            an.x += an.vx; an.y += an.vy;
            if (an.x < 1.2 || an.x > 4.5) an.vx *= -1;
            if (an.y < 11.2 || an.y > 16.5) an.vy *= -1;
            const aSpr = getItemSprite(an.type);
            if (aSpr) ctx.drawImage(aSpr, an.x * tilePx - tilePx * 0.4, an.y * tilePx - tilePx * 0.4, tilePx * 0.85, tilePx * 0.85);
        });

        (d.npcs || []).forEach((npc) => {
            const nSpr = getCharacterSprite(npc.outfit, "down", 0);
            if (nSpr) {
                ctx.drawImage(nSpr, npc.x * tilePx - tilePx * 0.45, npc.y * tilePx - tilePx * 0.65, tilePx * 0.9, tilePx * 1.05);
                ctx.fillStyle = "rgba(255,249,240,0.92)";
                ctx.fillRect(npc.x * tilePx - 16, npc.y * tilePx - tilePx * 0.88, 36, 9);
                ctx.fillStyle = "#3A302A"; ctx.font = "bold 8px monospace";
                ctx.fillText(`${npc.name.slice(0, 3)}❤️${npc.hearts}`, npc.x * tilePx - 14, npc.y * tilePx - tilePx * 0.88 + 7);
            }
        });

        // 5. 绘制面前金色瞄准框
        const facing = getFacingTileCoord();
        ctx.strokeStyle = "#FAD96B";
        ctx.lineWidth = 2;
        ctx.strokeRect(facing.c * tilePx + 2, facing.r * tilePx + 2, tilePx - 4, tilePx - 4);

        // 6. 绘制好友的 4方向动态像素小人
        if (friendOnline || viewTarget === "friend") {
            friendPlayer.x += (friendPlayer.tx - friendPlayer.x) * 0.18;
            friendPlayer.y += (friendPlayer.ty - friendPlayer.y) * 0.18;
            const fSpr = getCharacterSprite(friendOutfit, friendPlayer.dir || "down", 0);
            if (fSpr) ctx.drawImage(fSpr, friendPlayer.x * tilePx - tilePx * 0.45, friendPlayer.y * tilePx - tilePx * 0.68, tilePx * 0.9, tilePx * 1.05);
        }

        // 7. 绘制我自己的 4方向迈步像素少女
        const meSpr = getCharacterSprite(d.outfitIdx || 0, mePlayer.dir, walkFrame);
        if (meSpr) {
            ctx.drawImage(meSpr, mePlayer.x * tilePx - tilePx * 0.45, mePlayer.y * tilePx - tilePx * 0.68, tilePx * 0.9, tilePx * 1.05);
        }

        // 8. 星露谷昼夜光影滤镜 (黄昏暖橘色滤镜 / 夜晚星光深蓝滤镜)
        const tm = d.timeMin || 420;
        if (tm >= 1020 && tm < 1160) {
            ctx.fillStyle = "rgba(244, 140, 70, 0.18)";
            ctx.fillRect(camX, camY, cvs.width, cvs.height);
        } else if (tm >= 1160) {
            ctx.fillStyle = "rgba(25, 32, 65, 0.36)";
            ctx.fillRect(camX, camY, cvs.width, cvs.height);
        }

        ctx.restore();
        win.__smtFarmLoop = requestAnimationFrame(renderDeluxeWorldFrame);
    }

    function curCoinsAdd(delta) {
        const cur = loadSave();
        cur.coins = Math.max(0, (cur.coins || 0) + delta);
        saveGame(cur);
        updateHudUI();
    }

    function openNpcDialogModal(npc) {
        const modal = doc.getElementById("sv6-dialog-modal");
        if (!modal) return;
        const pImg = getCharacterSprite(npc.outfit, "down", 0).toDataURL();
        const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
        const heartsStr = "❤️".repeat(Math.min(5, npc.hearts || 1)) + "🤍".repeat(Math.max(0, 5 - (npc.hearts || 1)));

        modal.innerHTML = `
            <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                <div style="font-size:12.5px;font-weight:800;color:#3A302A;line-height:1.45;">“${line}”</div>
                <div style="display:flex;gap:6px;">
                    <span class="sv6-wood-btn" id="sv6-dlg-gift">💝 送花束 (+1❤️)</span>
                    <span class="sv6-wood-btn" id="sv6-dlg-quest">📜 交付农产 (+120G)</span>
                    <span class="sv6-wood-btn" id="sv6-dlg-close">告别</span>
                </div>
            </div>
            <div class="sv6-portrait-box">
                <img src="${pImg}" style="width:48px;height:56px;object-fit:contain;" />
                <div style="font-size:10.5px;font-weight:900;color:#3A302A;margin-top:2px;">${npc.name}</div>
                <div style="font-size:8.5px;margin-top:1px;">${heartsStr}</div>
            </div>
        `;
        modal.classList.add("open");

        doc.getElementById("sv6-dlg-close").onclick = () => modal.classList.remove("open");
        doc.getElementById("sv6-dlg-gift").onclick = () => {
            const cur = loadSave();
            const target = cur.npcs.find((n) => n.id === npc.id);
            if (target) { target.hearts = Math.min(5, (target.hearts || 1) + 1); saveGame(cur); }
            modal.classList.remove("open");
            showToast(`💝 ${npc.name}很喜欢你的礼物！好感度提升！`);
        };
        doc.getElementById("sv6-dlg-quest").onclick = () => {
            curCoinsAdd(120);
            modal.classList.remove("open");
            showToast(`📜 完成${npc.name}的日常委托，获得 +120G！`);
        };
    }

    function startFishingMinigame() {
        fishGame = { active: true, barY: 55, barV: 0, fishY: 50, fishTargetY: 25, progress: 38, holding: false };
        const fModal = doc.getElementById("sv6-fish-modal");
        if (fModal) fModal.classList.add("open");
    }

    function executeActionA() {
        const cur = loadSave();
        const held = HOTBAR_ITEMS[cur.hotbarIdx] || HOTBAR_ITEMS[5];
        const facing = getFacingTileCoord();
        const activeTiles = viewTarget === "friend" ? friendTiles : cur.tiles;
        const tile = activeTiles[facing.idx];

        // 1. 面前是否是 NPC 村民 (弹出星露谷原版半身立绘对话框！)
        for (const npc of cur.npcs) {
            if (Math.hypot(npc.x - mePlayer.x, npc.y - mePlayer.y) < 1.9) {
                openNpcDialogModal(npc);
                return;
            }
        }

        // 2. 面前是否是农舍大门 (睡觉进下一天 + 触发所有自动洒水器)
        if (tile && tile.type === "house") {
            cur.day = (cur.day || 1) + 1; cur.timeMin = 360; cur.energy = 100;
            cur.tiles.forEach((t) => { if (t.cropId) t.bonusSec = (t.bonusSec || 0) + 45; });
            applySprinklers(cur.tiles);
            cur.animals.forEach((a) => { a.prodReady = true; });
            saveGame(cur); broadcastWorldState(); updateHudUI();
            showToast(`🌙 睡醒进入第 ${cur.day} 天 06:00 AM！自动洒水器已完成全田浇水！`);
            return;
        }

        // 3. 面前是否是皮埃尔杂货店 (打开背包与制造/商店大菜单)
        if (tile && tile.type === "shop") {
            doc.getElementById("sv6-bag-modal")?.classList.add("open");
            return;
        }

        if (!tile) return;
        const stInfo = getTileCropState(tile);

        if (stInfo.stage === "ready") {
            if (viewTarget === "friend") {
                tile.stolenBy = tile.stolenBy || [];
                if (tile.stolenBy.includes(MY_CLIENT_ID)) { showToast("这格菜已经偷过一次啦～"); return; }
                tile.stolenBy.push(MY_CLIENT_ID);
                const gain = Math.round((stInfo.item.sell || 130) * 0.4);
                cur.coins += gain; saveGame(cur); updateHudUI();
                showToast(`🕵️‍♀️ 偷菜成功！获得 +${gain}G！`);
            } else {
                const sellVal = stInfo.item.sell || 135;
                cur.coins += sellVal;
                tile.cropId = ""; tile.plantedAt = 0; tile.bonusSec = 0; tile.watered = false;
                saveGame(cur); broadcastWorldState(); updateHudUI();
                showToast(`🧺 收获【${stInfo.item.name.slice(0, 2)}】+${sellVal}G！`);
            }
            return;
        }

        if (tile.obj === "sakura" || tile.obj === "oak") {
            tile.obj = ""; cur.wood = (cur.wood || 0) + 5; cur.coins += 35; cur.energy = Math.max(0, cur.energy - 4);
            saveGame(cur); updateHudUI();
            showToast("🪓 砍伐树木获得 原木×5 与 +35G！");
        } else if (tile.obj === "ore") {
            tile.obj = ""; cur.coins += 125; cur.energy = Math.max(0, cur.energy - 4);
            saveGame(cur); updateHudUI();
            showToast("⛏️ 敲碎矿石挖出【星露谷紫水晶】+125G！");
        } else if (tile.type === "water" || tile.type === "bridge") {
            startFishingMinigame();
        } else if (held.id === "hoe") {
            tile.type = "tilled"; saveGame(cur); broadcastWorldState();
        } else if (held.id === "water") {
            tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 15;
            saveGame(cur); broadcastWorldState(); showToast("💧 浇水成功！湿润土壤生长翻倍");
        } else if (held.type === "seed") {
            if (tile.type === "grass") tile.type = "tilled";
            if (tile.type === "tilled" && !tile.cropId) {
                if (cur.coins < held.cost) cur.coins += 50;
                cur.coins -= held.cost;
                tile.cropId = held.id; tile.plantedAt = Date.now(); tile.bonusSec = 0;
                applySprinklers(cur.tiles);
                saveGame(cur); broadcastWorldState(); updateHudUI();
            } else if (tile.cropId) {
                tile.watered = true; tile.bonusSec = (tile.bonusSec || 0) + 12;
                saveGame(cur); showToast("💧 顺手浇水加速！");
            }
        }
    }

    function executeActionB() {
        const cur = loadSave();
        let count = 0, earned = 0;
        cur.tiles.forEach((t) => {
            if (Math.abs(t.c - mePlayer.x) <= 2.5 && Math.abs(t.r - mePlayer.y) <= 2.5) {
                const stInfo = getTileCropState(t);
                if (stInfo.stage === "ready") {
                    earned += (stInfo.item.sell || 135); count++;
                    t.cropId = ""; t.plantedAt = 0; t.bonusSec = 0;
                }
            }
        });
        cur.animals.forEach((an) => {
            if (an.prodReady) { an.prodReady = false; earned += (an.type === "cow" ? 145 : 75); count++; }
        });
        if (count > 0) {
            cur.coins += earned; saveGame(cur); broadcastWorldState(); updateHudUI();
            showToast(`🧺 范围收获 ${count} 项产物，共得 +${earned}G！`);
        } else {
            const facing = getFacingTileCoord();
            const tl = cur.tiles[facing.idx];
            if (tl) { tl.watered = true; tl.bonusSec = (tl.bonusSec || 0) + 15; saveGame(cur); showToast("💧 快速浇水催熟 +15s！"); }
        }
    }

    function updateHudUI() {
        const d = loadSave();
        const gEl = doc.getElementById("sv6-clock-gold");
        const dEl = doc.getElementById("sv6-clock-day");
        const zEl = doc.getElementById("sv6-zoom-txt");
        const eFill = doc.getElementById("sv6-energy-fill");
        if (gEl) gEl.textContent = `${d.coins} G`;
        if (dEl) dEl.textContent = `🌸 ${d.season} · 第${d.day}天`;
        if (zEl) zEl.textContent = `${Math.round((d.zoomLevel || 1) * 100)}%`;
        if (eFill) eFill.style.height = `${Math.max(5, Math.min(100, d.energy || 100))}%`;
    }

    function renderDeluxeApp() {
        const d = loadSave();
        applySprinklers(d.tiles);

        const hotbarHtml = HOTBAR_ITEMS.map((item, idx) => `
            <div class="sv6-slot ${d.hotbarIdx === idx ? "selected" : ""}" data-hbidx="${idx}">
                <img src="${getItemDataUrl(item.sprite)}" />
                <span>${item.cost ? `${item.cost}G` : item.name.slice(0, 2)}</span>
            </div>
        `).join("");

        const craftRowsHtml = CRAFT_RECIPES.map((cr) => `
            <div data-craftid="${cr.id}" style="background:#F2E5D5;border:2px solid #9E785E;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                <div style="display:flex;align-items:center;gap:8px;">
                    <img src="${getItemDataUrl(cr.icon)}" style="width:26px;height:26px;object-fit:contain;" />
                    <div>
                        <div style="font-size:11.5px;font-weight:900;color:#3A302A;">${cr.name}</div>
                        <div style="font-size:9.5px;color:#73533E;margin-top:1px;">${cr.desc}</div>
                    </div>
                </div>
                <span class="sv6-wood-btn">${cr.costGold}G${cr.costWood ? `+${cr.costWood}木` : ""}</span>
            </div>
        `).join("");

        const leftControlHtml = d.ctrlMode === "stick"
            ? `<div class="sv6-joy-base" id="sv6-joy-base"><div class="sv6-joy-knob" id="sv6-joy-knob"></div></div>`
            : `
                <div class="sv6-dpad">
                    <div class="sv6-dkey up" data-dx="0" data-dy="-1">▲</div>
                    <div class="sv6-dkey down" data-dx="0" data-dy="1">▼</div>
                    <div class="sv6-dkey left" data-dx="-1" data-dy="0">◀</div>
                    <div class="sv6-dkey right" data-dx="1" data-dy="0">▶</div>
                    <div class="sv6-dkey mid" id="sv6-switch-ctrl">摇杆</div>
                </div>
            `;

        overlay.innerHTML = `
            <div style="position:relative;flex:1 1 0%;min-height:0;width:100%;overflow:hidden;">
                <canvas id="sv6-world-cvs" style="display:block;width:100%;height:100%;"></canvas>

                <!-- 左上角快捷像素木牌按钮组 (自由缩放 / 制造台 / 换装 / 联机偷菜) -->
                <div class="sv6-top-bar">
                    <span class="sv6-wood-btn" id="sv6-zoom-out">➖</span>
                    <span class="sv6-wood-btn" id="sv6-zoom-txt">${Math.round((d.zoomLevel || 1) * 100)}%</span>
                    <span class="sv6-wood-btn" id="sv6-zoom-in">➕</span>
                    <span class="sv6-wood-btn" id="sv6-open-bag">🎒制造/商店</span>
                    <span class="sv6-wood-btn" id="sv6-btn-dress">👗换装</span>
                    <span class="sv6-wood-btn" id="sv6-btn-visit">${viewTarget === "mine" ? "🚂偷菜" : "🏡回家"}</span>
                    <span class="sv6-wood-btn" id="sv6-btn-close">退出✕</span>
                </div>

                <!-- 🕰️ 右上角：星露谷原版羊皮纸时钟与金币木牌 -->
                <div class="sv6-clock-box" id="sv6-btn-room" title="点击修改联机房间号">
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #C9A387;padding-bottom:3px;">
                        <span id="sv6-clock-day" style="font-size:10.5px;font-weight:900;">🌸 ${d.season} · 第${d.day}天</span>
                        <span style="font-size:11px;">☀️</span>
                    </div>
                    <div id="sv6-clock-time" style="font-size:12px;font-weight:900;text-align:center;color:#543625;padding:1px 0;">
                        ${formatStardewClock(d.timeMin)}
                    </div>
                    <div style="background:#F2E5D5;border:1.5px solid #9E785E;padding:2px 6px;display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:900;color:#B85D19;">
                        <span>🪙</span><span id="sv6-clock-gold">${d.coins} G</span>
                    </div>
                </div>

                <!-- ⚡ 右下侧：星露谷竖向 E 绿色能量槽 -->
                <div class="sv6-energy-meter" title="当前体力值">
                    <div style="font-size:8px;font-weight:900;text-align:center;color:#3A302A;margin-bottom:auto;">E</div>
                    <div class="sv6-energy-fill" id="sv6-energy-fill" style="height:${d.energy || 100}%;"></div>
                </div>

                <!-- 左下角十字方向键/摇杆 & 右下角 A/B 键 -->
                <div class="sv6-ctrl-left">${leftControlHtml}</div>
                <div class="sv6-ctrl-right">
                    <div class="sv6-ab-btn btn-b" id="sv6-btn-b"><span style="font-size:14px;font-weight:900;">B</span><span style="font-size:8px;font-weight:800;">全收/催熟</span></div>
                    <div class="sv6-ab-btn btn-a" id="sv6-btn-a"><span style="font-size:16px;font-weight:900;">A</span><span style="font-size:8.5px;font-weight:800;">使用/对话</span></div>
                </div>

                <!-- 💬 星露谷 NPC 半身立绘对话框 -->
                <div class="sv6-dialog-modal" id="sv6-dialog-modal"></div>

                <!-- 🎣 星露谷绿条溜鱼小游戏弹窗 -->
                <div class="sv6-fish-modal" id="sv6-fish-modal">
                    <div style="font-size:12px;font-weight:900;color:#3A302A;">🎣 鱼儿咬钩了！按住下方按钮让绿条贴住鱼！</div>
                    <div style="display:flex;gap:12px;align-items:center;">
                        <div style="position:relative;width:32px;height:140px;background:#699AC9;border:2.5px solid #3A302A;overflow:hidden;">
                            <div id="sv6-fish-bar" style="position:absolute;left:2px;right:2px;top:50%;height:24%;background:rgba(130,224,110,0.85);border:2px solid #2E6B22;"></div>
                            <img id="sv6-fish-ico" src="${getItemDataUrl("strawberry")}" style="position:absolute;left:6px;top:50%;width:18px;height:18px;filter:hue-rotate(180deg);" />
                        </div>
                        <div style="width:12px;height:140px;background:#F2E5D5;border:2px solid #73533E;display:flex;flex-direction:column;justify-content:flex-end;">
                            <div id="sv6-fish-prog" style="width:100%;height:35%;background:#FAD96B;"></div>
                        </div>
                    </div>
                    <div class="sv6-wood-btn" id="sv6-fish-hold-btn" style="width:100%;height:36px!important;background:#E56B7A!important;color:#FFF!important;">按住拉起绿条 🎣</div>
                </div>

                <!-- 🎒 手工制造台与牧场商店弹窗 -->
                <div class="sv6-bag-modal" id="sv6-bag-modal">
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #C9A387;padding-bottom:6px;">
                        <span style="font-size:13px;font-weight:900;color:#3A302A;">🎒 星露谷手工制造台 & 牧场商店 (木材:${d.wood || 0})</span>
                        <span class="sv6-wood-btn" id="sv6-close-bag">关闭✕</span>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">${craftRowsHtml}</div>
                </div>
            </div>

            <!-- 底部 9 格像素物品栏 -->
            <div class="sv6-bottom-bar">
                <div class="sv6-hotbar">${hotbarHtml}</div>
            </div>
        `;

        doc.getElementById("sv6-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("sv6-open-bag").onclick = () => doc.getElementById("sv6-bag-modal")?.classList.add("open");
        doc.getElementById("sv6-close-bag").onclick = () => doc.getElementById("sv6-bag-modal")?.classList.remove("open");

        doc.getElementById("sv6-zoom-out").onclick = () => {
            const cur = loadSave(); cur.zoomLevel = Math.max(0.6, Number(((cur.zoomLevel || 1.0) - 0.15).toFixed(2)));
            saveGame(cur); updateHudUI();
        };
        doc.getElementById("sv6-zoom-in").onclick = () => {
            const cur = loadSave(); cur.zoomLevel = Math.min(1.65, Number(((cur.zoomLevel || 1.0) + 0.15).toFixed(2)));
            saveGame(cur); updateHudUI();
        };

        doc.getElementById("sv6-btn-dress").onclick = () => {
            const cur = loadSave(); cur.outfitIdx = ((cur.outfitIdx || 0) + 1) % OUTFITS.length;
            saveGame(cur); broadcastWorldState();
            showToast(`👗 换装：【${OUTFITS[cur.outfitIdx].name}】`);
        };

        doc.getElementById("sv6-btn-visit").onclick = () => {
            viewTarget = viewTarget === "mine" ? "friend" : "mine";
            if (viewTarget === "friend") broadcastWorldState("PING");
            renderDeluxeApp();
            showToast(viewTarget === "friend" ? `🚂 已抵达「${friendName}」的庄园！` : "🏡 已回到自己的星露谷");
        };

        doc.getElementById("sv6-btn-room").onclick = () => {
            const r = prompt("修改联机房间号：", d.roomCode || "0520");
            if (r && r.trim()) { connectValleyRoom(r.trim()); showToast(`已进入房间【${r.trim()}】`); }
        };

        doc.getElementById("sv6-switch-ctrl")?.addEventListener("click", () => {
            const cur = loadSave(); cur.ctrlMode = cur.ctrlMode === "stick" ? "dpad" : "stick";
            saveGame(cur); renderDeluxeApp();
        });

        // 制造台建造洒水器 / 酿酒桶 / 领养动物
        overlay.querySelectorAll("[data-craftid]").forEach((row) => {
            row.onclick = () => {
                const cid = row.getAttribute("data-craftid");
                const recipe = CRAFT_RECIPES.find((r) => r.id === cid);
                const cur = loadSave();
                if (cur.coins < recipe.costGold) { showToast(`金币不足 (${recipe.costGold}G)`); return; }
                cur.coins -= recipe.costGold;
                if (cid === "chicken" || cid === "cow") {
                    cur.animals.push({ type: cid, x: 2 + Math.random() * 2, y: 13 + Math.random() * 2, vx: 0.015, vy: 0.008, prodReady: true });
                    showToast(`🎉 成功领养【${recipe.name.slice(-3)}】放入牧场！`);
                } else {
                    const facing = getFacingTileCoord();
                    const tl = cur.tiles[facing.idx];
                    if (tl) {
                        tl.obj = cid;
                        applySprinklers(cur.tiles);
                        showToast(`🔨 已在你面前放置【${recipe.name}】！`);
                    }
                }
                saveGame(cur);
                doc.getElementById("sv6-bag-modal")?.classList.remove("open");
                updateHudUI();
            };
        });

        // 钓鱼按住拉升绿条绑定
        const fBtn = doc.getElementById("sv6-fish-hold-btn");
        if (fBtn) {
            fBtn.addEventListener("touchstart", (e) => { e.preventDefault(); fishGame.holding = true; }, { passive: false });
            fBtn.addEventListener("touchend", () => { fishGame.holding = false; });
            fBtn.addEventListener("mousedown", () => { fishGame.holding = true; });
            win.addEventListener("mouseup", () => { fishGame.holding = false; });
        }

        overlay.querySelectorAll("[data-hbidx]").forEach((slot) => {
            slot.onclick = () => {
                const cur = loadSave(); cur.hotbarIdx = Number(slot.getAttribute("data-hbidx"));
                saveGame(cur);
                overlay.querySelectorAll("[data-hbidx]").forEach((s) => s.classList.remove("selected"));
                slot.classList.add("selected");
                showToast(`手持：【${HOTBAR_ITEMS[cur.hotbarIdx].name}】${HOTBAR_ITEMS[cur.hotbarIdx].desc}`);
            };
        });

        overlay.querySelectorAll(".sv6-dkey[data-dx]").forEach((btn) => {
            const dx = Number(btn.getAttribute("data-dx")), dy = Number(btn.getAttribute("data-dy"));
            const startMove = (e) => { e.preventDefault(); btn.classList.add("pressed"); mePlayer.joyX = dx; mePlayer.joyY = dy; };
            const stopMove = () => { btn.classList.remove("pressed"); mePlayer.joyX = 0; mePlayer.joyY = 0; };
            btn.addEventListener("touchstart", startMove, { passive: false });
            btn.addEventListener("touchend", stopMove);
            btn.addEventListener("mousedown", startMove);
            btn.addEventListener("mouseup", stopMove);
            btn.addEventListener("mouseleave", stopMove);
        });

        const joyBase = doc.getElementById("sv6-joy-base"), joyKnob = doc.getElementById("sv6-joy-knob");
        if (joyBase && joyKnob) {
            let stickActive = false;
            const handleStick = (cx, cy) => {
                const r = joyBase.getBoundingClientRect();
                let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
                const dist = Math.hypot(dx, dy), maxR = 34;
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

        doc.getElementById("sv6-btn-a").onclick = executeActionA;
        doc.getElementById("sv6-btn-b").onclick = executeActionB;
        doc.getElementById("sv6-world-cvs").onclick = executeActionA;
    }

    function openFarmApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectValleyRoom(latestRoom);
        renderDeluxeApp();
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
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "DELUXE";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) icoBox.innerHTML = `<img src="${getItemDataUrl("strawberry")}" style="width:26px;height:26px;image-rendering:pixelated;" />`;
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtFarmMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtFarmLoop = requestAnimationFrame(renderDeluxeWorldFrame);

    setTimeout(() => connectValleyRoom(loadSave().roomCode || "0520"), 400);
})();
