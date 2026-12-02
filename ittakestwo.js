// ==========================================================================
// 🤍🐾 【Sumoul 独立联机大作：《猫犬同行 v7.0 · 韩国文创绘本级重制版 (냥멍 투게더)》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 彻底推倒重做亮点：
// 1. 【告别生硬方盒拼凑！采用「一笔连贯梨形糯米团子贝塞尔曲线」精绘小猫与小狗】：
//    ▫ 复刻韩国「线条小狗 (Maltese) × 棉花糖奶猫」一体式软糯团子身形（头与小肚子一笔连贯过渡，鼓鼓的奶膘脸颊，走路时像Q弹果冻一样挤压回弹 Squash & Stretch）！
// 2. 【告别Excel网格白纸！升级「韩系奶油绘本美术场景」】：
//    ▫ 暖调燕麦奶油天空 + 远景漂浮云朵与几何拱门 + 双层厚度积木平台 + 柔和圆角毛玻璃胶囊 UI！
// 3. 【保留并优化】：双角色自由取名 + 金币配饰商店(带高清大预览) + 右下角实时聊天窗 + 居中安全区菜单！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_complete_v7";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cdv7_room_";
    const MY_CLIENT_ID = "cd7_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtIttMqtt) { try { win.__smtIttMqtt.end(true); } catch (e) {} }
    if (win.__smtIttLoop) cancelAnimationFrame(win.__smtIttLoop);
    if (win.__smtIttMountTimer) clearInterval(win.__smtIttMountTimer);
    if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);
    if (win.__smtCd4PatchTimer) clearInterval(win.__smtCd4PatchTimer);
    ["st-itt-css", "st-cd4-patch-css", "st-itt-overlay", "st-itt-toast", "ab-app-itt"].forEach((id) => {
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
    // ✒️ 核心1：韩国高定线性 SVG 图标库 (0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        coin: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        spark: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🎀 核心2：韩国文创风萌宠配饰与围兜商店（不遮挡软糯团子身体，点睛之笔超可爱！）
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_SHOP = [
        { id: "pure",    name: "原味糯米团子", price: 0,   desc: "纯净奶油白猫猫 × 焦糖垂耳马尔济斯修勾" },
        { id: "bib",     name: "樱花粉蕾丝围兜", price: 100, desc: "脖子上系着韩系甜美粉色花边小围兜" },
        { id: "scarf",   name: "初雪红格围巾", price: 150, desc: "冬日氛围感拉满的温暖小红围巾" },
        { id: "ribbon",  name: "三丽鸥大蝴蝶结", price: 200, desc: "耳朵旁別着饱满的丝绸粉红蝴蝶结" },
        { id: "beret",   name: "弘大奶油贝雷帽", price: 250, desc: "头顶斜戴软乎乎的卡其色画家帽" },
        { id: "sprout",  name: "春日幸运小豆芽", price: 300, desc: "头顶长出一棵随风摇摆的嫩绿小草芽" },
        { id: "angel",   name: "星光天使光环", price: 400, desc: "头顶悬浮发光天使环配背部迷你羽翼" },
        { id: "crown",   name: "汉南洞迷你王冠", price: 500, desc: "加冕流光金小王冠与绯红丝绒领结" }
    ];

    const CODEX_LIST = [
        { id: "c1", name: "初遇乐章", desc: "第 01 关纪念：第一次合作为彼此升起桥梁", req: 1 },
        { id: "c2", name: "光栅密钥", desc: "第 02 关纪念：跨越激光封锁线的默契配合", req: 2 },
        { id: "c3", name: "云端漫步", desc: "第 03 关纪念：踩着猫爪云梯登顶高空浮岛", req: 3 },
        { id: "c4", name: "双子钟声", desc: "第 04 关纪念：分头行动后在中央塔顶重逢", req: 4 },
        { id: "c5", name: "跃动引力", desc: "第 05 关纪念：连续飞跃深渊弹力矩阵",     req: 5 },
        { id: "c6", name: "破晓回廊", desc: "第 06 关纪念：双重激光门的完美交替解谜", req: 6 },
        { id: "c7", name: "浮空阶梯", desc: "第 07 关纪念：零失误空中架桥接力",       req: 7 },
        { id: "c8", name: "同行护送", desc: "第 08 关纪念：下层控制浮台护送伙伴过关", req: 8 },
        { id: "c9", name: "星辰之巅", desc: "第 09 关纪念：携手攀上最高处的星辰高塔", req: 9 },
        { id: "c10",name: "共生契约", desc: "第 10 关终极收藏：双人同行全部章节圆满通关", req: 10 }
    ];

    function loadSave() {
        let rCode = "0520";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            catName: "奶糖",
            dogName: "年糕",
            myRole: "P1",
            isLandscape: false,
            coins: 300,
            ownedOutfits: ["pure"],
            outfitIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {},
            chatLogCollapsed: false,
            chatMsgs: [
                { sender: "SYS", text: "右下角可直接发消息，点击右上角菜单可改名与换装" }
            ]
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
    // 🐱🐶 核心3：「一笔连贯梨形糯米团子」韩国线条小狗 & 棉花糖奶猫精绘引擎！
    // 彻底废除之前“方盒子身体+圆头”的丑陋拼接！
    // 采用一体式贝塞尔曲线：圆鼓鼓的奶膘脸颊直接顺滑过渡到软糯小肚子，像年糕团子一样Q弹！
    // ══════════════════════════════════════════════════════════════════════════
    function drawMochiPet(ctx, x, y, w, h, isCat, outfitIdx, vx, vy, grounded, customName, isMine, bubbleText, bubbleUntil) {
        const of = OUTFIT_SHOP[outfitIdx % OUTFIT_SHOP.length] || OUTFIT_SHOP[0];
        const now = Date.now();
        const isMoving = Math.abs(vx) > 0.22;
        const walkPhase = isMoving ? Math.sin(now / 50) : 0;
        const hopY = (isMoving && grounded) ? Math.abs(Math.sin(now / 50)) * 3 : 0;
        const tailWag = Math.sin(now / (isMoving ? 55 : 160)) * 4;
        const isBlink = (now + (isCat ? 0 : 800)) % 3300 > 3140;
        const faceShift = vx > 0.2 ? 2.2 : (vx < -0.2 ? -2.2 : 0);

        // 果冻Q弹挤压回弹形变 (Squash & Stretch)：跳跃时微拉长，跑步时微Q弹
        let scaleX = 1, scaleY = 1;
        if (!grounded) {
            scaleX = 0.94; scaleY = 1.06;
        } else if (isMoving) {
            const sq = Math.sin(now / 50) * 0.04;
            scaleX = 1 + sq; scaleY = 1 - sq;
        }

        const cx = x + w / 2;
        const botY = y + h;
        const strokeCol = "#4A3B32"; // 韩国文创标志性的深暖摩卡棕柔滑线条

        ctx.save();

        // 0. 地面暖色椭圆柔影
        ctx.fillStyle = "rgba(74, 59, 50, 0.12)";
        ctx.beginPath();
        ctx.ellipse(cx, botY, 14 * scaleX, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // 以脚底中心为锚点施加果冻弹性与跳跃位移
        ctx.translate(cx, botY - hopY);
        ctx.scale(scaleX, scaleY);

        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 2.3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. 背部迷你天使翼 (如果穿戴了 angel)
        if (of.id === "angel") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(-15, -14, 6.5, 3.8, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(15, -14, 6.5, 3.8, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 2. 摇晃的软萌小尾巴
        if (isCat) {
            // 小猫：奶油杏色圆头翘尾巴
            ctx.save();
            ctx.strokeStyle = "#F3D1B0";
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.moveTo(-10, -8);
            ctx.quadraticCurveTo(-21, -13 + tailWag, -17, -23 + tailWag);
            ctx.stroke();
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        } else {
            // 线条小狗：圆绒绒的小汤圆尾巴
            ctx.fillStyle = "#E8C39E";
            ctx.beginPath();
            ctx.arc(13, -9 + tailWag * 0.4, 4.2, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 3. 一体式「软糯雪媚娘团子身形」贝塞尔曲线 (从头顶 ➔ 鼓鼓的脸颊奶膘 ➔ 圆滚滚的小肚子 ➔ 两只小短脚，一笔连贯成型！)
        const lFoot = isMoving ? walkPhase * 2.2 : 0;
        const rFoot = isMoving ? -walkPhase * 2.2 : 0;

        ctx.fillStyle = "#FFFDFB";
        ctx.beginPath();
        if (isCat) {
            // 🐱 棉花糖小猫一体轮廓（头顶带两只软萌圆角猫耳朵 + 饱满下脸颊 + 圆润团子身）
            ctx.moveTo(-6, -34);
            // 左猫耳
            ctx.quadraticCurveTo(-13, -43, -15, -40);
            ctx.quadraticCurveTo(-17, -36, -14, -28);
            // 左鼓鼓奶膘脸颊与身体外沿
            ctx.bezierCurveTo(-19, -22, -17, -14, -13, -6);
            // 左小短脚与底部肚皮
            ctx.quadraticCurveTo(-11, -1 + lFoot, -6, -2 + lFoot);
            ctx.quadraticCurveTo(0, -3, 6, -2 + rFoot);
            ctx.quadraticCurveTo(11, -1 + rFoot, 13, -6);
            // 右鼓鼓奶膘脸颊与身体外沿
            ctx.bezierCurveTo(17, -14, 19, -22, 14, -28);
            // 右猫耳
            ctx.quadraticCurveTo(17, -36, 15, -40);
            ctx.quadraticCurveTo(13, -43, 6, -34);
            // 圆润头顶
            ctx.quadraticCurveTo(0, -36, -6, -34);
        } else {
            // 🐶 韩国马尔济斯线条小狗一体轮廓（圆蓬蓬的雪媚娘头顶 + 饱满包子脸颊 + 圆滚滚肚皮）
            ctx.moveTo(0, -35);
            ctx.bezierCurveTo(-13, -35, -18, -25, -15, -17);
            ctx.bezierCurveTo(-16, -11, -14, -5, -11, -3);
            ctx.quadraticCurveTo(-8, 0 + lFoot, -4, -2 + lFoot);
            ctx.quadraticCurveTo(0, -3, 4, -2 + rFoot);
            ctx.quadraticCurveTo(8, 0 + rFoot, 11, -3);
            ctx.bezierCurveTo(14, -5, 16, -11, 15, -17);
            ctx.bezierCurveTo(18, -25, 13, -35, 0, -35);
        }
        ctx.closePath();
        ctx.fill();

        // 小猫耳朵内侧温暖的蜜桃粉 & 额头奶油杏色小斑纹
        if (isCat) {
            ctx.fillStyle = "#FFB3C6";
            ctx.beginPath(); ctx.moveTo(-12.5, -30); ctx.lineTo(-13.5, -37); ctx.lineTo(-8, -33); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(12.5, -30); ctx.lineTo(13.5, -37); ctx.lineTo(8, -33); ctx.closePath(); ctx.fill();
            // 额头软萌三道小虎斑/刘海点缀
            ctx.strokeStyle = "#E8C39E";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, -34); ctx.lineTo(0, -30.5);
            ctx.moveTo(-3.5, -33.5); ctx.lineTo(-3, -31);
            ctx.moveTo(3.5, -33.5); ctx.lineTo(3, -31);
            ctx.stroke();
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = 2.3;
        }

        // 描出一笔连贯的糯米团子外轮廓线！
        ctx.stroke();

        // 小狗两侧标志性的「焦糖曲奇色软萌下垂水滴耳」
        if (!isCat) {
            ctx.fillStyle = "#E8C39E";
            ctx.beginPath();
            ctx.ellipse(-14.5, -24, 4.2, 7.8, 0.28, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(14.5, -24, 4.2, 7.8, -0.28, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 4. 胸前两只软乎乎的小圆爪（像吉伊卡哇一样乖巧揣在胸前）
        ctx.fillStyle = "#FFFDFB";
        ctx.beginPath();
        ctx.arc(-6.5, -11, 2.8, 0.2, Math.PI * 1.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(6.5, -11, 2.8, -Math.PI * 0.4, Math.PI * 0.8);
        ctx.stroke();

        // 5. 脖子与胸前精致配饰（樱花围兜 / 初雪红围巾 / 皇室领结）
        if (of.id === "bib") {
            ctx.fillStyle = "#FFABC2";
            ctx.beginPath();
            ctx.arc(0, -14, 7.5, 0, Math.PI);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.arc(0, -10.5, 1.5, 0, Math.PI * 2); ctx.fill();
        } else if (of.id === "scarf") {
            ctx.fillStyle = "#E25B6B";
            ctx.beginPath(); ctx.roundRect(-11, -16, 22, 4.8, 2.4); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(2, -13, 4.8, 7.5, 2); ctx.fill(); ctx.stroke();
        } else if (of.id === "crown") {
            ctx.fillStyle = "#E25B6B";
            ctx.beginPath();
            ctx.moveTo(-5, -15); ctx.lineTo(5, -11); ctx.lineTo(5, -15); ctx.lineTo(-5, -11);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath(); ctx.arc(0, -13, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 6. 韩国线条小狗 / 三丽鸥黄金低眼位五官（纯粹、干净、软萌！）
        const fx = faceShift;
        const ey = -22.5;

        // 脸颊两侧水蜜桃粉团腮红
        ctx.fillStyle = "#FFA3B8";
        ctx.globalAlpha = 0.78;
        ctx.beginPath(); ctx.ellipse(fx - 8.8, ey + 2.6, 3.4, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + 8.8, ey + 2.6, 3.4, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1.0;

        // 眼睛：纯粹干净的黑曜石圆豆豆眼 + 灵动单高光点
        if (isBlink) {
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.arc(fx - 5.2, ey + 1, 2.2, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(fx + 5.2, ey + 1, 2.2, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
        } else {
            ctx.fillStyle = "#362720";
            ctx.beginPath();
            ctx.arc(fx - 5.2, ey, 2.4, 0, Math.PI * 2);
            ctx.arc(fx + 5.2, ey, 2.4, 0, Math.PI * 2);
            ctx.fill();
            // 左上角清透白高光
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(fx - 5.9, ey - 0.8, 0.95, 0, Math.PI * 2);
            ctx.arc(fx + 4.5, ey - 0.8, 0.95, 0, Math.PI * 2);
            ctx.fill();
        }

        // 鼻头与软萌 W 小嘴（小狗还会吐出一点点粉舌头！）
        if (!isCat) {
            ctx.fillStyle = "#FF85A2";
            ctx.beginPath();
            ctx.arc(fx, ey + 4.2, 1.9, 0, Math.PI);
            ctx.fill();
        }
        ctx.fillStyle = isCat ? "#FF94AD" : "#362720";
        ctx.beginPath();
        ctx.ellipse(fx, ey + 1.5, 1.7, 1.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(fx - 2.8, ey + 3.2);
        ctx.quadraticCurveTo(fx - 1.4, ey + 4.8, fx, ey + 2.8);
        ctx.quadraticCurveTo(fx + 1.4, ey + 4.8, fx + 2.8, ey + 3.2);
        ctx.stroke();

        // 7. 头顶高定配饰（蝴蝶结 / 画家贝雷帽 / 幸运小豆芽 / 天使光环 / 小王冠）
        ctx.lineWidth = 2;
        if (of.id === "ribbon") {
            ctx.fillStyle = "#FF7597";
            ctx.beginPath();
            ctx.moveTo(-6.5, -39); ctx.lineTo(6.5, -33);
            ctx.lineTo(6.5, -39); ctx.lineTo(-6.5, -33);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFF0F5"; ctx.beginPath(); ctx.arc(0, -36, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.id === "beret") {
            ctx.fillStyle = "#DEC2A6";
            ctx.beginPath(); ctx.ellipse(1, -35.5, 10.5, 4.2, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -39.5); ctx.lineTo(1, -42); ctx.stroke();
        } else if (of.id === "sprout") {
            ctx.strokeStyle = "#56B870";
            ctx.beginPath(); ctx.moveTo(0, -35); ctx.quadraticCurveTo(1, -42, 0, -44); ctx.stroke();
            ctx.fillStyle = "#76D98F"; ctx.strokeStyle = strokeCol; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(-3.5, -44, 3.5, 2, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(3.5, -44, 3.5, 2, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.id === "angel") {
            ctx.strokeStyle = "#FAD96B"; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.ellipse(0, -41, 8.5, 2.4, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = strokeCol;
        } else if (of.id === "crown") {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath();
            ctx.moveTo(-6.5, -34.5); ctx.lineTo(-5.5, -42.5); ctx.lineTo(0, -38);
            ctx.lineTo(5.5, -42.5); ctx.lineTo(6.5, -34.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        ctx.restore();

        // 8. 头顶自定义专属名字胶囊 + 实时聊天对话气泡 (不受果冻缩放形变影响，保持字体锐利清晰)
        ctx.save();
        if (customName) {
            ctx.font = "800 10.5px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = isMine ? "#4A3B32" : "#9A8C82";
            ctx.fillText(isMine ? `▼ ${customName}` : customName, cx, botY - 46 - hopY);
        }

        if (bubbleText && now < bubbleUntil) {
            ctx.font = "700 11.5px -apple-system, sans-serif";
            const tw = Math.min(220, Math.max(50, ctx.measureText(bubbleText).width + 22));
            const bx = Math.max(8, Math.min(1000 - tw - 8, cx - tw / 2));
            const by = botY - 74 - hopY;

            ctx.fillStyle = isCat ? "#4A3B32" : "#FFFFFF";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 24, 12);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = isCat ? "#FFFFFF" : "#4A3B32";
            ctx.textAlign = "center";
            ctx.fillText(bubbleText.slice(0, 18), bx + tw / 2, by + 16);
        }
        ctx.restore();
    }

    // 生成商店里的高清双宠穿戴预览图
    const previewUrlCache = {};
    function getOutfitPreviewDataUrl(outfitIdx) {
        if (previewUrlCache[outfitIdx]) return previewUrlCache[outfitIdx];
        const c = doc.createElement("canvas");
        c.width = 110;
        c.height = 60;
        const cCtx = c.getContext("2d");
        drawMochiPet(cCtx, 12, 18, 30, 36, true, outfitIdx, 0, 0, true, "", false, "", 0);
        drawMochiPet(cCtx, 62, 18, 30, 36, false, outfitIdx, 0, 0, true, "", false, "", 0);
        const url = c.toDataURL();
        previewUrlCache[outfitIdx] = url;
        return url;
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心4：10 大全景合作关卡数据 (1000 × 540 标准宽幅，100% 全貌居中呈现)
    // ══════════════════════════════════════════════════════════════════════════
    const LEVELS = [
        {
            name: "01 · 屋顶初遇",
            sub: "一人踩住左侧开关升起中央吊桥，收集星光(+50金币)并共同抵达终点门",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 880, y: 184, w: 60, h: 76 },
            items: [{ x: 420, y: 360 }, { x: 640, y: 210 }],
            platforms: [{ x: 0, y: 450, w: 310, h: 90 }, { x: 530, y: 450, w: 470, h: 90 }, { x: 700, y: 260, w: 260, h: 20 }],
            trampolines: [{ x: 580, y: 436, w: 64, h: 14, power: -13.8 }],
            buttons: [{ id: "b1", x: 210, y: 440, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 320, y: 515, w: 200, h: 18, offX: 320, offY: 515, onX: 320, onY: 450, curX: 320, curY: 515 }],
            lasers: []
        },
        {
            name: "02 · 光栅封锁",
            sub: "踩弹力垫跳上二层踩住开关关闭激光墙，解救下层伙伴",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 880, y: 374, w: 60, h: 76 },
            items: [{ x: 330, y: 170 }, { x: 720, y: 390 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 220, y: 230, w: 380, h: 20 }],
            trampolines: [{ x: 130, y: 436, w: 64, h: 14, power: -14.2 }],
            buttons: [{ id: "b1", x: 480, y: 220, w: 50, h: 10, targetId: "l1" }],
            movers: [],
            lasers: [{ id: "l1", x: 560, y: 250, w: 10, h: 200, activeWhenUnpressed: true }]
        },
        {
            name: "03 · 云端阶梯",
            sub: "小猫按技能键生成悬浮云朵跳台，两人交替踩开关升起双升降台",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 860, y: 94, w: 60, h: 76 },
            items: [{ x: 460, y: 270 }, { x: 760, y: 110 }],
            platforms: [{ x: 0, y: 450, w: 340, h: 90 }, { x: 450, y: 330, w: 280, h: 20 }, { x: 740, y: 170, w: 240, h: 20 }],
            trampolines: [],
            buttons: [{ id: "b1", x: 240, y: 440, w: 50, h: 10, targetId: "m1" }, { id: "b2", x: 640, y: 320, w: 50, h: 10, targetId: "m2" }],
            movers: [
                { id: "m1", x: 350, y: 450, w: 90, h: 18, offX: 350, offY: 450, onX: 350, onY: 330, curX: 350, curY: 450 },
                { id: "m2", x: 640, y: 450, w: 90, h: 18, offX: 640, offY: 450, onX: 640, onY: 170, curX: 640, curY: 450 }
            ],
            lasers: []
        },
        {
            name: "04 · 双子钟楼",
            sub: "左右分头攀登，左侧伙伴踩下开关为右侧升起登顶云梯",
            spawnP1: { x: 440, y: 390 }, spawnP2: { x: 510, y: 390 },
            goal: { x: 470, y: 74, w: 60, h: 76 },
            items: [{ x: 100, y: 260 }, { x: 880, y: 260 }],
            platforms: [{ x: 260, y: 450, w: 480, h: 90 }, { x: 40, y: 320, w: 220, h: 20 }, { x: 740, y: 320, w: 220, h: 20 }, { x: 360, y: 150, w: 280, h: 20 }],
            trampolines: [{ x: 280, y: 436, w: 60, h: 14, power: -13.5 }, { x: 660, y: 436, w: 60, h: 14, power: -13.5 }],
            buttons: [{ id: "b1", x: 80, y: 310, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 645, y: 320, w: 90, h: 18, offX: 645, offY: 320, onX: 645, onY: 150, curX: 645, curY: 320 }],
            lasers: []
        },
        {
            name: "05 · 跃动深渊",
            sub: "连续借助空中弹力垫跨越深渊，落后时可用修勾的牵引技能拉回同伴",
            spawnP1: { x: 50, y: 300 }, spawnP2: { x: 100, y: 300 },
            goal: { x: 880, y: 144, w: 60, h: 76 },
            items: [{ x: 340, y: 180 }, { x: 600, y: 140 }],
            platforms: [{ x: 0, y: 370, w: 200, h: 170 }, { x: 280, y: 430, w: 120, h: 20 }, { x: 520, y: 380, w: 120, h: 20 }, { x: 760, y: 220, w: 240, h: 20 }],
            trampolines: [{ x: 310, y: 416, w: 64, h: 14, power: -14.5 }, { x: 550, y: 366, w: 64, h: 14, power: -15.2 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "06 · 破晓回廊",
            sub: "两道光栅交替封锁，上下双层配合开启通路",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 880, y: 374, w: 60, h: 76 },
            items: [{ x: 460, y: 390 }, { x: 680, y: 200 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 560, y: 260, w: 260, h: 20 }],
            trampolines: [{ x: 460, y: 436, w: 60, h: 14, power: -14.0 }],
            buttons: [{ id: "b1", x: 200, y: 440, w: 50, h: 10, targetId: "l1" }, { id: "b2", x: 660, y: 250, w: 50, h: 10, targetId: "l2" }],
            movers: [],
            lasers: [{ id: "l1", x: 340, y: 260, w: 10, h: 190, activeWhenUnpressed: true }, { id: "l2", x: 760, y: 280, w: 10, h: 170, activeWhenUnpressed: true }]
        },
        {
            name: "07 · 浮空岛屿",
            sub: "利用小猫的悬浮云朵跳台与修勾的二段跳攀登四座浮空岛",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 860, y: 74, w: 60, h: 76 },
            items: [{ x: 350, y: 310 }, { x: 620, y: 190 }],
            platforms: [{ x: 0, y: 450, w: 240, h: 90 }, { x: 300, y: 360, w: 160, h: 20 }, { x: 540, y: 250, w: 160, h: 20 }, { x: 760, y: 150, w: 220, h: 20 }],
            trampolines: [], buttons: [], movers: [], lasers: []
        },
        {
            name: "08 · 同行护送",
            sub: "下层伙伴踩住中央开关升起长桥，护送上层伙伴通行",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 880, y: 134, w: 60, h: 76 },
            items: [{ x: 500, y: 150 }, { x: 500, y: 390 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 180, y: 210, w: 200, h: 20 }, { x: 680, y: 210, w: 300, h: 20 }],
            trampolines: [{ x: 90, y: 436, w: 60, h: 14, power: -14.8 }],
            buttons: [{ id: "b1", x: 480, y: 440, w: 60, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 390, y: 360, w: 260, h: 18, offX: 390, offY: 360, onX: 390, onY: 210, curX: 390, curY: 360 }],
            lasers: []
        },
        {
            name: "09 · 星辰之塔",
            sub: "借助三层交错弹力垫一路向上攀登至星辰塔顶",
            spawnP1: { x: 440, y: 390 }, spawnP2: { x: 500, y: 390 },
            goal: { x: 460, y: 54, w: 60, h: 76 },
            items: [{ x: 200, y: 290 }, { x: 780, y: 200 }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 140, y: 340, w: 240, h: 20 }, { x: 620, y: 250, w: 240, h: 20 }, { x: 340, y: 130, w: 300, h: 20 }],
            trampolines: [{ x: 460, y: 436, w: 64, h: 14, power: -13.5 }, { x: 220, y: 326, w: 64, h: 14, power: -14.2 }, { x: 700, y: 236, w: 64, h: 14, power: -14.2 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "10 · 终章：共生之门",
            sub: "综合运用云朵跳台、开关、蹦床与牵引，携手踏入终章圣殿",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 110, y: 390 },
            goal: { x: 880, y: 84, w: 64, h: 80 },
            items: [{ x: 420, y: 220 }, { x: 720, y: 100 }],
            platforms: [{ x: 0, y: 450, w: 300, h: 90 }, { x: 360, y: 340, w: 220, h: 20 }, { x: 660, y: 164, w: 320, h: 20 }],
            trampolines: [{ x: 440, y: 326, w: 64, h: 14, power: -15.0 }],
            buttons: [{ id: "b1", x: 200, y: 440, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 260, y: 450, w: 90, h: 18, offX: 260, offY: 450, onX: 260, onY: 340, curX: 260, curY: 450 }],
            lasers: []
        }
    ];

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心5：韩国文创绘本风奶油燕麦 UI + 居中安全区弹窗 + 右下角透明聊天小窗
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes cd7Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-itt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #4A3B32 !important; color: #FFFDFB !important;
            border-radius: 999px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: cd7Fade 0.16s ease forwards !important; }

        /* 暖调燕麦奶油绘本底色，告别冷冰冰的工程测试页！ */
        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F7F3EE !important; color: #4A3B32 !important;
            display: none; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: block !important; }

        #st-itt-overlay canvas#cd7-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部安全区悬浮栏（左：退出+章节名 | 右：金币+唯一菜单按钮） */
        #st-itt-overlay .cd7-top-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd7-top-hud { top: 12px !important; left: 20px !important; right: 20px !important; }
        #st-itt-overlay .cd7-top-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd7-pill {
            height: 34px !important; padding: 0 13px !important; border-radius: 999px !important;
            background: rgba(255, 253, 250, 0.94) !important; backdrop-filter: blur(8px) !important;
            border: 1.5px solid #E5DCD2 !important; color: #4A3B32 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd7-pill.dark {
            background: #4A3B32 !important; color: #FFFDFB !important; border-color: #4A3B32 !important;
        }
        #st-itt-overlay .cd7-pill:active { transform: scale(0.96) !important; }

        /* 💬 右下角常驻「局内实时消息记录悬浮小窗」 */
        #st-itt-overlay .cd7-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(78px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 25 !important; width: min(54vw, 236px) !important;
            background: rgba(255, 253, 250, 0.93) !important; backdrop-filter: blur(10px) !important;
            border: 1.5px solid #E5DCD2 !important; border-radius: 18px !important;
            padding: 9px 11px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-itt-overlay.is-land .cd7-chat-hud { bottom: 72px !important; right: 20px !important; width: 228px !important; }
        #st-itt-overlay .cd7-chat-hud.collapsed {
            width: auto !important; padding: 6px 12px !important; border-radius: 999px !important;
        }
        #st-itt-overlay .cd7-chat-hud.collapsed .cd7-chat-body { display: none !important; }
        #st-itt-overlay .cd7-chat-list {
            max-height: 76px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 4px !important;
            font-size: 10.5px !important; line-height: 1.35 !important;
        }
        #st-itt-overlay .cd7-chat-inp-row { display: flex !important; align-items: center !important; gap: 5px !important; }
        #st-itt-overlay .cd7-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 28px !important;
            background: #F4EFEA !important; border: 1px solid #E5DCD2 !important; border-radius: 999px !important;
            padding: 0 10px !important; font-size: 11px !important; color: #4A3B32 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部奶油质感悬浮手柄 */
        #st-itt-overlay .cd7-bottom-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            bottom: max(14px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd7-bottom-hud { bottom: 12px !important; left: 20px !important; right: 20px !important; }
        #st-itt-overlay .cd7-bottom-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd7-pad-group { display: flex !important; align-items: center !important; gap: 10px !important; }
        #st-itt-overlay .cd7-key {
            width: 56px !important; height: 50px !important; border-radius: 18px !important;
            background: rgba(255, 253, 250, 0.94) !important; backdrop-filter: blur(8px) !important;
            border: 2px solid #E0D5C8 !important; color: #4A3B32 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd7-key:active, #st-itt-overlay .cd7-key.held {
            background: #4A3B32 !important; color: #FFFDFB !important; border-color: #4A3B32 !important; transform: scale(0.94) !important;
        }
        #st-itt-overlay .cd7-key.skill {
            background: #6B574B !important; color: #FFFDFB !important; border-color: #4A3B32 !important;
        }

        /* 居中安全区圆角大弹窗（上下留白，绝不遮挡返回键！） */
        #st-itt-overlay .cd7-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(54, 42, 34, 0.35) !important; backdrop-filter: blur(5px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-itt-overlay.is-land .cd7-modal-backdrop { padding: 16px 28px !important; }
        #st-itt-overlay .cd7-modal-backdrop.open { display: flex !important; }

        #st-itt-overlay .cd7-modal-sheet {
            width: min(100%, 540px) !important; max-height: 100% !important;
            background: #FFFDFB !important; border: 2px solid #E5DCD2 !important;
            border-radius: 24px !important; padding: 18px 20px !important;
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
    // ⚙️ 核心6：绘本级场景渲染 (云朵/远景拱廊/立体双层积木平台) + 物理与联机引擎
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false;
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    let p1 = { x: 60, y: 390, vx: 0, vy: 0, w: 30, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 120, y: 390, vx: 0, vy: 0, w: 30, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let catCloudBridge = null;
    let tetherTimer = 0;
    let moveInput = { left: false, right: false };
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
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 30, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 30, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };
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
        const petDisplayName = s.myRole === "P1" ? (s.catName || "奶糖") : (s.dogName || "年糕");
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
        const listEl = doc.getElementById("cd7-chat-list");
        if (!listEl) return;
        const s = loadSave();
        const recent = (s.chatMsgs || []).slice(-6);
        listEl.innerHTML = recent.map((m) => {
            if (m.sender === "SYS") return `<div style="color:#9A8C82;font-size:10px;">${m.text}</div>`;
            const isMe = m.sender === "ME";
            return `
                <div style="color:#4A3B32;word-break:break-all;">
                    <b style="color:${isMe ? "#4A3B32" : "#C97A63"};font-weight:800;">${(m.roleName || "搭档").replace(/</g, "&lt;")}:</b>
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
                clientId: "sumoul_cd7_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
                        showToast(`已与搭档同屏连线`);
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
            catCloudBridge = { x: Math.round(p1.x - 36), y: Math.round(p1.y + p1.h + 2), w: 104, h: 14, timer: 480 };
            publish({ type: "STATE", p1, bridge: catCloudBridge });
            showToast(`${s.catName}技能：已唤出软绵绵云朵跳台`);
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
        const cvs = doc.getElementById("cd7-cvs");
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
                showToast("收集星光纪念物 (+50 金币)");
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
            showToast(`通关成功 (+150 金币)，即将进入下一章`);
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
        // 🎨 韩国文创绘本风全景全貌渲染 (1000 × 540 暖调奶油插画画卷)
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

        const padX = 12, padY = 52;
        const fitScale = Math.min((cssW - padX * 2) / WORLD_W, (cssH - padY * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        // 1. 绘本画卷圆角底板（温暖奶油燕麦色 + 远景柔光山丘与云朵，彻底告别Excel白纸表格！）
        ctx.fillStyle = "#FDFBF7";
        ctx.strokeStyle = "#E6DDD3";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 24);
        ctx.fill(); ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 24);
        ctx.clip();

        // 远景柔和奶油色圆拱山丘剪影
        ctx.fillStyle = "#F6F1EA";
        ctx.beginPath();
        ctx.arc(220, 560, 260, Math.PI, 0);
        ctx.arc(680, 560, 320, Math.PI, 0);
        ctx.fill();

        // 天空中缓缓飘动的软绵绵绘本云朵
        const cloudShift = (now / 60) % 1100;
        const drawSoftCloud = (cx, cy, s) => {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
            ctx.arc(cx + 16 * s, cy - 4 * s, 22 * s, 0, Math.PI * 2);
            ctx.arc(cx + 34 * s, cy, 16 * s, 0, Math.PI * 2);
            ctx.fill();
        };
        drawSoftCloud((cloudShift + 120) % 1100 - 50, 85, 1.1);
        drawSoftCloud((cloudShift + 560) % 1100 - 50, 125, 0.85);
        drawSoftCloud((cloudShift + 880) % 1100 - 50, 70, 0.95);

        ctx.restore();

        // 顶部柔和章节引导语
        ctx.fillStyle = "#9A8C82";
        ctx.font = "700 13px -apple-system, sans-serif";
        ctx.fillText(activeLevel.sub, 30, 36);

        // 2. 绘制终点【双层童话拱门小屋】
        const g = activeLevel.goal;
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#EBF7EE" : "#F5EFE8";
        ctx.strokeStyle = "#4A3B32";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(g.x, g.y, g.w, g.h, [30, 30, 8, 8]);
        ctx.fill(); ctx.stroke();
        // 拱门内框
        ctx.fillStyle = (p1.atGoal || p2.atGoal) ? "#8CD9A3" : "#E5DCD2";
        ctx.beginPath();
        ctx.roundRect(g.x + 10, g.y + 14, g.w - 20, g.h - 14, [20, 20, 4, 4]);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#4A3B32";
        ctx.font = "800 10.5px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GOAL", g.x + g.w / 2, g.y - 7);
        ctx.fillText(`${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)}/2`, g.x + g.w / 2, g.y + g.h / 2 + 8);
        ctx.textAlign = "left";

        // 3. 绘制双层立体奶油积木平台（顶层奶酪白 + 底层燕麦棕立体厚度 + 圆润描边）
        activeLevel.platforms.forEach((pl) => {
            // 底部立体阴影层
            ctx.fillStyle = "#E2D6C8";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 12);
            ctx.fill(); ctx.stroke();

            // 顶部奶油草皮盖板层
            ctx.fillStyle = "#FFFDFB";
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, Math.min(14, pl.h), [12, 12, 4, 4]);
            ctx.fill(); ctx.stroke();
        });

        // 4. 绘制马卡龙薄荷绿弹力软垫
        (activeLevel.trampolines || []).forEach((tr) => {
            ctx.fillStyle = "#8CD9A3";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 7);
            ctx.fill(); ctx.stroke();
        });

        // 5. 绘制焦糖曲奇色移动升降浮台
        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = "#D9B89C";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(mv.curX, mv.curY, mv.w, mv.h, 9);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFDFB";
            ctx.beginPath();
            ctx.roundRect(mv.curX + mv.w / 2 - 14, mv.curY + 6, 28, 4, 2);
            ctx.fill();
        });

        // 6. 绘制重力按钮踏板
        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#8CD9A3" : "#F4A27E";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 2;
            const bh = btn.pressed ? 4 : btn.h;
            ctx.beginPath();
            ctx.roundRect(btn.x, btn.y + (btn.h - bh), btn.w, bh, 4);
            ctx.fill(); ctx.stroke();
        });

        // 7. 绘制激光封锁线
        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "rgba(232, 108, 124, 0.82)";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
        });

        // 8. 绘制圆润胖五角星收集物
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const fy = it.y + Math.sin(now / 210) * 3.5;
            ctx.save();
            ctx.translate(it.x, fy);
            ctx.fillStyle = "#FAD96B";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(3.2, -3.2); ctx.lineTo(10, -2.5); ctx.lineTo(4.5, 2.2);
            ctx.lineTo(6.2, 9); ctx.lineTo(0, 5.2); ctx.lineTo(-6.2, 9); ctx.lineTo(-4.5, 2.2);
            ctx.lineTo(-10, -2.5); ctx.lineTo(-3.2, -3.2); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });

        // 9. 绘制小猫唤出的软绵绵云朵跳台
        if (catCloudBridge) {
            ctx.fillStyle = "#FFFDFB";
            ctx.strokeStyle = "#4A3B32";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h, 99);
            ctx.fill(); ctx.stroke();
        }

        // 10. 绘制共生牵引丝线
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.max(p1.y, p2.y) + 26, p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherTimer > 0 ? "#E86C7C" : "rgba(154, 140, 130, 0.42)";
        ctx.lineWidth = tetherTimer > 0 ? 3 : 1.6;
        ctx.setLineDash(tetherTimer > 0 ? [] : [6, 5]);
        ctx.stroke();
        ctx.restore();
        if (tetherTimer > 0) tetherTimer--;

        // 11. 绘制「一笔连贯梨形糯米团子」小猫咪 (P1) 与 线条小狗 (P2)！
        drawMochiPet(ctx, p1.x, p1.y, p1.w, p1.h, true, save.outfitIdx || 0, p1.vx, p1.vy, p1.grounded, save.catName || "奶糖", role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawMochiPet(ctx, p2.x, p2.y, p2.w, p2.h, false, save.outfitIdx || 0, p2.vx, p2.vy, p2.grounded, save.dogName || "年糕", role === "P2", p2.bubbleText, p2.bubbleUntil);

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：居中安全区菜单 + 自由取名 + 配饰商店实时预览
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("cd7-lv-title");
        const coinEl = doc.getElementById("cd7-coin-txt");
        const roleEl = doc.getElementById("cd7-role-txt");
        const skillEl = doc.getElementById("cd7-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控: ${s.catName || "奶糖"} (切${s.dogName || "年糕"})`
                : `操控: ${s.dogName || "年糕"} (切${s.catName || "奶糖"})`;
        }
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    function openAllInOneMenu(defaultTab = "hub") {
        const backdrop = doc.getElementById("cd7-modal-backdrop");
        const sheet = doc.getElementById("cd7-modal-sheet");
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
                    <div data-buyidx="${idx}" style="background:${eq ? "#4A3B32" : "#F7F3EE"};color:${eq ? "#FFFDFB" : "#4A3B32"};border:1.5px solid #E5DCD2;border-radius:18px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="background:#FFFDFB;border:1px solid #E5DCD2;border-radius:14px;padding:4px 6px;flex-shrink:0;">
                                <img src="${pvUrl}" style="width:82px;height:45px;object-fit:contain;display:block;" />
                            </div>
                            <div>
                                <div style="font-size:12.5px;font-weight:800;">${it.name}</div>
                                <div style="font-size:10px;opacity:0.78;margin-top:2px;">${it.desc}</div>
                            </div>
                        </div>
                        <span class="cd7-pill ${eq ? "" : "dark"}" style="flex-shrink:0;">${eq ? "穿戴中" : (owned ? "换上" : `${it.price} 金币`)}</span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EFEAE4;padding-bottom:10px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="cd7-pill" id="cd7-back-hub">${SVG.back}<span>返回菜单</span></span>
                        <span style="font-size:14px;font-weight:800;">萌宠配饰商店</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="cd7-pill" id="cd7-free-coin">+100金币</span>
                        <span class="cd7-pill dark">${SVG.coin}<span>${s.coins}</span></span>
                    </div>
                </div>

                <div style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:18px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <img src="${curPreviewUrl}" style="width:110px;height:60px;object-fit:contain;background:#FFFDFB;border:1px solid #E5DCD2;border-radius:14px;padding:4px 8px;" />
                        <div>
                            <div style="font-size:12.5px;font-weight:800;color:#4A3B32;">${s.catName} & ${s.dogName}</div>
                            <div style="font-size:10.5px;color:#9A8C82;margin-top:2px;">当前装扮：${curOutfitName}</div>
                        </div>
                    </div>
                    <span class="cd7-pill" id="cd7-close-top">关闭 ✕</span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${shopCards}</div>
            `;
            backdrop.classList.add("open");

            doc.getElementById("cd7-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd7-close-top").onclick = () => backdrop.classList.remove("open");
            doc.getElementById("cd7-free-coin").onclick = () => {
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
                return `
                    <div data-picklv="${idx}" style="background:${isCur ? "#4A3B32" : "#F7F3EE"};color:${isCur ? "#FFFDFB" : "#4A3B32"};border:1.5px solid #E5DCD2;border-radius:16px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <div>
                            <div style="font-size:12px;font-weight:800;">${lv.name}</div>
                            <div style="font-size:10px;opacity:0.75;margin-top:2px;">${lv.sub}</div>
                        </div>
                        <span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;">
                            ${hasStar ? SVG.check : ""}<span>${hasStar ? "已收集" : "进入"}</span>
                        </span>
                    </div>
                `;
            }).join("");

            const codexHtml = CODEX_LIST.map((item, idx) => {
                const unlocked = starCount >= item.req || (s.clearedLevels || []).includes(idx + 1);
                return `
                    <div style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:16px;padding:10px 12px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                        <div style="width:34px;height:34px;border-radius:10px;background:#FFFDFB;border:1px solid #E5DCD2;display:flex;align-items:center;justify-content:center;">
                            ${unlocked ? SVG.star : SVG.lock}
                        </div>
                        <div>
                            <div style="font-size:12px;font-weight:800;">${item.name}</div>
                            <div style="font-size:10px;color:#9A8C82;margin-top:2px;">${item.desc}</div>
                        </div>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EFEAE4;padding-bottom:10px;">
                    <span class="cd7-pill" id="cd7-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:13.5px;font-weight:800;">章节选关 & 图鉴 (${starCount}/10)</span>
                    <span class="cd7-pill dark" id="cd7-close-codex">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${lvHtml}</div>
                <div style="font-size:12px;font-weight:800;color:#9A8C82;margin-top:4px;">同行纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${codexHtml}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("cd7-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd7-close-codex").onclick = () => backdrop.classList.remove("open");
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
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EFEAE4;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">猫犬同行 · 菜单与角色取名</span>
                <span class="cd7-pill dark" id="cd7-close-modal">返回游戏 ✕</span>
            </div>

            <div style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:10px;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <img src="${curPv}" style="width:104px;height:56px;object-fit:contain;background:#FFFDFB;border:1px solid #E5DCD2;border-radius:14px;padding:4px 6px;flex-shrink:0;" />
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#4A3B32;min-width:54px;">小猫名字</span>
                            <input type="text" id="cd7-inp-catname" value="${(s.catName || "奶糖").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFDFB;border:1px solid #E5DCD2;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#4A3B32;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#4A3B32;min-width:54px;">小狗名字</span>
                            <input type="text" id="cd7-inp-dogname" value="${(s.dogName || "年糕").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFDFB;border:1px solid #E5DCD2;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#4A3B32;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                    </div>
                    <span class="cd7-pill dark" id="cd7-save-names" style="height:32px!important;flex-shrink:0;">保存名字</span>
                </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="cd7-m-shop" style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:18px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">萌宠配饰商店</div>
                    <div style="font-size:10.5px;color:#9A8C82;margin-top:3px;">当前金币: ${s.coins} · 8套试穿预览</div>
                </div>
                <div id="cd7-m-codex" style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:18px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">10大章节 & 图鉴</div>
                    <div style="font-size:10.5px;color:#9A8C82;margin-top:3px;">自由选关 · 查看星光收集品</div>
                </div>
                <div id="cd7-m-orient" style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:18px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10.5px;color:#9A8C82;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="cd7-m-room" style="background:#F7F3EE;border:1.5px solid #E5DCD2;border-radius:18px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10.5px;color:#9A8C82;margin-top:3px;">${friendOnline ? "已连线同屏中" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <button type="button" id="cd7-bot-close" style="height:38px;width:100%;background:#4A3B32;color:#FFFDFB;border:none;border-radius:14px;font-size:13px;font-weight:800;cursor:pointer;margin-top:2px;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("cd7-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("cd7-bot-close").onclick = () => backdrop.classList.remove("open");

        doc.getElementById("cd7-save-names").onclick = () => {
            const cn = (doc.getElementById("cd7-inp-catname")?.value || "奶糖").trim() || "奶糖";
            const dn = (doc.getElementById("cd7-inp-dogname")?.value || "年糕").trim() || "年糕";
            const cur = loadSave();
            cur.catName = cn; cur.dogName = dn;
            saveGame(cur);
            publish({ type: "RENAME", catName: cn, dogName: dn });
            refreshHudText();
            showToast(`已保存名字：小猫「${cn}」& 小狗「${dn}」`);
        };

        doc.getElementById("cd7-m-shop").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd7-m-codex").onclick = () => openAllInOneMenu("codex");
        doc.getElementById("cd7-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshHudText();
        };
        doc.getElementById("cd7-m-room").onclick = () => {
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
            <canvas id="cd7-cvs"></canvas>

            <div class="cd7-top-hud">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd7-pill" id="cd7-btn-exit">${SVG.back}<span>退出</span></span>
                    <span id="cd7-lv-title" style="font-size:12.5px;font-weight:800;color:#4A3B32;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd7-pill" id="cd7-btn-shop-quick">${SVG.coin}<span id="cd7-coin-txt">${s.coins}</span></span>
                    <span class="cd7-pill dark" id="cd7-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <div class="cd7-chat-hud ${s.chatLogCollapsed ? "collapsed" : ""}" id="cd7-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="cd7-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;color:#4A3B32;">
                        ${SVG.chat}<span>消息记录</span>
                    </span>
                    <span id="cd7-chat-fold-txt" style="font-size:10px;font-weight:700;color:#9A8C82;margin-left:6px;">
                        ${s.chatLogCollapsed ? "展开" : "收起"}
                    </span>
                </div>
                <div class="cd7-chat-body" style="display:flex;flex-direction:column;gap:6px;">
                    <div class="cd7-chat-list" id="cd7-chat-list"></div>
                    <div class="cd7-chat-inp-row">
                        <input type="text" class="cd7-chat-inp" id="cd7-chat-inp" placeholder="发消息飘在头顶…" />
                        <span class="cd7-pill dark" id="cd7-chat-send" style="height:28px!important;padding:0 9px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <div class="cd7-bottom-hud">
                <div class="cd7-pad-group">
                    <div class="cd7-key" id="cd7-k-left">${SVG.arrLeft}</div>
                    <div class="cd7-key" id="cd7-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd7-pill dark" id="cd7-btn-role" style="height:30px!important;font-size:11px!important;">
                        ${SVG.swap}<span id="cd7-role-txt">操控: ${s.catName} (切${s.dogName})</span>
                    </span>
                    <span id="cd7-btn-reset" style="font-size:10px;font-weight:700;color:#9A8C82;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="cd7-pad-group">
                    <div class="cd7-key skill" id="cd7-k-skill">
                        ${SVG.spark}
                        <span id="cd7-skill-txt" style="font-size:9.5px;font-weight:700;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd7-key" id="cd7-k-jump">
                        ${SVG.arrUp}
                        <span style="font-size:9.5px;font-weight:700;">跳跃</span>
                    </div>
                </div>
            </div>

            <div class="cd7-modal-backdrop" id="cd7-modal-backdrop">
                <div class="cd7-modal-sheet" id="cd7-modal-sheet"></div>
            </div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("cd7-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("cd7-btn-menu").onclick = () => openAllInOneMenu("hub");
        doc.getElementById("cd7-btn-shop-quick").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd7-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("cd7-modal-backdrop").onclick = (e) => {
            if (e.target.id === "cd7-modal-backdrop") {
                e.currentTarget.classList.remove("open");
            }
        };

        doc.getElementById("cd7-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        doc.getElementById("cd7-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatLogCollapsed = !cur.chatLogCollapsed;
            saveGame(cur);
            const hud = doc.getElementById("cd7-chat-hud");
            const ft = doc.getElementById("cd7-chat-fold-txt");
            if (hud) hud.classList.toggle("collapsed", cur.chatLogCollapsed);
            if (ft) ft.textContent = cur.chatLogCollapsed ? "展开" : "收起";
        };

        const chatInp = doc.getElementById("cd7-chat-inp");
        const triggerChatSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("cd7-chat-send").onclick = triggerChatSend;
        chatInp.onkeydown = (e) => { if (e.key === "Enter") { e.stopPropagation(); triggerChatSend(); } };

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
        bindHold("cd7-k-left", "left");
        bindHold("cd7-k-right", "right");

        const jBtn = doc.getElementById("cd7-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd7-k-skill");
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
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "냥멍 투게더";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "CO-OP";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#4A3B32" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5"/><path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444c0-1.061-.162-2.2-.493-3.309m-9.243-6.082A8.801 8.801 0 0 1 12 5c.78 0 1.5.108 2.161.306"/></svg>`;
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
// 🖤🤍💬 【猫犬同行 · 极简黑白灰 (Monochrome) + 0遮挡迷你消息球 + 横屏顺向快捷打字盘补丁】
// 📌 用法：不用删改前面的代码！直接把这一整段追加粘贴在 ittakestwo.js 的最末尾即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_complete_v7";

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤🤍 核心1：拦截 Canvas 色彩，将整个游戏世界与猫狗角色实时净化为「纯粹黑白灰」！
    // ══════════════════════════════════════════════════════════════════════════
    const MONO_COLOR_MAP = {
        "#fdfbf7": "#FFFFFF", // 画板底色 ➔ 纯白
        "#f6f1ea": "#F2F4F7", // 远景山丘 ➔ 极浅冷云灰
        "#e6ddd3": "#E5E8EB", // 画板边框 ➔ 浅银灰
        "#9a8c82": "#8B95A1", // 提示文字 ➔ 中性冷灰
        "#4a3b32": "#191F28", // 描边与主色 ➔ 纯正深炭黑
        "#362720": "#191F28", // 眼睛色 ➔ 深炭黑
        "#e2d6c8": "#D1D6DB", // 平台立体厚度 ➔ 质感银灰
        "#f5efe8": "#F2F4F7", // 终点门底色 ➔ 浅云灰
        "#ebf7ee": "#E5E8EB", // 终点门激活 ➔ 亮银灰
        "#e5dcd2": "#D1D6DB", // 拱门内框 ➔ 银灰
        "#8cd9a3": "#333D4B", // 弹力垫/激活态 ➔ 高级深铅灰
        "#d9b89c": "#4E5968", // 移动浮台 ➔ 冷钢灰
        "#f4a27e": "#8B95A1", // 未踩开关 ➔ 中冷灰
        "#fad96b": "#D1D6DB", // 星星/铃铛 ➔ 星光银灰
        "#f3d1b0": "#D1D6DB", // 小猫尾巴 ➔ 银白灰
        "#e8c39e": "#D1D6DB", // 小狗垂耳/虎斑 ➔ 浅雾灰
        "#ffb3c6": "#E5E8EB", // 耳廓内侧 ➔ 极浅灰
        "#ffa3b8": "#D1D6DB", // 腮红 ➔ 浅雾灰腮红
        "#ff85a2": "#8B95A1", // 舌头/鼻头 ➔ 冷灰
        "#ff94ad": "#4E5968",
        "#ffabc2": "#D1D6DB",
        "#e25b6b": "#333D4B",
        "#ff7597": "#4E5968",
        "#dec2a6": "#B0B8C1",
        "#56b870": "#4E5968",
        "#76d98f": "#B0B8C1",
        "rgba(74, 59, 50, 0.12)": "rgba(25, 31, 40, 0.10)",
        "rgba(232, 108, 124, 0.82)": "rgba(25, 31, 40, 0.78)"
    };

    function toMonochrome(val) {
        if (typeof val !== "string") return val;
        const lower = val.trim().toLowerCase();
        return MONO_COLOR_MAP[lower] || val;
    }

    if (!CanvasRenderingContext2D.prototype.__monoPatched) {
        CanvasRenderingContext2D.prototype.__monoPatched = true;
        const fillDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "fillStyle");
        const strokeDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "strokeStyle");

        if (fillDesc && fillDesc.set) {
            Object.defineProperty(CanvasRenderingContext2D.prototype, "fillStyle", {
                get() { return fillDesc.get.call(this); },
                set(v) { fillDesc.set.call(this, toMonochrome(v)); }
            });
        }
        if (strokeDesc && strokeDesc.set) {
            Object.defineProperty(CanvasRenderingContext2D.prototype, "strokeStyle", {
                get() { return strokeDesc.get.call(this); },
                set(v) { strokeDesc.set.call(this, toMonochrome(v)); }
            });
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤🤍 核心2：全局黑白灰 UI 样式 + 迷你不挡视野的消息胶囊 + 横屏顺向输入面板
    // ══════════════════════════════════════════════════════════════════════════
    doc.getElementById("st-cd7-mono-css")?.remove();
    const monoStyle = doc.createElement("style");
    monoStyle.id = "st-cd7-mono-css";
    monoStyle.textContent = `
        /* 1. 全界面彻底切换为高冷黑白灰 (Monochrome) */
        #st-itt-overlay {
            background: #F2F4F7 !important;
            color: #191F28 !important;
        }
        #st-itt-toast {
            background: #191F28 !important;
            color: #FFFFFF !important;
        }
        #st-itt-overlay .cd7-pill {
            background: rgba(255, 255, 255, 0.92) !important;
            border: 1px solid #D1D6DB !important;
            color: #191F28 !important;
        }
        #st-itt-overlay .cd7-pill.dark {
            background: #191F28 !important;
            color: #FFFFFF !important;
            border-color: #191F28 !important;
        }
        #st-itt-overlay .cd7-key {
            background: rgba(255, 255, 255, 0.90) !important;
            border: 1.5px solid #D1D6DB !important;
            color: #191F28 !important;
        }
        #st-itt-overlay .cd7-key:active, #st-itt-overlay .cd7-key.held {
            background: #191F28 !important;
            color: #FFFFFF !important;
            border-color: #191F28 !important;
        }
        #st-itt-overlay .cd7-key.skill {
            background: #333D4B !important;
            color: #FFFFFF !important;
            border-color: #191F28 !important;
        }
        #st-itt-overlay .cd7-modal-sheet {
            background: #FFFFFF !important;
            border: 1.5px solid #E5E8EB !important;
            color: #191F28 !important;
        }

        /* 2. 🔥 解决「右下角发信息太挡位置」：
              平时缩成一颗极简小巧的半透明胶囊，移到屏幕顶部偏右或右下边缘，完全不挡任何跑图视野！ */
        #st-itt-overlay .cd7-chat-hud {
            right: 16px !important;
            bottom: calc(68px + env(safe-area-inset-bottom, 6px)) !important;
            width: min(46vw, 195px) !important;
            background: rgba(255, 255, 255, 0.86) !important;
            backdrop-filter: blur(8px) !important;
            border: 1px solid #D1D6DB !important;
            border-radius: 14px !important;
            padding: 6px 9px !important;
            transition: opacity 0.2s ease !important;
        }
        #st-itt-overlay.is-land .cd7-chat-hud {
            bottom: 64px !important;
            right: 20px !important;
            width: 185px !important;
        }
        /* 收起状态：只有 28px 高的小胶囊，0 遮挡！ */
        #st-itt-overlay .cd7-chat-hud.collapsed {
            width: auto !important;
            height: 28px !important;
            padding: 0 10px !important;
            border-radius: 999px !important;
            background: rgba(25, 31, 40, 0.78) !important;
            border-color: #191F28 !important;
            justify-content: center !important;
        }
        #st-itt-overlay .cd7-chat-hud.collapsed #cd7-toggle-chat span {
            color: #FFFFFF !important;
            font-size: 10px !important;
        }
        #st-itt-overlay .cd7-chat-list {
            max-height: 54px !important;
            font-size: 10px !important;
        }
        #st-itt-overlay .cd7-chat-inp {
            background: #F2F4F7 !important;
            border: 1px solid #D1D6DB !important;
            color: #191F28 !important;
            height: 25px !important;
            font-size: 10.5px !important;
        }

        /* 3. 🔥 横屏顺向免歪头快捷打字盘（在横屏容器内部顺向弹出，无需调用会竖过来的系统键盘！） */
        #cd7-land-kb-modal {
            position: absolute !important;
            left: 50% !important;
            bottom: 14px !important;
            transform: translateX(-50%) !important;
            z-index: 80 !important;
            width: min(92%, 520px) !important;
            background: rgba(255, 255, 255, 0.97) !important;
            backdrop-filter: blur(12px) !important;
            border: 1.5px solid #D1D6DB !important;
            border-radius: 20px !important;
            padding: 12px 14px !important;
            display: none;
            flex-direction: column !important;
            gap: 8px !important;
        }
        #cd7-land-kb-modal.open {
            display: flex !important;
        }
        .cd7-phrase-grid {
            display: grid !important;
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 6px !important;
        }
        .cd7-phrase-chip {
            height: 30px !important;
            background: #F2F4F7 !important;
            border: 1px solid #E5E8EB !important;
            border-radius: 8px !important;
            color: #191F28 !important;
            font-size: 11px !important;
            font-weight: 700 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            padding: 0 6px !important;
        }
        .cd7-phrase-chip:active {
            background: #191F28 !important;
            color: #FFFFFF !important;
        }
        .cd7-qwerty-row {
            display: flex !important;
            justify-content: center !important;
            gap: 4px !important;
        }
        .cd7-qkey {
            flex: 1 !important;
            height: 28px !important;
            background: #FFFFFF !important;
            border: 1px solid #D1D6DB !important;
            border-radius: 6px !important;
            color: #191F28 !important;
            font-size: 11px !important;
            font-weight: 800 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
        }
        .cd7-qkey:active {
            background: #191F28 !important;
            color: #FFFFFF !important;
        }
    `;
    doc.head.appendChild(monoStyle);

    // 12 条高频双人互动短语（横屏一键秒发，再也不用歪着脖子打竖屏键盘！）
    const QUICK_PHRASES = [
        "踩住开关别动", "放技能拉我一下", "快架个云梯", "终点门汇合！",
        "等我一下马上到", "先去吃上面星星", "你走上面我走下", "跳上弹力垫！",
        "哈哈哈太笨了", "默契满分！", "救命掉下去了", "跟着我走"
    ];

    function mountMonochromeAndLandscapeChat() {
        const ov = doc.getElementById("st-itt-overlay");
        if (!ov || !ov.classList.contains("open")) return;

        // 1. 默认把右下角聊天框设为「收起胶囊态」，不挡任何视野！
        const chatHud = doc.getElementById("cd7-chat-hud");
        const chatInp = doc.getElementById("cd7-chat-inp");
        if (chatHud && !chatHud.hasAttribute("data-init-collapsed")) {
            chatHud.setAttribute("data-init-collapsed", "1");
            chatHud.classList.add("collapsed");
            const ft = doc.getElementById("cd7-chat-fold-txt");
            if (ft) ft.textContent = "发话";
        }

        // 2. 挂载「横屏顺向快捷打字盘」（解决横屏时系统键盘竖着弹出的痛点！）
        let kbModal = doc.getElementById("cd7-land-kb-modal");
        if (!kbModal) {
            kbModal = doc.createElement("div");
            kbModal.id = "cd7-land-kb-modal";
            kbModal.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div id="cd7-kb-preview" style="flex:1;height:30px;background:#F2F4F7;border:1px solid #D1D6DB;border-radius:999px;padding:0 12px;display:flex;align-items:center;font-size:11.5px;font-weight:700;color:#191F28;overflow:hidden;white-space:nowrap;">
                        点击下方短语秒发，或用顺向键盘拼写…
                    </div>
                    <span class="cd7-pill" id="cd7-kb-sys" style="height:30px!important;font-size:10.5px!important;">系统输入</span>
                    <span class="cd7-pill dark" id="cd7-kb-send" style="height:30px!important;">发送</span>
                    <span class="cd7-pill" id="cd7-kb-close" style="height:30px!important;padding:0 10px!important;">✕</span>
                </div>

                <!-- 12条高频双人互动短语（点一下直接发气泡并自动收起！） -->
                <div class="cd7-phrase-grid">
                    ${QUICK_PHRASES.map((p) => `<div class="cd7-phrase-chip" data-qphrase="${p}">${p}</div>`).join("")}
                </div>

                <!-- 横向顺向内嵌软键盘（数字/表情符号/字母一键点按，方向与横屏 100% 一致！） -->
                <div style="display:flex;flex-direction:column;gap:4px;background:#F2F4F7;padding:6px;border-radius:12px;">
                    <div class="cd7-qwerty-row">
                        ${["OK", "GO", "666", "?!", "...", "QAQ", "TAT", "^_^", "♥", "★", "←退格"].map((k) => `<div class="cd7-qkey" data-kchar="${k}">${k}</div>`).join("")}
                    </div>
                </div>
            `;
            ov.appendChild(kbModal);

            let draftBuffer = "";
            const pvEl = doc.getElementById("cd7-kb-preview");
            const updateDraftUI = () => {
                if (pvEl) pvEl.textContent = draftBuffer || "点击下方短语秒发，或用顺向按键组合…";
            };

            const doSendText = (txtToSend) => {
                if (!txtToSend) return;
                const origInp = doc.getElementById("cd7-chat-inp");
                const origSend = doc.getElementById("cd7-chat-send");
                if (origInp && origSend) {
                    origInp.value = txtToSend;
                    origSend.click();
                }
                draftBuffer = "";
                updateDraftUI();
                kbModal.classList.remove("open");
                // 发送完自动把右下角小窗折回迷你胶囊，保持画面 100% 干净不挡位置！
                if (chatHud) {
                    chatHud.classList.add("collapsed");
                    const ft = doc.getElementById("cd7-chat-fold-txt");
                    if (ft) ft.textContent = "发话";
                }
            };

            kbModal.querySelectorAll("[data-qphrase]").forEach((chip) => {
                chip.onclick = (e) => {
                    e.stopPropagation();
                    doSendText(chip.getAttribute("data-qphrase"));
                };
            });

            kbModal.querySelectorAll("[data-kchar]").forEach((kBtn) => {
                kBtn.onclick = (e) => {
                    e.stopPropagation();
                    const ch = kBtn.getAttribute("data-kchar");
                    if (ch === "←退格") draftBuffer = draftBuffer.slice(0, -1);
                    else draftBuffer += ch + " ";
                    updateDraftUI();
                };
            });

            doc.getElementById("cd7-kb-send").onclick = () => doSendText(draftBuffer.trim());
            doc.getElementById("cd7-kb-close").onclick = () => kbModal.classList.remove("open");
            doc.getElementById("cd7-kb-sys").onclick = () => {
                kbModal.classList.remove("open");
                if (chatInp) {
                    chatInp.removeAttribute("readonly");
                    chatInp.focus();
                }
            };
        }

        // 当处于横屏模式时，点击输入框不再盲目弹起竖向系统键盘，而是直接呼出顺向的「横屏快捷打字盘」！
        if (chatInp && !chatInp.hasAttribute("data-land-hooked")) {
            chatInp.setAttribute("data-land-hooked", "1");
            chatInp.addEventListener("click", (e) => {
                if (ov.classList.contains("is-land")) {
                    e.preventDefault();
                    chatInp.blur();
                    kbModal.classList.add("open");
                }
            });
        }
    }

    if (win.__smtCd7MonoTimer) clearInterval(win.__smtCd7MonoTimer);
    win.__smtCd7MonoTimer = setInterval(mountMonochromeAndLandscapeChat, 300);
})();
