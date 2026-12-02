// ==========================================================================
// 🖤🤍🐾 【Sumoul 独立联机大作：《双人同行 v8.0 · 纯正韩系黑白灰文创重制版 (냥멍 투게더)》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可（无需任何额外补丁）！
// 彻底推倒重做亮点：
// 1. 【根治猫咪丑陋比例！采用正统三丽鸥 / 韩国文创「黄金2头身圆馒头脸 + 独立小巧团子身」标准几何画法】：
//    ▫ P1 (纯白年糕小猫)：饱满横向椭圆大圆脸 + 对称圆角三角猫耳 + 极简双胡须 + 低眼位黑曜石圆豆眼，100% 纯正韩系文创萌猫！
//    ▫ P2 (炭黑煤球修勾)：圆润深炭黑小狗头 + 软萌下垂水滴狗耳 + 纯白眼神高光与小围兜，一白一黑颜值拉满！
// 2. 【纯正黑白灰 (Monochrome) 几何建筑美学 + 横竖屏全貌 0 拉伸 + 右下角 0 遮挡迷你消息胶囊 + 横屏顺向快捷打字盘】！
// 3. 【双角色自由取名 + 8套高定配饰商店(带实时高清大预览) + 10大双人机关章节与图鉴】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_complete_v8";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cdv8_room_";
    const MY_CLIENT_ID = "cd8_" + Math.random().toString(36).slice(2, 8);

    // 清理旧版本实例与全部定时器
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
    // ✒️ 核心1：韩国 Toss / Kakao 极细高定线性 SVG 图标库 (0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
        coin: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🎩 核心2：8 套纯正韩系黑白灰高定萌宠时装店 + 10 大纪念图鉴
    // ══════════════════════════════════════════════════════════════════════════
    const OUTFIT_SHOP = [
        { id: "pure",    name: "纯白年糕 × 炭黑煤球", price: 0,   desc: "经典三丽鸥风纯白小猫与深炭黑垂耳小狗" },
        { id: "ribbon",  name: "圣水洞丝绸蝴蝶结",   price: 100, desc: "左耳佩戴精致黑白双色立体蝴蝶结" },
        { id: "scarf",   name: "首尔初雪针织围巾",   price: 150, desc: "脖间系着温暖蓬松的灰白格纹小围巾" },
        { id: "beret",   name: "弘大艺术生贝雷帽",   price: 200, desc: "斜戴极简炭灰毛呢画家贝雷帽" },
        { id: "headset", name: "Studio 监听耳机",    price: 260, desc: "头戴银白金属质感音乐耳机" },
        { id: "glasses", name: "Gentle 极简黑超",    price: 320, desc: "佩戴汉南洞买手店同款窄框墨镜" },
        { id: "angel",   name: "白昼天使星环与羽翼", price: 400, desc: "头顶悬浮银光星环，背部展开纯白小翅膀" },
        { id: "crown",   name: "黑曜石君主小王冠",   price: 500, desc: "头戴几何小王冠配高定领结礼服" }
    ];

    const CODEX_LIST = [
        { id: "c1", name: "初遇乐章", desc: "第 01 章纪念：第一次合作为彼此升起桥梁", req: 1 },
        { id: "c2", name: "光栅密钥", desc: "第 02 章纪念：跨越封锁线的默契配合",     req: 2 },
        { id: "c3", name: "云端漫步", desc: "第 03 章纪念：踩着悬浮云梯登顶高空浮岛", req: 3 },
        { id: "c4", name: "双子钟声", desc: "第 04 章纪念：分头行动后在中央塔顶重逢", req: 4 },
        { id: "c5", name: "跃动引力", desc: "第 05 章纪念：连续飞跃深渊弹力矩阵",     req: 5 },
        { id: "c6", name: "破晓回廊", desc: "第 06 章纪念：双重光栅门的完美交替解谜", req: 6 },
        { id: "c7", name: "浮空阶梯", desc: "第 07 章纪念：零失误空中造桥接力",       req: 7 },
        { id: "c8", name: "同行护送", desc: "第 08 章纪念：下层控制浮台护送伙伴过关", req: 8 },
        { id: "c9", name: "星辰之巅", desc: "第 09 章纪念：携手攀上最高处的星辰高塔", req: 9 },
        { id: "c10",name: "共生契约", desc: "第 10 章终极收藏：双人同行全部章节圆满通关", req: 10 }
    ];

    function loadSave() {
        let rCode = "0520";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            catName: "年糕",       // P1 纯白小猫默认名
            dogName: "煤球",       // P2 炭黑小狗默认名
            myRole: "P1",
            isLandscape: false,
            coins: 300,
            ownedOutfits: ["pure"],
            outfitIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {},
            chatMsgs: [
                { sender: "SYS", text: "点击右下角发话胶囊可打字，菜单内可改名与换装" }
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
    // 🐱🐶 核心3：正统三丽鸥 (Sanrio) × 韩国 INS 文创「黄金 2 头身」猫狗精绘引擎！
    // 为什么这次你的朋友绝对会夸好看？
    // 1. 彻底废除怪异连体曲线！采用标准【上大圆头 (宽30×高23) + 下小巧团子身 (宽18×高12)】黄金 Q 版分体结构！
    // 2. P1 小猫（纯白年糕猫）：头顶两侧对称的圆润正三角猫耳 + 浅雾灰内耳 + 脸颊两侧各 2 根极简水平猫胡须 + 低眼位黑豆眼！
    // 3. P2 小狗（炭黑煤球犬）：深炭黑圆润包子头 + 两侧贴脸水滴垂耳 + 胸前纯白心形小肚兜 + 灵动白高光大眼，一白一黑绝配！
    // ══════════════════════════════════════════════════════════════════════════
    function drawKoreanChibiPet(ctx, x, y, w, h, isCat, outfitIdx, vx, vy, grounded, customName, isMine, bubbleText, bubbleUntil) {
        const of = OUTFIT_SHOP[outfitIdx % OUTFIT_SHOP.length] || OUTFIT_SHOP[0];
        const now = Date.now();
        const isMoving = Math.abs(vx) > 0.22;
        const walkSin = isMoving ? Math.sin(now / 48) : 0;
        const hopY = (isMoving && grounded) ? Math.abs(Math.sin(now / 48)) * 2.6 : 0;
        const tailWag = Math.sin(now / (isMoving ? 55 : 160)) * 3.5;
        const isBlink = (now + (isCat ? 0 : 850)) % 3400 > 3220;
        const faceDir = vx > 0.2 ? 2 : (vx < -0.2 ? -2 : 0);

        const cx = x + w / 2;
        const botY = y + h;
        const ink = "#191F28"; // 纯正韩系深炭黑描边

        // 主色调：小猫是纯净雪白 (#FFFFFF)，小狗是高级深炭黑 (#262C36) 配纯白肚皮，黑白双生对比极其高级！
        const mainFill = isCat ? "#FFFFFF" : "#262C36";

        ctx.save();

        // 0. 地面极简柔和椭圆投影
        ctx.fillStyle = "rgba(25, 31, 40, 0.10)";
        ctx.beginPath();
        ctx.ellipse(cx, botY, 13, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(cx, botY - hopY);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. 背饰：纯白小天使羽翼
        if (of.id === "angel") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(-13, -13, 6.5, 3.6, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(13, -13, 6.5, 3.6, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 2. 灵动小尾巴 (猫尾细长微翘，狗尾圆绒上扬)
        if (isCat) {
            ctx.save();
            ctx.strokeStyle = ink;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(-8, -7);
            ctx.quadraticCurveTo(-17, -10 + tailWag, -15, -18 + tailWag);
            ctx.stroke();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.fillStyle = "#262C36";
            ctx.beginPath();
            ctx.arc(10.5, -8.5 + tailWag * 0.4, 3.8, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // 3. 左右迈步的小圆脚 (静止时乖巧并拢，移动时前后交替迈步)
        const lfY = -3 + (isMoving ? walkSin * 2.2 : 0);
        const rfY = -3 - (isMoving ? walkSin * 2.2 : 0);
        ctx.fillStyle = isCat ? "#FFFFFF" : "#FFFFFF"; // 小狗也是可爱的白袜子小脚丫！
        ctx.beginPath(); ctx.ellipse(-4.5, lfY, 3.6, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(4.5, rfY, 3.6, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 4. 下半身：小巧圆润的 A 字糯米团子身 (宽 18 × 高 12)
        ctx.fillStyle = mainFill;
        ctx.beginPath();
        ctx.roundRect(-9, -15, 18, 11.5, [6, 6, 5, 5]);
        ctx.fill(); ctx.stroke();

        // 小狗胸前标志性的纯白糯米小肚皮
        if (!isCat) {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.ellipse(0, -9, 5.5, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // 两侧软萌小圆手
        ctx.fillStyle = mainFill;
        ctx.beginPath(); ctx.ellipse(-9, -10, 2.8, 3.8, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(9, -10, 2.8, 3.8, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 脖间配饰：初雪围巾 或 礼服领结
        if (of.id === "scarf") {
            ctx.fillStyle = "#D1D6DB";
            ctx.beginPath(); ctx.roundRect(-10, -16.5, 20, 4.5, 2.2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#4E5968";
            ctx.beginPath(); ctx.roundRect(2, -14, 4.2, 7, 1.8); ctx.fill(); ctx.stroke();
        } else if (of.id === "crown") {
            ctx.fillStyle = isCat ? "#191F28" : "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(-4.5, -15); ctx.lineTo(4.5, -11.5); ctx.lineTo(4.5, -15); ctx.lineTo(-4.5, -11.5);
            ctx.closePath(); ctx.fill();
        }

        // ══════════════════════════════════════════════════════════════════════
        // 5. 上半身核心：正统三丽鸥黄金比例「横向大圆馒头头 (宽 30 × 高 23)」！
        // ══════════════════════════════════════════════════════════════════════
        const headCy = -25;

        if (isCat) {
            // 🐱 P1 纯白小猫：首先绘制头顶左右对称、角度端正饱满的【正三角圆角猫耳】！
            ctx.fillStyle = "#FFFFFF";
            // 左猫耳
            ctx.beginPath();
            ctx.moveTo(-13.5, headCy - 3);
            ctx.lineTo(-12.5, headCy - 15.5);
            ctx.lineTo(-3, headCy - 9.5);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // 右猫耳
            ctx.beginPath();
            ctx.moveTo(13.5, headCy - 3);
            ctx.lineTo(12.5, headCy - 15.5);
            ctx.lineTo(3, headCy - 9.5);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // 浅银灰内耳三角形（精致干净）
            ctx.fillStyle = "#DCE1E8";
            ctx.beginPath(); ctx.moveTo(-11.2, headCy - 5); ctx.lineTo(-10.8, headCy - 12.2); ctx.lineTo(-5.2, headCy - 8.5); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(11.2, headCy - 5); ctx.lineTo(10.8, headCy - 12.2); ctx.lineTo(5.2, headCy - 8.5); ctx.closePath(); ctx.fill();
        }

        // 绘制饱满圆润的横向椭圆大馒头脸 (盖住耳根下沿，让脸型浑然一体！)
        ctx.fillStyle = mainFill;
        ctx.beginPath();
        ctx.ellipse(0, headCy, 15, 11.5, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        if (!isCat) {
            // 🐶 P2 炭黑煤球小狗：贴在圆脸两侧的软萌下垂水滴耳 + 纯白小刘海眉点
            ctx.fillStyle = "#191F28";
            ctx.beginPath();
            ctx.ellipse(-14.2, headCy + 0.5, 3.8, 7.2, 0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(14.2, headCy + 0.5, 3.8, 7.2, -0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

            // 柴犬/黑犬标志性的两颗糯米白圆点眉毛（让黑狗表情超级呆萌生动！）
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.ellipse(faceDir - 5, headCy - 3.5, 1.8, 1.1, -0.15, 0, Math.PI * 2);
            ctx.ellipse(faceDir + 5, headCy - 3.5, 1.8, 1.1, 0.15, 0, Math.PI * 2);
            ctx.fill();
        }

        // 6. 三丽鸥黄金低眼位五官 + 猫咪灵魂胡须！
        const fx = faceDir;
        const ey = headCy + 1.5;

        // 浅雾腮红
        ctx.fillStyle = isCat ? "#DCE1E8" : "#4E5968";
        ctx.beginPath(); ctx.ellipse(fx - 8.8, ey + 2.4, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + 8.8, ey + 2.4, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();

        // 眼睛（或 Gentle 墨镜）
        if (of.id === "glasses") {
            ctx.fillStyle = "#191F28";
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.roundRect(fx - 10.5, ey - 3, 9, 5.5, 1.5); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(fx + 1.5, ey - 3, 9, 5.5, 1.5); ctx.fill(); ctx.stroke();
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = ink;
        } else if (isBlink) {
            ctx.strokeStyle = isCat ? ink : "#FFFFFF";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(fx - 7, ey); ctx.lineTo(fx - 3.5, ey);
            ctx.moveTo(fx + 3.5, ey); ctx.lineTo(fx + 7, ey);
            ctx.stroke();
            ctx.strokeStyle = ink;
        } else {
            // 小猫是乌黑圆豆眼配白高光；炭黑小狗是明亮纯白圆眼配水灵高光！
            if (isCat) {
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.arc(fx - 5.2, ey, 2.3, 0, Math.PI * 2);
                ctx.arc(fx + 5.2, ey, 2.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.arc(fx - 5.8, ey - 0.7, 0.9, 0, Math.PI * 2);
                ctx.arc(fx + 4.6, ey - 0.7, 0.9, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.arc(fx - 5.2, ey, 2.5, 0, Math.PI * 2);
                ctx.arc(fx + 5.2, ey, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.arc(fx - 4.8, ey + 0.3, 1.2, 0, Math.PI * 2);
                ctx.arc(fx + 5.6, ey + 0.3, 1.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // 精致小鼻头与猫狗 W 嘴
        if (!isCat) {
            // 小狗浅白口吻区 (Muzzle)，让黑狗五官清晰百倍！
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.ellipse(fx, ey + 2.8, 4.2, 2.8, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(fx, ey + 1.5, 1.5, 1.1, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(fx - 2.5, ey + 3.2);
        ctx.quadraticCurveTo(fx - 1.2, ey + 4.5, fx, ey + 2.8);
        ctx.quadraticCurveTo(fx + 1.2, ey + 4.5, fx + 2.5, ey + 3.2);
        ctx.stroke();

        // 🐱 小猫灵魂细节：脸颊左右两侧各 2 根干净利落的水平猫胡须！（一眼就能认出是超萌小猫咪！）
        if (isCat) {
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            // 左胡须
            ctx.moveTo(-16.5, ey - 0.5); ctx.lineTo(-12.5, ey);
            ctx.moveTo(-16.5, ey + 2.5); ctx.lineTo(-12.5, ey + 2);
            // 右胡须
            ctx.moveTo(16.5, ey - 0.5); ctx.lineTo(12.5, ey);
            ctx.moveTo(16.5, ey + 2.5); ctx.lineTo(12.5, ey + 2);
            ctx.stroke();
        }

        // 7. 头顶高定配饰（丝绸蝴蝶结 / 贝雷帽 / 监听耳机 / 天使星环 / 君主王冠）
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink;
        if (of.id === "ribbon") {
            // 戴在左耳旁的Hello Kitty同款立体蝴蝶结
            ctx.fillStyle = isCat ? "#191F28" : "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(-12, headCy - 12); ctx.lineTo(-2, headCy - 7);
            ctx.lineTo(-2, headCy - 12); ctx.lineTo(-12, headCy - 7);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#D1D6DB";
            ctx.beginPath(); ctx.arc(-7, headCy - 9.5, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (of.id === "beret") {
            ctx.fillStyle = "#8B95A1";
            ctx.beginPath(); ctx.ellipse(1, headCy - 11, 10.5, 4, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, headCy - 15); ctx.lineTo(1, headCy - 17); ctx.stroke();
        } else if (of.id === "headset") {
            ctx.strokeStyle = "#4E5968"; ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.arc(0, headCy, 15.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.roundRect(-17.5, headCy - 4, 4.5, 9, 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(13, headCy - 4, 4.5, 9, 2); ctx.fill(); ctx.stroke();
        } else if (of.id === "angel") {
            ctx.strokeStyle = "#8B95A1"; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.ellipse(0, headCy - 16.5, 8.5, 2.2, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = ink;
        } else if (of.id === "crown") {
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(-6, headCy - 10.5); ctx.lineTo(-5, headCy - 18); ctx.lineTo(0, headCy - 14);
            ctx.lineTo(5, headCy - 18); ctx.lineTo(6, headCy - 10.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        ctx.restore();

        // 8. 头顶专属名字标签 & 实时聊天气泡
        ctx.save();
        if (customName) {
            ctx.font = "800 10.5px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = isMine ? "#191F28" : "#8B95A1";
            ctx.fillText(isMine ? `▼ ${customName}` : customName, cx, botY - 46 - hopY);
        }

        if (bubbleText && now < bubbleUntil) {
            ctx.font = "700 11.5px -apple-system, sans-serif";
            const tw = Math.min(220, Math.max(50, ctx.measureText(bubbleText).width + 22));
            const bx = Math.max(8, Math.min(1000 - tw - 8, cx - tw / 2));
            const by = botY - 74 - hopY;

            ctx.fillStyle = isCat ? "#191F28" : "#FFFFFF";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 24, 12);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = isCat ? "#FFFFFF" : "#191F28";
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
        c.width = 112;
        c.height = 60;
        const cCtx = c.getContext("2d");
        drawKoreanChibiPet(cCtx, 12, 18, 30, 36, true, outfitIdx, 0, 0, true, "", false, "", 0);
        drawKoreanChibiPet(cCtx, 64, 18, 30, 36, false, outfitIdx, 0, 0, true, "", false, "", 0);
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
            sub: "踩弹力垫跳上二层踩住开关关闭光栅墙，解救下层伙伴",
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
            sub: "连续借助空中弹力垫跨越深渊，落后时可用小狗的牵引技能拉回同伴",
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
            sub: "利用小猫的悬浮云梯与小狗的二段跳攀登四座浮空岛",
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
    // 🖤🤍 核心5：纯正韩系黑白灰 (Monochrome) 全屏 UI + 0遮挡消息球 + 横屏顺向打字盘
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes cd8Fade { 0% { opacity: 0; } 100% { opacity: 1; } }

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
            width: min(90vw, 360px) !important; background: #191F28 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: cd8Fade 0.16s ease forwards !important; }

        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            background: #F2F4F7 !important; color: #191F28 !important;
            display: none; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: block !important; }

        #st-itt-overlay canvas#cd8-cvs {
            position: absolute !important; inset: 0 !important;
            width: 100% !important; height: 100% !important; display: block !important;
            touch-action: none !important; z-index: 1 !important;
        }

        /* 顶部安全区悬浮栏（仅保留左：退出+章节名 | 右：金币+唯一菜单按钮） */
        #st-itt-overlay .cd8-top-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            top: max(36px, env(safe-area-inset-top, 36px)) !important;
            z-index: 20 !important; display: flex !important; align-items: center !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd8-top-hud { top: 12px !important; left: 20px !important; right: 20px !important; }
        #st-itt-overlay .cd8-top-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd8-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #D1D6DB !important; color: #191F28 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd8-pill.dark {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }
        #st-itt-overlay .cd8-pill:active { transform: scale(0.96) !important; }

        /* 右下角迷你折叠消息球（平时默认缩成 28px 小胶囊，0 遮挡跑图画面！） */
        #st-itt-overlay .cd8-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(68px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 25 !important; width: min(46vw, 195px) !important;
            background: rgba(255, 255, 255, 0.88) !important; backdrop-filter: blur(8px) !important;
            border: 1px solid #D1D6DB !important; border-radius: 14px !important;
            padding: 6px 9px !important; display: flex !important; flex-direction: column !important; gap: 5px !important;
        }
        #st-itt-overlay.is-land .cd8-chat-hud { bottom: 64px !important; right: 20px !important; width: 185px !important; }
        #st-itt-overlay .cd8-chat-hud.collapsed {
            width: auto !important; height: 28px !important; padding: 0 11px !important;
            border-radius: 999px !important; background: rgba(25, 31, 40, 0.82) !important;
            border-color: #191F28 !important; justify-content: center !important;
        }
        #st-itt-overlay .cd8-chat-hud.collapsed .cd8-chat-body { display: none !important; }
        #st-itt-overlay .cd8-chat-hud.collapsed #cd8-toggle-chat span { color: #FFFFFF !important; font-size: 10px !important; }
        #st-itt-overlay .cd8-chat-list {
            max-height: 54px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important;
            font-size: 10px !important; line-height: 1.35 !important;
        }
        #st-itt-overlay .cd8-chat-inp-row { display: flex !important; align-items: center !important; gap: 4px !important; }
        #st-itt-overlay .cd8-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 25px !important;
            background: #F2F4F7 !important; border: 1px solid #D1D6DB !important; border-radius: 999px !important;
            padding: 0 9px !important; font-size: 10.5px !important; color: #191F28 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部黑白灰悬浮手柄 */
        #st-itt-overlay .cd8-bottom-hud {
            position: absolute !important; left: 16px !important; right: 16px !important;
            bottom: max(14px, env(safe-area-inset-bottom, 10px)) !important;
            z-index: 20 !important; display: flex !important; align-items: flex-end !important; justify-content: space-between !important;
            pointer-events: none !important;
        }
        #st-itt-overlay.is-land .cd8-bottom-hud { bottom: 12px !important; left: 20px !important; right: 20px !important; }
        #st-itt-overlay .cd8-bottom-hud > * { pointer-events: auto !important; }

        #st-itt-overlay .cd8-pad-group { display: flex !important; align-items: center !important; gap: 10px !important; }
        #st-itt-overlay .cd8-key {
            width: 56px !important; height: 50px !important; border-radius: 16px !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(8px) !important;
            border: 1.5px solid #D1D6DB !important; color: #191F28 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd8-key:active, #st-itt-overlay .cd8-key.held {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important; transform: scale(0.94) !important;
        }
        #st-itt-overlay .cd8-key.skill {
            background: #333D4B !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }

        /* 居中安全区圆角大弹窗（上下留白，绝不遮挡返回键！） */
        #st-itt-overlay .cd8-modal-backdrop {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(25, 31, 40, 0.38) !important; backdrop-filter: blur(5px) !important;
            padding: max(56px, env(safe-area-inset-top, 56px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
        }
        #st-itt-overlay.is-land .cd8-modal-backdrop { padding: 16px 28px !important; }
        #st-itt-overlay .cd8-modal-backdrop.open { display: flex !important; }

        #st-itt-overlay .cd8-modal-sheet {
            width: min(100%, 540px) !important; max-height: 100% !important;
            background: #FFFFFF !important; border: 1.5px solid #E5E8EB !important;
            border-radius: 24px !important; padding: 18px 20px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
            overflow-y: auto !important;
        }

        /* 横屏顺向免歪头快捷打字盘 */
        #cd8-land-kb-modal {
            position: absolute !important; left: 50% !important; bottom: 14px !important;
            transform: translateX(-50%) !important; z-index: 80 !important;
            width: min(92%, 520px) !important; background: rgba(255, 255, 255, 0.97) !important;
            backdrop-filter: blur(12px) !important; border: 1.5px solid #D1D6DB !important;
            border-radius: 20px !important; padding: 12px 14px !important;
            display: none; flex-direction: column !important; gap: 8px !important;
        }
        #cd8-land-kb-modal.open { display: flex !important; }
        .cd8-phrase-grid { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
        .cd8-phrase-chip {
            height: 30px !important; background: #F2F4F7 !important; border: 1px solid #E5E8EB !important;
            border-radius: 8px !important; color: #191F28 !important; font-size: 11px !important; font-weight: 700 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
            white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; padding: 0 6px !important;
        }
        .cd8-phrase-chip:active { background: #191F28 !important; color: #FFFFFF !important; }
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
    // ⚙️ 核心6：韩国黑白灰几何建筑场景渲染 + 2D 合作物理与联机引擎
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
        const petDisplayName = s.myRole === "P1" ? (s.catName || "年糕") : (s.dogName || "煤球");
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
        const listEl = doc.getElementById("cd8-chat-list");
        if (!listEl) return;
        const s = loadSave();
        const recent = (s.chatMsgs || []).slice(-6);
        listEl.innerHTML = recent.map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:10px;">${m.text}</div>`;
            return `
                <div style="color:#191F28;word-break:break-all;">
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
                clientId: "sumoul_cd8_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
            showToast(`${s.catName}技能：已唤出悬浮云梯`);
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
        const cvs = doc.getElementById("cd8-cvs");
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
            showToast("通关成功 (+150 金币)，即将进入下一章");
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
        // 🎬 纯正韩系黑白灰 (Monochrome) 建筑美学全景全貌渲染 (1000 × 540)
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

        const padX = 12, padY = 50;
        const fitScale = Math.min((cssW - padX * 2) / WORLD_W, (cssH - padY * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        // 1. 纯白圆角建筑画板 + 远景极简冷云灰圆拱剪影
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#D1D6DB";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 24);
        ctx.fill(); ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 24);
        ctx.clip();

        ctx.fillStyle = "#F7F8FA";
        ctx.beginPath();
        ctx.arc(240, 560, 260, Math.PI, 0);
        ctx.arc(700, 560, 320, Math.PI, 0);
        ctx.fill();

        const cloudShift = (now / 65) % 1100;
        const drawMonoCloud = (cx, cy, s) => {
            ctx.fillStyle = "#F2F4F7";
            ctx.beginPath();
            ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
            ctx.arc(cx + 16 * s, cy - 4 * s, 22 * s, 0, Math.PI * 2);
            ctx.arc(cx + 34 * s, cy, 16 * s, 0, Math.PI * 2);
            ctx.fill();
        };
        drawMonoCloud((cloudShift + 120) % 1100 - 50, 85, 1.1);
        drawMonoCloud((cloudShift + 560) % 1100 - 50, 125, 0.85);
        drawMonoCloud((cloudShift + 880) % 1100 - 50, 70, 0.95);
        ctx.restore();

        ctx.fillStyle = "#8B95A1";
        ctx.font = "700 13px -apple-system, sans-serif";
        ctx.fillText(activeLevel.sub, 30, 36);

        // 2. 终点黑白双层圣殿拱门
        const g = activeLevel.goal;
        ctx.fillStyle = (p1.atGoal && p2.atGoal) ? "#E5E8EB" : "#F2F4F7";
        ctx.strokeStyle = "#191F28";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(g.x, g.y, g.w, g.h, [30, 30, 8, 8]);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = (p1.atGoal || p2.atGoal) ? "#191F28" : "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(g.x + 10, g.y + 14, g.w - 20, g.h - 14, [20, 20, 4, 4]);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#191F28";
        ctx.font = "800 10.5px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GOAL", g.x + g.w / 2, g.y - 7);
        ctx.fillStyle = (p1.atGoal || p2.atGoal) ? "#FFFFFF" : "#191F28";
        ctx.fillText(`${(p1.atGoal ? 1 : 0) + (p2.atGoal ? 1 : 0)}/2`, g.x + g.w / 2, g.y + g.h / 2 + 8);
        ctx.textAlign = "left";

        // 3. 双层立体黑白灰积木平台（下层银灰阴影厚度 + 上层纯白盖板 + 炭黑描边）
        activeLevel.platforms.forEach((pl) => {
            ctx.fillStyle = "#D1D6DB";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 12);
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, Math.min(14, pl.h), [12, 12, 4, 4]);
            ctx.fill(); ctx.stroke();
        });

        // 4. 弹力跳垫 (深炭黑高反差跳板)
        (activeLevel.trampolines || []).forEach((tr) => {
            ctx.fillStyle = "#191F28";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 6);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(tr.x + 14, tr.y + 5, tr.w - 28, 3);
        });

        // 5. 移动升降浮台
        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = "#333D4B";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(mv.curX, mv.curY, mv.w, mv.h, 8);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.roundRect(mv.curX + mv.w / 2 - 14, mv.curY + 6, 28, 4, 2);
            ctx.fill();
        });

        // 6. 重力按钮踏板
        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#191F28" : "#B0B8C1";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2;
            const bh = btn.pressed ? 4 : btn.h;
            ctx.beginPath();
            ctx.roundRect(btn.x, btn.y + (btn.h - bh), btn.w, bh, 4);
            ctx.fill(); ctx.stroke();
        });

        // 7. 光栅封锁墙
        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "rgba(25, 31, 40, 0.78)";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
        });

        // 8. 银白几何五角星收集物
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const fy = it.y + Math.sin(now / 210) * 3.5;
            ctx.save();
            ctx.translate(it.x, fy);
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(3.2, -3.2); ctx.lineTo(10, -2.5); ctx.lineTo(4.5, 2.2);
            ctx.lineTo(6.2, 9); ctx.lineTo(0, 5.2); ctx.lineTo(-6.2, 9); ctx.lineTo(-4.5, 2.2);
            ctx.lineTo(-10, -2.5); ctx.lineTo(-3.2, -3.2); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });

        // 9. 小猫唤出的悬浮云梯 & 双宠共生牵引丝线
        if (catCloudBridge) {
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#191F28";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h, 99);
            ctx.fill(); ctx.stroke();
        }

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.max(p1.y, p2.y) + 26, p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherTimer > 0 ? "#191F28" : "rgba(139, 149, 161, 0.45)";
        ctx.lineWidth = tetherTimer > 0 ? 3 : 1.6;
        ctx.setLineDash(tetherTimer > 0 ? [] : [6, 5]);
        ctx.stroke();
        ctx.restore();
        if (tetherTimer > 0) tetherTimer--;

        // 10. 绘制正统三丽鸥黄金 2 头身「纯白年糕猫 (P1)」与「炭黑煤球犬 (P2)」！
        drawKoreanChibiPet(ctx, p1.x, p1.y, p1.w, p1.h, true, save.outfitIdx || 0, p1.vx, p1.vy, p1.grounded, save.catName || "年糕", role === "P1", p1.bubbleText, p1.bubbleUntil);
        drawKoreanChibiPet(ctx, p2.x, p2.y, p2.w, p2.h, false, save.outfitIdx || 0, p2.vx, p2.vy, p2.grounded, save.dogName || "煤球", role === "P2", p2.bubbleText, p2.bubbleUntil);

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(renderLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心7：居中安全区菜单 + 自由取名 + 0遮挡消息胶囊 + 横屏顺向打字盘
    // ══════════════════════════════════════════════════════════════════════════
    function refreshHudText() {
        const s = loadSave();
        syncFullscreenViewport();

        const lvEl = doc.getElementById("cd8-lv-title");
        const coinEl = doc.getElementById("cd8-coin-txt");
        const roleEl = doc.getElementById("cd8-role-txt");
        const skillEl = doc.getElementById("cd8-skill-txt");

        if (lvEl && activeLevel) lvEl.textContent = activeLevel.name;
        if (coinEl) coinEl.textContent = s.coins || 0;
        if (roleEl) {
            roleEl.textContent = s.myRole === "P1"
                ? `操控: ${s.catName || "年糕"} (切${s.dogName || "煤球"})`
                : `操控: ${s.dogName || "煤球"} (切${s.catName || "年糕"})`;
        }
        if (skillEl) skillEl.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    function openAllInOneMenu(defaultTab = "hub") {
        const backdrop = doc.getElementById("cd8-modal-backdrop");
        const sheet = doc.getElementById("cd8-modal-sheet");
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
                    <div data-buyidx="${idx}" style="background:${eq ? "#191F28" : "#F2F4F7"};color:${eq ? "#FFFFFF" : "#191F28"};border:1px solid #D1D6DB;border-radius:16px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="background:#FFFFFF;border:1px solid #D1D6DB;border-radius:12px;padding:4px 6px;flex-shrink:0;">
                                <img src="${pvUrl}" style="width:82px;height:45px;object-fit:contain;display:block;" />
                            </div>
                            <div>
                                <div style="font-size:12.5px;font-weight:800;">${it.name}</div>
                                <div style="font-size:10px;opacity:0.78;margin-top:2px;">${it.desc}</div>
                            </div>
                        </div>
                        <span class="cd8-pill ${eq ? "" : "dark"}" style="flex-shrink:0;">${eq ? "穿戴中" : (owned ? "换上" : `${it.price} 金币`)}</span>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E5E8EB;padding-bottom:10px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="cd8-pill" id="cd8-back-hub">${SVG.back}<span>返回菜单</span></span>
                        <span style="font-size:14px;font-weight:800;">黑白高定配饰店</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span class="cd8-pill" id="cd8-free-coin">+100金币</span>
                        <span class="cd8-pill dark">${SVG.coin}<span>${s.coins}</span></span>
                    </div>
                </div>

                <div style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <img src="${curPreviewUrl}" style="width:110px;height:60px;object-fit:contain;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:12px;padding:4px 8px;" />
                        <div>
                            <div style="font-size:12.5px;font-weight:800;color:#191F28;">${s.catName} & ${s.dogName}</div>
                            <div style="font-size:10.5px;color:#4E5968;margin-top:2px;">当前装扮：${curOutfitName}</div>
                        </div>
                    </div>
                    <span class="cd8-pill" id="cd8-close-top">关闭 ✕</span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${shopCards}</div>
            `;
            backdrop.classList.add("open");

            doc.getElementById("cd8-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd8-close-top").onclick = () => backdrop.classList.remove("open");
            doc.getElementById("cd8-free-coin").onclick = () => {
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
                    <div data-picklv="${idx}" style="background:${isCur ? "#191F28" : "#F2F4F7"};color:${isCur ? "#FFFFFF" : "#191F28"};border:1px solid #D1D6DB;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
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
                    <div style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                        <div style="width:34px;height:34px;border-radius:10px;background:#FFFFFF;border:1px solid #D1D6DB;display:flex;align-items:center;justify-content:center;">
                            ${unlocked ? SVG.star : SVG.lock}
                        </div>
                        <div>
                            <div style="font-size:12px;font-weight:800;">${item.name}</div>
                            <div style="font-size:10px;color:#4E5968;margin-top:2px;">${item.desc}</div>
                        </div>
                    </div>
                `;
            }).join("");

            sheet.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E5E8EB;padding-bottom:10px;">
                    <span class="cd8-pill" id="cd8-back-hub">${SVG.back}<span>返回菜单</span></span>
                    <span style="font-size:13.5px;font-weight:800;">章节选关 & 图鉴 (${starCount}/10)</span>
                    <span class="cd8-pill dark" id="cd8-close-codex">关闭 ✕</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${lvHtml}</div>
                <div style="font-size:12px;font-weight:800;color:#4E5968;margin-top:4px;">同行纪念图鉴</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">${codexHtml}</div>
            `;
            backdrop.classList.add("open");
            doc.getElementById("cd8-back-hub").onclick = () => openAllInOneMenu("hub");
            doc.getElementById("cd8-close-codex").onclick = () => backdrop.classList.remove("open");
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
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E5E8EB;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;">猫犬同行 · 菜单与角色取名</span>
                <span class="cd8-pill dark" id="cd8-close-modal">返回游戏 ✕</span>
            </div>

            <div style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <img src="${curPv}" style="width:104px;height:56px;object-fit:contain;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:12px;padding:4px 6px;flex-shrink:0;" />
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#191F28;min-width:54px;">小猫名字</span>
                            <input type="text" id="cd8-inp-catname" value="${(s.catName || "年糕").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#191F28;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;color:#191F28;min-width:54px;">小狗名字</span>
                            <input type="text" id="cd8-inp-dogname" value="${(s.dogName || "煤球").replace(/"/g, "&quot;")}" maxlength="10" style="flex:1;height:28px;background:#FFFFFF;border:1px solid #D1D6DB;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;color:#191F28;outline:none;user-select:text;-webkit-user-select:text;" />
                        </div>
                    </div>
                    <span class="cd8-pill dark" id="cd8-save-names" style="height:32px!important;flex-shrink:0;">保存名字</span>
                </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                <div id="cd8-m-shop" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">黑白配饰商店</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">当前金币: ${s.coins} · 8套试穿预览</div>
                </div>
                <div id="cd8-m-codex" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">10大章节 & 图鉴</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">自由选关 · 查看星光收集品</div>
                </div>
                <div id="cd8-m-orient" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">切换横屏 / 竖屏</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">当前: ${s.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div id="cd8-m-room" style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:16px;padding:14px;cursor:pointer;">
                    <div style="font-size:13px;font-weight:800;">联机房间 (#${s.roomCode})</div>
                    <div style="font-size:10.5px;color:#4E5968;margin-top:3px;">${friendOnline ? "已连线同屏中" : "点击修改 4 位房间号"}</div>
                </div>
            </div>

            <button type="button" id="cd8-bot-close" style="height:38px;width:100%;background:#191F28;color:#FFFFFF;border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;margin-top:2px;">
                返回游戏画面
            </button>
        `;
        backdrop.classList.add("open");

        doc.getElementById("cd8-close-modal").onclick = () => backdrop.classList.remove("open");
        doc.getElementById("cd8-bot-close").onclick = () => backdrop.classList.remove("open");

        doc.getElementById("cd8-save-names").onclick = () => {
            const cn = (doc.getElementById("cd8-inp-catname")?.value || "年糕").trim() || "年糕";
            const dn = (doc.getElementById("cd8-inp-dogname")?.value || "煤球").trim() || "煤球";
            const cur = loadSave();
            cur.catName = cn; cur.dogName = dn;
            saveGame(cur);
            publish({ type: "RENAME", catName: cn, dogName: dn });
            refreshHudText();
            showToast(`已保存名字：小猫「${cn}」& 小狗「${dn}」`);
        };

        doc.getElementById("cd8-m-shop").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd8-m-codex").onclick = () => openAllInOneMenu("codex");
        doc.getElementById("cd8-m-orient").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            backdrop.classList.remove("open");
            refreshHudText();
        };
        doc.getElementById("cd8-m-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", s.roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                backdrop.classList.remove("open");
                showToast(`已切换至房间 #${r.trim()}`);
            }
        };
    }

    const QUICK_PHRASES = [
        "踩住开关别动", "放技能拉我一下", "快架个云梯", "终点门汇合！",
        "等我一下马上到", "先去吃上面星星", "你走上面我走下", "跳上弹力垫！",
        "哈哈哈太笨了", "默契满分！", "救命掉下去了", "跟着我走"
    ];

    function renderApp() {
        const s = loadSave();
        if (!activeLevel) initLevel(s.levelIdx || 0, false);

        overlay.innerHTML = `
            <canvas id="cd8-cvs"></canvas>

            <div class="cd8-top-hud">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd8-pill" id="cd8-btn-exit">${SVG.back}<span>退出</span></span>
                    <span id="cd8-lv-title" style="font-size:12.5px;font-weight:800;color:#191F28;">${activeLevel.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd8-pill" id="cd8-btn-shop-quick">${SVG.coin}<span id="cd8-coin-txt">${s.coins}</span></span>
                    <span class="cd8-pill dark" id="cd8-btn-menu">${SVG.menu}<span>菜单</span></span>
                </div>
            </div>

            <!-- 右下角默认收起的迷你消息胶囊 (0遮挡跑图视野！) -->
            <div class="cd8-chat-hud collapsed" id="cd8-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="cd8-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:800;">
                        ${SVG.chat}<span id="cd8-chat-fold-txt">发话</span>
                    </span>
                </div>
                <div class="cd8-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="cd8-chat-list" id="cd8-chat-list"></div>
                    <div class="cd8-chat-inp-row">
                        <input type="text" class="cd8-chat-inp" id="cd8-chat-inp" placeholder="发消息飘在头顶…" />
                        <span class="cd8-pill dark" id="cd8-chat-send" style="height:25px!important;padding:0 8px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <!-- 横屏顺向免歪头快捷打字盘 -->
            <div id="cd8-land-kb-modal">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:12px;font-weight:800;">点击短语秒发头顶气泡</span>
                    <span class="cd8-pill" id="cd8-kb-close" style="height:26px!important;">关闭 ✕</span>
                </div>
                <div class="cd8-phrase-grid">
                    ${QUICK_PHRASES.map((p) => `<div class="cd8-phrase-chip" data-cphrase="${p}">${p}</div>`).join("")}
                </div>
            </div>

            <div class="cd8-bottom-hud">
                <div class="cd8-pad-group">
                    <div class="cd8-key" id="cd8-k-left">${SVG.arrLeft}</div>
                    <div class="cd8-key" id="cd8-k-right">${SVG.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd8-pill dark" id="cd8-btn-role" style="height:30px!important;font-size:11px!important;">
                        ${SVG.swap}<span id="cd8-role-txt">操控: ${s.catName} (切${s.dogName})</span>
                    </span>
                    <span id="cd8-btn-reset" style="font-size:10px;font-weight:700;color:#4E5968;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="cd8-pad-group">
                    <div class="cd8-key skill" id="cd8-k-skill">
                        ${SVG.spark}
                        <span id="cd8-skill-txt" style="font-size:9.5px;font-weight:700;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd8-key" id="cd8-k-jump">
                        ${SVG.arrUp}
                        <span id="cd8-skill-jump" style="font-size:9.5px;font-weight:700;">跳跃</span>
                    </div>
                </div>
            </div>

            <div class="cd8-modal-backdrop" id="cd8-modal-backdrop">
                <div class="cd8-modal-sheet" id="cd8-modal-sheet"></div>
            </div>
        `;

        refreshHudText();
        refreshMiniChatLogUI();

        doc.getElementById("cd8-btn-exit").onclick = () => {
            overlay.classList.remove("open");
            overlay.style.display = "none";
        };
        doc.getElementById("cd8-btn-menu").onclick = () => openAllInOneMenu("hub");
        doc.getElementById("cd8-btn-shop-quick").onclick = () => openAllInOneMenu("shop");
        doc.getElementById("cd8-btn-reset").onclick = () => initLevel(curLevelIdx, true);

        doc.getElementById("cd8-modal-backdrop").onclick = (e) => {
            if (e.target.id === "cd8-modal-backdrop") e.currentTarget.classList.remove("open");
        };

        doc.getElementById("cd8-btn-role").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            refreshHudText();
        };

        const chatHud = doc.getElementById("cd8-chat-hud");
        const kbModal = doc.getElementById("cd8-land-kb-modal");
        doc.getElementById("cd8-toggle-chat").onclick = () => {
            if (overlay.classList.contains("is-land")) {
                kbModal.classList.toggle("open");
            } else {
                chatHud.classList.toggle("collapsed");
            }
        };
        doc.getElementById("cd8-kb-close").onclick = () => kbModal.classList.remove("open");
        kbModal.querySelectorAll("[data-cphrase]").forEach((ch) => {
            ch.onclick = () => {
                sendChatMessage(ch.getAttribute("data-cphrase"));
                kbModal.classList.remove("open");
            };
        });

        const chatInp = doc.getElementById("cd8-chat-inp");
        const triggerChatSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
            chatHud.classList.add("collapsed");
        };
        doc.getElementById("cd8-chat-send").onclick = triggerChatSend;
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
        bindHold("cd8-k-left", "left");
        bindHold("cd8-k-right", "right");

        const jBtn = doc.getElementById("cd8-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd8-k-skill");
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
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#191F28" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5"/><path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444c0-1.061-.162-2.2-.493-3.309m-9.243-6.082A8.801 8.801 0 0 1 12 5c.78 0 1.5.108 2.161.306"/></svg>`;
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
