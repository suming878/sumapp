// ==========================================================================
// 🤍🕊️ 【Sumoul 高定系统应用：《29CM / KREAM 韩国极简留白 · 酒馆中枢 v4.0》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 彻底重制美学与功能亮点：
// 1. 【正统韩国 KREAM / 29CM / Toss 极简留白 UI】：
//    ▫ 0 粗边框、大留白杂志刊头、#FFFFFF 纯白与 #F5F6F8 极浅冷雾灰無缝过渡、底部悬浮毛玻璃极细图标 Dock！
// 2. 【36×36px 水滴微晶圆形悬浮球】：内置 1.2px 极细双交错几何圆环图标，全屏 360° 任意位置自由拖拽！
// 3. 【全新第 3 功能：🎞️ 韩国 INS 剧情名场面台词画报生成器 (Scene Card Studio)】：
//    ▫ 一键提取任意楼层金句，实时渲染并导出「29CM 杂志留白卡 / 电影黑白字幕卡 / 圣水洞小票卡」高清 PNG！
// 4. 【五大核心模块】：① 沉浸小说连载 · ② 自动隐层管家 · ③ 名场面台词画报(新!) · ④ 净化与体检 · ⑤ IndexedDB自动防丢备份！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_kr_studio_v4";
    const IDB_NAME = "SumoulTavernAutoBackupDB_v3";
    const IDB_STORE = "chat_snapshots";

    // 清理旧版本元素与全部定时器
    if (win.__smtAutoHideTimer) clearInterval(win.__smtAutoHideTimer);
    if (win.__smtNovelMountTimer) clearInterval(win.__smtNovelMountTimer);
    if (win.__smtNovelSyncTimer) clearInterval(win.__smtNovelSyncTimer);
    if (win.__smtToolkitTimer) clearInterval(win.__smtToolkitTimer);
    if (win.__smtAutoScrollTimer) clearInterval(win.__smtAutoScrollTimer);
    [
        "st-ahf-css", "st-ahf-pill", "st-ahf-modal", "st-ahf-toast",
        "st-nvl-css", "st-nvl-overlay", "st-nvl-float-btn", "st-nvl-toast", "ab-app-novel",
        "st-tk-css", "st-tk-overlay", "st-tk-pill", "st-tk-orb", "st-tk-toast", "ab-app-toolkit"
    ].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    function loadCfg() {
        const def = {
            activeTab: "novel",        // 'novel' | 'floors' | 'poster' | 'cleaner' | 'backup'
            orbX: -1,
            orbY: 220,
            // 1. 小说阅读设置
            novelPaper: "white",       // 'white' | 'fog' | 'warm'
            novelFont: "serif",
            novelSize: 15.5,
            novelSeamless: true,
            novelHideUser: false,
            novelAutoScroll: false,
            // 2. 自动隐层设置
            autoHideEnabled: false,
            hideMode: "sliding",
            keepLastFloors: 20,
            batchStepFloors: 10,
            protectZeroFloor: true,
            // 3. 全新第3功能：剧情名场面台词画报卡设置
            posterStyle: "editorial",  // 'editorial' (29CM杂志留白) | 'cinema' (黑白电影画幅) | 'receipt' (圣水洞热敏小票)
            posterFloorIdx: -1,        // 选中的楼层 (-1 默认取最新一层)
            posterCustomQuote: "",     // 自定义摘录金句
            // 4. 自动备份设置
            autoBackupEnabled: true,
            backupEveryFloors: 1,
            maxBackupCount: 25
        };
        try {
            return Object.assign(def, JSON.parse(localStorage.getItem(STORE_KEY) || "{}"));
        } catch (e) { return def; }
    }

    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ✒️ 核心1：韩国 29CM / KREAM 1.25px 极细游丝几何 SVG 图标库 (告别笨重粗图标！)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        // 悬浮球专属：Gentle Monster 风双交错极细星轨圆环
        orbRings: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><circle cx="10.5" cy="12" r="6.5"/><circle cx="13.5" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>`,
        close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        // 底部 Dock 五枚 1.3px 极细高定线性图标
        navNovel: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/></svg>`,
        navFloors: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/></svg>`,
        navPoster: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
        navClean: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
        navVault: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="9" x2="12" y2="7"/></svg>`,
        // 辅助极细图标
        arrowUp: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        download: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13"/><polyline points="7 11 12 16 17 11"/><line x1="4" y1="20" x2="20" y2="20"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><path d="M6 7v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"/><path d="M9 7V4h6v3"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🛡️ 核心2：IndexedDB 大容量全自动防丢备份引擎
    // ══════════════════════════════════════════════════════════════════════════
    function openBackupDB() {
        return new Promise((resolve, reject) => {
            if (!win.indexedDB) return reject(new Error("No IDB"));
            const req = win.indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    const st = db.createObjectStore(IDB_STORE, { keyPath: "id" });
                    st.createIndex("ts", "ts", { unique: false });
                }
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    async function saveChatSnapshotToVault(reason = "AUTO") {
        const info = inspectAndExtractChat(true);
        if (info.totalFloors === 0) return null;

        const d = new Date();
        const timeStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        const lastFloor = info.floors[info.floors.length - 1];
        const lastSnippet = lastFloor ? lastFloor.preview : "";

        const hash = `${info.title}_${info.totalFloors}_${info.totalChars}_${lastSnippet}`;
        if (win.__lastVaultHash === hash && reason === "AUTO") return null;
        win.__lastVaultHash = hash;

        const snap = {
            id: "snap_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            ts: Date.now(),
            timeStr,
            reason,
            charName: info.title,
            floorCount: info.totalFloors,
            charCount: info.totalChars,
            lastPreview: lastSnippet,
            rawChat: info.rawChatClone,
            cleanFloors: info.floors
        };

        try {
            const db = await openBackupDB();
            await new Promise((res, rej) => {
                const tx = db.transaction(IDB_STORE, "readwrite");
                tx.objectStore(IDB_STORE).put(snap);
                tx.oncomplete = () => res();
                tx.onerror = (err) => rej(err);
            });

            const all = await getAllBackupSnapshots();
            const maxKeep = Math.max(5, parseInt(loadCfg().maxBackupCount, 10) || 25);
            if (all.length > maxKeep) {
                const txDel = db.transaction(IDB_STORE, "readwrite");
                const stDel = txDel.objectStore(IDB_STORE);
                all.slice(maxKeep).forEach((old) => stDel.delete(old.id));
            }
            return snap;
        } catch (e) { return null; }
    }

    async function getAllBackupSnapshots() {
        try {
            const db = await openBackupDB();
            return await new Promise((resolve) => {
                const tx = db.transaction(IDB_STORE, "readonly");
                const req = tx.objectStore(IDB_STORE).getAll();
                req.onsuccess = () => {
                    const list = Array.isArray(req.result) ? req.result : [];
                    list.sort((a, b) => b.ts - a.ts);
                    resolve(list);
                };
                req.onerror = () => resolve([]);
            });
        } catch (e) { return []; }
    }

    async function deleteBackupSnapshotById(snapId) {
        try {
            const db = await openBackupDB();
            await new Promise((res) => {
                const tx = db.transaction(IDB_STORE, "readwrite");
                tx.objectStore(IDB_STORE).delete(snapId);
                tx.oncomplete = () => res();
            });
        } catch (e) {}
    }

    async function clearAllBackupSnapshots() {
        try {
            const db = await openBackupDB();
            await new Promise((res) => {
                const tx = db.transaction(IDB_STORE, "readwrite");
                tx.objectStore(IDB_STORE).clear();
                tx.oncomplete = () => res();
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心3：正统韩国 KREAM / 29CM 杂志留白风 CSS（0厚重边框 · 纯白配极浅冷灰 #F5F6F8）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-tk-css";
    st.textContent = `
        @keyframes krFadeUp { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0); } }

        #st-tk-overlay, #st-tk-overlay *, #st-tk-orb, #st-tk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            scrollbar-width: none !important; -webkit-tap-highlight-color: transparent !important;
        }
        #st-tk-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        /* 极简白底轻提示胶囊 */
        #st-tk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(24px, env(safe-area-inset-top, 24px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: fit-content !important; max-width: 86vw !important;
            background: rgba(34, 38, 44, 0.90) !important; color: #FFFFFF !important;
            backdrop-filter: blur(12px) !important; border-radius: 999px !important; padding: 8px 20px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 500 !important; letter-spacing: 0.3px !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-toast.show { display: flex !important; animation: krFadeUp 0.18s ease forwards !important; }

        /* ⚪ 36×36px 水滴微晶圆形悬浮球 (全屏自由拖拽 · 极细双圆环图标 · 0冗余外框) */
        #st-tk-orb {
            position: fixed !important; left: calc(100vw - 48px) !important; top: 220px !important;
            z-index: 2147483642 !important; width: 36px !important; height: 36px !important;
            border-radius: 50% !important; background: rgba(255, 255, 255, 0.88) !important;
            backdrop-filter: blur(12px) !important; -webkit-backdrop-filter: blur(12px) !important;
            border: 1px solid rgba(210, 216, 224, 0.85) !important;
            color: #22262C !important; display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: grab !important; touch-action: none !important;
            transition: opacity 0.35s ease, transform 0.15s ease !important;
        }
        #st-tk-orb.idle { opacity: 0.42 !important; }
        #st-tk-orb:active { transform: scale(0.90) !important; opacity: 1 !important; }

        /* 韩国 29CM 纯白主画布（大留白、无生硬线条） */
        #st-tk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #FFFFFF !important; color: #22262C !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-overlay.open { display: flex !important; }

        /* 1. 顶部韩国杂志风留白刊头 (无边框、极简英文微字标) */
        #st-tk-overlay .kr-header {
            flex: 0 0 auto !important; background: rgba(255, 255, 255, 0.92) !important;
            backdrop-filter: blur(14px) !important;
            padding: max(38px, env(safe-area-inset-top, 38px)) 22px 12px 22px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            max-width: 660px !important; width: 100% !important; margin: 0 auto !important; z-index: 20 !important;
        }
        #st-tk-overlay .kr-brand-sub {
            font-size: 9.5px !important; font-weight: 600 !important; letter-spacing: 2.2px !important;
            color: #9EA6B2 !important; text-transform: uppercase !important;
        }
        #st-tk-overlay .kr-brand-title {
            font-size: 17px !important; font-weight: 700 !important; letter-spacing: -0.3px !important;
            color: #191C20 !important; margin-top: 2px !important;
        }
        #st-tk-overlay .kr-icon-btn {
            width: 32px !important; height: 32px !important; border-radius: 50% !important;
            background: #F5F6F8 !important; border: none !important; color: #22262C !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important;
        }
        #st-tk-overlay .kr-icon-btn:active { background: #EAECEF !important; }

        /* 2. 中间无边框呼吸感滚动区 */
        #st-tk-overlay .kr-scroll {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 8px 22px 110px 22px !important; width: 100% !important; max-width: 660px !important; margin: 0 auto !important;
            display: flex !important; flex-direction: column !important; gap: 14px !important;
        }

        /* 韩国 Toss / KREAM 极浅云雾色块卡片 (0 边框！靠 #F5F6F8 柔和色差区分层级，告别厚重感！) */
        #st-tk-overlay .kr-block {
            background: #F5F6F8 !important; border: none !important;
            border-radius: 20px !important; padding: 18px !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
            animation: krFadeUp 0.2s ease forwards !important;
        }
        #st-tk-overlay .kr-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important;
        }
        #st-tk-overlay .kr-label {
            font-size: 13px !important; font-weight: 600 !important; color: #191C20 !important; letter-spacing: -0.2px !important;
        }
        #st-tk-overlay .kr-desc {
            font-size: 11px !important; font-weight: 400 !important; color: #8B95A1 !important; margin-top: 2px !important; line-height: 1.4 !important;
        }

        /* 极简无边框胶囊按钮 */
        #st-tk-overlay .kr-chip {
            height: 28px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: #FFFFFF !important; border: none !important; color: #4E5968 !important;
            font-size: 11px !important; font-weight: 600 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .kr-chip.active {
            background: #22262C !important; color: #FFFFFF !important;
        }
        #st-tk-overlay .kr-chip:active { opacity: 0.75 !important; }

        /* 极简纯白内嵌输入框 (无外框线) */
        #st-tk-overlay .kr-input {
            height: 34px !important; background: #FFFFFF !important; border: none !important;
            border-radius: 11px !important; padding: 0 12px !important;
            font-size: 12px !important; font-weight: 600 !important; color: #191C20 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 韩国 Toss 丝滑拨杆开关 */
        #st-tk-overlay .kr-switch {
            width: 38px !important; height: 21px !important; border-radius: 999px !important;
            background: #DDE1E6 !important; position: relative !important; cursor: pointer !important;
            transition: background 0.2s ease !important; flex-shrink: 0 !important;
        }
        #st-tk-overlay .kr-switch::after {
            content: "" !important; position: absolute !important; left: 2px !important; top: 2px !important;
            width: 17px !important; height: 17px !important; border-radius: 50% !important;
            background: #FFFFFF !important; transition: transform 0.2s ease !important;
        }
        #st-tk-overlay .kr-switch.on { background: #22262C !important; }
        #st-tk-overlay .kr-switch.on::after { transform: translateX(17px) !important; }

        /* 小说阅读画报区 */
        #st-tk-overlay .kr-novel-page {
            background: var(--kr-paper, #FFFFFF) !important;
            border-radius: 22px !important; padding: 18px 6px !important;
            font-size: var(--kr-fs, 15.5px) !important; line-height: 1.92 !important;
            font-family: var(--kr-ff, "Songti SC", "Noto Serif SC", "STSong", Georgia, serif) !important;
            color: #22262C !important; letter-spacing: 0.3px !important;
            user-select: text !important; -webkit-user-select: text !important;
        }
        #st-tk-overlay .kr-novel-page p {
            margin: 0 0 1.2em 0 !important; text-indent: 2em !important; text-align: justify !important;
        }
        #st-tk-overlay .kr-user-line {
            margin: 16px 0 !important; padding: 10px 14px !important;
            background: #F5F6F8 !important; border-radius: 12px !important;
            font-size: 0.92em !important; color: #6E7785 !important;
        }
        #st-tk-overlay .kr-user-line p { text-indent: 0 !important; margin: 0 !important; }

        /* 3. 底部韩国 29CM 悬浮毛玻璃胶囊 Dock + 迷你续写栏 */
        #st-tk-overlay .kr-bottom-dock-wrap {
            position: absolute !important; left: 0 !important; right: 0 !important;
            bottom: max(14px, env(safe-area-inset-bottom, 12px)) !important;
            z-index: 30 !important; display: flex !important; flex-direction: column !important;
            align-items: center !important; gap: 8px !important; padding: 0 20px !important;
            pointer-events: none !important;
        }
        #st-tk-overlay .kr-bottom-dock-wrap > * { pointer-events: auto !important; }

        /* 仅在小说模式显示的轻巧悬浮打字条 */
        #st-tk-overlay .kr-writer-bar {
            width: 100% !important; max-width: 440px !important; height: 38px !important;
            background: rgba(245, 246, 248, 0.92) !important; backdrop-filter: blur(14px) !important;
            border: 1px solid rgba(220, 225, 232, 0.8) !important; border-radius: 999px !important;
            padding: 0 6px 0 14px !important; display: flex !important; align-items: center !important; gap: 6px !important;
        }
        #st-tk-overlay .kr-writer-inp {
            flex: 1 !important; min-width: 0 !important; height: 100% !important;
            background: transparent !important; border: none !important; outline: none !important;
            font-size: 12px !important; color: #191C20 !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 底部五枚极细游丝图标悬浮胶囊导航 Dock */
        #st-tk-overlay .kr-dock {
            width: 100% !important; max-width: 380px !important; height: 50px !important;
            background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
            border: 1px solid #EAECEF !important; border-radius: 999px !important;
            padding: 0 8px !important; display: flex !important; align-items: center !important; justify-content: space-around !important;
        }
        #st-tk-overlay .kr-dock-item {
            flex: 1 !important; height: 38px !important; border-radius: 999px !important;
            color: #9EA6B2 !important; display: flex !important; flex-direction: column !important;
            align-items: center !important; justify-content: center !important; gap: 2px !important;
            cursor: pointer !important; transition: color 0.2s ease !important;
        }
        #st-tk-overlay .kr-dock-item span {
            font-size: 9px !important; font-weight: 600 !important; letter-spacing: 0.2px !important;
        }
        #st-tk-overlay .kr-dock-item.active {
            color: #191C20 !important;
        }
        #st-tk-overlay .kr-dock-item.active span {
            font-weight: 800 !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-tk-toast";
    doc.body.appendChild(toastEl);

    const orbEl = doc.createElement("div");
    orbEl.id = "st-tk-orb";
    doc.body.appendChild(orbEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-tk-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2300);
    }
    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心4：酒馆底层数据桥接、小说提取、区间隐层与防丢恢复引擎
    // ══════════════════════════════════════════════════════════════════════════
    function getStContext() {
        try {
            if (win.SillyTavern && typeof win.SillyTavern.getContext === "function") {
                return win.SillyTavern.getContext();
            }
        } catch (e) {}
        return null;
    }

    function saveStChatNow() {
        const ctx = getStContext();
        if (!ctx) return;
        try {
            if (typeof ctx.saveChatDebounced === "function") ctx.saveChatDebounced();
            else if (typeof ctx.saveChat === "function") ctx.saveChat();
        } catch (e) {}
    }

    function cleanRawMessageToParagraphs(rawStr) {
        if (!rawStr) return [];
        let s = String(rawStr);
        s = s.replace(/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>/gi, "")
             .replace(/<details[\s\S]*?<\/details>/gi, "")
             .replace(/<(?:status|summary|state|info|system)[\s\S]*?<\/(?:status|summary|state|info|system)>/gi, "")
             .replace(/```[\s\S]*?```/g, "")
             .replace(/<br\s*\/?>/gi, "\n")
             .replace(/<\/(?:p|div|li|blockquote)>/gi, "\n")
             .replace(/<[^>]+>/g, "");

        const ta = doc.createElement("textarea");
        ta.innerHTML = s;
        return ta.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    }

    function inspectAndExtractChat(includeRawClone = false) {
        const cfg = loadCfg();
        const ctx = getStContext();
        const floors = [];
        let charTitle = "ARCHIVE";
        let totalChars = 0, userCount = 0, charCount = 0, hiddenCount = 0, thinkCount = 0;
        let rawChatClone = null;

        if (ctx && Array.isArray(ctx.chat) && ctx.chat.length > 0) {
            if (ctx.name2) charTitle = ctx.name2;
            if (includeRawClone) {
                try { rawChatClone = JSON.parse(JSON.stringify(ctx.chat)); } catch (e) { rawChatClone = null; }
            }
            ctx.chat.forEach((m, idx) => {
                if (!m) return;
                const isUser = Boolean(m.is_user);
                if (isUser) userCount++; else charCount++;
                if (m.is_system) hiddenCount++;

                const rawMes = String(m.mes || "");
                if (/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>/i.test(rawMes)) thinkCount++;

                const paras = cleanRawMessageToParagraphs(rawMes);
                paras.forEach((p) => { totalChars += p.length; });

                if (cfg.novelHideUser && isUser) return;
                if (isUser && /^(继续|往下写|continue)$/i.test(rawMes.trim())) return;
                if (paras.length === 0) return;

                floors.push({
                    id: idx,
                    name: m.name || (isUser ? "ME" : charTitle),
                    isUser,
                    paragraphs: paras,
                    preview: paras[0].slice(0, 32)
                });
            });
        } else {
            const nodes = doc.querySelectorAll("#chat .mes");
            nodes.forEach((node, idx) => {
                const isUser = node.getAttribute("is_user") === "true";
                if (isUser) userCount++; else charCount++;
                if (node.getAttribute("is_system") === "true") hiddenCount++;

                const speaker = node.querySelector(".name_text, .ch_name")?.textContent?.trim() || (isUser ? "ME" : "CHARACTER");
                if (!isUser && speaker && charTitle === "ARCHIVE") charTitle = speaker;

                const mesTextEl = node.querySelector(".mes_text");
                if (!mesTextEl) return;
                const clone = mesTextEl.cloneNode(true);
                clone.querySelectorAll("details, pre, code, style, script, [class*='think']").forEach((el) => el.remove());

                const paras = cleanRawMessageToParagraphs(clone.innerHTML);
                paras.forEach((p) => { totalChars += p.length; });

                if (cfg.novelHideUser && isUser) return;
                if (paras.length === 0) return;

                floors.push({
                    id: Number(node.getAttribute("mesid") || idx),
                    name: speaker,
                    isUser,
                    paragraphs: paras,
                    preview: paras[0].slice(0, 32)
                });
            });
        }

        return {
            title: charTitle,
            totalFloors: userCount + charCount,
            hiddenCount,
            userCount,
            charCount,
            thinkCount,
            totalChars,
            estTokens: Math.round(totalChars * 0.85),
            floors,
            rawChatClone
        };
    }

    function setSingleFloorHidden(floorIdx, isHidden, chatArr) {
        let changed = false;
        if (chatArr && chatArr[floorIdx]) {
            if (Boolean(chatArr[floorIdx].is_system) !== Boolean(isHidden)) {
                chatArr[floorIdx].is_system = Boolean(isHidden);
                changed = true;
            }
        }
        const mesEl = doc.querySelector(`#chat .mes[mesid="${floorIdx}"]`);
        if (mesEl) {
            const curAttr = mesEl.getAttribute("is_system") === "true";
            if (curAttr !== Boolean(isHidden)) {
                mesEl.setAttribute("is_system", isHidden ? "true" : "false");
                changed = true;
            }
        }
        return changed;
    }

    function runAutoHideFloors(isManual = false) {
        const cfg = loadCfg();
        if (!cfg.autoHideEnabled && !isManual) return;

        const ctx = getStContext();
        const chatArr = (ctx && Array.isArray(ctx.chat)) ? ctx.chat : null;
        const domNodes = doc.querySelectorAll("#chat .mes");
        const total = chatArr ? chatArr.length : domNodes.length;
        if (total <= 1) {
            if (isManual) showToast("当前楼层不足，无需隐藏");
            return;
        }

        const keepLast = Math.max(1, parseInt(cfg.keepLastFloors, 10) || 20);
        const batchStep = Math.max(1, parseInt(cfg.batchStepFloors, 10) || 10);
        const cutoff = cfg.hideMode === "batch"
            ? Math.floor(Math.max(0, total - keepLast) / batchStep) * batchStep
            : Math.max(0, total - keepLast);

        let changed = false, newlyHidden = 0;
        for (let i = 0; i < total; i++) {
            if (i === 0 && cfg.protectZeroFloor) {
                if (setSingleFloorHidden(0, false, chatArr)) changed = true;
                continue;
            }
            if (i < cutoff) {
                if (setSingleFloorHidden(i, true, chatArr)) { changed = true; newlyHidden++; }
            } else {
                if (setSingleFloorHidden(i, false, chatArr)) changed = true;
            }
        }

        if (changed) saveStChatNow();
        if (isManual) showToast(`已整理：前 ${cutoff} 层已隐藏，保留最近 ${keepLast} 层`);
        else if (newlyHidden > 0) showToast(`已自动隐藏 ${newlyHidden} 层旧记录`);
    }

    function setCustomRangeHidden(startFl, endFl, isHide) {
        const ctx = getStContext();
        const chatArr = (ctx && Array.isArray(ctx.chat)) ? ctx.chat : null;
        const domNodes = doc.querySelectorAll("#chat .mes");
        const total = chatArr ? chatArr.length : domNodes.length;

        const s = Math.max(0, Math.min(startFl, endFl));
        const e = Math.min(total - 1, Math.max(startFl, endFl));
        let count = 0;
        for (let i = s; i <= e; i++) {
            if (setSingleFloorHidden(i, isHide, chatArr)) count++;
        }
        if (count > 0) saveStChatNow();
        showToast(`已将 #${s}F ~ #${e}F 设为${isHide ? "隐藏" : "可见"}`);
    }

    function downloadFloorsAsFile(title, floors, rawChat, format = "txt") {
        if (format === "json") {
            const dataObj = rawChat || floors;
            const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json;charset=utf-8" });
            const a = doc.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `${title}_BACKUP_${Date.now().toString().slice(-5)}.json`;
            a.click();
            showToast("已导出 JSON 备份文件");
            return;
        }

        const lines = [
            `《${title}》`,
            `EXPORTED AT ${new Date().toLocaleString()} · ${floors.length} SECTIONS`,
            "----------------------------------------\n"
        ];
        floors.forEach((f, idx) => {
            lines.push(`[${String(idx + 1).padStart(2, "0")} · ${f.name} (#${f.id}F)]`);
            f.paragraphs.forEach((p) => lines.push(`　　${p}`));
            lines.push("");
        });
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const a = doc.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${title}_NOVEL_${Date.now().toString().slice(-5)}.txt`;
        a.click();
        showToast("已导出精校 TXT 小说");
    }

    function restoreSnapshotToTavern(snapItem) {
        if (!snapItem) return;
        const ctx = getStContext();
        if (ctx && Array.isArray(ctx.chat) && Array.isArray(snapItem.rawChat) && snapItem.rawChat.length > 0) {
            ctx.chat.length = 0;
            snapItem.rawChat.forEach((m) => ctx.chat.push(JSON.parse(JSON.stringify(m))));
            saveStChatNow();
            if (typeof ctx.reloadCurrentChat === "function") {
                try { ctx.reloadCurrentChat(); } catch (e) {}
            }
            showToast(`已将《${snapItem.charName} (${snapItem.floorCount}层)》恢复至酒馆`);
        } else {
            downloadFloorsAsFile(snapItem.charName, snapItem.cleanFloors || [], snapItem.rawChat, "txt");
            showToast("已导出该历史快照的完整 TXT 救援文件");
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎞️ 核心5：全新第 3 功能 —— 韩国 29CM / INS 剧情名场面台词画报卡生成器 (Scene Card Studio)
    // 支持 3 种韩国高定画报模板并一键导出高清 PNG：
    // ▫ 'editorial' (29CM 杂志大留白衬线画报)
    // ▫ 'cinema'    (韩国黑白独立电影胶片字幕卡)
    // ▫ 'receipt'   (圣水洞买手店热敏小票撕边卡)
    // ══════════════════════════════════════════════════════════════════════════
    function exportKoreanSceneCardAsPng(styleMode, charName, floorNo, quoteText) {
        const c = doc.createElement("canvas");
        c.width = 720;
        c.height = 900;
        const ctx = c.getContext("2d");

        // 自动折行排版辅助函数
        const wrapLines = (text, maxCharsPerLine) => {
            const paragraphs = String(text || "").split(/\r?\n/).filter(Boolean);
            const lines = [];
            paragraphs.forEach((p) => {
                for (let i = 0; i < p.length; i += maxCharsPerLine) {
                    lines.push(p.slice(i, i + maxCharsPerLine));
                }
                lines.push("");
            });
            return lines.slice(0, 14);
        };

        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, ".");

        if (styleMode === "cinema") {
            // 🎬 模板2：韩国黑白独立电影胶片画报
            ctx.fillStyle = "#16181C";
            ctx.fillRect(0, 0, 720, 900);

            // 胶片画幅内框
            ctx.fillStyle = "#22262C";
            ctx.beginPath();
            ctx.roundRect(56, 72, 608, 756, 4);
            ctx.fill();

            ctx.fillStyle = "#8B95A1";
            ctx.font = "600 13px -apple-system, sans-serif";
            ctx.fillText(`SCENE #${floorNo}F  ·  MONOCHROME FILM ARCHIVE`, 104, 136);

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "500 22px 'Songti SC', 'Noto Serif SC', Georgia, serif";
            const lines = wrapLines(quoteText, 19);
            lines.forEach((ln, idx) => {
                ctx.fillText(ln, 104, 220 + idx * 40);
            });

            ctx.strokeStyle = "rgba(255,255,255,0.15)";
            ctx.beginPath(); ctx.moveTo(104, 730); ctx.lineTo(616, 730); ctx.stroke();

            ctx.fillStyle = "#D1D6DB";
            ctx.font = "700 14px -apple-system, sans-serif";
            ctx.fillText(`STARRING  /  ${charName}`, 104, 768);
            ctx.textAlign = "right";
            ctx.fillStyle = "#6E7785";
            ctx.fillText(dateStr, 616, 768);
        } else if (styleMode === "receipt") {
            // 🧾 模板3：圣水洞热敏小票画报
            ctx.fillStyle = "#F2F4F7";
            ctx.fillRect(0, 0, 720, 900);

            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.roundRect(72, 64, 576, 772, 24);
            ctx.fill();

            ctx.fillStyle = "#9EA6B2";
            ctx.font = "700 13px monospace";
            ctx.fillText(`SEONGSU ARCHIVE RECEIPT  ·  NO.00${floorNo}`, 116, 124);

            ctx.strokeStyle = "#E5E8EF";
            ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(116, 152); ctx.lineTo(604, 152); ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = "#191C20";
            ctx.font = "500 20px -apple-system, 'Pretendard', sans-serif";
            const lines = wrapLines(quoteText, 21);
            lines.forEach((ln, idx) => {
                ctx.fillText(ln, 116, 214 + idx * 38);
            });

            ctx.strokeStyle = "#E5E8EF";
            ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(116, 720); ctx.lineTo(604, 720); ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = "#4E5968";
            ctx.font = "700 14px monospace";
            ctx.fillText(`CHARACTER : ${charName}`, 116, 764);
            ctx.textAlign = "right";
            ctx.fillStyle = "#9EA6B2";
            ctx.fillText(`DATE : ${dateStr}`, 604, 764);
        } else {
            // 🤍 模板1 (默认)：韩国 29CM 杂志大留白高定画报
            ctx.fillStyle = "#F5F6F8";
            ctx.fillRect(0, 0, 720, 900);

            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.roundRect(56, 56, 608, 788, 28);
            ctx.fill();

            ctx.fillStyle = "#9EA6B2";
            ctx.font = "600 12px -apple-system, sans-serif";
            ctx.fillText(`29CM EDITORIAL ARCHIVE   /   SECTION #${floorNo}F`, 108, 128);

            // 极简雙引号暗纹
            ctx.fillStyle = "#EAECEF";
            ctx.font = "800 72px Georgia, serif";
            ctx.fillText("“", 96, 206);

            ctx.fillStyle = "#191C20";
            ctx.font = "500 21px 'Songti SC', 'Noto Serif SC', Georgia, serif";
            const lines = wrapLines(quoteText, 19);
            lines.forEach((ln, idx) => {
                ctx.fillText(ln, 108, 236 + idx * 40);
            });

            ctx.fillStyle = "#191C20";
            ctx.font = "700 15px -apple-system, sans-serif";
            ctx.fillText(`—  ${charName}`, 108, 756);

            ctx.fillStyle = "#9EA6B2";
            ctx.font = "500 12px -apple-system, sans-serif";
            ctx.textAlign = "right";
            ctx.fillText(dateStr, 612, 756);
        }

        const a = doc.createElement("a");
        a.href = c.toDataURL("image/png");
        a.download = `29CM_CARD_${charName}_${Date.now().toString().slice(-4)}.png`;
        a.click();
        showToast("已导出高清韩国杂志台词画报卡");
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：五大韩国 29CM / KREAM 极简留白视图渲染
    // ══════════════════════════════════════════════════════════════════════════
    let previewingSnapshot = null;

    const TAB_META = {
        novel:   { en: "ARCHIVE 01  ·  READER",      zh: "沉浸小说连载" },
        floors:  { en: "ARCHIVE 02  ·  CONTEXT",     zh: "楼层隐藏管家" },
        poster:  { en: "ARCHIVE 03  ·  SCENE CARD",  zh: "名场面台词画报" },
        cleaner: { en: "ARCHIVE 04  ·  PURIFIER",    zh: "文本净化与体检" },
        backup:  { en: "ARCHIVE 05  ·  TIME VAULT",  zh: "自动防丢保险箱" }
    };

    async function renderMainView() {
        const cfg = loadCfg();
        const paperMap = { white: "#FFFFFF", fog: "#F5F6F8", warm: "#F8F7F4" };
        overlay.style.setProperty("--kr-paper", paperMap[cfg.novelPaper] || "#FFFFFF");
        overlay.style.setProperty("--kr-fs", `${cfg.novelSize || 15.5}px`);
        overlay.style.setProperty(
            "--kr-ff",
            cfg.novelFont === "serif"
                ? `"Songti SC", "Noto Serif SC", "STSong", Georgia, serif`
                : `-apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif`
        );

        const info = inspectAndExtractChat(false);
        const meta = TAB_META[cfg.activeTab] || TAB_META.novel;
        let bodyHtml = "";

        // ──────────────────────────────────────────────────────────────────────
        // 01 · 小说连载阅读器 (大留白杂志风 + 底部轻巧续写条)
        // ──────────────────────────────────────────────────────────────────────
        if (cfg.activeTab === "novel") {
            const novelHtml = info.floors.length === 0
                ? `<div style="text-align:center;padding:64px 20px;color:#9EA6B2;font-size:12.5px;">暂无剧情记录，可在底部输入栏直接打字开启第一章</div>`
                : info.floors.map((fl, idx) => {
                    const pTags = fl.paragraphs.map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join("");
                    const secHead = !cfg.novelSeamless ? `
                        <div style="margin:22px 0 8px 0;padding-top:12px;border-top:1px solid #F2F4F7;display:flex;justify-content:space-between;font-family:sans-serif;font-size:10px;font-weight:600;letter-spacing:1px;color:#9EA6B2;">
                            <span>SECTION ${String(idx + 1).padStart(2, "0")}  /  ${fl.name.replace(/</g, "&lt;")}</span>
                            <span>#${fl.id}F</span>
                        </div>
                    ` : "";
                    return `<div id="kr-nvl-f-${fl.id}">${secHead}${fl.isUser ? `<div class="kr-user-line">${pTags}</div>` : pTags}</div>`;
                }).join("");

            bodyHtml = `
                <div class="kr-block" style="padding:12px 16px!important;">
                    <div class="kr-row" style="flex-wrap:wrap;gap:6px;">
                        <div style="display:flex;gap:5px;">
                            <span class="kr-chip ${cfg.novelPaper === "white" ? "active" : ""}" data-paper="white">纯白</span>
                            <span class="kr-chip ${cfg.novelPaper === "fog" ? "active" : ""}" data-paper="fog">雾灰</span>
                            <span class="kr-chip ${cfg.novelPaper === "warm" ? "active" : ""}" data-paper="warm">暖灰</span>
                        </div>
                        <div style="display:flex;gap:5px;">
                            <span class="kr-chip" id="kr-fs-dec">A-</span>
                            <span class="kr-chip" id="kr-fs-inc">A+</span>
                            <span class="kr-chip" id="kr-ff-btn">${cfg.novelFont === "serif" ? "宋体" : "黑体"}</span>
                            <span class="kr-chip ${cfg.novelSeamless ? "active" : ""}" id="kr-seamless-btn">${cfg.novelSeamless ? "纯享连载" : "显示楼层"}</span>
                            <span class="kr-chip ${cfg.novelAutoScroll ? "active" : ""}" id="kr-autoscroll-btn">${cfg.novelAutoScroll ? "滚屏中" : "自动滚屏"}</span>
                            <span class="kr-chip" id="kr-scroll-bot">到底部</span>
                        </div>
                    </div>
                </div>

                <div class="kr-novel-page">
                    <div style="padding:8px 0 24px 0;border-bottom:1px solid #F2F4F7;margin-bottom:20px;font-family:sans-serif;">
                        <div style="font-size:9.5px;letter-spacing:2px;color:#9EA6B2;font-weight:600;">NOVEL ARCHIVE  ·  ${info.totalFloors} SECTIONS  ·  ${info.totalChars.toLocaleString()} CHARS</div>
                        <div style="font-size:20px;font-weight:700;margin-top:6px;color:#191C20;letter-spacing:-0.3px;">${info.title.replace(/</g, "&lt;")}</div>
                    </div>
                    ${novelHtml}
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 02 · 楼层隐藏管家
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "floors") {
            bodyHtml = `
                <div class="kr-block">
                    <div class="kr-row">
                        <div>
                            <div class="kr-brand-sub">CONTEXT STATUS</div>
                            <div style="font-size:16px;font-weight:700;margin-top:3px;">共 ${info.totalFloors} 层  /  已隐藏 ${info.hiddenCount} 层</div>
                            <div class="kr-desc">当前实际参与发送上下文：${Math.max(0, info.totalFloors - info.hiddenCount)} 层</div>
                        </div>
                        <span class="kr-chip active" id="kr-unhide-all">全部恢复可见</span>
                    </div>
                </div>

                <div class="kr-block">
                    <div class="kr-row">
                        <div>
                            <div class="kr-label">开启全自动隐藏旧楼层</div>
                            <div class="kr-desc">每次生成新回复后，自动将超出保留范围的旧楼层设为隐藏</div>
                        </div>
                        <div class="kr-switch ${cfg.autoHideEnabled ? "on" : ""}" id="kr-sw-autohide"></div>
                    </div>

                    <div class="kr-row">
                        <div>
                            <div class="kr-label">隐藏触发模式</div>
                            <div class="kr-desc">${cfg.hideMode === "sliding" ? "滑动窗口：始终只保留最近 N 层可见" : "按步长分批：每满 M 层打包隐藏一次"}</div>
                        </div>
                        <span class="kr-chip" id="kr-btn-hidemode">${cfg.hideMode === "sliding" ? "滑动窗口" : "分批打包"}</span>
                    </div>

                    <div class="kr-row">
                        <span class="kr-label">始终保留最近几层可见</span>
                        <input type="number" class="kr-input" id="kr-inp-keep" value="${cfg.keepLastFloors}" min="1" max="500" style="width:72px!important;text-align:center;" />
                    </div>

                    ${cfg.hideMode === "batch" ? `
                        <div class="kr-row">
                            <span class="kr-label">每满多少层触发一次隐藏</span>
                            <input type="number" class="kr-input" id="kr-inp-step" value="${cfg.batchStepFloors}" min="1" max="200" style="width:72px!important;text-align:center;" />
                        </div>
                    ` : ""}

                    <div class="kr-row">
                        <div>
                            <div class="kr-label">保护第 0 层 (开场白) 不隐藏</div>
                            <div class="kr-desc">跳过 0 号楼，防止卡掉开场设定</div>
                        </div>
                        <div class="kr-switch ${cfg.protectZeroFloor ? "on" : ""}" id="kr-sw-zero"></div>
                    </div>

                    <span class="kr-chip active" id="kr-btn-apply-hide" style="width:100%!important;height:36px!important;margin-top:4px;">
                        保存并立即执行一次隐藏
                    </span>
                </div>

                <div class="kr-block">
                    <div class="kr-label">手动指定区间隐藏 / 恢复</div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <input type="number" class="kr-input" id="kr-rng-start" value="1" min="0" style="width:62px!important;text-align:center;" />
                        <span style="color:#9EA6B2;font-size:11px;">至</span>
                        <input type="number" class="kr-input" id="kr-rng-end" value="${Math.max(1, info.totalFloors - 10)}" min="0" style="width:62px!important;text-align:center;" />
                        <span class="kr-chip active" id="kr-rng-hide" style="flex:1;height:34px!important;">隐藏区间</span>
                        <span class="kr-chip" id="kr-rng-show" style="flex:1;height:34px!important;">恢复区间</span>
                    </div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 03 · 全新第3功能：🎞️ 韩国 INS 剧情名场面台词画报生成器 (Scene Card Studio)
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "poster") {
            const targetFl = (cfg.posterFloorIdx >= 0 && cfg.posterFloorIdx < info.floors.length)
                ? info.floors[cfg.posterFloorIdx]
                : (info.floors[info.floors.length - 1] || { id: 0, name: info.title, paragraphs: ["所有的相遇，都是久别重逢。"] });

            const defaultQuote = cfg.posterCustomQuote || targetFl.paragraphs.slice(0, 3).join("\n\n");

            // 预览卡片的 3 种韩国视觉样式
            const isCinema = cfg.posterStyle === "cinema";
            const isReceipt = cfg.posterStyle === "receipt";
            const cardBg = isCinema ? "#191C20" : "#FFFFFF";
            const cardTxt = isCinema ? "#FFFFFF" : "#191C20";
            const cardSub = isCinema ? "#8B95A1" : "#9EA6B2";

            const floorOptions = info.floors.map((f, idx) => `
                <option value="${idx}" ${(cfg.posterFloorIdx === idx || (cfg.posterFloorIdx === -1 && idx === info.floors.length - 1)) ? "selected" : ""}>
                    #${f.id}F · ${f.name.slice(0, 8)} : ${f.preview.slice(0, 16)}…
                </option>
            `).join("");

            bodyHtml = `
                <!-- 1. 画报风格与楼层选择器 -->
                <div class="kr-block">
                    <div class="kr-row">
                        <span class="kr-label">画报视觉风格</span>
                        <div style="display:flex;gap:6px;">
                            <span class="kr-chip ${cfg.posterStyle === "editorial" ? "active" : ""}" data-pstyle="editorial">29CM留白</span>
                            <span class="kr-chip ${cfg.posterStyle === "cinema" ? "active" : ""}" data-pstyle="cinema">黑白胶片</span>
                            <span class="kr-chip ${cfg.posterStyle === "receipt" ? "active" : ""}" data-pstyle="receipt">圣水小票</span>
                        </div>
                    </div>

                    <div class="kr-row">
                        <span class="kr-label">提取楼层台词</span>
                        <select id="kr-poster-select" class="kr-input" style="flex:1;max-width:220px;">
                            ${floorOptions}
                        </select>
                    </div>
                </div>

                <!-- 2. 实时高定画报预览区 (可直接编辑上面的文字) -->
                <div style="background:${cardBg};color:${cardTxt};border:1px solid #EAECEF;border-radius:24px;padding:28px 24px;display:flex;flex-direction:column;gap:18px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:600;letter-spacing:2px;color:${cardSub};">
                        <span>${isCinema ? "MONOCHROME FILM" : (isReceipt ? "SEONGSU RECEIPT" : "29CM EDITORIAL")}</span>
                        <span>SECTION #${targetFl.id}F</span>
                    </div>

                    ${isReceipt ? `<div style="border-bottom:1px dashed #E5E8EF;"></div>` : ""}

                    <textarea id="kr-poster-quote" rows="5" style="width:100%;background:transparent;border:none;outline:none;resize:none;color:${cardTxt};font-size:15px;line-height:1.85;font-family:'Songti SC','Noto Serif SC',Georgia,serif;user-select:text;-webkit-user-select:text;">${defaultQuote.replace(/</g, "&lt;")}</textarea>

                    ${isReceipt ? `<div style="border-bottom:1px dashed #E5E8EF;"></div>` : ""}

                    <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;">
                        <span style="font-size:12px;font-weight:700;letter-spacing:0.5px;">—  ${targetFl.name.replace(/</g, "&lt;")}</span>
                        <span style="font-size:10px;color:${cardSub};">${new Date().toISOString().slice(0, 10).replace(/-/g, ".")}</span>
                    </div>
                </div>

                <span class="kr-chip active" id="kr-export-poster-btn" style="width:100%!important;height:40px!important;font-size:12px!important;">
                    ${SVG.download}<span>保存高清 PNG 台词画报卡</span>
                </span>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 04 · 文本净化与上下文体检
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "cleaner") {
            bodyHtml = `
                <div class="kr-block">
                    <div class="kr-brand-sub">CONTEXT ANALYTICS</div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:2px;">
                        <div style="background:#FFFFFF;border-radius:14px;padding:14px 10px;">
                            <div style="font-size:17px;font-weight:700;">${info.totalChars.toLocaleString()}</div>
                            <div class="kr-desc">正文总字数</div>
                        </div>
                        <div style="background:#FFFFFF;border-radius:14px;padding:14px 10px;">
                            <div style="font-size:17px;font-weight:700;">~${info.estTokens.toLocaleString()}</div>
                            <div class="kr-desc">预估 Token</div>
                        </div>
                        <div style="background:#FFFFFF;border-radius:14px;padding:14px 10px;">
                            <div style="font-size:17px;font-weight:700;">${info.charCount} : ${info.userCount}</div>
                            <div class="kr-desc">角色 : 我 占比</div>
                        </div>
                    </div>
                </div>

                <div class="kr-block">
                    <div class="kr-row">
                        <div>
                            <div class="kr-label">剥离历史 &lt;think&gt; 思维链</div>
                            <div class="kr-desc">检测到 ${info.thinkCount} 层含思维链，清理后可减小存档体积防卡顿</div>
                        </div>
                        <span class="kr-chip active" id="kr-clean-think">立即清理</span>
                    </div>
                </div>

                <div class="kr-block">
                    <div class="kr-label">全文高频词 / 错别字批量替换</div>
                    <div class="kr-desc">一键将所有历史楼层中的指定词汇替换或清空（替换框留空即为删除）：</div>
                    <div style="display:flex;gap:6px;">
                        <input type="text" class="kr-input" id="kr-rep-find" placeholder="原词 (如:生理性的泪水)" style="flex:1;" />
                        <input type="text" class="kr-input" id="kr-rep-to" placeholder="新词 (留空即删除)" style="flex:1;" />
                        <span class="kr-chip active" id="kr-btn-replace" style="height:34px!important;">替换</span>
                    </div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 05 · IndexedDB 全自动防丢备份保险箱
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "backup") {
            const snapshots = await getAllBackupSnapshots();

            if (previewingSnapshot) {
                const pvHtml = (previewingSnapshot.cleanFloors || []).map((f) => `
                    <div style="padding:10px 0;border-bottom:1px solid #EAECEF;">
                        <div style="font-size:10px;font-weight:700;color:#9EA6B2;margin-bottom:4px;">#${f.id}F  ·  ${f.name.replace(/</g, "&lt;")}</div>
                        <div style="font-size:12.5px;line-height:1.7;color:#22262C;">${f.paragraphs.join("<br>").replace(/</g, "&lt;")}</div>
                    </div>
                `).join("");

                bodyHtml = `
                    <div class="kr-block">
                        <div class="kr-row">
                            <div>
                                <div class="kr-label">预览快照：${previewingSnapshot.charName}</div>
                                <div class="kr-desc">${previewingSnapshot.timeStr}  ·  ${previewingSnapshot.floorCount} 层</div>
                            </div>
                            <span class="kr-chip active" id="kr-close-pv">返回列表</span>
                        </div>
                        <div style="max-height:52dvh;overflow-y:auto;">${pvHtml}</div>
                    </div>
                `;
            } else {
                const snapListHtml = snapshots.length === 0
                    ? `<div style="text-align:center;padding:36px 16px;color:#9EA6B2;font-size:12px;">暂无历史快照，点击上方【立即新建快照】即可存入第一份防丢备份</div>`
                    : snapshots.map((sn, idx) => `
                        <div style="background:#FFFFFF;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;">
                            <div class="kr-row">
                                <div style="display:flex;align-items:center;gap:8px;overflow:hidden;">
                                    <span style="font-size:10px;font-weight:700;color:#9EA6B2;">#${String(snapshots.length - idx).padStart(2, "0")}</span>
                                    <span style="font-size:13px;font-weight:700;color:#191C20;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(sn.charName || "ARCHIVE").replace(/</g, "&lt;")}</span>
                                    <span style="font-size:10.5px;color:#8B95A1;flex-shrink:0;">${sn.floorCount}F · ${(sn.charCount || 0).toLocaleString()}字</span>
                                </div>
                                <span data-delsnap="${sn.id}" style="color:#9EA6B2;cursor:pointer;">${SVG.trash}</span>
                            </div>

                            <div style="font-size:11px;color:#8B95A1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                ${(sn.lastPreview || "").replace(/</g, "&lt;")}…
                            </div>

                            <div class="kr-row" style="padding-top:4px;">
                                <span style="font-size:10px;color:#9EA6B2;">${sn.timeStr}</span>
                                <div style="display:flex;gap:6px;">
                                    <span class="kr-chip" data-pvsnap="${sn.id}" style="background:#F5F6F8!important;height:25px!important;font-size:10px!important;">预览</span>
                                    <span class="kr-chip" data-txtsnap="${sn.id}" style="background:#F5F6F8!important;height:25px!important;font-size:10px!important;">导出TXT</span>
                                    <span class="kr-chip active" data-restoresnap="${sn.id}" style="height:25px!important;font-size:10px!important;">恢复至酒馆</span>
                                </div>
                            </div>
                        </div>
                    `).join("");

                bodyHtml = `
                    <div class="kr-block">
                        <div class="kr-row">
                            <div>
                                <div class="kr-label">开启全自动防丢快照备份</div>
                                <div class="kr-desc">每次新消息生成后，自动将完整记录存入本地 IndexedDB 保险箱</div>
                            </div>
                            <div class="kr-switch ${cfg.autoBackupEnabled ? "on" : ""}" id="kr-sw-autobk"></div>
                        </div>

                        <div style="display:flex;gap:8px;margin-top:2px;">
                            <span class="kr-chip active" id="kr-btn-snap-now" style="flex:1.2;height:36px!important;">立即新建快照</span>
                            <span class="kr-chip" id="kr-btn-exp-txt" style="flex:1;height:36px!important;">下载当前TXT</span>
                            <span class="kr-chip" id="kr-btn-exp-json" style="flex:1;height:36px!important;">下载JSON</span>
                        </div>
                    </div>

                    <div class="kr-block">
                        <div class="kr-row">
                            <span class="kr-label">时光机历史快照 (${snapshots.length})</span>
                            ${snapshots.length > 0 ? `<span id="kr-clear-snaps" style="font-size:10.5px;color:#9EA6B2;cursor:pointer;">清空全部</span>` : ""}
                        </div>
                        <div style="display:flex;flex-direction:column;gap:8px;">${snapListHtml}</div>
                    </div>
                `;
            }
        }

        overlay.innerHTML = `
            <!-- 1. 韩国 29CM 杂志留白顶栏 -->
            <div class="kr-header">
                <div>
                    <div class="kr-brand-sub">${meta.en}</div>
                    <div class="kr-brand-title">${meta.zh}</div>
                </div>
                <button type="button" class="kr-icon-btn" id="kr-btn-close" title="关闭">${SVG.close}</button>
            </div>

            <!-- 2. 主体滚动区 -->
            <div class="kr-scroll" id="kr-body-scroll">${bodyHtml}</div>

            <!-- 3. 底部悬浮毛玻璃胶囊 Dock + 小说迷你续写栏 -->
            <div class="kr-bottom-dock-wrap">
                ${cfg.activeTab === "novel" ? `
                    <div class="kr-writer-bar">
                        <span id="kr-btn-cont" style="font-size:10.5px;font-weight:700;color:#4E5968;cursor:pointer;white-space:nowrap;padding-right:6px;border-right:1px solid #DDE1E6;">继续写</span>
                        <input type="text" class="kr-writer-inp" id="kr-live-inp" placeholder="在小说末尾直接输入回复续写剧情…" autocomplete="off" />
                        <button type="button" class="kr-icon-btn" id="kr-btn-send" style="width:28px!important;height:28px!important;background:#22262C!important;color:#FFFFFF!important;">${SVG.arrowUp}</button>
                    </div>
                ` : ""}

                <div class="kr-dock">
                    <div class="kr-dock-item ${cfg.activeTab === "novel" ? "active" : ""}" data-krtab="novel">${SVG.navNovel}<span>小说</span></div>
                    <div class="kr-dock-item ${cfg.activeTab === "floors" ? "active" : ""}" data-krtab="floors">${SVG.navFloors}<span>隐层</span></div>
                    <div class="kr-dock-item ${cfg.activeTab === "poster" ? "active" : ""}" data-krtab="poster">${SVG.navPoster}<span>画报</span></div>
                    <div class="kr-dock-item ${cfg.activeTab === "cleaner" ? "active" : ""}" data-krtab="cleaner">${SVG.navClean}<span>净化</span></div>
                    <div class="kr-dock-item ${cfg.activeTab === "backup" ? "active" : ""}" data-krtab="backup">${SVG.navVault}<span>备份</span></div>
                </div>
            </div>
        `;

        // 绑定公共导航事件
        doc.getElementById("kr-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.querySelectorAll("[data-krtab]").forEach((item) => {
            item.onclick = () => {
                previewingSnapshot = null;
                const c = loadCfg();
                c.activeTab = item.getAttribute("data-krtab");
                saveCfg(c);
                renderMainView();
            };
        });

        // 01 · 小说台事件
        if (cfg.activeTab === "novel") {
            const liveInp = doc.getElementById("kr-live-inp");
            const triggerSend = (isCont = false) => {
                let txt = liveInp ? liveInp.value.trim() : "";
                if (isCont && !txt) {
                    const contBtn = doc.querySelector("#option_continue, [id*='continue']");
                    if (contBtn) { contBtn.click(); showToast("已请求 AI 继续往下写…"); return; }
                    txt = "继续";
                }
                if (!txt) return;
                if (liveInp) liveInp.value = "";
                const stTa = doc.getElementById("send_textarea");
                const stBtn = doc.getElementById("send_but");
                if (stTa && stBtn) {
                    stTa.value = txt;
                    stTa.dispatchEvent(new Event("input", { bubbles: true }));
                    setTimeout(() => { stBtn.click(); showToast("已发送，新剧情正在续写…"); }, 50);
                } else {
                    showToast("请先进入一个角色的聊天页面");
                }
            };
            doc.getElementById("kr-btn-send").onclick = () => triggerSend(false);
            doc.getElementById("kr-btn-cont").onclick = () => triggerSend(true);
            liveInp.addEventListener("keydown", (e) => {
                e.stopPropagation();
                if (e.key === "Enter") { e.preventDefault(); triggerSend(false); liveInp.blur(); }
            });

            overlay.querySelectorAll("[data-paper]").forEach((b) => {
                b.onclick = () => {
                    const c = loadCfg(); c.novelPaper = b.getAttribute("data-paper"); saveCfg(c);
                    renderMainView();
                };
            });
            doc.getElementById("kr-fs-dec").onclick = () => {
                const c = loadCfg(); c.novelSize = Math.max(12, (c.novelSize || 15.5) - 1); saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-fs-inc").onclick = () => {
                const c = loadCfg(); c.novelSize = Math.min(24, (c.novelSize || 15.5) + 1); saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-ff-btn").onclick = () => {
                const c = loadCfg(); c.novelFont = c.novelFont === "serif" ? "sans" : "serif"; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-seamless-btn").onclick = () => {
                const c = loadCfg(); c.novelSeamless = !c.novelSeamless; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-autoscroll-btn").onclick = () => {
                const c = loadCfg(); c.novelAutoScroll = !c.novelAutoScroll; saveCfg(c);
                if (win.__smtAutoScrollTimer) clearInterval(win.__smtAutoScrollTimer);
                if (c.novelAutoScroll) {
                    win.__smtAutoScrollTimer = setInterval(() => {
                        const sc = doc.getElementById("kr-body-scroll");
                        if (sc && overlay.classList.contains("open")) sc.scrollTop += 1.2;
                    }, 35);
                }
                renderMainView();
            };
            doc.getElementById("kr-scroll-bot").onclick = () => {
                const sc = doc.getElementById("kr-body-scroll");
                if (sc) sc.scrollTop = sc.scrollHeight;
            };
        }

        // 02 · 隐层管家事件
        if (cfg.activeTab === "floors") {
            const saveInputs = () => {
                const c = loadCfg();
                const k = parseInt(doc.getElementById("kr-inp-keep")?.value, 10);
                const s = parseInt(doc.getElementById("kr-inp-step")?.value, 10);
                if (Number.isFinite(k) && k >= 1) c.keepLastFloors = k;
                if (Number.isFinite(s) && s >= 1) c.batchStepFloors = s;
                saveCfg(c);
            };
            doc.getElementById("kr-unhide-all").onclick = () => { setCustomRangeHidden(0, info.totalFloors, false); renderMainView(); };
            doc.getElementById("kr-sw-autohide").onclick = () => {
                saveInputs();
                const c = loadCfg(); c.autoHideEnabled = !c.autoHideEnabled; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-btn-hidemode").onclick = () => {
                saveInputs();
                const c = loadCfg(); c.hideMode = c.hideMode === "sliding" ? "batch" : "sliding"; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-sw-zero").onclick = () => {
                saveInputs();
                const c = loadCfg(); c.protectZeroFloor = !c.protectZeroFloor; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("kr-btn-apply-hide").onclick = () => {
                saveInputs();
                runAutoHideFloors(true);
                renderMainView();
            };
            doc.getElementById("kr-rng-hide").onclick = () => {
                const s = parseInt(doc.getElementById("kr-rng-start")?.value, 10) || 0;
                const e = parseInt(doc.getElementById("kr-rng-end")?.value, 10) || 0;
                setCustomRangeHidden(s, e, true); renderMainView();
            };
            doc.getElementById("kr-rng-show").onclick = () => {
                const s = parseInt(doc.getElementById("kr-rng-start")?.value, 10) || 0;
                const e = parseInt(doc.getElementById("kr-rng-end")?.value, 10) || 0;
                setCustomRangeHidden(s, e, false); renderMainView();
            };
        }

        // 03 · 韩国台词画报卡事件
        if (cfg.activeTab === "poster") {
            overlay.querySelectorAll("[data-pstyle]").forEach((btn) => {
                btn.onclick = () => {
                    const c = loadCfg();
                    c.posterStyle = btn.getAttribute("data-pstyle");
                    c.posterCustomQuote = doc.getElementById("kr-poster-quote")?.value || "";
                    saveCfg(c);
                    renderMainView();
                };
            });
            const selEl = doc.getElementById("kr-poster-select");
            if (selEl) {
                selEl.onchange = () => {
                    const c = loadCfg();
                    c.posterFloorIdx = parseInt(selEl.value, 10);
                    c.posterCustomQuote = "";
                    saveCfg(c);
                    renderMainView();
                };
            }
            doc.getElementById("kr-export-poster-btn").onclick = () => {
                const qTxt = (doc.getElementById("kr-poster-quote")?.value || "").trim();
                const targetFl = (cfg.posterFloorIdx >= 0 && cfg.posterFloorIdx < info.floors.length)
                    ? info.floors[cfg.posterFloorIdx]
                    : (info.floors[info.floors.length - 1] || { id: 0, name: info.title });
                exportKoreanSceneCardAsPng(cfg.posterStyle, targetFl.name, targetFl.id, qTxt);
            };
        }

        // 04 · 净化体检事件
        if (cfg.activeTab === "cleaner") {
            doc.getElementById("kr-clean-think").onclick = () => {
                const ctx = getStContext();
                if (!ctx || !Array.isArray(ctx.chat)) { showToast("当前环境未暴露底层 chat 数组"); return; }
                let cleaned = 0;
                ctx.chat.forEach((m) => {
                    if (!m || typeof m.mes !== "string") return;
                    const next = m.mes.replace(/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>\s*/gi, "");
                    if (next !== m.mes) { m.mes = next; cleaned++; }
                });
                if (cleaned > 0) { saveStChatNow(); showToast(`已清理 ${cleaned} 层中的思维链`); renderMainView(); }
                else showToast("当前记录非常干净，无残留思维链");
            };
            doc.getElementById("kr-btn-replace").onclick = () => {
                const f = doc.getElementById("kr-rep-find")?.value || "";
                const t = doc.getElementById("kr-rep-to")?.value || "";
                if (!f) { showToast("请输入要查找的原词"); return; }
                const ctx = getStContext();
                let count = 0;
                if (ctx && Array.isArray(ctx.chat)) {
                    ctx.chat.forEach((m) => {
                        if (m && typeof m.mes === "string" && m.mes.includes(f)) {
                            m.mes = m.mes.split(f).join(t);
                            count++;
                        }
                    });
                    if (count > 0) saveStChatNow();
                }
                doc.querySelectorAll("#chat .mes .mes_text").forEach((el) => {
                    if (el.innerHTML.includes(f)) { el.innerHTML = el.innerHTML.split(f).join(t); if (!count) count++; }
                });
                showToast(count > 0 ? `已在 ${count} 层楼中完成批量替换` : `未找到包含「${f}」的楼层`);
                renderMainView();
            };
        }

        // 05 · 自动备份保险箱事件
        if (cfg.activeTab === "backup") {
            if (previewingSnapshot) {
                doc.getElementById("kr-close-pv").onclick = () => { previewingSnapshot = null; renderMainView(); };
            } else {
                doc.getElementById("kr-sw-autobk").onclick = () => {
                    const c = loadCfg(); c.autoBackupEnabled = !c.autoBackupEnabled; saveCfg(c);
                    renderMainView();
                };
                doc.getElementById("kr-btn-snap-now").onclick = async () => {
                    const sn = await saveChatSnapshotToVault("MANUAL");
                    if (sn) { showToast(`已创建防丢快照：${sn.charName} (${sn.floorCount}F)`); renderMainView(); }
                    else showToast("当前暂无聊天内容可备份");
                };
                doc.getElementById("kr-btn-exp-txt").onclick = () => {
                    const full = inspectAndExtractChat(true);
                    downloadFloorsAsFile(full.title, full.floors, full.rawChatClone, "txt");
                };
                doc.getElementById("kr-btn-exp-json").onclick = () => {
                    const full = inspectAndExtractChat(true);
                    downloadFloorsAsFile(full.title, full.floors, full.rawChatClone, "json");
                };
                const clearBtn = doc.getElementById("kr-clear-snaps");
                if (clearBtn) {
                    clearBtn.onclick = async () => {
                        if (confirm("确定清空所有历史快照吗？")) {
                            await clearAllBackupSnapshots();
                            renderMainView();
                            showToast("已清空快照库");
                        }
                    };
                }

                const allSnaps = await getAllBackupSnapshots();
                overlay.querySelectorAll("[data-pvsnap]").forEach((btn) => {
                    btn.onclick = () => {
                        const sid = btn.getAttribute("data-pvsnap");
                        previewingSnapshot = allSnaps.find((x) => x.id === sid) || null;
                        renderMainView();
                    };
                });
                overlay.querySelectorAll("[data-txtsnap]").forEach((btn) => {
                    btn.onclick = () => {
                        const sid = btn.getAttribute("data-txtsnap");
                        const sn = allSnaps.find((x) => x.id === sid);
                        if (sn) downloadFloorsAsFile(sn.charName, sn.cleanFloors || [], sn.rawChat, "txt");
                    };
                });
                overlay.querySelectorAll("[data-restoresnap]").forEach((btn) => {
                    btn.onclick = () => {
                        const sid = btn.getAttribute("data-restoresnap");
                        const sn = allSnaps.find((x) => x.id === sid);
                        if (sn && confirm(`确定将《${sn.charName} (${sn.floorCount}层)》恢复至当前酒馆吗？`)) {
                            restoreSnapshotToTavern(sn);
                        }
                    };
                });
                overlay.querySelectorAll("[data-delsnap]").forEach((btn) => {
                    btn.onclick = async () => {
                        await deleteBackupSnapshotById(btn.getAttribute("data-delsnap"));
                        renderMainView();
                    };
                });
            }
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚪ 核心7：36×36px 水滴微晶圆形悬浮球 (全屏幕 360° 任意拖动 + 闲置半透明)
    // ══════════════════════════════════════════════════════════════════════════
    let idleOrbTimer = null;
    function kickOrbActive() {
        orbEl.classList.remove("idle");
        if (idleOrbTimer) clearTimeout(idleOrbTimer);
        idleOrbTimer = setTimeout(() => orbEl.classList.add("idle"), 3000);
    }

    function initDraggableCircularOrb() {
        const cfg = loadCfg();
        orbEl.innerHTML = SVG.orbRings;
        const vw = win.innerWidth || 360;
        const vh = win.innerHeight || 640;
        const initX = (cfg.orbX >= 0 && cfg.orbX <= vw - 40) ? cfg.orbX : (vw - 48);
        const initY = Math.max(44, Math.min(vh - 54, cfg.orbY || 220));
        orbEl.style.left = `${initX}px`;
        orbEl.style.top = `${initY}px`;
        kickOrbActive();

        let isDrag = false, startClientX = 0, startClientY = 0, origLeft = 0, origTop = 0;

        orbEl.addEventListener("pointerdown", (e) => {
            kickOrbActive();
            isDrag = false;
            startClientX = e.clientX;
            startClientY = e.clientY;
            origLeft = orbEl.offsetLeft;
            origTop = orbEl.offsetTop;
            orbEl.setPointerCapture(e.pointerId);
        });

        orbEl.addEventListener("pointermove", (e) => {
            if (!orbEl.hasPointerCapture(e.pointerId)) return;
            const dx = e.clientX - startClientX;
            const dy = e.clientY - startClientY;
            if (Math.hypot(dx, dy) > 5) isDrag = true;
            if (isDrag) {
                const curW = win.innerWidth || 360;
                const curH = win.innerHeight || 640;
                orbEl.style.left = `${Math.max(8, Math.min(curW - 44, origLeft + dx))}px`;
                orbEl.style.top = `${Math.max(36, Math.min(curH - 44, origTop + dy))}px`;
            }
        });

        orbEl.addEventListener("pointerup", (e) => {
            if (orbEl.hasPointerCapture(e.pointerId)) orbEl.releasePointerCapture(e.pointerId);
            kickOrbActive();
            if (isDrag) {
                const c = loadCfg();
                c.orbX = orbEl.offsetLeft;
                c.orbY = orbEl.offsetTop;
                saveCfg(c);
            } else {
                renderMainView();
                overlay.classList.add("open");
            }
            isDrag = false;
        });
    }

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-toolkit")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-toolkit";
            tile.setAttribute("data-app", "toolkit");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "酒馆中枢";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "ST 스튜디오";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "29CM";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = SVG.orbRings.replace('width="18"', 'width="24"').replace('height="18"', 'height="24"');
            }
            tile.onclick = (e) => {
                e.stopImmediatePropagation();
                e.preventDefault();
                renderMainView();
                overlay.classList.add("open");
            };
            sample.parentElement.appendChild(tile);
        }
    }

    let lastFloorCount = -1;
    initDraggableCircularOrb();
    mountDesktopIcon();

    win.__smtToolkitTimer = setInterval(() => {
        mountDesktopIcon();
        const domCount = doc.querySelectorAll("#chat .mes").length;
        if (domCount !== lastFloorCount && domCount > 0) {
            const prev = lastFloorCount;
            lastFloorCount = domCount;
            const cfg = loadCfg();

            if (cfg.autoHideEnabled && domCount > 1) {
                runAutoHideFloors(false);
            }
            if (cfg.autoBackupEnabled && prev !== -1) {
                const step = Math.max(1, parseInt(cfg.backupEveryFloors, 10) || 1);
                if (domCount % step === 0 || domCount > prev) {
                    saveChatSnapshotToVault("AUTO");
                }
            }
            if (overlay.classList.contains("open") && cfg.activeTab === "novel") {
                renderMainView();
            }
        }
    }, 1000);
})();
