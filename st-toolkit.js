// ==========================================================================
// 🤍💿 【Sumoul 核心系统应用：《ST Studio · 酒馆全能中枢 v3.0 (纯白银灰高定 + 全自动防丢备份版)》】
// 📌 这是【第 1 段 / 共 2 段】，请将【第 2 段】直接粘贴在本段末尾即可！
// 核心五大工作台：
// 1. 【📖 小说阅读】：去思维链/状态栏纯享实体书排版 + 章节目录秒跳 + 自动滚屏阅读 + 底部直接打字续写！
// 2. 【👻 楼层管家】：全自动隐藏旧楼层(滑动保留/分批打包) + 自定义任意区间隐藏/恢复 + 保护0楼开场白！
// 3. 【✍️ 防OOC指令】：8大去油腻/防抢话/扩写细节/推进时间神仙指令一键塞入输入框 + 自定义新增指令！
// 4. 【🧹 净化体检】：Token与字数体检仪 + 一键剥离历史 <think> 思维链防卡顿 + 全文批量替换错词/油腻词！
// 5. 【🛡️ 自动备份】：基于 IndexedDB 大容量引擎，每次聊完自动静默快照备份！支持预览历史存档、一键救回丢失记录、导出TXT/JSON！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_tavern_studio_v3";
    const IDB_NAME = "SumoulTavernAutoBackupDB_v3";
    const IDB_STORE = "chat_snapshots";

    // 彻底清理之前所有旧浮窗与定时器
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
            activeTab: "novel",        // 'novel' | 'floors' | 'prompts' | 'cleaner' | 'backup'
            orbX: -1,                  // 圆形悬浮球 X 坐标 (-1 默认靠右边缘)
            orbY: 210,                 // 圆形悬浮球 Y 坐标
            // 1. 小说模式设置
            novelPaper: "white",       // 'white' (纯白画报) | 'fog' (冷雾银灰) | 'warm' (柔和米灰)
            novelFont: "serif",
            novelSize: 15.5,
            novelSeamless: true,
            novelHideUser: false,
            novelAutoScroll: false,
            // 2. 自动隐层设置
            autoHideEnabled: false,
            hideMode: "sliding",       // 'sliding' | 'batch'
            keepLastFloors: 20,
            batchStepFloors: 10,
            protectZeroFloor: true,
            // 3. 自动备份保险箱设置
            autoBackupEnabled: true,   // 默认开启全自动防丢备份！
            backupEveryFloors: 1,      // 每新增几层楼自动存一个快照 (默认每1层都自动备份)
            maxBackupCount: 25,        // 最多保留多少份历史快照
            autoDownloadTxtEvery: 0,   // 可选：每满多少层自动下载一份TXT到本地 (0为仅存数据库不弹窗下载)
            // 4. 剧情书签与防OOC指令库
            bookmarks: [
                { floor: 0, note: "开场白 · 故事起点" }
            ],
            quickPrompts: [
                { tag: "防抢话", title: "严禁替 User 说话或行动", text: "\n[系统指令：接下来的回复中严禁替{{user}}描写任何语言、动作或心理活动，仅推进{{char}}的自身反应与环境变化。]" },
                { tag: "去油腻", title: "文风去油腻 / 禁用霸总套路词", text: "\n[系统指令：请保持克制细腻的文学笔触，严禁出现“女人/男人你成功引起了我的注意”、“生理性泪水”、“扇形统计图”等陈腐套路词。]" },
                { tag: "扩细节", title: "放慢节奏 · 800字细节扩写", text: "\n[系统指令：请放慢叙事节奏，用不少于800字的丰富感官细节、光影氛围、肢体微动作详细展开当前这一幕。]" },
                { tag: "心理戏", title: "深挖表面克制下的内心独白", text: "\n[系统指令：请在本次回复中重点刻画{{char}}表面云淡风轻但内心剧烈翻涌的微表情与深层心理活动。]" },
                { tag: "跳时间", title: "自然过渡至次日清晨", text: "\n[剧情过渡：夜色渐深，这一夜悄然过去。镜头直接推进到次日清晨的第一缕阳光洒入室内——]" },
                { tag: "修罗场", title: "制造外部突发打断事件", text: "\n[剧情转折：就在室内气氛微妙紧绷之时，门外突然传来了意想不到的动静，瞬间打破了当前的僵局——]" },
                { tag: "拉张力", title: "提升暧昧拉扯与试探张力", text: "\n[系统指令：请加强双方对话中的言外之意与肢体靠近时的呼吸感，营造极致的暧昧拉扯张力。]" },
                { tag: "纯对话", title: "减少环境铺垫 · 密集对话交锋", text: "\n[系统指令：请大幅减少景物与环境铺垫，以高密度、快节奏的人物对话交锋推进当前冲突。]" }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (!Array.isArray(s.bookmarks)) s.bookmarks = def.bookmarks;
            if (!Array.isArray(s.quickPrompts) || s.quickPrompts.length === 0) s.quickPrompts = def.quickPrompts;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }

    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ✒️ 核心1：1.5px 极细高定线性 SVG 图标库 (全界面 0 Emoji · 纯正白灰极简美学)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        orbIcon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>`,
        back: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        book: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
        layers: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
        feather: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/></svg>`,
        sparkle: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
        shield: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        download: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        restore: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        eye: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
        toc: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
    };

    const PAPER_THEMES = {
        white: { name: "纯白画报", bg: "#FFFFFF", card: "#F7F8FA", text: "#262C36", sub: "#8B95A1", border: "#E5E8EF" },
        fog:   { name: "冷雾银灰", bg: "#F2F4F7", card: "#FFFFFF", text: "#262C36", sub: "#7B8594", border: "#DCE1E8" },
        warm:  { name: "柔光浅灰", bg: "#F7F7F5", card: "#EFEFED", text: "#2D3136", sub: "#8C9196", border: "#E2E2DF" }
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🛡️ 核心2：IndexedDB 大容量全自动防丢备份数据库引擎（支持存储上百MB完整聊天快照！）
    // ══════════════════════════════════════════════════════════════════════════
    function openBackupDB() {
        return new Promise((resolve, reject) => {
            if (!win.indexedDB) return reject(new Error("No IndexedDB"));
            const req = win.indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    const store = db.createObjectStore(IDB_STORE, { keyPath: "id" });
                    store.createIndex("ts", "ts", { unique: false });
                }
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    async function saveChatSnapshotToVault(triggerReason = "自动备份") {
        const info = inspectAndExtractChat(true);
        if (info.totalFloors === 0) return null;

        const now = new Date();
        const timeStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
        const lastFloor = info.floors[info.floors.length - 1];
        const lastSnippet = lastFloor ? lastFloor.preview : "";

        // 防止完全相同的聊天内容重复备份刷屏
        const contentHash = `${info.title}_${info.totalFloors}_${info.totalChars}_${lastSnippet}`;
        if (win.__lastVaultHash === contentHash && triggerReason === "自动备份") {
            return null;
        }
        win.__lastVaultHash = contentHash;

        const snapshot = {
            id: "snap_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            ts: Date.now(),
            timeStr,
            reason: triggerReason,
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
                const st = tx.objectStore(IDB_STORE);
                st.put(snapshot);
                tx.oncomplete = () => res();
                tx.onerror = (err) => rej(err);
            });

            // 自动清理超出保留上限 (maxBackupCount) 的最早旧快照
            const all = await getAllBackupSnapshots();
            const maxKeep = Math.max(5, parseInt(loadCfg().maxBackupCount, 10) || 25);
            if (all.length > maxKeep) {
                const toDelete = all.slice(maxKeep);
                const txDel = db.transaction(IDB_STORE, "readwrite");
                const stDel = txDel.objectStore(IDB_STORE);
                toDelete.forEach((oldItem) => stDel.delete(oldItem.id));
            }
            return snapshot;
        } catch (e) {
            return null;
        }
    }

    async function getAllBackupSnapshots() {
        try {
            const db = await openBackupDB();
            return await new Promise((resolve) => {
                const tx = db.transaction(IDB_STORE, "readonly");
                const st = tx.objectStore(IDB_STORE);
                const req = st.getAll();
                req.onsuccess = () => {
                    const list = Array.isArray(req.result) ? req.result : [];
                    list.sort((a, b) => b.ts - a.ts);
                    resolve(list);
                };
                req.onerror = () => resolve([]);
            });
        } catch (e) {
            return [];
        }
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
    // 🤍 核心3：韩国 29CM / Toss 纯白与冷雾银灰 (Pure White & Cool Gray) 高定 UI 样式
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-tk-css";
    st.textContent = `
        @keyframes tkSlideIn { 0% { opacity: 0; transform: translateY(5px); } 100% { opacity: 1; transform: translateY(0); } }

        #st-tk-overlay, #st-tk-overlay *, #st-tk-orb, #st-tk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            scrollbar-width: none !important;
        }
        #st-tk-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        /* 顶部纯白银灰极简轻提示 */
        #st-tk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(20px, env(safe-area-inset-top, 20px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(88vw, 350px) !important; background: rgba(38, 44, 54, 0.94) !important; color: #FFFFFF !important;
            backdrop-filter: blur(10px) !important; border-radius: 999px !important; padding: 8px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 600 !important; text-align: center !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-toast.show { display: flex !important; animation: tkSlideIn 0.16s ease forwards !important; }

        /* ⚪ 38×38px 纯白微晶双环「圆形悬浮球」 (全屏幕 360° 任意位置自由拖拽 + 闲置半透明) */
        #st-tk-orb {
            position: fixed !important; left: calc(100vw - 52px) !important; top: 210px !important;
            z-index: 2147483642 !important; width: 38px !important; height: 38px !important;
            border-radius: 50% !important; background: rgba(255, 255, 255, 0.92) !important;
            backdrop-filter: blur(10px) !important; border: 1.5px solid #D5DBE3 !important;
            color: #262C36 !important; display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: grab !important; touch-action: none !important;
            transition: opacity 0.3s ease, transform 0.15s ease !important;
        }
        #st-tk-orb::after {
            content: "" !important; position: absolute !important; inset: 3px !important;
            border-radius: 50% !important; border: 1px solid #EEF1F5 !important; pointer-events: none !important;
        }
        #st-tk-orb.idle { opacity: 0.52 !important; }
        #st-tk-orb:active { transform: scale(0.92) !important; opacity: 1 !important; }

        /* 全屏纯白银灰主界面 */
        #st-tk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: var(--tk-bg, #F2F4F7) !important; color: var(--tk-text, #262C36) !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-overlay.open { display: flex !important; }

        /* 1. 顶部纯白留白导航栏 */
        #st-tk-overlay .tk-header {
            flex: 0 0 auto !important; background: #FFFFFF !important;
            border-bottom: 1px solid #E5E8EF !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 16px 10px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important; z-index: 20 !important;
        }
        #st-tk-overlay .tk-top-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            max-width: 660px !important; width: 100% !important; margin: 0 auto !important;
        }
        #st-tk-overlay .tk-pill {
            height: 30px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: #F4F6F9 !important; border: 1px solid #DCE1E8 !important; color: #3B424F !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .tk-pill.dark {
            background: #3B424F !important; color: #FFFFFF !important; border-color: #3B424F !important;
        }
        #st-tk-overlay .tk-pill:active { opacity: 0.76 !important; }

        /* 五栏纯白银灰分段器 */
        #st-tk-overlay .tk-seg {
            display: flex !important; background: #F2F4F7 !important;
            border: 1px solid #E5E8EF !important; border-radius: 12px !important;
            padding: 3px !important; gap: 3px !important;
            max-width: 660px !important; width: 100% !important; margin: 0 auto !important;
        }
        #st-tk-overlay .tk-seg-item {
            flex: 1 !important; height: 30px !important; border-radius: 9px !important;
            font-size: 10.5px !important; font-weight: 700 !important; color: #7B8594 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 3.5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .tk-seg-item.active {
            background: #FFFFFF !important; color: #262C36 !important; font-weight: 800 !important;
            border: 1px solid #DCE1E8 !important;
        }

        /* 2. 中间滚动内容区 */
        #st-tk-overlay .tk-body {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 14px 16px 36px 16px !important; width: 100% !important; max-width: 660px !important; margin: 0 auto !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }

        /* 纯白 Bento 模块化卡片 */
        #st-tk-overlay .tk-card {
            background: #FFFFFF !important; border: 1px solid #E5E8EF !important;
            border-radius: 18px !important; padding: 14px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
            animation: tkSlideIn 0.18s ease forwards !important;
        }
        #st-tk-overlay .tk-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
        }
        #st-tk-overlay .tk-inp {
            height: 32px !important; background: #F4F6F9 !important;
            border: 1px solid #DCE1E8 !important; border-radius: 10px !important;
            padding: 0 10px !important; font-size: 12px !important; font-weight: 700 !important;
            color: #262C36 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }
        #st-tk-overlay .tk-inp:focus { background: #FFFFFF !important; border-color: #8B95A1 !important; }

        /* 韩系极简圆点拨杆开关 (Toggle Switch) */
        #st-tk-overlay .tk-switch {
            width: 40px !important; height: 22px !important; border-radius: 999px !important;
            background: #DCE1E8 !important; position: relative !important; cursor: pointer !important;
            transition: background 0.2s ease !important; flex-shrink: 0 !important;
        }
        #st-tk-overlay .tk-switch::after {
            content: "" !important; position: absolute !important; left: 2px !important; top: 2px !important;
            width: 18px !important; height: 18px !important; border-radius: 50% !important;
            background: #FFFFFF !important; transition: transform 0.2s ease !important;
        }
        #st-tk-overlay .tk-switch.on { background: #3B424F !important; }
        #st-tk-overlay .tk-switch.on::after { transform: translateX(18px) !important; }

        /* 小说阅读正文卡片 */
        #st-tk-overlay .tk-novel-sheet {
            background: var(--tk-paper-bg, #FFFFFF) !important;
            border: 1px solid #E5E8EF !important; border-radius: 20px !important;
            padding: 22px 20px !important;
            font-size: var(--tk-fs, 15.5px) !important; line-height: 1.88 !important;
            font-family: var(--tk-ff, "Songti SC", "Noto Serif SC", "STSong", Georgia, serif) !important;
            color: #262C36 !important; letter-spacing: 0.35px !important;
            user-select: text !important; -webkit-user-select: text !important;
        }
        #st-tk-overlay .tk-novel-sheet p {
            margin: 0 0 1.15em 0 !important; text-indent: 2em !important; text-align: justify !important;
        }
        #st-tk-overlay .tk-user-quote {
            margin: 14px 0 !important; padding: 9px 13px !important;
            background: #F4F6F9 !important; border-left: 2.5px solid #8B95A1 !important;
            border-radius: 4px 12px 12px 4px !important; font-size: 0.92em !important; color: #4E5968 !important;
        }
        #st-tk-overlay .tk-user-quote p { text-indent: 0 !important; margin: 0 !important; }

        /* 3. 底部实时打字聊天 & 续写栏 */
        #st-tk-overlay .tk-footer {
            flex: 0 0 auto !important; background: #FFFFFF !important;
            border-top: 1px solid #E5E8EF !important;
            padding: 10px 16px calc(14px + env(safe-area-inset-bottom, 6px)) 16px !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-tk-overlay .tk-footer-inner {
            width: 100% !important; max-width: 660px !important; display: flex !important; align-items: center !important; gap: 8px !important;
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
    // ⚙️ 核心4：酒馆底层桥接、小说提取、区间隐层、清理与防丢恢复引擎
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
        let charTitle = "当前角色纪事";
        let totalChars = 0, userCount = 0, charCount = 0, hiddenCount = 0, thinkCount = 0, emptyCount = 0;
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
                if (!rawMes.trim()) emptyCount++;
                if (/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>/i.test(rawMes)) thinkCount++;

                const paras = cleanRawMessageToParagraphs(rawMes);
                paras.forEach((p) => { totalChars += p.length; });

                if (cfg.novelHideUser && isUser) return;
                if (isUser && /^(继续|往下写|continue)$/i.test(rawMes.trim())) return;
                if (paras.length === 0) return;

                floors.push({
                    id: idx,
                    name: m.name || (isUser ? "我" : charTitle),
                    isUser,
                    paragraphs: paras,
                    preview: paras[0].slice(0, 26)
                });
            });
        } else {
            const nodes = doc.querySelectorAll("#chat .mes");
            nodes.forEach((node, idx) => {
                const isUser = node.getAttribute("is_user") === "true";
                if (isUser) userCount++; else charCount++;
                if (node.getAttribute("is_system") === "true") hiddenCount++;

                const speaker = node.querySelector(".name_text, .ch_name")?.textContent?.trim() || (isUser ? "我" : "TA");
                if (!isUser && speaker && charTitle === "当前角色纪事") charTitle = speaker;

                const mesTextEl = node.querySelector(".mes_text");
                if (!mesTextEl) return;
                const clone = mesTextEl.cloneNode(true);
                clone.querySelectorAll("details, pre, code, style, script, [class*='think']").forEach((el) => el.remove());

                const paras = cleanRawMessageToParagraphs(clone.innerHTML);
                if (paras.length === 0) emptyCount++;
                paras.forEach((p) => { totalChars += p.length; });

                if (cfg.novelHideUser && isUser) return;
                if (paras.length === 0) return;

                floors.push({
                    id: Number(node.getAttribute("mesid") || idx),
                    name: speaker,
                    isUser,
                    paragraphs: paras,
                    preview: paras[0].slice(0, 26)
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
            emptyCount,
            totalChars,
            estTokens: Math.round(totalChars * 0.85),
            floors,
            rawChatClone
        };
    }

    // 楼层隐藏与区间精准控制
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
            if (isManual) showToast("当前楼层太少，无需隐藏");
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
        if (isManual) showToast(`已整理楼层：前 ${cutoff} 层已隐藏，保留最近 ${keepLast} 层可见`);
        else if (newlyHidden > 0) showToast(`已自动隐藏 ${newlyHidden} 层旧楼层`);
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

    // 导出指定楼层列表为 TXT 或 JSON
    function downloadFloorsAsFile(title, floors, rawChat, format = "txt") {
        if (format === "json") {
            const dataObj = rawChat || floors;
            const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json;charset=utf-8" });
            const a = doc.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `${title}_聊天备份_${Date.now().toString().slice(-5)}.json`;
            a.click();
            showToast("已导出 JSON 完整备份文件");
            return;
        }

        const lines = [
            `《${title}》`,
            `导出时间：${new Date().toLocaleString()} · 共 ${floors.length} 节`,
            "========================================\n"
        ];
        floors.forEach((f, idx) => {
            lines.push(`【第 ${idx + 1} 节 · ${f.name} (#${f.id}F)】`);
            f.paragraphs.forEach((p) => lines.push(`　　${p}`));
            lines.push("");
        });
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const a = doc.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${title}_精校小说_${Date.now().toString().slice(-5)}.txt`;
        a.click();
        showToast("已导出精校 TXT 小说文件");
    }

    // 将备份保险箱中的某份快照恢复回当前酒馆聊天！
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
            showToast(`✓ 已成功将「${snapItem.charName} (${snapItem.floorCount}层)」恢复至酒馆！刷新页面或重进角色卡即可查看全部楼层`);
        } else {
            // 如果环境未暴露 ctx.chat，则直接帮用户下载该快照的完整 TXT + JSON 救援包
            downloadFloorsAsFile(snapItem.charName, snapItem.cleanFloors || [], snapItem.rawChat, "txt");
            showToast("已为您导出该快照的完整救援文件！");
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心5：五大纯白银灰工作台视图渲染
    // ══════════════════════════════════════════════════════════════════════════
    let previewingSnapshot = null; // 当前正在备份箱里预览的历史快照

    async function renderMainView() {
        const cfg = loadCfg();
        const paper = PAPER_THEMES[cfg.novelPaper] || PAPER_THEMES.white;
        overlay.style.setProperty("--tk-paper-bg", paper.bg);
        overlay.style.setProperty("--tk-fs", `${cfg.novelSize || 15.5}px`);
        overlay.style.setProperty(
            "--tk-ff",
            cfg.novelFont === "serif"
                ? `"Songti SC", "Noto Serif SC", "STSong", Georgia, serif`
                : `-apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif`
        );

        const info = inspectAndExtractChat(false);
        let bodyHtml = "";

        // ──────────────────────────────────────────────────────────────────────
        // 工作台 1：📖 小说阅读器（纯白银灰控制器 + 自动滚屏阅读 + 章节目录秒跳）
        // ──────────────────────────────────────────────────────────────────────
        if (cfg.activeTab === "novel") {
            const paperBtns = Object.entries(PAPER_THEMES).map(([k, v]) => `
                <span data-paper="${k}" class="tk-pill ${cfg.novelPaper === k ? "dark" : ""}" style="height:26px!important;padding:0 10px!important;font-size:10.5px!important;">
                    ${v.name}
                </span>
            `).join("");

            const novelHtml = info.floors.length === 0
                ? `<div style="text-align:center;padding:54px 20px;color:#8B95A1;font-size:12.5px;">当前暂无聊天记录，可在最底部直接打字开启第一章。</div>`
                : info.floors.map((fl, idx) => {
                    const pTags = fl.paragraphs.map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join("");
                    const secHead = !cfg.novelSeamless ? `
                        <div style="margin:20px 0 8px 0;padding-top:10px;border-top:1px dashed #E5E8EF;display:flex;justify-content:space-between;font-family:sans-serif;font-size:10.5px;font-weight:700;color:#8B95A1;">
                            <span>SECTION ${String(idx + 1).padStart(2, "0")} · ${fl.name.replace(/</g, "&lt;")}</span>
                            <span>#${fl.id}F</span>
                        </div>
                    ` : "";
                    return `<div id="tk-nvl-f-${fl.id}">${secHead}${fl.isUser ? `<div class="tk-user-quote">${pTags}</div>` : pTags}</div>`;
                }).join("");

            bodyHtml = `
                <div class="tk-card" style="padding:10px 14px!important;">
                    <div class="tk-row" style="flex-wrap:wrap;gap:6px;">
                        <div style="display:flex;gap:5px;align-items:center;">${paperBtns}</div>
                        <div style="display:flex;gap:5px;align-items:center;">
                            <span class="tk-pill" id="tk-fs-dec" style="height:26px!important;padding:0 8px!important;">A-</span>
                            <span class="tk-pill" id="tk-fs-inc" style="height:26px!important;padding:0 8px!important;">A+</span>
                            <span class="tk-pill" id="tk-ff-btn" style="height:26px!important;padding:0 9px!important;">${cfg.novelFont === "serif" ? "衬线宋" : "极简黑"}</span>
                            <span class="tk-pill ${cfg.novelSeamless ? "dark" : ""}" id="tk-seamless-btn" style="height:26px!important;padding:0 9px!important;">${cfg.novelSeamless ? "纯享连载" : "分章标注"}</span>
                            <span class="tk-pill ${cfg.novelAutoScroll ? "dark" : ""}" id="tk-autoscroll-btn" style="height:26px!important;padding:0 9px!important;">${cfg.novelAutoScroll ? "滚屏中" : "自动滚屏"}</span>
                            <span class="tk-pill" id="tk-scroll-bot" style="height:26px!important;padding:0 9px!important;">到底部 ↓</span>
                        </div>
                    </div>
                </div>

                <div class="tk-novel-sheet">
                    <div style="text-align:center;padding:4px 0 20px 0;border-bottom:1px solid #EEF1F5;margin-bottom:18px;font-family:sans-serif;">
                        <div style="font-size:9.5px;letter-spacing:2px;color:#8B95A1;font-weight:700;">SILLYTAVERN NOVEL ARCHIVE</div>
                        <div style="font-size:18px;font-weight:800;margin:6px 0 4px 0;color:#262C36;">《${info.title.replace(/</g, "&lt;")}》</div>
                        <div style="font-size:11px;color:#8B95A1;">共 ${info.totalFloors} 层 · 约 ${info.totalChars.toLocaleString()} 字</div>
                    </div>
                    ${novelHtml}
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 工作台 2：👻 楼层中枢（自动隐藏旧楼层 + 自定义任意区间隐藏/恢复 + 0楼保护）
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "floors") {
            bodyHtml = `
                <div class="tk-card">
                    <div class="tk-row">
                        <div>
                            <div style="font-size:14px;font-weight:800;">楼层状态：共 ${info.totalFloors} 层 · 已隐藏 ${info.hiddenCount} 层</div>
                            <div style="font-size:11px;color:#7B8594;margin-top:2px;">当前实际参与发送上下文：${Math.max(0, info.totalFloors - info.hiddenCount)} 层</div>
                        </div>
                        <span class="tk-pill dark" id="tk-unhide-all">${SVG.eye}<span>全部恢复可见</span></span>
                    </div>
                </div>

                <div class="tk-card">
                    <div class="tk-row">
                        <div>
                            <div style="font-size:13px;font-weight:800;">开启全自动隐藏旧楼层</div>
                            <div style="font-size:11px;color:#7B8594;margin-top:2px;">每次发消息或AI回复后，自动隐藏超出保留范围的旧楼层</div>
                        </div>
                        <div class="tk-switch ${cfg.autoHideEnabled ? "on" : ""}" id="tk-sw-autohide"></div>
                    </div>

                    <div class="tk-row" style="border-top:1px solid #EEF1F5;padding-top:10px;">
                        <div>
                            <div style="font-size:12.5px;font-weight:700;">隐藏触发模式</div>
                            <div style="font-size:10.5px;color:#8B95A1;">${cfg.hideMode === "sliding" ? "滑动窗口：永远只保留最近 N 层可见" : "按步长分批：每满 M 层自动打包隐藏一批"}</div>
                        </div>
                        <span class="tk-pill" id="tk-btn-hidemode">${cfg.hideMode === "sliding" ? "滑动窗口" : "分批打包"}</span>
                    </div>

                    <div class="tk-row" style="border-top:1px solid #EEF1F5;padding-top:10px;">
                        <span style="font-size:12.5px;font-weight:700;">始终保留最近几层不隐藏？</span>
                        <input type="number" class="tk-inp" id="tk-inp-keep" value="${cfg.keepLastFloors}" min="1" max="500" style="width:74px!important;text-align:center;" />
                    </div>

                    ${cfg.hideMode === "batch" ? `
                        <div class="tk-row" style="border-top:1px solid #EEF1F5;padding-top:10px;">
                            <span style="font-size:12.5px;font-weight:700;">每满多少层触发一次隐藏？</span>
                            <input type="number" class="tk-inp" id="tk-inp-step" value="${cfg.batchStepFloors}" min="1" max="200" style="width:74px!important;text-align:center;" />
                        </div>
                    ` : ""}

                    <div class="tk-row" style="border-top:1px solid #EEF1F5;padding-top:10px;">
                        <div>
                            <div style="font-size:12.5px;font-weight:700;">永远保护第 0 层 (开场白) 不隐藏</div>
                            <div style="font-size:10.5px;color:#8B95A1;">从第 1 层开始隐藏，防止卡掉开场重要设定</div>
                        </div>
                        <div class="tk-switch ${cfg.protectZeroFloor ? "on" : ""}" id="tk-sw-zero"></div>
                    </div>

                    <button type="button" class="tk-pill dark" id="tk-btn-apply-hide" style="width:100%!important;height:36px!important;margin-top:4px;">
                        保存设置并立即执行一次自动隐藏
                    </button>
                </div>

                <!-- 手动精准区间隐藏/恢复工具 -->
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">精准楼层区间控制 (手动指定任意楼层隐藏或恢复)</div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:11.5px;color:#7B8594;">从 #</span>
                        <input type="number" class="tk-inp" id="tk-rng-start" value="1" min="0" style="width:64px!important;text-align:center;" />
                        <span style="font-size:11.5px;color:#7B8594;">到 #</span>
                        <input type="number" class="tk-inp" id="tk-rng-end" value="${Math.max(1, info.totalFloors - 10)}" min="0" style="width:64px!important;text-align:center;" />
                        <span class="tk-pill dark" id="tk-rng-hide" style="flex:1;">隐藏该区间</span>
                        <span class="tk-pill" id="tk-rng-show" style="flex:1;">恢复该区间</span>
                    </div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 工作台 3：✍️ 防OOC控场指令仓 & 剧情高光书签
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "prompts") {
            const prList = cfg.quickPrompts.map((p, idx) => `
                <div class="tk-row" style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:14px;padding:10px 12px;cursor:pointer;" data-injectidx="${idx}">
                    <div style="flex:1;overflow:hidden;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="background:#E5E8EF;color:#3B424F;font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:6px;">${(p.tag || "指令").replace(/</g, "&lt;")}</span>
                            <span style="font-size:12px;font-weight:800;color:#262C36;">${p.title.replace(/</g, "&lt;")}</span>
                        </div>
                        <div style="font-size:10.5px;color:#7B8594;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:3px;">${p.text.trim().replace(/</g, "&lt;")}</div>
                    </div>
                    <span class="tk-pill dark" style="height:26px!important;font-size:10.5px!important;flex-shrink:0;">塞入输入框</span>
                </div>
            `).join("");

            const bmList = cfg.bookmarks.map((b, idx) => `
                <div class="tk-row" style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:12px;padding:8px 12px;">
                    <div style="display:flex;align-items:center;gap:8px;overflow:hidden;">
                        <span style="background:#3B424F;color:#FFFFFF;font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;">#${b.floor}F</span>
                        <span style="font-size:12px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(b.note || "书签").replace(/</g, "&lt;")}</span>
                    </div>
                    <div style="display:flex;gap:6px;flex-shrink:0;">
                        <span class="tk-pill" data-jumpbm="${b.floor}" style="height:24px!important;font-size:10px!important;">跳到此楼</span>
                        <span data-delbm="${idx}" style="color:#8B95A1;cursor:pointer;padding:2px;">${SVG.trash}</span>
                    </div>
                </div>
            `).join("");

            bodyHtml = `
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">防 OOC 控场与文风指令仓 (点击即追加至酒馆输入框)</div>
                    <div style="display:flex;flex-direction:column;gap:7px;">${prList}</div>
                    <div style="display:flex;gap:6px;margin-top:4px;border-top:1px solid #EEF1F5;padding-top:10px;">
                        <input type="text" class="tk-inp" id="tk-custom-pr-title" placeholder="新指令标题(如:冷淡克制)" style="width:110px!important;" />
                        <input type="text" class="tk-inp" id="tk-custom-pr-text" placeholder="输入你想保存的常用系统指令内容…" style="flex:1;" />
                        <span class="tk-pill dark" id="tk-add-pr" style="height:32px!important;">新增</span>
                    </div>
                </div>

                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">剧情名场面书签 (快速跳回酒馆指定楼层)</div>
                    <div style="display:flex;gap:6px;">
                        <input type="number" class="tk-inp" id="tk-bm-floor" value="${Math.max(0, info.totalFloors - 1)}" style="width:70px!important;text-align:center;" />
                        <input type="text" class="tk-inp" id="tk-bm-note" placeholder="输入名场面备注…" style="flex:1;" />
                        <span class="tk-pill dark" id="tk-bm-add" style="height:32px!important;">收藏</span>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">${bmList}</div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 工作台 4：🧹 净化体检仪（Token体检 + 剥离历史思维链 + 批量删改OOC词）
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "cleaner") {
            bodyHtml = `
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">当前聊天上下文体检仪表盘</div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
                        <div style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:14px;padding:12px 6px;">
                            <div style="font-size:16px;font-weight:800;color:#262C36;">${info.totalChars.toLocaleString()}</div>
                            <div style="font-size:10px;color:#7B8594;margin-top:2px;">正文总字数</div>
                        </div>
                        <div style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:14px;padding:12px 6px;">
                            <div style="font-size:16px;font-weight:800;color:#262C36;">~${info.estTokens.toLocaleString()}</div>
                            <div style="font-size:10px;color:#7B8594;margin-top:2px;">预估总 Token</div>
                        </div>
                        <div style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:14px;padding:12px 6px;">
                            <div style="font-size:16px;font-weight:800;color:#262C36;">${info.charCount} : ${info.userCount}</div>
                            <div style="font-size:10px;color:#7B8594;margin-top:2px;">Char : 我 发言比</div>
                        </div>
                    </div>
                </div>

                <div class="tk-card">
                    <div class="tk-row">
                        <div>
                            <div style="font-size:13px;font-weight:800;">一键剥离历史 &lt;think&gt; 思维链垃圾</div>
                            <div style="font-size:11px;color:#7B8594;margin-top:2px;">当前检测到 ${info.thinkCount} 层含有思维链，清理后可显著减小聊天文件体积</div>
                        </div>
                        <span class="tk-pill dark" id="tk-clean-think">立即清理</span>
                    </div>
                </div>

                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">全文错别字 / 油腻词批量替换与清除</div>
                    <div style="font-size:11px;color:#7B8594;">一键替换或删除所有历史楼层中的高频口癖（替换框留空即为删除该词）：</div>
                    <div style="display:flex;gap:6px;align-items:center;">
                        <input type="text" class="tk-inp" id="tk-rep-find" placeholder="查找词(如:生理性的泪水)" style="flex:1;" />
                        <input type="text" class="tk-inp" id="tk-rep-to" placeholder="替换为(留空即删除)" style="flex:1;" />
                        <span class="tk-pill dark" id="tk-btn-replace" style="height:32px!important;">执行替换</span>
                    </div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 工作台 5：🛡️ 全自动防丢备份保险箱 (IndexedDB 时光机快照 + 一键恢复/导出)
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "backup") {
            const snapshots = await getAllBackupSnapshots();

            if (previewingSnapshot) {
                const pvHtml = (previewingSnapshot.cleanFloors || []).map((f, i) => `
                    <div style="padding:8px 0;border-bottom:1px dashed #E5E8EF;">
                        <div style="font-size:10.5px;font-weight:800;color:#7B8594;margin-bottom:4px;">#${f.id}F · ${f.name.replace(/</g, "&lt;")}</div>
                        <div style="font-size:12.5px;line-height:1.65;color:#262C36;">${f.paragraphs.join("<br>").replace(/</g, "&lt;")}</div>
                    </div>
                `).join("");

                bodyHtml = `
                    <div class="tk-card">
                        <div class="tk-row" style="border-bottom:1px solid #EEF1F5;padding-bottom:10px;">
                            <div>
                                <div style="font-size:13.5px;font-weight:800;">正在预览快照：《${previewingSnapshot.charName}》</div>
                                <div style="font-size:10.5px;color:#7B8594;">备份时间：${previewingSnapshot.timeStr} · 共 ${previewingSnapshot.floorCount} 层</div>
                            </div>
                            <span class="tk-pill dark" id="tk-close-pv">返回备份列表</span>
                        </div>
                        <div style="max-height:52dvh;overflow-y:auto;">${pvHtml}</div>
                    </div>
                `;
            } else {
                const snapListHtml = snapshots.length === 0
                    ? `<div style="text-align:center;padding:32px 16px;color:#8B95A1;font-size:12px;">保险箱暂无历史快照，点击上方【立即创建备份快照】即可存入第一份防丢存档。</div>`
                    : snapshots.map((sn, idx) => `
                        <div style="background:#F7F8FA;border:1px solid #E5E8EF;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;">
                            <div class="tk-row">
                                <div style="display:flex;align-items:center;gap:6px;overflow:hidden;">
                                    <span style="background:#3B424F;color:#FFFFFF;font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:6px;">#${snapshots.length - idx}</span>
                                    <span style="font-size:12.5px;font-weight:800;color:#262C36;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">《${(sn.charName || "聊天快照").replace(/</g, "&lt;")}》</span>
                                    <span style="font-size:10.5px;color:#7B8594;flex-shrink:0;">${sn.floorCount}层 · ${(sn.charCount || 0).toLocaleString()}字</span>
                                </div>
                                <span data-delsnap="${sn.id}" style="color:#8B95A1;cursor:pointer;padding:2px;" title="删除此快照">${SVG.trash}</span>
                            </div>

                            <div style="font-size:11px;color:#6E7785;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                                最新句：${(sn.lastPreview || "无").replace(/</g, "&lt;")}…
                            </div>

                            <div class="tk-row" style="border-top:1px solid #EEF1F5;padding-top:8px;">
                                <span style="font-size:10px;color:#8B95A1;">${sn.timeStr} (${sn.reason || "自动备份"})</span>
                                <div style="display:flex;gap:5px;">
                                    <span class="tk-pill" data-pvsnap="${sn.id}" style="height:25px!important;padding:0 9px!important;font-size:10px!important;">预览全文</span>
                                    <span class="tk-pill" data-txtsnap="${sn.id}" style="height:25px!important;padding:0 9px!important;font-size:10px!important;">存TXT</span>
                                    <span class="tk-pill dark" data-restoresnap="${sn.id}" style="height:25px!important;padding:0 10px!important;font-size:10px!important;">${SVG.restore}<span>恢复到酒馆</span></span>
                                </div>
                            </div>
                        </div>
                    `).join("");

                bodyHtml = `
                    <!-- 1. 自动防丢备份设置卡 -->
                    <div class="tk-card">
                        <div class="tk-row">
                            <div>
                                <div style="font-size:13.5px;font-weight:800;">开启全自动聊天记录防丢备份</div>
                                <div style="font-size:11px;color:#7B8594;margin-top:2px;">每次聊完自动将完整上下文存入本地大容量 IndexedDB 保险箱</div>
                            </div>
                            <div class="tk-switch ${cfg.autoBackupEnabled ? "on" : ""}" id="tk-sw-autobk"></div>
                        </div>

                        <div class="tk-row" style="border-top:1px solid #EEF1F5;padding-top:10px;">
                            <span style="font-size:12px;font-weight:700;">每新增几层楼自动备份一次？</span>
                            <input type="number" class="tk-inp" id="tk-inp-bkstep" value="${cfg.backupEveryFloors || 1}" min="1" max="50" style="width:70px!important;text-align:center;" />
                        </div>

                        <div style="display:flex;gap:8px;margin-top:2px;">
                            <span class="tk-pill dark" id="tk-btn-snap-now" style="flex:1.2;height:36px!important;">
                                ${SVG.shield}<span>立即创建备份快照</span>
                            </span>
                            <span class="tk-pill" id="tk-btn-exp-txt" style="flex:1;height:36px!important;">
                                ${SVG.download}<span>下载当前TXT</span>
                            </span>
                            <span class="tk-pill" id="tk-btn-exp-json" style="flex:1;height:36px!important;">
                                ${SVG.download}<span>下载JSON</span>
                            </span>
                        </div>
                    </div>

                    <!-- 2. 时光机历史快照列表 -->
                    <div class="tk-card">
                        <div class="tk-row">
                            <span style="font-size:13px;font-weight:800;">时光机历史备份库 (已存 ${snapshots.length} 份快照)</span>
                            ${snapshots.length > 0 ? `<span id="tk-clear-all-snaps" style="font-size:10.5px;color:#8B95A1;cursor:pointer;">清空旧备份</span>` : ""}
                        </div>
                        <div style="display:flex;flex-direction:column;gap:8px;">${snapListHtml}</div>
                    </div>
                `;
            }
        }

        overlay.innerHTML = `
            <div class="tk-header">
                <div class="tk-top-row">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="tk-pill" id="tk-btn-close">${SVG.back}<span>返回</span></span>
                        <span style="font-size:13px;font-weight:800;letter-spacing:0.5px;color:#262C36;">ST STUDIO · 酒馆中枢</span>
                    </div>
                    <span style="font-size:10.5px;font-weight:700;color:#7B8594;">${info.totalFloors}层 · 隐${info.hiddenCount}层</span>
                </div>

                <div class="tk-seg">
                    <div class="tk-seg-item ${cfg.activeTab === "novel" ? "active" : ""}" data-tktab="novel">${SVG.book}<span>看小说</span></div>
                    <div class="tk-seg-item ${cfg.activeTab === "floors" ? "active" : ""}" data-tktab="floors">${SVG.layers}<span>楼层管家</span></div>
                    <div class="tk-seg-item ${cfg.activeTab === "prompts" ? "active" : ""}" data-tktab="prompts">${SVG.feather}<span>指令/书签</span></div>
                    <div class="tk-seg-item ${cfg.activeTab === "cleaner" ? "active" : ""}" data-tktab="cleaner">${SVG.sparkle}<span>净化体检</span></div>
                    <div class="tk-seg-item ${cfg.activeTab === "backup" ? "active" : ""}" data-tktab="backup">${SVG.shield}<span>自动备份</span></div>
                </div>
            </div>

            <div class="tk-body" id="tk-body-scroll">${bodyHtml}</div>

            <div class="tk-footer">
                <div class="tk-footer-inner">
                    <span class="tk-pill" id="tk-btn-cont">${SVG.sparkle}<span>继续写</span></span>
                    <input type="text" class="tk-inp" id="tk-live-inp" placeholder="直接在此输入回复或剧情指令发送给酒馆…" style="flex:1;height:36px!important;border-radius:999px!important;padding:0 14px!important;" autocomplete="off" />
                    <span class="tk-pill dark" id="tk-btn-send" style="height:36px!important;padding:0 14px!important;">${SVG.send}<span>发送</span></span>
                </div>
            </div>
        `;

        // 绑定公共事件
        doc.getElementById("tk-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.querySelectorAll("[data-tktab]").forEach((t) => {
            t.onclick = () => {
                previewingSnapshot = null;
                const c = loadCfg();
                c.activeTab = t.getAttribute("data-tktab");
                saveCfg(c);
                renderMainView();
            };
        });

        const liveInp = doc.getElementById("tk-live-inp");
        const triggerLiveSend = (isCont = false) => {
            let txt = liveInp ? liveInp.value.trim() : "";
            if (isCont && !txt) {
                const contBtn = doc.querySelector("#option_continue, [id*='continue']");
                if (contBtn) { contBtn.click(); showToast("已触发酒馆继续生成…"); return; }
                txt = "继续";
            }
            if (!txt) return;
            if (liveInp) liveInp.value = "";

            const stTa = doc.getElementById("send_textarea");
            const stBtn = doc.getElementById("send_but");
            if (stTa && stBtn) {
                stTa.value = txt;
                stTa.dispatchEvent(new Event("input", { bubbles: true }));
                setTimeout(() => { stBtn.click(); showToast("已发送至酒馆，新剧情生成中…"); }, 50);
            } else {
                showToast("未找到酒馆输入框，请先打开角色聊天");
            }
        };
        doc.getElementById("tk-btn-send").onclick = () => triggerLiveSend(false);
        doc.getElementById("tk-btn-cont").onclick = () => triggerLiveSend(true);
        liveInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") { e.preventDefault(); triggerLiveSend(false); liveInp.blur(); }
        });

        // 1. 小说台事件
        if (cfg.activeTab === "novel") {
            overlay.querySelectorAll("[data-paper]").forEach((b) => {
                b.onclick = () => {
                    const c = loadCfg(); c.novelPaper = b.getAttribute("data-paper"); saveCfg(c);
                    renderMainView();
                };
            });
            doc.getElementById("tk-fs-dec").onclick = () => {
                const c = loadCfg(); c.novelSize = Math.max(12, (c.novelSize || 15.5) - 1); saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-fs-inc").onclick = () => {
                const c = loadCfg(); c.novelSize = Math.min(24, (c.novelSize || 15.5) + 1); saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-ff-btn").onclick = () => {
                const c = loadCfg(); c.novelFont = c.novelFont === "serif" ? "sans" : "serif"; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-seamless-btn").onclick = () => {
                const c = loadCfg(); c.novelSeamless = !c.novelSeamless; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-autoscroll-btn").onclick = () => {
                const c = loadCfg(); c.novelAutoScroll = !c.novelAutoScroll; saveCfg(c);
                if (win.__smtAutoScrollTimer) clearInterval(win.__smtAutoScrollTimer);
                if (c.novelAutoScroll) {
                    win.__smtAutoScrollTimer = setInterval(() => {
                        const sc = doc.getElementById("tk-body-scroll");
                        if (sc && overlay.classList.contains("open")) sc.scrollTop += 1.2;
                    }, 35);
                }
                renderMainView();
            };
            doc.getElementById("tk-scroll-bot").onclick = () => {
                const sc = doc.getElementById("tk-body-scroll");
                if (sc) sc.scrollTop = sc.scrollHeight;
            };
        }

        // 2. 楼层中枢事件
        if (cfg.activeTab === "floors") {
            const saveFloorInputs = () => {
                const c = loadCfg();
                const k = parseInt(doc.getElementById("tk-inp-keep")?.value, 10);
                const s = parseInt(doc.getElementById("tk-inp-step")?.value, 10);
                if (Number.isFinite(k) && k >= 1) c.keepLastFloors = k;
                if (Number.isFinite(s) && s >= 1) c.batchStepFloors = s;
                saveCfg(c);
            };
            doc.getElementById("tk-unhide-all").onclick = () => {
                setCustomRangeHidden(0, info.totalFloors, false);
                renderMainView();
            };
            doc.getElementById("tk-sw-autohide").onclick = () => {
                saveFloorInputs();
                const c = loadCfg(); c.autoHideEnabled = !c.autoHideEnabled; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-btn-hidemode").onclick = () => {
                saveFloorInputs();
                const c = loadCfg(); c.hideMode = c.hideMode === "sliding" ? "batch" : "sliding"; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-sw-zero").onclick = () => {
                saveFloorInputs();
                const c = loadCfg(); c.protectZeroFloor = !c.protectZeroFloor; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-btn-apply-hide").onclick = () => {
                saveFloorInputs();
                runAutoHideFloors(true);
                renderMainView();
            };
            doc.getElementById("tk-rng-hide").onclick = () => {
                const s = parseInt(doc.getElementById("tk-rng-start")?.value, 10) || 0;
                const e = parseInt(doc.getElementById("tk-rng-end")?.value, 10) || 0;
                setCustomRangeHidden(s, e, true);
                renderMainView();
            };
            doc.getElementById("tk-rng-show").onclick = () => {
                const s = parseInt(doc.getElementById("tk-rng-start")?.value, 10) || 0;
                const e = parseInt(doc.getElementById("tk-rng-end")?.value, 10) || 0;
                setCustomRangeHidden(s, e, false);
                renderMainView();
            };
        }

        // 3. 指令与书签事件
        if (cfg.activeTab === "prompts") {
            overlay.querySelectorAll("[data-injectidx]").forEach((row) => {
                row.onclick = () => {
                    const idx = Number(row.getAttribute("data-injectidx"));
                    const item = loadCfg().quickPrompts[idx];
                    if (!item) return;
                    const stTa = doc.getElementById("send_textarea");
                    if (stTa) {
                        stTa.value = (stTa.value ? stTa.value.trim() + "\n" : "") + item.text.trim();
                        stTa.dispatchEvent(new Event("input", { bubbles: true }));
                        showToast(`已将【${item.title}】塞入酒馆输入框`);
                    } else if (liveInp) {
                        liveInp.value = item.text.trim();
                        showToast("已填入下方输入框");
                    }
                };
            });
            doc.getElementById("tk-add-pr").onclick = () => {
                const t = (doc.getElementById("tk-custom-pr-title")?.value || "").trim();
                const tx = (doc.getElementById("tk-custom-pr-text")?.value || "").trim();
                if (!t || !tx) { showToast("请填写指令标题与内容"); return; }
                const c = loadCfg();
                c.quickPrompts.unshift({ tag: "自定义", title: t, text: "\n" + tx });
                saveCfg(c);
                renderMainView();
                showToast("已新增自定义控场指令");
            };
            doc.getElementById("tk-bm-add").onclick = () => {
                const fl = Math.max(0, parseInt(doc.getElementById("tk-bm-floor")?.value, 10) || 0);
                const nt = (doc.getElementById("tk-bm-note")?.value || "").trim() || `第 ${fl} 层名场面`;
                const c = loadCfg(); c.bookmarks.unshift({ floor: fl, note: nt }); saveCfg(c);
                renderMainView();
            };
            overlay.querySelectorAll("[data-jumpbm]").forEach((btn) => {
                btn.onclick = () => {
                    const fl = btn.getAttribute("data-jumpbm");
                    overlay.classList.remove("open");
                    const targetMes = doc.querySelector(`#chat .mes[mesid="${fl}"]`);
                    if (targetMes) {
                        targetMes.scrollIntoView({ behavior: "smooth", block: "center" });
                        showToast(`已定位至酒馆第 #${fl} 层`);
                    } else {
                        showToast(`未在当前视野找到第 #${fl} 层`);
                    }
                };
            });
            overlay.querySelectorAll("[data-delbm]").forEach((btn) => {
                btn.onclick = () => {
                    const idx = Number(btn.getAttribute("data-delbm"));
                    const c = loadCfg(); c.bookmarks.splice(idx, 1); saveCfg(c);
                    renderMainView();
                };
            });
        }

        // 4. 净化体检事件
        if (cfg.activeTab === "cleaner") {
            doc.getElementById("tk-clean-think").onclick = () => {
                const ctx = getStContext();
                if (!ctx || !Array.isArray(ctx.chat)) { showToast("当前环境暂未暴露底层 chat 数组"); return; }
                let cleaned = 0;
                ctx.chat.forEach((m) => {
                    if (!m || typeof m.mes !== "string") return;
                    const next = m.mes.replace(/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>\s*/gi, "");
                    if (next !== m.mes) { m.mes = next; cleaned++; }
                });
                if (cleaned > 0) { saveStChatNow(); showToast(`已成功清理 ${cleaned} 层中的 <think> 思维链`); renderMainView(); }
                else showToast("当前聊天记录非常干净，无残留思维链");
            };
            doc.getElementById("tk-btn-replace").onclick = () => {
                const f = doc.getElementById("tk-rep-find")?.value || "";
                const t = doc.getElementById("tk-rep-to")?.value || "";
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

        // 5. 自动防丢备份保险箱事件
        if (cfg.activeTab === "backup") {
            if (previewingSnapshot) {
                doc.getElementById("tk-close-pv").onclick = () => {
                    previewingSnapshot = null;
                    renderMainView();
                };
            } else {
                doc.getElementById("tk-sw-autobk").onclick = () => {
                    const c = loadCfg(); c.autoBackupEnabled = !c.autoBackupEnabled; saveCfg(c);
                    renderMainView();
                };
                const bkStepInp = doc.getElementById("tk-inp-bkstep");
                if (bkStepInp) {
                    bkStepInp.onchange = () => {
                        const c = loadCfg();
                        c.backupEveryFloors = Math.max(1, parseInt(bkStepInp.value, 10) || 1);
                        saveCfg(c);
                    };
                }
                doc.getElementById("tk-btn-snap-now").onclick = async () => {
                    const sn = await saveChatSnapshotToVault("手动快照");
                    if (sn) { showToast(`✓ 已创建防丢快照：《${sn.charName} (${sn.floorCount}层)》`); renderMainView(); }
                    else showToast("当前暂无聊天内容可备份");
                };
                doc.getElementById("tk-btn-exp-txt").onclick = () => {
                    const full = inspectAndExtractChat(true);
                    downloadFloorsAsFile(full.title, full.floors, full.rawChatClone, "txt");
                };
                doc.getElementById("tk-btn-exp-json").onclick = () => {
                    const full = inspectAndExtractChat(true);
                    downloadFloorsAsFile(full.title, full.floors, full.rawChatClone, "json");
                };
                const clearBtn = doc.getElementById("tk-clear-all-snaps");
                if (clearBtn) {
                    clearBtn.onclick = async () => {
                        if (confirm("确定要清空保险箱中的所有历史快照吗？")) {
                            await clearAllBackupSnapshots();
                            renderMainView();
                            showToast("已清空历史备份库");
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
                        if (sn && confirm(`确定要将《${sn.charName} (${sn.floorCount}层)》恢复到当前酒馆吗？`)) {
                            restoreSnapshotToTavern(sn);
                        }
                    };
                });
                overlay.querySelectorAll("[data-delsnap]").forEach((btn) => {
                    btn.onclick = async () => {
                        const sid = btn.getAttribute("data-delsnap");
                        await deleteBackupSnapshotById(sid);
                        renderMainView();
                    };
                });
            }
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚪ 核心6：38×38px 纯白双环「圆形悬浮球」全屏幕 360° 自由拖拽 + 闲置半透明
    // ══════════════════════════════════════════════════════════════════════════
    let idleOrbTimer = null;
    function kickOrbActive() {
        orbEl.classList.remove("idle");
        if (idleOrbTimer) clearTimeout(idleOrbTimer);
        idleOrbTimer = setTimeout(() => orbEl.classList.add("idle"), 3200);
    }

    function initDraggableCircularOrb() {
        const cfg = loadCfg();
        orbEl.innerHTML = SVG.orbIcon;
        const vw = win.innerWidth || 360;
        const vh = win.innerHeight || 640;
        const initX = (cfg.orbX >= 0 && cfg.orbX <= vw - 42) ? cfg.orbX : (vw - 50);
        const initY = Math.max(44, Math.min(vh - 54, cfg.orbY || 210));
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
                const nx = Math.max(8, Math.min(curW - 46, origLeft + dx));
                const ny = Math.max(36, Math.min(curH - 46, origTop + dy));
                orbEl.style.left = `${nx}px`;
                orbEl.style.top = `${ny}px`;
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
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "STUDIO";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#262C36" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M19.07 4.93l-2.12 2.12M7.05 16.95l-2.12 2.12"/></svg>`;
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

    // 后台全天候巡检：一旦检测到聊天楼层新增，自动执行【楼层隐藏】与【防丢快照备份】！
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
                    saveChatSnapshotToVault("自动防丢备份");
                }
            }
            if (overlay.classList.contains("open") && cfg.activeTab === "novel") {
                renderMainView();
            }
        }
    }, 1000);
})();
