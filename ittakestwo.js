// ==========================================================================
// 🤍🐾 【Sumoul 独立联机大作：《猫犬同行 v5.0 全量重制版 (냥멍 투게더)》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可（无需任何额外补丁）！
// 核心重制：
// 1. 【三丽鸥/韩国文创级「低眼位黄金比例」糯米团子小猫 & 垂耳马尔济斯修勾】：彻底告别怪异形状！圆润奶膘大脸 + 聚拢豆豆眼 + 呼吸眨眼迈步 + 8套金币购买立体时装！
// 2. 【右下角常驻「局内实时消息记录小窗 (Mini Chat Log HUD)」】：边闯关边看最近聊天记录、边打字发气泡，支持一键收起/展开！
// 3. 【极简顶栏（仅保留退出 + 金币 + 1个全能菜单按钮）+ 10大合作关卡与收集图鉴 + 横竖屏全貌0拉伸铺满】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_complete_v5";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cdv5_room_";
    const MY_CLIENT_ID = "cd5_" + Math.random().toString(36).slice(2, 8);

    // 彻底清理之前所有旧版本与旧补丁定时器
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
    // ✒️ 核心1：韩国 Toss / Kakao 极细高定线性 SVG 图标库 (全界面 0 Emoji)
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
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 👗 核心2：8 套金币解锁的高颜值萌宠立体时装库 + 10 大纪念图鉴
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_SHOP = [
        { id: "pure",    name: "原味糯米团",   price: 0,   desc: "经典黑巧奶猫 × 纯白马尔济斯修勾", bodyCol: "none",   acc: "bell" },
        { id: "sailor",  name: "海盐水手服",   price: 100, desc: "海盐蓝海军领巾配纯白小水手帽",   bodyCol: "#6B96C7", acc: "sailor" },
        { id: "straw",   name: "草莓洛丽塔",   price: 150, desc: "甜心粉草莓蓬蓬裙配丝绸蝴蝶结",   bodyCol: "#F48CA2", acc: "ribbon" },
        { id: "sweater", name: "初雪红围巾",   price: 200, desc: "奶油针织毛衣配韩系温暖红围巾",   bodyCol: "#F2E6D8", acc: "scarf" },
        { id: "bee",     name: "蜜蜂背带裤",   price: 250, desc: "奶黄蜜蜂条纹衫配圆球小触角",     bodyCol: "#FAD96B", acc: "antenna" },
        { id: "beret",   name: "弘大画家帽",   price: 300, desc: "燕麦色背带裤配斜戴卡其贝雷帽",   bodyCol: "#C7B299", acc: "beret" },
        { id: "angel",   name: "纯白小羽翼",   price: 400, desc: "星光丝绒礼服配背后灵动小翅膀",   bodyCol: "#DCE4F2", acc: "wings" },
        { id: "royal",   name: "圣水洞小王冠", price: 500, desc: "绯红天鹅绒披风配流光金迷你王冠", bodyCol: "#D95B6B", acc: "crown" }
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
        let rCode = "0520", mName = "玩家";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            myName: mName,
            myRole: "P1",         // P1: 小猫 | P2: 小狗
            isLandscape: false,
            coins: 200,
            ownedOutfits: ["pure"],
            outfitIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {},
            chatLogCollapsed: false,
            chatMsgs: [
                { sender: "SYS", text: "右下角可直接打字聊天，消息会同步飘在头顶" }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode) s.roomCode = rCode;
            if (!Array.isArray(s.ownedOutfits) || s.ownedOutfits.length === 0) s.ownedOutfits = ["pure"];
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            if (!Number.isFinite(s.coins)) s.coins = 200;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🐱🐶 核心3：三丽鸥 / 韩国线条小狗「低眼位黄金比例」原生 Canvas 渲染器！
    // 为什么这次一定萌？
    // 1. 遵循三丽鸥（Sanrio）设计铁律：横向椭圆饱满奶膘脸 (宽32 × 高24)，眼睛与小鼻头必须处在脸部中下 62% 位置且间距适中！
    // 2. 身体是小巧圆润的 A 字糯米团子 (宽22 × 高16)，头比身体大一圈（黄金二头身 Q 版比例）！
    // 3. 100% 矢量平滑抗锯齿圆弧，带走路小短腿交替迈步、尾巴轻摇、自然眨眼！
    // ══════════════════════════════════════════════════════════════════════════
    function drawSanrioStylePet(ctx, x, y, w, h, isCat, outfitIdx, vx, grounded, isMine, bubbleText, bubbleUntil) {
        const of = OUTFIT_SHOP[outfitIdx % OUTFIT_SHOP.length] || OUTFIT_SHOP[0];
        const now = Date.now();
        const isMoving = Math.abs(vx) > 0.25;
        const walkCycle = isMoving ? Math.sin(now / 55) : 0;
        const bodyBob = (isMoving && grounded) ? Math.abs(Math.sin(now / 55)) * 2.2 : 0;
        const tailWag = Math.sin(now / (isMoving ? 65 : 180)) * 4;
        const isBlink = (now + (isCat ? 0 : 900)) % 3400 > 3230;
        const lookOffset = vx > 0.2 ? 2 : (vx < -0.2 ? -2 : 0);

        const cx = x + w / 2;
        const bottomY = y + h;

        ctx.save();

        // 0. 地面柔和阴影
        ctx.fillStyle = "rgba(38, 44, 54, 0.12)";
        ctx.beginPath();
        ctx.ellipse(cx, bottomY, 13, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, -bodyBob);

        const furColor = isCat ? "#353B47" : "#FFFFFF";
        const strokeColor = "#262C36";
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.1;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. 背部小天使翅膀（如果穿了纯白小羽翼）
        if (of.acc === "wings") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.ellipse(cx - 13, bottomY - 14, 6.5, 3.8, -0.35, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx + 13, bottomY - 14, 6.5, 3.8, 0.35, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 2. 摇晃的小尾巴
        if (isCat) {
            ctx.save();
            ctx.strokeStyle = furColor;
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.moveTo(cx - 8, bottomY - 7);
            ctx.quadraticCurveTo(cx - 18, bottomY - 12 + tailWag, cx - 15, bottomY - 20 + tailWag);
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(cx + 11, bottomY - 9 + tailWag * 0.4, 4, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 3. 左右迈步的圆短小脚丫 (静止时并拢，移动时交替迈步)
        const lFootY = bottomY - 3.5 + (isMoving ? walkCycle * 2.5 : 0);
        const rFootY = bottomY - 3.5 - (isMoving ? walkCycle * 2.5 : 0);
        ctx.fillStyle = furColor;
        ctx.beginPath(); ctx.ellipse(cx - 5, lFootY, 3.8, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 5, rFootY, 3.8, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 4. 圆润小巧的糯米团子身体 + 立体小衣服
        const bodyFill = of.bodyCol !== "none" ? of.bodyCol : furColor;
        ctx.fillStyle = bodyFill;
        ctx.beginPath();
        ctx.roundRect(cx - 10, bottomY - 17, 20, 13, [7, 7, 6, 6]);
        ctx.fill(); ctx.stroke();

        // 衣服细节（蜜蜂条纹 / 水手领 / 草莓裙边）
        if (of.id === "bee") {
            ctx.fillStyle = "#262C36";
            ctx.fillRect(cx - 9, bottomY - 12, 18, 2.5);
        } else if (of.id === "sailor") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(cx - 6, bottomY - 16); ctx.lineTo(cx + 6, bottomY - 16); ctx.lineTo(cx, bottomY - 10);
            ctx.closePath(); ctx.fill();
        } else if (of.id === "straw") {
            ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(cx - 9, bottomY - 5.5); ctx.lineTo(cx + 9, bottomY - 5.5); ctx.stroke();
            ctx.strokeStyle = strokeColor; ctx.lineWidth = 2.1;
        }

        // 圆圆的小短手自然垂在胸前两侧
        ctx.fillStyle = furColor;
        ctx.beginPath(); ctx.ellipse(cx - 9.5, bottomY - 11, 3, 4, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 9.5, bottomY - 11, 3, 4, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 脖子配饰：红围巾或金铃铛项圈
        if (of.acc === "scarf") {
            ctx.fillStyle = "#E05A6B";
            ctx.beginPath(); ctx.roundRect(cx - 10, bottomY - 18, 20, 4.5, 2.5); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(cx + 2, bottomY - 15, 4.5, 7, 2); ctx.fill(); ctx.stroke();
        } else {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath(); ctx.arc(cx, bottomY - 15.5, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 5. 黄金比例大圆脑袋 (宽 28 × 高 21 的横向饱满馒头脸，萌感核心！)
        const headCy = bottomY - 25;

        if (isCat) {
            // 小猫咪左右饱满三角耳（与圆脸自然融合）
            ctx.fillStyle = furColor;
            ctx.beginPath();
            ctx.moveTo(cx - 12, headCy - 3);
            ctx.lineTo(cx - 13, headCy - 14);
            ctx.lineTo(cx - 4, headCy - 9);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx + 12, headCy - 3);
            ctx.lineTo(cx + 13, headCy - 14);
            ctx.lineTo(cx + 4, headCy - 9);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // 粉嫩内耳三角形
            ctx.fillStyle = "#FFA8B8";
            ctx.beginPath(); ctx.moveTo(cx - 10.5, headCy - 5); ctx.lineTo(cx - 11.2, headCy - 11); ctx.lineTo(cx - 6, headCy - 8); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx + 10.5, headCy - 5); ctx.lineTo(cx + 11.2, headCy - 11); ctx.lineTo(cx + 6, headCy - 8); ctx.fill();
        }

        // 绘制圆滚滚的糯米大脸蛋
        ctx.fillStyle = furColor;
        ctx.beginPath();
        ctx.ellipse(cx, headCy, 14.5, 11, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        if (!isCat) {
            // 马尔济斯线条小狗：贴在圆脸两侧的软萌水滴状垂耳
            ctx.fillStyle = "#EAECEF";
            ctx.beginPath();
            ctx.ellipse(cx - 13.5, headCy + 1, 3.8, 7, 0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx + 13.5, headCy + 1, 3.8, 7, -0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 6. 三丽鸥「低眼位定律」五官（眼睛和鼻子集中在 headCy + 1.5 偏下处，留出饱满额头，超级软萌！）
        const faceX = cx + lookOffset;
        const eyeY = headCy + 1.5;

        // 粉扑扑软萌椭圆腮红
        ctx.fillStyle = "#FF9EB5";
        ctx.globalAlpha = 0.78;
        ctx.beginPath(); ctx.ellipse(faceX - 8.5, eyeY + 2.8, 2.8, 1.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(faceX + 8.5, eyeY + 2.8, 2.8, 1.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1.0;

        // 眼睛（小猫是清透琥珀金圆眼，小狗是黑亮曜石豆豆眼）
        if (isBlink) {
            ctx.strokeStyle = isCat ? "#FAD96B" : "#262C36";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(faceX - 7, eyeY); ctx.lineTo(faceX - 3.5, eyeY);
            ctx.moveTo(faceX + 3.5, eyeY); ctx.lineTo(faceX + 7, eyeY);
            ctx.stroke();
        } else {
            ctx.fillStyle = isCat ? "#FAD96B" : "#262C36";
            ctx.beginPath();
            ctx.arc(faceX - 5.2, eyeY, 2.3, 0, Math.PI * 2);
            ctx.arc(faceX + 5.2, eyeY, 2.3, 0, Math.PI * 2);
            ctx.fill();
            // 灵动眼神白高光点
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(faceX - 5.8, eyeY - 0.7, 0.9, 0, Math.PI * 2);
            ctx.arc(faceX + 4.6, eyeY - 0.7, 0.9, 0, Math.PI * 2);
            ctx.fill();
        }

        // 小巧鼻头与 W 型猫狗微笑嘴
        ctx.fillStyle = isCat ? "#FFA8B8" : "#262C36";
        ctx.beginPath();
        ctx.ellipse(faceX, eyeY + 1.8, 1.6, 1.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isCat ? "#FFFFFF" : "#262C36";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(faceX - 2.8, eyeY + 3.6);
        ctx.quadraticCurveTo(faceX - 1.4, eyeY + 5, faceX, eyeY + 3.2);
        ctx.quadraticCurveTo(faceX + 1.4, eyeY + 5, faceX + 2.8, eyeY + 3.6);
        ctx.stroke();

        // 小猫脸颊两侧极简小胡须
        if (isCat) {
            ctx.strokeStyle = "#9AA3AE";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(cx - 15, eyeY + 1); ctx.lineTo(cx - 12, eyeY + 1.5);
            ctx.moveTo(cx + 15, eyeY + 1); ctx.lineTo(cx + 12, eyeY + 1.5);
            ctx.stroke();
        }

        // 7. 头顶高定帽饰（水手帽 / 蝴蝶结 / 蜜蜂触角 / 贝雷帽 / 小王冠）
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.8;
        if (of.acc === "sailor") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(cx, headCy - 10.5, 8.5, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.acc === "ribbon") {
            ctx.fillStyle = "#FF6B8A";
            ctx.beginPath();
            ctx.moveTo(cx - 6, headCy - 13); ctx.lineTo(cx + 6, headCy - 8);
            ctx.lineTo(cx + 6, headCy - 13); ctx.lineTo(cx - 6, headCy - 8);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.arc(cx, headCy - 10.5, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.acc === "antenna") {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath(); ctx.arc(cx - 5, headCy - 13, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + 5, headCy - 13, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.acc === "beret") {
            ctx.fillStyle = "#D9C3B0";
            ctx.beginPath(); ctx.ellipse(cx + 1, headCy - 10, 9.5, 3.8, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.acc === "crown") {
            ctx.fillStyle = "#FAD96B";
            ctx.beginPath();
            ctx.moveTo(cx - 6, headCy - 9); ctx.lineTo(cx - 5, headCy - 16); ctx.lineTo(cx, headCy - 12);
            ctx.lineTo(cx + 5, headCy - 16); ctx.lineTo(cx + 6, headCy - 9);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // 8. 头顶极简角色标签
        ctx.fillStyle = isMine ? "#262C36" : "#8B95A1";
        ctx.font = "800 10px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isCat ? (isMine ? "▼ 小猫(我)" : "小猫") : (isMine ? "▼ 修勾(我)" : "修勾"), cx, headCy - 19);

        // 9. 如果有刚发出的实时对话气泡，绘制在头顶正上方！
        if (bubbleText && now < bubbleUntil) {
            ctx.font = "700 11.5px -apple-system, sans-serif";
            const tw = Math.min(220, Math.max(48, ctx.measureText(bubbleText).width + 20));
            const bx = Math.max(8, Math.min(1000 - tw - 8, cx - tw / 2));
            const by = headCy - 46;

            ctx.fillStyle = isCat ? "#262C36" : "#FFFFFF";
            ctx.strokeStyle = "#262C36";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 23, 11.5);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = isCat ? "#FFFFFF" : "#262C36";
            ctx.fillText(bubbleText.slice(0, 18), bx + tw / 2, by + 15.5);
        }

        ctx.restore();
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
    // 🤍 核心5：全屏悬浮 HUD 样式 + 右下角「实时消息记录悬浮小窗」CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes cd5Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-itt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(16px, env(safe-area-inset-top, 16px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #262C36 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 8px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: cd5Fade 0.16s ease forwards !important; }

        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F6F7FA !important; color: #262C36 !important;
            display: none; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: block !important; }

        /* 画布 100% 顶天立地铺满整个视口，0 白边挤压！ */
        #st-itt-overlay canvas#cd5-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部极简悬浮栏（左：退出 + 章节名 | 右：金币 + 1个菜单按钮，绝不拥挤！） */
        #st-itt-overlay .cd5-top-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            top: max(14px, env(safe-area-inset-top, 14px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd5-top-hud { top: 10px !important; left: 18px !important; right: 18px !important; }
        #st-itt-overlay .cd5-top-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd5-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #E2E6EE !important; color: #262C36 !important;
            font-size: 11.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd5-pill.dark {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }
        #st-itt-overlay .cd5-pill:active { opacity: 0.8 !important; }

        /* 💬 右下角常驻「局内实时消息记录悬浮小窗 (Mini Chat Log HUD)」 */
        #st-itt-overlay .cd5-chat-hud {
            position: absolute !important; right: 14px !important;
            bottom: calc(74px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 25 !important; width: min(54vw, 230px) !important;
            background: rgba(255, 255, 255, 0.90) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #E2E6EE !important; border-radius: 16px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-itt-overlay.is-land .cd5-chat-hud { bottom: 68px !important; right: 18px !important; width: 220px !important; }
        #st-itt-overlay .cd5-chat-hud.collapsed {
            width: auto !important; padding: 6px 11px !important; border-radius: 999px !important;
        }
        #st-itt-overlay .cd5-chat-hud.collapsed .cd5-chat-body { display: none !important; }
        #st-itt-overlay .cd5-chat-list {
            max-height: 76px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 4px !important;
            font-size: 10.5px !important; line-height: 1.35 !important;
        }
        #st-itt-overlay .cd5-chat-inp-row {
            display: flex !important; align-items: center !important; gap: 4px !important;
        }
        #st-itt-overlay .cd5-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 26px !important;
            background: #F4F5F8 !important; border: 1px solid #E2E6EE !important; border-radius: 999px !important;
            padding: 0 9px !important; font-size: 11px !important; color: #262C36 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部悬浮操控手柄 */
        #st-itt-overlay .cd5-bottom-hud {
            position: absolute !important; left: 14px !important; right: 14px !important;
            bottom: max(12px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd5-bottom-hud { bottom: 10px !important; left: 18px !important; right: 18px !important; }
        #st-itt-overlay .cd5-bottom-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd5-pad-group { display: flex !important; align-items: center !important; gap: 8px !important; }
        #st-itt-overlay .cd5-key {
            width: 52px !important; height: 48px !important; border-radius: 15px !important;
            background: rgba(255, 255, 255, 0.90) !important; backdrop-filter: blur(8px) !important;
            border: 1.5px solid #DCE1E8 !important; color: #262C36 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd5-key:active, #st-itt-overlay .cd5-key.held {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important; transform: scale(0.94) !important;
        }
        #st-itt-overlay .cd5-key.skill {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }

        /* 全能菜单弹窗 */
        #st-itt-overlay .cd5-modal {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(255, 255, 255, 0.98) !important;
            padding: 18px 20px !important; display: none; flex-direction: column !important; gap: 14px !important;
            overflow-y: auto !important;
        }
        #st-itt-overlay .cd5-modal.open { display: flex !important; }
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
    // ⚙️ 核心6：全屏物理尺寸强制对齐 + 2D 合作引擎 + 局内消息记录同步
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

    // 发送聊天消息（更新头顶气泡 + 更新右下角实时消息记录窗 + 广播给队友）
    function sendChatMessage(rawText) {
        const txt = String(rawText || "").trim();
        if (!txt) return;
        const s = loadSave();
        const myPet = s.myRole === "P1" ? p1 : p2;
        myPet.bubbleText = txt;
        myPet.bubbleUntil = Date.now() + 4500;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", name: s.myName, role: s.myRole === "P1" ? "小猫" : "修勾", text: txt });
        if (s.chatMsgs.length > 30) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", role: s.myRole, name: s.myName, text: txt });
        refreshMiniChatLogUI();
    }

    function refreshMiniChatLogUI() {
        const listEl = doc.getElementById("cd5-chat-list");
        if (!listEl) return;
        const s = loadSave();
        const recent = (s.chatMsgs || []).slice(-6);
        listEl.innerHTML = recent.map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:10px;">${m.text}</div>`;
            const isMe = m.sender === "ME";
            return `
                <div style="color:#262C36;word-break:break-all;">
                    <b style="color:${isMe ? "#3B424F" : "#5279A8"};font-weight:800;">${(m.role || m.name || "搭档").replace(/</g, "&lt;")}:</b>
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
                clientId: "sumoul_cd5_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtIttMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", name: cur.myName, role: cur.myRole, outfitIdx: cur.outfitIdx, levelIdx: curLevelIdx });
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
                    if (data.name) friendName = data.name;

                    const cur = loadSave();
                    if (Number.isFinite(data.outfitIdx)) { cur.outfitIdx = data.outfitIdx; saveGame(cur); }

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "P1" ? "P2" : "P1";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", name: cur.myName, role: cur.myRole, outfitIdx: cur.outfitIdx, levelIdx: curLevelIdx });
                        showToast(`已与好友「${friendName}」同屏连线`);
                        refreshHudText();
                    } else if (data.type === "ACK") {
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
                        cur.chatMsgs.push({ sender: "FRIEND", name: data.name || friendName, role: data.role === "P1" ? "小猫" : "修勾", text: data.text });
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
        const maxJ = role === "P2" ? 2 : 1;
        if (me.grounded || me.jumps < maxJ) {
            me.vy = -10.2;
            me.grounded = false;
            me.jumps++;
        }
    }

    function doPetSkill() {
        const role = loadSave().myRole;
        if (role === "P1") {
            catCloudBridge = { x: Math.round(p1.x - 36), y: Math.round(p1.y + p1.h + 2), w: 104, h: 14, timer: 480 };
            publish({ type: "STATE", p1, bridge: catCloudBridge });
            showToast("小猫技能：已生成悬浮云梯");
        } else {
            p1.x = p2.x - 28; p1.y = p2.y - 6; p1.vx = 0; p1.vy = -2;
            tetherTimer = 28;
            publish({ type: "PULL_CAT", tx: p1.x, ty: p1.y });
            showToast("修勾技能：已将小猫牵引至身边");
        }
    }

    const WORLD_W = 1000, WORLD_H = 540;

    function renderLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(renderLoop);
            return;
        }
        const cvs = doc.getElementById("cd5-cvs");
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

        // 收集星光纪念物 (+50金币 & 点亮图鉴)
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

        const padX = 12, padY = 48;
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

        // 4. 星光收集物 (矢量五角星)
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const fy = it.y + Math.sin(Date.now() / 220) * 3.5;
            ctx.save();
            ctx.translate(it.x, fy);
            ctx.fillStyle = "#FAD96B"; ctx.strokeStyle = "#262C36"; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(3, -3); ctx.lineTo(10, -3); ctx.lineTo(4, 2);
            ctx.lineTo(6, 9); ctx.lineTo(0, 5); ctx.lineTo(-6, 9); ctx.lineTo(-4, 2);
            ctx.lineTo(-10, -3); ctx.lineTo(-3, -3); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });

        // 5. 小猫云梯与共生牵引线
        if (catCloudBridge) {
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#262C36"; ctx.lineWidth = 2;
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

        // 6. 绘制三丽鸥级糯米团子小猫 (P1) 与 垂耳马尔济斯修勾 (P2)！
        drawSanrioStylePet(ctx, p1.x, p1.y, p1.w, p1.h, true, save.outfitIdx || 0, p1.vx, p1.grounded, role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawSanrioStylePet(ctx, p2.x, p2.y, p2.w, p2.h, false, save.outfitIdx || 0, p2.vx, p2.grounded, role === "P2", p2.bubbleText, p2.bubbleUntil);

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：界面组装 + 右下角实时消息记录窗 + 右上角 1 个全能菜单钮
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("cd5-lv-title");
        const coinEl = doc.getElementById("cd5-coin-txt");
        const roleEl = doc.getElementById("cd5-role-txt");
        const skillEl = doc.getElementById("cd5-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) roleEl.textContent = s.myRole === "P1" ? "操控: 小猫 (切修勾)" : "操控: 修勾 (切小猫)";
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    // 打开右上角「≡ 菜单」（内含：金币时装店 / 10大章节与图鉴 / 横竖屏切换 / 联机房间设置）
    function openAllInOneMenu(defaultTab = "hub") {
        const modal = doc.getElementById("cd5-modal");
        if (!modal) return;
        const s = loadSave();

        if (defaultTab === "shop") {
            const shopCards = OUTFIT_SHOP.map((it, idx) => {
                const owned = s.ownedOutfits.includes(it.id);
                const eq = s.outfitIdx === idx;
                return `
                    <div data-buyidx="${idx}" style="background:${eq ? "#262C36" : "#F5F6F9"};color:${eq ? "#FFFFFF" : "#262C36"};border:1px solid #E2E6EE;border-radius:16px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <div>
                            <div style="font-size:13px;font-weight:800;">${it.name}</div>
                            <div style="font-size:10.5px;opacity:0.78;margin-top:2px;">${it.desc}</div>
                        </div>
                        <span class="cd5-pill ${eq ? "" : "dark"}">${eq ? "穿戴中" : (owned ? "换上" : `${it.price} 金币`)}</span>
                    </div>
                `;
            }).join("");

            modal.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="cd5-pill" id="cd5-back-hub">${SVG.back}<span>返回菜单</span></span>
                        <span style="font-size:14px;font-weight:800;">萌宠金币时装店</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="cd5-pill" id="cd5-free-coin">+ 领100金币</span>
                        <span class="cd5-pill dark">${SVG.coin}<span>${s.coins}</span></span>
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">${shopCards}</div>
            `;
            modal.classList.add("open");

            doc.getElementById("cd5-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd5-free-coin").onclick = () => {
                const cur = loadSave(); cur.coins += 100; saveGame(cur);
                refreshHudText(); openAllInOneMenu("shop");
            };
            modal.querySelectorAll("[data-buyidx]").forEach((card) => {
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
                    publish({ type: "JOIN", name: cur.myName, role: cur.myRole, outfitIdx: cur.outfitIdx, levelIdx: curLevelIdx });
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

            modal.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                    <span class="cd5-pill" id="cd5-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:14px;font-weight:800;">10大章节选关 & 纪念图鉴 (${starCount}/10)</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">${lvHtml}</div>
                <div style="font-size:12px;font-weight:800;color:#6E7785;margin-top:4px;">同行纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">${codexHtml}</div>
            `;
            modal.classList.add("open");
            doc.getElementById("cd5-back-hub").onclick = () => openAllInOneMenu("hub");
            modal.querySelectorAll("[data-picklv]").forEach((row) => {
                row.onclick = () => {
                    initLevel(Number(row.getAttribute("data-picklv")), true);
                    modal.classList.remove("open");
                };
            });
            return;
        }

        // 默认总菜单视图
        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">猫犬同行 · 全功能菜单</span>
                <span class="cd5-pill dark" id="cd5-close-modal">返回游戏 ✕</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="cd5-m-shop" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:16px;cursor:pointer;">
                    <div style="font-size:13.5px;font-weight:800;">萌宠金币时装店</div>
                    <div style="font-size:11px;color:#6E7785;margin-top:4px;">当前金币: ${s.coins} · 8套立体时装</div>
                </div>
                <div id="cd5-m-codex" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:16px;cursor:pointer;">
                    <div style="font-size:13.5px;font-weight:800;">10大章节 & 纪念图鉴</div>
                    <div style="font-size:11px;color:#6E7785;margin-top:4px;">自由选关 · 查看星光收集品</div>
                </div>
                <div id="cd5-m-orient" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:16px;cursor:pointer;">
                    <div style="font-size:13.5px;font-weight:800;">切换横屏 / 竖屏模式</div>
                    <div style="font-size:11px;color:#6E7785;margin-top:4px;">当前: ${s.isLandscape ? "全屏横屏掌机模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="cd5-m-room" style="background:#F5F6F9;border:1px solid #E2E6EE;border-radius:16px;padding:16px;cursor:pointer;">
                    <div style="font-size:13.5px;font-weight:800;">双人联机房间 (#${s.roomCode})</div>
                    <div style="font-size:11px;color:#6E7785;margin-top:4px;">${friendOnline ? `已连线: ${friendName}` : "点击修改 4 位联机房间号"}</div>
                </div>
            </div>
        `;
        modal.classList.add("open");

        doc.getElementById("cd5-close-modal").onclick = () => modal.classList.remove("open");
        doc.getElementById("cd5-m-shop").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd5-m-codex").onclick = () => openAllInOneMenu("codex");
        doc.getElementById("cd5-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            modal.classList.remove("open");
            refreshHudText();
        };
        doc.getElementById("cd5-m-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", s.roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                modal.classList.remove("open");
                showToast(`已切换至房间 #${r.trim()}`);
            }
        };
    }

    function renderApp() {
        const s = loadSave();
        if (!activeLevel) initLevel(s.levelIdx || 0, false);

        overlay.innerHTML = `
            <canvas id="cd5-cvs"></canvas>

            <!-- 1. 极简顶栏（仅保留左：退出+章节名 | 右：金币+唯一菜单按钮） -->
            <div class="cd5-top-hud">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd5-pill" id="cd5-btn-exit">${SVG.back}<span>退出</span></span>
                    <span id="cd5-lv-title" style="font-size:12.5px;font-weight:800;color:#262C36;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd5-pill" id="cd5-btn-shop-quick">${SVG.coin}<span id="cd5-coin-txt">${s.coins}</span></span>
                    <span class="cd5-pill dark" id="cd5-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <!-- 2. 右下角常驻「局内实时消息记录悬浮小窗 (Mini Chat Log HUD)」 -->
            <div class="cd5-chat-hud ${s.chatLogCollapsed ? "collapsed" : ""}" id="cd5-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="cd5-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;color:#262C36;">
                        ${SVG.chat}<span>局内消息记录</span>
                    </span>
                    <span id="cd5-chat-fold-txt" style="font-size:10px;font-weight:700;color:#8B95A1;margin-left:6px;">
                        ${s.chatLogCollapsed ? "展开" : "收起"}
                    </span>
                </div>
                <div class="cd5-chat-body" style="display:flex;flex-direction:column;gap:6px;">
                    <div class="cd5-chat-list" id="cd5-chat-list"></div>
                    <div class="cd5-chat-inp-row">
                        <input type="text" class="cd5-chat-inp" id="cd5-chat-inp" placeholder="发消息飘在头顶…" />
                        <span class="cd5-pill dark" id="cd5-chat-send" style="height:26px!important;padding:0 8px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <!-- 3. 底部操控手柄 -->
            <div class="cd5-bottom-hud">
                <div class="cd5-pad-group">
                    <div class="cd5-key" id="cd5-k-left">${SVG.arrLeft}</div>
                    <div class="cd5-key" id="cd5-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd5-pill dark" id="cd5-btn-role" style="height:28px!important;font-size:11px!important;">
                        ${SVG.swap}<span id="cd5-role-txt">${s.myRole === "P1" ? "操控: 小猫 (切修勾)" : "操控: 修勾 (切小猫)"}</span>
                    </span>
                    <span id="cd5-btn-reset" style="font-size:10px;font-weight:700;color:#8B95A1;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="cd5-pad-group">
                    <div class="cd5-key skill" id="cd5-k-skill">
                        ${SVG.spark}
                        <span id="cd5-skill-txt" style="font-size:9.5px;font-weight:700;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd5-key" id="cd5-k-jump">
                        ${SVG.arrUp}
                        <span style="font-size:9.5px;font-weight:700;">跳跃</span>
                    </div>
                </div>
            </div>

            <!-- 4. 全功能菜单弹窗 -->
            <div class="cd5-modal" id="cd5-modal"></div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("cd5-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("cd5-btn-menu").onclick = () => openAllInOneMenu("hub");
        doc.getElementById("cd5-btn-shop-quick").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd5-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("cd5-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        // 右下角实时消息记录窗：一键展开/收起 + 发送消息
        doc.getElementById("cd5-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatLogCollapsed = !cur.chatLogCollapsed;
            saveGame(cur);
            const hud = doc.getElementById("cd5-chat-hud");
            const ft = doc.getElementById("cd5-chat-fold-txt");
            if (hud) hud.classList.toggle("collapsed", cur.chatLogCollapsed);
            if (ft) ft.textContent = cur.chatLogCollapsed ? "展开" : "收起";
        };

        const chatInp = doc.getElementById("cd5-chat-inp");
        const triggerChatSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("cd5-chat-send").onclick = triggerChatSend;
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
        bindHold("cd5-k-left", "left");
        bindHold("cd5-k-right", "right");

        const jBtn = doc.getElementById("cd5-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd5-k-skill");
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
