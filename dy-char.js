// ==========================================================================
// 🎵 【Git 模块 / 酒馆助手通用：1:1 暗黑抖音主页版 AI 角色列表 (apps/app-2.js)】
// 修复：1.圆头像100%实时同步当前正在聊天的 Char 头像与名字 2.支持「作品 0」与「喜欢」切换 3.长按拖拽角色卡排序 4.点击文字/背景可直接修改保存
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const CFG_KEY = "dy_char_list_cfg_v2";
    const ORDER_KEY = "dy_char_custom_order_v1";

    function loadCfg() {
        const def = {
            banner: "",           // 背景图链接或本地上传图（留空默认纯白渐变）
            customName: "",       // 留空 "" 则自动显示当前聊天的 AI (Char) 名字！
            id: "抖音号：Bu7la",
            likes: "33.0万",
            following: "6",
            followers: "1299",
            relation: "他(她)关注了你",
            bio: "那就再见",
            activeTab: "likes"    // 'works' (作品 0) | 'likes' (喜欢=全部角色卡)
        };
        try { return Object.assign(def, JSON.parse(localStorage.getItem(CFG_KEY) || "{}")); } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {}
    }

    // 清理旧节点（包含之前测试版本的残留）
    [
        "dy-char-list-style", "dy-profile-header", "dy-empty-works",
        "st-dy1-css", "st-dy1-overlay", "st-dy1-fab", "st-dy1-detail",
        "st-dy-native-css", "st-dy-native-header", "st-dy-works-box"
    ].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    // 1. 注入 1:1 暗黑抖音角色列表 + 详情页美化 CSS
    const style = doc.createElement("style");
    style.id = "dy-char-list-style";
    style.textContent = `
        /* ====== 面板整体 ====== */
        #right-nav-panel {
            background: #121212 !important;
            background-color: #121212 !important;
            padding: 0 !important;
            border: none !important;
            overflow: hidden !important;
        }
        #rm_characters_block {
            display: block !important;
            height: 100% !important;
            max-height: 100% !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #121212 !important;
            -webkit-overflow-scrolling: touch !important;
        }

        /* 默认隐藏原版顶部工具栏（点右上角🔍可切换） */
        #right-nav-panel:not(.dy-show-tools) #rm_characters_block > *:not(#rm_print_characters_block):not(#dy-profile-header):not(#dy-empty-works),
        #right-nav-panel:not(.dy-show-tools) .right_menu_button:not(.dy-keep) {
            display: none !important;
        }
        #right-nav-panel.dy-show-tools #rm_characters_block > *:not(#rm_print_characters_block):not(#dy-profile-header):not(#dy-empty-works) {
            background: #1c1c1e !important;
            color: #fff !important;
            padding: 6px 10px !important;
        }

        /* ====== 抖音主页头部 ====== */
        #dy-profile-header,
        #dy-profile-header * {
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif !important;
        }
        #dy-profile-header {
            width: 100% !important;
            background: #121212 !important;
            color: #ffffff !important;
            display: block !important;
            margin: 0 !important;
            padding: 0 !important;
            user-select: none !important;
        }
        #dy-profile-header .dy-banner-wrap {
            position: relative !important;
            background-color: #ffffff !important;
            background-position: center !important;
            background-size: cover !important;
            background-repeat: no-repeat !important;
            padding: 14px 14px 18px !important;
            overflow: hidden !important;
        }
        #dy-profile-header .dy-banner-wrap::after {
            content: '' !important;
            position: absolute !important;
            inset: 0 !important;
            background: linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.52) 100%) !important;
            pointer-events: none !important;
            z-index: 0 !important;
        }
        #dy-profile-header .dy-banner-wrap > * {
            position: relative !important;
            z-index: 1 !important;
        }
        #dy-profile-header .dy-topbar {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            margin-bottom: 22px !important;
            background: transparent !important;
        }
        #dy-profile-header .dy-topbar-right {
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            background: transparent !important;
        }
        #dy-profile-header .dy-icon-btn {
            height: 30px !important;
            min-width: 30px !important;
            padding: 0 10px !important;
            border-radius: 999px !important;
            background: rgba(0, 0, 0, 0.36) !important;
            backdrop-filter: blur(6px) !important;
            color: #ffffff !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 4px !important;
            cursor: pointer !important;
            border: none !important;
        }
        #dy-profile-header .dy-icon-btn.round {
            width: 30px !important;
            padding: 0 !important;
        }
        #dy-profile-header .dy-user-row {
            display: flex !important;
            align-items: center !important;
            gap: 14px !important;
            background: transparent !important;
        }
        #dy-profile-header .dy-avatar {
            width: 74px !important;
            height: 74px !important;
            border-radius: 50% !important;
            border: 2px solid #ffffff !important;
            object-fit: cover !important;
            flex-shrink: 0 !important;
            background: #2c2c2e !important;
            margin: 0 !important;
            box-shadow: 0 2px 8px rgba(0,0,0,0.25) !important;
        }
        #dy-profile-header .dy-name {
            font-size: 20px !important;
            font-weight: 700 !important;
            line-height: 1.25 !important;
            color: #ffffff !important;
            text-shadow: 0 1px 3px rgba(0,0,0,0.35) !important;
            background: transparent !important;
            cursor: pointer !important;
        }
        #dy-profile-header .dy-id {
            font-size: 11px !important;
            color: rgba(255, 255, 255, 0.85) !important;
            margin-top: 4px !important;
            text-shadow: 0 1px 2px rgba(0,0,0,0.3) !important;
            background: transparent !important;
            cursor: pointer !important;
        }

        /* 黑色信息区 */
        #dy-profile-header .dy-body {
            padding: 14px 14px 0 !important;
            background: #121212 !important;
        }
        #dy-profile-header .dy-stats {
            display: flex !important;
            gap: 16px !important;
            font-size: 12px !important;
            color: #8a8a8e !important;
            margin-bottom: 10px !important;
            background: transparent !important;
            cursor: pointer !important;
        }
        #dy-profile-header .dy-stats span {
            color: #8a8a8e !important;
            background: transparent !important;
        }
        #dy-profile-header .dy-stats b {
            color: #ffffff !important;
            font-size: 16px !important;
            font-weight: 700 !important;
            margin-right: 3px !important;
        }
        #dy-profile-header .dy-relation {
            display: flex !important;
            align-items: center !important;
            gap: 5px !important;
            font-size: 12px !important;
            color: #c7c7cc !important;
            margin-bottom: 5px !important;
            background: transparent !important;
            cursor: pointer !important;
        }
        #dy-profile-header .dy-bio {
            font-size: 13px !important;
            color: #f2f2f7 !important;
            margin-bottom: 14px !important;
            background: transparent !important;
            white-space: pre-wrap !important;
            cursor: pointer !important;
        }
        #dy-profile-header .dy-btns {
            display: flex !important;
            gap: 8px !important;
            margin-bottom: 14px !important;
            background: transparent !important;
        }
        #dy-profile-header .dy-btn {
            flex: 1 !important;
            height: 36px !important;
            background: #2b2b2e !important;
            color: #ffffff !important;
            border-radius: 6px !important;
            font-size: 13px !important;
            font-weight: 600 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 5px !important;
            cursor: pointer !important;
            border: none !important;
        }
        #dy-profile-header .dy-tabs {
            display: flex !important;
            border-bottom: 1px solid #222224 !important;
            background: #121212 !important;
        }
        #dy-profile-header .dy-tab {
            flex: 1 !important;
            text-align: center !important;
            padding: 10px 0 !important;
            font-size: 14px !important;
            color: #8a8a8e !important;
            position: relative !important;
            background: transparent !important;
            cursor: pointer !important;
        }
        #dy-profile-header .dy-tab.active {
            color: #ffffff !important;
            font-weight: 600 !important;
        }
        #dy-profile-header .dy-tab.active::after {
            content: '' !important;
            position: absolute !important;
            bottom: 0 !important;
            left: 0 !important;
            width: 100% !important;
            height: 2px !important;
            background: #face15 !important;
        }
        #dy-profile-header .dy-subtabs {
            display: flex !important;
            gap: 8px !important;
            padding: 10px 14px !important;
            background: #121212 !important;
        }
        #dy-profile-header .dy-subtab {
            background: #252527 !important;
            color: #8a8a8e !important;
            font-size: 12px !important;
            padding: 5px 12px !important;
            border-radius: 4px !important;
            cursor: pointer !important;
        }
        #dy-profile-header .dy-subtab.active {
            color: #ffffff !important;
            font-weight: 500 !important;
        }

        /* ====== 三列卡片网格 + 拖拽态 ====== */
        #rm_print_characters_block {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 2px !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            padding: 0 0 60px 0 !important;
            margin: 0 !important;
            background: #121212 !important;
        }
        #right-nav-panel.dy-tab-works #rm_print_characters_block,
        #right-nav-panel.dy-tab-works #dy-profile-header .dy-subtabs {
            display: none !important;
        }
        #dy-empty-works {
            display: none;
            padding: 56px 20px !important;
            text-align: center !important;
            color: #6e6e73 !important;
            font-size: 13px !important;
            background: #121212 !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif !important;
        }
        #right-nav-panel.dy-tab-works #dy-empty-works {
            display: block !important;
        }

        #rm_print_characters_block .character_select,
        #rm_print_characters_block .group_select,
        #rm_print_characters_block .bogus_folder_select {
            position: relative !important;
            display: block !important;
            width: 100% !important;
            height: 0 !important;
            min-height: 0 !important;
            max-height: none !important;
            padding: 0 0 133.33% 0 !important;
            margin: 0 !important;
            border-radius: 0 !important;
            border: none !important;
            overflow: hidden !important;
            background: #1c1c1e !important;
            box-shadow: none !important;
            user-select: none !important;
            -webkit-user-select: none !important;
            transition: transform 0.15s ease, opacity 0.15s ease !important;
        }
        #rm_print_characters_block .dy-dragging {
            transform: scale(1.06) !important;
            opacity: 0.85 !important;
            z-index: 99 !important;
            outline: 2px solid #face15 !important;
            outline-offset: -2px !important;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.7) !important;
        }
        #rm_print_characters_block .avatar {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            height: 100% !important;
            max-width: none !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border-radius: 0 !important;
            border: none !important;
            z-index: 1 !important;
            pointer-events: none !important;
        }
        #rm_print_characters_block .avatar img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            border-radius: 0 !important;
            display: block !important;
            pointer-events: none !important;
        }
        #rm_print_characters_block .character_select::after,
        #rm_print_characters_block .group_select::after {
            content: '' !important;
            position: absolute !important;
            top: 6px !important;
            right: 6px !important;
            width: 15px !important;
            height: 15px !important;
            z-index: 3 !important;
            pointer-events: none !important;
            background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Crect x='3' y='3' width='13' height='13' rx='2.5' fill='white'/%3E%3Cpath d='M19 8v9.5a2.5 2.5 0 0 1-2.5 2.5H8' stroke='white' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat center/contain !important;
            filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5)) !important;
        }
        #rm_print_characters_block .tags,
        #rm_print_characters_block .ch_fav_icon,
        #rm_print_characters_block .ch_description,
        #rm_print_characters_block .character_select_container > *:not(.ch_name) {
            display: none !important;
        }
        #rm_print_characters_block .character_select_container {
            position: absolute !important;
            inset: 0 !important;
            z-index: 2 !important;
            display: flex !important;
            align-items: flex-end !important;
            background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, transparent 42%) !important;
            padding: 6px !important;
            margin: 0 !important;
            pointer-events: none !important;
        }
        #rm_print_characters_block .ch_name {
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
            color: #ffffff !important;
            font-size: 11px !important;
            font-weight: 500 !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            max-width: 100% !important;
            background: transparent !important;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
        }
        #rm_print_characters_block .ch_name::before {
            content: '' !important;
            display: inline-block !important;
            width: 13px !important;
            height: 13px !important;
            flex-shrink: 0 !important;
            background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z'/%3E%3C/svg%3E") no-repeat center/contain !important;
        }

        /* ====== 点进角色后的详情/编辑页美化 ====== */
        #rm_ch_create_block {
            background: #121212 !important;
            color: #f2f2f7 !important;
            padding: 14px !important;
            height: 100% !important;
            overflow-y: auto !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif !important;
        }
        #rm_ch_create_block h3,
        #rm_ch_create_block h4,
        #rm_ch_create_block label,
        #rm_ch_create_block span {
            color: #e5e5ea !important;
        }
        #rm_ch_create_block input[type="text"],
        #rm_ch_create_block textarea,
        #rm_ch_create_block select {
            background: #1c1c1e !important;
            color: #ffffff !important;
            border: 1px solid #2c2c2e !important;
            border-radius: 10px !important;
            padding: 10px 12px !important;
            font-size: 13px !important;
            box-shadow: none !important;
        }
        #rm_ch_create_block input[type="text"]:focus,
        #rm_ch_create_block textarea:focus {
            border-color: #face15 !important;
            outline: none !important;
        }
        #rm_ch_create_block .menu_button {
            background: #2b2b2e !important;
            color: #ffffff !important;
            border: none !important;
            border-radius: 8px !important;
            padding: 6px 10px !important;
        }
        #rm_ch_create_block #avatar_load_preview {
            border-radius: 16px !important;
            border: 2px solid #2c2c2e !important;
            object-fit: cover !important;
            box-shadow: 0 4px 16px rgba(0,0,0,0.45) !important;
        }
    `;
    doc.head.appendChild(style);

    // ══════════════════════════════════════════════════════════════════════════
    // 🎯 核心修复：精准读取「当前正在聊天的 AI 角色 (Char)」的头像与名字！
    // ══════════════════════════════════════════════════════════════════════════
    function getCurrentCharAvatar() {
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (ctx && ctx.characterId !== undefined && ctx.characters?.[ctx.characterId]?.avatar) {
                return `/characters/${encodeURIComponent(ctx.characters[ctx.characterId].avatar)}`;
            }
        } catch (e) {}

        const fallbacks = [
            doc.querySelector('#avatar_load_preview')?.src,
            doc.querySelector('#chat .mes[is_user="false"]:last-of-type .avatar img')?.src,
            doc.querySelector('.mes[is_user="false"] .avatar img')?.src,
            doc.querySelector('#rm_print_characters_block .character_select.selected .avatar img')?.src,
            doc.querySelector('#rm_print_characters_block .character_select .avatar img')?.src
        ];
        return fallbacks.find((s) => s && !s.includes("default-user") && !s.includes("img/ai4.png")) || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg";
    }

    function getCurrentCharName() {
        const cfg = loadCfg();
        if (cfg.customName) return cfg.customName;
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (ctx?.name2) return ctx.name2;
            if (ctx && ctx.characterId !== undefined && ctx.characters?.[ctx.characterId]?.name) {
                return ctx.characters[ctx.characterId].name;
            }
        } catch (e) {}
        return (
            doc.querySelector('#character_name_pole')?.value?.trim() ||
            doc.querySelector('#chat .mes[is_user="false"]:last-of-type .ch_name')?.textContent?.trim() ||
            "Saturate_"
        );
    }

    // 实时同步圆头像、角色名与角色卡数量
    function syncHeaderInfo() {
        const cfg = loadCfg();
        const avatarEl = doc.getElementById("dy-current-avatar");
        const nameEl = doc.getElementById("dy-current-name");
        const bannerEl = doc.getElementById("dy-banner-box");
        const list = doc.getElementById("rm_print_characters_block");

        if (avatarEl) {
            const src = getCurrentCharAvatar();
            if (src && avatarEl.getAttribute("src") !== src) avatarEl.src = src;
        }
        if (nameEl) {
            const n = getCurrentCharName();
            if (nameEl.textContent !== n) nameEl.textContent = n;
        }
        if (bannerEl) {
            bannerEl.style.backgroundImage = cfg.banner ? `url("${cfg.banner.replace(/"/g, "")}")` : "none";
        }
        if (list) {
            const count = list.querySelectorAll(".character_select, .group_select").length;
            const c1 = doc.getElementById("dy-count-main");
            const c2 = doc.getElementById("dy-count-sub");
            if (c1) c1.textContent = `喜欢 ${count}`;
            if (c2) c2.textContent = `点赞 ${count}`;
        }
    }

    // 角色卡片排序：读取与保存
    function getCardKey(el) {
        return el.getAttribute("chid") || el.getAttribute("grid") || el.querySelector(".ch_name")?.textContent?.trim() || "";
    }
    function saveOrder(list) {
        const keys = [...list.querySelectorAll(".character_select, .group_select")].map(getCardKey).filter(Boolean);
        localStorage.setItem(ORDER_KEY, JSON.stringify(keys));
    }
    function applySavedOrder(list) {
        let saved;
        try { saved = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]"); } catch { return; }
        if (!saved.length) return;
        const cards = [...list.querySelectorAll(".character_select, .group_select")];
        const map = new Map(cards.map((c) => [getCardKey(c), c]));
        let changed = false;
        saved.forEach((k) => {
            const node = map.get(k);
            if (node) { list.appendChild(node); changed = true; }
        });
        if (changed) {
            cards.forEach((c) => { if (!saved.includes(getCardKey(c))) list.appendChild(c); });
        }
    }

    // 长按拖拽换位
    function bindDragReorder(list) {
        if (list.dataset.dyDragBound) return;
        list.dataset.dyDragBound = "1";

        let pressTimer = null, draggingEl = null, startX = 0, startY = 0, suppressClick = false;

        function startDrag(card) {
            draggingEl = card;
            draggingEl.classList.add("dy-dragging");
            suppressClick = true;
            if (navigator.vibrate) navigator.vibrate(15);
        }
        function endDrag() {
            clearTimeout(pressTimer);
            if (draggingEl) {
                draggingEl.classList.remove("dy-dragging");
                saveOrder(list);
                draggingEl = null;
                setTimeout(() => { suppressClick = false; }, 120);
            }
        }

        list.addEventListener("pointerdown", (e) => {
            const card = e.target.closest(".character_select, .group_select");
            if (!card) return;
            startX = e.clientX; startY = e.clientY;
            clearTimeout(pressTimer);
            pressTimer = setTimeout(() => startDrag(card), 320);
        });

        list.addEventListener("pointermove", (e) => {
            if (!draggingEl) {
                if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) clearTimeout(pressTimer);
                return;
            }
            e.preventDefault();
            const target = doc.elementFromPoint(e.clientX, e.clientY)?.closest(".character_select, .group_select");
            if (target && target !== draggingEl && target.parentNode === list) {
                const cards = [...list.children];
                if (cards.indexOf(draggingEl) < cards.indexOf(target)) list.insertBefore(draggingEl, target.nextSibling);
                else list.insertBefore(draggingEl, target);
            }
        }, { passive: false });

        doc.addEventListener("pointerup", endDrag);
        doc.addEventListener("pointercancel", endDrag);
        list.addEventListener("click", (e) => {
            if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
        }, true);
    }

    // 2. 插入抖音头部与「作品 0」空状态容器
    function injectHeader() {
        const list = doc.getElementById("rm_print_characters_block");
        const panel = doc.getElementById("right-nav-panel");
        if (!list || !panel) return;

        const cfg = loadCfg();
        panel.classList.toggle("dy-tab-works", cfg.activeTab === "works");

        if (!doc.getElementById("dy-profile-header")) {
            const header = doc.createElement("div");
            header.id = "dy-profile-header";
            header.innerHTML = `
                <div class="dy-banner-wrap" id="dy-banner-box">
                    <div class="dy-topbar">
                        <div class="dy-icon-btn round" id="dy-back-btn" title="收起面板">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                        </div>
                        <div class="dy-topbar-right">
                            <div class="dy-icon-btn" id="dy-bg-btn" title="点击更换背景图">求更新</div>
                            <div class="dy-icon-btn round" id="dy-search-toggle" title="展开/隐藏原版搜索与导卡栏">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            </div>
                            <div class="dy-icon-btn round" id="dy-more-btn" title="展开原版工具栏">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
                            </div>
                        </div>
                    </div>
                    <div class="dy-user-row">
                        <img class="dy-avatar" id="dy-current-avatar" src="${getCurrentCharAvatar()}" alt="">
                        <div>
                            <div class="dy-name" id="dy-current-name" title="点击可自定义显示名（留空则自动跟随当前Char）">${getCurrentCharName()}</div>
                            <div class="dy-id" id="dy-id-txt" title="点击修改抖音号">${cfg.id}</div>
                        </div>
                    </div>
                </div>
                <div class="dy-body">
                    <div class="dy-stats" id="dy-stats-row" title="点击修改获赞/关注/粉丝数">
                        <span><b id="dy-st-likes">${cfg.likes}</b>获赞</span>
                        <span><b id="dy-st-flw">${cfg.following}</b>关注</span>
                        <span><b id="dy-st-fans">${cfg.followers}</b>粉丝</span>
                    </div>
                    <div class="dy-relation" id="dy-rel-txt">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#c7c7cc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        <span>${cfg.relation}</span>
                    </div>
                    <div class="dy-bio" id="dy-bio-txt" title="点击修改签名">${cfg.bio}</div>
                    <div class="dy-btns">
                        <div class="dy-btn">互相关注 ⌄</div>
                        <div class="dy-btn" id="dy-msg-btn">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="white"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                            <span>发私信</span>
                        </div>
                    </div>
                </div>
                <div class="dy-tabs">
                    <div class="dy-tab ${cfg.activeTab === "works" ? "active" : ""}" data-dytab="works">作品 0</div>
                    <div class="dy-tab ${cfg.activeTab === "likes" ? "active" : ""}" data-dytab="likes" id="dy-count-main">喜欢</div>
                </div>
                <div class="dy-subtabs">
                    <div class="dy-subtab active" id="dy-count-sub">点赞</div>
                    <div class="dy-subtab">推荐 4</div>
                </div>
            `;
            list.parentNode.insertBefore(header, list);

            // 创建「作品 0」空状态提示块
            let emptyWorks = doc.getElementById("dy-empty-works");
            if (!emptyWorks) {
                emptyWorks = doc.createElement("div");
                emptyWorks.id = "dy-empty-works";
                emptyWorks.textContent = "暂时还没有发布过作品哦 ~";
                list.parentNode.insertBefore(emptyWorks, list);
            }

            // 绑定按钮事件
            const toggleTools = () => doc.getElementById("right-nav-panel")?.classList.toggle("dy-show-tools");
            doc.getElementById("dy-search-toggle")?.addEventListener("click", toggleTools);
            doc.getElementById("dy-more-btn")?.addEventListener("click", toggleTools);
            doc.getElementById("dy-back-btn")?.addEventListener("click", () => doc.getElementById("rightNavDrawerIcon")?.click());
            doc.getElementById("dy-msg-btn")?.addEventListener("click", () => doc.getElementById("rightNavDrawerIcon")?.click());

            // 切换「作品 0」与「喜欢」
            header.querySelectorAll("[data-dytab]").forEach((t) => {
                t.onclick = () => {
                    const c = loadCfg();
                    c.activeTab = t.getAttribute("data-dytab");
                    saveCfg(c);
                    header.querySelectorAll("[data-dytab]").forEach((el) => el.classList.toggle("active", el === t));
                    panel.classList.toggle("dy-tab-works", c.activeTab === "works");
                };
            });

            // 点击直接编辑背景、签名、名字、获赞数据
            doc.getElementById("dy-bg-btn").onclick = () => {
                const c = loadCfg();
                const url = prompt("粘贴顶部背景图链接（留空则恢复默认纯白渐变）：", c.banner || "");
                if (url !== null) { c.banner = url.trim(); saveCfg(c); syncHeaderInfo(); }
            };
            doc.getElementById("dy-current-name").onclick = () => {
                const c = loadCfg();
                const n = prompt("自定义显示名字（直接清空保存则自动显示当前聊天 Char 的名字！）：", c.customName || "");
                if (n !== null) { c.customName = n.trim(); saveCfg(c); syncHeaderInfo(); }
            };
            doc.getElementById("dy-id-txt").onclick = () => {
                const c = loadCfg();
                const v = prompt("修改抖音号：", c.id);
                if (v !== null) { c.id = v.trim(); saveCfg(c); doc.getElementById("dy-id-txt").textContent = c.id; }
            };
            doc.getElementById("dy-bio-txt").onclick = () => {
                const c = loadCfg();
                const v = prompt("修改个人签名：", c.bio);
                if (v !== null) { c.bio = v; saveCfg(c); doc.getElementById("dy-bio-txt").textContent = c.bio; }
            };
            doc.getElementById("dy-stats-row").onclick = () => {
                const c = loadCfg();
                const l = prompt("修改获赞数：", c.likes);
                const f1 = prompt("修改关注数：", c.following);
                const f2 = prompt("修改粉丝数：", c.followers);
                if (l !== null) c.likes = l.trim();
                if (f1 !== null) c.following = f1.trim();
                if (f2 !== null) c.followers = f2.trim();
                saveCfg(c);
                doc.getElementById("dy-st-likes").textContent = c.likes;
                doc.getElementById("dy-st-flw").textContent = c.following;
                doc.getElementById("dy-st-fans").textContent = c.followers;
            };
        }

        bindDragReorder(list);
        applySavedOrder(list);
        syncHeaderInfo();
    }

    // 3. 强力守护：同时使用 MutationObserver + 定时巡检，确保任何时候切角色或打开列表都 100% 同步生效！
    injectHeader();
    const observer = new MutationObserver(() => {
        injectHeader();
        syncHeaderInfo();
    });
    observer.observe(doc.body, { childList: true, subtree: true });
    setInterval(() => {
        injectHeader();
        syncHeaderInfo();
    }, 600);
})();
