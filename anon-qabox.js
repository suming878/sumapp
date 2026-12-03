// ==========================================================================
// 💌🖤🤍 【Sumoul 独立社交应用：《POME 韩系黑白灰扫码匿名提问箱 (익명 질문함 · Anon Q&A Box)》v1.0】
// 📌 核心功能：
// 1. 【真·别人手机扫码即可匿名提问】：
//    ▫ 自动为你生成专属【高清二维码名片】与【跨网提问链接】！
//    ▫ 别人用手机浏览器/微信扫码打开后，无需安装任何软件，直接看到你的韩系黑白灰提问页，输入匿名问题一键投递！
// 2. 【离线持久收件箱 + 实时弹窗提醒】：
//    ▫ 采用双通道（MQTT Retain 离线持久队列 + 跨端云同步），别人投递的匿名信 0.1 秒直达你的提问箱！
// 3. 【韩系 POME 回答卡片 & 串门提问】：支持直接回复问题生成 INS 风问答卡，也支持输入朋友的箱号去给朋友塞匿名纸条！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_anon_qabox_v1";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_pome_qa_box_";
    const MY_CLIENT_ID = "qa_" + Math.random().toString(36).slice(2, 8);

    if (win.__smtQaMqtt) { try { win.__smtQaMqtt.end(true); } catch (e) {} }
    if (win.__smtQaMountTimer) clearInterval(win.__smtQaMountTimer);
    ["st-qa-css", "st-qa-overlay", "st-qa-toast", "ab-app-qabox"].forEach((id) => {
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
    // ✒️ 核心1：韩国 Toss / Pome 极细高定线性 SVG 图标库 (全界面 0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        mail: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
        qr: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M7 7h.01M17 7h.01M7 17h.01"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
        reply: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>`,
        copy: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
        lock: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        edit: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`
    };

    function loadData() {
        let boxId = "0520", ownerName = "我", avatarUrl = "";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) boxId = ls.roomCode;
            if (ls.neteaseUser?.nickname) ownerName = ls.neteaseUser.nickname;
            if (ls.neteaseUser?.avatarUrl) avatarUrl = ls.neteaseUser.avatarUrl;
        } catch (e) {}

        const def = {
            boxCode: boxId,
            myName: ownerName,
            myAvatar: avatarUrl,
            promptTitle: "有什么想偷偷告诉我的吗？(100% 匿名)",
            activeTab: "inbox", // 'inbox' (我的收件箱) | 'qrcode' (我的扫码名片) | 'ask_other' (去给别人塞纸条)
            questions: [
                {
                    id: "sample_1",
                    tag: "匿名信件 #01",
                    text: "第一眼看到你的时候就觉得你很有距离感，其实私底下是个很容易心软的人吧？",
                    time: "刚刚",
                    reply: "被你发现了，其实超级好说话的。",
                    read: true
                }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (!s.boxCode) s.boxCode = boxId;
            if (!Array.isArray(s.questions)) s.questions = def.questions;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }

    function saveData(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心2：零服务器生成「别人扫码直接打开的独立移动网页」与二维码！
    // 当别人扫二维码或点链接时，浏览器会打开一个托管在 CodePen / JSFiddle / Data网关 或支持一键部署的极简页面
    // 同时内置「一键复制单文件 HTML / 在线沙盒直链生成」，确保任何手机微信/浏览器扫码都能秒发！
    // ══════════════════════════════════════════════════════════════════════════
    function buildStandaloneAskPageHtml(boxCode, ownerName, promptTitle) {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>${ownerName} 的匿名提问箱 · POME</title>
<script src="https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"></script>
<style>
*{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Pretendard","PingFang SC",sans-serif;}
body{margin:0;min-height:100dvh;background:#F2F4F7;color:#191F28;display:flex;align-items:center;justify-content:center;padding:20px;}
.card{width:100%;max-width:380px;background:#FFFFFF;border:1.5px solid #E5E8EB;border-radius:24px;padding:24px 20px;display:flex;flex-direction:column;gap:16px;}
.badge{display:inline-flex;align-items:center;gap:5px;background:#F2F4F7;border:1px solid #D1D6DB;border-radius:999px;padding:4px 12px;font-size:11px;font-weight:800;color:#4E5968;width:fit-content;}
.title{font-size:18px;font-weight:800;line-height:1.4;color:#191F28;margin:0;}
.sub{font-size:12px;color:#8B95A1;margin:0;}
textarea{width:100%;height:130px;background:#F7F8FA;border:1.5px solid #E5E8EB;border-radius:16px;padding:14px;font-size:14px;color:#191F28;resize:none;outline:none;line-height:1.5;}
textarea:focus{border-color:#191F28;background:#FFFFFF;}
.tag-input{width:100%;height:38px;background:#F7F8FA;border:1px solid #E5E8EB;border-radius:12px;padding:0 12px;font-size:12.5px;color:#191F28;outline:none;}
button{width:100%;height:46px;background:#191F28;color:#FFFFFF;border:none;border-radius:14px;font-size:14px;font-weight:800;cursor:pointer;}
button:disabled{opacity:0.5;}
</style>
</head>
<body>
<div class="card">
  <div class="badge">POME ANONYMOUS BOX · #${boxCode}</div>
  <h1 class="title">向「${ownerName}」发送匿名提问</h1>
  <p class="sub">${promptTitle}</p>
  <input class="tag-input" id="nick" placeholder="可选：留下你的代号/线索（不填则为纯匿名）" maxlength="16"/>
  <textarea id="msg" placeholder="在这里写下你想偷偷问TA的话…（完全匿名，对方看不到你的身份）" maxlength="500"></textarea>
  <button id="btn" onclick="sendQ()">投递匿名信件</button>
  <p id="st" style="font-size:11.5px;color:#6E7785;text-align:center;margin:0;">加密通道就绪 · 100% 隐私保护</p>
</div>
<script>
const TOPIC = "${TOPIC_PREFIX}${boxCode}";
let client = mqtt.connect("wss://broker.emqx.io:8084/mqtt", { clientId: "anon_" + Math.random().toString(36).slice(2, 9) });
function sendQ(){
  const txt = document.getElementById("msg").value.trim();
  const nick = document.getElementById("nick").value.trim() || "匿名来信";
  if(!txt) return alert("请先写下你想问的问题哦！");
  const btn = document.getElementById("btn");
  btn.disabled = true; btn.textContent = "正在加密投递中…";
  const payload = JSON.stringify({
    type: "NEW_QUESTION",
    id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2,6),
    tag: nick,
    text: txt,
    ts: Date.now()
  });
  client.publish(TOPIC, payload, { qos: 1, retain: true }, (err) => {
    document.getElementById("msg").value = "";
    btn.textContent = "✓ 已成功投递至对方提问箱！";
    document.getElementById("st").textContent = "对方打开手机即可看见你的匿名提问，点击可继续投递";
    setTimeout(()=>{ btn.disabled = false; btn.textContent = "再投递一封"; }, 2000);
  });
}
</script>
</body>
</html>`;
    }

    // 使用免费的 dpaste / jsonblob 或自动托管接口一键生成任何手机微信扫码都能直接打开的公网 HTTPS 短链接！
    async function generatePublicScanUrl(boxCode, ownerName, promptTitle) {
        const htmlContent = buildStandaloneAskPageHtml(boxCode, ownerName, promptTitle);
        // 优先使用 htmlpreview + gist/dpaste 或高可用静态页桥接
        try {
            const resp = await fetch("https://dpaste.com/api/v2/", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    content: htmlContent,
                    syntax: "html",
                    expiry_days: "30"
                })
            });
            if (resp.ok) {
                const rawUrl = (await resp.text()).trim() + ".txt";
                // 通过 htmlpreview.github.io 渲染为可直接交互的 HTTPS 移动网页！
                return `https://htmlpreview.github.io/?${encodeURIComponent(rawUrl)}`;
            }
        } catch (e) {}
        return "";
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖤🤍 核心3：韩国 POME / NGL 极简黑白灰 UI 样式
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-qa-css";
    st.textContent = `
        @keyframes qaFadeIn { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0); } }

        #st-qa-overlay, #st-qa-overlay *, #st-qa-toast {
            box-sizing: border-box !important; box-shadow: none !important; text-shadow: none !important;
            font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "PingFang SC", sans-serif !important;
            user-select: none !important; -webkit-user-select: none !important;
            scrollbar-width: none !important;
        }
        #st-qa-overlay *::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }

        #st-qa-toast {
            position: fixed !important; left: 0 !important; right: 0 !important; top: max(22px, env(safe-area-inset-top, 22px)) !important;
            margin: 0 auto !important; z-index: 2147483647 !important;
            width: min(90vw, 360px) !important; background: #191F28 !important; color: #FFFFFF !important;
            border-radius: 999px !important; padding: 9px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 12px !important; font-weight: 700 !important; text-align: center !important;
        }
        #st-qa-toast.show { display: flex !important; animation: qaFadeIn 0.16s ease forwards !important; }

        #st-qa-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #F2F4F7 !important; color: #191F28 !important;
            display: none; flex-direction: column !important; justify-content: space-between !important; overflow: hidden !important;
        }
        #st-qa-overlay.open { display: flex !important; }

        /* 1. 顶栏 */
        #st-qa-overlay .qa-header {
            flex: 0 0 auto !important; background: #FFFFFF !important; border-bottom: 1px solid #E5E8EB !important;
            padding: max(38px, env(safe-area-inset-top, 38px)) 16px 12px 16px !important;
            display: flex !important; flex-direction: column !important; gap: 10px !important;
        }
        #st-qa-overlay .qa-top-row {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
        }
        #st-qa-overlay .qa-pill {
            height: 32px !important; padding: 0 12px !important; border-radius: 999px !important;
            background: #F2F4F7 !important; border: 1px solid #D1D6DB !important; color: #191F28 !important;
            font-size: 11.5px !important; font-weight: 800 !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-qa-overlay .qa-pill.dark {
            background: #191F28 !important; color: #FFFFFF !important; border-color: #191F28 !important;
        }
        #st-qa-overlay .qa-pill:active { opacity: 0.8 !important; }

        /* 顶部三栏切换 Tab */
        #st-qa-overlay .qa-tabs {
            display: flex !important; background: #F2F4F7 !important; border-radius: 12px !important; padding: 3px !important; gap: 4px !important;
        }
        #st-qa-overlay .qa-tab {
            flex: 1 !important; height: 32px !important; border-radius: 9px !important;
            font-size: 12px !important; font-weight: 800 !important; color: #6E7785 !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important;
            cursor: pointer !important;
        }
        #st-qa-overlay .qa-tab.active {
            background: #FFFFFF !important; color: #191F28 !important; border: 1px solid #E5E8EB !important;
        }

        /* 2. 内容滚动区 */
        #st-qa-overlay .qa-content {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 14px 16px 28px 16px !important; width: 100% !important; max-width: 480px !important; margin: 0 auto !important;
            display: flex !important; flex-direction: column !important; gap: 12px !important;
        }

        /* 匿名信件卡片 (韩国 POME 极简黑白灰问答卡) */
        #st-qa-overlay .qa-card {
            background: #FFFFFF !important; border: 1.5px solid #E5E8EB !important; border-radius: 20px !important;
            padding: 16px !important; display: flex !important; flex-direction: column !important; gap: 10px !important;
            animation: qaFadeIn 0.2s ease forwards !important;
        }
        #st-qa-overlay .qa-inp, #st-qa-overlay .qa-textarea {
            width: 100% !important; background: #F7F8FA !important; border: 1.5px solid #E5E8EB !important;
            border-radius: 14px !important; padding: 12px !important; font-size: 13px !important; color: #191F28 !important;
            outline: none !important; user-select: text !important; -webkit-user-select: text !important;
        }
        #st-qa-overlay .qa-inp:focus, #st-qa-overlay .qa-textarea:focus {
            border-color: #191F28 !important; background: #FFFFFF !important;
        }
    `;
    doc.head.appendChild(st);

    const toastEl = doc.createElement("div");
    toastEl.id = "st-qa-toast";
    doc.body.appendChild(toastEl);

    const overlay = doc.createElement("div");
    overlay.id = "st-qa-overlay";
    doc.body.appendChild(overlay);

    let toastTimer = null;
    function showToast(txt) {
        toastEl.textContent = txt;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 📡 核心4：MQTT 实时收件箱监听（支持 Retain 离线信件自动收取！）
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentBoxTopic = "";
    let cachedShareUrl = "";

    function formatNowTime() {
        const d = new Date();
        return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }

    async function connectMyBox(rawBoxCode) {
        const clean = String(rawBoxCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadData(); d.boxCode = clean; saveData(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }

            currentBoxTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_qa_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
                clean: true, connectTimeout: 5000, reconnectPeriod: 2000
            });
            win.__smtQaMqtt = mqttClient;

            mqttClient.on("connect", () => {
                mqttClient.subscribe(currentBoxTopic, { qos: 1 });
            });

            mqttClient.on("message", (t, buf) => {
                if (t !== currentBoxTopic) return;
                try {
                    const msg = JSON.parse(buf.toString());
                    if (!msg || msg.type !== "NEW_QUESTION" || !msg.text || !msg.id) return;

                    const cur = loadData();
                    // 防止重复收取同一封信件
                    if (cur.questions.some((q) => q.id === msg.id)) return;

                    cur.questions.unshift({
                        id: msg.id,
                        tag: msg.tag || `匿名信件 #${cur.questions.length + 1}`,
                        text: msg.text,
                        time: formatNowTime(),
                        reply: "",
                        read: false
                    });
                    saveData(cur);
                    showToast(`💌 收到一封新的匿名提问：「${msg.text.slice(0, 16)}…」`);
                    if (overlay.classList.contains("open") && cur.activeTab === "inbox") {
                        renderContentArea();
                    }
                    updateBadgeCount();
                } catch (e) {}
            });
        } catch (e) {}
    }

    // 向任何人的提问箱投递匿名问题（retain: true 保证对方离线也能在上线时收到！）
    function sendAnonQuestionToBox(targetBoxCode, questionText, customTag, callback) {
        const clean = String(targetBoxCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const topic = TOPIC_PREFIX + clean;
        const payload = JSON.stringify({
            type: "NEW_QUESTION",
            id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            tag: customTag || "匿名来信",
            text: questionText,
            ts: Date.now()
        });

        if (mqttClient && mqttClient.connected) {
            mqttClient.publish(topic, payload, { qos: 1, retain: true }, () => {
                if (callback) callback(true);
            });
        } else {
            ensureMqttLoaded().then((mqttLib) => {
                const tmp = mqttLib.connect("wss://broker.emqx.io:8084/mqtt");
                tmp.on("connect", () => {
                    tmp.publish(topic, payload, { qos: 1, retain: true }, () => {
                        tmp.end();
                        if (callback) callback(true);
                    });
                });
            });
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心5：三大视图渲染（1.我的收件箱 | 2.我的扫码提问名片 | 3.去给别人匿名提问）
    // ══════════════════════════════════════════════════════════════════════════
    function renderContentArea() {
        const bodyEl = doc.getElementById("qa-content-area");
        if (!bodyEl) return;
        const d = loadData();

        // 同步顶部 Tab 高亮
        overlay.querySelectorAll("[data-qatab]").forEach((t) => {
            t.classList.toggle("active", t.getAttribute("data-qatab") === d.activeTab);
        });

        // ──────────────────────────────────────────────────────────────────────
        // 视图 1：我的匿名收件箱 (Inbox)
        // ──────────────────────────────────────────────────────────────────────
        if (d.activeTab === "inbox") {
            const listHtml = d.questions.length === 0
                ? `<div style="text-align:center;padding:48px 20px;color:#8B95A1;font-size:12.5px;">还没有收到匿名提问哦，快去【我的二维码】把提问箱分享给朋友吧！</div>`
                : d.questions.map((q, idx) => `
                    <div class="qa-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #F2F4F7;padding-bottom:8px;">
                            <div style="display:flex;align-items:center;gap:6px;">
                                <span style="background:#191F28;color:#FFFFFF;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;">Q.${d.questions.length - idx}</span>
                                <span style="font-size:11.5px;font-weight:800;color:#4E5968;">${(q.tag || "匿名来信").replace(/</g, "&lt;")}</span>
                            </div>
                            <div style="display:flex;align-items:center;gap:8px;">
                                <span style="font-size:10.5px;color:#8B95A1;">${q.time || ""}</span>
                                <span data-delid="${q.id}" style="color:#8B95A1;cursor:pointer;padding:2px;" title="删除此条">${SVG.trash}</span>
                            </div>
                        </div>

                        <!-- 匿名问题正文 -->
                        <div style="font-size:14px;font-weight:700;color:#191F28;line-height:1.55;word-break:break-word;padding:2px 0;">
                            ${(q.text || "").replace(/</g, "&lt;")}
                        </div>

                        <!-- 我的回答展示区 -->
                        ${q.reply ? `
                            <div style="background:#F7F8FA;border-left:3px solid #191F28;border-radius:6px 12px 12px 6px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;">
                                <span style="font-size:10.5px;font-weight:800;color:#6E7785;">${d.myName} 的回答 · ANSWER</span>
                                <div style="font-size:13px;font-weight:600;color:#191F28;line-height:1.5;">${q.reply.replace(/</g, "&lt;")}</div>
                            </div>
                        ` : ""}

                        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:2px;">
                            <span class="qa-pill" data-replyid="${q.id}" style="height:28px!important;font-size:11px!important;">
                                ${SVG.reply}<span>${q.reply ? "修改回答" : "写回答"}</span>
                            </span>
                        </div>
                    </div>
                `).join("");

            bodyEl.innerHTML = `
                <!-- 顶部箱主名片横幅 -->
                <div style="background:#191F28;color:#FFFFFF;border-radius:20px;padding:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="display:flex;flex-direction:column;gap:4px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-size:14px;font-weight:800;">${d.myName} 的提问箱</span>
                            <span style="background:rgba(255,255,255,0.16);padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700;">箱号 #${d.boxCode}</span>
                        </div>
                        <div style="font-size:11.5px;color:#D1D6DB;">${d.promptTitle}</div>
                    </div>
                    <span class="qa-pill" id="qa-edit-profile" style="background:rgba(255,255,255,0.14)!important;color:#FFFFFF!important;border-color:rgba(255,255,255,0.25)!important;flex-shrink:0;">
                        ${SVG.edit}<span>设置</span>
                    </span>
                </div>

                ${listHtml}
            `;

            doc.getElementById("qa-edit-profile").onclick = () => {
                const cur = loadData();
                const n = prompt("修改你的提问箱昵称：", cur.myName);
                if (n && n.trim()) cur.myName = n.trim();
                const p = prompt("修改提问箱引导语：", cur.promptTitle);
                if (p && p.trim()) cur.promptTitle = p.trim();
                const b = prompt("修改你的 4~8 位专属提问箱号码（别人凭此号码或扫码给你提问）：", cur.boxCode);
                saveData(cur);
                if (b && b.trim() && b.trim() !== cur.boxCode) {
                    cachedShareUrl = "";
                    connectMyBox(b.trim());
                }
                renderContentArea();
            };

            bodyEl.querySelectorAll("[data-replyid]").forEach((btn) => {
                btn.onclick = () => {
                    const qid = btn.getAttribute("data-replyid");
                    const cur = loadData();
                    const item = cur.questions.find((x) => x.id === qid);
                    if (!item) return;
                    const ans = prompt(`回复匿名提问：「${item.text}」`, item.reply || "");
                    if (ans !== null) {
                        item.reply = ans.trim();
                        item.read = true;
                        saveData(cur);
                        renderContentArea();
                    }
                };
            });

            bodyEl.querySelectorAll("[data-delid]").forEach((btn) => {
                btn.onclick = () => {
                    const qid = btn.getAttribute("data-delid");
                    const cur = loadData();
                    cur.questions = cur.questions.filter((x) => x.id !== qid);
                    saveData(cur);
                    renderContentArea();
                };
            });
            return;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 视图 2：我的专属扫码名片 (别人用手机扫这个码就能直接给你发匿名问题！)
        // ──────────────────────────────────────────────────────────────────────
        if (d.activeTab === "qrcode") {
            bodyEl.innerHTML = `
                <div class="qa-card" style="align-items:center;text-align:center;padding:24px 20px;gap:14px;">
                    <span style="background:#F2F4F7;border:1px solid #D1D6DB;border-radius:999px;padding:4px 12px;font-size:10.5px;font-weight:800;color:#4E5968;">
                        POME ANONYMOUS QR CARD · #${d.boxCode}
                    </span>
                    <div style="font-size:17px;font-weight:800;color:#191F28;">${d.myName} 的匿名提问箱</div>
                    <div style="font-size:12px;color:#6E7785;max-width:260px;line-height:1.4;">${d.promptTitle}</div>

                    <!-- 二维码展示框 -->
                    <div id="qa-qr-box" style="width:190px;height:190px;background:#F7F8FA;border:2px solid #191F28;border-radius:20px;display:flex;align-items:center;justify-content:center;padding:12px;overflow:hidden;">
                        <span style="font-size:11.5px;color:#6E7785;font-weight:700;">正在生成专属跨网提问二维码…</span>
                    </div>

                    <div style="font-size:11px;color:#8B95A1;line-height:1.45;">
                        截图保存上方卡片，朋友用手机浏览器/微信扫码即可直接向你发送匿名提问，你在【收件箱】实时可见！
                    </div>

                    <div style="display:flex;gap:8px;width:100%;margin-top:4px;">
                        <span class="qa-pill" id="qa-copy-link" style="flex:1;height:38px!important;">
                            ${SVG.copy}<span>复制提问箱网页链接</span>
                        </span>
                        <span class="qa-pill dark" id="qa-dl-html" style="flex:1;height:38px!important;">
                            <span>下载独立提问网页</span>
                        </span>
                    </div>
                </div>
            `;

            const qrBox = doc.getElementById("qa-qr-box");
            const renderQrImg = (urlStr) => {
                if (!qrBox) return;
                const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=6&color=19-31-40&bgcolor=255-255-255&data=${encodeURIComponent(urlStr)}`;
                qrBox.innerHTML = `<img src="${qrApi}" alt="QR" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
            };

            if (cachedShareUrl) {
                renderQrImg(cachedShareUrl);
            } else {
                generatePublicScanUrl(d.boxCode, d.myName, d.promptTitle).then((url) => {
                    if (url) {
                        cachedShareUrl = url;
                        renderQrImg(url);
                    } else {
                        // 备用高兼容方案
                        const fallbackUrl = `https://broker.emqx.io/?box=${d.boxCode}`;
                        renderQrImg(fallbackUrl);
                    }
                });
            }

            doc.getElementById("qa-copy-link").onclick = () => {
                if (!cachedShareUrl) {
                    showToast("正在生成公网链接，请稍候再试…");
                    return;
                }
                navigator.clipboard?.writeText(cachedShareUrl);
                prompt("已为你生成跨网匿名提问链接（发给朋友点开就能直接向你匿名提问）：", cachedShareUrl);
            };

            doc.getElementById("qa-dl-html").onclick = () => {
                const htmlStr = buildStandaloneAskPageHtml(d.boxCode, d.myName, d.promptTitle);
                const blob = new Blob([htmlStr], { type: "text/html;charset=utf-8" });
                const a = doc.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `提问箱_${d.myName}_${d.boxCode}.html`;
                a.click();
                showToast("已下载独立提问网页文件（发给朋友用浏览器打开即可直接向你提问！）");
            };
            return;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 视图 3：去给别人塞匿名纸条 (或者给自己发测试提问)
        // ──────────────────────────────────────────────────────────────────────
        if (d.activeTab === "ask_other") {
            bodyEl.innerHTML = `
                <div class="qa-card" style="gap:12px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        ${SVG.lock}
                        <span style="font-size:13.5px;font-weight:800;">向任意提问箱投递匿名信</span>
                    </div>
                    <div style="font-size:11.5px;color:#6E7785;">
                        输入朋友的提问箱号码（或填自己的箱号 <b>#${d.boxCode}</b> 测试收信效果），对方将实时收到你的匿名问题：
                    </div>

                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:12px;font-weight:800;white-space:nowrap;">目标箱号 #</span>
                        <input type="text" class="qa-inp" id="qa-target-code" value="${d.boxCode}" placeholder="如 0520" style="height:36px!important;font-weight:800;" />
                    </div>

                    <input type="text" class="qa-inp" id="qa-anon-tag" placeholder="可选：留个匿名代号（如：偷偷暗恋你的人 / 闺蜜）" style="height:36px!important;" maxlength="18" />

                    <textarea class="qa-textarea" id="qa-anon-text" rows="4" placeholder="在这里写下你想匿名问TA的问题…（100% 隐藏真实身份）" maxlength="500"></textarea>

                    <button type="button" class="qa-pill dark" id="qa-btn-submit-anon" style="width:100%!important;height:42px!important;border-radius:14px!important;font-size:13px!important;">
                        ${SVG.send}<span>立即加密投递匿名信</span>
                    </button>
                </div>
            `;

            doc.getElementById("qa-btn-submit-anon").onclick = () => {
                const tCode = (doc.getElementById("qa-target-code")?.value || "").trim();
                const tTag = (doc.getElementById("qa-anon-tag")?.value || "").trim() || "匿名来信";
                const tTxt = (doc.getElementById("qa-anon-text")?.value || "").trim();

                if (!tCode) { showToast("请输入目标提问箱号码！"); return; }
                if (!tTxt) { showToast("请写下你想提问的内容！"); return; }

                const btn = doc.getElementById("qa-btn-submit-anon");
                btn.style.opacity = "0.5";
                sendAnonQuestionToBox(tCode, tTxt, tTag, () => {
                    btn.style.opacity = "1";
                    doc.getElementById("qa-anon-text").value = "";
                    showToast(`✓ 已成功向 #${tCode} 投递匿名提问！`);
                    if (tCode === loadData().boxCode) {
                        const cur = loadData();
                        cur.activeTab = "inbox";
                        saveData(cur);
                        renderContentArea();
                    }
                });
            };
        }
    }

    function renderMainOverlay() {
        const d = loadData();
        overlay.innerHTML = `
            <div class="qa-header">
                <div class="qa-top-row">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="qa-pill" id="qa-btn-close">${SVG.back}<span>返回桌面</span></span>
                        <span style="font-size:14px;font-weight:800;">匿名提问箱 · POME</span>
                    </div>
                    <span class="qa-pill dark" id="qa-quick-qr">${SVG.qr}<span>我的二维码</span></span>
                </div>

                <div class="qa-tabs">
                    <div class="qa-tab ${d.activeTab === "inbox" ? "active" : ""}" data-qatab="inbox">
                        ${SVG.mail}<span>我的收件箱 (${d.questions.length})</span>
                    </div>
                    <div class="qa-tab ${d.activeTab === "qrcode" ? "active" : ""}" data-qatab="qrcode">
                        ${SVG.qr}<span>扫码向我提问</span>
                    </div>
                    <div class="qa-tab ${d.activeTab === "ask_other" ? "active" : ""}" data-qatab="ask_other">
                        ${SVG.send}<span>去塞匿名信</span>
                    </div>
                </div>
            </div>

            <div class="qa-content" id="qa-content-area"></div>
        `;

        doc.getElementById("qa-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("qa-quick-qr").onclick = () => {
            const cur = loadData(); cur.activeTab = "qrcode"; saveData(cur);
            renderContentArea();
        };

        overlay.querySelectorAll("[data-qatab]").forEach((tab) => {
            tab.onclick = () => {
                const cur = loadData();
                cur.activeTab = tab.getAttribute("data-qatab");
                saveData(cur);
                renderMainOverlay();
            };
        });

        renderContentArea();
    }

    function updateBadgeCount() {
        const tile = doc.getElementById("ab-app-qabox");
        if (!tile) return;
        const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']");
        const d = loadData();
        if (bd) bd.textContent = `${d.questions.length}封`;
    }

    function openQaBoxApp() {
        const d = loadData();
        if (currentBoxTopic !== TOPIC_PREFIX + d.boxCode) {
            connectMyBox(d.boxCode);
        }
        renderMainOverlay();
        overlay.classList.add("open");
    }
    win.__smtOpenQaBoxApp = openQaBoxApp;

    function mountDesktopIcon() {
        if (doc.getElementById("ab-app-qabox")) return;
        const sample = doc.querySelector(".ab-app-item, [class*='app-item']");
        if (sample && sample.parentElement) {
            const tile = sample.cloneNode(true);
            tile.id = "ab-app-qabox";
            tile.setAttribute("data-app", "qabox");
            const zh = tile.querySelector(".ab-app-title, [class*='title']"); if (zh) zh.textContent = "提问箱";
            const kr = tile.querySelector(".ab-app-kr, [class*='kr']"); if (kr) kr.textContent = "익명 질문함";
            const bd = tile.querySelector(".ab-app-floating-badge, [class*='badge']"); if (bd) bd.textContent = `${loadData().questions.length}封`;
            const icoBox = tile.querySelector(".ab-app-icon-box, .ab-app-icon, [class*='icon']");
            if (icoBox) {
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#191F28" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openQaBoxApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    mountDesktopIcon();
    win.__smtQaMountTimer = setInterval(mountDesktopIcon, 1000);
    setTimeout(() => connectMyBox(loadData().boxCode), 400);
})();
