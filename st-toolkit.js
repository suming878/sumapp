// ==========================================================================
// 🛠️🖤🤍 【Sumoul 核心系统应用：《酒馆中枢 · ST 工具箱 (ST 스튜디오 · Tavern Studio)》v1.0】
// 📌 整合 6 大酒馆硬核实用功能于一体：
//    1. 【📖 小说阅读器】：历史记录秒变出版级实体书（自动去思维链/状态栏 + 4种纸张 + 底部直接打字续写）！
//    2. 【👻 自动隐层管家】：滑动保留最近 N 层可见 + 保护第0层开场白 + 一键恢复全楼层可见！
//    3. 【🧹 聊天记录大扫除】：一键剥离历史楼层中的 <think> 思维链减小存档体积 + 批量替换OOC错别字 + 清理空回楼！
//    4. 【📌 剧情书签与防OOC指令仓】：一键收藏高光楼层秒跳转 + 8条常用控场/去油腻Prompt一键塞入输入框！
//    5. 【📊 聊天数据体检仪】：实时统计总字数、预估 Token、Char与User发言占比！
//    6. 【💾 全格式导出备份】：一键导出纯享精校 TXT 小说 / Markdown 剧本 / JSON 原生备份！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_tavern_toolkit_v1";

    // 彻底清理之前单独挂载的隐层/小说旧浮窗与定时器，实现一统江湖
    if (win.__smtAutoHideTimer) clearInterval(win.__smtAutoHideTimer);
    if (win.__smtNovelMountTimer) clearInterval(win.__smtNovelMountTimer);
    if (win.__smtNovelSyncTimer) clearInterval(win.__smtNovelSyncTimer);
    if (win.__smtToolkitTimer) clearInterval(win.__smtToolkitTimer);
    [
        "st-ahf-css", "st-ahf-pill", "st-ahf-modal", "st-ahf-toast",
        "st-nvl-css", "st-nvl-overlay", "st-nvl-float-btn", "st-nvl-toast", "ab-app-novel",
        "st-tk-css", "st-tk-overlay", "st-tk-pill", "st-tk-toast", "ab-app-toolkit"
    ].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    function loadCfg() {
        const def = {
            activeTab: "novel",        // 'novel' (看小说) | 'autohide' (自动隐层) | 'cleaner' (净化&大扫除) | 'prompts' (书签&指令)
            pillTop: 190,
            showFloatingPill: true,
            // 1. 小说模式配置
            novelTheme: "paper",       // 'white' | 'paper' | 'gray' | 'dark'
            novelFont: "serif",
            novelSize: 16,
            novelSeamless: true,
            novelHideUser: false,
            novelStripCode: true,
            // 2. 自动隐层配置
            autoHideEnabled: false,
            hideMode: "sliding",       // 'sliding' (保留最近N层) | 'batch' (每满M层隐藏一批)
            keepLastFloors: 20,
            batchStepFloors: 10,
            protectZeroFloor: true,
            // 3. 剧情书签与快捷指令
            bookmarks: [
                { floor: 0, note: "开场初遇 · 故事起点" }
            ],
            quickPrompts: [
                { title: "禁止替User说话", text: "\n[系统指令：接下来的回复中严禁替{{user}}描写任何语言、动作或心理活动，仅推进{{char}}的反应与环境变化。]" },
                { title: "文风去油腻/防霸总", text: "\n[系统指令：请保持自然细腻的文学笔触，严禁出现“女人/男人你成功引起了我的注意”、“扇形统计图”、“生理性泪水”等油腻套路词汇。]" },
                { title: "细腻心理独白", text: "\n[系统指令：请在本次回复中重点刻画{{char}}表面克制但内心翻涌的微表情与深层心理独白。]" },
                { title: "推进至次日清晨", text: "\n[剧情过渡：夜色渐深，两人各自睡去。镜头直接推进到第二天清晨阳光洒入房间——]" },
                { title: "要求长文扩写", text: "\n[系统指令：请放慢叙事节奏，用不少于800字的丰富感官细节、环境氛围与动作交互详细展开当前一幕。]" },
                { title: "插入突发修罗场", text: "\n[剧情转折：就在气氛微妙之时，门外突然传来了意想不到的敲门声或电话铃声，打破了室内的平静——]" }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (!Array.isArray(s.bookmarks)) s.bookmarks = def.bookmarks;
            if (!Array.isArray(s.quickPrompts)) s.quickPrompts = def.quickPrompts;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }

    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ✒️ 核心1：韩国 Toss 极细高定线性 SVG 图标库 (全界面 0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        tool: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
        book: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
        ghost: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/></svg>`,
        clean: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
        pin: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        download: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        eye: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`
    };

    const NOVEL_THEMES = {
        white: { name: "冷白画报", bg: "#FFFFFF", card: "#F8FAFC", text: "#1E293B", sub: "#64748B", border: "#E2E8F0" },
        paper: { name: "羊皮书卷", bg: "#F6F3EC", card: "#EFECE4", text: "#2C2621", sub: "#857A6E", border: "#E0D9CE" },
        gray:  { name: "圣水雾灰", bg: "#ECEFF4", card: "#E2E7F0", text: "#262C36", sub: "#6E7785", border: "#D0D6E0" },
        dark:  { name: "极夜深空", bg: "#14171D", card: "#1E222B", text: "#D8DEE9", sub: "#6E7785", border: "#2B303C" }
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心2：韩国 Toss / 圣水洞极简黑白灰样式
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-tk-css";
    st.textContent = `
        @keyframes tkFadeIn { 0% { opacity: 0; transform: translateY(4px); } 100% { opacity: 1; transform: translateY(0); } }

        #st-tk-overlay, #st-tk-overlay *, #st-tk-pill, #st-tk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            scrollbar-width: none !important;
        }
        #st-tk-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-tk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(88vw, 350px) !important; background: rgba(25, 31, 40, 0.95) !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 8px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 600 !important; text-align: center !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-toast.show { display: flex !important; animation: tkFadeIn 0.16s ease forwards !important; }

        /* 右侧边缘极小巧悬浮胶囊（可自由上下拖动） */
        #st-tk-pill {
            position: fixed !important; right: 10px !important; top: 190px !important;
            z-index: 2147483640 !important; height: 30px !important; padding: 0 11px !important;
            border-radius: 999px !important; background: rgba(25, 31, 40, 0.86) !important;
            backdrop-filter: blur(8px) !important; border: 1px solid rgba(255, 255, 255, 0.2) !important;
            color: #FFFFFF !important; font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; gap: 5px !important;
            cursor: pointer !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }

        /* 全屏中枢主界面 */
        #st-tk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: var(--tk-bg, #F8FAFC) !important; color: var(--tk-text, #1E293B) !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-overlay.open { display: flex !important; }

        /* 1. 顶部极简导航与四栏切换器 */
        #st-tk-overlay .tk-header {
            flex: 0 0 auto !important; background: var(--tk-bg, #FFFFFF) !important;
            border-bottom: 1px solid var(--tk-border, #E2E8F0) !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 16px 10px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important; z-index: 20 !important;
        }
        #st-tk-overlay .tk-top-bar {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-tk-overlay .tk-btn {
            height: 30px !important; padding: 0 11px !important; border-radius: 999px !important;
            background: var(--tk-card, #F1F5F9) !important;
            border: 1px solid var(--tk-border, #E2E8F0) !important; color: var(--tk-text, #1E293B) !important;
            font-size: 11px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .tk-btn.solid {
            background: var(--tk-text, #1E293B) !important; color: var(--tk-bg, #FFFFFF) !important;
            border-color: var(--tk-text, #1E293B) !important;
        }
        #st-tk-overlay .tk-btn:active { opacity: 0.78 !important; }

        #st-tk-overlay .tk-seg {
            display: flex !important; background: var(--tk-card, #F1F5F9) !important;
            border: 1px solid var(--tk-border, #E2E8F0) !important;
            border-radius: 12px !important; padding: 3px !important; gap: 3px !important;
            max-width: 640px !important; width: 100% !important; margin: 0 auto !important;
        }
        #st-tk-overlay .tk-seg-item {
            flex: 1 !important; height: 30px !important; border-radius: 9px !important;
            font-size: 11px !important; font-weight: 700 !important; color: var(--tk-sub, #64748B) !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .tk-seg-item.active {
            background: var(--tk-bg, #FFFFFF) !important; color: var(--tk-text, #0F172A) !important;
            border: 1px solid var(--tk-border, #E2E8F0) !important;
        }

        /* 2. 中间主内容区 */
        #st-tk-overlay .tk-body {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 16px 16px 36px 16px !important; width: 100% !important; max-width: 640px !important; margin: 0 auto !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }

        /* 通用设置卡片 */
        #st-tk-overlay .tk-card {
            background: var(--tk-card, #FFFFFF) !important;
            border: 1px solid var(--tk-border, #E2E8F0) !important;
            border-radius: 18px !important; padding: 14px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-tk-overlay .tk-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
        }
        #st-tk-overlay .tk-num-inp, #st-tk-overlay .tk-txt-inp {
            height: 32px !important; background: var(--tk-bg, #F8FAFC) !important;
            border: 1px solid var(--tk-border, #CBD5E1) !important; border-radius: 10px !important;
            padding: 0 10px !important; font-size: 12px !important; font-weight: 700 !important;
            color: var(--tk-text, #1E293B) !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 小说正文排版 */
        #st-tk-overlay .tk-novel-prose {
            font-size: var(--tk-fs, 16px) !important; line-height: 1.85 !important;
            font-family: var(--tk-ff, "Songti SC", "Noto Serif SC", "STSong", Georgia, serif) !important;
            letter-spacing: 0.4px !important; word-break: break-word !important;
            user-select: text !important; -webkit-user-select: text !important;
            padding: 4px 2px !important;
        }
        #st-tk-overlay .tk-novel-prose p {
            margin: 0 0 1.15em 0 !important; text-indent: 2em !important; text-align: justify !important;
        }
        #st-tk-overlay .tk-user-quote {
            margin: 14px 0 !important; padding: 9px 13px !important;
            background: var(--tk-card, #EFECE4) !important;
            border-left: 2.5px solid var(--tk-sub, #857A6E) !important;
            border-radius: 4px 12px 12px 4px !important; font-size: 0.92em !important;
        }
        #st-tk-overlay .tk-user-quote p { text-indent: 0 !important; margin: 0 !important; }

        /* 3. 底部小说实时续写栏 */
        #st-tk-overlay .tk-footer {
            flex: 0 0 auto !important; background: var(--tk-bg, #FFFFFF) !important;
            border-top: 1px solid var(--tk-border, #E2E8F0) !important;
            padding: 10px 16px calc(14px + env(safe-area-inset-bottom, 6px)) 16px !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-tk-overlay .tk-footer-inner {
            width: 100% !important; max-width: 640px !important; display: flex !important; align-items: center !important; gap: 8px !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-tk-toast";
    doc.body.appendChild(toastEl);

    const pillEl = doc.createElement("div");
    pillEl.id = "st-tk-pill";
    doc.body.appendChild(pillEl);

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
    // ⚙️ 核心3：SillyTavern 底层数据桥接与 6 大核心功能引擎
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

    // ──────────────────────────────────────────────────────────────────────────
    // 功能引擎 A：全自动楼层隐藏 & 恢复可见
    // ──────────────────────────────────────────────────────────────────────────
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

        let cutoff = 0;
        if (cfg.hideMode === "batch") {
            cutoff = Math.floor(Math.max(0, total - keepLast) / batchStep) * batchStep;
        } else {
            cutoff = Math.max(0, total - keepLast);
        }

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
        updateFloatingPillUI();

        if (isManual) {
            showToast(`已整理楼层：保留最近 ${keepLast} 层，前 ${cutoff} 层已设为隐藏`);
        } else if (newlyHidden > 0) {
            showToast(`已自动隐藏 ${newlyHidden} 层旧记录`);
        }
    }

    function unhideAllFloorsNow() {
        const ctx = getStContext();
        const chatArr = (ctx && Array.isArray(ctx.chat)) ? ctx.chat : null;
        const domNodes = doc.querySelectorAll("#chat .mes");
        const total = chatArr ? chatArr.length : domNodes.length;

        let changed = false;
        for (let i = 0; i < total; i++) {
            if (setSingleFloorHidden(i, false, chatArr)) changed = true;
        }
        if (ctx && typeof ctx.executeSlashCommandsWithOptions === "function" && total > 0) {
            try { ctx.executeSlashCommandsWithOptions(`/unhide 0-${total - 1}`, { showOutput: false }); } catch (e) {}
        } else if (changed) {
            saveStChatNow();
        }
        updateFloatingPillUI();
        showToast(`已将全部 ${total} 层恢复为可见状态！`);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // 功能引擎 B：聊天体检统计 & 净化提取小说段落
    // ──────────────────────────────────────────────────────────────────────────
    function cleanRawMessageToParagraphs(rawStr, stripCode) {
        if (!rawStr) return [];
        let s = String(rawStr);
        if (stripCode) {
            s = s.replace(/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>/gi, "")
                 .replace(/<details[\s\S]*?<\/details>/gi, "")
                 .replace(/<(?:status|summary|state|info|system)[\s\S]*?<\/(?:status|summary|state|info|system)>/gi, "")
                 .replace(/```[\s\S]*?```/g, "");
        }
        s = s.replace(/<br\s*\/?>/gi, "\n")
             .replace(/<\/(?:p|div|li|blockquote)>/gi, "\n")
             .replace(/<[^>]+>/g, "");

        const ta = doc.createElement("textarea");
        ta.innerHTML = s;
        return ta.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    }

    function inspectAndExtractChat() {
        const cfg = loadCfg();
        const ctx = getStContext();
        const floors = [];
        let charTitle = "当前角色纪事";
        let totalChars = 0, userCount = 0, charCount = 0, hiddenCount = 0, thinkCount = 0;

        if (ctx && Array.isArray(ctx.chat) && ctx.chat.length > 0) {
            if (ctx.name2) charTitle = ctx.name2;
            ctx.chat.forEach((m, idx) => {
                if (!m) return;
                const isUser = Boolean(m.is_user);
                if (isUser) userCount++; else charCount++;
                if (m.is_system) hiddenCount++;

                const rawMes = String(m.mes || "");
                if (/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>/i.test(rawMes)) thinkCount++;

                const paras = cleanRawMessageToParagraphs(rawMes, cfg.novelStripCode);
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
                if (cfg.novelStripCode) {
                    clone.querySelectorAll("details, pre, code, style, script, [class*='think']").forEach((el) => el.remove());
                }
                const paras = cleanRawMessageToParagraphs(clone.innerHTML, cfg.novelStripCode);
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
            totalChars,
            estTokens: Math.round(totalChars * 0.85),
            floors
        };
    }

    // ──────────────────────────────────────────────────────────────────────────
    // 功能引擎 C：聊天记录大扫除（一键剥离历史思维链 / 批量替换高频错词）
    // ──────────────────────────────────────────────────────────────────────────
    function stripAllHistoricalThinkingChains() {
        const ctx = getStContext();
        if (!ctx || !Array.isArray(ctx.chat)) {
            showToast("当前环境暂未暴露底层 chat 数组");
            return;
        }
        let cleaned = 0;
        ctx.chat.forEach((m) => {
            if (!m || typeof m.mes !== "string") return;
            const next = m.mes.replace(/<think(?:ing)?[\s\S]*?<\/think(?:ing)?>\s*/gi, "");
            if (next !== m.mes) {
                m.mes = next;
                cleaned++;
            }
        });
        if (cleaned > 0) {
            saveStChatNow();
            showToast(`🧹 已成功清理 ${cleaned} 层历史记录中的 <think> 思维链！`);
            renderMainView();
        } else {
            showToast("当前聊天记录非常干净，未发现残留 <think> 块");
        }
    }

    function batchReplaceTextInChat(findStr, replaceStr) {
        if (!findStr) { showToast("请输入要查找替换的原词"); return; }
        const ctx = getStContext();
        let count = 0;

        if (ctx && Array.isArray(ctx.chat)) {
            ctx.chat.forEach((m) => {
                if (m && typeof m.mes === "string" && m.mes.includes(findStr)) {
                    m.mes = m.mes.split(findStr).join(replaceStr);
                    count++;
                }
            });
            if (count > 0) saveStChatNow();
        }

        // 同步更新网页当前可见的 DOM 文本
        doc.querySelectorAll("#chat .mes .mes_text").forEach((el) => {
            if (el.innerHTML.includes(findStr)) {
                el.innerHTML = el.innerHTML.split(findStr).join(replaceStr);
                if (count === 0) count++;
            }
        });

        showToast(count > 0 ? `✓ 已在 ${count} 层楼中将「${findStr}」替换为「${replaceStr || "(空)"}」` : `未找到包含「${findStr}」的楼层`);
        renderMainView();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：四大主功能视图渲染（1.看小说 | 2.自动隐层 | 3.净化&体检 | 4.书签&指令）
    // ══════════════════════════════════════════════════════════════════════════
    function applyOverlayTheme() {
        const cfg = loadCfg();
        // 在小说页使用用户自选的 4 款纸张色；在工具设置页使用清爽的韩系黑白灰
        const th = cfg.activeTab === "novel"
            ? (NOVEL_THEMES[cfg.novelTheme] || NOVEL_THEMES.paper)
            : NOVEL_THEMES.white;

        overlay.style.setProperty("--tk-bg", th.bg);
        overlay.style.setProperty("--tk-card", th.card);
        overlay.style.setProperty("--tk-text", th.text);
        overlay.style.setProperty("--tk-sub", th.sub);
        overlay.style.setProperty("--tk-border", th.border);
        overlay.style.setProperty("--tk-fs", `${cfg.novelSize || 16}px`);
        overlay.style.setProperty(
            "--tk-ff",
            cfg.novelFont === "serif"
                ? `"Songti SC", "Noto Serif SC", "STSong", Georgia, serif`
                : `-apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif`
        );
    }

    function renderMainView() {
        const cfg = loadCfg();
        applyOverlayTheme();
        const info = inspectAndExtractChat();

        let bodyHtml = "";

        // ──────────────────────────────────────────────────────────────────────
        // Tab 1：📖 小说阅读器（带顶部迷你排版条 + 出版级正文 + 底部实时打字续写）
        // ──────────────────────────────────────────────────────────────────────
        if (cfg.activeTab === "novel") {
            const themePills = Object.entries(NOVEL_THEMES).map(([k, v]) => `
                <span data-nvlth="${k}" style="padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:700;background:${v.bg};color:${v.text};border:${cfg.novelTheme === k ? "1.8px solid " + v.text : "1px solid " + v.border};cursor:pointer;">
                    ${v.name}
                </span>
            `).join("");

            const novelContent = info.floors.length === 0
                ? `<div style="text-align:center;padding:54px 20px;color:var(--tk-sub);font-size:12.5px;">当前暂无聊天记录，可在最底部直接打字开启第一章。</div>`
                : info.floors.map((fl, idx) => {
                    const pHtml = fl.paragraphs.map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join("");
                    const headerHtml = !cfg.novelSeamless ? `
                        <div style="margin:20px 0 8px 0;padding-top:10px;border-top:1px dashed var(--tk-border);display:flex;justify-content:space-between;font-family:sans-serif;font-size:10.5px;font-weight:700;color:var(--tk-sub);">
                            <span>SECTION ${String(idx + 1).padStart(2, "0")} · ${fl.name.replace(/</g, "&lt;")}</span>
                            <span>#${fl.id}F</span>
                        </div>
                    ` : "";
                    return `
                        <div id="tk-nvl-f-${fl.id}">
                            ${headerHtml}
                            ${fl.isUser ? `<div class="tk-user-quote">${pHtml}</div>` : pHtml}
                        </div>
                    `;
                }).join("");

            bodyHtml = `
                <!-- 顶部轻巧排版控制条 -->
                <div class="tk-card" style="padding:10px 12px!important;gap:8px!important;">
                    <div class="tk-row" style="flex-wrap:wrap;gap:6px;">
                        <div style="display:flex;gap:5px;align-items:center;">${themePills}</div>
                        <div style="display:flex;gap:5px;align-items:center;">
                            <span class="tk-btn" id="tk-fs-dec" style="height:25px!important;padding:0 8px!important;">A-</span>
                            <span class="tk-btn" id="tk-fs-inc" style="height:25px!important;padding:0 8px!important;">A+</span>
                            <span class="tk-btn" id="tk-toggle-seamless" style="height:25px!important;padding:0 9px!important;">${cfg.novelSeamless ? "纯享连载" : "显示楼层"}</span>
                            <span class="tk-btn" id="tk-scroll-bot" style="height:25px!important;padding:0 9px!important;">直达末尾 ↓</span>
                        </div>
                    </div>
                </div>

                <!-- 实体书扉页与正文 -->
                <div style="text-align:center;padding:8px 0 18px 0;border-bottom:1px solid var(--tk-border);margin-bottom:10px;">
                    <div style="font-size:9.5px;letter-spacing:2px;color:var(--tk-sub);font-weight:700;">SILLYTAVERN NOVEL EDITION</div>
                    <div style="font-size:19px;font-weight:800;margin:6px 0 4px 0;">《${info.title.replace(/</g, "&lt;")}》</div>
                    <div style="font-size:11px;color:var(--tk-sub);">共 ${info.totalFloors} 层 · 约 ${info.totalChars.toLocaleString()} 字</div>
                </div>

                <div class="tk-novel-prose" id="tk-novel-prose">${novelContent}</div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // Tab 2：👻 自动隐藏楼层管家
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "autohide") {
            bodyHtml = `
                <div class="tk-card" style="background:#1E293B!important;color:#FFFFFF!important;border:none!important;">
                    <div style="font-size:10px;letter-spacing:1.5px;opacity:0.7;font-weight:700;">FLOOR VISIBILITY MONITOR</div>
                    <div class="tk-row">
                        <div>
                            <div style="font-size:16px;font-weight:800;">总楼层 ${info.totalFloors} 层 · 已隐藏 ${info.hiddenCount} 层</div>
                            <div style="font-size:11px;opacity:0.8;margin-top:2px;">当前实际参与发送上下文：${Math.max(0, info.totalFloors - info.hiddenCount)} 层</div>
                        </div>
                        <span class="tk-btn" id="tk-unhide-all" style="background:rgba(255,255,255,0.15)!important;color:#FFFFFF!important;border:none!important;">
                            ${SVG.eye}<span>全部恢复可见</span>
                        </span>
                    </div>
                </div>

                <div class="tk-card">
                    <div class="tk-row" id="tk-ah-toggle" style="cursor:pointer;">
                        <div>
                            <div style="font-size:13px;font-weight:800;">开启全自动隐藏旧楼层</div>
                            <div style="font-size:11px;color:var(--tk-sub);margin-top:2px;">每次生成新回复后，自动将超出保留范围的旧楼层设为隐藏</div>
                        </div>
                        <span class="tk-btn ${cfg.autoHideEnabled ? "solid" : ""}">${cfg.autoHideEnabled ? "已开启" : "已关闭"}</span>
                    </div>
                </div>

                <div class="tk-card">
                    <div class="tk-row" id="tk-ah-mode" style="cursor:pointer;">
                        <div>
                            <div style="font-size:13px;font-weight:800;">自动隐藏策略</div>
                            <div style="font-size:11px;color:var(--tk-sub);margin-top:2px;">
                                ${cfg.hideMode === "sliding" ? "【滑动窗口】永远只保留最近 N 层可见" : "【按步长分批】每满 M 层自动打包隐藏一批"}
                            </div>
                        </div>
                        <span class="tk-btn">${cfg.hideMode === "sliding" ? "滑动窗口" : "分批打包"}</span>
                    </div>

                    <div class="tk-row" style="border-top:1px solid var(--tk-border);padding-top:10px;">
                        <div>
                            <div style="font-size:12.5px;font-weight:700;">始终保留最近几层不隐藏？</div>
                            <div style="font-size:10.5px;color:var(--tk-sub);">推荐设置 15 ~ 30 层</div>
                        </div>
                        <input type="number" class="tk-num-inp" id="tk-inp-keep" value="${cfg.keepLastFloors}" min="1" max="500" style="width:72px!important;text-align:center;" />
                    </div>

                    ${cfg.hideMode === "batch" ? `
                        <div class="tk-row" style="border-top:1px solid var(--tk-border);padding-top:10px;">
                            <div>
                                <div style="font-size:12.5px;font-weight:700;">每满多少层触发一次隐藏？</div>
                                <div style="font-size:10.5px;color:var(--tk-sub);">例如填 10，则每满 10 层隐藏一批</div>
                            </div>
                            <input type="number" class="tk-num-inp" id="tk-inp-step" value="${cfg.batchStepFloors}" min="1" max="200" style="width:72px!important;text-align:center;" />
                        </div>
                    ` : ""}

                    <div class="tk-row" id="tk-ah-zero" style="border-top:1px solid var(--tk-border);padding-top:10px;cursor:pointer;">
                        <div>
                            <div style="font-size:12.5px;font-weight:700;">永远保护第 0 层 (开场白) 不隐藏</div>
                            <div style="font-size:10.5px;color:var(--tk-sub);">跳过 0 号楼，防止卡掉重要设定与开场格式</div>
                        </div>
                        <span class="tk-btn ${cfg.protectZeroFloor ? "solid" : ""}">${cfg.protectZeroFloor ? "保护中" : "不保护"}</span>
                    </div>

                    <button type="button" class="tk-btn solid" id="tk-ah-run-now" style="width:100%!important;height:38px!important;margin-top:4px;">
                        保存设置并立即执行一次隐藏
                    </button>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // Tab 3：🧹 聊天体检、思维链清理、OOC替换 & 备份导出
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "cleaner") {
            bodyHtml = `
                <!-- 1. 聊天数据体检仪 -->
                <div class="tk-card">
                    <div style="font-size:12.5px;font-weight:800;">📊 当前聊天数据体检仪</div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
                        <div style="background:var(--tk-bg);border:1px solid var(--tk-border);border-radius:12px;padding:10px 6px;">
                            <div style="font-size:16px;font-weight:800;">${info.totalChars.toLocaleString()}</div>
                            <div style="font-size:10px;color:var(--tk-sub);margin-top:2px;">正文总字数</div>
                        </div>
                        <div style="background:var(--tk-bg);border:1px solid var(--tk-border);border-radius:12px;padding:10px 6px;">
                            <div style="font-size:16px;font-weight:800;">~${info.estTokens.toLocaleString()}</div>
                            <div style="font-size:10px;color:var(--tk-sub);margin-top:2px;">预估总 Token</div>
                        </div>
                        <div style="background:var(--tk-bg);border:1px solid var(--tk-border);border-radius:12px;padding:10px 6px;">
                            <div style="font-size:16px;font-weight:800;">${info.charCount} : ${info.userCount}</div>
                            <div style="font-size:10px;color:var(--tk-sub);margin-top:2px;">Char : 我 发言比</div>
                        </div>
                    </div>
                </div>

                <!-- 2. 历史思维链瘦身清理 -->
                <div class="tk-card">
                    <div class="tk-row">
                        <div>
                            <div style="font-size:13px;font-weight:800;">🧹 一键清理历史 &lt;think&gt; 思维链</div>
                            <div style="font-size:11px;color:var(--tk-sub);margin-top:2px;">检测到 ${info.thinkCount} 层包含思维链，清理后可大幅减小存档体积防卡顿</div>
                        </div>
                        <span class="tk-btn solid" id="tk-btn-clean-think">立即清理</span>
                    </div>
                </div>

                <!-- 3. 批量错别字 / OOC 词汇替换器 -->
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">✏️ 全文批量替换错别字 / 删油腻词</div>
                    <div style="font-size:11px;color:var(--tk-sub);">一键将所有历史楼层中的特定词汇替换或清空（留空即为删除该词）：</div>
                    <div style="display:flex;gap:8px;align-items:center;">
                        <input type="text" class="tk-txt-inp" id="tk-rep-find" placeholder="查找词(如:生理性的泪水)" style="flex:1;" />
                        <input type="text" class="tk-txt-inp" id="tk-rep-to" placeholder="替换为(留空即删除)" style="flex:1;" />
                        <span class="tk-btn solid" id="tk-btn-replace" style="height:32px!important;">替换</span>
                    </div>
                </div>

                <!-- 4. 全格式导出箱 -->
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">💾 导出当前聊天记录备份</div>
                    <div style="display:flex;gap:8px;">
                        <span class="tk-btn solid" id="tk-exp-txt" style="flex:1;height:36px!important;">
                            ${SVG.download}<span>导出精校 TXT 小说</span>
                        </span>
                        <span class="tk-btn" id="tk-exp-md" style="flex:1;height:36px!important;">
                            ${SVG.download}<span>导出 Markdown 剧本</span>
                        </span>
                    </div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // Tab 4：📌 剧情高光书签跳楼 & 防OOC控场指令小抄仓
        // ──────────────────────────────────────────────────────────────────────
        else if (cfg.activeTab === "prompts") {
            const bmHtml = cfg.bookmarks.map((b, idx) => `
                <div class="tk-row" style="background:var(--tk-bg);border:1px solid var(--tk-border);border-radius:12px;padding:8px 12px;">
                    <div style="display:flex;align-items:center;gap:8px;overflow:hidden;">
                        <span style="background:var(--tk-text);color:var(--tk-bg);font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;">#${b.floor}F</span>
                        <span style="font-size:12px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(b.note || "剧情书签").replace(/</g, "&lt;")}</span>
                    </div>
                    <div style="display:flex;gap:6px;flex-shrink:0;">
                        <span class="tk-btn" data-jumpbm="${b.floor}" style="height:24px!important;font-size:10.5px!important;">跳到此楼</span>
                        <span data-delbm="${idx}" style="color:var(--tk-sub);cursor:pointer;padding:2px;">${SVG.trash}</span>
                    </div>
                </div>
            `).join("");

            const prHtml = cfg.quickPrompts.map((p, idx) => `
                <div class="tk-row" style="background:var(--tk-bg);border:1px solid var(--tk-border);border-radius:12px;padding:9px 12px;cursor:pointer;" data-useprompt="${idx}">
                    <div style="flex:1;overflow:hidden;">
                        <div style="font-size:12px;font-weight:800;">${p.title.replace(/</g, "&lt;")}</div>
                        <div style="font-size:10.5px;color:var(--tk-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;">${p.text.trim().replace(/</g, "&lt;")}</div>
                    </div>
                    <span class="tk-btn solid" style="height:26px!important;font-size:10.5px!important;flex-shrink:0;">塞入输入框</span>
                </div>
            `).join("");

            bodyHtml = `
                <!-- 1. 剧情高光书签 -->
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">📌 剧情名场面书签 (点击秒跳对应楼层)</div>
                    <div style="display:flex;gap:6px;">
                        <input type="number" class="tk-num-inp" id="tk-bm-floor" placeholder="楼层号" value="${Math.max(0, info.totalFloors - 1)}" style="width:76px!important;" />
                        <input type="text" class="tk-txt-inp" id="tk-bm-note" placeholder="书签备注 (如：天台表白名场面)" style="flex:1;" />
                        <span class="tk-btn solid" id="tk-bm-add" style="height:32px!important;">收藏</span>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;margin-top:2px;">${bmHtml}</div>
                </div>

                <!-- 2. 防 OOC 控场指令小抄仓 -->
                <div class="tk-card">
                    <div style="font-size:13px;font-weight:800;">✨ 防 OOC 控场指令仓 (点一下自动追加到酒馆输入框)</div>
                    <div style="display:flex;flex-direction:column;gap:6px;">${prHtml}</div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <!-- 1. 顶栏与四合一分段导航 -->
            <div class="tk-header">
                <div class="tk-top-bar">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="tk-btn" id="tk-btn-close">${SVG.back}<span>返回酒馆</span></span>
                        <span style="font-size:13.5px;font-weight:800;">酒馆中枢 · ST 工具箱</span>
                    </div>
                    <span style="font-size:11px;font-weight:700;color:var(--tk-sub);">${info.totalFloors} 层 · 隐 ${info.hiddenCount} 层</span>
                </div>

                <div class="tk-seg">
                    <div class="tk-seg-item ${cfg.activeTab === "novel" ? "active" : ""}" data-tktab="novel">
                        ${SVG.book}<span>看小说</span>
                    </div>
                    <div class="tk-seg-item ${cfg.activeTab === "autohide" ? "active" : ""}" data-tktab="autohide">
                        ${SVG.ghost}<span>自动隐层</span>
                    </div>
                    <div class="tk-seg-item ${cfg.activeTab === "cleaner" ? "active" : ""}" data-tktab="cleaner">
                        ${SVG.clean}<span>净化/体检</span>
                    </div>
                    <div class="tk-seg-item ${cfg.activeTab === "prompts" ? "active" : ""}" data-tktab="prompts">
                        ${SVG.pin}<span>书签/指令</span>
                    </div>
                </div>
            </div>

            <!-- 2. 主内容区 -->
            <div class="tk-body" id="tk-body-scroll">${bodyHtml}</div>

            <!-- 3. 底部常驻实时打字聊天 & 续写栏 -->
            <div class="tk-footer">
                <div class="tk-footer-inner">
                    <span class="tk-btn" id="tk-btn-cont" title="让AI直接顺着末尾继续写">
                        ${SVG.clean}<span>继续写</span>
                    </span>
                    <input type="text" class="tk-txt-inp" id="tk-live-inp" placeholder="直接在此输入回复或剧情指令发送给酒馆…" style="flex:1;height:36px!important;border-radius:999px!important;padding:0 14px!important;" autocomplete="off" />
                    <span class="tk-btn solid" id="tk-btn-send" style="height:36px!important;padding:0 14px!important;">
                        ${SVG.send}<span>发送</span>
                    </span>
                </div>
            </div>
        `;

        // 绑定顶栏关闭与 Tab 切换
        doc.getElementById("tk-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.querySelectorAll("[data-tktab]").forEach((t) => {
            t.onclick = () => {
                const c = loadCfg();
                c.activeTab = t.getAttribute("data-tktab");
                saveCfg(c);
                renderMainView();
            };
        });

        // 绑定底部实时发消息/续写
        const liveInp = doc.getElementById("tk-live-inp");
        const triggerLiveSend = (isCont = false) => {
            let txt = liveInp ? liveInp.value.trim() : "";
            if (isCont && !txt) {
                const contBtn = doc.querySelector("#option_continue, [id*='continue']");
                if (contBtn) { contBtn.click(); showToast("✨ 已触发酒馆继续生成…"); return; }
                txt = "继续";
            }
            if (!txt) return;
            if (liveInp) liveInp.value = "";

            const stTa = doc.getElementById("send_textarea");
            const stBtn = doc.getElementById("send_but");
            if (stTa && stBtn) {
                stTa.value = txt;
                stTa.dispatchEvent(new Event("input", { bubbles: true }));
                setTimeout(() => {
                    stBtn.click();
                    showToast("✍️ 已发送至酒馆，新剧情生成中…");
                }, 50);
            } else {
                showToast("未找到酒馆输入框，请先打开一个角色聊天");
            }
        };
        doc.getElementById("tk-btn-send").onclick = () => triggerLiveSend(false);
        doc.getElementById("tk-btn-cont").onclick = () => triggerLiveSend(true);
        liveInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") { e.preventDefault(); triggerLiveSend(false); liveInp.blur(); }
        });

        // 绑定 Tab 1 (小说模式) 内部按钮
        if (cfg.activeTab === "novel") {
            overlay.querySelectorAll("[data-nvlth]").forEach((b) => {
                b.onclick = () => {
                    const c = loadCfg(); c.novelTheme = b.getAttribute("data-nvlth"); saveCfg(c);
                    renderMainView();
                };
            });
            doc.getElementById("tk-fs-dec").onclick = () => {
                const c = loadCfg(); c.novelSize = Math.max(12, (c.novelSize || 16) - 1); saveCfg(c);
                applyOverlayTheme();
            };
            doc.getElementById("tk-fs-inc").onclick = () => {
                const c = loadCfg(); c.novelSize = Math.min(26, (c.novelSize || 16) + 1); saveCfg(c);
                applyOverlayTheme();
            };
            doc.getElementById("tk-toggle-seamless").onclick = () => {
                const c = loadCfg(); c.novelSeamless = !c.novelSeamless; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-scroll-bot").onclick = () => {
                const sc = doc.getElementById("tk-body-scroll");
                if (sc) sc.scrollTop = sc.scrollHeight;
            };
        }

        // 绑定 Tab 2 (自动隐层) 内部按钮
        if (cfg.activeTab === "autohide") {
            const saveHideInputs = () => {
                const c = loadCfg();
                const k = parseInt(doc.getElementById("tk-inp-keep")?.value, 10);
                const s = parseInt(doc.getElementById("tk-inp-step")?.value, 10);
                if (Number.isFinite(k) && k >= 1) c.keepLastFloors = k;
                if (Number.isFinite(s) && s >= 1) c.batchStepFloors = s;
                saveCfg(c);
            };
            doc.getElementById("tk-unhide-all").onclick = () => { unhideAllFloorsNow(); renderMainView(); };
            doc.getElementById("tk-ah-toggle").onclick = () => {
                saveHideInputs();
                const c = loadCfg(); c.autoHideEnabled = !c.autoHideEnabled; saveCfg(c);
                updateFloatingPillUI(); renderMainView();
            };
            doc.getElementById("tk-ah-mode").onclick = () => {
                saveHideInputs();
                const c = loadCfg(); c.hideMode = c.hideMode === "sliding" ? "batch" : "sliding"; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-ah-zero").onclick = () => {
                saveHideInputs();
                const c = loadCfg(); c.protectZeroFloor = !c.protectZeroFloor; saveCfg(c);
                renderMainView();
            };
            doc.getElementById("tk-ah-run-now").onclick = () => {
                saveHideInputs();
                runAutoHideFloors(true);
                renderMainView();
            };
        }

        // 绑定 Tab 3 (净化/体检/导出) 内部按钮
        if (cfg.activeTab === "cleaner") {
            doc.getElementById("tk-btn-clean-think").onclick = stripAllHistoricalThinkingChains;
            doc.getElementById("tk-btn-replace").onclick = () => {
                const f = doc.getElementById("tk-rep-find")?.value || "";
                const t = doc.getElementById("tk-rep-to")?.value || "";
                batchReplaceTextInChat(f, t);
            };
            doc.getElementById("tk-exp-txt").onclick = () => {
                if (info.floors.length === 0) { showToast("暂无内容可导出"); return; }
                const lines = [`《${info.title}》\n导出时间：${new Date().toLocaleString()}\n====================================\n`];
                info.floors.forEach((f, idx) => {
                    lines.push(`【第 ${idx + 1} 节 · ${f.name} (#${f.id}F)】`);
                    f.paragraphs.forEach((p) => lines.push(`　　${p}`));
                    lines.push("");
                });
                const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
                const a = doc.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `${info.title}_精校小说.txt`;
                a.click();
                showToast("已导出 TXT 小说文件");
            };
            doc.getElementById("tk-exp-md").onclick = () => {
                if (info.floors.length === 0) { showToast("暂无内容可导出"); return; }
                const lines = [`# 《${info.title}》\n> 导出时间：${new Date().toLocaleString()} · 共 ${info.totalFloors} 层\n`];
                info.floors.forEach((f) => {
                    lines.push(`### #${f.id}F · ${f.name}\n`);
                    f.paragraphs.forEach((p) => lines.push(`${p}\n`));
                });
                const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
                const a = doc.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `${info.title}_剧本归档.md`;
                a.click();
                showToast("已导出 Markdown 剧本文件");
            };
        }

        // 绑定 Tab 4 (书签 & 防OOC指令) 内部按钮
        if (cfg.activeTab === "prompts") {
            doc.getElementById("tk-bm-add").onclick = () => {
                const fl = Math.max(0, parseInt(doc.getElementById("tk-bm-floor")?.value, 10) || 0);
                const nt = (doc.getElementById("tk-bm-note")?.value || "").trim() || `第 ${fl} 层剧情点`;
                const c = loadCfg();
                c.bookmarks.unshift({ floor: fl, note: nt });
                saveCfg(c);
                renderMainView();
                showToast(`已收藏 #${fl}F 书签`);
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
            overlay.querySelectorAll("[data-useprompt]").forEach((row) => {
                row.onclick = () => {
                    const idx = Number(row.getAttribute("data-useprompt"));
                    const c = loadCfg();
                    const item = c.quickPrompts[idx];
                    if (!item) return;
                    const stTa = doc.getElementById("send_textarea");
                    if (stTa) {
                        stTa.value = (stTa.value ? stTa.value.trim() + "\n" : "") + item.text.trim();
                        stTa.dispatchEvent(new Event("input", { bubbles: true }));
                        showToast(`已将【${item.title}】追加至酒馆输入框！`);
                    } else if (liveInp) {
                        liveInp.value = (liveInp.value ? liveInp.value + " " : "") + item.text.trim();
                        showToast(`已填入底部输入框！`);
                    }
                };
            });
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 📡 核心5：右侧悬浮胶囊 + 手机壳桌面「酒馆工具」图标 + 后台自动隐层巡检
    // ══════════════════════════════════════════════════════════════════════════
    function updateFloatingPillUI() {
        const cfg = loadCfg();
        pillEl.style.top = `${cfg.pillTop || 190}px`;
        pillEl.innerHTML = `${SVG.tool}<span>ST工具箱</span>`;
    }

    let isDragging = false, startY = 0, startTop = 190;
    pillEl.addEventListener("pointerdown", (e) => {
        isDragging = false;
        startY = e.clientY;
        startTop = pillEl.offsetTop;
        pillEl.setPointerCapture(e.pointerId);
    });
    pillEl.addEventListener("pointermove", (e) => {
        if (!pillEl.hasPointerCapture(e.pointerId)) return;
        const dy = e.clientY - startY;
        if (Math.abs(dy) > 5) isDragging = true;
        if (isDragging) {
            pillEl.style.top = `${Math.max(48, Math.min(win.innerHeight - 60, startTop + dy))}px`;
        }
    });
    pillEl.addEventListener("pointerup", (e) => {
        if (pillEl.hasPointerCapture(e.pointerId)) pillEl.releasePointerCapture(e.pointerId);
        if (isDragging) {
            const c = loadCfg(); c.pillTop = pillEl.offsetTop; saveCfg(c);
        } else {
            renderMainView();
            overlay.classList.add("open");
        }
        isDragging = false;
    });

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-toolkit")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-toolkit";
            tile.setAttribute("data-app", "toolkit");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "酒馆中枢";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "ST 스튜디오";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = "TOOLS";
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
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
    updateFloatingPillUI();
    mountDesktopIcon();

    win.__smtToolkitTimer = setInterval(() => {
        mountDesktopIcon();
        const domCount = doc.querySelectorAll("#chat .mes").length;
        if (domCount !== lastFloorCount) {
            lastFloorCount = domCount;
            if (loadCfg().autoHideEnabled && domCount > 1) {
                runAutoHideFloors(false);
            }
            if (overlay.classList.contains("open") && loadCfg().activeTab === "novel") {
                renderMainView();
            }
        }
    }, 1000);
})();
