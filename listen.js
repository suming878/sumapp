// ==========================================================================
// 🎧👑 【Sumoul App 独立高定模块：v4.0原版歌单导入 + 6路VIP解锁 + 秒响应联机修复版 (v4.6)】
// 修复重点：1.彻底解决「加入好友/创建房间」点不动、没提示的问题！点击立刻显示实时连接状态条！
//           2.更换国内极速 CDN 加载联机引擎 + 内置腾讯/小米 STUN 跨网穿透节点，WiFi与手机流量秒连！
//           3.100% 保留你测试成功的 v4.0 网易云歌单导入与 6 路 VIP 音源解锁逻辑！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try {
        if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; }
    } catch (e) {}

    const STORE_KEY = "st_sumoul_netease_listen_v4";
    const PEER_PREFIX = "sumoul-lt46-room-";

    // 清理旧节点与旧播放器
    if (win.__smtListenAudio) {
        try { win.__smtListenAudio.pause(); win.__smtListenAudio.remove(); } catch (e) {}
    }
    if (win.__smtPeerObj) {
        try { win.__smtPeerObj.destroy(); } catch (e) {}
    }
    ["st-lt-css", "st-lt-overlay", "st-lt-mini-island", "st-lt-real-audio", "ab-app-listen"].forEach((id) => {
        try { doc.getElementById(id)?.remove(); } catch (e) {}
    });

    const ICO = {
        min: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
        netease: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 4.5l14 7.5-14 7.5V4.5z"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>`,
        prev: `<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M19 5l-10 7 10 7V5zM5 5h2v14H5V5z"/></svg>`,
        next: `<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M5 5l10 7-10 7V5zm12 0h2v14h-2V5z"/></svg>`,
        list: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
        folder: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.5" y2="16.5"/></svg>`,
        link: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`
    };

    // 核心修复：多源极速加载 PeerJS（优先国内高速 CDN，启动时就提前预加载，点按钮 0 延迟！）
    function ensurePeerJsLoaded() {
        if (win.Peer) return Promise.resolve(win.Peer);
        const cdns = [
            "https://lf26-cdn-tos.bytecdntp.com/cdn/expire-1-M/peerjs/1.3.2/peerjs.min.js",
            "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
            "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"
        ];
        return new Promise((resolve, reject) => {
            let idx = 0;
            function tryNext() {
                if (win.Peer) return resolve(win.Peer);
                if (idx >= cdns.length) return reject(new Error("网络联机库加载超时，请刷新重试"));
                const sc = doc.createElement("script");
                sc.src = cdns[idx++];
                sc.onload = () => win.Peer ? resolve(win.Peer) : tryNext();
                sc.onerror = tryNext;
                doc.head.appendChild(sc);
            }
            tryNext();
        });
    }
    // 脚本一启动立刻在后台静默预热联机组件
    ensurePeerJsLoaded().catch(() => {});

    const DEFAULT_TRACKS = [
        {
            id: "186016",
            title: "晴天",
            artist: "周杰伦",
            cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
            url: "https://music.163.com/song/media/outer/url?id=186016.mp3"
        },
        {
            id: "lofi_1",
            title: "Seoul Midnight Tape",
            artist: "Analog Lofi",
            cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3"
        },
        {
            id: "lofi_2",
            title: "Hannam-dong Coffee",
            artist: "Acoustic Duo",
            cover: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
            url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946b0939c8.mp3"
        }
    ];

    function loadCfg() {
        const def = {
            neteaseUid: "",
            vipCookie: "",
            neteaseUser: null,
            roomCode: "0520",
            curIdx: 0,
            activeDrawer: "room", // 默认展开联机抽屉方便直接点！
            playlist: DEFAULT_TRACKS
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (!Array.isArray(s.playlist) || !s.playlist.length) s.playlist = DEFAULT_TRACKS;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }
    function saveCfg(c) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) {}
    }

    function getMyProfile() {
        const cfg = loadCfg();
        if (cfg.neteaseUser?.nickname) {
            return { name: cfg.neteaseUser.nickname, ava: cfg.neteaseUser.avatarUrl };
        }
        let name = "我", ava = "https://i.postimg.cc/rydS6NvG/IMG-3866.jpg";
        try {
            const ctx = win.SillyTavern?.getContext?.();
            if (ctx?.name1) name = ctx.name1;
            const uImg = doc.querySelector("#user_avatar_block .avatar.selected img, #your_avatar_button img");
            if (uImg?.src && uImg.src.startsWith("http")) ava = uImg.src;
        } catch (e) {}
        return { name, ava };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🎨 Apple Music 纯白留白高定 CSS（增强按钮点击回弹反馈）
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-lt-css";
    st.textContent = `
        @keyframes lt4Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes lt4Bar { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }

        #st-lt-mini-island {
            position: fixed !important; left: 14px !important; top: 68px !important; z-index: 2147483644 !important;
            background: rgba(255, 255, 255, 0.94) !important;
            backdrop-filter: blur(20px) saturate(180%) !important; -webkit-backdrop-filter: blur(20px) saturate(180%) !important;
            border: 1px solid rgba(0, 0, 0, 0.06) !important; border-radius: 999px !important;
            padding: 5px 13px 5px 6px !important; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08) !important;
            display: inline-flex !important; align-items: center !important; gap: 9px !important;
            cursor: pointer !important; user-select: none !important; touch-action: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif !important;
        }
        #st-lt-mini-island .lt4-mini-cov {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            box-shadow: 0 2px 6px rgba(0,0,0,0.12) !important;
        }
        #st-lt-mini-island.playing .lt4-mini-cov { animation: lt4Spin 12s linear infinite !important; }

        #st-lt-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            background: rgba(10, 10, 14, 0.36) !important;
            backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(18px) !important;
            display: none; align-items: center !important; justify-content: center !important; padding: 16px !important;
            box-sizing: border-box !important;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Apple SD Gothic Neo", "PingFang SC", sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
        }
        #st-lt-overlay.open { display: flex !important; }

        #st-lt-overlay .lt4-card {
            width: 100% !important; max-width: 386px !important; max-height: 90vh !important;
            overflow-y: auto !important; overflow-x: hidden !important;
            background: #FFFFFF !important; border-radius: 36px !important;
            padding: 20px 24px 24px 24px !important;
            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.04) !important;
            color: #111113 !important; box-sizing: border-box !important; position: relative !important;
        }
        #st-lt-overlay .lt4-card::-webkit-scrollbar { width: 0 !important; height: 0 !important; }

        #st-lt-overlay .lt4-top {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            margin-bottom: 16px !important;
        }
        #st-lt-overlay .lt4-ico-btn {
            width: 34px !important; height: 34px !important; border-radius: 50% !important;
            background: #F5F5F7 !important; color: #111113 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            cursor: pointer !important; transition: transform 0.1s ease, background 0.15s ease !important;
        }
        #st-lt-overlay .lt4-ico-btn:active { transform: scale(0.9) !important; background: #E5E5EA !important; }

        #st-lt-overlay .lt4-duo-pill {
            display: inline-flex !important; align-items: center !important; gap: 10px !important;
            background: #F5F5F7 !important; border-radius: 999px !important;
            padding: 4px 12px 4px 5px !important; cursor: pointer !important;
            transition: transform 0.1s ease !important;
        }
        #st-lt-overlay .lt4-duo-pill:active { transform: scale(0.95) !important; }
        #st-lt-overlay .lt4-duo-avas { display: flex !important; align-items: center !important; }
        #st-lt-overlay .lt4-ava {
            width: 26px !important; height: 26px !important; border-radius: 50% !important;
            background-size: cover !important; background-position: center !important;
            border: 2px solid #FFFFFF !important; background-color: #E5E5EA !important;
        }
        #st-lt-overlay .lt4-eq {
            display: flex !important; align-items: center !important; gap: 2px !important; height: 12px !important;
        }
        #st-lt-overlay .lt4-eq span {
            width: 2px !important; height: 11px !important; border-radius: 2px !important;
            background: #111113 !important; transform: scaleY(0.35);
        }
        #st-lt-overlay.is-playing .lt4-eq span { animation: lt4Bar 0.75s ease-in-out infinite !important; }
        #st-lt-overlay.is-playing .lt4-eq span:nth-child(2) { animation-delay: 0.2s !important; }
        #st-lt-overlay.is-playing .lt4-eq span:nth-child(3) { animation-delay: 0.4s !important; }

        #st-lt-overlay .lt4-art-stage {
            width: 100% !important; aspect-ratio: 1 / 1 !important; max-width: 254px !important;
            margin: 4px auto 16px auto !important; position: relative !important;
            display: flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-lt-overlay .lt4-artwork {
            width: 100% !important; height: 100% !important; border-radius: 24px !important;
            background-size: cover !important; background-position: center !important;
            background-color: #F2F2F7 !important;
            box-shadow: 0 20px 44px rgba(0, 0, 0, 0.14), 0 0 0 1px rgba(0,0,0,0.04) !important;
            transform: scale(0.93) !important;
            transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease !important;
        }
        #st-lt-overlay.is-playing .lt4-artwork {
            transform: scale(1) !important;
            box-shadow: 0 26px 56px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0,0,0,0.04) !important;
        }

        #st-lt-overlay .lt4-meta {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            margin-bottom: 14px !important;
        }
        #st-lt-overlay .lt4-title {
            font-size: 18.5px !important; font-weight: 800 !important; color: #111113 !important;
            letter-spacing: -0.3px !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
        }
        #st-lt-overlay .lt4-artist {
            font-size: 12.5px !important; font-weight: 500 !important; color: #86868B !important;
            margin-top: 2px !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
        }

        #st-lt-overlay .lt4-range {
            -webkit-appearance: none !important; appearance: none !important;
            width: 100% !important; height: 4px !important; border-radius: 99px !important;
            background: #E5E5EA !important; outline: none !important; cursor: pointer !important; margin: 0 !important;
        }
        #st-lt-overlay .lt4-range::-webkit-slider-thumb {
            -webkit-appearance: none !important; width: 12px !important; height: 12px !important;
            border-radius: 50% !important; background: #111113 !important; cursor: pointer !important;
            box-shadow: 0 1px 4px rgba(0,0,0,0.2) !important;
        }

        #st-lt-overlay .lt4-controls {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            padding: 10px 10px 14px 10px !important;
        }
        #st-lt-overlay .lt4-ctrl-ico {
            color: #111113 !important; opacity: 0.82 !important; cursor: pointer !important;
            padding: 8px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
        }
        #st-lt-overlay .lt4-play-circle {
            width: 54px !important; height: 54px !important; border-radius: 50% !important;
            background: #111113 !important; color: #FFFFFF !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important;
            box-shadow: 0 10px 24px rgba(17, 17, 19, 0.22) !important; cursor: pointer !important;
        }

        #st-lt-overlay .lt4-whisper-bar {
            background: #F5F5F7 !important; border-radius: 16px !important;
            padding: 8px 10px 8px 14px !important;
            display: flex !important; align-items: center !important; gap: 8px !important;
        }
        #st-lt-overlay .lt4-whisper-inp {
            flex: 1 !important; border: none !important; background: transparent !important;
            font-size: 12.5px !important; color: #111113 !important; outline: none !important;
        }

        #st-lt-overlay .lt4-drawer {
            margin-top: 12px !important; padding-top: 14px !important;
            border-top: 1px solid #F0F0F3 !important;
        }
        #st-lt-overlay .lt4-pill-btn {
            height: 36px !important; padding: 0 14px !important; border-radius: 12px !important;
            background: #111113 !important; color: #FFFFFF !important;
            font-size: 12.5px !important; font-weight: 700 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important; border: none !important;
            user-select: none !important; -webkit-tap-highlight-color: transparent !important;
            transition: transform 0.1s ease, opacity 0.15s ease !important;
        }
        #st-lt-overlay .lt4-pill-btn:active {
            transform: scale(0.94) !important; opacity: 0.85 !important;
        }
        #st-lt-overlay .lt4-pill-btn.soft {
            background: #EAEAEF !important; color: #111113 !important; font-weight: 700 !important;
        }
    `;
    doc.head.appendChild(st);

    // ══════════════════════════════════════════════════════════════════════════
    // ☁️ 核心1：100% 保留你测试成功的 v4.0 原版歌单 & 账号导入逻辑
    // ══════════════════════════════════════════════════════════════════════════
    const audio = doc.createElement("audio");
    audio.id = "st-lt-real-audio";
    audio.preload = "auto";
    audio.playsInline = true;
    audio.setAttribute("playsinline", "");
    audio.setAttribute("webkit-playsinline", "");
    audio.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
    doc.body.appendChild(audio);
    win.__smtListenAudio = audio;

    let isPlaying = false;
    let isRemoteSyncing = false;
    let statusSubText = "点击右上角音符可导入网易云歌单";

    function extractNeteaseId(rawInput) {
        const s = String(rawInput || "").trim();
        if (/^\d{5,15}$/.test(s)) return s;
        const m = s.match(/[?&]id=(\d{5,15})/) || s.match(/playlist\/(\d{5,15})/) || s.match(/user\/home\?id=(\d{5,15})/) || s.match(/(\d{6,15})/);
        return m ? m[1] : "";
    }

    async function syncNeteasePlaylistById(playlistId, listName = "网易云歌单") {
        statusSubText = "正在同步网易云歌单曲目…";
        renderRoom();

        const apis = [
            `https://api.injahow.cn/meting/?type=playlist&id=${playlistId}`,
            `https://api.i-meto.com/meting/api?server=netease&type=playlist&id=${playlistId}`
        ];

        for (const apiUrl of apis) {
            try {
                const res = await fetch(apiUrl);
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    const tracks = data.slice(0, 80).map((item, idx) => {
                        const songIdMatch = String(item.url || "").match(/id=(\d+)/);
                        const sid = songIdMatch ? songIdMatch[1] : String(item.id || `ne_${idx}`);
                        return {
                            id: sid,
                            title: item.name || item.title || "未知歌曲",
                            artist: item.artist || item.author || listName,
                            cover: item.pic || item.cover || DEFAULT_TRACKS[0].cover,
                            url: item.url || `https://music.163.com/song/media/outer/url?id=${sid}.mp3`
                        };
                    });
                    const cfg = loadCfg();
                    cfg.playlist = tracks;
                    cfg.curIdx = 0;
                    cfg.activeDrawer = "playlist";
                    saveCfg(cfg);
                    statusSubText = `已成功同步 ${tracks.length} 首网易云音乐`;
                    playCurrentSong(true);
                    return true;
                }
            } catch (e) {}
        }
        alert("该歌单可能设为隐私或接口繁忙，请确认输入的是公开的网易云【歌单ID / 歌单分享链接】！");
        statusSubText = "请确认歌单为公开状态";
        renderRoom();
        return false;
    }

    async function loginNeteaseByUid(rawUid) {
        const uid = extractNeteaseId(rawUid);
        if (!uid) {
            alert("请输入正确的网易云数字 UID 或歌单分享链接！");
            return;
        }
        statusSubText = `正在连接网易云 ID:${uid}…`;
        renderRoom();

        const userPlaylistApis = [
            `https://music.163.com/api/user/playlist/?offset=0&limit=15&uid=${uid}`,
            `https://ncm.neno.top/user/playlist?uid=${uid}`,
            `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://music.163.com/api/user/playlist/?offset=0&limit=15&uid=${uid}`)}`
        ];

        for (const uApi of userPlaylistApis) {
            try {
                const res = await fetch(uApi);
                const json = await res.json();
                if (Array.isArray(json?.playlist) && json.playlist.length > 0) {
                    const creator = json.playlist[0].creator || {};
                    const userPlaylists = json.playlist.slice(0, 10).map((p) => ({
                        id: String(p.id),
                        name: p.name,
                        cover: p.coverImgUrl,
                        count: p.trackCount
                    }));
                    const cfg = loadCfg();
                    cfg.neteaseUid = uid;
                    cfg.neteaseUser = {
                        nickname: creator.nickname || `云村用户_${uid.slice(-4)}`,
                        avatarUrl: creator.avatarUrl || getMyProfile().ava,
                        playlists: userPlaylists
                    };
                    saveCfg(cfg);
                    await syncNeteasePlaylistById(userPlaylists[0].id, userPlaylists[0].name);
                    sendToFriend({ type: "HELLO", profile: getMyProfile() });
                    return;
                }
            } catch (e) {}
        }

        await syncNeteasePlaylistById(uid, "我的网易云歌单");
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🔥 核心2：6 路 VIP 完整版音源自动穿透引擎
    // ══════════════════════════════════════════════════════════════════════════
    async function unlockVipSongStream(song) {
        const sid = String(song.id || "").replace(/\D/g, "") || (String(song.url || "").match(/id=(\d+)/)?.[1] || "");
        const kw = `${song.title} ${song.artist}`.trim();
        const cfg = loadCfg();

        statusSubText = `🔓 正在为您解锁《${song.title}》VIP 完整音源…`;
        renderRoom();

        const candidateUrls = [];

        if (sid && cfg.vipCookie) {
            const ck = cfg.vipCookie.includes("MUSIC_U=") ? cfg.vipCookie : `MUSIC_U=${cfg.vipCookie}`;
            try {
                const r1 = await fetch(`https://ncm.neno.top/song/url/v1?id=${sid}&level=exhigh&cookie=${encodeURIComponent(ck)}`);
                const j1 = await r1.json();
                if (j1?.data?.[0]?.url && !j1?.data?.[0]?.freeTrialInfo) {
                    candidateUrls.push(j1.data[0].url.replace(/^http:/, "https:"));
                }
            } catch (e) {}
        }

        if (sid) {
            try {
                const r2 = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${sid}&br=320`);
                const j2 = await r2.json();
                if (j2?.url && j2.url.startsWith("http")) candidateUrls.push(j2.url.replace(/^http:/, "https:"));
            } catch (e) {}
        }

        for (const srcPlatform of ["kuwo", "tencent"]) {
            try {
                const sRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=${srcPlatform}&name=${encodeURIComponent(kw)}&count=1&pages=1`);
                const sList = await sRes.json();
                if (Array.isArray(sList) && sList[0]?.id) {
                    const uRes = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=${srcPlatform}&id=${sList[0].id}&br=320`);
                    const uJson = await uRes.json();
                    if (uJson?.url && uJson.url.startsWith("http")) {
                        candidateUrls.push(uJson.url.replace(/^http:/, "https:"));
                        break;
                    }
                }
            } catch (e) {}
        }

        if (sid) {
            try {
                const r4 = await fetch(`https://api.leafone.cn/api/netease?id=${sid}`);
                const j4 = await r4.json();
                const u4 = j4?.data?.url || j4?.url;
                if (u4 && u4.startsWith("http")) candidateUrls.push(u4.replace(/^http:/, "https:"));
            } catch (e) {}
        }

        try {
            const r5 = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(kw)}&media=music&limit=1`);
            const j5 = await r5.json();
            if (j5?.results?.[0]?.previewUrl) {
                candidateUrls.push(j5.results[0].previewUrl);
            }
        } catch (e) {}

        for (const testUrl of candidateUrls) {
            try {
                audio.src = testUrl;
                audio.load();
                await audio.play();
                isPlaying = true;
                song.url = testUrl;
                statusSubText = `${song.artist} · 已解锁 VIP 音源`;
                overlay.classList.add("is-playing");
                updateMiniIsland();
                renderRoom();
                broadcastState("CHANGE_SONG");
                return true;
            } catch (e) {}
        }

        statusSubText = "该曲目受严格版权保护，建议点右侧文件夹传本地MP3";
        isPlaying = false;
        overlay.classList.remove("is-playing");
        renderRoom();
        return false;
    }

    audio.addEventListener("playing", () => {
        isPlaying = true;
        statusSubText = getCurrentSong().artist;
        overlay.classList.add("is-playing");
        updateMiniIsland();
    });

    audio.addEventListener("error", () => {
        const song = getCurrentSong();
        if (song && !song.__vipUnlocking) {
            song.__vipUnlocking = true;
            unlockVipSongStream(song).finally(() => {
                song.__vipUnlocking = false;
            });
        }
    });

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心3：彻底修复的 WebRTC 真人好友联机引擎（带实时可视化进度条 + 国内穿透节点）
    // ══════════════════════════════════════════════════════════════════════════
    let peer = null, activeConn = null;
    let roomState = "idle"; // 'idle' | 'connecting' | 'hosting' | 'connected'
    let roomBannerMsg = "💡 房主先填4位数字点【创建房间】，好友填同数字点【加入好友】";
    let roomBannerType = "info"; // 'info' | 'wait' | 'ok' | 'err'
    let friendProfile = { name: "轻触邀好友共听", ava: "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg", online: false };
    let lastWhisperMsg = "";

    function setRoomBanner(msg, type = "info") {
        roomBannerMsg = msg;
        roomBannerType = type;
        const el = doc.getElementById("lt4-room-status-box");
        if (el) {
            el.textContent = msg;
            const colors = {
                info: { bg: "#F5F5F7", fg: "#555765" },
                wait: { bg: "#FFF8EB", fg: "#B87503" },
                ok:   { bg: "#E8F8F0", fg: "#1D7A4C" },
                err:  { bg: "#FFF0F3", fg: "#D6345D" }
            }[type] || { bg: "#F5F5F7", fg: "#555765" };
            el.style.background = colors.bg;
            el.style.color = colors.fg;
        }
    }

    function sendToFriend(payload) {
        if (activeConn && activeConn.open) {
            try { activeConn.send(payload); } catch (e) {}
        }
    }

    function broadcastState(type = "SYNC_STATE") {
        if (isRemoteSyncing) return;
        const song = getCurrentSong();
        if (song.url && song.url.startsWith("blob:")) return;
        sendToFriend({
            type,
            song: { ...song, url: audio.src || song.url },
            isPlaying,
            currentTime: audio.currentTime || 0
        });
    }

    function setupConnection(conn) {
        activeConn = conn;

        conn.on("open", () => {
            roomState = "connected";
            setRoomBanner("🎉 双人耳机连线成功！正在交换头像与当前歌曲…", "ok");
            conn.send({
                type: "HELLO",
                profile: getMyProfile(),
                song: { ...getCurrentSong(), url: audio.src || getCurrentSong().url },
                isPlaying,
                currentTime: audio.currentTime || 0
            });
            updateMiniIsland();
            renderRoom();
        });

        conn.on("data", (data) => {
            if (!data?.type) return;
            if (data.type === "HELLO") {
                friendProfile = {
                    name: data.profile?.name || "神秘好友",
                    ava: data.profile?.ava || "https://i.postimg.cc/QC3CQ218/IMG-4147.jpg",
                    online: true
                };
                setRoomBanner(`🟢 已与好友「${friendProfile.name}」实时连线成功！`, "ok");
                lastWhisperMsg = `已与 ${friendProfile.name} 的耳机建立同步连接`;
                updateMiniIsland();
                renderRoom();
            } else if (data.type === "SYNC_STATE" || data.type === "CHANGE_SONG") {
                if (!data.song) return;
                isRemoteSyncing = true;
                const cfg = loadCfg();
                let idx = cfg.playlist.findIndex((s) => s.id === data.song.id || s.title === data.song.title);
                if (idx === -1) { cfg.playlist.unshift(data.song); idx = 0; }
                else { cfg.playlist[idx] = data.song; }
                cfg.curIdx = idx;
                saveCfg(cfg);
                if (data.song.url && audio.src !== data.song.url) audio.src = data.song.url;
                if (Number.isFinite(data.currentTime) && Math.abs((audio.currentTime || 0) - data.currentTime) > 2) {
                    try { audio.currentTime = data.currentTime; } catch (e) {}
                }
                if (data.isPlaying) {
                    audio.play().catch(() => {});
                    isPlaying = true;
                } else {
                    audio.pause();
                    isPlaying = false;
                }
                updateMiniIsland();
                renderRoom();
                setTimeout(() => { isRemoteSyncing = false; }, 300);
            } else if (data.type === "FILE_SHARE") {
                const blob = new Blob([data.buffer], { type: data.mime || "audio/mpeg" });
                const blobUrl = URL.createObjectURL(blob);
                const sharedSong = { id: "sh_" + Date.now(), title: data.title, artist: `${friendProfile.name} 的本地音频`, cover: getCurrentSong().cover, url: blobUrl };
                const cfg = loadCfg(); cfg.playlist.unshift(sharedSong); cfg.curIdx = 0; saveCfg(cfg);
                audio.src = blobUrl; audio.play().catch(() => {}); isPlaying = true;
                lastWhisperMsg = `${friendProfile.name} 共享了本地音乐《${data.title}》`;
                updateMiniIsland(); renderRoom();
            } else if (data.type === "SEEK") {
                isRemoteSyncing = true;
                if (Number.isFinite(data.currentTime)) { try { audio.currentTime = data.currentTime; } catch (e) {} }
                setTimeout(() => { isRemoteSyncing = false; }, 200);
            } else if (data.type === "CHAT") {
                lastWhisperMsg = `${friendProfile.name}：“${data.text}”`;
                const wEl = doc.getElementById("lt4-whisper-toast");
                if (wEl) wEl.textContent = lastWhisperMsg;
            }
        });

        conn.on("close", () => {
            roomState = "idle";
            friendProfile.online = false;
            setRoomBanner("⚠️ 好友已断开连接，可重新点击连接", "err");
            updateMiniIsland();
            renderRoom();
        });

        conn.on("error", (err) => {
            setRoomBanner("⚠️ 通道异常：" + (err?.message || "请重试"), "err");
        });
    }

    // 核心修复：点「创建房间」或「加入好友」保持抽屉打开，立刻反馈每一步状态，并配置多路国内 STUN 穿透！
    async function hostOrJoinRoom(rawCode, isHost) {
        const clean = String(rawCode || "").trim().replace(/[^a-zA-Z0-9]/g, "");
        if (!clean) {
            setRoomBanner("⚠️ 请先在左边输入框填写 4~6 位房间数字暗号！", "err");
            return;
        }

        // 借用点击手势提前激活本机音频通道
        audio.muted = false;
        audio.play().then(() => { if (!isPlaying) audio.pause(); }).catch(() => {});

        // 关键：绝对不要关掉抽屉！保持 activeDrawer === "room" 让用户亲眼看到连接进度！
        const c = loadCfg();
        c.roomCode = clean;
        c.activeDrawer = "room";
        saveCfg(c);

        roomState = "connecting";
        setRoomBanner(isHost ? `⏳ 正在创建房间【${clean}】，连接信令服务器中…` : `⏳ 正在呼叫好友房间【${clean}】，请稍候…`, "wait");
        renderRoom();

        try {
            const PeerClass = await ensurePeerJsLoaded();
            if (peer) {
                try { peer.destroy(); } catch (e) {}
                peer = null;
            }

            // 内置多路国内外高速 STUN 穿透节点，解决 WiFi 与手机 5G 跨网连不上的问题
            const peerConfig = {
                debug: 1,
                config: {
                    iceServers: [
                        { urls: "stun:stun.qq.com:3478" },
                        { urls: "stun:stun.miwifi.com:3478" },
                        { urls: "stun:stun.l.google.com:19302" },
                        { urls: "stun:global.stun.twilio.com:3478" }
                    ]
                }
            };

            if (isHost) {
                peer = new PeerClass(PEER_PREFIX + clean, peerConfig);
                win.__smtPeerObj = peer;

                peer.on("open", () => {
                    roomState = "hosting";
                    setRoomBanner(`🟢 房间【${clean}】已开启！现在让好友填【${clean}】点「加入好友」即可秒连！`, "ok");
                    renderRoom();
                });

                peer.on("connection", (conn) => {
                    setRoomBanner(`🔔 检测到好友正在连入房间【${clean}】…`, "wait");
                    setupConnection(conn);
                });

                peer.on("error", (err) => {
                    roomState = "idle";
                    if (err.type === "unavailable-id") {
                        setRoomBanner(`⚠️ 房间【${clean}】已经被创建过了！如果你要连好友，请点右边的「加入好友」按钮！`, "err");
                    } else {
                        setRoomBanner(`❌ 创建失败 (${err.type || err.message})，请换个数字重试`, "err");
                    }
                    renderRoom();
                });
            } else {
                // 加入好友房间
                peer = new PeerClass(peerConfig);
                win.__smtPeerObj = peer;

                let connectTimeout = setTimeout(() => {
                    if (roomState !== "connected") {
                        roomState = "idle";
                        setRoomBanner(`❌ 连接房间【${clean}】超时！请确认好友已经先点了「创建房间」且显示绿字开启状态！`, "err");
                        renderRoom();
                    }
                }, 10000);

                peer.on("open", () => {
                    setRoomBanner(`📡 已连上信令网，正在与房间【${clean}】握手配对…`, "wait");
                    const conn = peer.connect(PEER_PREFIX + clean, { reliable: true });
                    setupConnection(conn);
                    conn.on("open", () => clearTimeout(connectTimeout));
                });

                peer.on("error", (err) => {
                    clearTimeout(connectTimeout);
                    roomState = "idle";
                    if (err.type === "peer-unavailable") {
                        setRoomBanner(`❌ 找不到房间【${clean}】！请让好友先在她的手机上点「创建房间」看到绿字后再点加入！`, "err");
                    } else {
                        setRoomBanner(`❌ 加入失败：${err.type || err.message}`, "err");
                    }
                    renderRoom();
                });
            }
        } catch (e) {
            roomState = "idle";
            setRoomBanner("❌ 联机引擎初始化失败：" + e.message, "err");
            renderRoom();
        }
    }

    function disconnectRoom() {
        if (activeConn) { try { activeConn.close(); } catch (e) {} activeConn = null; }
        if (peer) { try { peer.destroy(); } catch (e) {} peer = null; }
        roomState = "idle";
        friendProfile.online = false;
        setRoomBanner("已断开房间连接，可随时重新创建或加入", "info");
        updateMiniIsland();
        renderRoom();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心4：极简高定界面渲染
    // ══════════════════════════════════════════════════════════════════════════
    const miniIsland = doc.createElement("div");
    miniIsland.id = "st-lt-mini-island";
    doc.body.appendChild(miniIsland);

    const overlay = doc.createElement("div");
    overlay.id = "st-lt-overlay";
    doc.body.appendChild(overlay);

    function getCurrentSong() {
        const cfg = loadCfg();
        return cfg.playlist[cfg.curIdx % cfg.playlist.length] || cfg.playlist[0];
    }

    function formatTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return "0:00";
        return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
    }

    function updateMiniIsland() {
        const song = getCurrentSong();
        miniIsland.classList.toggle("playing", isPlaying);
        miniIsland.innerHTML = `
            <div class="lt4-mini-cov" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
            <div style="display:flex;flex-direction:column;max-width:128px;">
                <span style="font-size:11px;font-weight:700;color:#111113;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${song.title.replace(/</g, "&lt;")}
                </span>
                <span style="font-size:9.5px;color:#86868B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${roomState === "connected" ? `🟢 与 ${friendProfile.name} 共听` : song.artist.replace(/</g, "&lt;")}
                </span>
            </div>
        `;
    }

    function playCurrentSong(sync = true) {
        const song = getCurrentSong();
        audio.muted = false;
        if (audio.src !== song.url) {
            audio.src = song.url;
            audio.load();
        }
        audio.play().then(() => {
            isPlaying = true;
            updateMiniIsland();
            renderRoom();
            if (sync) broadcastState("CHANGE_SONG");
        }).catch(() => {
            if (!song.__vipUnlocking) {
                song.__vipUnlocking = true;
                unlockVipSongStream(song).finally(() => {
                    song.__vipUnlocking = false;
                });
            }
        });
    }

    function togglePlay() {
        if (isPlaying && !audio.paused) {
            audio.pause();
            isPlaying = false;
            overlay.classList.remove("is-playing");
            updateMiniIsland();
            renderRoom();
            broadcastState("SYNC_STATE");
        } else {
            playCurrentSong(true);
        }
    }

    function renderRoom() {
        const cfg = loadCfg();
        const me = getMyProfile();
        const song = getCurrentSong();
        overlay.classList.toggle("is-playing", isPlaying);

        let drawerHtml = "";
        if (cfg.activeDrawer === "login") {
            const userPls = (cfg.neteaseUser?.playlists || []).map((p) => `
                <div data-plid="${p.id}" data-plnm="${p.name.replace(/"/g, "&quot;")}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:#F5F5F7;cursor:pointer;">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        <img src="${p.cover}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;" />
                        <div style="min-width:0;">
                            <div style="font-size:12.5px;font-weight:700;color:#111113;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name.replace(/</g, "&lt;")}</div>
                            <div style="font-size:10.5px;color:#86868B;">${p.count} 首歌曲 · 点击载入</div>
                        </div>
                    </div>
                    <span style="font-size:11px;font-weight:700;color:#111113;">导入 ›</span>
                </div>
            `).join("");

            drawerHtml = `
                <div class="lt4-drawer">
                    <div style="font-size:12.5px;font-weight:800;color:#111113;margin-bottom:4px;">☁️ 绑定你的网易云音乐账号 / 歌单</div>
                    <div style="font-size:11px;color:#86868B;line-height:1.45;margin-bottom:8px;">
                        粘贴你的<b>网易云用户主页分享链接 / UID</b>，或任意<b>网易云歌单分享链接 / ID</b>：
                    </div>
                    <div style="display:flex;gap:8px;margin-bottom:8px;">
                        <input type="text" id="lt4-ne-inp" value="${(cfg.neteaseUid || "").replace(/"/g, "&quot;")}" placeholder="粘贴网易云主页/歌单链接或数字ID…" style="flex:1;height:34px;background:#F5F5F7;border:none;border-radius:12px;padding:0 12px;font-size:12px;color:#111113;outline:none;" />
                        <button type="button" class="lt4-pill-btn" id="lt4-ne-sync-btn">同步账号</button>
                    </div>
                    <div style="display:flex;gap:8px;margin-bottom:10px;">
                        <input type="password" id="lt4-vip-ck" value="${(cfg.vipCookie || "").replace(/"/g, "&quot;")}" placeholder="可选：填入你的黑胶VIP凭证 (MUSIC_U)" style="flex:1;height:30px;background:#F5F5F7;border:none;border-radius:10px;padding:0 12px;font-size:11px;color:#111113;outline:none;" />
                        <button type="button" class="lt4-pill-btn soft" id="lt4-ck-btn" style="height:30px!important;font-size:11px!important;">保存VIP</button>
                    </div>
                    ${userPls ? `<div style="display:flex;flex-direction:column;gap:6px;max-height:150px;overflow-y:auto;">${userPls}</div>` : ""}
                </div>
            `;
        } else if (cfg.activeDrawer === "room") {
            const bannerColors = {
                info: { bg: "#F5F5F7", fg: "#555765" },
                wait: { bg: "#FFF8EB", fg: "#B87503" },
                ok:   { bg: "#E8F8F0", fg: "#1D7A4C" },
                err:  { bg: "#FFF0F3", fg: "#D6345D" }
            }[roomBannerType] || { bg: "#F5F5F7", fg: "#555765" };

            drawerHtml = `
                <div class="lt4-drawer">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <span style="font-size:12.5px;font-weight:800;color:#111113;">👩‍❤️‍👩 双人跨手机实时联机房间</span>
                        ${roomState !== "idle" ? `<span id="lt4-btn-leave" style="font-size:11px;color:#D6345D;font-weight:700;cursor:pointer;padding:2px 6px;">断开重连</span>` : ""}
                    </div>

                    <!-- 醒目的实时连接状态反馈条（点按钮后立刻在这里显示进度！） -->
                    <div id="lt4-room-status-box" style="padding:8px 11px;border-radius:12px;background:${bannerColors.bg};color:${bannerColors.fg};font-size:11.5px;font-weight:700;line-height:1.45;margin-bottom:10px;">
                        ${roomBannerMsg.replace(/</g, "&lt;")}
                    </div>

                    <div style="display:flex;gap:8px;align-items:center;">
                        <input type="text" id="lt4-room-inp" value="${(cfg.roomCode || "0520").replace(/"/g, "&quot;")}" maxlength="8" placeholder="暗号" style="width:78px;height:36px;background:#F5F5F7;border:1.5px solid #E5E5EA;border-radius:12px;text-align:center;font-size:14px;font-weight:800;color:#111113;outline:none;" />
                        <button type="button" class="lt4-pill-btn" id="lt4-btn-host" style="flex:1;">
                            ${roomState === "hosting" ? "🟢 等待加入中…" : "1. 创建房间"}
                        </button>
                        <button type="button" class="lt4-pill-btn soft" id="lt4-btn-join" style="flex:1;background:#111113!important;color:#F5D0A9!important;">
                            ${roomState === "connecting" ? "⏳ 连接中…" : "2. 加入好友"}
                        </button>
                    </div>
                </div>
            `;
        } else if (cfg.activeDrawer === "playlist") {
            const listRows = cfg.playlist.map((item, idx) => {
                const on = idx === (cfg.curIdx % cfg.playlist.length);
                return `
                    <div data-sidx="${idx}" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:${on ? "#F5F5F7" : "transparent"};cursor:pointer;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <img src="${item.cover}" style="width:34px;height:34px;border-radius:7px;object-fit:cover;flex-shrink:0;" />
                            <div style="min-width:0;">
                                <div style="font-size:12.5px;font-weight:${on ? "800" : "600"};color:#111113;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.title.replace(/</g, "&lt;")}</div>
                                <div style="font-size:10.5px;color:#86868B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.artist.replace(/</g, "&lt;")}</div>
                            </div>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:${on ? "#111113" : "#C7C7CC"};">${on && isPlaying ? "播放中" : ""}</span>
                    </div>
                `;
            }).join("");

            drawerHtml = `
                <div class="lt4-drawer">
                    <div style="display:flex;gap:8px;margin-bottom:10px;">
                        <div style="flex:1;height:32px;background:#F5F5F7;border-radius:10px;padding:0 10px;display:flex;align-items:center;gap:6px;color:#86868B;">
                            ${ICO.search}
                            <input type="text" id="lt4-search-inp" placeholder="输入歌名/歌手直接搜索点歌…" style="width:100%;border:none;background:transparent;font-size:12px;color:#111113;outline:none;" />
                        </div>
                        <button type="button" class="lt4-pill-btn" id="lt4-search-btn" style="height:32px!important;padding:0 12px!important;">搜索</button>
                    </div>
                    <div style="max-height:165px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
                        ${listRows}
                    </div>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="lt4-card">
                <div class="lt4-top">
                    <div class="lt4-ico-btn" id="lt4-btn-min" title="最小化为灵动岛">${ICO.min}</div>

                    <div class="lt4-duo-pill" id="lt4-btn-room-toggle" title="点击展开/收起双人联机房间">
                        <div class="lt4-duo-avas">
                            <div class="lt4-ava" style="background-image:url('${me.ava.replace(/'/g, "\\'")}');"></div>
                            <div class="lt4-ava" style="margin-left:-8px;background-image:url('${friendProfile.ava.replace(/'/g, "\\'")}');opacity:${friendProfile.online ? "1" : "0.5"};"></div>
                        </div>
                        <span style="font-size:11.5px;font-weight:700;color:${roomState === "connected" ? "#1D7A4C" : "#111113"};max-width:115px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                            ${roomState === "connected" ? `🟢 ${me.name} & ${friendProfile.name}` : "邀好友同步听"}
                        </span>
                        <div class="lt4-eq"><span></span><span></span><span></span></div>
                    </div>

                    <div class="lt4-ico-btn" id="lt4-btn-ne-toggle" title="登录/绑定网易云音乐账号与歌单" style="${cfg.neteaseUser ? "background:#111113!important;color:#FFF!important;" : ""}">
                        ${ICO.netease}
                    </div>
                </div>

                <div class="lt4-art-stage">
                    <div class="lt4-artwork" style="background-image:url('${song.cover.replace(/'/g, "\\'")}');"></div>
                </div>

                <div class="lt4-meta">
                    <div style="min-width:0;flex:1;padding-right:10px;">
                        <div class="lt4-title">${song.title.replace(/</g, "&lt;")}</div>
                        <div class="lt4-artist">${(statusSubText || song.artist).replace(/</g, "&lt;")}</div>
                    </div>
                    <div style="display:flex;gap:6px;">
                        <div class="lt4-ico-btn" id="lt4-force-unlock" style="width:auto!important;padding:0 10px!important;border-radius:99px!important;font-size:11px!important;font-weight:700!important;">
                            🔓 解锁VIP
                        </div>
                        <label class="lt4-ico-btn" title="上传本地 MP3 并隔空同步给好友耳机">
                            ${ICO.folder}
                            <input type="file" id="lt4-local-inp" accept="audio/*" style="display:none;" />
                        </label>
                    </div>
                </div>

                <div>
                    <input type="range" class="lt4-range" id="lt4-prog" min="0" max="100" value="0" />
                    <div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:600;color:#86868B;margin-top:6px;font-variant-numeric:tabular-nums;">
                        <span id="lt4-t-cur">${formatTime(audio.currentTime)}</span>
                        <span id="lt4-t-dur">${formatTime(audio.duration || 215)}</span>
                    </div>
                </div>

                <div class="lt4-controls">
                    <div class="lt4-ctrl-ico" id="lt4-btn-room-ico" title="双人房间配对">${ICO.link}</div>
                    <div class="lt4-ctrl-ico" id="lt4-btn-prev">${ICO.prev}</div>
                    <div class="lt4-play-circle" id="lt4-btn-play">${isPlaying ? ICO.pause : ICO.play}</div>
                    <div class="lt4-ctrl-ico" id="lt4-btn-next">${ICO.next}</div>
                    <div class="lt4-ctrl-ico" id="lt4-btn-list-ico" title="展开歌单与搜索">${ICO.list}</div>
                </div>

                <div id="lt4-whisper-toast" style="font-size:11px;color:#86868B;text-align:center;margin-bottom:6px;min-height:14px;">
                    ${lastWhisperMsg.replace(/</g, "&lt;")}
                </div>
                <div class="lt4-whisper-bar">
                    <input type="text" class="lt4-whisper-inp" id="lt4-chat-inp" placeholder="在耳机里对好友说句悄悄话…" />
                    <div id="lt4-chat-send" style="color:#111113;cursor:pointer;display:flex;align-items:center;padding:4px;">${ICO.send}</div>
                </div>

                ${drawerHtml}
            </div>
        `;

        doc.getElementById("lt4-btn-min").onclick = () => overlay.classList.remove("open");
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };

        const toggleDrawer = (name) => {
            const c = loadCfg();
            c.activeDrawer = c.activeDrawer === name ? "none" : name;
            saveCfg(c);
            renderRoom();
        };
        doc.getElementById("lt4-btn-ne-toggle").onclick = () => toggleDrawer("login");
        doc.getElementById("lt4-btn-room-toggle").onclick = () => toggleDrawer("room");
        doc.getElementById("lt4-btn-room-ico").onclick = () => toggleDrawer("room");
        doc.getElementById("lt4-btn-list-ico").onclick = () => toggleDrawer("playlist");

        doc.getElementById("lt4-btn-play").onclick = togglePlay;
        doc.getElementById("lt4-btn-prev").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx - 1 + c.playlist.length) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };
        doc.getElementById("lt4-btn-next").onclick = () => {
            const c = loadCfg(); c.curIdx = (c.curIdx + 1) % c.playlist.length;
            saveCfg(c); playCurrentSong(true);
        };

        doc.getElementById("lt4-force-unlock").onclick = () => unlockVipSongStream(getCurrentSong());

        const prog = doc.getElementById("lt4-prog");
        if (prog) {
            prog.onchange = (e) => {
                if (audio.duration) {
                    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
                    sendToFriend({ type: "SEEK", currentTime: audio.currentTime });
                }
            };
        }

        doc.getElementById("lt4-local-inp").onchange = (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            const blobUrl = URL.createObjectURL(f);
            const title = f.name.replace(/\.[^.]+$/, "");
            const newSong = { id: "loc_" + Date.now(), title, artist: `${me.name} · 本地无损`, cover: song.cover, url: blobUrl };
            const c = loadCfg(); c.playlist.unshift(newSong); c.curIdx = 0; saveCfg(c);
            playCurrentSong(false);
            if (activeConn && activeConn.open) {
                const r = new FileReader();
                r.onload = (ev) => sendToFriend({ type: "FILE_SHARE", title, mime: f.type || "audio/mpeg", buffer: ev.target.result });
                r.readAsArrayBuffer(f);
            }
        };

        const sendChat = () => {
            const inp = doc.getElementById("lt4-chat-inp");
            const txt = (inp?.value || "").trim();
            if (!txt) return;
            inp.value = "";
            lastWhisperMsg = `我：“${txt}”`;
            const wEl = doc.getElementById("lt4-whisper-toast");
            if (wEl) wEl.textContent = lastWhisperMsg;
            sendToFriend({ type: "CHAT", text: txt });
        };
        doc.getElementById("lt4-chat-send").onclick = sendChat;
        doc.getElementById("lt4-chat-inp").onkeydown = (e) => { if (e.key === "Enter") sendChat(); };

        // 网易云导入绑定
        doc.getElementById("lt4-ne-sync-btn")?.addEventListener("click", () => {
            const val = doc.getElementById("lt4-ne-inp")?.value || "";
            if (val.includes("playlist")) {
                const pid = extractNeteaseId(val);
                if (pid) syncNeteasePlaylistById(pid, "网易云导入歌单");
            } else {
                loginNeteaseByUid(val);
            }
        });
        doc.getElementById("lt4-ck-btn")?.addEventListener("click", () => {
            const ck = (doc.getElementById("lt4-vip-ck")?.value || "").trim();
            const c = loadCfg(); c.vipCookie = ck; saveCfg(c);
            statusSubText = ck ? "已保存黑胶 VIP 凭证！" : "已切换为自动跨平台 VIP 解灰";
            unlockVipSongStream(getCurrentSong());
        });
        overlay.querySelectorAll("[data-plid]").forEach((row) => {
            row.onclick = () => syncNeteasePlaylistById(row.getAttribute("data-plid"), row.getAttribute("data-plnm"));
        });

        // 绑定创建房间 & 加入好友按钮（使用 onclick 直接同步绑定，100% 灵敏响应！）
        const hostBtn = doc.getElementById("lt4-btn-host");
        if (hostBtn) {
            hostBtn.onclick = (e) => {
                e.stopPropagation();
                const code = doc.getElementById("lt4-room-inp")?.value || "0520";
                hostOrJoinRoom(code, true);
            };
        }
        const joinBtn = doc.getElementById("lt4-btn-join");
        if (joinBtn) {
            joinBtn.onclick = (e) => {
                e.stopPropagation();
                const code = doc.getElementById("lt4-room-inp")?.value || "0520";
                hostOrJoinRoom(code, false);
            };
        }
        const leaveBtn = doc.getElementById("lt4-btn-leave");
        if (leaveBtn) {
            leaveBtn.onclick = (e) => {
                e.stopPropagation();
                disconnectRoom();
            };
        }

        overlay.querySelectorAll("[data-sidx]").forEach((row) => {
            row.onclick = () => {
                const c = loadCfg(); c.curIdx = Number(row.getAttribute("data-sidx"));
                saveCfg(c); playCurrentSong(true);
            };
        });

        const doSearchSong = async () => {
            const kw = (doc.getElementById("lt4-search-inp")?.value || "").trim();
            if (!kw) return;
            statusSubText = `正在搜索《${kw}》…`;
            renderRoom();
            try {
                const res = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=kuwo&name=${encodeURIComponent(kw)}&count=6&pages=1`);
                const list = await res.json();
                if (Array.isArray(list) && list.length > 0) {
                    const tracks = list.map((t) => ({
                        id: String(t.id),
                        title: t.name,
                        artist: Array.isArray(t.artist) ? t.artist.join("/") : (t.artist || "Artist"),
                        cover: song.cover,
                        url: ""
                    }));
                    const c = loadCfg();
                    c.playlist = [...tracks, ...c.playlist];
                    c.curIdx = 0;
                    saveCfg(c);
                    unlockVipSongStream(c.playlist[0]);
                    return;
                }
            } catch (e) {}
        };
        doc.getElementById("lt4-search-btn")?.addEventListener("click", doSearchSong);
        doc.getElementById("lt4-search-inp")?.addEventListener("keydown", (e) => { if (e.key === "Enter") doSearchSong(); });
    }

    audio.addEventListener("timeupdate", () => {
        const curEl = doc.getElementById("lt4-t-cur");
        const durEl = doc.getElementById("lt4-t-dur");
        const prog = doc.getElementById("lt4-prog");
        if (curEl) curEl.textContent = formatTime(audio.currentTime);
        if (durEl && audio.duration) durEl.textContent = formatTime(audio.duration);
        if (prog && audio.duration) prog.value = String((audio.currentTime / audio.duration) * 100);
    });
    audio.addEventListener("ended", () => {
        const c = loadCfg(); c.curIdx = (c.curIdx + 1) % c.playlist.length;
        saveCfg(c); playCurrentSong(false);
    });

    let down = false, moved = false, sx = 0, sy = 0, il = 0, it = 0;
    miniIsland.addEventListener("pointerdown", (e) => {
        down = true; moved = false; sx = e.clientX; sy = e.clientY;
        const r = miniIsland.getBoundingClientRect();
        il = r.left; it = r.top;
        miniIsland.setPointerCapture?.(e.pointerId);
    });
    miniIsland.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
            moved = true;
            miniIsland.style.left = `${Math.max(6, Math.min(win.innerWidth - 160, il + dx))}px`;
            miniIsland.style.top = `${Math.max(6, Math.min(win.innerHeight - 48, it + dy))}px`;
        }
    });
    miniIsland.addEventListener("pointerup", () => {
        if (!down) return;
        down = false;
        if (moved) return;
        renderRoom();
        overlay.classList.add("open");
    });

    updateMiniIsland();
})();
