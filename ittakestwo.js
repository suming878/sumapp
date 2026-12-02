// ==========================================================================
// 🤍🐾 【Sumoul 独立联机大作：《猫犬同行 v6.0 终极精绘版 (냥멍 투게더)》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心重做：
// 1. 【吉伊卡哇/韩国线条小狗级清透配色精绘】：彻底抛弃死黑脸！P1为「奶咖布偶猫(奶油白脸+浅奶茶刘海耳)」，P2为「焦糖垂耳马尔济斯修勾」，暖棕柔和描边，干净软萌！
// 2. 【双角色自由取名系统】：支持随时为 P1 与 P2 自定义专属名字（头顶名牌 + 右下角聊天记录 + 双机联机实时同步）！
// 3. 【时装店全套实时预览画布】：每件衣服卡片自带猫狗双人穿戴预览图 + 顶部放大动态试衣间！
// 4. 【居中安全区菜单弹窗】：避开顶部状态栏/灵动岛遮挡，上下双返回按钮 + 点击空白处即关，100% 轻松点击！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_complete_v6";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cdv6_room_";
    const MY_CLIENT_ID = "cd6_" + Math.random().toString(36).slice(2, 8);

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
    // ✒️ 核心1：韩国 Toss 极细线性 SVG 图标库 (0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        coin: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
        edit: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 👗 核心2：8 套带独立实时预览图的萌宠高定时装店 + 10 大纪念图鉴
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_SHOP = [
        { id: "pure",    name: "奶油原味毛绒", price: 0,   desc: "奶咖布偶小猫 × 焦糖垂耳马尔济斯", top: "none",    collar: "#FF9EB5", hat: "none" },
        { id: "sailor",  name: "海盐水手制服", price: 100, desc: "清新海盐蓝水手领巾配海军小圆帽", top: "#78A9D9", collar: "#4A78A8", hat: "sailor" },
        { id: "straw",   name: "草莓奶油围兜", price: 150, desc: "蜜桃粉蕾丝花边蓬蓬裙配蝴蝶结",   top: "#FF9EB5", collar: "#E8647C", hat: "ribbon" },
        { id: "scarf",   name: "初雪针织围巾", price: 200, desc: "暖冬燕麦毛衣配韩系小红围巾",     top: "#F5E6D3", collar: "#E05A6B", hat: "scarf" },
        { id: "bee",     name: "小蜜蜂背带衫", price: 250, desc: "奶黄条纹小毛衣配蜜蜂圆球触角",   top: "#FAD96B", collar: "#4A3B32", hat: "bee" },
        { id: "beret",   name: "弘大画家贝雷", price: 300, desc: "焦糖格纹背带裤配斜戴卡其贝雷帽", top: "#D4B59E", collar: "#8C6249", hat: "beret" },
        { id: "angel",   name: "丘比特小羽翼", price: 400, desc: "浅云蓝丝绒礼服配纯白小天使翅膀", top: "#DCE8F7", collar: "#FAD96B", hat: "wings" },
        { id: "royal",   name: "星光王子王冠", price: 500, desc: "绯红丝绒小斗篷配流光金迷你王冠", top: "#E06377", collar: "#FAD96B", hat: "crown" }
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
            catName: "奶糖",       // 🐱 P1 小猫专属名字（可随时自由修改！）
            dogName: "年糕",       // 🐶 P2 小狗专属名字（可随时自由修改！）
            myRole: "P1",
            isLandscape: false,
            coins: 260,
            ownedOutfits: ["pure"],
            outfitIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {},
            chatLogCollapsed: false,
            chatMsgs: [
                { sender: "SYS", text: "右下角可直接发消息，支持在菜单里给猫狗改名" }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode && !s.roomCode) s.roomCode = rCode;
            if (!Array.isArray(s.ownedOutfits) || s.ownedOutfits.length === 0) s.ownedOutfits = ["pure"];
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            if (!Number.isFinite(s.coins)) s.coins = 260;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🐱🐶 核心3：吉伊卡哇 (Chiikawa) × 韩国线条小狗 奶油焦糖色系精绘引擎！
    // 为什么之前难看？因为之前用死黑(#353B47)涂小猫，五官糊成一团黑影！
    // 本次彻底重做：
    // ▫ 描边全部采用「#5C4338 暖巧色柔和外轮廓」，绝不用死黑！
    // ▫ P1 (奶咖布偶小猫)：雪白饱满的糯米团子脸 + 额头两侧浅奶咖色(#D9B89C)布偶猫八字刘海斑纹与猫耳 + 蜜桃粉内耳 + 黑亮水灵大眼！
    // ▫ P2 (焦糖垂耳马尔济斯)：云朵般蓬松的奶白包子脸 + 焦糖曲奇色(#E0BE9E)软萌垂耳 + 吐出一点点粉嫩小舌头！
    // ══════════════════════════════════════════════════════════════════════════
    function drawCreamyCutePet(ctx, x, y, w, h, isCat, outfitIdx, vx, grounded, customName, isMine, bubbleText, bubbleUntil) {
        const of = OUTFIT_SHOP[outfitIdx % OUTFIT_SHOP.length] || OUTFIT_SHOP[0];
        const now = Date.now();
        const isMoving = Math.abs(vx) > 0.22;
        const walkSin = isMoving ? Math.sin(now / 52) : 0;
        const hopY = (isMoving && grounded) ? Math.abs(Math.sin(now / 52)) * 2.5 : 0;
        const tailWag = Math.sin(now / (isMoving ? 60 : 170)) * 4;
        const isBlink = (now + (isCat ? 0 : 900)) % 3400 > 3230;
        const lookDir = vx > 0.2 ? 1.8 : (vx < -0.2 ? -1.8 : 0);

        const cx = x + w / 2;
        const botY = y + h;
        const lineCol = "#5C4338"; // 温柔暖可可棕描边，彻底告别生硬死黑！
        const creamWhite = "#FFFDFB";
        const ragdollPatch = "#DFC1A7"; // 布偶猫浅奶咖色刘海斑纹与耳朵
        const puppyEarCol = "#E6C7AC";  // 小狗焦糖曲奇色垂耳

        ctx.save();

        // 0. 地面暖灰柔和阴影
        ctx.fillStyle = "rgba(92, 67, 56, 0.12)";
        ctx.beginPath();
        ctx.ellipse(cx, botY, 13.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, -hopY);
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 2.1;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. 背饰：丘比特小天使羽翼
        if (of.hat === "wings") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(cx - 13.5, botY - 14, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(cx + 13.5, botY - 14, 7, 4, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 2. 毛茸茸的小尾巴
        if (isCat) {
            ctx.save();
            ctx.strokeStyle = ragdollPatch;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx - 8, botY - 7);
            ctx.quadraticCurveTo(cx - 18, botY - 12 + tailWag, cx - 15, botY - 21 + tailWag);
            ctx.stroke();
            ctx.strokeStyle = lineCol;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.fillStyle = puppyEarCol;
            ctx.beginPath();
            ctx.arc(cx + 11.5, botY - 9 + tailWag * 0.4, 4.2, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 3. 交替迈步的小短腿肉垫
        const lfY = botY - 3.5 + (isMoving ? walkSin * 2.4 : 0);
        const rfY = botY - 3.5 - (isMoving ? walkSin * 2.4 : 0);
        ctx.fillStyle = creamWhite;
        ctx.beginPath(); ctx.ellipse(cx - 5, lfY, 4, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 5, rfY, 4, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 4. 圆滚滚的糯米小身体 + 立体小衣服
        ctx.fillStyle = of.top !== "none" ? of.top : creamWhite;
        ctx.beginPath();
        ctx.roundRect(cx - 10.5, botY - 17, 21, 13, [8, 8, 7, 7]);
        ctx.fill(); ctx.stroke();

        // 衣服精致细节（水手服白领 / 蜜蜂条纹 / 草莓白蕾丝边 / 小围巾）
        if (of.id === "sailor") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(cx - 7, botY - 16.5); ctx.lineTo(cx + 7, botY - 16.5); ctx.lineTo(cx, botY - 10);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#E8647C";
            ctx.beginPath(); ctx.arc(cx, botY - 11.5, 1.8, 0, Math.PI * 2); ctx.fill();
        } else if (of.id === "bee") {
            ctx.fillStyle = lineCol;
            ctx.fillRect(cx - 9.5, botY - 12.5, 19, 2.6);
        } else if (of.id === "straw") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.roundRect(cx - 7, botY - 16, 14, 9, 4); ctx.fill();
            ctx.fillStyle = "#E8647C";
            ctx.beginPath(); ctx.arc(cx, botY - 14.5, 2.2, 0, Math.PI * 2); ctx.fill();
        }

        // 软乎乎的小圆手贴在胸前
        ctx.fillStyle = creamWhite;
        ctx.beginPath(); ctx.ellipse(cx - 9.5, botY - 11, 3.2, 4.2, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 9.5, botY - 11, 3.2, 4.2, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 脖子配饰：针织红围巾 或 蝴蝶结金铃铛
        if (of.hat === "scarf") {
            ctx.fillStyle = "#E05A6B";
            ctx.beginPath(); ctx.roundRect(cx - 10.5, botY - 18, 21, 4.5, 2.5); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(cx + 2.5, botY - 15, 4.5, 7.5, 2); ctx.fill(); ctx.stroke();
        } else {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath(); ctx.arc(cx, botY - 15.5, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 5. 吉伊卡哇 / 线条小狗 黄金比例蓬松大圆脸 (宽 30 × 高 22)
        const headY = botY - 25.5;

        if (isCat) {
            // 🐱 P1 奶咖布偶小猫：圆润饱满猫耳（外层浅奶咖色 + 内层蜜桃粉）
            ctx.fillStyle = ragdollPatch;
            ctx.beginPath();
            ctx.moveTo(cx - 13, headY - 2);
            ctx.quadraticCurveTo(cx - 15, headY - 15, cx - 11, headY - 15);
            ctx.quadraticCurveTo(cx - 6, headY - 14, cx - 3, headY - 9);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx + 13, headY - 2);
            ctx.quadraticCurveTo(cx + 15, headY - 15, cx + 11, headY - 15);
            ctx.quadraticCurveTo(cx + 6, headY - 14, cx + 3, headY - 9);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // 粉嫩猫耳内廓
            ctx.fillStyle = "#FFA8B8";
            ctx.beginPath(); ctx.moveTo(cx - 11, headY - 4); ctx.lineTo(cx - 11, headY - 11.5); ctx.lineTo(cx - 6, headY - 8); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx + 11, headY - 4); ctx.lineTo(cx + 11, headY - 11.5); ctx.lineTo(cx + 6, headY - 8); ctx.fill();
        }

        // 雪白饱满的年糕大圆脸（下巴两侧微鼓的奶膘弧度）
        ctx.fillStyle = creamWhite;
        ctx.beginPath();
        ctx.ellipse(cx, headY, 15.2, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isCat) {
            // 布偶猫最灵魂的「浅奶咖色八字刘海斑纹」（让白脸层次感爆棚，清透又呆萌！）
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(cx, headY, 15.2, 11.5, 0, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = ragdollPatch;
            ctx.beginPath();
            ctx.ellipse(cx - 8.5, headY - 7.5, 8, 6, -0.2, 0, Math.PI * 2);
            ctx.ellipse(cx + 8.5, headY - 7.5, 8, 6, 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 重新描一遍脸部暖棕轮廓线保证边缘干净利落
        ctx.beginPath();
        ctx.ellipse(cx, headY, 15.2, 11.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (!isCat) {
            // 🐶 P2 线条小狗：焦糖曲奇色软萌下垂狗耳朵（贴在圆脸两侧）
            ctx.fillStyle = puppyEarCol;
            ctx.beginPath();
            ctx.ellipse(cx - 14.2, headY + 0.5, 4.2, 7.5, 0.25, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx + 14.2, headY + 0.5, 4.2, 7.5, -0.25, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            // 小狗头顶一撮呆毛
            ctx.beginPath();
            ctx.moveTo(cx - 1, headY - 11.5);
            ctx.quadraticCurveTo(cx + 2, headY - 15, cx + 3, headY - 11.2);
            ctx.stroke();
        }

        // 6. 五官层：水汪汪双高光黑曜石圆眼 + 蜜桃粉团腮红 + W型微笑小嘴
        const fx = cx + lookDir;
        const ey = headY + 1.2;

        // 粉扑扑大腮红 + 腮红里的小斜线高光
        ctx.fillStyle = "#FF9EB5";
        ctx.globalAlpha = 0.75;
        ctx.beginPath(); ctx.ellipse(fx - 9, ey + 2.8, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + 9, ey + 2.8, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1.0;

        if (isBlink) {
            ctx.strokeStyle = lineCol;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(fx - 5.5, ey + 1, 2.2, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(fx + 5.5, ey + 1, 2.2, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
        } else {
            // 水汪汪大圆黑豆眼 + 一大一小两颗星光白点
            ctx.fillStyle = "#3A2820";
            ctx.beginPath();
            ctx.arc(fx - 5.5, ey, 2.6, 0, Math.PI * 2);
            ctx.arc(fx + 5.5, ey, 2.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(fx - 6.2, ey - 0.8, 1.1, 0, Math.PI * 2);
            ctx.arc(fx + 4.8, ey - 0.8, 1.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(fx - 4.7, ey + 0.9, 0.5, 0, Math.PI * 2);
            ctx.arc(fx + 6.3, ey + 0.9, 0.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // 小狗吐出的粉嫩小舌头 & 猫狗微笑小嘴
        if (!isCat) {
            ctx.fillStyle = "#FF85A2";
            ctx.beginPath();
            ctx.arc(fx, ey + 4.2, 1.8, 0, Math.PI);
            ctx.fill();
        }
        ctx.fillStyle = isCat ? "#FF85A2" : lineCol;
        ctx.beginPath();
        ctx.ellipse(fx, ey + 1.6, 1.6, 1.1, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(fx - 2.8, ey + 3.4);
        ctx.quadraticCurveTo(fx - 1.4, ey + 4.8, fx, ey + 3);
        ctx.quadraticCurveTo(fx + 1.4, ey + 4.8, fx + 2.8, ey + 3.4);
        ctx.stroke();

        // 7. 头顶高定帽饰
        ctx.lineWidth = 1.8;
        if (of.hat === "sailor") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(cx, headY - 11, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#5279A8"; ctx.beginPath(); ctx.moveTo(cx - 6, headY - 11); ctx.lineTo(cx + 6, headY - 11); ctx.stroke();
            ctx.strokeStyle = lineCol;
        } else if (of.hat === "ribbon") {
            ctx.fillStyle = "#FF6B8A";
            ctx.beginPath();
            ctx.moveTo(cx - 6.5, headY - 13.5); ctx.lineTo(cx + 6.5, headY - 8.5);
            ctx.lineTo(cx + 6.5, headY - 13.5); ctx.lineTo(cx - 6.5, headY - 8.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFF0F5"; ctx.beginPath(); ctx.arc(cx, headY - 11, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.hat === "bee") {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath(); ctx.arc(cx - 5, headY - 13.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + 5, headY - 13.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.hat === "beret") {
            ctx.fillStyle = "#D4B59E";
            ctx.beginPath(); ctx.ellipse(cx + 1, headY - 10.5, 10, 4, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.hat === "crown") {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath();
            ctx.moveTo(cx - 6, headY - 9.5); ctx.lineTo(cx - 5, headY - 16.5); ctx.lineTo(cx, headY - 12.5);
            ctx.lineTo(cx + 5, headY - 16.5); ctx.lineTo(cx + 6, headY - 9.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // 8. 头顶自定义专属名字牌 (支持随时改名！)
        if (customName) {
            ctx.fillStyle = isMine ? "#262C36" : "#8B95A1";
            ctx.font = "800 10.5px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(isMine ? `▼ ${customName}` : customName, cx, headY - 19);
        }

        // 9. 头顶实时对话气泡
        if (bubbleText && now < bubbleUntil) {
            ctx.font = "700 11.5px -apple-system, sans-serif";
            const tw = Math.min(220, Math.max(48, ctx.measureText(bubbleText).width + 20));
            const bx = Math.max(8, Math.min(1000 - tw - 8, cx - tw / 2));
            const by = headY - 46;

            ctx.fillStyle = isCat ? "#3B424F" : "#FFFFFF";
            ctx.strokeStyle = "#3B424F";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 23, 11.5);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = isCat ? "#FFFFFF" : "#262C36";
            ctx.textAlign = "center";
            ctx.fillText(bubbleText.slice(0, 18), bx + tw / 2, by + 15.5);
        }

        ctx.restore();
    }

    // 供时装店生成每件衣服的猫狗双宠预览图 (DataURL)
    const previewUrlCache = {};
    function getOutfitPreviewDataUrl(outfitIdx) {
        if (previewUrlCache[outfitIdx]) return previewUrlCache[outfitIdx];
        const c = doc.createElement("canvas");
        c.width = 96;
        c.height = 54;
        const cCtx = c.getContext("2d");
        drawCreamyCutePet(cCtx, 8, 14, 30, 34, true, outfitIdx, 0, true, "", false, "", 0);
        drawCreamyCutePet(cCtx, 54, 14, 30, 34, false, outfitIdx, 0, true, "", false, "", 0);
        const url = c.toDataURL();
        previewUrlCache[outfitIdx] = url;
        return url;
    }
    // ══════════════════════════════════════════════════════════════════════════
    // 🗺️ 核心4：10 大全景合作关卡数据 (1000 × 540 标准宽幅，100% 完整全貌居中呈现)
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
            sub: "小猫按技能键生成悬浮云梯，两人交替踩开关升起双升降台",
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
            sub: "利用小猫的悬浮云梯与修勾的二段跳攀登四座浮空岛",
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
            sub: "综合运用云梯、开关、蹦床与牵引，携手踏入终章圣殿",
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
    // 🤍 核心5：全屏悬浮 HUD 样式 + 居中安全区弹窗 (绝不挡返回键！) + 右下角消息记录小窗
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes cd6Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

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
            width: min(90vw, 360px) !important; background: #262C36 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 8px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: cd6Fade 0.16s ease forwards !important; }

        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F6F7FA !important; color: #262C36 !important;
            display: none; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: block !important; }

        #st-itt-overlay canvas#cd6-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部安全区悬浮栏（下移至 38px 避开手机状态栏遮挡！） */
        #st-itt-overlay .cd6-top-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd6-top-hud { top: 12px !important; left: 18px !important; right: 18px !important; }
        #st-itt-overlay .cd6-top-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd6-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.94) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #E2E6EE !important; color: #262C36 !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd6-pill.dark {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }
        #st-itt-overlay .cd6-pill:active { opacity: 0.8 !important; }

        /* 💬 右下角常驻「局内实时消息记录悬浮小窗」 */
        #st-itt-overlay .cd6-chat-hud {
            position: absolute !important; right: 14px !important;
            bottom: calc(74px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 25 !important; width: min(54vw, 232px) !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #E2E6EE !important; border-radius: 16px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-itt-overlay.is-land .cd6-chat-hud { bottom: 68px !important; right: 18px !important; width: 224px !important; }
        #st-itt-overlay .cd6-chat-hud.collapsed {
            width: auto !important; padding: 6px 11px !important; border-radius: 999px !important;
        }
        #st-itt-overlay .cd6-chat-hud.collapsed .cd6-chat-body { display: none !important; }
        #st-itt-overlay .cd6-chat-list {
            max-height: 76px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 4px !important;
            font-size: 10.5px !important; line-height: 1.35 !important;
        }
        #st-itt-overlay .cd6-chat-inp-row { display: flex !important; align-items: center !important; gap: 4px !important; }
        #st-itt-overlay .cd6-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 26px !important;
            background: #F4F5F8 !important; border: 1px solid #E2E6EE !important; border-radius: 999px !important;
            padding: 0 9px !important; font-size: 11px !important; color: #262C36 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部悬浮操控手柄 */
        #st-itt-overlay .cd6-bottom-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            bottom: max(12px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd6-bottom-hud { bottom: 10px !important; left: 18px !important; right: 18px !important; }
        #st-itt-overlay .cd6-bottom-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd6-pad-group { display: flex !important; align-items: center !important; gap: 8px !important; }
        #st-itt-overlay .cd6-key {
            width: 52px !important; height: 48px !important; border-radius: 15px !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(8px) !important;
            border: 1.5px solid #DCE1E8 !important; color: #262C36 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd6-key:active, #st-itt-overlay .cd6-key.held {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important; transform: scale(0.94) !important;
        }
        #st-itt-overlay .cd6-key.skill {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }

        /* 🔥 核心修复：菜单弹窗改为「居中悬浮安全区圆角大卡片」，顶部留出充足空间，绝不再被状态栏挡住点不到返回！ */
        #st-itt-overlay .cd6-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(20, 25, 32, 0.36) !important; backdrop-filter: blur(4px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 14px max(24px, env(safe-area-inset-bottom, 24px)) 14px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-itt-overlay.is-land .cd6-modal-backdrop {
            padding: 16px 24px !important;
        }
        #st-itt-overlay .cd6-modal-backdrop.open { display: flex !important; }

        #st-itt-overlay .cd6-modal-sheet {
            width: min(100%, 540px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 1px solid #E2E6EE !important;
            border-radius: 22px !important; padding: 16px 18px !important;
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
    // ⚙️ 核心6：全屏物理尺寸对齐 + 2D 合作引擎 + 双角色自定义名字同步
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "搭档";
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    let p1 = { x: 60, y: 390, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 120, y: 390, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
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
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false, bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 30, h: 34, grounded: false, jumps: 0, atGoal: false, bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };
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
        const listEl = doc.getElementById("cd6-chat-list");
        if (!listEl) return;
        const s = loadSave();
        const recent = (s.chatMsgs || []).slice(-6);
        listEl.innerHTML = recent.map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:10px;">${m.text}</div>`;
            const isMe = m.sender === "ME";
            return `
                <div style="color:#262C36;word-break:break-all;">
                    <b style="color:${isMe ? "#3B424F" : "#5279A8"};font-weight:800;">${(m.roleName || "搭档").replace(/</g, "&lt;")}:</b>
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
                clientId: "sumoul_cd6_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
            showToast(`${s.catName}技能：已生成悬浮云梯`);
        } else {
            p1.x = p2.x - 28; p1.y = p2.y - 6; p1.vx = 0; p1.vy = -2;
            tetherTimer = 28;
            publish({ type: "PULL_CAT", tx: p1.x, ty: p1.y });
            showToast(`${s.dogName}技能：已将${s.catName}牵引至身边`);
        }
    }

    const WORLD_W = 1000, WORLD_H = 540;

    function renderLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(renderLoop);
            return;
        }
        const cvs = doc.getElementById("cd6-cvs");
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

        // 全貌无拉伸渲染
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

        // 1. 关卡画板与网格
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E4E7EE";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 20);
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = "#F4F6F9";
        ctx.lineWidth = 1;
        for (let gx = 40; gx < WORLD_W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD_H); ctx.stroke(); }
        for (let gy = 40; gy < WORLD_H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(WORLD_W, gy); ctx.stroke(); }

        ctx.fillStyle = "#8B95A1";
        ctx.font = "600 13px -apple-system, sans-serif";
        ctx.fillText(activeLevel.sub, 28, 34);

        // 2. 终点共生门
        const g = activeLevel.goal;
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#E8F8F0" : "#F7F8FA";
        ctx.strokeStyle = (p1.atGoal || p2.atGoal) ? "#34C78A" : "#3B424F";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(g.x, g.y, g.w, g.h, [30, 30, 6, 6]);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#262C36";
        ctx.font = "800 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("EXIT", g.x + g.w / 2, g.y + 32);
        ctx.font = "700 10px sans-serif";
        ctx.fillStyle = "#6E7785";
        ctx.fillText(`${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)} / 2`, g.x + g.w / 2, g.y + 52);
        ctx.textAlign = "left";

        // 3. 平台、弹力垫、升降台、开关、激光
        activeLevel.platforms.forEach((pl) => {
            ctx.fillStyle = "#EAECEF"; ctx.strokeStyle = "#D2D7E0"; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 8); ctx.fill(); ctx.stroke();
        });

        (activeLevel.trampolines || []).forEach((tr) => {
            ctx.fillStyle = "#34C78A";
            ctx.beginPath(); ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 5); ctx.fill();
            ctx.fillStyle = "#8B95A1"; ctx.font = "700 10px sans-serif"; ctx.fillText("BOUNCE", tr.x + 10, tr.y - 5);
        });

        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = "#3B424F";
            ctx.beginPath(); ctx.roundRect(mv.curX, mv.curY, mv.w, mv.h, 7); ctx.fill();
            ctx.fillStyle = "#FFFFFF"; ctx.fillRect(mv.curX + mv.w / 2 - 14, mv.curY + 7, 28, 3);
        });

        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#34C78A" : "#F59E0B";
            const bh = btn.pressed ? 4 : btn.h;
            ctx.beginPath(); ctx.roundRect(btn.x, btn.y + (btn.h - bh), btn.w, bh, 3); ctx.fill();
            ctx.fillStyle = "#8B95A1"; ctx.font = "700 10px sans-serif"; ctx.fillText(btn.pressed ? "ON" : "SWITCH", btn.x + 6, btn.y - 6);
        });

        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "rgba(224, 90, 107, 0.85)";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
        });

        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const fy = it.y + Math.sin(Date.now() / 220) * 3.5;
            ctx.save();
            ctx.translate(it.x, fy);
            ctx.fillStyle = "#FAD96B"; ctx.strokeStyle = "#5C4338"; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(3, -3); ctx.lineTo(10, -3); ctx.lineTo(4, 2);
            ctx.lineTo(6, 9); ctx.lineTo(0, 5); ctx.lineTo(-6, 9); ctx.lineTo(-4, 2);
            ctx.lineTo(-10, -3); ctx.lineTo(-3, -3); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });

        if (catCloudBridge) {
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#5C4338"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h, 99); ctx.fill(); ctx.stroke();
        }

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.max(p1.y, p2.y) + 26, p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherTimer > 0 ? "#34C78A" : "rgba(139, 149, 161, 0.40)";
        ctx.lineWidth = tetherTimer > 0 ? 3 : 1.5;
        ctx.setLineDash(tetherTimer > 0 ? [] : [6, 5]);
        ctx.stroke();
        ctx.restore();
        if (tetherTimer > 0) tetherTimer--;

        // 4. 绘制「奶咖布偶小猫 (P1)」与「焦糖垂耳修勾 (P2)」+ 各自头顶的专属自定义名字！
        drawCreamyCutePet(ctx, p1.x, p1.y, p1.w, p1.h, true, save.outfitIdx || 0, p1.vx, p1.grounded, save.catName || "奶糖", role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawCreamyCutePet(ctx, p2.x, p2.y, p2.w, p2.h, false, save.outfitIdx || 0, p2.vx, p2.grounded, save.dogName || "年糕", role === "P2", p2.bubbleText, p2.bubbleUntil);

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：居中安全区菜单 + 带穿戴预览图的时装店 + 自由给猫狗取名
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("cd6-lv-title");
        const coinEl = doc.getElementById("cd6-coin-txt");
        const roleEl = doc.getElementById("cd6-role-txt");
        const skillEl = doc.getElementById("cd6-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控: ${s.catName || "奶糖"} (点此切${s.dogName || "年糕"})`
                : `操控: ${s.dogName || "年糕"} (点此切${s.catName || "奶糖"})`;
        }
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    function openAllInOneMenu(defaultTab = "hub") {
        const backdrop = doc.getElementById("cd6-modal-backdrop");
        const sheet = doc.getElementById("cd6-modal-sheet");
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
                    <div data-buyidx="${idx}" style="background:${eq ? "#262C36" : "#F5F6F9"};color:${eq ? "#FFFFFF" : "#262C36"};border:1px solid #E2E6EE;border-radius:16px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="background:#FFFFFF;border:1px solid #E2E6EE;border-radius:12px;padding:3px 6px;flex-shrink:0;">
                                <img src="${pvUrl}" style="width:74px;height:42px;object-fit:contain;display:block;" />
                            </div>
                            <div>
                                <div style="font-size:12.5px;font-weight:800;">${it.name}</div>
                                <div style="font-size:10px;opacity:0.78;margin-top:2px;">${it.desc}</div>
                            </div>
                        </div>
                        <span class="cd6-pill ${eq ? "" : "dark"}" style="flex-shrink:0;">${eq ? "穿戴中" : (owned ? "换上" : `${it.price} 金币`)}</span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="cd6-pill" id="cd6-back-hub">${SVG.back}<span>返回菜单</span></span>
                        <span style="font-size:14px;font-weight:800;">萌宠金币时装店</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="cd6-pill" id="cd6-free-coin">+100金币</span>
                        <span class="cd6-pill dark">${SVG.coin}<span>${s.coins}</span></span>
                    </div>
                </div>

                <!-- 顶部放大版双宠实时穿戴展示台 -->
                <div style="background:#F7F8FA;border:1px solid #EAECEF;border-radius:16px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <img src="${curPreviewUrl}" style="width:108px;height:60px;object-fit:contain;background:#FFFFFF;border:1px solid #E2E6EE;border-radius:12px;padding:4px 8px;" />
                        <div>
                            <div style="font-size:12px;font-weight:800;color:#262C36;">${s.catName} & ${s.dogName}</div>
                            <div style="font-size:10.5px;color:#6E7785;margin-top:2px;">当前穿戴：${curOutfitName}</div>
                        </div>
                    </div>
                    <span class="cd6-pill" id="cd6-close-top">返回游戏 ✕</span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${shopCards}</div>
            `;
            backdrop.classList.add("open");

            doc.getElementById("cd6-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd6-close-top").onclick = () => backdrop.classList.remove("open");
            doc.getElementById("cd6-free-coin").onclick = () => {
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
                    <div data-picklv="${idx}" style="background:${isCur ? "#262C36" : "#F5F6F9"};color:${isCur ? "#FFFFFF" : "#262C36"};border:1px solid #E2E6EE;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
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
                    <div style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                        <div style="width:34px;height:34px;border-radius:10px;background:#FFFFFF;border:1px solid #E2E6EE;display:flex;align-items:center;justify-content:center;">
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
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                    <span class="cd6-pill" id="cd6-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:13.5px;font-weight:800;">章节选关 & 图鉴 (${starCount}/10)</span>
                    <span class="cd6-pill dark" id="cd6-close-codex">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${lvHtml}</div>
                <div style="font-size:12px;font-weight:800;color:#6E7785;margin-top:4px;">同行纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${codexHtml}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("cd6-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd6-close-codex").onclick = () => backdrop.classList.remove("open");
            sheet.querySelectorAll("[data-picklv]").forEach((row) => {
                row.onclick = () => {
                    initLevel(Number(row.getAttribute("data-picklv")), true);
                    backdrop.classList.remove("open");
                };
            });
            return;
        }

        // 默认总菜单视图（内置：给小猫小狗自由取名字 + 当前装扮预览 + 4大功能卡片 + 上下双返回按钮！）
        const curPv = getOutfitPreviewDataUrl(s.outfitIdx || 0);
        sheet.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">猫犬同行 · 菜单与角色取名</span>
                <span class="cd6-pill dark" id="cd6-close-modal">返回游戏 ✕</span>
            </div>

            <!-- ✏️ 给小猫与小狗自由取名字 + 实时立绘预览卡片 -->
            <div style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <img src="${curPv}" style="width:96px;height:54px;object-fit:contain;background:#FFFFFF;border:1px solid #E2E6EE;border-radius:12px;padding:3px 6px;flex-shrink:0;" />
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#5C4338;min-width:56px;">小猫名字</span>
                            <input type="text" id="cd6-inp-catname" value="${(s.catName || "奶糖").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1px solid #DCE1E8;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#262C36;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#5C4338;min-width:56px;">小狗名字</span>
                            <input type="text" id="cd6-inp-dogname" value="${(s.dogName || "年糕").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1px solid #DCE1E8;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#262C36;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                    </div>
                    <span class="cd6-pill dark" id="cd6-save-names" style="height:32px!important;flex-shrink:0;">保存名字</span>
                </div>
            </div>

            <!-- 4 大核心功能入口 -->
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="cd6-m-shop" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">萌宠金币时装店</div>
                    <div style="font-size:10.5px;color:#6E7785;margin-top:3px;">当前金币: ${s.coins} · 带全套试穿预览</div>
                </div>
                <div id="cd6-m-codex" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">10大章节 & 图鉴</div>
                    <div style="font-size:10.5px;color:#6E7785;margin-top:3px;">自由选关 · 查看星光收集品</div>
                </div>
                <div id="cd6-m-orient" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10.5px;color:#6E7785;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="cd6-m-room" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10.5px;color:#6E7785;margin-top:3px;">${friendOnline ? "已连线同屏中" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <!-- 底部大号返回按钮（双保险，怎么点都顺手！） -->
            <button type="button" id="cd6-bot-close" style="height:38px;width:100%;background:#262C36;color:#FFFFFF;border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;margin-top:2px;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("cd6-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("cd6-bot-close").onclick = () => backdrop.classList.remove("open");

        doc.getElementById("cd6-save-names").onclick = () => {
            const cn = (doc.getElementById("cd6-inp-catname")?.value || "奶糖").trim() || "奶糖";
            const dn = (doc.getElementById("cd6-inp-dogname")?.value || "年糕").trim() || "年糕";
            const cur = loadSave();
            cur.catName = cn;
            cur.dogName = dn;
            saveGame(cur);
            publish({ type: "RENAME", catName: cn, dogName: dn });
            refreshHudText();
            showToast(`已保存名字：小猫「${cn}」& 小狗「${dn}」`);
        };

        doc.getElementById("cd6-m-shop").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd6-m-codex").onclick = () => openAllInOneMenu("codex");
        doc.getElementById("cd6-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshHudText();
        };
        doc.getElementById("cd6-m-room").onclick = () => {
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
            <canvas id="cd6-cvs"></canvas>

            <!-- 1. 顶部安全区极简栏 -->
            <div class="cd6-top-hud">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd6-pill" id="cd6-btn-exit">${SVG.back}<span>退出</span></span>
                    <span id="cd6-lv-title" style="font-size:12.5px;font-weight:800;color:#262C36;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd6-pill" id="cd6-btn-shop-quick">${SVG.coin}<span id="cd6-coin-txt">${s.coins}</span></span>
                    <span class="cd6-pill dark" id="cd6-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <!-- 2. 右下角常驻「局内实时消息记录悬浮小窗」 -->
            <div class="cd6-chat-hud ${s.chatLogCollapsed ? "collapsed" : ""}" id="cd6-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="cd6-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;color:#262C36;">
                        ${SVG.chat}<span>消息记录</span>
                    </span>
                    <span id="cd6-chat-fold-txt" style="font-size:10px;font-weight:700;color:#8B95A1;margin-left:6px;">
                        ${s.chatLogCollapsed ? "展开" : "收起"}
                    </span>
                </div>
                <div class="cd6-chat-body" style="display:flex;flex-direction:column;gap:6px;">
                    <div class="cd6-chat-list" id="cd6-chat-list"></div>
                    <div class="cd6-chat-inp-row">
                        <input type="text" class="cd6-chat-inp" id="cd6-chat-inp" placeholder="发消息飘在头顶…" />
                        <span class="cd6-pill dark" id="cd6-chat-send" style="height:26px!important;padding:0 8px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <!-- 3. 底部悬浮操控手柄 -->
            <div class="cd6-bottom-hud">
                <div class="cd6-pad-group">
                    <div class="cd6-key" id="cd6-k-left">${SVG.arrLeft}</div>
                    <div class="cd6-key" id="cd6-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd6-pill dark" id="cd6-btn-role" style="height:28px!important;font-size:11px!important;">
                        ${SVG.swap}<span id="cd6-role-txt">操控: ${s.catName} (点此切${s.dogName})</span>
                    </span>
                    <span id="cd6-btn-reset" style="font-size:10px;font-weight:700;color:#8B95A1;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="cd6-pad-group">
                    <div class="cd6-key skill" id="cd6-k-skill">
                        ${SVG.spark}
                        <span id="cd6-skill-txt" style="font-size:9.5px;font-weight:700;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd6-key" id="cd6-k-jump">
                        ${SVG.arrUp}
                        <span style="font-size:9.5px;font-weight:700;">跳跃</span>
                    </div>
                </div>
            </div>

            <!-- 4. 居中安全区菜单弹窗（点空白背景也可直接关闭！） -->
            <div class="cd6-modal-backdrop" id="cd6-modal-backdrop">
                <div class="cd6-modal-sheet" id="cd6-modal-sheet"></div>
            </div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("cd6-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("cd6-btn-menu").onclick = () => openAllInOneMenu("hub");
        doc.getElementById("cd6-btn-shop-quick").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd6-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        // 点击弹窗外的半透明背景直接关闭菜单！
        doc.getElementById("cd6-modal-backdrop").onclick = (e) => {
            if (e.target.id === "cd6-modal-backdrop") {
                e.currentTarget.classList.remove("open");
            }
        };

        doc.getElementById("cd6-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        doc.getElementById("cd6-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatLogCollapsed = !cur.chatLogCollapsed;
            saveGame(cur);
            const hud = doc.getElementById("cd6-chat-hud");
            const ft = doc.getElementById("cd6-chat-fold-txt");
            if (hud) hud.classList.toggle("collapsed", cur.chatLogCollapsed);
            if (ft) ft.textContent = cur.chatLogCollapsed ? "展开" : "收起";
        };

        const chatInp = doc.getElementById("cd6-chat-inp");
        const triggerChatSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("cd6-chat-send").onclick = triggerChatSend;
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
        bindHold("cd6-k-left", "left");
        bindHold("cd6-k-right", "right");

        const jBtn = doc.getElementById("cd6-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd6-k-skill");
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
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#3B424F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5"/><path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444c0-1.061-.162-2.2-.493-3.309m-9.243-6.082A8.801 8.801 0 0 1 12 5c.78 0 1.5.108 2.161.306"/></svg>`;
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
