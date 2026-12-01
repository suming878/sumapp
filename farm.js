// ==========================================================================
// 🌱🤍 【Sumoul App 独立联机小游戏：真人好友「云端小农场 (힐링농장)」v1.0 (韩国0阴影扁平白灰风 · 种菜/浇水/串门偷菜)】
// 核心功能：
// 1. 【0阴影韩国扁平白灰 UI】：全界面 box-shadow:none，采用 #FFFFFF(纯白) + #F6F7F9(浅雾灰) + 1px #E8EBEF(细灰线)！
// 2. 【真实种菜 + 跨手机串门偷菜】：6块田地实时生长，一键切换「我的农场 / 好友农场」，可帮好友浇水加速，或趁熟了偷菜！
// 3. 【双入口挂载】：自动挂载到 Sumoul 手机壳桌面（图标：云端农场），同时在左上角听歌悬浮球旁嵌入「🌱」快捷小圆钮！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_cloud_farm_v1";
    const LISTEN_STORE_KEY = "st_sumoul_netease_listen_v4";
    const LOCAL_HD_AVA_KEY = "st_sumoul_local_uhd_avatar_v21";
    const TOPIC_PREFIX = "sumoul_fm1_room_";
    const MY_CLIENT_ID = "fm_" + Math.random().toString(36).slice(2, 9);

    if (win.__smtFarmMqtt) { try { win.__smtFarmMqtt.end(true); } catch (e) {} }
    if (win.__smtFarmMountTimer) clearInterval(win.__smtFarmMountTimer);
    if (win.__smtFarmTickTimer) clearInterval(win.__smtFarmTickTimer);
    if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);
    ["st-fm-css", "st-fm-overlay", "st-fm-toast", "ab-app-farm"].forEach((id) => {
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

    // 6 种韩系治愈作物配置（生长时间设为 30秒~120秒，方便你和好友随时边聊边收菜偷菜！）
    const CROPS = {
        radish:     { id: "radish",     name: "白玉萝卜", icon: "🥕", cost: 10, sell: 26,  growSec: 30  },
        strawberry: { id: "strawberry", name: "奶油草莓", icon: "🍓", cost: 20, sell: 52,  growSec: 45  },
        potato:     { id: "potato",     name: "黄金土豆", icon: "🥔", cost: 30, sell: 78,  growSec: 60  },
        sunflower:  { id: "sunflower",  name: "向日葵花", icon: "🌻", cost: 45, sell: 115, growSec: 75  },
        peach:      { id: "peach",      name: "首尔白桃", icon: "🍑", cost: 65, sell: 168, growSec: 90  },
        tulip:      { id: "tulip",      name: "白郁金香", icon: "🌷", cost: 90, sell: 240, growSec: 120 }
    };

    const ICO = {
        close: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        sproutMini: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
        farmApp: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#5A6575" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
        water: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
    };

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

    function makeEmptyPlots() {
        return Array.from({ length: 6 }, (_, i) => ({
            idx: i, cropId: "", plantedAt: 0, bonusSec: 0, stolenBy: []
        }));
    }

    function loadFarmData() {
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
            coins: 120,
            exp: 0,
            selectedSeed: "strawberry",
            plots: makeEmptyPlots(),
            logs: ["🌱 欢迎来到云端小农场 · 种下种子等成熟，或去好友农场偷菜吧！"]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (listenRoom) s.roomCode = listenRoom;
            if (listenAva) s.myAva = listenAva;
            if (listenName) s.myName = listenName;
            if (!Array.isArray(s.plots) || s.plots.length !== 6) s.plots = makeEmptyPlots();
            if (!Array.isArray(s.logs)) s.logs = def.logs;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveFarmData(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    function getMyProfile(forNetwork = false) {
        const d = loadFarmData();
        let name = d.myName || "我";
        let localUhd = "";
        try { localUhd = localStorage.getItem(LOCAL_HD_AVA_KEY) || ""; } catch (e) {}
        let ava = (!forNetwork && localUhd) ? localUhd : (d.myAva || localUhd || "");
        try { const ctx = win.SillyTavern?.getContext?.(); if (!d.myName && ctx?.name1) name = ctx.name1; } catch (e) {}
        return { name, ava: cleanAva(ava, true) };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 韩国 0 阴影全扁平纯白浅灰 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-fm-css";
    st.textContent = `
        @keyframes fmToastIn { 0% { opacity: 0; transform: translate(-50%, -14px); } 100% { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes fmPop { 0% { opacity: 0; transform: scale(0.96); } 100% { opacity: 1; transform: scale(1); } }

        #st-lt-mini-island .fm-island-addon {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background: #F6F7F9 !important; color: #5A6575 !important;
            border: 1px solid #E2E6EC !important; box-shadow: none !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            margin-left: 2px !important; flex-shrink: 0 !important;
            pointer-events: auto !important; cursor: pointer !important;
        }

        #st-fm-overlay, #st-fm-overlay *, #st-fm-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            line-height: 1.38 !important; -webkit-font-smoothing: antialiased !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            scrollbar-width: none !important; -ms-overflow-style: none !important;
        }
        #st-fm-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-fm-toast {
            position: fixed !important; left: 50% !important; top: max(16px, env(safe-area-inset-top, 16px)) !important;
            transform: translateX(-50%) !important; z-index: 2147483647 !important;
            width: min(92vw, 356px) !important; background: #FFFFFF !important; color: #38404A !important;
            border: 1.5px solid #DCE1E8 !important; border-radius: 999px !important;
            padding: 8px 16px !important; display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-fm-toast.show { display: flex !important; animation: fmToastIn 0.22s ease forwards !important; }

        #st-fm-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(240, 242, 245, 0.75) !important; backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 12px !important;
        }
        #st-fm-overlay.open { display: flex !important; }

        #st-fm-overlay .fm-card {
            width: 100% !important; max-width: 398px !important;
            background: #FFFFFF !important; color: #38404A !important;
            border-radius: 26px !important; border: 1.5px solid #E5E8EC !important;
            padding: 14px 15px 15px 15px !important;
            display: flex !important; flex-direction: column !important; gap: 11px !important;
            animation: fmPop 0.2s ease forwards !important;
        }

        /* 1. 顶部个人信息与农场切换栏 */
        #st-fm-overlay .fm-top { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; }
        #st-fm-overlay .fm-ava { width: 32px !important; height: 32px !important; border-radius: 50% !important; object-fit: cover !important; border: 1px solid #E5E8EC !important; background: #EFF1F5 !important; display: block !important; }
        .fm-dot { display: inline-block !important; width: 6.5px !important; height: 6.5px !important; border-radius: 50% !important; background: #CFD4DC !important; }
        .fm-dot.online { background: #34C78A !important; }

        /* 2. 双农场切换分段开关（我的农场 vs 好友农场） */
        #st-fm-overlay .fm-switch-bar {
            display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 6px !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 12px !important; padding: 4px !important;
        }
        #st-fm-overlay .fm-sw-btn {
            height: 30px !important; border-radius: 9px !important;
            font-size: 12px !important; font-weight: 600 !important; color: #8E97A4 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; user-select: none !important;
        }
        #st-fm-overlay .fm-sw-btn.on {
            background: #FFFFFF !important; color: #38404A !important;
            border: 1px solid #E5E8EC !important; font-weight: 800 !important;
        }

        /* 3. 6宫格韩系扁平农田矩阵 */
        #st-fm-overlay .fm-grid {
            display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 9px !important;
        }
        #st-fm-overlay .fm-plot {
            height: 108px !important; border-radius: 16px !important;
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            padding: 8px 6px !important; position: relative !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: space-between !important;
            cursor: pointer !important; user-select: none !important; text-align: center !important;
        }
        #st-fm-overlay .fm-plot:active { background: #EFF1F5 !important; }
        #st-fm-overlay .fm-plot.ready {
            background: #F4F9F6 !important; border-color: #C6E6D4 !important;
        }
        #st-fm-overlay .fm-plot-tag {
            font-size: 9.5px !important; font-weight: 700 !important;
            padding: 2px 7px !important; border-radius: 6px !important;
            background: #FFFFFF !important; border: 1px solid #E8EBEF !important; color: #5A6575 !important;
            white-space: nowrap !important;
        }
        #st-fm-overlay .fm-plot.ready .fm-plot-tag {
            background: #5A6575 !important; color: #FFFFFF !important; border-color: #5A6575 !important;
        }

        /* 4. 种子选择托盘 */
        #st-fm-overlay .fm-seed-bar {
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 14px !important; padding: 8px 10px !important;
            display: flex !important; flex-direction: column !important; gap: 6px !important;
        }
        #st-fm-overlay .fm-seed-list {
            display: grid !important; grid-template-columns: repeat(6, 1fr) !important; gap: 5px !important;
        }
        #st-fm-overlay .fm-seed-item {
            background: #FFFFFF !important; border: 1px solid #E8EBEF !important;
            border-radius: 10px !important; padding: 5px 2px !important;
            display: flex !important; flex-direction: column !important; align-items: center !important; gap: 2px !important;
            cursor: pointer !important;
        }
        #st-fm-overlay .fm-seed-item.on {
            border: 1.5px solid #5A6575 !important; background: #EFF1F5 !important;
        }

        /* 5. 底部农场偷菜/浇水动态日志舱 */
        #st-fm-overlay .fm-log-box {
            background: #F6F7F9 !important; border: 1px solid #E8EBEF !important;
            border-radius: 14px !important; padding: 8px 11px !important;
            max-height: 76px !important; min-height: 58px !important; overflow-y: auto !important;
            display: flex !important; flex-direction: column !important; gap: 4px !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-fm-toast";
    doc.body.appendChild(toastEl);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌱 核心1：农场生长计算与 MQTT 双端农场状态同步
    // ══════════════════════════════════════════════════════════════════════════
    let viewTarget = "mine"; // 'mine' (我的农场) | 'friend' (好友的农场)
    let mqttClient = null, currentTopic = "", friendLastSeen = 0, friendOnline = false;

    const initData = loadFarmData();
    let friendProfile = initData.savedFriend || { name: "等待好友", ava: FALLBACK_AVA_FRIEND };
    friendProfile.ava = cleanAva(friendProfile.ava, false);
    let friendPlots = makeEmptyPlots();
    let friendCoins = 120;

    function addLog(msgStr) {
        const d = loadFarmData();
        const tStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
        d.logs.unshift(`${tStr} · ${msgStr}`);
        if (d.logs.length > 25) d.logs.pop();
        saveFarmData(d);
    }

    function getPlotStatus(plot) {
        if (!plot || !plot.cropId || !CROPS[plot.cropId]) {
            return { state: "empty", remainSec: 0, crop: null };
        }
        const crop = CROPS[plot.cropId];
        const elapsed = Math.floor((Date.now() - plot.plantedAt) / 1000) + (plot.bonusSec || 0);
        const remain = Math.max(0, crop.growSec - elapsed);
        if (remain <= 0) {
            return { state: "ready", remainSec: 0, crop };
        }
        const pct = elapsed / crop.growSec;
        return { state: pct < 0.5 ? "sprout" : "flower", remainSec: remain, crop };
    }

    function publish(payload) {
        if (mqttClient && mqttClient.connected && currentTopic) {
            try { mqttClient.publish(currentTopic, JSON.stringify({ ...payload, senderId: MY_CLIENT_ID, ts: Date.now() }), { qos: 0 }); } catch (e) {}
        }
    }

    function broadcastMyFarm(type = "FARM_SYNC") {
        const d = loadFarmData();
        publish({
            type,
            profile: getMyProfile(true),
            plots: d.plots,
            coins: d.coins
        });
    }

    function handleIncomingFarmData(data) {
        if (!data || !data.type || data.senderId === MY_CLIENT_ID) return;

        friendLastSeen = Date.now();
        const wasOffline = !friendOnline;
        friendOnline = true;

        if (data.profile) {
            friendProfile.name = data.profile.name || friendProfile.name;
            if (data.profile.ava && data.profile.ava.length > 40) {
                friendProfile.ava = cleanAva(data.profile.ava, false);
            }
            const d = loadFarmData(); d.savedFriend = friendProfile; saveFarmData(d);
        }

        if (Array.isArray(data.plots)) friendPlots = data.plots;
        if (Number.isFinite(data.coins)) friendCoins = data.coins;

        if (data.type === "JOIN_PING") {
            broadcastMyFarm("WELCOME_SYNC");
            if (overlay.classList.contains("open")) renderFarmApp();
        } else if (data.type === "WELCOME_SYNC" || data.type === "FARM_SYNC") {
            if (overlay.classList.contains("open")) renderFarmApp();
        } else if (data.type === "WATER_HELP") {
            const pIdx = Number(data.plotIdx);
            const d = loadFarmData();
            if (d.plots[pIdx] && d.plots[pIdx].cropId) {
                d.plots[pIdx].bonusSec = (d.plots[pIdx].bonusSec || 0) + 15;
                saveFarmData(d);
                addLog(`💧 好友「${friendProfile.name}」帮你的 ${CROPS[d.plots[pIdx].cropId]?.name || "作物"} 浇水加速了15秒！`);
                showToast(`💧 ${friendProfile.name} 帮你浇了水！`);
                broadcastMyFarm("FARM_SYNC");
                if (overlay.classList.contains("open")) renderFarmApp();
            }
        } else if (data.type === "STEAL_CROP") {
            const pIdx = Number(data.plotIdx);
            const d = loadFarmData();
            const targetPlot = d.plots[pIdx];
            if (targetPlot && targetPlot.cropId) {
                targetPlot.stolenBy = targetPlot.stolenBy || [];
                if (!targetPlot.stolenBy.includes(data.senderId)) {
                    targetPlot.stolenBy.push(data.senderId);
                    saveFarmData(d);
                    const cObj = CROPS[targetPlot.cropId];
                    addLog(`🕵️‍♀️ 抓到小偷！「${friendProfile.name}」偷偷摘走了你的【${cObj?.name || "作物"}】(+${data.stolenCoins || 10}金币)！`);
                    showToast(`🕵️‍♀️ ${friendProfile.name} 偷走了你的【${cObj?.name}】！`);
                    broadcastMyFarm("FARM_SYNC");
                    if (overlay.classList.contains("open")) renderFarmApp();
                }
            }
        } else if (wasOffline && overlay.classList.contains("open")) {
            renderFarmApp();
        }
    }

    async function connectFarmRoom(rawCode) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadFarmData(); d.roomCode = clean; saveFarmData(d);

        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
            if (win.__smtFarmHbTimer) clearInterval(win.__smtFarmHbTimer);

            currentTopic = TOPIC_PREFIX + clean;
            const brokers = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
            let bIdx = 0;

            function doConn() {
                mqttClient = mqttLib.connect(brokers[bIdx % brokers.length], {
                    clientId: "sumoul_fm_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 1000),
                    clean: true, connectTimeout: 6000, reconnectPeriod: 2500
                });
                win.__smtFarmMqtt = mqttClient;

                mqttClient.on("connect", () => {
                    mqttClient.subscribe(currentTopic, { qos: 0 }, (err) => {
                        if (!err) broadcastMyFarm("JOIN_PING");
                    });
                });
                mqttClient.on("message", (t, buf) => {
                    if (t === currentTopic) { try { handleIncomingFarmData(JSON.parse(buf.toString())); } catch (e) {} }
                });
                mqttClient.on("error", () => {
                    bIdx++; if (bIdx < brokers.length) { try { mqttClient.end(true); } catch (e) {} doConn(); }
                });
            }
            doConn();

            win.__smtFarmHbTimer = setInterval(() => {
                if (friendOnline && friendLastSeen > 0 && Date.now() - friendLastSeen > 10500) {
                    friendOnline = false;
                    if (overlay.classList.contains("open")) renderFarmApp();
                }
                if (mqttClient && mqttClient.connected && currentTopic) {
                    broadcastMyFarm("FARM_SYNC");
                }
            }, 4000);
        } catch (e) {}
    }

    // 每秒自动刷新田地倒计时数字
    win.__smtFarmTickTimer = setInterval(() => {
        if (!overlay.classList.contains("open")) return;
        const d = loadFarmData();
        const activePlots = viewTarget === "mine" ? d.plots : friendPlots;
        let needFullRerender = false;

        activePlots.forEach((p, idx) => {
            const stInfo = getPlotStatus(p);
            const tagEl = doc.getElementById(`fm-ptag-${idx}`);
            if (tagEl) {
                if (stInfo.state === "ready" && !tagEl.hasAttribute("data-isready")) {
                    needFullRerender = true;
                } else if (stInfo.state === "sprout" || stInfo.state === "flower") {
                    tagEl.textContent = `${stInfo.remainSec}s 后熟`;
                }
            }
        });
        if (needFullRerender) renderFarmApp();
    }, 1000);

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心2：韩国 0 阴影扁平白灰农场界面渲染
    // ══════════════════════════════════════════════════════════════════════════
    const overlay = doc.createElement("div");
    overlay.id = "st-fm-overlay";
    doc.body.appendChild(overlay);

    function renderFarmApp() {
        const d = loadFarmData();
        const me = getMyProfile(false);
        const lv = Math.floor((d.exp || 0) / 100) + 1;
        const activePlots = viewTarget === "mine" ? d.plots : friendPlots;

        const plotsHtml = activePlots.map((p, idx) => {
            const stInfo = getPlotStatus(p);
            if (stInfo.state === "empty") {
                return `
                    <div class="fm-plot" data-pidx="${idx}">
                        <span style="font-size:10px;color:#8E97A4;">#${idx + 1} 空田地</span>
                        <span style="font-size:24px;opacity:0.35;">🌱</span>
                        <span class="fm-plot-tag">${viewTarget === "mine" ? "点击播种" : "未种植"}</span>
                    </div>
                `;
            }
            const c = stInfo.crop;
            const isStolen = Array.isArray(p.stolenBy) && p.stolenBy.length > 0;
            if (stInfo.state === "ready") {
                const actionTxt = viewTarget === "mine"
                    ? `收获 +${isStolen ? Math.round(c.sell * 0.7) : c.sell}`
                    : (p.stolenBy?.includes(MY_CLIENT_ID) ? "已偷过" : `🕵️‍♀️ 偷菜`);
                return `
                    <div class="fm-plot ready" data-pidx="${idx}">
                        <span style="font-size:10.5px;font-weight:700;color:#38404A;">${c.name}</span>
                        <span style="font-size:30px;">${c.icon}</span>
                        <span class="fm-plot-tag" id="fm-ptag-${idx}" data-isready="1">${actionTxt}</span>
                    </div>
                `;
            }
            const stageIcon = stInfo.state === "sprout" ? "🌱" : "🌼";
            return `
                <div class="fm-plot" data-pidx="${idx}">
                    <span style="font-size:10.5px;font-weight:600;color:#5A6575;">${c.name}</span>
                    <div style="display:flex;flex-direction:column;align-items:center;">
                        <span style="font-size:24px;">${stageIcon}</span>
                        <span style="font-size:9.5px;color:#8E97A4;margin-top:2px;">💧点此浇水-15s</span>
                    </div>
                    <span class="fm-plot-tag" id="fm-ptag-${idx}" style="font-variant-numeric:tabular-nums;">${stInfo.remainSec}s 后熟</span>
                </div>
            `;
        }).join("");

        const seedsHtml = Object.values(CROPS).map((c) => {
            const on = d.selectedSeed === c.id;
            return `
                <div class="fm-seed-item ${on ? "on" : ""}" data-seed="${c.id}">
                    <span style="font-size:18px;">${c.icon}</span>
                    <span style="font-size:9.5px;font-weight:700;color:#38404A;">${c.name.slice(-2)}</span>
                    <span style="font-size:9px;color:#8E97A4;">-${c.cost}币</span>
                </div>
            `;
        }).join("");

        const logsHtml = (d.logs || []).slice(0, 8).map((l) => `
            <div style="font-size:10.5px;color:#5A6575;border-bottom:1px dashed #E8EBEF;padding-bottom:3px;">${l.replace(/</g, "&lt;")}</div>
        `).join("");

        overlay.innerHTML = `
            <div class="fm-card">
                <!-- 1. 顶栏 -->
                <div class="fm-top">
                    <div style="display:flex;align-items:center;gap:8px;cursor:pointer;" id="fm-btn-room" title="点击修改联机房间号">
                        <img class="fm-ava" src="${me.ava}" referrerpolicy="no-referrer" />
                        <div>
                            <div style="display:flex;align-items:center;gap:5px;">
                                <span style="font-size:13px;font-weight:800;color:#38404A;">${me.name.replace(/</g, "&lt;")}</span>
                                <span style="font-size:9.5px;font-weight:700;background:#F6F7F9;border:1px solid #E8EBEF;color:#5A6575;padding:1px 6px;border-radius:99px;">Lv.${lv}</span>
                            </div>
                            <div style="font-size:10.5px;font-weight:700;color:#8E97A4;margin-top:1px;">🪙 ${d.coins} 金币 · 房间 ${d.roomCode}</div>
                        </div>
                    </div>

                    <div style="display:flex;align-items:center;gap:6px;">
                        <span id="fm- harvest-all" style="font-size:11px;font-weight:700;background:#F6F7F9;border:1px solid #E8EBEF;color:#38404A;padding:5px 10px;border-radius:8px;cursor:pointer;">一键全收</span>
                        <div id="fm-btn-close" style="width:30px;height:30px;border-radius:8px;background:#F6F7F9;border:1px solid #E8EBEF;color:#5A6575;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;">${ICO.close}</div>
                    </div>
                </div>

                <!-- 2. 我的农场 vs 好友农场 一键串门开关 -->
                <div class="fm-switch-bar">
                    <div class="fm-sw-btn ${viewTarget === "mine" ? "on" : ""}" id="fm-tab-mine">
                        <span>🏡 我的小农场</span>
                    </div>
                    <div class="fm-sw-btn ${viewTarget === "friend" ? "on" : ""}" id="fm-tab-friend">
                        <span class="fm-dot ${friendOnline ? "online" : ""}"></span>
                        <span>👀 ${friendProfile.name.replace(/</g, "&lt;")}的农场 (偷菜)</span>
                    </div>
                </div>

                <!-- 3. 6块农田网格 -->
                <div class="fm-grid">
                    ${plotsHtml}
                </div>

                <!-- 4. 种子包选择栏 -->
                <div class="fm-seed-bar">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#8E97A4;padding:0 2px;">
                        <span>当前选中种子：<b style="color:#38404A;">${CROPS[d.selectedSeed]?.icon} ${CROPS[d.selectedSeed]?.name}</b> (成熟卖 ${CROPS[d.selectedSeed]?.sell} 币)</span>
                        <span>${CROPS[d.selectedSeed]?.growSec}秒熟</span>
                    </div>
                    <div class="fm-seed-list">
                        ${seedsHtml}
                    </div>
                </div>

                <!-- 5. 农场偷菜与浇水动态日志 -->
                <div class="fm-log-box">
                    ${logsHtml}
                </div>
            </div>
        `;

        doc.getElementById("fm-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        doc.getElementById("fm-btn-room").onclick = () => {
            const r = prompt("输入双人农场联机房间号（默认与一起听歌共用）：", d.roomCode || "0520");
            if (r && r.trim()) {
                connectFarmRoom(r.trim());
                renderFarmApp();
                showToast(`已切换至农场房间【${r.trim()}】`);
            }
        };

        doc.getElementById("fm-tab-mine").onclick = () => { viewTarget = "mine"; renderFarmApp(); };
        doc.getElementById("fm-tab-friend").onclick = () => {
            viewTarget = "friend";
            broadcastMyFarm("JOIN_PING");
            renderFarmApp();
        };

        overlay.querySelectorAll("[data-seed]").forEach((sEl) => {
            sEl.onclick = () => {
                const cur = loadFarmData();
                cur.selectedSeed = sEl.getAttribute("data-seed");
                saveFarmData(cur);
                renderFarmApp();
            };
        });

        // 一键全收 / 一键全偷
        doc.getElementById("fm- harvest-all").onclick = () => {
            if (viewTarget === "mine") {
                const cur = loadFarmData();
                let gained = 0, count = 0;
                cur.plots.forEach((p) => {
                    const stInfo = getPlotStatus(p);
                    if (stInfo.state === "ready") {
                        const isStolen = Array.isArray(p.stolenBy) && p.stolenBy.length > 0;
                        const val = isStolen ? Math.round(stInfo.crop.sell * 0.7) : stInfo.crop.sell;
                        gained += val; count++;
                        p.cropId = ""; p.plantedAt = 0; p.bonusSec = 0; p.stolenBy = [];
                    }
                });
                if (count > 0) {
                    cur.coins += gained; cur.exp = (cur.exp || 0) + count * 15;
                    saveFarmData(cur);
                    addLog(`🧺 一键收获了 ${count} 块成熟作物，获得 +${gained} 金币！`);
                    showToast(`🧺 收获成功！+${gained} 金币`);
                    broadcastMyFarm("FARM_SYNC");
                    renderFarmApp();
                } else showToast("还没有成熟的作物可以收获哦～");
            } else {
                showToast("请直接点击好友已成熟的田地进行偷菜！");
            }
        };

        // 点击单块田地：播种 / 浇水加速 / 收获 / 偷好友的菜！
        overlay.querySelectorAll("[data-pidx]").forEach((plotEl) => {
            plotEl.onclick = () => {
                const pIdx = Number(plotEl.getAttribute("data-pidx"));
                if (viewTarget === "mine") {
                    const cur = loadFarmData();
                    const p = cur.plots[pIdx];
                    const stInfo = getPlotStatus(p);

                    if (stInfo.state === "empty") {
                        const seed = CROPS[cur.selectedSeed] || CROPS.strawberry;
                        if (cur.coins < seed.cost) {
                            showToast(`金币不足 (${seed.cost}币) · 系统已免费赠送你 30 救急金币！`);
                            cur.coins += 30;
                        }
                        cur.coins -= seed.cost;
                        p.cropId = seed.id;
                        p.plantedAt = Date.now();
                        p.bonusSec = 0;
                        p.stolenBy = [];
                        saveFarmData(cur);
                        broadcastMyFarm("FARM_SYNC");
                        renderFarmApp();
                    } else if (stInfo.state === "sprout" || stInfo.state === "flower") {
                        p.bonusSec = (p.bonusSec || 0) + 15;
                        saveFarmData(cur);
                        showToast("💧 浇水施肥成功！生长时间缩短 15 秒");
                        broadcastMyFarm("FARM_SYNC");
                        renderFarmApp();
                    } else if (stInfo.state === "ready") {
                        const c = stInfo.crop;
                        const isStolen = Array.isArray(p.stolenBy) && p.stolenBy.length > 0;
                        const earn = isStolen ? Math.round(c.sell * 0.7) : c.sell;
                        cur.coins += earn;
                        cur.exp = (cur.exp || 0) + 15;
                        p.cropId = ""; p.plantedAt = 0; p.bonusSec = 0; p.stolenBy = [];
                        saveFarmData(cur);
                        addLog(`🧺 收获了【${c.name}】，卖出获得 +${earn} 金币！`);
                        showToast(`🧺 收获【${c.name}】+${earn} 金币！`);
                        broadcastMyFarm("FARM_SYNC");
                        renderFarmApp();
                    }
                } else {
                    // 在好友农场操作：帮她浇水 或 偷她的菜！
                    const fp = friendPlots[pIdx];
                    const stInfo = getPlotStatus(fp);
                    if (stInfo.state === "empty") {
                        showToast("好友这块地还没种东西呢～");
                    } else if (stInfo.state === "sprout" || stInfo.state === "flower") {
                        fp.bonusSec = (fp.bonusSec || 0) + 15;
                        publish({ type: "WATER_HELP", profile: getMyProfile(true), plotIdx: pIdx });
                        addLog(`💧 你帮「${friendProfile.name}」的【${stInfo.crop.name}】浇了水 (+5金币奖励)！`);
                        const cur = loadFarmData(); cur.coins += 5; saveFarmData(cur);
                        showToast(`💧 已帮 ${friendProfile.name} 浇水加速15秒！(+5币)`);
                        renderFarmApp();
                    } else if (stInfo.state === "ready") {
                        fp.stolenBy = fp.stolenBy || [];
                        if (fp.stolenBy.includes(MY_CLIENT_ID)) {
                            showToast("这茬菜你已经偷过一次啦，留点给好友吧～");
                            return;
                        }
                        fp.stolenBy.push(MY_CLIENT_ID);
                        const stealVal = Math.max(8, Math.round(stInfo.crop.sell * 0.3));
                        const cur = loadFarmData();
                        cur.coins += stealVal;
                        cur.exp = (cur.exp || 0) + 10;
                        saveFarmData(cur);
                        publish({ type: "STEAL_CROP", profile: getMyProfile(true), plotIdx: pIdx, stolenCoins: stealVal });
                        addLog(`🕵️‍♀️ 成功从「${friendProfile.name}」农场偷走了【${stInfo.crop.name}】，卖得 +${stealVal} 金币！`);
                        showToast(`🕵️‍♀️ 偷菜成功！【${stInfo.crop.name}】+${stealVal} 金币！`);
                        renderFarmApp();
                    }
                }
            };
        });
    }

    function openFarmApp() {
        const latestRoom = loadFarmData().roomCode || "0520";
        if (currentTopic !== TOPIC_PREFIX + latestRoom) connectFarmRoom(latestRoom);
        renderFarmApp();
        overlay.classList.add("open");
    }

    // 挂载到左上角听歌悬浮球右侧 + Sumoul 手机壳桌面
    function mountFarmEverywhere() {
        const island = doc.getElementById("st-lt-mini-island");
        if (island && !island.querySelector(".fm-island-addon")) {
            const btn = doc.createElement("span");
            btn.className = "fm-island-addon";
            btn.title = "打开「云端小农场」种菜偷菜";
            btn.innerHTML = ICO.sproutMini;
            const stopAndOpen = (e) => {
                e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault();
                openFarmApp();
            };
            btn.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
            btn.addEventListener("mousedown", (e) => e.stopPropagation());
            btn.addEventListener("click", stopAndOpen);
            btn.addEventListener("touchend", stopAndOpen);
            island.appendChild(btn);
        }

        if (!doc.getElementById("ab-app-farm")) {
            const home = doc.getElementById("smt-page-home") || doc.querySelector("[id*='page-home']");
            const sample = home?.querySelector?.(".ab-app-item") || doc.querySelector(".ab-app-item");
            if (sample && sample.parentElement) {
                const tile = sample.cloneNode(true);
                tile.id = "ab-app-farm"; tile.setAttribute("data-app", "farm");
                const zh = tile.querySelector(".ab-app-title"); if (zh) zh.textContent = "云端农场";
                const kr = tile.querySelector(".ab-app-kr"); if (kr) kr.textContent = "힐링농장";
                const bd = tile.querySelector(".ab-app-floating-badge"); if (bd) bd.textContent = "FARM";
                const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon");
                if (icoBox) icoBox.innerHTML = ICO.farmApp;
                tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openFarmApp(); };
                sample.parentElement.appendChild(tile);
            }
        }
    }

    mountFarmEverywhere();
    win.__smtFarmMountTimer = setInterval(mountFarmEverywhere, 1000);

    setTimeout(() => connectFarmRoom(loadFarmData().roomCode || "0520"), 400);
})();
