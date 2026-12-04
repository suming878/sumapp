// ==========================================================================
// 🤍⚡ 【Sumoul 核心系统应用：《ST Studio · 酒馆中枢 v6.0 (智能推荐回复 + 零刷新纯白银灰版)》】
// 📌 用法：这是一整份 100% 完整闭合的代码！直接覆盖你的 st-toolkit.js 即可！
// 核心四大刚需模块：
// 1. 【📖 小说连载】：自动剔除 <think> 思维链与状态栏，纯享小说排版 + 0闪屏流式跟读 + 底部直接打字聊天！
// 2. 【⚡ 推荐回复 (防卡文神器!)】：自动读取最新剧情上下文，生成 4 条不同走向的推进回复（升温/拉扯/转折/动作），点击即可直接发送或填入修改！
// 3. 【👻 自动隐层】：滑动保留最近 N 层可见 + 保护第 0 层开场白 + 区间一键隐藏/恢复！
// 4. 【🛡️ 自动备份】：IndexedDB 大容量时光机，每次发消息静默防丢备份，支持预览与一键恢复至酒馆！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_kr_studio_v6";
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
            activeTab: "novel",        // 'novel' (小说) | 'suggest' (推荐回复) | 'floors' (隐层) | 'backup' (备份)
            orbX: -1,
            orbY: 220,
            // 1. 小说设置
            novelPaper: "white",       // 'white' (#FFFFFF) | 'fog' (#F5F6F8)
            novelFont: "serif",
            novelSize: 15.5,
            novelSeamless: true,
            // 2. 自动隐层设置
            autoHideEnabled: false,
            hideMode: "sliding",
            keepLastFloors: 20,
            batchStepFloors: 10,
            protectZeroFloor: true,
            // 3. 自动备份设置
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
    // ✒️ 核心1：韩国 Toss 1.4px 极细线性 SVG 图标库 (全界面 0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        orbIcon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="10.2" cy="12" r="6.2"/><circle cx="13.8" cy="12" r="6.2"/></svg>`,
        close: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        sparkle: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        refresh: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><path d="M6 7v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"/><path d="M9 7V4h6v3"/></svg>`
    };

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心2：韩国 Toss 纯白与浅雾灰极简 UI 样式 (干净利落、0累赘)
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-tk-css";
    st.textContent = `
        #st-tk-overlay, #st-tk-overlay *, #st-tk-orb, #st-tk-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            scrollbar-width: none !important; -webkit-tap-highlight-color: transparent !important;
        }
        #st-tk-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-tk-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: fit-content !important; max-width: 88vw !important;
            background: #191F28 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 8px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 600 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-toast.show { display: flex !important; }

        /* ⚪ 36×36px 纯白微晶圆形悬浮球 (全屏 360° 自由移动) */
        #st-tk-orb {
            position: fixed !important; left: calc(100vw - 48px) !important; top: 220px !important;
            z-index: 2147483642 !important; width: 36px !important; height: 36px !important;
            border-radius: 50% !important; background: rgba(255, 255, 255, 0.92) !important;
            backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
            border: 1px solid #D5DBE2 !important; color: #191F28 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: grab !important; touch-action: none !important;
            transition: opacity 0.3s ease, transform 0.15s ease !important;
        }
        #st-tk-orb.idle { opacity: 0.45 !important; }
        #st-tk-orb:active { transform: scale(0.92) !important; opacity: 1 !important; }

        /* 全屏纯白主容器 */
        #st-tk-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #FFFFFF !important; color: #191F28 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
        }
        #st-tk-overlay.open { display: flex !important; }

        /* 1. 顶部韩国 Toss 极简导航栏 */
        #st-tk-overlay .ts-header {
            flex: 0 0 auto !important; background: #FFFFFF !important;
            border-bottom: 1px solid #F2F4F6 !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 18px 10px 18px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
            max-width: 640px !important; width: 100% !important; margin: 0 auto !important;
        }
        #st-tk-overlay .ts-top-bar {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-tk-overlay .ts-close-btn {
            width: 30px !important; height: 30px !important; border-radius: 50% !important;
            background: #F2F4F6 !important; border: none !important; color: #333D4B !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important;
        }

        /* 顶部四栏极简胶囊分段条 */
        #st-tk-overlay .ts-tabs {
            display: flex !important; background: #F2F4F6 !important;
            border-radius: 11px !important; padding: 3px !important; gap: 3px !important;
        }
        #st-tk-overlay .ts-tab {
            flex: 1 !important; height: 29px !important; border-radius: 8px !important;
            font-size: 11.5px !important; font-weight: 600 !important; color: #6B7684 !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .ts-tab.active {
            background: #FFFFFF !important; color: #191F28 !important; font-weight: 700 !important;
        }

        /* 2. 中间独立视图区 (切换 Tab 时仅切换 display，绝不销毁重建 DOM！) */
        #st-tk-overlay .ts-viewport {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 14px 18px 28px 18px !important; width: 100% !important; max-width: 640px !important; margin: 0 auto !important;
        }
        #st-tk-overlay .ts-pane {
            display: none; flex-direction: column !important; gap: 12px !important;
        }
        #st-tk-overlay .ts-pane.active {
            display: flex !important;
        }

        /* 韩国 Toss 无边框柔和雾灰卡片 (#F4F6F8) */
        #st-tk-overlay .ts-card {
            background: #F4F6F8 !important; border: none !important;
            border-radius: 18px !important; padding: 16px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-tk-overlay .ts-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important;
        }
        #st-tk-overlay .ts-title { font-size: 13px !important; font-weight: 700 !important; color: #191F28 !important; }
        #st-tk-overlay .ts-sub { font-size: 11px !important; color: #8B95A1 !important; margin-top: 2px !important; line-height: 1.4 !important; }

        #st-tk-overlay .ts-btn {
            height: 29px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: #FFFFFF !important; border: 1px solid #E5E8EB !important; color: #333D4B !important;
            font-size: 11px !important; font-weight: 600 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-tk-overlay .ts-btn.dark {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }
        #st-tk-overlay .ts-btn:active { opacity: 0.75 !important; }

        #st-tk-overlay .ts-inp {
            height: 32px !important; background: #FFFFFF !important; border: 1px solid #E5E8EB !important;
            border-radius: 10px !important; padding: 0 10px !important;
            font-size: 12px !important; font-weight: 600 !important; color: #191F28 !important; outline: none !important;
            user-select: text !important; -webkit-user-select: text !important;
        }

        /* 极简圆点开关 */
        #st-tk-overlay .ts-switch {
            width: 38px !important; height: 21px !important; border-radius: 999px !important;
            background: #D1D6DB !important; position: relative !important; cursor: pointer !important;
            transition: background 0.2s ease !important; flex-shrink: 0 !important;
        }
        #st-tk-overlay .ts-switch::after {
            content: "" !important; position: absolute !important; left: 2px !important; top: 2px !important;
            width: 17px !important; height: 17px !important; border-radius: 50% !important;
            background: #FFFFFF !important; transition: transform 0.2s ease !important;
        }
        #st-tk-overlay .ts-switch.on { background: #191F28 !important; }
        #st-tk-overlay .ts-switch.on::after { transform: translateX(17px) !important; }

        /* 小说阅读正文容器 */
        #st-tk-overlay .ts-novel-box {
            background: var(--ts-paper, #FFFFFF) !important;
            border-radius: 18px !important; padding: 14px 4px !important;
            font-size: var(--ts-fs, 15.5px) !important; line-height: 1.9 !important;
            font-family: var(--ts-ff, "Songti SC", "Noto Serif SC", "STSong", Georgia, serif) !important;
            color: #191F28 !important; letter-spacing: 0.3px !important;
            user-select: text !important; -webkit-user-select: text !important;
        }
        #st-tk-overlay .ts-novel-box p {
            margin: 0 0 1.15em 0 !important; text-indent: 2em !important; text-align: justify !important;
        }
        #st-tk-overlay .ts-user-quote {
            margin: 14px 0 !important; padding: 9px 13px !important;
            background: #F4F6F8 !important; border-radius: 12px !important;
            font-size: 0.92em !important; color: #4E5968 !important;
        }
        #st-tk-overlay .ts-user-quote p { text-indent: 0 !important; margin: 0 !important; }

        /* 3. 底部常驻极简聊天输入栏 (永不刷新重置！) */
        #st-tk-overlay .ts-footer {
            flex: 0 0 auto !important; background: #FFFFFF !important;
            border-top: 1px solid #F2F4F6 !important;
            padding: 10px 18px calc(14px + env(safe-area-inset-bottom, 6px)) 18px !important;
        }
        #st-tk-overlay .ts-footer-bar {
            max-width: 640px !important; width: 100% !important; margin: 0 auto !important;
            height: 38px !important; background: #F4F6F8 !important; border-radius: 999px !important;
            padding: 0 5px 0 14px !important; display: flex !important; align-items: center !important; gap: 6px !important;
        }
        #st-tk-overlay .ts-footer-inp {
            flex: 1 !important; min-width: 0 !important; height: 100% !important;
            background: transparent !important; border: none !important; outline: none !important;
            font-size: 12.5px !important; color: #191F28 !important;
            user-select: text !important; -webkit-user-select: text !important;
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚙️ 核心3：酒馆底层上下文读取 + 零刷新流式小说增量同步引擎！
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
        const ctx = getStContext();
        const floors = [];
        let charTitle = "当前角色";
        let totalChars = 0, userCount = 0, charCount = 0, hiddenCount = 0;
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
                const paras = cleanRawMessageToParagraphs(rawMes);
                paras.forEach((p) => { totalChars += p.length; });

                if (isUser && /^(继续|往下写|continue)$/i.test(rawMes.trim())) return;
                if (paras.length === 0) return;

                floors.push({
                    id: idx,
                    name: m.name || (isUser ? "我" : charTitle),
                    isUser,
                    paragraphs: paras,
                    fullText: paras.join("\n"),
                    preview: paras[0].slice(0, 32)
                });
            });
        } else {
            const nodes = doc.querySelectorAll("#chat .mes");
            nodes.forEach((node, idx) => {
                const isUser = node.getAttribute("is_user") === "true";
                if (isUser) userCount++; else charCount++;
                if (node.getAttribute("is_system") === "true") hiddenCount++;

                const speaker = node.querySelector(".name_text, .ch_name")?.textContent?.trim() || (isUser ? "我" : "TA");
                if (!isUser && speaker && charTitle === "当前角色") charTitle = speaker;

                const mesTextEl = node.querySelector(".mes_text");
                if (!mesTextEl) return;
                const clone = mesTextEl.cloneNode(true);
                clone.querySelectorAll("details, pre, code, style, script, [class*='think']").forEach((el) => el.remove());

                const paras = cleanRawMessageToParagraphs(clone.innerHTML);
                paras.forEach((p) => { totalChars += p.length; });
                if (paras.length === 0) return;

                floors.push({
                    id: Number(node.getAttribute("mesid") || idx),
                    name: speaker,
                    isUser,
                    paragraphs: paras,
                    fullText: paras.join("\n"),
                    preview: paras[0].slice(0, 32)
                });
            });
        }

        return {
            title: charTitle,
            totalFloors: userCount + charCount,
            hiddenCount,
            totalChars,
            floors,
            rawChatClone
        };
    }

    // 🔥 核心修复：零刷新流式增量同步小说段落（只追加/更新变化的单层节点，绝不刷新整个界面！）
    function syncNovelDomIncrementally() {
        const box = doc.getElementById("ts-novel-stream-box");
        if (!box) return;

        const cfg = loadCfg();
        const info = inspectAndExtractChat(false);

        const statEl = doc.getElementById("ts-header-stat");
        if (statEl) statEl.textContent = `${info.totalFloors}F · 已隐 ${info.hiddenCount}F`;

        if (info.floors.length === 0) {
            if (!box.querySelector(".ts-empty-tip")) {
                box.innerHTML = `<div class="ts-empty-tip" style="text-align:center;padding:48px 16px;color:#8B95A1;font-size:12px;">暂无聊天记录，可在底部输入栏直接发话开启第一章</div>`;
            }
            return;
        }
        box.querySelector(".ts-empty-tip")?.remove();

        // 逐层比对：已存在的楼层只在文字变化时更新该楼层内部，新增楼层直接 appendChild！
        const validIds = new Set();
        info.floors.forEach((fl, idx) => {
            const domId = `ts-fl-node-${fl.id}`;
            validIds.add(domId);

            const pTags = fl.paragraphs.map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join("");
            const secHead = !cfg.novelSeamless ? `
                <div style="margin:18px 0 6px 0;padding-top:10px;border-top:1px solid #F2F4F6;display:flex;justify-content:space-between;font-family:sans-serif;font-size:10px;font-weight:600;color:#8B95A1;">
                    <span>${fl.name.replace(/</g, "&lt;")}</span>
                    <span>#${fl.id}F</span>
                </div>
            ` : "";
            const targetInner = `${secHead}${fl.isUser ? `<div class="ts-user-quote">${pTags}</div>` : pTags}`;
            const sig = `${cfg.novelSeamless ? "1" : "0"}_${targetInner.length}_${fl.paragraphs[fl.paragraphs.length - 1]?.slice(-10) || ""}`;

            let flNode = doc.getElementById(domId);
            if (!flNode) {
                flNode = doc.createElement("div");
                flNode.id = domId;
                flNode.__sig = sig;
                flNode.innerHTML = targetInner;
                box.appendChild(flNode);
            } else if (flNode.__sig !== sig) {
                flNode.__sig = sig;
                flNode.innerHTML = targetInner;
            }
        });

        // 清理已被删除的楼层节点
        Array.from(box.children).forEach((child) => {
            if (child.id && child.id.startsWith("ts-fl-node-") && !validIds.has(child.id)) {
                child.remove();
            }
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚡ 核心4：全新「智能读取当前剧情 · 推荐回复生成器 (Smart Reply Suggester)」
    // 能够读取最新一层的台词与动作，生成 4 条不同走向的推进回复，点击即可直接发送！
    // ══════════════════════════════════════════════════════════════════════════
    let currentSuggestions = [];
    let lastAnalyzedSnippet = "";

    // 根据最新一层 Char 消息智能分析语境，生成 4 条贴合上下文的推进回复
    function buildContextualSmartReplies(info, customDirection = "") {
        const lastCharFloor = [...info.floors].reverse().find((f) => !f.isUser) || info.floors[info.floors.length - 1];
        const charName = lastCharFloor ? lastCharFloor.name : info.title;
        const fullTxt = lastCharFloor ? lastCharFloor.fullText : "";

        // 提取对方最新说的一句台词（引号内内容）作为上下文锚点
        const dialogueMatches = fullTxt.match(/[“"「]([^”"」]{2,45})[”"」]/g) || [];
        const lastQuote = dialogueMatches.length > 0
            ? dialogueMatches[dialogueMatches.length - 1].replace(/[“"「”"」]/g, "")
            : "";

        const isQuestion = /[？?]/.test(fullTxt);
        const isIntimate = /(靠近|呼吸|指尖|温度|目光|抱|吻|低声|耳边|心跳)/.test(fullTxt);
        const isConflict = /(冷笑|沉默|转身|皱眉|滚|别碰|生气|质问)/.test(fullTxt);

        const list = [];

        if (isConflict) {
            list.push(
                { tag: "直球破局", text: `*我没有被${charName}冷硬的态度吓退，反而上前一步拉住对方的衣角，抬眼直视那双压着情绪的眼睛。*\n“你明明心里不是这么想的，为什么要故意说这种话推开我？”` },
                { tag: "冷淡反制", text: `*我静静看了${charName}两秒，随后收回视线，语气平静得没有一丝波澜。*\n“既然你现在不想谈，那我先走了，等你冷静下来我们再说。”` },
                { tag: "以柔克刚", text: `*我轻轻叹了口气，没有顺着话头争辩，只是默默走到${charName}身边坐下，声音放得很轻。*\n“别气了……刚才是我不好，你告诉我你到底在介意什么，好不好？”` },
                { tag: "突发转折", text: `*就在两人僵持不下、空气几乎凝固的瞬间，我的手机突然剧烈震动起来，屏幕亮起的名字瞬间打破了室内的死寂——*` }
            );
        } else if (isIntimate) {
            list.push(
                { tag: "顺势升温", text: `*感受到${charName}近在咫尺的温热气息，我的心跳漏了一拍，没有躲闪，而是顺势轻轻靠进对方怀里，手指微蜷着攥紧了对方的衣襟。*\n“……既然靠这么近，那就别装作什么都没发生。”` },
                { tag: "暧昧拉扯", text: `*我迎着${charName}灼热的视线，唇角微微弯起一抹似笑非笑的弧度，伸手用指尖轻轻抵住对方的胸口拉开半寸距离。*\n“靠这么近干什么？不怕我当真啊？”` },
                { tag: "慌乱害羞", text: `*耳根不受控制地烫了起来，我慌忙偏过头避开${charName}过于直接的目光，小声嘟囔着想要往后退。*\n“你、你先离我远一点再说话……”` },
                { tag: "细节推进", text: `*窗外的光影静静流淌，我抬起手，指尖轻轻拂过${charName}的侧脸轮廓，认真回应着刚才那句话：*\n“嗯，我都听到了。那接下来……你想带我去哪？”` }
            );
        } else if (isQuestion && lastQuote) {
            list.push(
                { tag: "坦诚回应", text: `*听到${charName}问出“${lastQuote.slice(0, 14)}”，我停下脚步，转过身认真地望向对方：*\n“如果我说这就是我的真心话，你会信我吗？”` },
                { tag: "反问试探", text: `*我没有立刻回答，而是微微歪过头打量着${charName}的神色，语气里带着几分试探的笑意：*\n“在你问我之前，不如先说说你心里是怎么想的？”` },
                { tag: "避重就轻", text: `*我垂下眼睫掩去眼底的情绪，指尖轻轻摩挲着手边的器物，语气故作轻松地岔开了话题：*\n“这种事重要吗？比起这个，我更好奇你接下来打算怎么办。”` },
                { tag: "行动代替回答", text: `*面对${charName}的追问，我没有多做解释，而是直接走上前握住对方的手腕，用行动给出了答案。*\n“跟我来，看完你就明白了。”` }
            );
        } else {
            list.push(
                { tag: "自然接话", text: `*我静静听完${charName}的话，目光落在对方微动的神情上，轻声开口：*\n“原来你是这么想的……那接下来，我们一起去看看吧。”` },
                { tag: "主动撩拨", text: `*我走到${charName}面前停下，微微仰起脸凑近了几分，眼里带着促狭的笑意：*\n“说了这么多，你该不会其实只是想让我多陪你一会儿吧？”` },
                { tag: "推进新场景", text: `*话音落下，周围渐渐安静下来。我看向窗外渐暗的天色，主动提议道：*\n“时间不早了，我们换个地方边走边聊吧。”` },
                { tag: "制造悬念", text: `*我若有所思地点了点头，忽然想起一件被忽略的关键小事，压低声音对${charName}说道：*\n“等等，你有没有发现……刚才好像有哪里不太对劲？”` }
            );
        }

        return { charName, lastQuote: lastQuote || (lastCharFloor ? lastCharFloor.preview : "暂无上文"), list };
    }

    // 调用酒馆原生 AI 接口现场生成 4 条剧情回复（如果酒馆当前连接了 API 则直接让 AI 写！）
    async function requestAiSmartSuggestions() {
        const ctx = getStContext();
        const info = inspectAndExtractChat(false);
        if (info.floors.length === 0) {
            showToast("当前还没有聊天记录哦");
            return;
        }

        const btn = doc.getElementById("ts-btn-ai-gen-sug");
        if (btn) btn.textContent = "正在分析上下文生成…";

        // 如果酒馆暴露了 generateQuietPrompt，则调用 AI 实时生成；否则使用秒出的情境感知引擎
        if (ctx && typeof ctx.generateQuietPrompt === "function") {
            try {
                const recentContext = info.floors.slice(-3).map((f) => `${f.name}: ${f.fullText}`).join("\n\n");
                const prompt = `请根据以下最新剧情，以玩家第一人称视角，提供4个不同推进方向（1.升温靠近 2.拉扯试探 3.日常接话 4.转折推进）的回复选项。每条回复包含简短动作描写与一句台词，严格按4行输出，每行一条，不要序号和多余解释：\n\n${recentContext}`;
                const rawRes = await ctx.generateQuietPrompt(prompt, false, false);
                const lines = String(rawRes || "").split(/\r?\n/).map((l) => l.replace(/^\d+[\.、\s]*/, "").trim()).filter((l) => l.length > 4);
                if (lines.length >= 2) {
                    const tags = ["AI推荐·方向A", "AI推荐·方向B", "AI推荐·方向C", "AI推荐·方向D"];
                    currentSuggestions = lines.slice(0, 4).map((txt, i) => ({ tag: tags[i] || "AI推荐", text: txt }));
                    renderSuggestionsListDOM(info.title, info.floors[info.floors.length - 1]?.preview || "");
                    if (btn) btn.textContent = "AI 重新换一批";
                    showToast("已根据当前剧情生成推荐回复");
                    return;
                }
            } catch (e) {}
        }

        // 情境感知秒出生成（随机轮换细腻变体）
        const built = buildContextualSmartReplies(info);
        currentSuggestions = built.list;
        renderSuggestionsListDOM(built.charName, built.lastQuote);
        if (btn) btn.textContent = "换一批灵感";
        showToast("已根据最新上下文更新 4 条推荐回复");
    }

    function renderSuggestionsListDOM(charName, lastQuote) {
        const ctxBox = doc.getElementById("ts-sug-context-preview");
        if (ctxBox) {
            ctxBox.textContent = `当前读取上文 (${charName})：「${lastQuote}…」`;
        }
        const listEl = doc.getElementById("ts-sug-cards-box");
        if (!listEl) return;

        listEl.innerHTML = currentSuggestions.map((item, idx) => `
            <div style="background:#FFFFFF;border:1px solid #EAECEF;border-radius:14px;padding:13px 14px;display:flex;flex-direction:column;gap:8px;">
                <div class="ts-row">
                    <span style="background:#F2F4F6;color:#333D4B;font-size:10px;font-weight:700;padding:2px 8px;border-radius:6px;">${item.tag.replace(/</g, "&lt;")}</span>
                    <div style="display:flex;gap:6px;">
                        <span class="ts-btn" data-sug-edit="${idx}" style="height:25px!important;padding:0 10px!important;font-size:10.5px!important;">填入修改</span>
                        <span class="ts-btn dark" data-sug-send="${idx}" style="height:25px!important;padding:0 10px!important;font-size:10.5px!important;">直接发送</span>
                    </div>
                </div>
                <div style="font-size:12.5px;line-height:1.65;color:#191F28;white-space:pre-wrap;">${item.text.replace(/</g, "&lt;")}</div>
            </div>
        `).join("");

        listEl.querySelectorAll("[data-sug-edit]").forEach((b) => {
            b.onclick = () => {
                const idx = Number(b.getAttribute("data-sug-edit"));
                const item = currentSuggestions[idx];
                if (!item) return;
                const footInp = doc.getElementById("ts-footer-inp");
                if (footInp) {
                    footInp.value = item.text.replace(/\n/g, " ");
                    footInp.focus();
                }
                const stTa = doc.getElementById("send_textarea");
                if (stTa) {
                    stTa.value = item.text;
                    stTa.dispatchEvent(new Event("input", { bubbles: true }));
                }
                showToast("已填入输入框，可修改后点发送");
            };
        });

        listEl.querySelectorAll("[data-sug-send]").forEach((b) => {
            b.onclick = () => {
                const idx = Number(b.getAttribute("data-sug-send"));
                const item = currentSuggestions[idx];
                if (!item) return;
                sendTextToTavernNow(item.text);
            };
        });
    }

    function sendTextToTavernNow(txt) {
        if (!txt || !txt.trim()) return;
        const stTa = doc.getElementById("send_textarea");
        const stBtn = doc.getElementById("send_but");
        if (stTa && stBtn) {
            stTa.value = txt.trim();
            stTa.dispatchEvent(new Event("input", { bubbles: true }));
            setTimeout(() => {
                stBtn.click();
                showToast("已发送回复，正在推进剧情…");
            }, 50);
        } else {
            showToast("请先打开一个角色的聊天界面");
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 👻 核心5：自动隐层管家 & 🛡️ IndexedDB 防丢备份引擎
    // ══════════════════════════════════════════════════════════════════════════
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
        if (isManual) showToast(`已隐藏前 ${cutoff} 层，保留最近 ${keepLast} 层可见`);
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
        const timeStr = `${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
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

    function downloadFloorsAsFile(title, floors, rawChat, format = "txt") {
        if (format === "json") {
            const blob = new Blob([JSON.stringify(rawChat || floors, null, 2)], { type: "application/json;charset=utf-8" });
            const a = doc.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `${title}_备份_${Date.now().toString().slice(-4)}.json`;
            a.click();
            showToast("已导出 JSON 备份");
            return;
        }
        const lines = [`《${title}》\n`];
        floors.forEach((f, idx) => {
            lines.push(`【${idx + 1} · ${f.name}】`);
            f.paragraphs.forEach((p) => lines.push(`　　${p}`));
            lines.push("");
        });
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const a = doc.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${title}_小说_${Date.now().toString().slice(-4)}.txt`;
        a.click();
        showToast("已导出 TXT 小说");
    }

    async function refreshBackupPaneDOM() {
        const listBox = doc.getElementById("ts-backup-list-box");
        if (!listBox) return;
        const snapshots = await getAllBackupSnapshots();

        if (snapshots.length === 0) {
            listBox.innerHTML = `<div style="text-align:center;padding:28px 12px;color:#8B95A1;font-size:11.5px;">暂无快照，点击上方【立即新建快照】即可保存</div>`;
            return;
        }

        listBox.innerHTML = snapshots.map((sn, idx) => `
            <div style="background:#FFFFFF;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;">
                <div class="ts-row">
                    <div style="display:flex;align-items:center;gap:6px;overflow:hidden;">
                        <span style="font-size:10px;font-weight:700;color:#8B95A1;">#${snapshots.length - idx}</span>
                        <span style="font-size:12.5px;font-weight:700;color:#191F28;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(sn.charName || "快照").replace(/</g, "&lt;")}</span>
                        <span style="font-size:10.5px;color:#8B95A1;flex-shrink:0;">${sn.floorCount}F · ${(sn.charCount || 0).toLocaleString()}字</span>
                    </div>
                    <span style="font-size:10px;color:#8B95A1;flex-shrink:0;">${sn.timeStr}</span>
                </div>
                <div class="ts-row" style="margin-top:2px;">
                    <span style="font-size:11px;color:#6B7684;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${(sn.lastPreview || "").replace(/</g, "&lt;")}…</span>
                    <div style="display:flex;gap:5px;flex-shrink:0;">
                        <span class="ts-btn" data-dl-snap="${sn.id}" style="height:24px!important;padding:0 9px!important;font-size:10px!important;">存TXT</span>
                        <span class="ts-btn dark" data-res-snap="${sn.id}" style="height:24px!important;padding:0 9px!important;font-size:10px!important;">恢复至酒馆</span>
                    </div>
                </div>
            </div>
        `).join("");

        listBox.querySelectorAll("[data-dl-snap]").forEach((b) => {
            b.onclick = () => {
                const sn = snapshots.find((x) => x.id === b.getAttribute("data-dl-snap"));
                if (sn) downloadFloorsAsFile(sn.charName, sn.cleanFloors || [], sn.rawChat, "txt");
            };
        });
        listBox.querySelectorAll("[data-res-snap]").forEach((b) => {
            b.onclick = () => {
                const sn = snapshots.find((x) => x.id === b.getAttribute("data-res-snap"));
                if (!sn || !confirm(`确定将《${sn.charName} (${sn.floorCount}层)》恢复至当前酒馆吗？`)) return;
                const ctx = getStContext();
                if (ctx && Array.isArray(ctx.chat) && Array.isArray(sn.rawChat) && sn.rawChat.length > 0) {
                    ctx.chat.length = 0;
                    sn.rawChat.forEach((m) => ctx.chat.push(JSON.parse(JSON.stringify(m))));
                    saveStChatNow();
                    if (typeof ctx.reloadCurrentChat === "function") { try { ctx.reloadCurrentChat(); } catch (e) {} }
                    showToast("已成功恢复至酒馆！");
                } else {
                    downloadFloorsAsFile(sn.charName, sn.cleanFloors || [], sn.rawChat, "txt");
                }
            };
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：一次性构建主框架 DOM（后续切换 Tab 或 AI 生成时绝不重建 DOM、0 闪屏！）
    // ══════════════════════════════════════════════════════════════════════════
    function applyStyleVars() {
        const cfg = loadCfg();
        overlay.style.setProperty("--ts-paper", cfg.novelPaper === "fog" ? "#F4F6F8" : "#FFFFFF");
        overlay.style.setProperty("--ts-fs", `${cfg.novelSize || 15.5}px`);
        overlay.style.setProperty(
            "--ts-ff",
            cfg.novelFont === "serif"
                ? `"Songti SC", "Noto Serif SC", "STSong", Georgia, serif`
                : `-apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif`
        );
    }

    function switchActiveTab(tabName) {
        const cfg = loadCfg();
        cfg.activeTab = tabName;
        saveCfg(cfg);

        overlay.querySelectorAll("[data-tstab]").forEach((t) => {
            t.classList.toggle("active", t.getAttribute("data-tstab") === tabName);
        });
        overlay.querySelectorAll(".ts-pane").forEach((p) => {
            p.classList.toggle("active", p.getAttribute("data-pane") === tabName);
        });

        if (tabName === "novel") {
            syncNovelDomIncrementally();
        } else if (tabName === "suggest") {
            const info = inspectAndExtractChat(false);
            const built = buildContextualSmartReplies(info);
            if (currentSuggestions.length === 0 || lastAnalyzedSnippet !== built.lastQuote) {
                lastAnalyzedSnippet = built.lastQuote;
                currentSuggestions = built.list;
            }
            renderSuggestionsListDOM(built.charName, built.lastQuote);
        } else if (tabName === "backup") {
            refreshBackupPaneDOM();
        }
    }

    function ensureOverlayBuiltOnce() {
        if (overlay.getAttribute("data-built") === "1") return;
        overlay.setAttribute("data-built", "1");

        const cfg = loadCfg();
        applyStyleVars();

        overlay.innerHTML = `
            <!-- 1. 顶部韩国 Toss 极简纯白导航栏 -->
            <div class="ts-header">
                <div class="ts-top-bar">
                    <div style="display:flex;align-items:baseline;gap:8px;">
                        <span style="font-size:15px;font-weight:800;letter-spacing:-0.3px;">ST Studio</span>
                        <span id="ts-header-stat" style="font-size:11px;font-weight:600;color:#8B95A1;">就绪</span>
                    </div>
                    <button type="button" class="ts-close-btn" id="ts-btn-close">${SVG.close}</button>
                </div>

                <div class="ts-tabs">
                    <div class="ts-tab" data-tstab="novel">小说连载</div>
                    <div class="ts-tab" data-tstab="suggest">推荐回复</div>
                    <div class="ts-tab" data-tstab="floors">自动隐层</div>
                    <div class="ts-tab" data-tstab="backup">防丢备份</div>
                </div>
            </div>

            <!-- 2. 四大常驻面板容器 (通过 CSS display 切换，永不闪屏重置) -->
            <div class="ts-viewport" id="ts-viewport">

                <!-- 面板 A：小说连载 -->
                <div class="ts-pane" data-pane="novel">
                    <div class="ts-card" style="padding:10px 14px!important;">
                        <div class="ts-row" style="flex-wrap:wrap;gap:6px;">
                            <div style="display:flex;gap:5px;">
                                <span class="ts-btn" id="ts-paper-toggle">切底色</span>
                                <span class="ts-btn" id="ts-font-toggle">宋/黑体</span>
                                <span class="ts-btn" id="ts-fs-dec">A-</span>
                                <span class="ts-btn" id="ts-fs-inc">A+</span>
                            </div>
                            <div style="display:flex;gap:5px;">
                                <span class="ts-btn" id="ts-seamless-toggle">楼层标</span>
                                <span class="ts-btn dark" id="ts-scroll-bot">去底部 ↓</span>
                            </div>
                        </div>
                    </div>
                    <div class="ts-novel-box" id="ts-novel-stream-box"></div>
                </div>

                <!-- 面板 B：⚡ 智能推荐回复 (读取当前上下文自动给 4 个推进选项) -->
                <div class="ts-pane" data-pane="suggest">
                    <div class="ts-card">
                        <div class="ts-row">
                            <div>
                                <div class="ts-title">智能读取剧情 · 推荐推进回复</div>
                                <div class="ts-sub" id="ts-sug-context-preview">正在读取最新楼层上下文…</div>
                            </div>
                            <span class="ts-btn dark" id="ts-btn-ai-gen-sug">${SVG.sparkle}<span>换一批灵感</span></span>
                        </div>
                    </div>
                    <div id="ts-sug-cards-box" style="display:flex;flex-direction:column;gap:8px;"></div>
                </div>

                <!-- 面板 C：👻 自动隐层管家 -->
                <div class="ts-pane" data-pane="floors">
                    <div class="ts-card">
                        <div class="ts-row">
                            <div>
                                <div class="ts-title">开启全自动隐藏旧楼层</div>
                                <div class="ts-sub">每次发消息或AI回复后，自动隐藏超出保留范围的旧楼层省 Token</div>
                            </div>
                            <div class="ts-switch ${cfg.autoHideEnabled ? "on" : ""}" id="ts-sw-autohide"></div>
                        </div>

                        <div class="ts-row">
                            <span class="ts-title">始终保留最近几层可见</span>
                            <input type="number" class="ts-inp" id="ts-inp-keep" value="${cfg.keepLastFloors}" min="1" max="500" style="width:72px!important;text-align:center;" />
                        </div>

                        <div class="ts-row">
                            <div>
                                <div class="ts-title">永远保护第 0 层 (开场白) 不隐藏</div>
                                <div class="ts-sub">跳过 0 号楼，防止卡掉开场设定</div>
                            </div>
                            <div class="ts-switch ${cfg.protectZeroFloor ? "on" : ""}" id="ts-sw-zero"></div>
                        </div>

                        <div style="display:flex;gap:8px;margin-top:2px;">
                            <span class="ts-btn" id="ts-unhide-all" style="flex:1;height:34px!important;">全部恢复可见</span>
                            <span class="ts-btn dark" id="ts-apply-hide" style="flex:1.2;height:34px!important;">立即执行一次隐藏</span>
                        </div>
                    </div>

                    <div class="ts-card">
                        <div class="ts-title">手动指定楼层区间隐藏 / 恢复</div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <input type="number" class="ts-inp" id="ts-rng-s" value="1" min="0" style="width:60px!important;text-align:center;" />
                            <span style="color:#8B95A1;font-size:11px;">至</span>
                            <input type="number" class="ts-inp" id="ts-rng-e" value="15" min="0" style="width:60px!important;text-align:center;" />
                            <span class="ts-btn dark" id="ts-rng-hide" style="flex:1;height:32px!important;">隐藏区间</span>
                            <span class="ts-btn" id="ts-rng-show" style="flex:1;height:32px!important;">恢复区间</span>
                        </div>
                    </div>
                </div>

                <!-- 面板 D：🛡️ 防丢备份保险箱 -->
                <div class="ts-pane" data-pane="backup">
                    <div class="ts-card">
                        <div class="ts-row">
                            <div>
                                <div class="ts-title">开启全自动防丢快照备份</div>
                                <div class="ts-sub">每次新消息生成后，自动将完整记录存入本地 IndexedDB 保险箱</div>
                            </div>
                            <div class="ts-switch ${cfg.autoBackupEnabled ? "on" : ""}" id="ts-sw-autobk"></div>
                        </div>
                        <div style="display:flex;gap:8px;margin-top:2px;">
                            <span class="ts-btn dark" id="ts-snap-now" style="flex:1.2;height:34px!important;">立即新建快照</span>
                            <span class="ts-btn" id="ts-exp-txt" style="flex:1;height:34px!important;">导出当前TXT</span>
                            <span class="ts-btn" id="ts-exp-json" style="flex:1;height:34px!important;">导出JSON</span>
                        </div>
                    </div>

                    <div class="ts-card">
                        <div class="ts-title">历史防丢快照列表</div>
                        <div id="ts-backup-list-box" style="display:flex;flex-direction:column;gap:8px;"></div>
                    </div>
                </div>

            </div>

            <!-- 3. 底部常驻实时发话输入栏 (永不随 AI 回复刷新重置！) -->
            <div class="ts-footer">
                <div class="ts-footer-bar">
                    <span id="ts-btn-quick-sug" style="font-size:11px;font-weight:700;color:#333D4B;cursor:pointer;white-space:nowrap;padding-right:8px;border-right:1px solid #D5DBE2;">帮我回</span>
                    <input type="text" class="ts-footer-inp" id="ts-footer-inp" placeholder="直接打字回复，或点左侧「帮我回」选推进词…" autocomplete="off" />
                    <button type="button" class="ts-close-btn" id="ts-footer-send" style="width:28px!important;height:28px!important;background:#191F28!important;color:#FFFFFF!important;">${SVG.send}</button>
                </div>
            </div>
        `;

        // 绑定顶栏与 Tab 切换
        doc.getElementById("ts-btn-close").onclick = () => overlay.classList.remove("open");
        overlay.querySelectorAll("[data-tstab]").forEach((t) => {
            t.onclick = () => switchActiveTab(t.getAttribute("data-tstab"));
        });

        // 绑定小说排版控制
        doc.getElementById("ts-paper-toggle").onclick = () => {
            const c = loadCfg(); c.novelPaper = c.novelPaper === "white" ? "fog" : "white"; saveCfg(c);
            applyStyleVars();
        };
        doc.getElementById("ts-font-toggle").onclick = () => {
            const c = loadCfg(); c.novelFont = c.novelFont === "serif" ? "sans" : "serif"; saveCfg(c);
            applyStyleVars();
        };
        doc.getElementById("ts-fs-dec").onclick = () => {
            const c = loadCfg(); c.novelSize = Math.max(12, (c.novelSize || 15.5) - 1); saveCfg(c);
            applyStyleVars();
        };
        doc.getElementById("ts-fs-inc").onclick = () => {
            const c = loadCfg(); c.novelSize = Math.min(24, (c.novelSize || 15.5) + 1); saveCfg(c);
            applyStyleVars();
        };
        doc.getElementById("ts-seamless-toggle").onclick = () => {
            const c = loadCfg(); c.novelSeamless = !c.novelSeamless; saveCfg(c);
            syncNovelDomIncrementally();
        };
        doc.getElementById("ts-scroll-bot").onclick = () => {
            const vp = doc.getElementById("ts-viewport");
            if (vp) vp.scrollTop = vp.scrollHeight;
        };

        // 绑定推荐回复按钮
        doc.getElementById("ts-btn-ai-gen-sug").onclick = requestAiSmartSuggestions;
        doc.getElementById("ts-btn-quick-sug").onclick = () => switchActiveTab("suggest");

        // 绑定自动隐层按钮
        doc.getElementById("ts-sw-autohide").onclick = (e) => {
            const c = loadCfg(); c.autoHideEnabled = !c.autoHideEnabled; saveCfg(c);
            e.currentTarget.classList.toggle("on", c.autoHideEnabled);
        };
        doc.getElementById("ts-sw-zero").onclick = (e) => {
            const c = loadCfg(); c.protectZeroFloor = !c.protectZeroFloor; saveCfg(c);
            e.currentTarget.classList.toggle("on", c.protectZeroFloor);
        };
        doc.getElementById("ts-inp-keep").onchange = (e) => {
            const c = loadCfg(); c.keepLastFloors = Math.max(1, parseInt(e.target.value, 10) || 20); saveCfg(c);
        };
        doc.getElementById("ts-unhide-all").onclick = () => {
            const info = inspectAndExtractChat(false);
            setCustomRangeHidden(0, info.totalFloors, false);
            syncNovelDomIncrementally();
        };
        doc.getElementById("ts-apply-hide").onclick = () => {
            const c = loadCfg();
            const k = parseInt(doc.getElementById("ts-inp-keep")?.value, 10);
            if (Number.isFinite(k) && k >= 1) { c.keepLastFloors = k; saveCfg(c); }
            runAutoHideFloors(true);
            syncNovelDomIncrementally();
        };
        doc.getElementById("ts-rng-hide").onclick = () => {
            const s = parseInt(doc.getElementById("ts-rng-s")?.value, 10) || 0;
            const e = parseInt(doc.getElementById("ts-rng-e")?.value, 10) || 0;
            setCustomRangeHidden(s, e, true);
            syncNovelDomIncrementally();
        };
        doc.getElementById("ts-rng-show").onclick = () => {
            const s = parseInt(doc.getElementById("ts-rng-s")?.value, 10) || 0;
            const e = parseInt(doc.getElementById("ts-rng-e")?.value, 10) || 0;
            setCustomRangeHidden(s, e, false);
            syncNovelDomIncrementally();
        };

        // 绑定备份面板按钮
        doc.getElementById("ts-sw-autobk").onclick = (e) => {
            const c = loadCfg(); c.autoBackupEnabled = !c.autoBackupEnabled; saveCfg(c);
            e.currentTarget.classList.toggle("on", c.autoBackupEnabled);
        };
        doc.getElementById("ts-snap-now").onclick = async () => {
            const sn = await saveChatSnapshotToVault("手动备份");
            if (sn) { showToast(`已保存快照：${sn.charName} (${sn.floorCount}F)`); refreshBackupPaneDOM(); }
            else showToast("暂无聊天记录可备份");
        };
        doc.getElementById("ts-exp-txt").onclick = () => {
            const full = inspectAndExtractChat(true);
            downloadFloorsAsFile(full.title, full.floors, full.rawChatClone, "txt");
        };
        doc.getElementById("ts-exp-json").onclick = () => {
            const full = inspectAndExtractChat(true);
            downloadFloorsAsFile(full.title, full.floors, full.rawChatClone, "json");
        };

        // 绑定底部发送框
        const footInp = doc.getElementById("ts-footer-inp");
        const doFootSend = () => {
            if (!footInp || !footInp.value.trim()) return;
            const val = footInp.value.trim();
            footInp.value = "";
            sendTextToTavernNow(val);
        };
        doc.getElementById("ts-footer-send").onclick = doFootSend;
        footInp.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") { e.preventDefault(); doFootSend(); footInp.blur(); }
        });
    }

    function openStudioModal() {
        ensureOverlayBuiltOnce();
        overlay.classList.add("open");
        switchActiveTab(loadCfg().activeTab || "novel");
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ⚪ 核心7：36×36px 纯白微晶圆形悬浮球 (全屏自由拖拽) + 后台静默同步
    // ══════════════════════════════════════════════════════════════════════════
    let idleOrbTimer = null;
    function kickOrbActive() {
        orbEl.classList.remove("idle");
        if (idleOrbTimer) clearTimeout(idleOrbTimer);
        idleOrbTimer = setTimeout(() => orbEl.classList.add("idle"), 3000);
    }

    function initDraggableCircularOrb() {
        const cfg = loadCfg();
        orbEl.innerHTML = SVG.orbIcon;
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
                openStudioModal();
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
                icoBox.innerHTML = SVG.orbIcon.replace('width="17"', 'width="24"').replace('height="17"', 'height="24"');
            }
            tile.onclick = (e) => {
                e.stopImmediatePropagation();
                e.preventDefault();
                openStudioModal();
            };
            sample.parentElement.appendChild(tile);
        }
    }

    let lastFloorCount = -1;
    initDraggableCircularOrb();
    mountDesktopIcon();

    // 后台巡检：只做局部增量节点同步，绝不触发整页重绘闪屏！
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
        }

        // 如果当前打开着小说面板，静默增量更新最后一层的流式文字（0 闪屏！）
        if (overlay.classList.contains("open") && loadCfg().activeTab === "novel") {
            syncNovelDomIncrementally();
        }
    }, 900);
})();
