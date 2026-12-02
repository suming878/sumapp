// ==========================================================================
// 🤍🧩 【Sumoul 独立联机大作：《双人同行 v3.0：猫犬奇缘》(全景全貌0拉伸 · 0 Emoji全高定SVG · 线条小狗&猫猫插画精灵 · 局内头顶气泡聊天)】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_itt_v3";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_cditt3_room_";
    const MY_CLIENT_ID = "cd3_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtIttMqtt) { try { win.__smtIttMqtt.end(true); } catch (e) {} }
    if (win.__smtIttLoop) cancelAnimationFrame(win.__smtIttLoop);
    if (win.__smtIttMountTimer) clearInterval(win.__smtIttMountTimer);
    if (win.__smtIttHbTimer) clearInterval(win.__smtIttHbTimer);
    ["st-itt-css", "st-itt-overlay", "st-itt-toast", "ab-app-itt"].forEach((id) => {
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
    // ✒️ 核心1：100% 零 Emoji！韩国 Toss / Kakao 高定 1.7px 极细线性 SVG 图标库
    // ══════════════════════════════════════════════════════════════════════════
    const SVG_ICONS = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        rotate: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/></svg>`,
        map: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
        hanger: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7a2 2 0 1 0-2-2"/><path d="m3.5 17 8.5-7 8.5 7a1.5 1.5 0 0 1-1 2.6H4.5a1.5 1.5 0 0 1-1-2.6Z"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
        link: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        reset: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        arrLeft: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        arrRight: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        arrUp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
        spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        star: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 核心2：韩国「线条小狗 (Maltese) × 甜酷小猫」纯矢量 SVG 插画级精灵生成器！
    // 圆润流畅的韩系简笔线条美学，彻底告别上一版生硬难看的方盒几何图形！
    // ══════════════════════════════════════════════════════════════════════════
    const PET_SKINS = [
        { id: "classic",  name: "原味奶盐",   desc: "经典煤球小黑猫 × 线条マルチーズ小白狗" },
        { id: "headset",  name: "首尔音乐家", desc: "佩戴银白头戴式蓝牙耳机" },
        { id: "scarf",    name: "初雪红围巾", desc: "系着韩系温暖针织红围巾" },
        { id: "beret",    name: "弘大画家帽", desc: "斜戴奶油卡其色画家贝雷帽" },
        { id: "angel",    name: "纯白小羽翼", desc: "背后长出灵动小天使翅膀" },
        { id: "ribbon",   name: "芭蕾蝴蝶结", desc: "头顶雾粉丝绸蝴蝶结发饰" },
        { id: "crown",    name: "星光小王冠", desc: "佩戴流光金迷你王冠" },
        { id: "glasses",  name: "圣水洞潮宠", desc: "极简窄框墨镜冷都风" }
    ];

    const CODEX_LIST = [
        { id: "c1", name: "初遇乐章",   desc: "第 01 关纪念：第一次合作为彼此升起桥梁", req: 1 },
        { id: "c2", name: "光栅密钥",   desc: "第 02 关纪念：跨越激光封锁线的默契配合", req: 2 },
        { id: "c3", name: "云端漫步",   desc: "第 03 关纪念：踩着猫爪云梯登顶高空浮岛", req: 3 },
        { id: "c4", name: "双子钟声",   desc: "第 04 关纪念：分头行动后在中央塔顶重逢", req: 4 },
        { id: "c5", name: "跃动引力",   desc: "第 05 关纪念：连续飞跃深渊弹力矩阵",     req: 5 },
        { id: "c6", name: "破晓回廊",   desc: "第 06 关纪念：双重激光门的完美交替解谜", req: 6 },
        { id: "c7", name: "浮空阶梯",   desc: "第 07 关纪念：零失误空中架桥接力",       req: 7 },
        { id: "c8", name: "同行护送",   desc: "第 08 关纪念：下层控制浮台护送伙伴过关", req: 8 },
        { id: "c9", name: "星辰之巅",   desc: "第 09 关纪念：携手攀上最高处的星辰高塔", req: 9 },
        { id: "c10",name: "共生契约",   desc: "第 10 关终极收藏：双人同行全部章节圆满通关", req: 10 }
    ];

    const spriteImgCache = {};

    function getPetIllustrationSprite(isCat, skinId = "classic", isBlinking = false) {
        const key = `${isCat ? "cat" : "dog"}_${skinId}_${isBlinking ? 1 : 0}`;
        if (spriteImgCache[key]) return spriteImgCache[key];

        // 精绘 80×84 韩国线条小狗 (Maltese) 与 甜酷小猫 (Kitty) 纯正简笔插画矢量图
        let accSvg = "";
        if (skinId === "scarf") {
            accSvg = `<path d="M22 52 Q40 58 58 52 L56 60 Q40 65 24 60 Z" fill="#E05A6B" stroke="#262C36" stroke-width="2.4" stroke-linejoin="round"/><path d="M46 55 L52 70 L43 70 L41 56 Z" fill="#E05A6B" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/>`;
        } else if (skinId === "headset") {
            accSvg = `<path d="M18 34 A22 22 0 0 1 62 34" fill="none" stroke="#525C6B" stroke-width="3.5" stroke-linecap="round"/><rect x="13" y="28" width="7" height="14" rx="3.5" fill="#E2E6EE" stroke="#262C36" stroke-width="2.2"/><rect x="60" y="28" width="7" height="14" rx="3.5" fill="#E2E6EE" stroke="#262C36" stroke-width="2.2"/>`;
        } else if (skinId === "beret") {
            accSvg = `<ellipse cx="42" cy="14" rx="18" ry="7" transform="rotate(-10 42 14)" fill="#D9C3B0" stroke="#262C36" stroke-width="2.4"/><path d="M40 7 L42 3" stroke="#262C36" stroke-width="2.4" stroke-linecap="round"/>`;
        } else if (skinId === "ribbon") {
            accSvg = `<path d="M32 12 L48 20 L48 12 L32 20 Z" fill="#F498AD" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/><circle cx="40" cy="16" r="3" fill="#FFFFFF" stroke="#262C36" stroke-width="2"/>`;
        } else if (skinId === "crown") {
            accSvg = `<path d="M30 16 L32 5 L40 11 L48 5 L50 16 Z" fill="#FAD96B" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/>`;
        } else if (skinId === "glasses") {
            accSvg = `<rect x="24" y="31" width="13" height="7" rx="2" fill="#262C36"/><rect x="43" y="31" width="13" height="7" rx="2" fill="#262C36"/><line x1="37" y1="34" x2="43" y2="34" stroke="#262C36" stroke-width="2.2"/>`;
        }

        const wingsSvg = skinId === "angel"
            ? `<path d="M18 46 C4 38, 2 54, 16 58 Z" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/><path d="M62 46 C76 38, 78 54, 64 58 Z" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/>`
            : "";

        let petBodySvg = "";
        if (isCat) {
            // 🐱 P1：韩系甜酷小黑猫（圆润糯米脸蛋 + 饱满三角猫耳 + 琥珀圆眼 + 优雅翘尾）
            const eyeMarkup = isBlinking
                ? `<path d="M27 36 Q31 39 35 36" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/><path d="M45 36 Q49 39 53 36" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>`
                : `<circle cx="31" cy="35" r="3.6" fill="#FAD96B"/><circle cx="30" cy="34" r="1.3" fill="#FFFFFF"/><circle cx="49" cy="35" r="3.6" fill="#FAD96B"/><circle cx="48" cy="34" r="1.3" fill="#FFFFFF"/>`;

            petBodySvg = `
                ${wingsSvg}
                <!-- 优雅弯曲猫尾 -->
                <path d="M22 66 C8 64, 8 44, 16 42" fill="none" stroke="#2E3440" stroke-width="6" stroke-linecap="round"/>
                <!-- 圆滚滚猫猫身体与小爪子 -->
                <path d="M23 50 C20 64, 22 74, 30 74 L50 74 C58 74, 60 64, 57 50 Z" fill="#2E3440" stroke="#262C36" stroke-width="2.6" stroke-linejoin="round"/>
                <ellipse cx="32" cy="74" rx="5" ry="3.5" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2"/>
                <ellipse cx="48" cy="74" rx="5" ry="3.5" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2"/>
                <!-- 猫猫头部与软萌猫耳 -->
                <path d="M20 32 L18 13 L33 21 Q40 19 47 21 L62 13 L60 32 C64 42, 58 53, 40 53 C22 53, 16 42, 20 32 Z" fill="#2E3440" stroke="#262C36" stroke-width="2.6" stroke-linejoin="round"/>
                <polygon points="21,27 20,17 29,22" fill="#F4A6B8"/>
                <polygon points="59,27 60,17 51,22" fill="#F4A6B8"/>
                ${eyeMarkup}
                <!-- 粉色小猫鼻与W型猫猫嘴 -->
                <ellipse cx="40" cy="39" rx="2.2" ry="1.6" fill="#F4A6B8"/>
                <path d="M36 42 Q38 44 40 41.5 Q42 44 44 42" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
                <ellipse cx="24" cy="39" rx="3" ry="1.6" fill="#F4A6B8" opacity="0.65"/>
                <ellipse cx="56" cy="39" rx="3" ry="1.6" fill="#F4A6B8" opacity="0.65"/>
                ${accSvg}
            `;
        } else {
            // 🐶 P2：韩国网红「线条小狗 (Maltese)」纯白圆润糯米团子 + 软萌垂耳 + 黑豆眼 + 小粉舌
            const eyeMarkup = isBlinking
                ? `<path d="M28 35 Q31 38 34 35" fill="none" stroke="#262C36" stroke-width="2.4" stroke-linecap="round"/><path d="M46 35 Q49 38 52 35" fill="none" stroke="#262C36" stroke-width="2.4" stroke-linecap="round"/>`
                : `<circle cx="31" cy="35" r="3.2" fill="#262C36"/><circle cx="30" cy="33.8" r="1.1" fill="#FFFFFF"/><circle cx="49" cy="35" r="3.2" fill="#262C36"/><circle cx="48" cy="33.8" r="1.1" fill="#FFFFFF"/>`;

            petBodySvg = `
                ${wingsSvg}
                <!-- 圆绒小狗尾巴 -->
                <circle cx="61" cy="62" r="5.5" fill="#FFFFFF" stroke="#262C36" stroke-width="2.5"/>
                <!-- 糯米团子小狗身体 -->
                <path d="M23 50 C20 64, 22 74, 30 74 L50 74 C58 74, 60 64, 57 50 Z" fill="#FFFFFF" stroke="#262C36" stroke-width="2.6" stroke-linejoin="round"/>
                <!-- 圆滚滚蓬松包子脸 -->
                <path d="M20 34 C18 20, 62 20, 60 34 C64 44, 57 53, 40 53 C23 53, 16 44, 20 34 Z" fill="#FFFFFF" stroke="#262C36" stroke-width="2.6" stroke-linejoin="round"/>
                <!-- 左右软萌下垂小狗耳 -->
                <path d="M21 26 C12 28, 11 43, 18 45 C22 45, 23 36, 22 30 Z" fill="#EAECEF" stroke="#262C36" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M59 26 C68 28, 69 43, 62 45 C58 45, 57 36, 58 30 Z" fill="#EAECEF" stroke="#262C36" stroke-width="2.5" stroke-linejoin="round"/>
                ${eyeMarkup}
                <!-- 黑豆狗鼻子与粉嫩小舌头 -->
                <ellipse cx="40" cy="38.5" rx="2.8" ry="2.2" fill="#262C36"/>
                <path d="M37 42.5 C37 47, 43 47, 43 42.5 Z" fill="#F48CA2" stroke="#262C36" stroke-width="1.6"/>
                <path d="M36 41.5 Q38 43.5 40 41 Q42 43.5 44 41.5" fill="none" stroke="#262C36" stroke-width="2" stroke-linecap="round"/>
                <ellipse cx="24" cy="39" rx="3.2" ry="1.8" fill="#FFA8B8" opacity="0.7"/>
                <ellipse cx="56" cy="39" rx="3.2" ry="1.8" fill="#FFA8B8" opacity="0.7"/>
                ${accSvg}
            `;
        }

        const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 82" width="80" height="82">${petBodySvg}</svg>`;
        const img = new Image();
        img.src = "data:image/svg+xml;utf8," + encodeURIComponent(fullSvg.trim());
        spriteImgCache[key] = img;
        return img;
    }

    // 预加载所有宠物矢量精灵图
    PET_SKINS.forEach((sk) => {
        getPetIllustrationSprite(true, sk.id, false);
        getPetIllustrationSprite(true, sk.id, true);
        getPetIllustrationSprite(false, sk.id, false);
        getPetIllustrationSprite(false, sk.id, true);
    });

    function loadSave() {
        let rCode = "0520", mName = "P1 玩家";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            myName: mName,
            myRole: "P1",
            isLandscape: false,
            skinIdx: 0,
            levelIdx: 0,
            clearedLevels: [0],
            collectedStars: {},
            chatMsgs: [
                { sender: "SYSTEM", text: "轻触底部输入框或快捷短语，消息会直接浮现在角色头顶" }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode) s.roomCode = rCode;
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // 10 大全景合作关卡 (世界尺寸固定为 1000 × 540，在画布中 100% 全貌等比展示，绝不拉伸或裁切！)
    const LEVELS = [
        {
            name: "01 · 屋顶初遇",
            sub: "一人踩住左侧重力开关升起中央桥梁，共同抵达右侧终点门",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 880, y: 184, w: 60, h: 76 },
            items: [{ x: 420, y: 360, type: "star" }, { x: 640, y: 210, type: "star" }],
            platforms: [{ x: 0, y: 450, w: 310, h: 90 }, { x: 530, y: 450, w: 470, h: 90 }, { x: 700, y: 260, w: 260, h: 20 }],
            trampolines: [{ x: 580, y: 436, w: 64, h: 14, power: -13.8 }],
            buttons: [{ id: "b1", x: 210, y: 440, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 320, y: 515, w: 200, h: 18, offX: 320, offY: 515, onX: 320, onY: 450, curX: 320, curY: 515 }],
            lasers: []
        },
        {
            name: "02 · 光栅封锁",
            sub: "借助弹力垫跳上二层踩住开关关闭激光墙，解救下层伙伴",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 880, y: 374, w: 60, h: 76 },
            items: [{ x: 330, y: 170, type: "star" }, { x: 720, y: 390, type: "star" }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 220, y: 230, w: 380, h: 20 }],
            trampolines: [{ x: 130, y: 436, w: 64, h: 14, power: -14.2 }],
            buttons: [{ id: "b1", x: 480, y: 220, w: 50, h: 10, targetId: "l1" }],
            movers: [],
            lasers: [{ id: "l1", x: 560, y: 250, w: 10, h: 200, activeWhenUnpressed: true }]
        },
        {
            name: "03 · 云端阶梯",
            sub: "小猫按技能键可生成悬浮云梯，两人交替踩开关升起双升降台",
            spawnP1: { x: 60, y: 390 }, spawnP2: { x: 120, y: 390 },
            goal: { x: 860, y: 94, w: 60, h: 76 },
            items: [{ x: 460, y: 270, type: "star" }, { x: 760, y: 110, type: "star" }],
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
            items: [{ x: 100, y: 260, type: "star" }, { x: 880, y: 260, type: "star" }],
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
            items: [{ x: 340, y: 180, type: "star" }, { x: 600, y: 140, type: "star" }],
            platforms: [{ x: 0, y: 370, w: 200, h: 170 }, { x: 280, y: 430, w: 120, h: 20 }, { x: 520, y: 380, w: 120, h: 20 }, { x: 760, y: 220, w: 240, h: 20 }],
            trampolines: [{ x: 310, y: 416, w: 64, h: 14, power: -14.5 }, { x: 550, y: 366, w: 64, h: 14, power: -15.2 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "06 · 破晓回廊",
            sub: "两道光栅交替封锁，上下双层配合开启通路",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 880, y: 374, w: 60, h: 76 },
            items: [{ x: 460, y: 390, type: "star" }, { x: 680, y: 200, type: "star" }],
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
            items: [{ x: 350, y: 310, type: "star" }, { x: 620, y: 190, type: "star" }],
            platforms: [{ x: 0, y: 450, w: 240, h: 90 }, { x: 300, y: 360, w: 160, h: 20 }, { x: 540, y: 250, w: 160, h: 20 }, { x: 760, y: 150, w: 220, h: 20 }],
            trampolines: [], buttons: [], movers: [], lasers: []
        },
        {
            name: "08 · 同行护送",
            sub: "下层伙伴踩住中央开关升起长桥，护送上层伙伴通行",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 100, y: 390 },
            goal: { x: 880, y: 134, w: 60, h: 76 },
            items: [{ x: 500, y: 150, type: "star" }, { x: 500, y: 390, type: "star" }],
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
            items: [{ x: 200, y: 290, type: "star" }, { x: 780, y: 200, type: "star" }],
            platforms: [{ x: 0, y: 450, w: 1000, h: 90 }, { x: 140, y: 340, w: 240, h: 20 }, { x: 620, y: 250, w: 240, h: 20 }, { x: 340, y: 130, w: 300, h: 20 }],
            trampolines: [{ x: 460, y: 436, w: 64, h: 14, power: -13.5 }, { x: 220, y: 326, w: 64, h: 14, power: -14.2 }, { x: 700, y: 236, w: 64, h: 14, power: -14.2 }],
            buttons: [], movers: [], lasers: []
        },
        {
            name: "10 · 终章：共生之门",
            sub: "综合运用云梯、开关、蹦床与牵引，携手踏入终章圣殿",
            spawnP1: { x: 50, y: 390 }, spawnP2: { x: 110, y: 390 },
            goal: { x: 880, y: 84, w: 64, h: 80 },
            items: [{ x: 420, y: 220, type: "star" }, { x: 720, y: 100, type: "star" }],
            platforms: [{ x: 0, y: 450, w: 300, h: 90 }, { x: 360, y: 340, w: 220, h: 20 }, { x: 660, y: 164, w: 320, h: 20 }],
            trampolines: [{ x: 440, y: 326, w: 64, h: 14, power: -15.0 }],
            buttons: [{ id: "b1", x: 200, y: 440, w: 50, h: 10, targetId: "m1" }],
            movers: [{ id: "m1", x: 260, y: 450, w: 90, h: 18, offX: 260, offY: 450, onX: 260, onY: 340, curX: 260, curY: 450 }],
            lasers: []
        }
    ];
    // ══════════════════════════════════════════════════════════════════════════
    // 📱 核心3：全貌 0 拉伸视口 + 0 Emoji 极简白灰 CSS + 局内实时聊天条
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-itt-css";
    st.textContent = `
        @keyframes ittFadeIn { 0% { opacity: 0; } 100% { opacity: 1; } }

        #st-itt-overlay, #st-itt-overlay *, #st-itt-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-itt-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-itt-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(18px, env(safe-area-inset-top, 18px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(92vw, 380px) !important; background: #262C36 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 16px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-itt-toast.show { display: flex !important; animation: ittFadeIn 0.16s ease forwards !important; }

        #st-itt-overlay {
            position: fixed !important; left: 0 !important; top: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #FFFFFF !important; color: #262C36 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-itt-overlay.open { display: flex !important; }

        /* 90° 横屏满屏模式：使用 offsetWidth/offsetHeight 物理对齐，100% 杜绝画面拉伸变形！ */
        @media screen and (orientation: portrait) {
            #st-itt-overlay.landscape-mode {
                width: 100dvh !important;
                height: 100vw !important;
                transform-origin: top left !important;
                transform: rotate(90deg) translateY(-100vw) !important;
            }
        }

        /* 1. 顶部高定线性 SVG 导航栏 */
        #st-itt-overlay .cd3-header {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-bottom: 1px solid #EEF0F4 !important;
            padding: max(32px, env(safe-area-inset-top, 32px)) 14px 8px 14px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; z-index: 25 !important;
        }
        #st-itt-overlay.landscape-mode .cd3-header {
            padding: 8px 18px !important;
        }
        #st-itt-overlay .cd3-pill {
            height: 29px !important; padding: 0 11px !important; border-radius: 999px !important;
            background: #F5F6F9 !important; color: #3B424F !important; border: 1px solid #E5E8EF !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd3-pill.dark {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }
        #st-itt-overlay .cd3-pill:active { opacity: 0.78 !important; }

        /* 2. 中间全景全貌视口 */
        #st-itt-overlay .cd3-stage {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important;
            position: relative !important; background: #F5F6F9 !important; overflow: hidden !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-itt-overlay canvas#cd3-game-cvs {
            display: block !important; width: 100% !important; height: 100% !important;
            touch-action: none !important;
        }

        /* 3. 局内快捷聊天输入栏 (支持打字与一键发送战术短语，消息直接飘在猫狗头顶！) */
        #st-itt-overlay .cd3-chat-strip {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-top: 1px solid #F0F2F6 !important;
            padding: 6px 14px !important; display: flex !important; align-items: center !important; gap: 8px !important; z-index: 25 !important;
        }
        #st-itt-overlay .cd3-chat-inp {
            flex: 1 !important; height: 30px !important; background: #F5F6F9 !important;
            border: 1px solid #E5E8EF !important; border-radius: 999px !important;
            padding: 0 12px !important; font-size: 11.5px !important; color: #262C36 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }
        #st-itt-overlay .cd3-quick-tag {
            height: 26px !important; padding: 0 9px !important; border-radius: 999px !important;
            background: #F5F6F9 !important; border: 1px solid #E5E8EF !important;
            color: #525C6B !important; font-size: 10.5px !important; font-weight: 600 !important;
            display: inline-flex !important; align-items: center !important; cursor: pointer !important; white-space: nowrap !important;
        }
        #st-itt-overlay .cd3-quick-tag:active { background: #262C36 !important; color: #FFFFFF !important; }

        /* 4. 底部极简线性 SVG 手柄区 */
        #st-itt-overlay .cd3-footer {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-top: 1px solid #EEF0F4 !important;
            padding: 8px 16px calc(12px + env(safe-area-inset-bottom, 6px)) 16px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; z-index: 25 !important;
        }
        #st-itt-overlay.landscape-mode .cd3-footer {
            padding: 6px 20px !important;
        }
        #st-itt-overlay .cd3-key-group { display: flex !important; align-items: center !important; gap: 8px !important; }
        #st-itt-overlay .cd3-pad-btn {
            width: 54px !important; height: 48px !important; border-radius: 14px !important;
            background: #F5F6F9 !important; border: 1px solid #DCE1E8 !important; color: #262C36 !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; cursor: pointer !important; touch-action: none !important;
        }
        #st-itt-overlay .cd3-pad-btn:active, #st-itt-overlay .cd3-pad-btn.held {
            background: #262C36 !important; color: #FFFFFF !important; border-color: #262C36 !important; transform: scale(0.95) !important;
        }
        #st-itt-overlay .cd3-pad-btn.skill {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #262C36 !important;
        }

        /* 5. 全屏弹窗（关卡图鉴 / 换装衣橱 / 局内聊天记录抽屉） */
        #st-itt-overlay .cd3-modal {
            position: absolute !important; inset: 0 !important; z-index: 60 !important;
            background: rgba(255, 255, 255, 0.98) !important;
            padding: 16px 18px !important; display: none; flex-direction: column !important; gap: 12px !important;
            overflow-y: auto !important;
        }
        #st-itt-overlay .cd3-modal.open { display: flex !important; }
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心4：100% 全貌无拉伸物理引擎 + 头顶实时聊天气泡 + 双机同步
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false, friendName = "搭档";
    let curLevelIdx = loadSave().levelIdx || 0;
    let activeLevel = null;

    // P1 (甜酷小黑猫) & P2 (韩国线条小白狗)，带头顶聊天气泡 (bubbleText, bubbleUntil)
    let p1 = { x: 60, y: 390, vx: 0, vy: 0, w: 34, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let p2 = { x: 120, y: 390, vx: 0, vy: 0, w: 34, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: "", bubbleUntil: 0 };
    let catCloudBridge = null;
    let tetherTimer = 0;
    let moveInput = { left: false, right: false };
    let clearLock = false;
    let lastNetSync = 0;

    function initLevel(idx, broadcast = false) {
        curLevelIdx = (idx + LEVELS.length) % LEVELS.length;
        const s = loadSave(); s.levelIdx = curLevelIdx; saveGame(s);

        const raw = LEVELS[curLevelIdx];
        activeLevel = JSON.parse(JSON.stringify(raw));
        p1 = { x: raw.spawnP1.x, y: raw.spawnP1.y, vx: 0, vy: 0, w: 34, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: p1.bubbleText, bubbleUntil: p1.bubbleUntil };
        p2 = { x: raw.spawnP2.x, y: raw.spawnP2.y, vx: 0, vy: 0, w: 34, h: 36, grounded: false, jumps: 0, atGoal: false, bubbleText: p2.bubbleText, bubbleUntil: p2.bubbleUntil };
        catCloudBridge = null;
        clearLock = false;
        updateHeaderUI();

        if (broadcast) publish({ type: "CHANGE_LV", levelIdx: curLevelIdx });
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    // 发送局内聊天消息（同时显示在角色头顶气泡 + 聊天抽屉 + 同步给对方手机！）
    function sendInGameChat(rawText) {
        const txt = String(rawText || "").trim();
        if (!txt) return;
        const s = loadSave();
        const myActor = s.myRole === "P1" ? p1 : p2;
        myActor.bubbleText = txt;
        myActor.bubbleUntil = Date.now() + 4500;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", name: s.myName, role: s.myRole, text: txt });
        if (s.chatMsgs.length > 40) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", role: s.myRole, name: s.myName, text: txt });
        renderChatHistoryModalContent();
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
                clientId: "sumoul_cd3_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtIttMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", name: cur.myName, role: cur.myRole, skinIdx: cur.skinIdx, levelIdx: curLevelIdx });
                        updateHeaderUI();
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
                    if (Number.isFinite(data.skinIdx)) { cur.skinIdx = data.skinIdx; saveGame(cur); }

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "P1" ? "P2" : "P1";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", name: cur.myName, role: cur.myRole, skinIdx: cur.skinIdx, levelIdx: curLevelIdx });
                        showToast(`已与好友「${friendName}」连线成功`);
                        updateHeaderUI();
                    } else if (data.type === "ACK") {
                        updateHeaderUI();
                    } else if (data.type === "STATE") {
                        if (cur.myRole === "P1" && data.p2) {
                            p2.x = data.p2.x; p2.y = data.p2.y; p2.vx = data.p2.vx; p2.vy = data.p2.vy;
                        } else if (cur.myRole === "P2" && data.p1) {
                            p1.x = data.p1.x; p1.y = data.p1.y; p1.vx = data.p1.vx; p1.vy = data.p1.vy;
                        }
                        if (data.bridge !== undefined) catCloudBridge = data.bridge;
                    } else if (data.type === "CHAT" && data.text) {
                        const targetActor = data.role === "P1" ? p1 : p2;
                        targetActor.bubbleText = data.text;
                        targetActor.bubbleUntil = Date.now() + 4800;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", name: data.name || friendName, role: data.role, text: data.text });
                        saveGame(cur);
                        renderChatHistoryModalContent();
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
            catCloudBridge = { x: Math.round(p1.x - 36), y: Math.round(p1.y + p1.h + 2), w: 106, h: 14, timer: 480 };
            publish({ type: "STATE", p1, bridge: catCloudBridge });
            showToast("小猫技能：已生成悬浮云梯");
        } else {
            p1.x = p2.x - 28; p1.y = p2.y - 6; p1.vx = 0; p1.vy = -2;
            tetherTimer = 28;
            publish({ type: "PULL_CAT", tx: p1.x, ty: p1.y });
            showToast("小狗技能：已将小猫牵引至身边");
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎬 核心5：100% 零拉伸全景全貌渲染引擎 (Contain Panorama Fit)
    // 使用 offsetWidth / offsetHeight 规避 CSS rotate(90deg) 宽高颠倒导致的拉伸变形，并用 Math.min 保证一眼看清整关全貌！
    // ══════════════════════════════════════════════════════════════════════════
    const WORLD_W = 1000, WORLD_H = 540;

    function drawPanoramaLoop() {
        if (!overlay.classList.contains("open")) {
            win.__smtIttLoop = requestAnimationFrame(drawPanoramaLoop);
            return;
        }
        const cvs = doc.getElementById("cd3-game-cvs");
        if (!cvs || !activeLevel) {
            win.__smtIttLoop = requestAnimationFrame(drawPanoramaLoop);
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

        // 收集星光纪念徽章 (纯矢量五角星绘制，0 Emoji)
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            if (rectHit(p1, { x: it.x - 14, y: it.y - 14, w: 28, h: 28 }) || rectHit(p2, { x: it.x - 14, y: it.y - 14, w: 28, h: 28 })) {
                it.collected = true;
                const cur = loadSave();
                cur.collectedStars = cur.collectedStars || {};
                cur.collectedStars[curLevelIdx] = true;
                saveGame(cur);
                showToast("已收集本关星光纪念物，点亮图鉴");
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
            if (!cur.clearedLevels.includes(curLevelIdx + 1)) cur.clearedLevels.push(curLevelIdx + 1);
            cur.collectedStars[curLevelIdx] = true;
            saveGame(cur);
            showToast(`成功通关 ${activeLevel.name}，即将进入下一关`);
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

        // 🔥 关键修复：使用 parentElement.offsetWidth / offsetHeight 获取未受 CSS 旋转影响的真实布局像素宽高，乘以 dpr 保证超清锐利且 100% 零拉伸！
        const stageEl = cvs.parentElement;
        const dpr = Math.min(2, win.devicePixelRatio || 1);
        const cssW = Math.max(300, stageEl.offsetWidth || 360);
        const cssH = Math.max(200, stageEl.offsetHeight || 260);
        if (cvs.width !== Math.floor(cssW * dpr) || cvs.height !== Math.floor(cssH * dpr)) {
            cvs.width = Math.floor(cssW * dpr);
            cvs.height = Math.floor(cssH * dpr);
        }

        const ctx = cvs.getContext("2d");
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        // 采用 Math.min 全景等比居中缩放：无论横屏还是竖屏，100% 完整看见 1000×540 整个关卡的全貌，绝不变形！
        const pad = 10;
        const fitScale = Math.min((cssW - pad * 2) / WORLD_W, (cssH - pad * 2) / WORLD_H);
        const offsetX = (cssW - WORLD_W * fitScale) / 2;
        const offsetY = (cssH - WORLD_H * fitScale) / 2;

        ctx.translate(offsetX, offsetY);
        ctx.scale(fitScale, fitScale);

        // 1. 绘制关卡纯白圆角画板底面与极细经纬线
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E4E7EE";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(0, 0, WORLD_W, WORLD_H, 18);
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = "#F4F6F9";
        ctx.lineWidth = 1;
        for (let gx = 40; gx < WORLD_W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD_H); ctx.stroke(); }
        for (let gy = 40; gy < WORLD_H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(WORLD_W, gy); ctx.stroke(); }

        ctx.fillStyle = "#8B95A1";
        ctx.font = "600 13px -apple-system, sans-serif";
        ctx.fillText(activeLevel.sub, 28, 34);

        // 2. 绘制终点共生拱门 (纯几何线条，0 Emoji)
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

        // 3. 绘制静态建筑平台
        activeLevel.platforms.forEach((pl) => {
            ctx.fillStyle = "#EAECEF";
            ctx.strokeStyle = "#D2D7E0";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 8);
            ctx.fill(); ctx.stroke();
        });

        // 4. 绘制弹力跳板
        (activeLevel.trampolines || []).forEach((tr) => {
            ctx.fillStyle = "#34C78A";
            ctx.beginPath();
            ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 5);
            ctx.fill();
            ctx.fillStyle = "#8B95A1";
            ctx.font = "700 10px sans-serif";
            ctx.fillText("BOUNCE", tr.x + 10, tr.y - 5);
        });

        // 5. 绘制移动升降梯
        activeLevel.movers.forEach((mv) => {
            ctx.fillStyle = "#3B424F";
            ctx.beginPath();
            ctx.roundRect(mv.curX, mv.curY, mv.w, mv.h, 7);
            ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(mv.curX + mv.w / 2 - 14, mv.curY + 7, 28, 3);
        });

        // 6. 绘制重力踏板开关
        activeLevel.buttons.forEach((btn) => {
            ctx.fillStyle = btn.pressed ? "#34C78A" : "#F59E0B";
            const bh = btn.pressed ? 4 : btn.h;
            ctx.beginPath();
            ctx.roundRect(btn.x, btn.y + (btn.h - bh), btn.w, bh, 3);
            ctx.fill();
            ctx.fillStyle = "#8B95A1";
            ctx.font = "700 10px sans-serif";
            ctx.fillText(btn.pressed ? "ON" : "SWITCH", btn.x + 6, btn.y - 6);
        });

        // 7. 绘制激光封锁线
        activeLevel.lasers.forEach((ls) => {
            if (!ls.active) return;
            ctx.fillStyle = "rgba(224, 90, 107, 0.85)";
            ctx.fillRect(ls.x, ls.y, ls.w, ls.h);
        });

        // 8. 绘制纯矢量几何星光收集物 (0 Emoji！)
        (activeLevel.items || []).forEach((it) => {
            if (it.collected) return;
            const fy = it.y + Math.sin(Date.now() / 220) * 4;
            ctx.save();
            ctx.translate(it.x, fy);
            ctx.fillStyle = "#FAD96B";
            ctx.strokeStyle = "#262C36";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(3, -3); ctx.lineTo(10, -3); ctx.lineTo(4, 2);
            ctx.lineTo(6, 9); ctx.lineTo(0, 5); ctx.lineTo(-6, 9); ctx.lineTo(-4, 2);
            ctx.lineTo(-10, -3); ctx.lineTo(-3, -3); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });

        // 9. 绘制小猫释放的悬浮云梯
        if (catCloudBridge) {
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#262C36";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(catCloudBridge.x, catCloudBridge.y, catCloudBridge.w, catCloudBridge.h, 99);
            ctx.fill(); ctx.stroke();
        }

        // 10. 绘制小猫与线条小狗之间的共生引力丝线
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w / 2, p1.y + p1.h / 2);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.max(p1.y, p2.y) + 28, p2.x + p2.w / 2, p2.y + p2.h / 2);
        ctx.strokeStyle = tetherTimer > 0 ? "#34C78A" : "rgba(139, 149, 161, 0.42)";
        ctx.lineWidth = tetherTimer > 0 ? 3 : 1.5;
        ctx.setLineDash(tetherTimer > 0 ? [] : [6, 5]);
        ctx.stroke();
        ctx.restore();
        if (tetherTimer > 0) tetherTimer--;

        // 11. 绘制韩国「甜酷小黑猫 (P1)」与「线条小白狗 (P2)」矢量插画精灵 + 头顶实时聊天气泡！
        const skId = (PET_SKINS[save.skinIdx % PET_SKINS.length] || PET_SKINS[0]).id;
        const nowMs = Date.now();

        const drawActorWithBubble = (act, isCat) => {
            const isBlink = (nowMs + (isCat ? 0 : 800)) % 3400 > 3220;
            const moving = Math.abs(act.vx) > 0.2 && act.grounded;
            const hop = moving ? Math.abs(Math.sin(nowMs / 65)) * 3 : 0;
            const spr = getPetIllustrationSprite(isCat, skId, isBlink);

            if (spr && spr.complete) {
                ctx.drawImage(spr, act.x - 6, act.y - 8 - hop, act.w + 12, act.h + 10);
            }

            const cx = act.x + act.w / 2;
            const isMine = (role === (isCat ? "P1" : "P2"));
            ctx.fillStyle = isMine ? "#262C36" : "#8B95A1";
            ctx.font = "800 10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(isCat ? (isMine ? "▼ CAT (ME)" : "CAT") : (isMine ? "▼ DOG (ME)" : "DOG"), cx, act.y - 12 - hop);

            // 如果该角色刚刚发了局内聊天消息，在头顶绘制韩系极简对话气泡！
            if (act.bubbleText && nowMs < act.bubbleUntil) {
                ctx.font = "700 11.5px -apple-system, sans-serif";
                const tw = Math.min(220, Math.max(48, ctx.measureText(act.bubbleText).width + 20));
                const bx = Math.max(10, Math.min(WORLD_W - tw - 10, cx - tw / 2));
                const by = act.y - 44 - hop;

                ctx.fillStyle = isCat ? "#262C36" : "#FFFFFF";
                ctx.strokeStyle = "#262C36";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.roundRect(bx, by, tw, 24, 12);
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = isCat ? "#FFFFFF" : "#262C36";
                ctx.fillText(act.bubbleText.slice(0, 18), bx + tw / 2, by + 16);
            }
            ctx.textAlign = "left";
        };

        drawActorWithBubble(p1, true);
        drawActorWithBubble(p2, false);

        ctx.restore();
        win.__smtIttLoop = requestAnimationFrame(drawPanoramaLoop);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：全屏 UI 组装、0 Emoji 选关图鉴、换装衣橱与局内聊天记录
    // ══════════════════════════════════════════════════════════════════════════
    function updateHeaderUI() {
        const s = loadSave();
        overlay.classList.toggle("landscape-mode", Boolean(s.isLandscape));

        const lvTitle = doc.getElementById("cd3-lv-title");
        const rotTxt = doc.getElementById("cd3-rot-txt");
        const roleTxt = doc.getElementById("cd3-role-txt");
        const roomTxt = doc.getElementById("cd3-room-txt");
        const skillTxt = doc.getElementById("cd3-skill-txt");

        if (lvTitle && activeLevel) lvTitle.textContent = activeLevel.name;
        if (rotTxt) rotTxt.textContent = s.isLandscape ? "竖屏" : "横屏";
        if (roleTxt) roleTxt.textContent = s.myRole === "P1" ? "操控: 小猫 (切小狗)" : "操控: 小狗 (切小猫)";
        if (roomTxt) roomTxt.textContent = friendOnline ? `${friendName} (#${s.roomCode})` : `房间 #${s.roomCode}`;
        if (skillTxt) skillTxt.textContent = s.myRole === "P1" ? "云梯" : "牵引";
    }

    function openCodexModal() {
        const modal = doc.getElementById("cd3-codex-modal");
        if (!modal) return;
        const s = loadSave();
        const starCount = Object.keys(s.collectedStars || {}).length;

        const lvHtml = LEVELS.map((lv, idx) => {
            const hasStar = s.collectedStars?.[idx];
            const isCur = curLevelIdx === idx;
            return `
                <div data-picklv="${idx}" style="background:${isCur ? "#262C36" : "#F5F6F9"};color:${isCur ? "#FFFFFF" : "#262C36"};border:1px solid #E5E8EF;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div>
                        <div style="font-size:12px;font-weight:800;">${lv.name}</div>
                        <div style="font-size:10px;opacity:0.75;margin-top:2px;">${lv.sub}</div>
                    </div>
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;">
                        ${hasStar ? SVG_ICONS.check : ""}<span>${hasStar ? "已收集" : "进入"}</span>
                    </span>
                </div>
            `;
        }).join("");

        const codexHtml = CODEX_LIST.map((item, idx) => {
            const unlocked = starCount >= item.req || (s.clearedLevels || []).includes(idx + 1);
            return `
                <div style="background:#F5F6F9;border:1px solid #E5E8EF;border-radius:12px;padding:10px 12px;display:flex;align-items:center;gap:10px;opacity:${unlocked ? "1" : "0.45"};">
                    <div style="width:36px;height:36px;border-radius:10px;background:#FFFFFF;border:1px solid #E5E8EF;display:flex;align-items:center;justify-content:center;color:#262C36;">
                        ${unlocked ? SVG_ICONS.star : SVG_ICONS.lock}
                    </div>
                    <div style="flex:1;">
                        <div style="font-size:12px;font-weight:800;color:#262C36;">${item.name}</div>
                        <div style="font-size:10.5px;color:#6E7785;margin-top:2px;">${item.desc}</div>
                    </div>
                </div>
            `;
        }).join("");

        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:14px;font-weight:800;">章节选关与纪念图鉴 (${starCount} / 10)</span>
                <span class="cd3-pill dark" id="cd3-close-codex">关闭</span>
            </div>
            <div style="font-size:12px;font-weight:800;color:#6E7785;">选择关卡章节</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">${lvHtml}</div>
            <div style="font-size:12px;font-weight:800;color:#6E7785;margin-top:4px;">同行纪念图鉴</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">${codexHtml}</div>
        `;
        modal.classList.add("open");

        doc.getElementById("cd3-close-codex").onclick = () => modal.classList.remove("open");
        modal.querySelectorAll("[data-picklv]").forEach((row) => {
            row.onclick = () => {
                initLevel(Number(row.getAttribute("data-picklv")), true);
                modal.classList.remove("open");
            };
        });
    }

    function openWardrobeModal() {
        const modal = doc.getElementById("cd3-skin-modal");
        if (!modal) return;
        const s = loadSave();

        const cardsHtml = PET_SKINS.map((sk, idx) => {
            const on = s.skinIdx === idx;
            const catSrc = getPetIllustrationSprite(true, sk.id, false).src;
            const dogSrc = getPetIllustrationSprite(false, sk.id, false).src;
            return `
                <div data-skinidx="${idx}" style="background:${on ? "#262C36" : "#F5F6F9"};color:${on ? "#FFFFFF" : "#262C36"};border:1px solid #E5E8EF;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div style="display:flex;align-items:center;background:#FFFFFF;border:1px solid #E5E8EF;border-radius:10px;padding:2px 6px;">
                            <img src="${catSrc}" style="width:32px;height:32px;object-fit:contain;" />
                            <img src="${dogSrc}" style="width:32px;height:32px;object-fit:contain;" />
                        </div>
                        <div>
                            <div style="font-size:12.5px;font-weight:800;">${sk.name}</div>
                            <div style="font-size:10px;opacity:0.75;margin-top:2px;">${sk.desc}</div>
                        </div>
                    </div>
                    <span class="cd3-pill ${on ? "" : "dark"}">${on ? "穿戴中" : "更换"}</span>
                </div>
            `;
        }).join("");

        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:14px;font-weight:800;">小猫与线条小狗装扮衣橱</span>
                <span class="cd3-pill dark" id="cd3-close-skin">关闭</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;">${cardsHtml}</div>
        `;
        modal.classList.add("open");

        doc.getElementById("cd3-close-skin").onclick = () => modal.classList.remove("open");
        modal.querySelectorAll("[data-skinidx]").forEach((card) => {
            card.onclick = () => {
                const idx = Number(card.getAttribute("data-skinidx"));
                const cur = loadSave(); cur.skinIdx = idx; saveGame(cur);
                publish({ type: "JOIN", name: cur.myName, role: cur.myRole, skinIdx: idx, levelIdx: curLevelIdx });
                modal.classList.remove("open");
                showToast(`已换上装扮：${PET_SKINS[idx].name}`);
            };
        });
    }

    function renderChatHistoryModalContent() {
        const modal = doc.getElementById("cd3-chat-modal");
        if (!modal || !modal.classList.contains("open")) return;
        const s = loadSave();
        const rows = (s.chatMsgs || []).map((m) => {
            if (m.sender === "SYSTEM") {
                return `<div style="text-align:center;font-size:10.5px;color:#8B95A1;padding:4px 0;">${m.text}</div>`;
            }
            const isMe = m.sender === "ME";
            return `
                <div style="display:flex;flex-direction:column;align-items:${isMe ? "flex-end" : "flex-start"};gap:2px;">
                    <span style="font-size:9.5px;color:#8B95A1;padding:0 4px;">${(m.name || "搭档").replace(/</g, "&lt;")} · ${m.role || "P1"}</span>
                    <div style="max-width:78%;padding:8px 12px;border-radius:${isMe ? "14px 4px 14px 14px" : "4px 14px 14px 14px"};background:${isMe ? "#262C36" : "#F5F6F9"};color:${isMe ? "#FFFFFF" : "#262C36"};font-size:12px;line-height:1.4;">
                        ${(m.text || "").replace(/</g, "&lt;")}
                    </div>
                </div>
            `;
        }).join("");

        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:14px;font-weight:800;">局内双人聊天记录</span>
                <span class="cd3-pill dark" id="cd3-close-chat">返回</span>
            </div>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px 0;">${rows}</div>
        `;
        doc.getElementById("cd3-close-chat").onclick = () => modal.classList.remove("open");
    }

    function renderApp() {
        const s = loadSave();
        if (!activeLevel) initLevel(s.levelIdx || 0, false);

        overlay.innerHTML = `
            <!-- 1. 顶部纯高定线性 SVG 控制栏 (0 Emoji) -->
            <div class="cd3-header">
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="cd3-pill" id="cd3-btn-close">${SVG_ICONS.back}<span>退出</span></span>
                    <span id="cd3-lv-title" style="font-size:12.5px;font-weight:800;color:#262C36;max-width:30vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${activeLevel.name}
                    </span>
                </div>

                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span class="cd3-pill dark" id="cd3-btn-rotate">${SVG_ICONS.rotate}<span id="cd3-rot-txt">${s.isLandscape ? "竖屏" : "横屏"}</span></span>
                    <span class="cd3-pill" id="cd3-btn-codex">${SVG_ICONS.map}<span>章节/图鉴</span></span>
                    <span class="cd3-pill" id="cd3-btn-skin">${SVG_ICONS.hanger}<span>装扮</span></span>
                    <span class="cd3-pill" id="cd3-btn-chatlog">${SVG_ICONS.chat}<span>记录</span></span>
                    <span class="cd3-pill" id="cd3-room-btn">${SVG_ICONS.link}<span id="cd3-room-txt">房间 #${s.roomCode}</span></span>
                </div>
            </div>

            <!-- 2. 中间 100% 全貌无拉伸视口 -->
            <div class="cd3-stage">
                <canvas id="cd3-game-cvs"></canvas>
                <div class="cd3-modal" id="cd3-codex-modal"></div>
                <div class="cd3-modal" id="cd3-skin-modal"></div>
                <div class="cd3-modal" id="cd3-chat-modal"></div>
            </div>

            <!-- 3. 局内实时双人聊天条 (发消息直接浮现在小猫/小狗头顶！) -->
            <div class="cd3-chat-strip">
                <input type="text" class="cd3-chat-inp" id="cd3-chat-inp" placeholder="输入局内对话，消息将直接浮现在角色头顶…" />
                <span class="cd3-pill dark" id="cd3-chat-send" style="height:30px!important;padding:0 12px!important;">${SVG_ICONS.send}<span>发送</span></span>
                <span class="cd3-quick-tag" data-qtxt="踩住开关别动">踩住开关</span>
                <span class="cd3-quick-tag" data-qtxt="放技能拉我一下">拉我一下</span>
                <span class="cd3-quick-tag" data-qtxt="快进终点门">进终点门</span>
            </div>

            <!-- 4. 底部线性 SVG 操控手柄 -->
            <div class="cd3-footer">
                <div class="cd3-key-group">
                    <div class="cd3-pad-btn" id="cd3-k-left">${SVG_ICONS.arrLeft}</div>
                    <div class="cd3-pad-btn" id="cd3-k-right">${SVG_ICONS.arrRight}</div>
                </div>

                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span class="cd3-pill dark" id="cd3-role-btn">
                        ${SVG_ICONS.swap}<span id="cd3-role-txt">${s.myRole === "P1" ? "操控: 小猫 (切小狗)" : "操控: 小狗 (切小猫)"}</span>
                    </span>
                    <span id="cd3-reset-lv" style="font-size:10.5px;font-weight:700;color:#8B95A1;display:inline-flex;align-items:center;gap:3px;cursor:pointer;">
                        ${SVG_ICONS.reset}<span>重置本关</span>
                    </span>
                </div>

                <div class="cd3-key-group">
                    <div class="cd3-pad-btn skill" id="cd3-k-skill">
                        ${SVG_ICONS.spark}
                        <span id="cd3-skill-txt" style="font-size:9.5px;font-weight:700;">${s.myRole === "P1" ? "云梯" : "牵引"}</span>
                    </div>
                    <div class="cd3-pad-btn" id="cd3-k-jump">
                        ${SVG_ICONS.arrUp}
                        <span style="font-size:9.5px;font-weight:700;">跳跃</span>
                    </div>
                </div>
            </div>
        `;

        updateHeaderUI();

        doc.getElementById("cd3-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("cd3-reset-lv").onclick = () => initLevel(curLevelIdx, true);
        doc.getElementById("cd3-btn-codex").onclick = openCodexModal;
        doc.getElementById("cd3-btn-skin").onclick = openWardrobeModal;
        doc.getElementById("cd3-btn-chatlog").onclick = () => {
            const cm = doc.getElementById("cd3-chat-modal");
            if (cm) { cm.classList.add("open"); renderChatHistoryModalContent(); }
        };

        doc.getElementById("cd3-btn-rotate").onclick = () => {
            const cur = loadSave();
            cur.isLandscape = !cur.isLandscape;
            saveGame(cur);
            updateHeaderUI();
        };

        doc.getElementById("cd3-role-btn").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "P1" ? "P2" : "P1";
            saveGame(cur);
            updateHeaderUI();
        };

        doc.getElementById("cd3-room-btn").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", loadSave().roomCode || "0520");
            if (r && r.trim()) { connectRoom(r.trim()); showToast(`正在连接房间 #${r.trim()}`); }
        };

        // 绑定局内聊天发送与快捷战术短语
        const chatInp = doc.getElementById("cd3-chat-inp");
        const doSendChat = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendInGameChat(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("cd3-chat-send").onclick = doSendChat;
        chatInp.onkeydown = (e) => { if (e.key === "Enter") { e.stopPropagation(); doSendChat(); } };

        overlay.querySelectorAll("[data-qtxt]").forEach((tag) => {
            tag.onclick = () => sendInGameChat(tag.getAttribute("data-qtxt"));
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
        bindHold("cd3-k-left", "left");
        bindHold("cd3-k-right", "right");

        const jBtn = doc.getElementById("cd3-k-jump");
        jBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doJump(); }, { passive: false });
        jBtn.addEventListener("mousedown", doJump);

        const sBtn = doc.getElementById("cd3-k-skill");
        sBtn.addEventListener("touchstart", (e) => { e.preventDefault(); doPetSkill(); }, { passive: false });
        sBtn.addEventListener("mousedown", doPetSkill);
    }

    function openIttApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        renderApp();
        overlay.classList.add("open");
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
    win.__smtIttLoop = requestAnimationFrame(drawPanoramaLoop);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
// ==========================================================================
// 🐾🪙📱 【猫犬同行 · 终极进化补丁：真·全屏横屏破界铺满 + 顶部收纳为1个菜单钮 + 金币买高定萌宠衣服 + 奶fufu三头身萌宠重绘】
// 📌 用法：不用删改前面的代码！直接把这一整段追加粘贴在 ittakestwo.js 的最末尾即可！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_catdog_itt_v3";
    const SHOP_KEY = "st_sumoul_catdog_shop_v4";

    // ══════════════════════════════════════════════════════════════════════════
    // 🪙 核心1：金币系统与 8 套高颜值萌宠服装商店数据
    // ══════════════════════════════════════════════════════════════════════════
    const CUTE_OUTFITS_SHOP = [
        { id: "pure",     name: "奶fufu原味毛绒", price: 0,   desc: "蓬松柔软的棉花糖原生毛色", coat: "none",   hat: "none",   collar: "#F4A6B8" },
        { id: "sailor",   name: "大耳狗水手服",   price: 100, desc: "海盐蓝水手领巾配纯白海军小制服", coat: "#75A8D9", hat: "sailor", collar: "#5279A8" },
        { id: "straw",    name: "草莓奶油蓬蓬裙", price: 150, desc: "粉嫩草莓洛丽塔背带裙配白蕾丝", coat: "#FF85A2", hat: "berry",  collar: "#E05A6B" },
        { id: "bee",      name: "小蜜蜂条纹背带", price: 200, desc: "奶黄黑条纹蜜蜂毛衣配圆球触角", coat: "#FAD96B", hat: "bee",    collar: "#262C36" },
        { id: "kuromi",   name: "甜酷小恶魔斗篷", price: 260, desc: "暗夜紫哥特小披风配粉色蝴蝶结", coat: "#8E6BB0", hat: "ribbon", collar: "#362C47" },
        { id: "dino",     name: "薄荷小恐龙连体衣", price: 320, desc: "软萌薄荷绿恐龙连帽绒毛睡衣", coat: "#78C2A4", hat: "dino",   collar: "#4E9478" },
        { id: "angel",    name: "丘比特羽翼礼服", price: 400, desc: "丝绒小礼服配纯白发光天使翅膀", coat: "#FFF0F5", hat: "halo",   collar: "#FAD96B" },
        { id: "royal",    name: "汉南洞皇室披风", price: 500, desc: "流光金迷你王冠配绯红天鹅绒披风", coat: "#D95368", hat: "crown",  collar: "#FAD96B" }
    ];

    function loadShop() {
        const def = { coins: 200, owned: ["pure"], equippedIdx: 0 };
        try {
            const s = JSON.parse(localStorage.getItem(SHOP_KEY) || "{}");
            if (!Array.isArray(s.owned) || s.owned.length === 0) s.owned = ["pure"];
            if (!Number.isFinite(s.coins)) s.coins = 200;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveShop(sh) {
        try { localStorage.setItem(SHOP_KEY, JSON.stringify(sh)); } catch (e) {}
    }

    function addCoins(amount, reasonText) {
        const sh = loadShop();
        sh.coins = (sh.coins || 0) + amount;
        saveShop(sh);
        const coinEl = doc.getElementById("cd4-coin-num");
        if (coinEl) coinEl.textContent = sh.coins;
        const toast = doc.getElementById("st-itt-toast");
        if (toast && reasonText) {
            toast.textContent = `${reasonText} (+${amount} 金币)`;
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 2200);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🐱🐶 核心2：重绘「韩国 Fluffy 棉花糖三头身大眼萌猫 & 垂耳马尔济斯修勾 + 立体小衣服」
    // 拦截原版小猫小狗贴图，替换为圆滚滚大脸颊、水汪汪双高光大眼、穿立体衣服的超萌插画精灵！
    // ══════════════════════════════════════════════════════════════════════════
    const fluffyCache = {};

    function buildFluffyPetSvgDataUrl(isCat, outfitIdx = 0) {
        const key = `${isCat ? "cat" : "dog"}_${outfitIdx}`;
        if (fluffyCache[key]) return fluffyCache[key];

        const of = CUTE_OUTFITS_SHOP[outfitIdx % CUTE_OUTFITS_SHOP.length] || CUTE_OUTFITS_SHOP[0];
        const hasCoat = of.coat !== "none";
        const furMain = isCat ? "#3A3F4D" : "#FFFFFF";
        const furInner = isCat ? "#FFB3C6" : "#F2EAE4";
        const eyeIris = isCat ? "#FFE082" : "#2B2320";

        // 立体衣服层（水手服 / 草莓蓬蓬裙 / 蜜蜂条纹衫 / 皇室披风）
        let clothesSvg = "";
        if (hasCoat) {
            clothesSvg = `
                <!-- 萌宠身上的合身立体小衣服 -->
                <path d="M23 50 C20 63, 22 72, 30 72 L50 72 C58 72, 60 63, 57 50 Z" fill="${of.coat}" stroke="#262C36" stroke-width="2.4" stroke-linejoin="round"/>
                ${of.id === "bee" ? `<path d="M22 57 L58 57 M22 64 L58 64" stroke="#262C36" stroke-width="3.5"/>` : ""}
                ${of.id === "sailor" ? `<polygon points="28,50 52,50 40,61" fill="#FFFFFF" stroke="#262C36" stroke-width="2"/><path d="M37 58 L43 58 L40 65 Z" fill="#E05A6B"/>` : ""}
                ${of.id === "straw" ? `<path d="M21 69 Q30 74 40 69 Q50 74 59 69" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/><circle cx="34" cy="59" r="2" fill="#FFF0F5"/><circle cx="46" cy="61" r="2" fill="#FFF0F5"/>` : ""}
                ${of.id === "royal" || of.id === "kuromi" ? `<path d="M20 51 C10 58, 12 72, 22 71 M60 51 C70 58, 68 72, 58 71" fill="${of.coat}" stroke="#262C36" stroke-width="2.2"/>` : ""}
                <!-- 领口蝴蝶结/金铃铛 -->
                <path d="M33 50 L47 56 L47 50 L33 56 Z" fill="${of.collar}" stroke="#262C36" stroke-width="1.6" stroke-linejoin="round"/>
                <circle cx="40" cy="53" r="2.8" fill="#FAD96B" stroke="#262C36" stroke-width="1.5"/>
            `;
        } else {
            clothesSvg = `
                <path d="M24 50 C21 63, 23 72, 30 72 L50 72 C57 72, 59 63, 56 50 Z" fill="${furMain}" stroke="#262C36" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M26 51 Q40 56 54 51" fill="none" stroke="${of.collar}" stroke-width="3.5" stroke-linecap="round"/>
                <circle cx="40" cy="54" r="3.2" fill="#FAD96B" stroke="#262C36" stroke-width="1.6"/>
            `;
        }

        // 头顶高定帽子层
        let hatSvg = "";
        if (of.hat === "sailor") {
            hatSvg = `<ellipse cx="40" cy="14" rx="14" ry="5.5" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2"/><path d="M28 16 Q40 19 52 16" fill="none" stroke="#5279A8" stroke-width="3"/>`;
        } else if (of.hat === "berry") {
            hatSvg = `<path d="M24 20 C24 6, 56 6, 56 20 Z" fill="#FF6B8A" stroke="#262C36" stroke-width="2.2"/><path d="M35 9 L40 4 L45 9" fill="none" stroke="#5ACA78" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="14" r="1.5" fill="#FFF0F5"/><circle cx="45" cy="15" r="1.5" fill="#FFF0F5"/>`;
        } else if (of.hat === "bee") {
            hatSvg = `<path d="M33 16 Q30 6 26 7 M47 16 Q50 6 54 7" fill="none" stroke="#262C36" stroke-width="2.2" stroke-linecap="round"/><circle cx="26" cy="7" r="3.5" fill="#FAD96B" stroke="#262C36" stroke-width="1.8"/><circle cx="54" cy="7" r="3.5" fill="#FAD96B" stroke="#262C36" stroke-width="1.8"/>`;
        } else if (of.hat === "ribbon") {
            hatSvg = `<path d="M29 11 L51 21 L51 11 L29 21 Z" fill="#FF85A2" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/><circle cx="40" cy="16" r="3.5" fill="#FFF0F5" stroke="#262C36" stroke-width="2"/>`;
        } else if (of.hat === "dino") {
            hatSvg = `<polygon points="32,14 36,6 40,14 44,5 48,14" fill="#5ACA78" stroke="#262C36" stroke-width="2" stroke-linejoin="round"/>`;
        } else if (of.hat === "halo") {
            hatSvg = `<ellipse cx="40" cy="7" rx="12" ry="3.2" fill="none" stroke="#FAD96B" stroke-width="3"/><path d="M16 48 C2 40, 2 56, 16 60 Z M64 48 C78 40, 78 56, 64 60 Z" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2"/>`;
        } else if (of.hat === "crown") {
            hatSvg = `<polygon points="29,16 31,4 40,11 49,4 51,16" fill="#FAD96B" stroke="#262C36" stroke-width="2.2" stroke-linejoin="round"/><circle cx="40" cy="11" r="2" fill="#E05A6B"/>`;
        }

        // 萌系大脸蛋与五官（圆鼓鼓的奶膘脸颊 + 超大水灵双高光眼眸 + 粉嫩腮红）
        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 84" width="80" height="84">
            <ellipse cx="40" cy="78" rx="18" ry="4" fill="rgba(38,44,54,0.16)"/>
            <!-- 软萌摇摆尾巴 -->
            ${isCat
                ? `<path d="M23 66 C7 64, 6 44, 15 40" fill="none" stroke="${furMain}" stroke-width="6.5" stroke-linecap="round"/>`
                : `<circle cx="61" cy="63" r="6.5" fill="#FFFFFF" stroke="#262C36" stroke-width="2.4"/>`
            }
            <!-- 立体服装与身体 -->
            ${clothesSvg}
            <!-- 圆滚滚小短腿肉垫 -->
            <ellipse cx="32" cy="73" rx="5.5" ry="4" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2"/>
            <ellipse cx="48" cy="73" rx="5.5" ry="4" fill="#FFFFFF" stroke="#262C36" stroke-width="2.2"/>

            <!-- 棉花糖般蓬松的奶膘大圆脸 -->
            ${isCat ? `
                <!-- 小猫饱满立耳 -->
                <path d="M17 33 L14 11 L32 20 Q40 18 48 20 L66 11 L63 33 C68 45, 60 54, 40 54 C20 54, 12 45, 17 33 Z" fill="${furMain}" stroke="#262C36" stroke-width="2.5" stroke-linejoin="round"/>
                <polygon points="19,28 17,16 29,22" fill="${furInner}"/>
                <polygon points="61,28 63,16 51,22" fill="${furInner}"/>
            ` : `
                <!-- 马尔济斯修勾蓬松包子脸 + 软萌垂耳 -->
                <path d="M17 34 C15 17, 65 17, 63 34 C68 46, 59 54, 40 54 C21 54, 12 46, 17 34 Z" fill="#FFFFFF" stroke="#262C36" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M18 25 C8 27, 7 45, 15 47 C20 47, 22 37, 20 29 Z" fill="${furInner}" stroke="#262C36" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M62 25 C72 27, 73 45, 65 47 C60 47, 58 37, 60 29 Z" fill="${furInner}" stroke="#262C36" stroke-width="2.4" stroke-linejoin="round"/>
            `}

            <!-- 水汪汪卡姿兰大圆眼 (带一大一小双星光高光！) -->
            <circle cx="29" cy="36" r="4.8" fill="${eyeIris}" stroke="#262C36" stroke-width="1.2"/>
            <circle cx="29" cy="36" r="3.2" fill="#262C36"/>
            <circle cx="27.5" cy="34.2" r="1.8" fill="#FFFFFF"/>
            <circle cx="30.8" cy="37.5" r="0.9" fill="#FFFFFF"/>

            <circle cx="51" cy="36" r="4.8" fill="${eyeIris}" stroke="#262C36" stroke-width="1.2"/>
            <circle cx="51" cy="36" r="3.2" fill="#262C36"/>
            <circle cx="49.5" cy="34.2" r="1.8" fill="#FFFFFF"/>
            <circle cx="52.8" cy="37.5" r="0.9" fill="#FFFFFF"/>

            <!-- 粉扑扑大腮红与软萌W小嘴 -->
            <ellipse cx="21" cy="40.5" rx="4.2" ry="2.4" fill="#FF9EB5" opacity="0.82"/>
            <ellipse cx="59" cy="40.5" rx="4.2" ry="2.4" fill="#FF9EB5" opacity="0.82"/>
            <ellipse cx="40" cy="39" rx="2.6" ry="2" fill="${isCat ? "#FF9EB5" : "#262C36"}"/>
            ${!isCat ? `<path d="M37.5 42.5 C37.5 47.5, 42.5 47.5, 42.5 42.5 Z" fill="#FF758F" stroke="#262C36" stroke-width="1.5"/>` : ""}
            <path d="M35.5 42 Q37.8 44.5 40 41.5 Q42.2 44.5 44.5 42" fill="none" stroke="${isCat ? "#FFFFFF" : "#262C36"}" stroke-width="2" stroke-linecap="round"/>

            <!-- 软萌小圆手抱在胸前 -->
            <ellipse cx="27" cy="57" rx="4.5" ry="3.5" fill="${furMain}" stroke="#262C36" stroke-width="2"/>
            <ellipse cx="53" cy="57" rx="4.5" ry="3.5" fill="${furMain}" stroke="#262C36" stroke-width="2"/>
            ${hatSvg}
        </svg>`;

        const url = "data:image/svg+xml;utf8," + encodeURIComponent(svg.trim());
        const im = new Image();
        im.src = url;
        fluffyCache[key] = im;
        return im;
    }

    // 预热全部 8 套萌宠新衣服精灵
    for (let i = 0; i < CUTE_OUTFITS_SHOP.length; i++) {
        buildFluffyPetSvgDataUrl(true, i);
        buildFluffyPetSvgDataUrl(false, i);
    }

    // 拦截 Canvas drawImage，将原来的猫狗贴图无缝替换为穿高定衣服的奶fufu棉花糖萌宠！
    if (!CanvasRenderingContext2D.prototype.__cdFluffyPatched) {
        CanvasRenderingContext2D.prototype.__cdFluffyPatched = true;
        const origDraw = CanvasRenderingContext2D.prototype.drawImage;
        let petDrawSeq = 0, lastFrameTime = 0;

        CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
            if (img && img.tagName === "IMG" && img.src && img.src.startsWith("data:image/svg+xml")) {
                const now = performance.now();
                if (now - lastFrameTime > 8) { petDrawSeq = 0; lastFrameTime = now; }
                petDrawSeq++;
                const isCat = (petDrawSeq % 2 === 1);
                const sh = loadShop();
                const cuteImg = buildFluffyPetSvgDataUrl(isCat, sh.equippedIdx || 0);
                if (cuteImg && cuteImg.complete) {
                    return origDraw.call(this, cuteImg, args[0] - 4, args[1] - 6, (args[2] || 40) + 8, (args[3] || 40) + 8);
                }
            }
            return origDraw.call(this, img, ...args);
        };
    }

    // 拦截 showToast：当检测到收集星星或通关时，自动发放金币奖励！
    const toastNode = doc.getElementById("st-itt-toast");
    if (toastNode && !toastNode.__coinObserved) {
        toastNode.__coinObserved = true;
        const tObs = new MutationObserver(() => {
            const txt = toastNode.textContent || "";
            if (txt.includes("已收集本关星光") && !txt.includes("金币")) {
                addCoins(50, "收集星光纪念物");
            } else if (txt.includes("成功通关") && !txt.includes("金币")) {
                addCoins(150, "默契通关奖励");
            }
        });
        tObs.observe(toastNode, { childList: true });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 📱 核心3：解决「横屏画面小 & 顶部太挤」！
    // 1. 将顶栏、聊天栏、底栏全部变为「半透明悬浮 HUD」，让画布 100% 铺满整块屏幕！
    // 2. 将顶部 6 个拥挤按钮全部收进右上角【1 个「≡ 菜单」按钮】里！
    // 3. 横屏时用 JS 直接读取 window.innerWidth / innerHeight 强制破界铺满全屏！
    // ══════════════════════════════════════════════════════════════════════════
    doc.getElementById("st-cd4-patch-css")?.remove();
    const pStyle = doc.createElement("style");
    pStyle.id = "st-cd4-patch-css";
    pStyle.textContent = `
        /* 1. 让中间游戏舞台 100% 绝对铺满全屏，消灭上下白边挤压！ */
        #st-itt-overlay .cd3-stage {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            padding: 0 !important;
            background: #FFFFFF !important;
            z-index: 1 !important;
        }
        #st-itt-overlay canvas#cd3-game-cvs {
            width: 100% !important;
            height: 100% !important;
            display: block !important;
        }

        /* 2. 隐藏原本拥挤的顶栏右侧按钮与底部聊天白条，改为极简悬浮 HUD */
        #st-itt-overlay .cd3-header {
            position: absolute !important;
            left: 0 !important; right: 0 !important; top: 0 !important;
            background: transparent !important;
            border-bottom: none !important;
            padding: max(14px, env(safe-area-inset-top, 14px)) 16px 0 16px !important;
            pointer-events: none !important;
            z-index: 30 !important;
        }
        #st-itt-overlay.landscape-mode .cd3-header {
            padding: 10px 18px 0 18px !important;
        }
        #st-itt-overlay .cd3-header > * { pointer-events: auto !important; }
        /* 隐藏原本挤在顶栏右边的那 5 个按钮 */
        #st-itt-overlay .cd3-header > div:last-child {
            display: none !important;
        }

        /* 隐藏占地方的中间聊天白条（收入全能菜单与悬浮气泡窗） */
        #st-itt-overlay .cd3-chat-strip {
            display: none !important;
        }

        /* 底部操控手柄改为透明悬浮在画面左右下角，完全不挤压画布高度！ */
        #st-itt-overlay .cd3-footer {
            position: absolute !important;
            left: 0 !important; right: 0 !important; bottom: 0 !important;
            background: transparent !important;
            border-top: none !important;
            padding: 10px 18px calc(12px + env(safe-area-inset-bottom, 6px)) 18px !important;
            pointer-events: none !important;
            z-index: 30 !important;
        }
        #st-itt-overlay .cd3-footer > * { pointer-events: auto !important; }
        #st-itt-overlay .cd3-pad-btn {
            background: rgba(245, 246, 249, 0.86) !important;
            backdrop-filter: blur(6px) !important;
        }

        /* 右上角唯一的「≡ 全能菜单」+「金币」悬浮胶囊组 */
        #cd4-clean-top-right {
            position: absolute !important;
            right: 16px !important;
            top: max(14px, env(safe-area-inset-top, 14px)) !important;
            z-index: 35 !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
        }
        #st-itt-overlay.landscape-mode #cd4-clean-top-right {
            top: 10px !important;
        }

        /* 全能中枢菜单抽屉 & 金币时装商店弹窗 */
        #cd4-hub-modal {
            position: absolute !important;
            inset: 0 !important;
            z-index: 70 !important;
            background: rgba(255, 255, 255, 0.97) !important;
            padding: 18px 20px !important;
            display: none;
            flex-direction: column !important;
            gap: 14px !important;
            overflow-y: auto !important;
        }
        #cd4-hub-modal.open {
            display: flex !important;
        }
        .cd4-hub-grid {
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 10px !important;
        }
        .cd4-hub-card {
            background: #F5F6F9 !important;
            border: 1px solid #E5E8EF !important;
            border-radius: 16px !important;
            padding: 14px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 4px !important;
            cursor: pointer !important;
        }
        .cd4-hub-card:active {
            background: #EAECEF !important;
        }
    `;
    doc.head.appendChild(pStyle);

    // 强制破除父容器尺寸限制，让横屏 100% 铺满整个物理屏幕！
    function enforceTrueFullscreenSize() {
        const ov = doc.getElementById("st-itt-overlay");
        if (!ov || !ov.classList.contains("open")) return;
        if (ov.parentElement !== doc.body) {
            doc.body.appendChild(ov);
        }
        const vw = win.innerWidth || doc.documentElement.clientWidth;
        const vh = win.innerHeight || doc.documentElement.clientHeight;
        const isLand = ov.classList.contains("landscape-mode");

        if (isLand && vw < vh) {
            ov.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vh}px!important;height:${vw}px!important;transform-origin:top left!important;transform:rotate(90deg) translateY(-${vw}px)!important;z-index:2147483646!important;display:flex!important;`;
        } else {
            ov.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${vw}px!important;height:${vh}px!important;transform:none!important;z-index:2147483646!important;display:flex!important;`;
        }
    }
    win.addEventListener("resize", enforceTrueFullscreenSize);

    // 打开「🪙 金币高定萌宠时装店」
    function openCoinShopView(hubModal) {
        const sh = loadShop();
        const itemsHtml = CUTE_OUTFITS_SHOP.map((it, idx) => {
            const isOwned = sh.owned.includes(it.id);
            const isEq = sh.equippedIdx === idx;
            const catUrl = buildFluffyPetSvgDataUrl(true, idx).src;
            const dogUrl = buildFluffyPetSvgDataUrl(false, idx).src;

            return `
                <div data-shopidx="${idx}" style="background:${isEq ? "#262C36" : "#F5F6F9"};color:${isEq ? "#FFFFFF" : "#262C36"};border:1px solid #E5E8EF;border-radius:16px;padding:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div style="display:flex;align-items:center;background:#FFFFFF;border:1px solid #E5E8EF;border-radius:12px;padding:4px 8px;">
                            <img src="${catUrl}" style="width:38px;height:40px;object-fit:contain;" />
                            <img src="${dogUrl}" style="width:38px;height:40px;object-fit:contain;" />
                        </div>
                        <div>
                            <div style="font-size:13px;font-weight:800;">${it.name}</div>
                            <div style="font-size:10.5px;opacity:0.78;margin-top:2px;">${it.desc}</div>
                        </div>
                    </div>
                    <span class="cd3-pill ${isEq ? "" : "dark"}" style="flex-shrink:0;">
                        ${isEq ? "穿戴中" : (isOwned ? "换上" : `${it.price} 金币购买`)}
                    </span>
                </div>
            `;
        }).join("");

        hubModal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="cd3-pill" id="cd4-back-hub">‹ 返回菜单</span>
                    <span style="font-size:14px;font-weight:800;">萌宠高定服装店</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="cd3-pill" id="cd4-free-coin">+ 领100测试金币</span>
                    <span class="cd3-pill dark">余额: ${sh.coins} 金币</span>
                </div>
            </div>
            <div style="font-size:11.5px;color:#6E7785;">收集关卡中的星光(+50)或双人通关(+150)均可获得金币，购买后小猫与小狗同时换上新衣服</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">${itemsHtml}</div>
        `;

        doc.getElementById("cd4-back-hub").onclick = () => renderHubMainView(hubModal);
        doc.getElementById("cd4-free-coin").onclick = () => {
            addCoins(100, "已领取福利金币");
            openCoinShopView(hubModal);
        };

        hubModal.querySelectorAll("[data-shopidx]").forEach((card) => {
            card.onclick = () => {
                const idx = Number(card.getAttribute("data-shopidx"));
                const item = CUTE_OUTFITS_SHOP[idx];
                const curSh = loadShop();

                if (curSh.owned.includes(item.id)) {
                    curSh.equippedIdx = idx;
                    saveShop(curSh);
                    openCoinShopView(hubModal);
                } else {
                    if (curSh.coins < item.price) {
                        const toast = doc.getElementById("st-itt-toast");
                        if (toast) {
                            toast.textContent = `金币不足 (还差 ${item.price - curSh.coins} 金币，可点右上角领金币或闯关获取)`;
                            toast.classList.add("show");
                            setTimeout(() => toast.classList.remove("show"), 2200);
                        }
                        return;
                    }
                    curSh.coins -= item.price;
                    curSh.owned.push(item.id);
                    curSh.equippedIdx = idx;
                    saveShop(curSh);
                    const coinEl = doc.getElementById("cd4-coin-num");
                    if (coinEl) coinEl.textContent = curSh.coins;
                    openCoinShopView(hubModal);
                }
            };
        });
    }

    // 渲染右上角「≡ 菜单」点开后的全功能总控台
    function renderHubMainView(hubModal) {
        const sh = loadShop();
        let sv = {};
        try { sv = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) {}

        hubModal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EBEEF2;padding-bottom:10px;">
                <span style="font-size:15px;font-weight:800;color:#262C36;">猫犬同行 · 全功能菜单</span>
                <span class="cd3-pill dark" id="cd4-close-hub">返回游戏 ✕</span>
            </div>

            <!-- 局内快捷发话栏 (发出的话直接变成气泡飘在你的小猫/小狗头顶！) -->
            <div style="background:#F5F6F9;border:1px solid #E5E8EF;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;">
                <div style="font-size:12px;font-weight:800;color:#262C36;">局内实时传话 (直接浮现在角色头顶)</div>
                <div style="display:flex;gap:8px;">
                    <input type="text" id="cd4-quick-inp" placeholder="输入想对搭档说的话…" style="flex:1;height:34px;background:#FFFFFF;border:1px solid #DCE1E8;border-radius:999px;padding:0 14px;font-size:12px;outline:none;user-select:text;-webkit-user-select:text;" />
                    <span class="cd3-pill dark" id="cd4-quick-send" style="height:34px!important;padding:0 16px!important;">发送气泡</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="cd3-quick-tag" data-hmsg="踩住开关别动，我过去">踩住开关别动</span>
                    <span class="cd3-quick-tag" data-hmsg="放技能拉我上来">放技能拉我</span>
                    <span class="cd3-quick-tag" data-hmsg="架个云梯给我踩">架个云梯</span>
                    <span class="cd3-quick-tag" data-hmsg="快进终点门汇合">终点门汇合</span>
                </div>
            </div>

            <!-- 4 大核心功能入口卡片 -->
            <div class="cd4-hub-grid">
                <div class="cd4-hub-card" id="cd4-go-shop">
                    <div style="font-size:13px;font-weight:800;color:#262C36;">萌宠服装商店</div>
                    <div style="font-size:11px;color:#6E7785;">当前金币: ${sh.coins} · 8套高定小衣服</div>
                </div>
                <div class="cd4-hub-card" id="cd4-go-rotate">
                    <div style="font-size:13px;font-weight:800;color:#262C36;">切换横屏 / 竖屏</div>
                    <div style="font-size:11px;color:#6E7785;">当前: ${sv.isLandscape ? "全屏横屏模式" : "全屏竖屏模式"}</div>
                </div>
                <div class="cd4-hub-card" id="cd4-go-codex">
                    <div style="font-size:13px;font-weight:800;color:#262C36;">10大章节与图鉴</div>
                    <div style="font-size:11px;color:#6E7785;">自由跳关 · 查看收集纪念品</div>
                </div>
                <div class="cd4-hub-card" id="cd4-go-room">
                    <div style="font-size:13px;font-weight:800;color:#262C36;">双人联机房间 (#${sv.roomCode || "0520"})</div>
                    <div style="font-size:11px;color:#6E7785;">点击修改房间暗号 · 查看聊天记录</div>
                </div>
            </div>
        `;

        doc.getElementById("cd4-close-hub").onclick = () => hubModal.classList.remove("open");
        doc.getElementById("cd4-go-shop").onclick = () => openCoinShopView(hubModal);

        doc.getElementById("cd4-go-rotate").onclick = () => {
            hubModal.classList.remove("open");
            doc.getElementById("cd3-btn-rotate")?.click();
            setTimeout(enforceTrueFullscreenSize, 30);
        };
        doc.getElementById("cd4-go-codex").onclick = () => {
            hubModal.classList.remove("open");
            doc.getElementById("cd3-btn-codex")?.click();
        };
        doc.getElementById("cd4-go-room").onclick = () => {
            hubModal.classList.remove("open");
            doc.getElementById("cd3-room-btn")?.click();
        };

        const sendFromHub = (txt) => {
            const origInp = doc.getElementById("cd3-chat-inp");
            const origBtn = doc.getElementById("cd3-chat-send");
            if (origInp && origBtn) {
                origInp.value = txt;
                origBtn.click();
                hubModal.classList.remove("open");
            }
        };
        doc.getElementById("cd4-quick-send").onclick = () => {
            const v = doc.getElementById("cd4-quick-inp")?.value;
            if (v && v.trim()) sendFromHub(v.trim());
        };
        hubModal.querySelectorAll("[data-hmsg]").forEach((t) => {
            t.onclick = () => sendFromHub(t.getAttribute("data-hmsg"));
        });
    }

    function mountCleanTopMenuPatch() {
        const ov = doc.getElementById("st-itt-overlay");
        if (!ov || !ov.classList.contains("open")) return;

        enforceTrueFullscreenSize();

        const stage = ov.querySelector(".cd3-stage");
        if (!stage) return;

        if (!doc.getElementById("cd4-clean-top-right")) {
            const sh = loadShop();
            const topRight = doc.createElement("div");
            topRight.id = "cd4-clean-top-right";
            topRight.innerHTML = `
                <span class="cd3-pill" id="cd4-quick-shop-pill" title="点击打开萌宠服装商店">
                    <span>金币</span>
                    <b id="cd4-coin-num" style="font-weight:800;color:#262C36;">${sh.coins}</b>
                </span>
                <span class="cd3-pill dark" id="cd4-open-hub-btn" style="height:32px!important;padding:0 14px!important;">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
                    <span>菜单</span>
                </span>
            `;
            stage.appendChild(topRight);

            const hubModal = doc.createElement("div");
            hubModal.id = "cd4-hub-modal";
            stage.appendChild(hubModal);

            doc.getElementById("cd4-open-hub-btn").onclick = (e) => {
                e.stopPropagation();
                renderHubMainView(hubModal);
                hubModal.classList.add("open");
            };
            doc.getElementById("cd4-quick-shop-pill").onclick = (e) => {
                e.stopPropagation();
                openCoinShopView(hubModal);
                hubModal.classList.add("open");
            };
        }
    }

    if (win.__smtCd4PatchTimer) clearInterval(win.__smtCd4PatchTimer);
    win.__smtCd4PatchTimer = setInterval(mountCleanTopMenuPatch, 300);
})();
