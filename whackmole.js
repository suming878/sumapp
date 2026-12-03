// ==========================================================================
// 🐹🔨✨ 【Sumoul 独立联机大作：《双人躲猫猫打地鼠 v2.0 · 韩国文创甜品街机重制版》】
// 📌 用法：这是一整份 100% 完整闭合的代码！直接用它覆盖你的 whackmole.js 即可！
// 彻底重做亮点：
// 1. 【哈姆太郎 / 吉伊卡哇级「鼓腮帮奶fufu小仓鼠」精绘】：圆鼓鼓的双侧藏食奶膘大脸 + 蜜桃腮红 + ω小嘴 + 捧芝士小圆手 + Q弹果冻钻洞动画！
// 2. 【立体洞穴遮罩舞台 + 软萌猫爪充气玩具锤】：地鼠真正从立体洞穴内部向上钻出、向下缩回，敲击时弹出立体猫爪充气大锤与星光震波！
// 3. 【4套高颜值街机配色一键换（含纯正黑白灰 / 草莓奶昔 / 奶油布丁 / 海盐冰蓝）+ 6套仓鼠头套换装 + 真实双机联机 + 真实自由打字】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_whackmole_v2";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_whack2_room_";
    const MY_CLIENT_ID = "wk2_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtWhackMqtt) { try { win.__smtWhackMqtt.end(true); } catch (e) {} }
    if (win.__smtWhackLoop) clearInterval(win.__smtWhackLoop);
    if (win.__smtWhackMountTimer) clearInterval(win.__smtWhackMountTimer);
    if (win.__smtWhackHbTimer) clearInterval(win.__smtWhackHbTimer);
    ["st-wk-css", "st-wk-overlay", "st-wk-toast", "ab-app-whack"].forEach((id) => {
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
    // 🎨 核心1：4 套韩国高定街机主题色板（默认 #0 为你最爱的纯正高冷黑白灰，也可随时一键切甜品色！）
    // ══════════════════════════════════════════════════════════════════════════
    const ARCADE_THEMES = [
        {
            id: "mono", name: "首尔黑白灰",
            bg: "#F2F4F7", cabinet: "#FFFFFF", border: "#191F28",
            tileBg: "#F8F9FB", tileBorder: "#D1D6DB",
            holeBack: "#191F28", holeRim: "#E5E8EB",
            accent: "#191F28", subText: "#6E7785",
            hamsterPatch: "#D1D6DB", blush: "#D1D6DB",hammerCol: "#333D4B"
        },
        {
            id: "straw", name: "草莓牛奶粉",
            bg: "#FFF0F4", cabinet: "#FFFFFF", border: "#3D262E",
            tileBg: "#FFF7F9", tileBorder: "#F4C2D0",
            holeBack: "#4A2E38", holeRim: "#FFE0E9",
            accent: "#FF6B8E", subText: "#9E6B7B",
            hamsterPatch: "#F7B2C4", blush: "#FF8DA8", hammerCol: "#FF6B8E"
        },
        {
            id: "pudding", name: "焦糖奶油布丁",
            bg: "#FDF7F0", cabinet: "#FFFDFB", border: "#423127",
            tileBg: "#FAF2E8", tileBorder: "#E5D1BD",
            holeBack: "#423127", holeRim: "#EFE0CF",
            accent: "#D9824C", subText: "#8C7362",
            hamsterPatch: "#E8B98E", blush: "#FFA094", hammerCol: "#E07A5F"
        },
        {
            id: "soda", name: "海盐苏打蓝",
            bg: "#F0F7FF", cabinet: "#FFFFFF", border: "#223348",
            tileBg: "#F5FAFF", tileBorder: "#C5DCF2",
            holeBack: "#223348", holeRim: "#DCEBFA",
            accent: "#4A90E2", subText: "#6482A6",
            hamsterPatch: "#A8CFF5", blush: "#FF9EB5", hammerCol: "#5296E5"
        }
    ];

    // 6 套软萌仓鼠头饰（免费随时切换）
    const HAMSTER_HATS = [
        { id: "sprout", name: "幸运小草芽" },
        { id: "ribbon", name: "三丽鸥蝴蝶结" },
        { id: "bunny",  name: "垂耳兔头套" },
        { id: "crown",  name: "迷你小王冠" },
        { id: "halo",   name: "天使星光环" },
        { id: "pure",   name: "原味糯米团" }
    ];

    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        palette: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
        heartFull: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        heartEmpty: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#B0B8C1" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
        chat: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`
    };

    function loadSave() {
        let rCode = "0520", mName = "我", fName = "好友";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) rCode = ls.roomCode;
            if (ls.neteaseUser?.nickname) mName = ls.neteaseUser.nickname;
            if (ls.savedFriendProfile?.name) fName = ls.savedFriendProfile.name;
        } catch (e) {}
        const def = {
            roomCode: rCode,
            myName: mName,
            friendName: fName,
            myRole: "MOLE",
            themeIdx: 0,       // 0: 首尔黑白灰 | 1: 草莓牛奶粉 | 2: 焦糖布丁 | 3: 海盐苏打蓝
            hatIdx: 0,         // 仓鼠头饰索引
            myWins: 0,
            friendWins: 0,
            chatCollapsed: true,
            chatMsgs: [{ sender: "SYS", text: "地鼠被打倒(扣光3颗心)即输，偷满100%芝士或撑过45秒即胜！" }]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (rCode && !s.roomCode) s.roomCode = rCode;
            if (!Array.isArray(s.chatMsgs)) s.chatMsgs = def.chatMsgs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveGame(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🐹 核心2：哈姆太郎 / 吉伊卡哇级「鼓腮帮奶fufu小仓鼠」+「软萌猫爪充气锤」高精矢量插画！
    // 为什么这次巨萌？
    // 1. 废除丑陋大门牙雪人！采用「上窄下宽的梨形膨膨双腮帮曲线（Chubby Hamster Cheeks）」，脸颊像塞了两颗大汤圆一样圆鼓鼓！
    // 2. 头顶有对称圆耳朵 + 哈姆太郎标志性的八字奶茶色刘海斑纹 + 超低眼位水汪汪大黑豆眼 + 小巧 ω 嘴！
    // ══════════════════════════════════════════════════════════════════════════
    function buildCuteChubbyHamsterSvg(state, theme, hatId) {
        const ink = theme.border;
        const patch = theme.hamsterPatch;
        const blush = theme.blush;

        if (state === "bomb") {
            // 💣 伪装成小仓鼠的圆滚滚玩偶炸弹（带星星花火引线 + 呆萌纽扣眼）
            return `
                <svg viewBox="0 0 100 96" width="100%" height="100%">
                    <!-- 滋滋冒星光的引线 -->
                    <path d="M50 22 Q58 6 70 12" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
                    <polygon points="70,4 73,10 79,11 74,15 75,21 70,17 65,21 66,15 61,11 67,10" fill="${theme.accent}" stroke="${ink}" stroke-width="1.5"/>
                    <!-- 假仓鼠圆耳朵 -->
                    <circle cx="26" cy="34" r="9" fill="#333D4B" stroke="${ink}" stroke-width="3"/>
                    <circle cx="74" cy="34" r="9" fill="#333D4B" stroke="${ink}" stroke-width="3"/>
                    <!-- 圆鼓鼓的黑灰炸弹团子身 -->
                    <path d="M22 88 C14 76, 12 52, 24 36 C32 24, 68 24, 76 36 C88 52, 86 76, 78 88 Z" fill="#333D4B" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
                    <!-- 呆萌纽扣叉叉眼与BOOM贴纸 -->
                    <path d="M33 50 L41 58 M41 50 L33 58" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
                    <path d="M59 50 L67 58 M67 50 L59 58" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
                    <rect x="34" y="65" width="32" height="14" rx="7" fill="#FFFFFF"/>
                    <text x="50" y="75" font-size="9.5" font-weight="900" fill="${ink}" text-anchor="middle">BOMB</text>
                </svg>
            `;
        }

        // 头顶 6 款高定萌宠头饰
        let hatSvg = "";
        if (hatId === "sprout") {
            hatSvg = `
                <path d="M50 24 Q52 12 50 8" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
                <ellipse cx="44" cy="9" rx="6" ry="3.5" transform="rotate(-25 44 9)" fill="${patch}" stroke="${ink}" stroke-width="2.2"/>
                <ellipse cx="56" cy="9" rx="6" ry="3.5" transform="rotate(25 56 9)" fill="${patch}" stroke="${ink}" stroke-width="2.2"/>
            `;
        } else if (hatId === "ribbon") {
            hatSvg = `
                <path d="M36 15 L64 27 L64 15 L36 27 Z" fill="${blush}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
                <circle cx="50" cy="21" r="4" fill="#FFFFFF" stroke="${ink}" stroke-width="2.2"/>
            `;
        } else if (hatId === "bunny") {
            hatSvg = `
                <ellipse cx="38" cy="14" rx="5.5" ry="12" transform="rotate(-12 38 14)" fill="#FFFFFF" stroke="${ink}" stroke-width="2.6"/>
                <ellipse cx="38" cy="14" rx="2.5" ry="7" transform="rotate(-12 38 14)" fill="${blush}"/>
                <ellipse cx="62" cy="14" rx="5.5" ry="12" transform="rotate(12 62 14)" fill="#FFFFFF" stroke="${ink}" stroke-width="2.6"/>
                <ellipse cx="62" cy="14" rx="2.5" ry="7" transform="rotate(12 62 14)" fill="${blush}"/>
            `;
        } else if (hatId === "crown") {
            hatSvg = `
                <polygon points="37,24 39,9 50,17 61,9 63,24" fill="${patch}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
                <circle cx="50" cy="16" r="2.2" fill="#FFFFFF"/>
            `;
        } else if (hatId === "halo") {
            hatSvg = `<ellipse cx="50" cy="12" rx="14" ry="4" fill="none" stroke="${ink}" stroke-width="3"/>`;
        }

        // 防弹铁锅头盔状态
        if (state === "shield") {
            hatSvg = `
                <path d="M18 46 C18 16, 82 16, 82 46 Z" fill="#333D4B" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
                <path d="M26 32 Q40 22 58 26" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
                <rect x="44" y="13" width="12" height="6" rx="3" fill="#FFFFFF" stroke="${ink}" stroke-width="2.4"/>
            `;
        }

        const isDizzy = state === "dizzy";

        return `
            <svg viewBox="0 0 100 96" width="100%" height="100%">
                <!-- 1. 左右圆润小巧的仓鼠耳朵 (带粉嫩内耳廓) -->
                <circle cx="25" cy="34" r="10.5" fill="${patch}" stroke="${ink}" stroke-width="3"/>
                <circle cx="25" cy="34" r="5.5" fill="${blush}"/>
                <circle cx="75" cy="34" r="10.5" fill="${patch}" stroke="${ink}" stroke-width="3"/>
                <circle cx="75" cy="34" r="5.5" fill="${blush}"/>

                <!-- 2. 哈姆太郎/吉伊卡哇灵魂轮廓：上窄下宽的「膨膨双奶膘大汤圆脸 + 圆肚皮」一体贝塞尔曲线！ -->
                <path d="M22 90
                         C10 80, 8 56, 22 40
                         C30 24, 70 24, 78 40
                         C92 56, 90 80, 78 90
                         Z"
                      fill="#FFFFFF" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>

                <!-- 3. 额头两侧温柔的八字布丁斑纹 (clip 在圆脸内部) -->
                <path d="M23 39 C30 25, 46 25, 45 34 C38 40, 27 42, 23 39 Z" fill="${patch}"/>
                <path d="M77 39 C70 25, 54 25, 55 34 C62 40, 73 42, 77 39 Z" fill="${patch}"/>

                <!-- 重新描一遍脸部外轮廓确保线条丝滑 -->
                <path d="M22 90 C10 80, 8 56, 22 40 C30 24, 70 24, 78 40 C92 56, 90 80, 78 90"
                      fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>

                <!-- 4. 鼓鼓的腮帮子红晕 (Chubby Cheeks) -->
                <ellipse cx="24" cy="59" rx="7" ry="4.2" fill="${blush}" opacity="0.75"/>
                <ellipse cx="76" cy="59" rx="7" ry="4.2" fill="${blush}" opacity="0.75"/>

                <!-- 5. 五官层（正常水汪汪双高光黑豆眼 vs 被敲晕的蚊香圈圈眼+哭哭嘴） -->
                ${isDizzy ? `
                    <!-- 被锤晕的 > < 痛痛眼 + 委屈波浪嘴 + 头顶旋转小星星 -->
                    <path d="M30 48 L39 53 L30 58" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M70 48 L61 53 L70 58" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M43 63 Q46.5 59 50 63 Q53.5 67 57 63" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
                    <!-- 眼角一滴委屈小眼泪 -->
                    <path d="M72 56 C76 58, 76 64, 72 64 C69 64, 69 58, 72 56 Z" fill="#76B9F0" stroke="${ink}" stroke-width="1.8"/>
                ` : `
                    <!-- 水汪汪双高光大黑豆眼 (低眼位黄金比例) -->
                    <circle cx="36" cy="52" r="4.8" fill="${ink}"/>
                    <circle cx="34.2" cy="50.2" r="1.9" fill="#FFFFFF"/>
                    <circle cx="37.5" cy="53.5" r="0.9" fill="#FFFFFF"/>

                    <circle cx="64" cy="52" r="4.8" fill="${ink}"/>
                    <circle cx="62.2" cy="50.2" r="1.9" fill="#FFFFFF"/>
                    <circle cx="65.5" cy="53.5" r="0.9" fill="#FFFFFF"/>

                    <!-- 小巧倒三角鼻头与软萌 ω 仓鼠嘴 -->
                    <ellipse cx="50" cy="56" rx="2.4" ry="1.7" fill="${ink}"/>
                    <path d="M44 60 Q47 64 50 59.5 Q53 64 56 60" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                `}

                <!-- 6. 胸前两只软乎乎的小圆手，捧着一块带孔三角芝士！ -->
                <polygon points="39,77 61,72 58,87 39,87" fill="${patch}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
                <circle cx="47" cy="81" r="2" fill="#FFFFFF"/>
                <ellipse cx="37" cy="77" rx="5.5" ry="4" transform="rotate(20 37 77)" fill="#FFFFFF" stroke="${ink}" stroke-width="2.6"/>
                <ellipse cx="63" cy="77" rx="5.5" ry="4" transform="rotate(-20 63 77)" fill="#FFFFFF" stroke="${ink}" stroke-width="2.6"/>

                <!-- 7. 头顶高定配饰或防弹铁锅盔 -->
                ${hatSvg}
            </svg>
        `;
    }

    // 🔨 精绘「软萌猫爪充气大玩具锤 (Poko Toy Hammer)」SVG（敲击时弹出，带砰砰打击星芒！）
    function buildCuteToyHammerSvg(theme) {
        const ink = theme.border;
        const hCol = theme.hammerCol;
        return `
            <svg viewBox="0 0 100 100" width="100%" height="100%">
                <!-- 敲击砰砰漫画星芒特效 -->
                <polygon points="18,48 8,38 22,36 20,22 32,30 42,18 44,32 58,28 48,40 56,52 42,50 34,62 28,48"
                         fill="#FFFFFF" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
                <g transform="rotate(-32 55 55)">
                    <!-- 玩具锤圆润握把 -->
                    <rect x="49" y="50" width="12" height="38" rx="6" fill="#FFFFFF" stroke="${ink}" stroke-width="3"/>
                    <line x1="49" y1="68" x2="61" y2="68" stroke="${ink}" stroke-width="2.5"/>
                    <!-- 胖乎乎的胶囊充气大锤头 -->
                    <rect x="22" y="20" width="66" height="34" rx="16" fill="${hCol}" stroke="${ink}" stroke-width="3"/>
                    <!-- 锤头两侧软胶缓冲垫 -->
                    <ellipse cx="24" cy="37" rx="5" ry="13" fill="#FFFFFF" stroke="${ink}" stroke-width="2.8"/>
                    <ellipse cx="86" cy="37" rx="5" ry="13" fill="#FFFFFF" stroke="${ink}" stroke-width="2.8"/>
                    <!-- 锤头中央印着的软萌小猫爪肉垫图案 -->
                    <ellipse cx="55" cy="40" rx="5.5" ry="4.2" fill="#FFFFFF"/>
                    <circle cx="48" cy="33" r="2.3" fill="#FFFFFF"/>
                    <circle cx="55" cy="31" r="2.3" fill="#FFFFFF"/>
                    <circle cx="62" cy="33" r="2.3" fill="#FFFFFF"/>
                </g>
            </svg>
        `;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤🤍 核心3：复古甜品街机厅 UI 样式 + 真实立体洞穴遮罩动画 (从洞里丝滑钻出缩回)
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-wk-css";
    st.textContent = `
        @keyframes wkMoleSpringUp {
            0%   { transform: translateY(100%) scale(0.85, 1.15); }
            65%  { transform: translateY(-6%) scale(1.06, 0.94); }
            100% { transform: translateY(0%) scale(1, 1); }
        }
        @keyframes wkHammerBonk {
            0%   { transform: translate(15px, -20px) rotate(35deg) scale(0.7); opacity: 0; }
            35%  { transform: translate(0, 0) rotate(-18deg) scale(1.12); opacity: 1; }
            75%  { transform: translate(0, 2px) rotate(-10deg) scale(1); opacity: 1; }
            100% { transform: translate(0, -8px) rotate(0deg) scale(0.9); opacity: 0; }
        }
        @keyframes wkCellShake {
            0%, 100% { transform: translate(0, 0); }
            25% { transform: translate(-5px, 3px); }
            50% { transform: translate(5px, -3px); }
            75% { transform: translate(-4px, 2px); }
        }

        #st-wk-overlay, #st-wk-overlay *, #st-wk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important;
        }
        #st-wk-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-wk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #191F28 !important; color: #FFFFFF !important;
            border: 2px solid #FFFFFF !important; border-radius: 999px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 800 !important; text-align: center !important;
        }
        #st-wk-toast.show { display: flex !important; }

        #st-wk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: var(--wk-bg, #F2F4F7) !important; color: var(--wk-border, #191F28) !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-wk-overlay.open { display: flex !important; }

        /* 1. 顶部安全区导航栏 */
        #st-wk-overlay .wk-header {
            flex: 0 0 auto !important; background: var(--wk-cabinet, #FFFFFF) !important;
            border-bottom: 2px solid var(--wk-border, #191F28) !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 14px 10px 14px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        }
        #st-wk-overlay .wk-pill {
            height: 32px !important; padding: 0 11px !important; border-radius: 999px !important;
            background: var(--wk-tile-bg, #F8F9FB) !important;
            border: 2px solid var(--wk-border, #191F28) !important; color: var(--wk-border, #191F28) !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-wk-overlay .wk-pill.dark {
            background: var(--wk-border, #191F28) !important; color: #FFFFFF !important;
        }
        #st-wk-overlay .wk-pill:active { transform: scale(0.95) !important; }

        /* 2. 中间街机主体舞台 */
        #st-wk-overlay .wk-body {
            flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important; max-width: 460px !important;
            margin: 0 auto !important; padding: 10px 14px !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important; gap: 10px !important;
        }

        /* 顶部街机仪表盘卡片 */
        #st-wk-overlay .wk-dashboard {
            background: var(--wk-cabinet, #FFFFFF) !important;
            border: 2.5px solid var(--wk-border, #191F28) !important; border-radius: 22px !important;
            padding: 10px 14px !important; display: flex !important; flex-direction: column !important; gap: 7px !important;
        }
        #st-wk-overlay .wk-bar-track {
            width: 100% !important; height: 12px !important; background: var(--wk-tile-bg, #F2F4F7) !important;
            border-radius: 999px !important; overflow: hidden !important;
            border: 2px solid var(--wk-border, #191F28) !important;
        }
        #st-wk-overlay .wk-bar-fill {
            height: 100% !important; background: var(--wk-accent, #191F28) !important;
            border-radius: 999px !important; transition: width 0.16s ease !important;
        }

        /* 🕳️ 3×3 立体街机地洞矩阵 */
        #st-wk-overlay .wk-grid {
            flex: 1 1 0% !important; min-height: 0 !important;
            background: var(--wk-cabinet, #FFFFFF) !important;
            border: 2.5px solid var(--wk-border, #191F28) !important; border-radius: 26px !important;
            padding: 12px !important;
            display: grid !important; grid-template-columns: repeat(3, 1fr) !important; grid-template-rows: repeat(3, 1fr) !important;
            gap: 10px !important;
        }

        /* 单个立体曲奇洞穴地块（带底部立体厚度边框！） */
        #st-wk-overlay .wk-hole-cell {
            position: relative !important;
            background: var(--wk-tile-bg, #F8F9FB) !important;
            border: 2.2px solid var(--wk-border, #191F28) !important;
            border-bottom-width: 5px !important;
            border-radius: 22px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: flex-end !important;
            padding-bottom: 8px !important; overflow: hidden !important; cursor: pointer !important;
        }
        #st-wk-overlay .wk-hole-cell:active {
            transform: translateY(2px) !important;
            border-bottom-width: 3px !important;
        }
        #st-wk-overlay .wk-hole-cell.shake-hit {
            animation: wkCellShake 0.26s ease !important;
        }

        /* 洞口后方阴影与前方遮罩：让仓鼠看起来是真正从洞穴里往上钻出来的！ */
        #st-wk-overlay .wk-burrow-stage {
            position: relative !important;
            width: 86% !important; height: 88% !important;
            display: flex !important; align-items: flex-end !important; justify-content: center !important;
        }
        /* 深色椭圆地洞内壁 */
        #st-wk-overlay .wk-pit-back {
            position: absolute !important; bottom: 2px !important;
            width: 88% !important; height: 26px !important; border-radius: 50% !important;
            background: var(--wk-hole-back, #191F28) !important;
            border: 2.5px solid var(--wk-border, #191F28) !important;
            z-index: 1 !important;
        }
        /* 洞口外圈立体泥土/奶油环 */
        #st-wk-overlay .wk-pit-rim {
            position: absolute !important; bottom: 0px !important;
            width: 96% !important; height: 15px !important;
            border-radius: 0 0 20px 20px !important;
            background: var(--wk-hole-rim, #E5E8EB) !important;
            border: 2.2px solid var(--wk-border, #191F28) !important;
            border-top: none !important;
            z-index: 4 !important; pointer-events: none !important;
        }

        /* 钻出来的奶fufu小仓鼠精灵 */
        #st-wk-overlay .wk-mole-sprite {
            position: absolute !important; bottom: 6px !important;
            width: 78px !important; height: 75px !important;
            z-index: 3 !important; pointer-events: none !important;
            transform-origin: bottom center !important;
            animation: wkMoleSpringUp 0.18s cubic-bezier(0.34, 1.56, 0.64, 1) forwards !important;
        }

        /* 软萌猫爪充气大锤敲击特效 */
        #st-wk-overlay .wk-hammer-fx {
            position: absolute !important; inset: 0 !important;
            margin: auto !important; width: 78px !important; height: 78px !important;
            z-index: 6 !important; pointer-events: none !important;
            animation: wkHammerBonk 0.34s ease-out forwards !important;
        }

        /* 3. 底部心机技能栏 */
        #st-wk-overlay .wk-footer {
            flex: 0 0 auto !important; background: var(--wk-cabinet, #FFFFFF) !important;
            border-top: 2px solid var(--wk-border, #191F28) !important;
            padding: 10px 14px calc(14px + env(safe-area-inset-bottom, 6px)) 14px !important;
            display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-wk-overlay .wk-skill-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important;
        }
        #st-wk-overlay .wk-skill-btn {
            flex: 1 !important; height: 42px !important; border-radius: 14px !important;
            background: var(--wk-tile-bg, #F2F4F7) !important;
            border: 2px solid var(--wk-border, #191F28) !important;
            border-bottom-width: 4px !important;
            color: var(--wk-border, #191F28) !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important;
        }
        #st-wk-overlay .wk-skill-btn.on {
            background: var(--wk-border, #191F28) !important; color: #FFFFFF !important;
        }

        /* 右下角真实自由打字聊天悬浮窗 */
        #st-wk-overlay .wk-chat-hud {
            position: absolute !important; right: 16px !important;
            bottom: calc(74px + env(safe-area-inset-bottom, 6px)) !important;
            z-index: 40 !important; width: min(64vw, 248px) !important;
            background: rgba(255, 255, 255, 0.97) !important;
            border: 2.2px solid var(--wk-border, #191F28) !important; border-radius: 16px !important;
            padding: 8px 10px !important; display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-wk-overlay .wk-chat-hud.collapsed {
            width: auto !important; height: 30px !important; padding: 0 12px !important;
            border-radius: 999px !important; background: var(--wk-border, #191F28) !important; justify-content: center !important;
        }
        #st-wk-overlay .wk-chat-hud.collapsed .wk-chat-body { display: none !important; }
        #st-wk-overlay .wk-chat-hud.collapsed #wk-toggle-chat span { color: #FFFFFF !important; font-size: 10.5px !important; }
        #st-wk-overlay .wk-chat-list {
            max-height: 68px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 3px !important; font-size: 10.5px !important;
        }
        #st-wk-overlay .wk-chat-inp {
            flex: 1 !important; min-width: 0 !important; height: 28px !important;
            background: #F2F4F7 !important; border: 1.5px solid var(--wk-border, #191F28) !important; border-radius: 8px !important;
            padding: 0 8px !important; font-size: 11.5px !important; font-weight: 700 !important; color: #191F28 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-wk-toast";
    doc.body.appendChild(toastEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-wk-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心4：双人联机打地鼠状态机与高智商 AI 陪练
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentTopic = "", friendOnline = false;

    let gameState = {
        running: true,
        timeLeft: 45,
        moleHp: 3,
        cheesePct: 0,
        activeHole: 4,         // 开局默认在正中间 5 号洞探头，一眼就能看到超萌小仓鼠！
        bombHole: -1,
        moleShieldUntil: 0,
        moleDizzyUntil: 0,
        hammerStunUntil: 0,
        placingBombMode: false,
        lastHitHole: -1,
        lastHitTime: 0,
        lastBubble: "",
        lastBubbleUntil: 0
    };

    function applyThemeVariables() {
        const s = loadSave();
        const th = ARCADE_THEMES[s.themeIdx % ARCADE_THEMES.length] || ARCADE_THEMES[0];
        overlay.style.setProperty("--wk-bg", th.bg);
        overlay.style.setProperty("--wk-cabinet", th.cabinet);
        overlay.style.setProperty("--wk-border", th.border);
        overlay.style.setProperty("--wk-tile-bg", th.tileBg);
        overlay.style.setProperty("--wk-tile-border", th.tileBorder);
        overlay.style.setProperty("--wk-hole-back", th.holeBack);
        overlay.style.setProperty("--wk-hole-rim", th.holeRim);
        overlay.style.setProperty("--wk-accent", th.accent);
    }

    function resetRound(broadcast = false) {
        gameState.running = true;
        gameState.timeLeft = 45;
        gameState.moleHp = 3;
        gameState.cheesePct = 0;
        gameState.activeHole = 4;
        gameState.bombHole = -1;
        gameState.moleShieldUntil = 0;
        gameState.moleDizzyUntil = 0;
        gameState.hammerStunUntil = 0;
        gameState.placingBombMode = false;
        refreshBoardDOM();

        if (broadcast) publish({ type: "NEW_ROUND" });
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    async function connectRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const s = loadSave(); s.roomCode = clean; saveGame(s);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }
            if (win.__smtWhackHbTimer) clearInterval(win.__smtWhackHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_wk2_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtWhackMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                    if (!err) {
                        const cur = loadSave();
                        publish({ type: "JOIN", name: cur.myName, role: cur.myRole, hatIdx: cur.hatIdx });
                        refreshBoardDOM();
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
                    if (data.name) { cur.friendName = data.name; saveGame(cur); }
                    if (Number.isFinite(data.hatIdx)) { cur.hatIdx = data.hatIdx; saveGame(cur); }

                    if (data.type === "JOIN") {
                        if (data.role === cur.myRole) {
                            cur.myRole = data.role === "MOLE" ? "HAMMER" : "MOLE";
                            saveGame(cur);
                        }
                        publish({ type: "ACK", name: cur.myName, role: cur.myRole, hatIdx: cur.hatIdx });
                        showToast(`好友「${cur.friendName}」已连线！${cur.myRole === "MOLE" ? "你当小仓鼠钻洞，小心TA的锤子！" : "TA当小仓鼠，快拿猫爪锤敲TA！"}`);
                        resetRound(false);
                    } else if (data.type === "ACK") {
                        refreshBoardDOM();
                    } else if (data.type === "SWAP_ROLE") {
                        cur.myRole = data.theirNewRole === "MOLE" ? "HAMMER" : "MOLE";
                        saveGame(cur);
                        showToast(`双方已互换身份！现在由你扮演：${cur.myRole === "MOLE" ? "小仓鼠地鼠" : "持锤猎人"}`);
                        resetRound(false);
                    } else if (data.type === "MOLE_MOVE") {
                        gameState.activeHole = data.activeHole;
                        gameState.bombHole = data.bombHole;
                        gameState.moleShieldUntil = data.shieldUntil || 0;
                        gameState.cheesePct = data.cheesePct || gameState.cheesePct;
                        refreshBoardDOM();
                    } else if (data.type === "HAMMER_STRIKE") {
                        handleHammerStrikeOnHole(data.holeIdx, false);
                    } else if (data.type === "NEW_ROUND") {
                        resetRound(false);
                        showToast("新一局开始！");
                    } else if (data.type === "CHAT" && data.text) {
                        gameState.lastBubble = `${data.name || cur.friendName}: ${data.text}`;
                        gameState.lastBubbleUntil = Date.now() + 4500;
                        cur.chatMsgs = cur.chatMsgs || [];
                        cur.chatMsgs.push({ sender: "FRIEND", name: data.name || cur.friendName, text: data.text });
                        saveGame(cur);
                        refreshChatListDOM();
                        refreshBoardDOM();
                    }
                } catch (e) {}
            });

            win.__smtWhackHbTimer = setInterval(() => {
                if (mqttClient && mqttClient.connected && currentTopic) publish({ type: "HB", name: loadSave().myName });
            }, 3500);
        } catch (e) {}
    }

    function handleHammerStrikeOnHole(holeIdx, isLocalClick) {
        if (!gameState.running) return;
        const now = Date.now();
        if (now < gameState.hammerStunUntil) {
            if (isLocalClick) showToast("猫爪锤被炸弹震麻中，请稍候！");
            return;
        }

        gameState.lastHitHole = holeIdx;
        gameState.lastHitTime = now;

        if (isLocalClick) {
            publish({ type: "HAMMER_STRIKE", holeIdx });
        }

        if (holeIdx === gameState.bombHole) {
            gameState.bombHole = -1;
            gameState.hammerStunUntil = now + 2400;
            showToast("BOOM！砸中了伪装炸弹，锤子麻痹 2.4 秒！");
            refreshBoardDOM();
            return;
        }

        if (holeIdx === gameState.activeHole) {
            if (now < gameState.moleShieldUntil) {
                gameState.moleShieldUntil = 0;
                showToast("铛！！小仓鼠戴着【防弹铁锅盔】挡住了这一锤！");
            } else {
                gameState.moleHp = Math.max(0, gameState.moleHp - 1);
                gameState.moleDizzyUntil = now + 950;
                showToast(`暴击敲中！！小仓鼠眼冒金星，剩余生命 ${gameState.moleHp}/3`);

                if (gameState.moleHp <= 0) {
                    finishRound("HAMMER", "小仓鼠被敲晕3次打倒啦！持锤猎人获胜！");
                    return;
                }
            }
        }
        refreshBoardDOM();
    }

    function finishRound(winnerRole, reasonMsg) {
        if (!gameState.running) return;
        gameState.running = false;
        const s = loadSave();
        if (s.myRole === winnerRole) s.myWins = (s.myWins || 0) + 1;
        else s.friendWins = (s.friendWins || 0) + 1;
        saveGame(s);
        showToast(reasonMsg);
        refreshBoardDOM();
    }

    function stepGameTick() {
        if (!overlay.classList.contains("open") || !gameState.running) return;
        const now = Date.now();
        const s = loadSave();

        if (gameState.activeHole !== -1 && now >= gameState.moleDizzyUntil) {
            gameState.cheesePct = Math.min(100, +(gameState.cheesePct + 2.6).toFixed(1));
            if (gameState.cheesePct >= 100) {
                finishRound("MOLE", "小仓鼠偷吃光了 100% 芝士！地鼠大获全胜！");
                return;
            }
        }

        if (gameState.moleDizzyUntil > 0 && now >= gameState.moleDizzyUntil) {
            gameState.moleDizzyUntil = 0;
            gameState.activeHole = -1;
        }

        if (!friendOnline) {
            if (s.myRole === "HAMMER") {
                if (Math.random() < 0.28 && now >= gameState.moleDizzyUntil) {
                    if (gameState.activeHole === -1 || Math.random() < 0.48) {
                        gameState.activeHole = Math.floor(Math.random() * 9);
                        if (Math.random() < 0.25 && gameState.bombHole === -1) {
                            const bh = Math.floor(Math.random() * 9);
                            if (bh !== gameState.activeHole) gameState.bombHole = bh;
                        }
                    } else {
                        gameState.activeHole = -1;
                    }
                }
            } else {
                if (gameState.activeHole !== -1 && now >= gameState.hammerStunUntil && Math.random() < 0.22) {
                    const target = (Math.random() < 0.70)
                        ? gameState.activeHole
                        : (gameState.bombHole !== -1 && Math.random() < 0.5 ? gameState.bombHole : Math.floor(Math.random() * 9));
                    handleHammerStrikeOnHole(target, false);
                }
            }
        }

        win.__wkTickCounter = (win.__wkTickCounter || 0) + 1;
        if (win.__wkTickCounter % 5 === 0) {
            gameState.timeLeft = Math.max(0, gameState.timeLeft - 1);
            if (gameState.timeLeft <= 0) {
                finishRound("MOLE", "45秒时间到！小仓鼠成功存活未被击倒，地鼠获胜！");
                return;
            }
        }

        refreshBoardDOM();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心5：渲染立体地洞、哈姆太郎仓鼠精灵与猫爪玩具大锤
    // ══════════════════════════════════════════════════════════════════════════
    function refreshBoardDOM() {
        const s = loadSave();
        applyThemeVariables();
        const th = ARCADE_THEMES[s.themeIdx % ARCADE_THEMES.length] || ARCADE_THEMES[0];
        const hatObj = HAMSTER_HATS[s.hatIdx % HAMSTER_HATS.length] || HAMSTER_HATS[0];

        const now = Date.now();
        const isMeMole = s.myRole === "MOLE";
        const molePlayerName = isMeMole ? `${s.myName}(我)` : s.friendName;

        const roleBanner = doc.getElementById("wk-role-banner");
        if (roleBanner) {
            roleBanner.textContent = isMeMole
                ? `你是【小仓鼠地鼠】：点击任意洞口钻出偷吃芝士，再点一下立刻缩回洞底躲避猫爪锤！`
                : `你是【持锤猎人】：紧盯 9 个洞口，趁「${s.friendName}」探头瞬间用猫爪锤敲晕TA！`;
        }

        const hpBox = doc.getElementById("wk-hp-box");
        if (hpBox) {
            hpBox.style.color = th.accent;
            hpBox.innerHTML = [1, 2, 3].map((i) => i <= gameState.moleHp ? SVG.heartFull : SVG.heartEmpty).join("");
        }

        const timeEl = doc.getElementById("wk-time-txt");
        if (timeEl) timeEl.textContent = `${gameState.timeLeft}s`;

        const cheeseFill = doc.getElementById("wk-cheese-fill");
        const cheeseTxt = doc.getElementById("wk-cheese-txt");
        if (cheeseFill) cheeseFill.style.width = `${gameState.cheesePct}%`;
        if (cheeseTxt) cheeseTxt.textContent = `偷吃芝士进度: ${Math.floor(gameState.cheesePct)}% (满100%仓鼠胜)`;

        const scoreEl = doc.getElementById("wk-score-pill");
        if (scoreEl) scoreEl.textContent = `${s.myWins || 0} : ${s.friendWins || 0}`;

        const hatBtn = doc.getElementById("wk-btn-hat");
        if (hatBtn) hatBtn.textContent = `头饰: ${hatObj.name}`;

        const bubbleBar = doc.getElementById("wk-top-bubble");
        if (bubbleBar) {
            if (gameState.lastBubble && now < gameState.lastBubbleUntil) {
                bubbleBar.textContent = gameState.lastBubble;
                bubbleBar.style.display = "block";
            } else {
                bubbleBar.style.display = "none";
            }
        }

        for (let i = 0; i < 9; i++) {
            const cell = doc.getElementById(`wk-hole-${i}`);
            if (!cell) continue;

            const isHitNow = (gameState.lastHitHole === i && now - gameState.lastHitTime < 340);
            cell.classList.toggle("shake-hit", isHitNow);

            let spriteHtml = "";
            let badgeHtml = "";

            if (gameState.activeHole === i) {
                const mState = now < gameState.moleDizzyUntil ? "dizzy" : (now < gameState.moleShieldUntil ? "shield" : "up");
                spriteHtml = `
                    <div class="wk-mole-sprite">
                        ${buildCuteChubbyHamsterSvg(mState, th, hatObj.id)}
                    </div>
                `;
                badgeHtml = `
                    <div style="position:absolute;top:5px;left:0;right:0;text-align:center;z-index:5;">
                        <span style="background:${th.border};color:#FFFFFF;font-size:10px;font-weight:800;padding:1px 7px;border-radius:999px;">
                            ${molePlayerName.replace(/</g, "&lt;")}
                        </span>
                    </div>
                `;
            } else if (gameState.bombHole === i) {
                spriteHtml = `
                    <div class="wk-mole-sprite">
                        ${buildCuteChubbyHamsterSvg("bomb", th, hatObj.id)}
                    </div>
                `;
                badgeHtml = `
                    <div style="position:absolute;top:5px;left:0;right:0;text-align:center;z-index:5;">
                        <span style="background:${th.border};color:#FFFFFF;font-size:10px;font-weight:800;padding:1px 7px;border-radius:999px;">
                            ${(isMeMole ? "替身炸弹" : molePlayerName).replace(/</g, "&lt;")}
                        </span>
                    </div>
                `;
            }

            const hammerHtml = isHitNow ? `<div class="wk-hammer-fx">${buildCuteToyHammerSvg(th)}</div>` : "";

            const inner = `
                ${badgeHtml}
                <div class="wk-burrow-stage">
                    <div class="wk-pit-back"></div>
                    ${spriteHtml}
                    <div class="wk-pit-rim"></div>
                </div>
                ${hammerHtml}
            `;

            const stateKey = `${s.themeIdx}_${s.hatIdx}_${gameState.activeHole === i ? (now < gameState.moleDizzyUntil ? "D" : (now < gameState.moleShieldUntil ? "S" : "U")) : ""}_${gameState.bombHole === i ? "B" : ""}_${isHitNow ? "H" : ""}_${molePlayerName}`;
            if (cell.__lastKey !== stateKey) {
                cell.__lastKey = stateKey;
                cell.innerHTML = inner;
            }
        }

        const skillRow = doc.getElementById("wk-skill-row");
        if (skillRow) {
            if (!gameState.running) {
                skillRow.innerHTML = `
                    <div class="wk-skill-btn on" id="wk-btn-restart" style="height:44px!important;font-size:13px!important;">
                        <span>再来一局 (点此重开)</span>
                    </div>
                `;
                const rb = doc.getElementById("wk-btn-restart");
                if (rb) rb.onclick = () => resetRound(true);
            } else if (isMeMole) {
                const expectedMode = "MOLE_SKILLS_" + (gameState.placingBombMode ? "1" : "0");
                if (skillRow.getAttribute("data-mode") !== expectedMode) {
                    skillRow.setAttribute("data-mode", expectedMode);
                    skillRow.innerHTML = `
                        <div class="wk-skill-btn ${gameState.placingBombMode ? "on" : ""}" id="wk-sk-bomb">
                            <span>${gameState.placingBombMode ? "点任意洞放炸弹" : "塞替身炸弹"}</span>
                        </div>
                        <div class="wk-skill-btn" id="wk-sk-shield">
                            <span>戴防弹铁锅(3秒)</span>
                        </div>
                        <div class="wk-skill-btn" id="wk-sk-hide">
                            <span>立刻缩回洞底</span>
                        </div>
                    `;
                    doc.getElementById("wk-sk-bomb").onclick = () => {
                        gameState.placingBombMode = !gameState.placingBombMode;
                        refreshBoardDOM();
                    };
                    doc.getElementById("wk-sk-shield").onclick = () => {
                        gameState.moleShieldUntil = Date.now() + 3000;
                        publish({ type: "MOLE_MOVE", activeHole: gameState.activeHole, bombHole: gameState.bombHole, shieldUntil: gameState.moleShieldUntil, cheesePct: gameState.cheesePct });
                        showToast("已戴上【防弹铁锅盔】3 秒无敌！");
                        refreshBoardDOM();
                    };
                    doc.getElementById("wk-sk-hide").onclick = () => {
                        gameState.activeHole = -1;
                        publish({ type: "MOLE_MOVE", activeHole: -1, bombHole: gameState.bombHole, shieldUntil: gameState.moleShieldUntil, cheesePct: gameState.cheesePct });
                        refreshBoardDOM();
                    };
                }
            } else {
                if (skillRow.getAttribute("data-mode") !== "HAMMER_SKILLS") {
                    skillRow.setAttribute("data-mode", "HAMMER_SKILLS");
                    skillRow.innerHTML = `
                        <div class="wk-skill-btn on" style="pointer-events:none;">
                            <span>点击探头的小仓鼠即可挥动猫爪锤敲击（小心避开带引线的假炸弹！）</span>
                        </div>
                    `;
                }
            }
        }
    }

    function sendChatMessage(rawText) {
        const txt = String(rawText || "").trim();
        if (!txt) return;
        const s = loadSave();
        gameState.lastBubble = `${s.myName}: ${txt}`;
        gameState.lastBubbleUntil = Date.now() + 4500;

        s.chatMsgs = s.chatMsgs || [];
        s.chatMsgs.push({ sender: "ME", name: s.myName, text: txt });
        if (s.chatMsgs.length > 35) s.chatMsgs.shift();
        saveGame(s);

        publish({ type: "CHAT", name: s.myName, text: txt });
        refreshChatListDOM();
        refreshBoardDOM();
    }

    function refreshChatListDOM() {
        const listEl = doc.getElementById("wk-chat-list");
        if (!listEl) return;
        const s = loadSave();
        listEl.innerHTML = (s.chatMsgs || []).slice(-6).map((m) => {
            if (m.sender === "SYS") return `<div style="color:#8B95A1;font-size:10px;">${m.text}</div>`;
            return `
                <div style="color:#191F28;word-break:break-all;">
                    <b style="font-weight:800;">${(m.name || "搭档").replace(/</g, "&lt;")}:</b>
                    <span> ${(m.text || "").replace(/</g, "&lt;")}</span>
                </div>
            `;
        }).join("");
        listEl.scrollTop = listEl.scrollHeight;
    }

    function renderApp() {
        const s = loadSave();
        const holesHtml = Array.from({ length: 9 }, (_, idx) => `
            <div class="wk-hole-cell" id="wk-hole-${idx}" data-hidx="${idx}"></div>
        `).join("");

        overlay.innerHTML = `
            <div class="wk-header">
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="wk-pill" id="wk-btn-exit">${SVG.back}<span>退出</span></span>
                    <span class="wk-pill" id="wk-score-pill">${s.myWins || 0} : ${s.friendWins || 0}</span>
                </div>
                <div style="display:flex;align-items:center;gap:5px;">
                    <span class="wk-pill" id="wk-btn-theme">${SVG.palette}<span>换配色</span></span>
                    <span class="wk-pill" id="wk-btn-hat">头饰</span>
                    <span class="wk-pill" id="wk-btn-swap">${SVG.swap}<span>换身份</span></span>
                    <span class="wk-pill dark" id="wk-btn-room">#${s.roomCode}</span>
                </div>
            </div>

            <div class="wk-body">
                <div class="wk-dashboard">
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:11.5px;font-weight:800;">仓鼠体力:</span>
                            <div id="wk-hp-box" style="display:inline-flex;align-items:center;gap:4px;"></div>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span id="wk-btn-rename" style="font-size:11px;font-weight:800;cursor:pointer;text-decoration:underline;">改名字</span>
                            <span id="wk-time-txt" style="font-size:12.5px;font-weight:900;background:var(--wk-tile-bg);padding:2px 10px;border-radius:999px;border:2px solid var(--wk-border);">45s</span>
                        </div>
                    </div>

                    <div class="wk-bar-track">
                        <div class="wk-bar-fill" id="wk-cheese-fill" style="width:0%;"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span id="wk-cheese-txt" style="font-size:10.5px;font-weight:800;opacity:0.8;">偷吃芝士进度: 0%</span>
                        <span style="font-size:10px;font-weight:700;opacity:0.65;">被打晕3次即输</span>
                    </div>
                    <div id="wk-role-banner" style="font-size:11px;font-weight:800;background:var(--wk-tile-bg);padding:6px 10px;border-radius:12px;border:1.5px solid var(--wk-tile-border);"></div>
                    <div id="wk-top-bubble" style="display:none;font-size:11.5px;font-weight:800;color:#FFFFFF;background:var(--wk-border);padding:5px 12px;border-radius:999px;text-align:center;"></div>
                </div>

                <div class="wk-grid" id="wk-grid">
                    ${holesHtml}
                </div>
            </div>

            <div class="wk-chat-hud ${s.chatCollapsed ? "collapsed" : ""}" id="wk-chat-hud">
                <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" id="wk-toggle-chat">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;">
                        ${SVG.chat}<span id="wk-chat-fold-txt">${s.chatCollapsed ? "打字聊天" : "消息记录 (收起)"}</span>
                    </span>
                </div>
                <div class="wk-chat-body" style="display:flex;flex-direction:column;gap:5px;">
                    <div class="wk-chat-list" id="wk-chat-list"></div>
                    <div style="display:flex;align-items:center;gap:4px;">
                        <input type="text" class="wk-chat-inp" id="wk-chat-inp" placeholder="点此真实打字挑衅对方…" autocomplete="off" />
                        <span class="wk-pill dark" id="wk-chat-send" style="height:28px!important;padding:0 9px!important;">${SVG.send}</span>
                    </div>
                </div>
            </div>

            <div class="wk-footer">
                <div class="wk-skill-row" id="wk-skill-row"></div>
            </div>
        `;

        refreshBoardDOM();
        refreshChatListDOM();

        doc.getElementById("wk-btn-exit").onclick = () => overlay.classList.remove("open");

        // 一键切换 4 套街机配色（首尔黑白灰 / 草莓牛奶粉 / 焦糖奶油布丁 / 海盐苏打蓝）
        doc.getElementById("wk-btn-theme").onclick = () => {
            const cur = loadSave();
            cur.themeIdx = ((cur.themeIdx || 0) + 1) % ARCADE_THEMES.length;
            saveGame(cur);
            const th = ARCADE_THEMES[cur.themeIdx];
            showToast(`已切换街机主题色：【${th.name}】`);
            refreshBoardDOM();
        };

        // 一键切换 6 套软萌仓鼠头饰
        doc.getElementById("wk-btn-hat").onclick = () => {
            const cur = loadSave();
            cur.hatIdx = ((cur.hatIdx || 0) + 1) % HAMSTER_HATS.length;
            saveGame(cur);
            publish({ type: "JOIN", name: cur.myName, role: cur.myRole, hatIdx: cur.hatIdx });
            showToast(`已为小仓鼠换上：【${HAMSTER_HATS[cur.hatIdx].name}】`);
            refreshBoardDOM();
        };

        doc.getElementById("wk-btn-swap").onclick = () => {
            const cur = loadSave();
            cur.myRole = cur.myRole === "MOLE" ? "HAMMER" : "MOLE";
            saveGame(cur);
            publish({ type: "SWAP_ROLE", theirNewRole: cur.myRole });
            showToast(`已切换身份！现在由你扮演：${cur.myRole === "MOLE" ? "小仓鼠地鼠" : "持锤猎人"}`);
            resetRound(false);
        };

        doc.getElementById("wk-btn-room").onclick = () => {
            const r = prompt("输入双人联机 4 位房间号：", loadSave().roomCode || "0520");
            if (r && r.trim()) {
                connectRoom(r.trim());
                showToast(`已进入打地鼠房间 #${r.trim()}`);
            }
        };

        doc.getElementById("wk-btn-rename").onclick = () => {
            const cur = loadSave();
            const n = prompt("输入你的专属昵称：", cur.myName || "我");
            if (n && n.trim()) {
                cur.myName = n.trim();
                saveGame(cur);
                publish({ type: "JOIN", name: cur.myName, role: cur.myRole, hatIdx: cur.hatIdx });
                refreshBoardDOM();
            }
        };

        overlay.querySelectorAll("[data-hidx]").forEach((cell) => {
            cell.onclick = () => {
                if (!gameState.running) return;
                const hIdx = Number(cell.getAttribute("data-hidx"));
                const cur = loadSave();

                if (cur.myRole === "MOLE") {
                    if (Date.now() < gameState.moleDizzyUntil) {
                        showToast("正在眼冒金星晕眩中，暂时动不了！");
                        return;
                    }
                    if (gameState.placingBombMode) {
                        gameState.bombHole = hIdx;
                        gameState.placingBombMode = false;
                        showToast(`已在 ${hIdx + 1} 号洞布下【伪装炸弹】！`);
                    } else {
                        gameState.activeHole = (gameState.activeHole === hIdx) ? -1 : hIdx;
                    }
                    publish({
                        type: "MOLE_MOVE",
                        activeHole: gameState.activeHole,
                        bombHole: gameState.bombHole,
                        shieldUntil: gameState.moleShieldUntil,
                        cheesePct: gameState.cheesePct
                    });
                    refreshBoardDOM();
                } else {
                    handleHammerStrikeOnHole(hIdx, true);
                }
            };
        });

        const chatHud = doc.getElementById("wk-chat-hud");
        doc.getElementById("wk-toggle-chat").onclick = () => {
            const cur = loadSave();
            cur.chatCollapsed = !cur.chatCollapsed;
            saveGame(cur);
            chatHud.classList.toggle("collapsed", cur.chatCollapsed);
            const ft = doc.getElementById("wk-chat-fold-txt");
            if (ft) ft.textContent = cur.chatCollapsed ? "打字聊天" : "消息记录 (收起)";
        };

        const chatInp = doc.getElementById("wk-chat-inp");
        const doSend = () => {
            if (!chatInp || !chatInp.value.trim()) return;
            sendChatMessage(chatInp.value);
            chatInp.value = "";
        };
        doc.getElementById("wk-chat-send").onclick = doSend;
        chatInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                doSend();
                chatInp.blur();
            }
        });
    }

    function openWhackApp() {
        const latestRoom = loadSave().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectRoom(latestRoom);
        overlay.classList.add("open");
        renderApp();
        resetRound(false);
    }
    win.__smtOpenWhackApp = openWhackApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-whack")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-whack"; tile.setAttribute("data-app", "whack");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "打地鼠";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "두더지 대결";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "1V1";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#191F28" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="9" r="2.5"/><circle cx="17" cy="9" r="2.5"/><path d="M5 19c-1-4 0-9 7-9s8 5 7 9"/><ellipse cx="12" cy="19" rx="9" ry="2.5"/><circle cx="9.5" cy="14" r="1" fill="#191F28"/><circle cx="14.5" cy="14" r="1" fill="#191F28"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openWhackApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtWhackMountTimer = setInterval(mountDesktopIcon, 1000);
    win.__smtWhackLoop = setInterval(stepGameTick, 200);

    setTimeout(() => connectRoom(loadSave().roomCode || "0520"), 400);
})();
