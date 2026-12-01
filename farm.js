// ==========================================================================
// 🌾🤍 【Sumoul 星轨贴边轮盘 × 韩国星露谷物语 Mod 联机庄园 v2.0】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心突破：
// 1. 【自动贴边半隐藏 + 长按星轨圆环轮盘】：将原本占地方的大悬浮窗自动改造为「贴边半透明小胶囊(靠边隐藏一半)」！
//    👉 长按或点击悬浮球：沿着圆弧星轨弹出「🎧听歌 / 🌾星露谷 / 🎨画画 / 🙈隐藏」4颗轨道圆钮！
// 2. 【正统星露谷物语 (韩系柔和扁平 Mod 风)】：
//    ▫ 四季天气系统(春樱/夏雨/秋叶/冬雪，雨天自动免浇水) + 体力值(Energy) + 4大农具(锄头开垦/种子包/水壶/收获篮)！
//    ▫ 4大庄园场景Tab：「🌱 12格农场田地」、「🐄 牧场萌宠(小鸡产蛋/奶牛产奶/小狗好感)」、「🍷 工坊酿造(果酱/果酒加工)」、「📜 鹈鹕镇委托板」！
//    ▫ 支持跨手机联机：随时去好友的星露谷庄园偷菜、帮她喂鸡浇水！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_stardew_valley_v2";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21";
    const TOPIC_PREFIX = "sumoul_sv2_room_";
    const MY_CLIENT_ID = "sv_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmTickTimer) clearInterval(win.__smtFarmTickTimer);
    if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "st-orbit-ring", "ab-app-farm"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    function makeSvgUri(s) { return "data:image/svg+xml;utf8," + encodeURIComponent(s.trim()); }
    const FALLBACK_AVA_ME = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#EFF1F5"/><circle cx="60" cy="46" r="22" fill="#9AA3AE"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#9AA3AE"/></svg>`);
    const FALLBACK_AVA_FRIEND = makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F2F3F5"/><circle cx="60" cy="46" r="22" fill="#A6AEB8"/><path d="M22 108c6-24 22-36 38-36s32 12 38 36" fill="#A6AEB8"/></svg>`);

    function cleanAva(u, isMe = true) {
        const fb = isMe ? FALLBACK_AVA_ME : FALLBACK_AVA_FRIEND;
        if (!u || typeof u !== "string" || u.includes("unsplash.com") || u.includes("postimg.cc")) return fb;
        return u.startsWith("http://") ? u.replace(/^http:\/\//i, "https://") : u;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌾 星露谷物语 (Stardew Valley) 核心图鉴：作物、动物、工坊、四季与农具
    // ══════════════════════════════════════════════════════════════════════════
    const SEASONS = [
        { id: "spring", name: "春季 · 樱花季", icon: "🌸", bg: "#FAF6F7" },
        { id: "summer", name: "夏季 · 海风季", icon: "🌿", bg: "#F4F8F6" },
        { id: "autumn", name: "秋季 · 丰收季", icon: "🍁", bg: "#FAF6F2" },
        { id: "winter", name: "冬季 · 初雪季", icon: "❄️", bg: "#F4F6FA" }
    ];

    const WEATHERS = [
        { id: "sunny",  name: "晴朗微风", icon: "☀️", autoWater: false },
        { id: "rainy",  name: "绵绵细雨 (全庄园免浇水)", icon: "🌧️", autoWater: true },
        { id: "breeze", name: "花瓣漫舞 (生长加速)", icon: "🍃", autoWater: false }
    ];

    // 8 种星露谷经典作物
    const CROPS = {
        parsnip:     { id: "parsnip",     name: "防风草",   icon: "🥕", cost: 15,  sell: 38,  growSec: 30,  season: "春季" },
        cauliflower: { id: "cauliflower", name: "大花椰菜", icon: "🥦", cost: 35,  sell: 90,  growSec: 50,  season: "春季" },
        strawberry:  { id: "strawberry",  name: "甜心草莓", icon: "🍓", cost: 50,  sell: 130, growSec: 60,  season: "春季" },
        blueberry:   { id: "blueberry",   name: "阳光蓝莓", icon: "🫐", cost: 65,  sell: 170, growSec: 75,  season: "夏季" },
        melon:       { id: "melon",       name: "粉红甜瓜", icon: "🍉", cost: 85,  sell: 225, growSec: 90,  season: "夏季" },
        pumpkin:     { id: "pumpkin",     name: "黄金南瓜", icon: "🎃", cost: 110, sell: 295, growSec: 110, season: "秋季" },
        cranberry:   { id: "cranberry",   name: "蔓越莓果", icon: "🍒", cost: 140, sell: 370, growSec: 130, season: "秋季" },
        starfruit:   { id: "starfruit",   name: "星之杨桃", icon: "⭐", cost: 220, sell: 600, growSec: 160, season: "全季" }
    };

    // 牧场动物畜棚图鉴
    const ANIMALS_CFG = {
        chicken: { id: "chicken", name: "白羽小母鸡", icon: "🐔", cost: 180, prodName: "星露谷鸡蛋", prodIcon: "🥚", prodSell: 65,  cdSec: 45 },
        cow:     { id: "cow",     name: "奶油小奶牛", icon: "🐄", cost: 360, prodName: "香浓鲜牛奶", prodIcon: "🥛", prodSell: 135, cdSec: 70 },
        sheep:   { id: "sheep",   name: "云朵绵羊",   icon: "🐑", cost: 520, prodName: "松软羊绒卷", prodIcon: "🧶", prodSell: 210, cdSec: 95 },
        pig:     { id: "pig",     name: "松露小香猪", icon: "🐖", cost: 800, prodName: "顶级黑松露", prodIcon: "🍄", prodSell: 360, cdSec: 130 }
    };

    // 工坊酿造与手工加工配方（把收获的果实加工成高价商品！）
    const ARTISAN_RECIPES = [
        { id: "jam",    name: "罐装草莓果酱", icon: "🍯", reqCrop: "strawberry", reqName: "甜心草莓×1", sell: 280, brewSec: 40 },
        { id: "wine",   name: "陈年杨桃果酒", icon: "🍷", reqCrop: "starfruit",  reqName: "星之杨桃×1", sell: 1280, brewSec: 80 },
        { id: "cheese", name: "金质发酵奶酪", icon: "🧀", reqCrop: "cow_prod",   reqName: "香浓鲜牛奶×1", sell: 310, brewSec: 50 },
        { id: "soup",   name: "奶油南瓜浓汤", icon: "🍲", reqCrop: "pumpkin",    reqName: "黄金南瓜×1", sell: 620, brewSec: 60 }
    ];

    function ensureMqttLoaded() {
        if (win.mqtt) return Promise.resolve(win.mqtt);
        const cdns = ["https://lf9-cdn-tos.bytecdntp.com/cdn/expire-1-M/mqtt/4.3.7/mqtt.min.js", "https://cdn.jsdelivr.net/npm/mqtt@4.3.7/dist/mqtt.min.js", "https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"];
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

    // 12 块星露谷庄园土地（前 6 块默认已开垦，后 6 块可用锄头开荒！）
    function makeDefaultPlots() {
        return Array.from({ length: 12 }, (_, i) => ({
            idx: i,
            tilled: i < 6,      // 是否已用锄头开垦
            watered: false,     // 今日是否已浇水（浇水后生长速度翻倍！）
            cropId: "",
            plantedAt: 0,
            bonusSec: 0,
            stolenBy: []
        }));
    }

    function makeDefaultAnimals() {
        return [
            { id: "a_1", type: "chicken", name: "咕咕", hearts: 2, fedAt: Date.now() - 20000 }
        ];
    }

    function makeDefaultKegs() {
        return [
            { idx: 0, recipeId: "", startedAt: 0 },
            { idx: 1, recipeId: "", startedAt: 0 },
            { idx: 2, recipeId: "", startedAt: 0 }
        ];
    }

    function loadSvData() {
        let listenRoom = "0520", listenAva = "", listenName = "", listenFriend = null;
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_STORE_KEY) || "{}");
            if (ls.roomCode) listenRoom = ls.roomCode;
            if (ls.customAvatar) listenAva = ls.customAvatar;
            if (ls.neteaseUser?.nickname) listenName = ls.neteaseUser.nickname;
            if (ls.savedFriendProfile) listenFriend = ls.savedFriendProfile;
        } catch (e) {}

        const def = {
            roomCode: listenRoom,
            myName: listenName,
            myAva: listenAva,
            savedFriend: listenFriend,
            farmName: "星露谷云端庄园",
            dayCount: 1,
            seasonIdx: 0,
            weatherIdx: 0,
            energy: 100,
            maxEnergy: 100,
            coins: 260,
            exp: 0,
            activeTab: "field",      // 'field' (12格农田) | 'barn' (牧场萌宠) | 'winery' (工坊酿酒) | 'quest' (鹈鹕镇委托)
            activeTool: "seed",      // 'hoe' (锄头开荒) | 'seed' (播种) | 'water' (水壶浇水) | 'basket' (收割/偷菜)
            selectedSeed: "strawberry",
            plots: makeDefaultPlots(),
            animals: makeDefaultAnimals(),
            kegs: makeDefaultKegs(),
            bag: { strawberry: 1 },  // 仓库果实与产物库存
            petHearts: 3,            // 庄园小狗好感度
            questsDone: 0,
            logs: ["🌸 欢迎来到星露谷物语 (韩系联机 Mod) · 使用农具开垦播种，或坐小火车去好友庄园串门吧！"]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom;
            if (listenAva) s.myAva = listenAva;
            if (listenName) s.myName = listenName;
            if (!Array.isArray(s.plots) || s.plots.length !== 12) s.plots = makeDefaultPlots();
            if (!Array.isArray(s.animals)) s.animals = makeDefaultAnimals();
            if (!Array.isArray(s.kegs) || s.kegs.length !== 3) s.kegs = makeDefaultKegs();
            if (!s.bag || typeof s.bag !== "object") s.bag = { strawberry: 1 };
            if (!Array.isArray(s.logs)) s.logs = def.logs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveSvData(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    function getMyProfile(forNetwork = false) {
        const d = loadSvData();
        let name = d.myName || "农夫";
        let localUhd = "";
        try { localUhd = localStorage.getItem(LOCAL_HD_AVA_KEY) || ""; } catch (e) {}
        let ava = (!forNetwork && localUhd) ? localUhd : (d.myAva || localUhd || "");
        try { const ctx = win.SillyTavern?.getContext?.(); if (!d.myName && ctx?.name1) name = ctx.name1; } catch (e) {}
        return { name, ava: cleanAva(ava, true) };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 贴边半隐藏悬浮球 + 星轨圆环轮盘 + 韩国星露谷柔和扁平 Mod CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes svOrbitPop {
            0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.4); }
            100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
        @keyframes svToastIn {
            0%   { opacity: 0; transform: translate(-50%, -14px); }
            100% { opacity: 1; transform: translate(-50%, 0); }
        }

        /* 🔥 核心改造1：把原本占地方的听歌大悬浮窗改造为「自动贴边半隐藏小耳朵胶囊」！ */
        #st-lt-mini-island {
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease !important;
            padding: 4px 10px 4px 5px !important;
            max-width: 146px !important;
        }
        /* 当贴在左边缘静止时，自动向左侧缩进 68%，只露出一小截圆头，完全不挡聊天画面！ */
        #st-lt-mini-island.docked-left {
            left: 0px !important;
            border-radius: 0 999px 999px 0 !important;
            transform: translateX(-66%) !important;
            opacity: 0.68 !important;
        }
        /* 当贴在右边缘静止时，自动向右侧缩进 68% */
        #st-lt-mini-island.docked-right {
            left: calc(100vw - 146px) !important;
            border-radius: 999px 0 0 999px !important;
            transform: translateX(66%) !important;
            opacity: 0.68 !important;
        }
        #st-lt-mini-island.docked-left:hover,
        #st-lt-mini-island.docked-right:hover,
        #st-lt-mini-island.orbit-active {
            transform: translateX(0) !important;
            opacity: 1 !important;
        }

        /* 🪐 核心改造2：长按悬浮球弹出的「星轨圆环轮盘菜单 (Orbit Ring Menu)」！ */
        #st-orbit-ring {
            position: fixed !important;
            z-index: 2147483645 !important;
            width: 170px !important; height: 170px !important;
            border-radius: 50% !important;
            border: 1.5px dashed rgba(142, 151, 164, 0.45) !important;
            background: rgba(255, 255, 255, 0.45) !important;
            backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important;
            transform: translate(-50%, -50%) !important;
            display: none;
            pointer-events: auto !important;
            box-shadow: none !important;
        }
        #st-orbit-ring.open {
            display: block !important;
            animation: svOrbitPop 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }
        /* 轨道上的 4 颗卫星小圆钮 */
        #st-orbit-ring .sv-sat-btn {
            position: absolute !important;
            width: 46px !important; height: 46px !important;
            margin-left: -23px !important; margin-top: -23px !important;
            border-radius: 50% !important;
            background: #FFFFFF !important;
            border: 1.5px solid #DCE1E8 !important;
            color: #38404A !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 1px !important; cursor: pointer !important; user-select: none !important;
            box-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif !important;
        }
        #st-orbit-ring .sv-sat-btn:active {
            background: #EFF1F5 !important;
            transform: scale(0.92) !important;
        }
        #st-orbit-ring .sv-sat-btn span {
            font-size: 8.5px !important; font-weight: 700 !important; color: #5A6575 !important; line-height: 1 !important;
        }
        /* 接第 1 段 CSS 末尾 */
        #st-fm-overlay, #st-fm-overlay *, #st-fm-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            line-height: 1.36 !important; -webkit-font-smoothing: antialiased !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-fm-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-fm-toast {
            position: fixed !important; left: 50% !important; top: max(16px, env(safe-area-inset-top, 16px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 360px) !important; background: #FFFFFF !important; color: #38404A !important;
            border: 1.5px solid #DCE1E8 !important; border-radius: 999px !important;
            padding: 8px 16px !important; display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-fm-toast.show { display: flex !important; animation: svToastIn 0.22s ease forwards !important; }

        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(240, 242, 245, 0.76) !important; backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
            display: none; align-items: flex-end !important; justify-content: center !important;
            padding-top: max(36px, env(safe-area-inset-top, 36px)) !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        #st-fm-overlay .sv-app {
            width: 100% !important; max-width: 430px !important;
            height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            max-height: calc(100dvh - max(36px, env(safe-area-inset-top, 36px))) !important;
            background: #FFFFFF !important; color: #38404A !important;
            border-radius: 26px 26px 0 0 !important; border-top: 1.5px solid #E5E8EC !important;
            display: flex !important; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        @media screen and (min-width: 600px) {
            #st-fm-overlay { align-items: center !important; padding-top: 0 !important; }
            #st-fm-overlay .sv-app { height: min(850px, 91vh) !important; max-height: min(850px, 91vh) !important; border-radius: 28px !important; border: 1.5px solid #E5E8EC !important; }
        }

        /* 1. 顶部星露谷状态栏（季节天气 + 体力槽 + 金币 + 睡觉进下一天） */
        #st-fm-overlay .sv-header {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-bottom: 1px solid #E8EBEF !important;
            padding: 10px 15px !important; display: flex !important; flex-direction: column !important; gap: 8px !important;
        }
        #st-fm-overlay .sv-btn {
            height: 28px !important; padding: 0 10px !important; border-radius: 8px !important;
            background: #F6F7F9 !important; border: 1px solid #E5E8EC !important; color: #38404A !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-fm-overlay .sv-btn.primary { background: #5A6575 !important; color: #FFFFFF !important; border-color: #5A6575 !important; }

        /* 2. 主体滚动区 */
        #st-fm-overlay .sv-body {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 12px 15px 16px 15px !important; display: flex !important; flex-direction: column !important; gap: 12px !important;
        }

        /* 农具腰带 (4件星露谷核心农具) */
        #st-fm-overlay .sv-tools-row {
            display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important; border-radius: 12px !important; padding: 5px !important;
        }
        #st-fm-overlay .sv-tool-item {
            height: 36px !important; border-radius: 9px !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            font-size: 11px !important; font-weight: 600 !important; color: #8E97A4 !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv-tool-item.on {
            background: #FFFFFF !important; color: #38404A !important; border: 1px solid #DCE1E8 !important; font-weight: 800 !important;
        }

        /* 12块星露谷农田网格 (4列 × 3行) */
        #st-fm-overlay .sv-field-grid {
            display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 7px !important;
        }
        #st-fm-overlay .sv-plot {
            height: 86px !important; border-radius: 13px !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            padding: 6px 4px !important; display: flex !important; flex-direction: column !important;
            align-items: center !important; justify-content: space-between !important;
            cursor: pointer !important; user-select: none !important; text-align: center !important;
        }
        #st-fm-overlay .sv-plot.untilled {
            background: #F9FAFB !important; border-style: dashed !important; opacity: 0.78 !important;
        }
        #st-fm-overlay .sv-plot.watered {
            background: #EFF3F8 !important; border-color: #D0DCEB !important;
        }
        #st-fm-overlay .sv-plot.ready {
            background: #F2F9F5 !important; border-color: #BCE3CE !important;
        }
        #st-fm-overlay .sv-ptag {
            font-size: 9px !important; font-weight: 700 !important; padding: 1.5px 6px !important;
            border-radius: 5px !important; background: #FFFFFF !important; border: 1px solid #E5E8EC !important; color: #5A6575 !important;
        }
        #st-fm-overlay .sv-plot.ready .sv-ptag {
            background: #5A6575 !important; color: #FFFFFF !important; border-color: #5A6575 !important;
        }

        /* 种子袋横向抽屉 */
        #st-fm-overlay .sv-seeds-scroll {
            display: flex !important; gap: 6px !important; overflow-x: auto !important; padding-bottom: 2px !important;
        }
        #st-fm-overlay .sv-seed-chip {
            flex: 0 0 68px !important; background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 10px !important; padding: 6px 4px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; gap: 2px !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv-seed-chip.on {
            background: #FFFFFF !important; border: 1.5px solid #5A6575 !important;
        }

        /* 3. 底部 4 栏庄园导航 (农田 / 牧场畜棚 / 酿造工坊 / 鹈鹕镇委托) */
        #st-fm-overlay .sv-tabbar {
            flex: 0 0 auto !important; height: 48px !important; background: #FFFFFF !important;
            border-top: 1px solid #E8EBEF !important;
            padding-bottom: env(safe-area-inset-bottom, 0px) !important;
            display: grid !important; grid-template-columns: repeat(4, 1fr) !important;
        }
        #st-fm-overlay .sv-tab {
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
            gap: 2px !important; font-size: 10.5px !important; font-weight: 600 !important; color: #8E97A4 !important; cursor: pointer !important;
        }
        #st-fm-overlay .sv-tab.on { color: #38404A !important; font-weight: 800 !important; }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-fm-toast";
    doc.body.appendChild(toastEl);

    const orbitRing = doc.createElement("div");
    orbitRing.id = "st-orbit-ring";
    doc.body.appendChild(orbitRing);

    const overlay = doc.createElement("div");
    overlay.id = "st-fm-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3000);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🪐 核心1：贴边半隐藏悬浮球 + 长按星轨圆环轮盘 (Orbit Ring Menu)
    // ══════════════════════════════════════════════════════════════════════════
    let dockTimer = null;

    function dockIslandToNearestEdge() {
        const island = doc.getElementById("st-lt-mini-island");
        if (!island || orbitRing.classList.contains("open")) return;
        const rect = island.getBoundingClientRect();
        const isRightSide = (rect.left + rect.width / 2) > (win.innerWidth / 2);
        island.classList.remove("docked-left", "docked-right");
        if (isRightSide) {
            island.style.left = `${win.innerWidth - rect.width}px`;
            island.classList.add("docked-right");
        } else {
            island.style.left = "0px";
            island.classList.add("docked-left");
        }
    }

    function openOrbitRingAroundIsland() {
        const island = doc.getElementById("st-lt-mini-island");
        if (!island) { openFarmApp(); return; }
        island.classList.remove("docked-left", "docked-right");
        island.classList.add("orbit-active");

        const r = island.getBoundingClientRect();
        const cx = Math.max(85, Math.min(win.innerWidth - 85, r.left + r.width / 2));
        const cy = Math.max(85, Math.min(win.innerHeight - 85, r.top + r.height / 2));

        orbitRing.style.left = `${cx}px`;
        orbitRing.style.top = `${cy}px`;

        // 沿着圆环轨道均匀排布 4 颗卫星圆钮（上：听歌 | 右：星露谷 | 下：你画我猜 | 左：隐藏浮窗）
        const radius = 64;
        const satellites = [
            { id: "music", icon: "🎧", label: "听歌", angle: -90 },
            { id: "farm",  icon: "🌾", label: "星露谷", angle: 0 },
            { id: "draw",  icon: "🎨", label: "画画", angle: 90 },
            { id: "hide",  icon: "🙈", label: "隐藏", angle: 180 }
        ];

        orbitRing.innerHTML = satellites.map((s) => {
            const rad = (s.angle * Math.PI) / 180;
            const x = 85 + Math.cos(rad) * radius;
            const y = 85 + Math.sin(rad) * radius;
            return `
                <div class="sv-sat-btn" data-sat="${s.id}" style="left:${x}px;top:${y}px;">
                    <div style="font-size:15px;">${s.icon}</div>
                    <span>${s.label}</span>
                </div>
            `;
        }).join("");

        orbitRing.classList.add("open");

        orbitRing.querySelectorAll("[data-sat]").forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const act = btn.getAttribute("data-sat");
                closeOrbitRing();
                if (act === "music") {
                    doc.getElementById("st-lt-overlay")?.classList.add("open");
                } else if (act === "farm") {
                    openFarmApp();
                } else if (act === "draw") {
                    if (win.__smtOpenDrawApp) win.__smtOpenDrawApp();
                    else showToast("请先加载 draw.js 你画我猜模块");
                } else if (act === "hide") {
                    island.classList.add("hidden-island");
                    showToast("✓ 悬浮球已隐藏 (可在手机壳桌面重新打开)");
                }
            };
        });
    }

    function closeOrbitRing() {
        orbitRing.classList.remove("open");
        const island = doc.getElementById("st-lt-mini-island");
        if (island) {
            island.classList.remove("orbit-active");
            if (dockTimer) clearTimeout(dockTimer);
            dockTimer = setTimeout(dockIslandToNearestEdge, 1600);
        }
    }

    doc.addEventListener("click", (e) => {
        if (orbitRing.classList.contains("open") && !orbitRing.contains(e.target)) {
            closeOrbitRing();
        }
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🌾 核心2：星露谷生长计算与 MQTT 双端庄园联机引擎
    // ══════════════════════════════════════════════════════════════════════════
    let viewTarget = "mine"; // 'mine' | 'friend'
    let mqttClient = null, currentTopic = "", friendLastSeen = 0, friendOnline = false;

    const initData = loadSvData();
    let friendProfile = initData.savedFriend || { name: "等待好友", ava: FALLBACK_AVA_FRIEND };
    friendProfile.ava = cleanAva(friendProfile.ava, false);
    let friendPlots = makeDefaultPlots();

    function addLog(msgStr) {
        const d = loadSvData();
        const tStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        d.logs.unshift(`${tStr} · ${msgStr}`);
        if (d.logs.length > 25) d.logs.pop();
        saveSvData(d);
    }

    function getPlotStatus(plot, weatherIdx = 0) {
        if (!plot || !plot.tilled) return { state: "untilled", remainSec: 0, crop: null };
        if (!plot.cropId || !CROPS[plot.cropId]) return { state: "empty", remainSec: 0, crop: null };
        const crop = CROPS[plot.cropId];
        const isRain = WEATHERS[weatherIdx]?.autoWater;
        const speedMult = (plot.watered || isRain) ? 1.6 : 1; // 浇水或雨天生长速度提升 60%！
        const rawElapsed = Math.floor(((Date.now() - plot.plantedAt) / 1000) * speedMult) + (plot.bonusSec || 0);
        const remain = Math.max(0, crop.growSec - rawElapsed);
        if (remain <= 0) return { state: "ready", remainSec: 0, crop };
        return { state: rawElapsed / crop.growSec < 0.5 ? "sprout" : "flower", remainSec: remain, crop };
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    function broadcastMyManor(type = "MANOR_SYNC") {
        const d = loadSvData();
        publish({ type, profile: getMyProfile(true), plots: d.plots });
    }

    function handleIncomingData(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;
        friendLastSeen = Date.now();
        friendOnline = true;

        if (data.profile) {
            friendProfile.name = data.profile.name || friendProfile.name;
            if (data.profile.ava && data.profile.ava.length > 40) friendProfile.ava = cleanAva(data.profile.ava, false);
            const d = loadSvData(); d.savedFriend = friendProfile; saveSvData(d);
        }
        if (Array.isArray(data.plots)) friendPlots = data.plots;

        if (data.type === "JOIN_PING") {
            broadcastMyManor("WELCOME_SYNC");
            if (overlay.classList.contains("open")) renderFarmApp();
        } else if (data.type === "WELCOME_SYNC" || data.type === "MANOR_SYNC") {
            if (overlay.classList.contains("open")) renderFarmApp();
        } else if (data.type === "WATER_HELP") {
            const pIdx = Number(data.plotIdx), d = loadSvData();
            if (d.plots[pIdx]) {
                d.plots[pIdx].watered = true;
                d.plots[pIdx].bonusSec = (d.plots[pIdx].bonusSec || 0) + 15;
                saveSvData(d);
                addLog(`💧 好友「${friendProfile.name}」来庄园帮你的田地浇了水！`);
                showToast(`💧 ${friendProfile.name} 帮你浇水加速了！`);
                broadcastMyManor("MANOR_SYNC");
                if (overlay.classList.contains("open")) renderFarmApp();
            }
        } else if (data.type === "STEAL_CROP") {
            const pIdx = Number(data.plotIdx), d = loadSvData();
            const tp = d.plots[pIdx];
            if (tp && tp.cropId) {
                tp.stolenBy = tp.stolenBy || [];
                if (!tp.stolenBy.includes(data.senderId)) {
                    tp.stolenBy.push(data.senderId);
                    saveSvData(d);
                    const cObj = CROPS[tp.cropId];
                    addLog(`🕵️‍♀️ 「${friendProfile.name}」潜入你的星露谷庄园偷走了【${cObj?.name}】！`);
                    showToast(`🕵️‍♀️ ${friendProfile.name} 偷走了你的【${cObj?.name}】！`);
                    broadcastMyManor("MANOR_SYNC");
                    if (overlay.classList.contains("open")) renderFarmApp();
                }
            }
        }
    }

    async function connectFarmRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadSvData(); d.roomCode = clean; saveSvData(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
            if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);
            currentTopic = TOPIC_PREFIX + clean;
            const brokers = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
            let bIdx = 0;
            function doConn() {
                mqttClient = mqttLib.connect(brokers[bIdx % brokers.length], {
                    clientId: "sumoul_sv_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 1000),
                    clean: true, connectTimeout: 6000, reconnectPeriod: 2500
                });
                win.__smtFarmMqtt = mqttClient;
                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => { if (!err) broadcastMyManor("JOIN_PING"); });
                });
                mqttClient.on("message", (t, buf) => {
                    if (t === currentTopic) { try { handleIncomingData(JSON.parse(buf.toString())); } catch (e) {} }
                });
                mqttClient.on("error", () => {
                    bIdx++; if (bIdx < brokers.length) { try { mqttClient.end(true); } catch (e) {} doConn(); }
                });
            }
            doConn();
            win.__smtFarmHbTimer = setInterval(() => {
                if (friendOnline && friendLastSeen > 0 && Date.now() - friendLastSeen > 11000) friendOnline = false;
                if (mqttClient && mqttClient.connected && currentTopic) broadcastMyManor("MANOR_SYNC");
            }, 4000);
        } catch (e) {}
    }

    win.__smtFarmTickTimer = setInterval(() => {
        if (!overlay.classList.contains("open")) return;
        const d = loadSvData();
        const activePlots = viewTarget === "mine" ? d.plots : friendPlots;
        let needRerender = false;
        activePlots.forEach((p, idx) => {
            const stInfo = getPlotStatus(p, d.weatherIdx);
            const tagEl = doc.getElementById(`sv-ptag-${idx}`);
            if (tagEl) {
                if (stInfo.state === "ready" && !tagEl.hasAttribute("data-isready")) needRerender = true;
                else if (stInfo.state === "sprout" || stInfo.state === "flower") tagEl.textContent = `${stInfo.remainSec}s`;
            }
        });
        if (needRerender) renderFarmApp();
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心3：韩国星露谷 Mod 四大场景渲染 (农田 / 牧场 / 酿酒坊 / 委托板)
    // ══════════════════════════════════════════════════════════════════════════
    function renderFarmApp() {
        const d = loadSvData();
        const me = getMyProfile(false);
        const lv = Math.floor((d.exp || 0) / 100) + 1;
        const curSeason = SEASONS[d.seasonIdx % SEASONS.length];
        const curWeather = WEATHERS[d.weatherIdx % WEATHERS.length];

        let mainBodyHtml = "";

        // 🌱 场景 1：12格星露谷农田 + 4大农具腰带
        if (d.activeTab === "field") {
            const activePlots = viewTarget === "mine" ? d.plots : friendPlots;
            const plotsHtml = activePlots.map((p, idx) => {
                const stInfo = getPlotStatus(p, d.weatherIdx);
                if (stInfo.state === "untilled") {
                    return `
                        <div class="sv-plot untilled" data-pidx="${idx}">
                            <span style="font-size:9.5px;color:#8E97A4;">荒地 #${idx + 1}</span>
                            <span style="font-size:20px;opacity:0.45;">🪨</span>
                            <span class="sv-ptag">${viewTarget === "mine" ? "⛏️待开垦" : "未开垦"}</span>
                        </div>
                    `;
                }
                if (stInfo.state === "empty") {
                    return `
                        <div class="sv-plot ${p.watered ? "watered" : ""}" data-pidx="${idx}">
                            <span style="font-size:9.5px;color:#8E97A4;">耕地 #${idx + 1}</span>
                            <span style="font-size:20px;opacity:0.35;">🌱</span>
                            <span class="sv-ptag">${viewTarget === "mine" ? "可播种" : "空耕地"}</span>
                        </div>
                    `;
                }
                const c = stInfo.crop;
                if (stInfo.state === "ready") {
                    const actTxt = viewTarget === "mine" ? `✨采摘` : (p.stolenBy?.includes(MY_CLIENT_ID) ? "已偷过" : "🕵️‍♀️偷菜");
                    return `
                        <div class="sv-plot ready" data-pidx="${idx}">
                            <span style="font-size:9.5px;font-weight:700;color:#38404A;">${c.name}</span>
                            <span style="font-size:26px;">${c.icon}</span>
                            <span class="sv-ptag" id="sv-ptag-${idx}" data-isready="1">${actTxt}</span>
                        </div>
                    `;
                }
                return `
                    <div class="sv-plot ${p.watered || curWeather.autoWater ? "watered" : ""}" data-pidx="${idx}">
                        <span style="font-size:9.5px;font-weight:600;color:#5A6575;">${c.name}</span>
                        <span style="font-size:22px;">${stInfo.state === "sprout" ? "🌱" : "🌼"}${p.watered || curWeather.autoWater ? "💧" : ""}</span>
                        <span class="sv-ptag" id="sv-ptag-${idx}" style="font-variant-numeric:tabular-nums;">${stInfo.remainSec}s</span>
                    </div>
                `;
            }).join("");

            const seedsHtml = Object.values(CROPS).map((c) => `
                <div class="sv-seed-chip ${d.selectedSeed === c.id ? "on" : ""}" data-seed="${c.id}">
                    <span style="font-size:18px;">${c.icon}</span>
                    <span style="font-size:9.5px;font-weight:700;color:#38404A;">${c.name}</span>
                    <span style="font-size:8.5px;color:#8E97A4;">${c.cost}G · ${c.growSec}s</span>
                </div>
            `).join("");

            mainBodyHtml = `
                <!-- 火车站切换：我的庄园 vs 好友庄园 -->
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#F6F7F9;border:1px solid #E8EBEF;border-radius:12px;padding:4px;">
                    <div id="sv-go-mine" style="height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:${viewTarget === "mine" ? "800" : "600"};background:${viewTarget === "mine" ? "#FFFFFF" : "transparent"};color:#38404A;cursor:pointer;">
                        🏡 我的星露谷庄园
                    </div>
                    <div id="sv-go-friend" style="height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:11.5px;font-weight:${viewTarget === "friend" ? "800" : "600"};background:${viewTarget === "friend" ? "#FFFFFF" : "transparent"};color:#38404A;cursor:pointer;">
                        <span class="fm-dot ${friendOnline ? "online" : ""}"></span>
                        <span>🚂 去${friendProfile.name.replace(/</g, "&lt;")}庄园偷菜</span>
                    </div>
                </div>

                <!-- 星露谷 4 大农具切换栏 -->
                <div class="sv-tools-row">
                    <div class="sv-tool-item ${d.activeTool === "hoe" ? "on" : ""}" data-tool="hoe">⛏️ 锄头开荒</div>
                    <div class="sv-tool-item ${d.activeTool === "seed" ? "on" : ""}" data-tool="seed">🌱 种子播种</div>
                    <div class="sv-tool-item ${d.activeTool === "water" ? "on" : ""}" data-tool="water">💧 水壶浇水</div>
                    <div class="sv-tool-item ${d.activeTool === "basket" ? "on" : ""}" data-tool="basket">🧺 采摘/偷菜</div>
                </div>

                <!-- 12格星露谷土地 -->
                <div class="sv-field-grid">${plotsHtml}</div>

                <!-- 皮埃尔种子袋横滑栏 -->
                <div style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:14px;padding:8px 10px;">
                    <div style="display:flex;justify-content:space-between;font-size:10px;color:#8E97A4;margin-bottom:5px;">
                        <span>当前种子：<b style="color:#38404A;">${CROPS[d.selectedSeed]?.icon} ${CROPS[d.selectedSeed]?.name}</b> (售价 ${CROPS[d.selectedSeed]?.sell}G)</span>
                        <span id="sv-water-all" style="color:#5A6575;font-weight:700;cursor:pointer;">💧 一键全浇水</span>
                    </div>
                    <div class="sv-seeds-scroll">${seedsHtml}</div>
                </div>
            `;
        }

        // 🐄 场景 2：阳光牧场与萌宠畜棚
        else if (d.activeTab === "barn") {
            const animalsHtml = (d.animals || []).map((a, idx) => {
                const cfg = ANIMALS_CFG[a.type] || ANIMALS_CFG.chicken;
                const elapsed = Math.floor((Date.now() - (a.fedAt || 0)) / 1000);
                const ready = elapsed >= cfg.cdSec;
                return `
                    <div data-aidx="${idx}" style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <span style="font-size:28px;">${cfg.icon}</span>
                            <div>
                                <div style="font-size:12.5px;font-weight:700;color:#38404A;">${a.name} (${cfg.name}) · ❤️×${a.hearts || 1}</div>
                                <div style="font-size:10.5px;color:#8E97A4;margin-top:2px;">产物：${cfg.prodIcon} ${cfg.prodName} (价值 ${cfg.prodSell}G)</div>
                            </div>
                        </div>
                        <span class="sv-btn ${ready ? "primary" : ""}">${ready ? `收获 ${cfg.prodIcon}` : `${cfg.cdSec - elapsed}s后产出`}</span>
                    </div>
                `;
            }).join("");

            const shopAnimalsHtml = Object.values(ANIMALS_CFG).map((c) => `
                <div data-buyanimal="${c.id}" style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;">
                    <span style="font-size:22px;">${c.icon}</span>
                    <span style="font-size:10.5px;font-weight:700;color:#38404A;">${c.name}</span>
                    <span style="font-size:9.5px;color:#8E97A4;">领养 ${c.cost}G</span>
                </div>
            `).join("");

            mainBodyHtml = `
                <!-- 庄园看门小狗互动卡 -->
                <div id="sv-pet-dog" style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:14px;padding:11px 14px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span style="font-size:28px;">🐶</span>
                        <div>
                            <div style="font-size:12.5px;font-weight:800;color:#38404A;">庄园小修勾 · 羁绊 ❤️×${d.petHearts || 3}</div>
                            <div style="font-size:10.5px;color:#8E97A4;margin-top:1px;">帮你看守庄园防小偷 · 点击摸摸头恢复 +15 体力</div>
                        </div>
                    </div>
                    <span class="sv-btn">🤚 摸摸头</span>
                </div>

                <div style="font-size:12.5px;font-weight:700;color:#38404A;">我的畜棚动物 (${d.animals.length}/6 · 点击收获或喂食)</div>
                <div style="display:flex;flex-direction:column;gap:8px;">${animalsHtml}</div>

                <div style="font-size:12.5px;font-weight:700;color:#38404A;margin-top:4px;">玛妮的牧场商店 (点击领养新动物)</div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">${shopAnimalsHtml}</div>
            `;
        }

        // 🍷 场景 3：星露谷工坊酿酒与果酱房
        else if (d.activeTab === "winery") {
            const kegsHtml = (d.kegs || []).map((k, idx) => {
                if (!k.recipeId) {
                    return `
                        <div style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:14px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:5px;">
                            <span style="font-size:24px;opacity:0.4;">🛢️</span>
                            <span style="font-size:11px;font-weight:700;color:#8E97A4;">#${idx + 1} 空橡木桶</span>
                            <span style="font-size:9.5px;color:#8E97A4;">点下方配方投入酿造</span>
                        </div>
                    `;
                }
                const r = ARTISAN_RECIPES.find((x) => x.id === k.recipeId) || ARTISAN_RECIPES[0];
                const elapsed = Math.floor((Date.now() - k.startedAt) / 1000);
                const ready = elapsed >= r.brewSec;
                return `
                    <div data-kegidx="${idx}" style="background:${ready ? "#F2F9F5" : "#F6F7F9"};border:1px solid ${ready ? "#BCE3CE" : "#E8EBEF"};border-radius:14px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;">
                        <span style="font-size:26px;">${r.icon}</span>
                        <span style="font-size:11px;font-weight:700;color:#38404A;">${r.name}</span>
                        <span class="sv-btn ${ready ? "primary" : ""}" style="height:24px!important;font-size:10px!important;">
                            ${ready ? `取出卖 ${r.sell}G` : `酿造 ${r.brewSec - elapsed}s`}
                        </span>
                    </div>
                `;
            }).join("");

            const recipesHtml = ARTISAN_RECIPES.map((r) => `
                <div data-brew="${r.id}" style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span style="font-size:24px;">${r.icon}</span>
                        <div>
                            <div style="font-size:12.5px;font-weight:700;color:#38404A;">${r.name} (成品售价 ${r.sell}G)</div>
                            <div style="font-size:10.5px;color:#8E97A4;margin-top:1px;">原料：${r.reqName} · 耗时 ${r.brewSec}秒</div>
                        </div>
                    </div>
                    <span class="sv-btn">投入酿造</span>
                </div>
            `).join("");

            mainBodyHtml = `
                <div style="font-size:12.5px;font-weight:700;color:#38404A;">我的工坊发酵桶 (将农产品加工翻倍卖钱)</div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${kegsHtml}</div>
                <div style="font-size:12.5px;font-weight:700;color:#38404A;margin-top:4px;">工坊加工配方 (点击即可投入空桶)</div>
                <div style="display:flex;flex-direction:column;gap:7px;">${recipesHtml}</div>
            `;
        }

        // 📜 场景 4：鹈鹕镇每日布告栏委托 & 庄园访客日志
        else if (d.activeTab === "quest") {
            const logsHtml = (d.logs || []).slice(0, 12).map((l) => `
                <div style="font-size:11px;color:#5A6575;padding:5px 0;border-bottom:1px dashed #E8EBEF;">${l.replace(/</g, "&lt;")}</div>
            `).join("");

            mainBodyHtml = `
                <div style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:14px;padding:12px;display:flex;align-items:center;justify-content:space-between;">
                    <div>
                        <div style="font-size:12.5px;font-weight:800;color:#38404A;">📌 皮埃尔杂货店每日收购委托 (已完成 ${d.questsDone || 0} 单)</div>
                        <div style="font-size:11px;color:#8E97A4;margin-top:3px;">交付任意成熟农产品即可领取 <b style="color:#38404A;">+180G 奖金与 +50 经验</b></div>
                    </div>
                    <span class="sv-btn primary" id="sv-finish-quest">交付订单</span>
                </div>

                <div style="font-size:12.5px;font-weight:700;color:#38404A;margin-top:4px;">庄园访客与偷菜日记</div>
                <div style="background:#F6F7F9;border:1px solid #E8EBEF;border-radius:14px;padding:8px 12px;max-height:240px;overflow-y:auto;">
                    ${logsHtml}
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="sv-app">
                <!-- 1. 顶部星露谷状态栏 -->
                <div class="sv-header">
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <div style="display:flex;align-items:center;gap:8px;cursor:pointer;" id="sv-btn-room" title="点击修改联机房间号">
                            <img src="${me.ava}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;border:1px solid #E5E8EC;" />
                            <div>
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:13.5px;font-weight:800;color:#38404A;">${me.name.replace(/</g, "&lt;")}的庄园</span>
                                    <span style="font-size:9.5px;font-weight:700;background:#F6F7F9;border:1px solid #E8EBEF;color:#5A6575;padding:1px 6px;border-radius:99px;">Lv.${lv}</span>
                                </div>
                                <div style="font-size:10px;color:#8E97A4;margin-top:1px;">
                                    ${curSeason.icon} ${curSeason.name} · 第${d.dayCount || 1}天 · ${curWeather.icon} ${curWeather.name}
                                </div>
                            </div>
                        </div>

                        <div style="display:flex;align-items:center;gap:5px;">
                            <span class="sv-btn" id="sv-sleep-btn" title="睡觉进入下一天：恢复100%满体力、切换天气并推进所有作物生长">🌙 睡觉过夜</span>
                            <div class="sv-btn" id="sv-btn-close" style="width:28px!important;padding:0!important;">✕</div>
                        </div>
                    </div>

                    <!-- 体力条与金币栏 -->
                    <div style="display:flex;align-items:center;justify-content:space-between;background:#F6F7F9;border:1px solid #E8EBEF;border-radius:9px;padding:5px 10px;font-size:11px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-weight:700;color:#38404A;">⚡ 体力 ${d.energy}/${d.maxEnergy}</span>
                            <span id="sv-eat-btn" style="font-size:10px;color:#5A6575;text-decoration:underline;cursor:pointer;">🍓吃草莓回体</span>
                        </div>
                        <div style="font-weight:800;color:#38404A;font-variant-numeric:tabular-nums;">🪙 ${d.coins} G · 房间 ${d.roomCode}</div>
                    </div>
                </div>

                <!-- 2. 主体视口 -->
                <div class="sv-body">${mainBodyHtml}</div>

                <!-- 3. 底部四大庄园导航 -->
                <div class="sv-tabbar">
                    <div class="sv-tab ${d.activeTab === "field" ? "on" : ""}" data-tab="field"><span>🌱</span><span>庄园农田(12)</span></div>
                    <div class="sv-tab ${d.activeTab === "barn" ? "on" : ""}" data-tab="barn"><span>🐄</span><span>阳光牧场(${d.animals.length})</span></div>
                    <div class="sv-tab ${d.activeTab === "winery" ? "on" : ""}" data-tab="winery"><span>🍷</span><span>酿造工坊</span></div>
                    <div class="sv-tab ${d.activeTab === "quest" ? "on" : ""}" data-tab="quest"><span>📜</span><span>委托与日记</span></div>
                </div>
            </div>
        `;

        // 绑定主控事件
        doc.getElementById("sv-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        doc.getElementById("sv-btn-room").onclick = () => {
            const r = prompt("修改星露谷联机房间号（默认与一起听歌共用）：", d.roomCode || "0520");
            if (r && r.trim()) { connectFarmRoom(r.trim()); renderFarmApp(); showToast(`已切换至房间【${r.trim()}】`); }
        };

        // 🌙 睡觉进入下一天：满体力 + 随机新天气 + 所有作物与发酵桶快进 45 秒！
        doc.getElementById("sv-sleep-btn").onclick = () => {
            const cur = loadSvData();
            cur.dayCount = (cur.dayCount || 1) + 1;
            if (cur.dayCount % 5 === 0) cur.seasonIdx = ((cur.seasonIdx || 0) + 1) % SEASONS.length;
            cur.weatherIdx = Math.floor(Math.random() * WEATHERS.length);
            cur.energy = cur.maxEnergy || 100;
            cur.plots.forEach((p) => { if (p.cropId) p.bonusSec = (p.bonusSec || 0) + 45; });
            saveSvData(cur);
            broadcastMyManor("MANOR_SYNC");
            renderFarmApp();
            showToast(`🌙 早安！进入第 ${cur.dayCount} 天，体力已满，所有作物加速生长！`);
        };

        doc.getElementById("sv-eat-btn").onclick = () => {
            const cur = loadSvData();
            cur.energy = Math.min(cur.maxEnergy || 100, (cur.energy || 0) + 50);
            saveSvData(cur); renderFarmApp();
            showToast("🍓 吃了一颗甜心草莓，体力恢复 +50！");
        };

        overlay.querySelectorAll("[data-tab]").forEach((tBtn) => {
            tBtn.onclick = () => {
                const cur = loadSvData(); cur.activeTab = tBtn.getAttribute("data-tab");
                saveSvData(cur); renderFarmApp();
            };
        });

        doc.getElementById("sv-go-mine")?.addEventListener("click", () => { viewTarget = "mine"; renderFarmApp(); });
        doc.getElementById("sv-go-friend")?.addEventListener("click", () => {
            viewTarget = "friend"; broadcastMyManor("JOIN_PING"); renderFarmApp();
        });

        overlay.querySelectorAll("[data-tool]").forEach((tl) => {
            tl.onclick = () => {
                const cur = loadSvData(); cur.activeTool = tl.getAttribute("data-tool");
                saveSvData(cur); renderFarmApp();
            };
        });

        overlay.querySelectorAll("[data-seed]").forEach((sc) => {
            sc.onclick = () => {
                const cur = loadSvData(); cur.selectedSeed = sc.getAttribute("data-seed");
                cur.activeTool = "seed"; saveSvData(cur); renderFarmApp();
            };
        });

        doc.getElementById("sv-water-all")?.addEventListener("click", () => {
            const cur = loadSvData();
            cur.plots.forEach((p) => { if (p.tilled) { p.watered = true; p.bonusSec = (p.bonusSec || 0) + 12; } });
            saveSvData(cur); broadcastMyManor("MANOR_SYNC"); renderFarmApp();
            showToast("💧 全庄园 12 块土地已全部浇水湿润！");
        });

        // 12格农田点击逻辑（支持农具自动智能适配：荒地自动开垦、空地自动播种、生长中自动浇水、成熟自动采摘/偷菜）
        overlay.querySelectorAll("[data-pidx]").forEach((plotEl) => {
            plotEl.onclick = () => {
                const pIdx = Number(plotEl.getAttribute("data-pidx"));
                if (viewTarget === "mine") {
                    const cur = loadSvData(), p = cur.plots[pIdx], stInfo = getPlotStatus(p, cur.weatherIdx);
                    if (stInfo.state === "untilled") {
                        p.tilled = true; cur.energy = Math.max(0, (cur.energy || 100) - 2);
                        saveSvData(cur); broadcastMyManor("MANOR_SYNC"); renderFarmApp();
                        showToast(`⛏️ 成功开垦第 #${pIdx + 1} 块荒地！`);
                    } else if (stInfo.state === "empty") {
                        const seed = CROPS[cur.selectedSeed] || CROPS.strawberry;
                        if (cur.coins < seed.cost) cur.coins += 50;
                        cur.coins -= seed.cost;
                        p.cropId = seed.id; p.plantedAt = Date.now(); p.bonusSec = 0; p.stolenBy = [];
                        saveSvData(cur); broadcastMyManor("MANOR_SYNC"); renderFarmApp();
                    } else if (stInfo.state === "sprout" || stInfo.state === "flower") {
                        p.watered = true; p.bonusSec = (p.bonusSec || 0) + 18;
                        saveSvData(cur); broadcastMyManor("MANOR_SYNC"); renderFarmApp();
                        showToast("💧 浇水成功！土壤湿润生长加速 18 秒");
                    } else if (stInfo.state === "ready") {
                        const c = stInfo.crop;
                        const earn = (Array.isArray(p.stolenBy) && p.stolenBy.length) ? Math.round(c.sell * 0.75) : c.sell;
                        cur.coins += earn; cur.exp = (cur.exp || 0) + 20;
                        cur.bag[c.id] = (cur.bag[c.id] || 0) + 1;
                        p.cropId = ""; p.plantedAt = 0; p.bonusSec = 0; p.watered = false; p.stolenBy = [];
                        saveSvData(cur); addLog(`🧺 采摘了【${c.name}】存入仓库并获得 +${earn}G！`);
                        showToast(`🧺 收获【${c.name}】+${earn}G！`);
                        broadcastMyManor("MANOR_SYNC"); renderFarmApp();
                    }
                } else {
                    const fp = friendPlots[pIdx], stInfo = getPlotStatus(fp, d.weatherIdx);
                    if (stInfo.state === "sprout" || stInfo.state === "flower") {
                        fp.watered = true; fp.bonusSec = (fp.bonusSec || 0) + 18;
                        publish({ type: "WATER_HELP", profile: getMyProfile(true), plotIdx: pIdx });
                        const cur = loadSvData(); cur.coins += 10; saveSvData(cur);
                        showToast(`💧 帮 ${friendProfile.name} 浇水成功 (+10G好人奖)！`);
                        renderFarmApp();
                    } else if (stInfo.state === "ready") {
                        fp.stolenBy = fp.stolenBy || [];
                        if (fp.stolenBy.includes(MY_CLIENT_ID)) { showToast("这茬菜已经偷过一次啦～"); return; }
                        fp.stolenBy.push(MY_CLIENT_ID);
                        const stealG = Math.max(15, Math.round(stInfo.crop.sell * 0.35));
                        const cur = loadSvData(); cur.coins += stealG; cur.exp = (cur.exp || 0) + 15; saveSvData(cur);
                        publish({ type: "STEAL_CROP", profile: getMyProfile(true), plotIdx: pIdx, stolenCoins: stealG });
                        addLog(`🕵️‍♀️ 从「${friendProfile.name}」庄园偷走了【${stInfo.crop.name}】(+${stealG}G)！`);
                        showToast(`🕵️‍♀️ 偷菜成功！【${stInfo.crop.name}】+${stealG}G！`);
                        renderFarmApp();
                    } else showToast("好友这块地还没有可偷的菜哦～");
                }
            };
        });

        // 牧场、工坊与委托事件
        doc.getElementById("sv-pet-dog")?.addEventListener("click", () => {
            const cur = loadSvData();
            cur.petHearts = (cur.petHearts || 3) + 1;
            cur.energy = Math.min(cur.maxEnergy || 100, (cur.energy || 0) + 15);
            saveSvData(cur); renderFarmApp();
            showToast("🐶 修勾开心地摇了摇尾巴！好感+1，体力+15");
        });

        overlay.querySelectorAll("[data-aidx]").forEach((aRow) => {
            aRow.onclick = () => {
                const cur = loadSvData(), a = cur.animals[Number(aRow.getAttribute("data-aidx"))];
                if (!a) return;
                const cfg = ANIMALS_CFG[a.type] || ANIMALS_CFG.chicken;
                const elapsed = Math.floor((Date.now() - (a.fedAt || 0)) / 1000);
                if (elapsed >= cfg.cdSec) {
                    cur.coins += cfg.prodSell; cur.exp = (cur.exp || 0) + 25;
                    a.hearts = (a.hearts || 1) + 1; a.fedAt = Date.now();
                    saveSvData(cur); addLog(`🥚 收获了 ${a.name} 产出的【${cfg.prodName}】(+${cfg.prodSell}G)！`);
                    showToast(`✨ 收获【${cfg.prodName}】+${cfg.prodSell}G！`);
                    renderFarmApp();
                } else {
                    a.fedAt = (a.fedAt || Date.now()) - 15000;
                    saveSvData(cur); renderFarmApp();
                    showToast(`🌿 给 ${a.name} 喂了新鲜牧草，产出加速 15 秒！`);
                }
            };
        });

        overlay.querySelectorAll("[data-buyanimal]").forEach((bBtn) => {
            bBtn.onclick = () => {
                const type = bBtn.getAttribute("data-buyanimal"), cfg = ANIMALS_CFG[type];
                const cur = loadSvData();
                if (cur.animals.length >= 6) { showToast("畜棚最多容纳 6 只动物哦～"); return; }
                if (cur.coins < cfg.cost) { showToast(`需要 ${cfg.cost}G 金币才能领养 ${cfg.name}`); return; }
                const nick = prompt(`给新领养的 ${cfg.name} 取个可爱的名字吧：`, cfg.name.slice(-2)) || cfg.name;
                cur.coins -= cfg.cost;
                cur.animals.push({ id: "a_" + Date.now(), type, name: nick.trim(), hearts: 1, fedAt: Date.now() });
                saveSvData(cur); renderFarmApp();
                showToast(`🎉 成功领养「${nick}」住进阳光牧场！`);
            };
        });

        overlay.querySelectorAll("[data-brew]").forEach((rBtn) => {
            rBtn.onclick = () => {
                const rId = rBtn.getAttribute("data-brew"), cur = loadSvData();
                const emptyKeg = cur.kegs.find((k) => !k.recipeId);
                if (!emptyKeg) { showToast("3个发酵桶都在工作中，请先取出成品！"); return; }
                emptyKeg.recipeId = rId; emptyKeg.startedAt = Date.now();
                saveSvData(cur); renderFarmApp();
                showToast("🛢️ 已投入橡木桶开始酿造！");
            };
        });

        overlay.querySelectorAll("[data-kegidx]").forEach((kEl) => {
            kEl.onclick = () => {
                const cur = loadSvData(), k = cur.kegs[Number(kEl.getAttribute("data-kegidx"))];
                if (!k || !k.recipeId) return;
                const r = ARTISAN_RECIPES.find((x) => x.id === k.recipeId) || ARTISAN_RECIPES[0];
                if (Math.floor((Date.now() - k.startedAt) / 1000) >= r.brewSec) {
                    cur.coins += r.sell; cur.exp = (cur.exp || 0) + 40;
                    k.recipeId = ""; k.startedAt = 0;
                    saveSvData(cur); addLog(`🍷 工坊酿造完成！售出【${r.name}】获得 +${r.sell}G！`);
                    showToast(`🍷 售出【${r.name}】+${r.sell}G！`);
                    renderFarmApp();
                } else {
                    k.startedAt -= 15000; saveSvData(cur); renderFarmApp();
                    showToast("⚡ 已升温催熟发酵桶，缩短 15 秒！");
                }
            };
        });

        doc.getElementById("sv-finish-quest")?.addEventListener("click", () => {
            const cur = loadSvData();
            cur.coins += 180; cur.exp = (cur.exp || 0) + 50; cur.questsDone = (cur.questsDone || 0) + 1;
            saveSvData(cur); addLog(`📜 完成鹈鹕镇布告栏委托，获得 +180G 赏金！`);
            showToast("🎉 订单交付成功！+180G 赏金！");
            renderFarmApp();
        });
    }

    function openFarmApp() {
        const latestRoom = loadSvData().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectFarmRoom(latestRoom);
        renderFarmApp();
        overlay.classList.add("open");
    }
    win.__smtOpenFarmApp = openFarmApp;

    // ══════════════════════════════════════════════════════════════════════════
    // 🏝️ 核心4：改造左上角悬浮球为「自动贴边半隐藏 + 长按弹出星轨圆环轮盘」
    // ══════════════════════════════════════════════════════════════════════════
    function setupEdgeDockAndOrbitWheel() {
        const island = doc.getElementById("st-lt-mini-island");
        if (island && !island.__svOrbitBound) {
            island.__svOrbitBound = true;
            // 初始 2 秒后自动吸附到屏幕边缘半隐藏！
            setTimeout(dockIslandToNearestEdge, 1800);

            let lpTimer = null, sx = 0, sy = 0;
            const startPress = (cx, cy) => {
                sx = cx; sy = cy;
                island.classList.remove("docked-left", "docked-right");
                if (dockTimer) clearTimeout(dockTimer);
                if (lpTimer) clearTimeout(lpTimer);
                lpTimer = setTimeout(() => {
                    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) {} }
                    doc.getElementById("st-lt-overlay")?.classList.remove("open");
                    openOrbitRingAroundIsland();
                }, 380);
            };
            const movePress = (cx, cy) => {
                if (lpTimer && (Math.abs(cx - sx) > 6 || Math.abs(cy - sy) > 6)) {
                    clearTimeout(lpTimer); lpTimer = null;
                }
            };
            const endPress = () => {
                if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; }
                if (!orbitRing.classList.contains("open")) {
                    if (dockTimer) clearTimeout(dockTimer);
                    dockTimer = setTimeout(dockIslandToNearestEdge, 2200);
                }
            };

            island.addEventListener("touchstart", (e) => { if (e.touches.length === 1) startPress(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
            island.addEventListener("touchmove", (e) => { if (e.touches.length === 1) movePress(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
            island.addEventListener("touchend", endPress);
            island.addEventListener("mousedown", (e) => startPress(e.clientX, e.clientY));
            island.addEventListener("mousemove", (e) => movePress(e.clientX, e.clientY));
            island.addEventListener("mouseup", endPress);
        }

        // 同时挂载「🌾 星露谷庄园」图标到 Sumoul 手机壳桌面
        if (!doc.getElementById("ab-app-farm")) {
            const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
            const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
            if (sample && sample.parentElement) {
                const tile = sample.cloneNode(true);
                tile.id = "ab-app-farm"; tile.setAttribute("data-app", "farm");
                const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "星露谷庄园";
                const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "스타듀밸리";
                const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "VALLEY";
                const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
                if (icoBox) icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#5A6575" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`;
                tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
                sample.parentElement.appendChild(tile);
            }
        }
    }

    setupEdgeDockAndOrbitWheel();
    win.__smtFarmMountTimer = setInterval(setupEdgeDockAndOrbitWheel, 1000);

    setTimeout(() => connectFarmRoom(loadSvData().roomCode || "0520"), 400);
})();
