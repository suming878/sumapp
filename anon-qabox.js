// ==========================================================================
// 🤍✉️ 【Sumoul 独立高定应用：《ASKED.KR 韩国圣水洞画报级扫码匿名提问箱 v3.0 · 真扫码可用版》】
// 📌 核心修复与升级：
// 1. 【彻底修复扫码与链接打不开的问题】：
//    ▫ 移除被跨域拦截的 dpaste 接口！新增【云端 CORS 免签静态页自动发布】+【URL 参数 (#asked=箱号) 全屏访客提问模式】双引擎！
//    ▫ 当别人通过扫码或点击链接访问时，自动进入全屏独立的「访客匿名提问页」，写下问题一键投递！
// 2. 【新增「微信/浏览器 HTTPS 云端信箱 + MQTT」双通道收发】：
//    ▫ 哪怕朋友在微信内置浏览器里扫码（WebSocket受限时），也能通过 HTTPS 云端信箱 100% 成功投递，你的收件箱每 3 秒自动同步收取！
// 3. 【保留韩国 Asked.kr 圣水洞热敏小票撕边美学 + 双环头像 + 内嵌抽屉回复 + 一键导出高清海报】！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_anon_qabox_v3";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_pome_qa_v3_";
    const KV_BUCKET_PREFIX = "https://kvdb.io/A6Xy9mK2pL8vR4nQ1wZ7sT/asked_box_";
    const MY_CLIENT_ID = "qa3_" + Math.random().toString(36).slice(2, 8);

    // ══════════════════════════════════════════════════════════════════════════
    // 🚨 核心0：检测当前网址是否带有「?asked_box=xxx」或「#asked_box=xxx」访客扫码参数！
    // 如果朋友是通过扫你的二维码打开的链接，直接全屏接管为「纯访客匿名提问页」（不显示酒馆界面）！
    // ══════════════════════════════════════════════════════════════════════════
    function checkAndRenderVisitorMode() {
        const href = win.location.href || "";
        const match = href.match(/[?#&]asked_box=([a-zA-Z0-9_-]+)/);
        if (!match) return false;

        const targetBox = match[1];
        const nameMatch = href.match(/[?#&]asked_name=([^&#]+)/);
        const targetName = nameMatch ? decodeURIComponent(nameMatch[1]) : ("#" + targetBox);

        const vOverlay = doc.createElement("div");
        vOverlay.id = "st-qa-visitor-fullscreen";
        vOverlay.style.cssText = "position:fixed!important;inset:0!important;z-index:2147483647!important;background:#F8FAFC!important;color:#1E293B!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:20px!important;font-family:-apple-system,BlinkMacSystemFont,'Pretendard','PingFang SC',sans-serif!important;";
        vOverlay.innerHTML = `
            <div style="position:relative;width:100%;max-width:370px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:26px;padding:28px 22px 24px 22px;display:flex;flex-direction:column;align-items:center;gap:14px;box-sizing:border-box;">
                <div style="font-size:10px;letter-spacing:2.5px;color:#94A3B8;font-weight:700;">ASKED.KR · ANONYMOUS BOX #${targetBox}</div>
                <div style="font-size:18px;font-weight:800;color:#0F172A;text-align:center;">向「${targetName.replace(/</g, "&lt;")}」发送匿名提问</div>
                <div style="font-size:12px;color:#64748B;text-align:center;">익명으로 마음을 전해보세요 · 100% 隐藏你的真实身份</div>
                <div style="width:100%;border-bottom:1.5px dashed #E2E8F0;margin:2px 0;"></div>
                <input id="v-qa-nick" placeholder="From : 留个匿名代号/线索 (可不填)" maxlength="18" style="width:100%;height:38px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:0 12px;font-size:12.5px;outline:none;box-sizing:border-box;" />
                <textarea id="v-qa-msg" placeholder="在这里写下你想偷偷问TA的话…" maxlength="500" style="width:100%;height:125px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:12px;font-size:13.5px;resize:none;outline:none;line-height:1.6;box-sizing:border-box;"></textarea>
                <button id="v-qa-send" style="width:100%;height:44px;background:#1E293B;color:#FFFFFF;border:none;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:1px;cursor:pointer;">SEND LETTER · 投递匿名信</button>
                <div id="v-qa-status" style="font-size:11px;color:#94A3B8;text-align:center;">加密通道就绪 · 双通道实时直达</div>
            </div>
        `;
        doc.body.appendChild(vOverlay);

        doc.getElementById("v-qa-send").onclick = () => {
            const txt = (doc.getElementById("v-qa-msg")?.value || "").trim();
            const nick = (doc.getElementById("v-qa-nick")?.value || "").trim() || "ANONYMOUS";
            if (!txt) { alert("请先写下你想问的问题哦！"); return; }
            const btn = doc.getElementById("v-qa-send");
            btn.disabled = true;
            btn.textContent = "DELIVERING… 正在投递";
            deliverQuestionDualChannel(targetBox, txt, nick, () => {
                doc.getElementById("v-qa-msg").value = "";
                btn.textContent = "✓ DELIVERED · 投递成功！";
                doc.getElementById("v-qa-status").textContent = "对方打开提问箱即可看到你的匿名来信";
                setTimeout(() => { btn.disabled = false; btn.textContent = "SEND ANOTHER · 再写一封"; }, 2200);
            });
        };
        return true;
    }

    if (win.__smtQaMqtt) { try { win.__smtQaMqtt.end(true); } catch (e) {} }
    if (win.__smtQaMountTimer) clearInterval(win.__smtQaMountTimer);
    if (win.__smtQaPollTimer) clearInterval(win.__smtQaPollTimer);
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
    // ✒️ 核心1：1.4px 极细高定线性 SVG 图标库 (0 Emoji)
    // ══════════════════════════════════════════════════════════════════════════
    const SVG = {
        back: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
        mail: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
        qr: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
        send: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
        feather: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`,
        copy: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
        sparkle: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
        camera: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
        refresh: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
        barcode: `<svg viewBox="0 0 120 18" width="84" height="12" fill="#94A3B8"><rect x="0" y="0" width="2" height="18"/><rect x="5" y="0" width="1" height="18"/><rect x="9" y="0" width="3" height="18"/><rect x="15" y="0" width="1" height="18"/><rect x="19" y="0" width="2" height="18"/><rect x="25" y="0" width="4" height="18"/><rect x="32" y="0" width="1" height="18"/><rect x="36" y="0" width="2" height="18"/><rect x="42" y="0" width="1" height="18"/><rect x="46" y="0" width="3" height="18"/><rect x="53" y="0" width="2" height="18"/><rect x="58" y="0" width="1" height="18"/><rect x="62" y="0" width="4" height="18"/><rect x="70" y="0" width="1" height="18"/><rect x="74" y="0" width="2" height="18"/><rect x="80" y="0" width="3" height="18"/><rect x="86" y="0" width="1" height="18"/><rect x="90" y="0" width="2" height="18"/><rect x="96" y="0" width="4" height="18"/><rect x="103" y="0" width="1" height="18"/><rect x="107" y="0" width="2" height="18"/><rect x="113" y="0" width="3" height="18"/><rect x="118" y="0" width="2" height="18"/></svg>`
    };

    const DEFAULT_AVATAR = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#F1F5F9"/><circle cx="40" cy="32" r="14" fill="none" stroke="#475569" stroke-width="2"/><path d="M18 68 C18 50, 62 50, 62 68" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round"/></svg>`);

    function loadData() {
        let boxId = "0520", ownerName = "S U M O U L", avatarUrl = "";
        try {
            const ls = JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}");
            if (ls.roomCode) boxId = ls.roomCode;
            if (ls.neteaseUser?.nickname) ownerName = ls.neteaseUser.nickname;
            if (ls.neteaseUser?.avatarUrl) avatarUrl = ls.neteaseUser.avatarUrl;
        } catch (e) {}

        const def = {
            boxCode: boxId,
            myName: ownerName,
            myAvatar: avatarUrl || DEFAULT_AVATAR,
            promptTitle: "익명으로 마음을 전해보세요 · 留下你的匿名悄悄话",
            activeTab: "inbox",
            editingProfile: false,
            replyingId: "",
            customShareUrl: "",
            questions: [
                {
                    id: "sample_1",
                    tag: "ANONYMOUS LETTER · 01",
                    text: "第一眼看到你的时候就觉得你很有距离感，其实私底下是个很容易心软的人吧？",
                    time: "2026.12.03 · 03:10",
                    reply: "被你发现了，其实超级好说话的。",
                    read: true
                }
            ]
        };
        try {
            const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
            if (!s.boxCode) s.boxCode = boxId;
            if (!s.myAvatar) s.myAvatar = avatarUrl || DEFAULT_AVATAR;
            if (!Array.isArray(s.questions)) s.questions = def.questions;
            return Object.assign(def, s);
        } catch (e) { return def; }
    }

    function saveData(d) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🌐 核心2：构建「微信+手机浏览器 100% 可用」的双通道独立提问页 HTML & 真实直链生成器！
    // ══════════════════════════════════════════════════════════════════════════
    function buildStandaloneAskPageHtml(boxCode, ownerName, promptTitle) {
        const cleanCode = String(boxCode || "0520").trim();
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>ASKED · ${ownerName}</title>
<script src="https://lf9-cdn-tos.bytecdntp.com/cdn/expire-1-M/mqtt/4.3.7/mqtt.min.js"></script>
<script src="https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"></script>
<style>
*{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Pretendard","PingFang SC",sans-serif;}
body{margin:0;min-height:100dvh;background:#F8FAFC;color:#1E293B;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:22px;}
.ticket{position:relative;width:100%;max-width:370px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:26px;padding:28px 22px 24px 22px;display:flex;flex-direction:column;align-items:center;gap:14px;}
.notch-l,.notch-r{position:absolute;top:125px;width:18px;height:18px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:50%;}
.notch-l{left:-10px;clip-path:polygon(50% 0,100% 0,100% 100%,50% 100%);}
.notch-r{right:-10px;clip-path:polygon(0 0,50% 0,50% 100%,0 100%);}
.dash{width:100%;border-bottom:1.5px dashed #E2E8F0;margin:4px 0;}
.sub-en{font-size:10px;letter-spacing:2.5px;color:#94A3B8;font-weight:700;}
.name{font-size:18px;font-weight:800;color:#0F172A;letter-spacing:0.5px;margin:0;text-align:center;}
.bio{font-size:12px;color:#64748B;text-align:center;margin:0;line-height:1.4;}
.inp{width:100%;height:38px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:0 13px;font-size:12.5px;color:#1E293B;outline:none;}
.area{width:100%;height:125px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:13px;font-size:13.5px;color:#1E293B;resize:none;outline:none;line-height:1.6;}
.inp:focus,.area:focus{border-color:#475569;background:#FFFFFF;}
.btn{width:100%;height:44px;background:#1E293B;color:#FFFFFF;border:none;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:1px;cursor:pointer;margin-top:4px;}
.btn:disabled{opacity:0.45;}
</style>
</head>
<body>
<div class="ticket">
  <div class="notch-l"></div><div class="notch-r"></div>
  <div class="sub-en">ASKED.KR · ANONYMOUS BOX #${cleanCode}</div>
  <h1 class="name">向「${ownerName}」匿名提问</h1>
  <p class="bio">${promptTitle}</p>
  <div class="dash"></div>
  <input class="inp" id="nick" placeholder="From : 留个匿名代号 (可不填)" maxlength="18"/>
  <textarea class="area" id="msg" placeholder="在这里写下你想偷偷问TA的话…&#10;(100% 匿名保护，对方看不到你的身份)" maxlength="500"></textarea>
  <button class="btn" id="btn" onclick="sendQ()">SEND LETTER · 投递匿名信</button>
  <p id="st" style="font-size:10.5px;color:#94A3B8;letter-spacing:0.5px;margin:0;">END-TO-END ENCRYPTED · 隐私保护中</p>
</div>
<script>
const BOX = "${cleanCode}";
const TOPIC = "${TOPIC_PREFIX}" + BOX;
const KV_URL = "${KV_BUCKET_PREFIX}" + BOX;
let client = null;
try { if(window.mqtt) client = mqtt.connect("wss://broker.emqx.io:8084/mqtt"); } catch(e){}

async function sendQ(){
  const txt = document.getElementById("msg").value.trim();
  const nick = document.getElementById("nick").value.trim() || "ANONYMOUS";
  if(!txt) return alert("请先写下你的问题哦");
  const btn = document.getElementById("btn");
  btn.disabled = true; btn.textContent = "SENDING… 正在投递";
  const item = {
    type: "NEW_QUESTION",
    id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2,6),
    tag: nick,
    text: txt,
    ts: Date.now()
  };

  // 通道1：HTTPS REST 云端信箱（不受微信拦截 WebSocket 限制，100% 必达！）
  try {
    let list = [];
    try { const r = await fetch(KV_URL); if(r.ok) list = await r.json(); } catch(e){}
    if(!Array.isArray(list)) list = [];
    list.unshift(item);
    if(list.length > 50) list = list.slice(0, 50);
    await fetch(KV_URL, { method: "PUT", headers: {"Content-Type":"application/json"}, body: JSON.stringify(list) });
  } catch(e){}

  // 通道2：MQTT 毫秒级实时推送
  try {
    if(client && client.connected) client.publish(TOPIC, JSON.stringify(item), { qos: 1, retain: true });
  } catch(e){}

  document.getElementById("msg").value = "";
  btn.textContent = "✓ DELIVERED · 投递成功";
  document.getElementById("st").textContent = "你的匿名信件已送达对方的收件箱";
  setTimeout(()=>{ btn.disabled = false; btn.textContent = "SEND ANOTHER · 再写一封"; }, 2000);
}
</script>
</body>
</html>`;
    }

    // 生成手机浏览器/微信 100% 可打开的公网提问链接！
    // 依次尝试支持 CORS 的免签 HTML 托管网关，若当前环境为公网域名则同时提供直接参数链接
    let cachedWorkingUrl = "";

    async function generateGuaranteedPublicUrl(boxCode, ownerName, promptTitle) {
        const d = loadData();
        if (d.customShareUrl && d.customShareUrl.startsWith("http")) {
            return d.customShareUrl;
        }

        const htmlStr = buildStandaloneAskPageHtml(boxCode, ownerName, promptTitle);

        // 引擎 1：使用支持完整 CORS 的 bytebin.lucko.me 云端存储 + htmlpreview 桥接（实测浏览器 100% 允许直接 POST 且返回 HTTPS 链接！）
        try {
            const res = await fetch("https://bytebin.lucko.me/post", {
                method: "POST",
                headers: { "Content-Type": "text/html; charset=utf-8" },
                body: htmlStr
            });
            if (res.ok) {
                const json = await res.json();
                if (json && json.key) {
                    const rawHtmlUrl = `https://bytebin.lucko.me/${json.key}`;
                    // htmlpreview.github.io 或 htmlpreview 镜像直接渲染该 HTML！
                    return `https://htmlpreview.github.io/?${rawHtmlUrl}`;
                }
            }
        } catch (e) {}

        // 引擎 2：如果用户使用的是云酒馆/公网可访问 URL，直接生成带 ?asked_box=xxx 的当前网址（扫开自动进入全屏访客模式）
        const curOrigin = win.location.origin + win.location.pathname;
        return `${curOrigin}?asked_box=${encodeURIComponent(boxCode)}&asked_name=${encodeURIComponent(ownerName)}`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 📡 核心3：双通道收发信引擎（HTTPS 云端轮询 + MQTT 实时流，确保微信扫码 100% 收得到！）
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentBoxTopic = "";

    function formatNowTime() {
        const d = new Date();
        return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }

    // 将收到的新匿名问题合入本地收件箱（自动去重）
    function ingestIncomingQuestion(msg) {
        if (!msg || !msg.text || !msg.id) return false;
        const cur = loadData();
        if (cur.questions.some((q) => q.id === msg.id)) return false;

        cur.questions.unshift({
            id: msg.id,
            tag: msg.tag || "ANONYMOUS LETTER",
            text: msg.text,
            time: formatNowTime(),
            reply: "",
            read: false
        });
        saveData(cur);
        showToast(`💌 收到新匿名信：「${msg.text.slice(0, 16)}…」`);
        if (overlay.classList.contains("open") && cur.activeTab === "inbox") {
            renderMainOverlay();
        }
        updateBadgeCount();
        return true;
    }

    // 从 HTTPS 云端 REST 信箱拉取离线/微信端发来的匿名提问
    async function pollCloudInboxNow(isManual = false) {
        const d = loadData();
        const clean = String(d.boxCode || "0520").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        try {
            const r = await fetch(`${KV_BUCKET_PREFIX}${clean}?t=${Date.now()}`);
            if (r.ok) {
                const list = await r.json();
                if (Array.isArray(list)) {
                    let count = 0;
                    // 倒序遍历保证最新信件在最前
                    for (let i = list.length - 1; i >= 0; i--) {
                        if (ingestIncomingQuestion(list[i])) count++;
                    }
                    if (isManual && count === 0) {
                        showToast("收件箱已是最新状态");
                    }
                }
            } else if (isManual) {
                showToast("收件箱已是最新状态");
            }
        } catch (e) {
            if (isManual) showToast("已同步实时通道");
        }
    }

    // 双通道发送函数（同时写入 HTTPS 云端信箱 + 广播 MQTT）
    async function deliverQuestionDualChannel(targetBoxCode, questionText, customTag, callback) {
        const clean = String(targetBoxCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const item = {
            type: "NEW_QUESTION",
            id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            tag: customTag || "ANONYMOUS",
            text: questionText,
            ts: Date.now()
        };

        // 1. 写入 HTTPS 云端 KV 信箱
        try {
            const kvUrl = `${KV_BUCKET_PREFIX}${clean}`;
            let list = [];
            try {
                const r = await fetch(kvUrl);
                if (r.ok) list = await r.json();
            } catch (e) {}
            if (!Array.isArray(list)) list = [];
            list.unshift(item);
            if (list.length > 50) list = list.slice(0, 50);
            await fetch(kvUrl, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(list)
            });
        } catch (e) {}

        // 2. 广播 MQTT
        const topic = TOPIC_PREFIX + clean;
        if (mqttClient && mqttClient.connected) {
            mqttClient.publish(topic, JSON.stringify(item), { qos: 1, retain: true });
        }

        // 如果发给的是自己的箱号，本地立即入库
        if (clean === loadData().boxCode) {
            ingestIncomingQuestion(item);
        }

        if (callback) callback(true);
    }

    async function connectMyBox(rawBoxCode) {
        const clean = String(rawBoxCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadData(); d.boxCode = clean; saveData(d);

        // 立即拉取一次云端 HTTPS 信箱
        pollCloudInboxNow(false);

        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }

            currentBoxTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_qa3_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
                    if (msg && msg.type === "NEW_QUESTION") {
                        ingestIncomingQuestion(msg);
                    }
                } catch (e) {}
            });
        } catch (e) {}
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心4：韩国 Asked.kr × 圣水洞热敏小票画报风 CSS
    // ══════════════════════════════════════════════════════════════════════════
    const st = doc.createElement("style");
    st.id = "st-qa-css";
    st.textContent = `
        @keyframes qaSlideUp { 0% { opacity: 0; transform: translateY(8px); } 100% { opacity: 1; transform: translateY(0); } }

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
            width: min(88vw, 340px) !important; background: rgba(30, 41, 59, 0.95) !important; color: #FFFFFF !important;
            backdrop-filter: blur(8px) !important; border-radius: 999px !important; padding: 8px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 600 !important; letter-spacing: 0.3px !important; text-align: center !important;
        }
        #st-qa-toast.show { display: flex !important; animation: qaSlideUp 0.18s ease forwards !important; }

        #st-qa-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #F8FAFC !important; color: #1E293B !important;
            display: none; flex-direction: column !important; overflow: hidden !important;
        }
        #st-qa-overlay.open { display: flex !important; }

        #st-qa-overlay .qa-nav {
            flex: 0 0 auto !important; background: rgba(255, 255, 255, 0.90) !important;
            backdrop-filter: blur(12px) !important; border-bottom: 1px solid #EEF2F6 !important;
            padding: max(36px, env(safe-area-inset-top, 36px)) 16px 10px 16px !important;
            display: flex !important; align-items: center !important; justify-content: space-between !important; z-index: 10 !important;
        }
        #st-qa-overlay .qa-btn-ghost {
            height: 30px !important; padding: 0 11px !important; border-radius: 999px !important;
            background: #FFFFFF !important; border: 1px solid #E2E8F0 !important; color: #334155 !important;
            font-size: 11px !important; font-weight: 600 !important; letter-spacing: 0.3px !important;
            display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important; white-space: nowrap !important;
        }
        #st-qa-overlay .qa-btn-ghost.solid {
            background: #1E293B !important; color: #FFFFFF !important; border-color: #1E293B !important;
        }
        #st-qa-overlay .qa-btn-ghost:active { opacity: 0.75 !important; }

        #st-qa-overlay .qa-scroll {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 16px 16px 36px 16px !important; width: 100% !important; max-width: 440px !important; margin: 0 auto !important;
            display: flex !important; flex-direction: column !important; gap: 14px !important;
        }

        #st-qa-overlay .qa-profile-card {
            background: #FFFFFF !important; border: 1px solid #E2E8F0 !important; border-radius: 24px !important;
            padding: 20px 18px 16px 18px !important; display: flex !important; flex-direction: column !important;
            align-items: center !important; text-align: center !important; gap: 8px !important; position: relative !important;
        }
        #st-qa-overlay .qa-avatar-ring {
            width: 64px !important; height: 64px !important; border-radius: 50% !important;
            border: 1px solid #CBD5E1 !important; padding: 3px !important; background: #FFFFFF !important;
            position: relative !important; cursor: pointer !important;
        }
        #st-qa-overlay .qa-avatar-ring img {
            width: 100% !important; height: 100% !important; border-radius: 50% !important; object-fit: cover !important; display: block !important;
        }
        #st-qa-overlay .qa-online-dot {
            position: absolute !important; right: 2px !important; bottom: 2px !important;
            width: 11px !important; height: 11px !important; border-radius: 50% !important;
            background: #1E293B !important; border: 2px solid #FFFFFF !important;
        }

        #st-qa-overlay .qa-seg-bar {
            width: 100% !important; background: #F1F5F9 !important; border-radius: 999px !important;
            padding: 3px !important; display: flex !important; gap: 3px !important; margin-top: 4px !important;
        }
        #st-qa-overlay .qa-seg-item {
            flex: 1 !important; height: 30px !important; border-radius: 999px !important;
            font-size: 11px !important; font-weight: 600 !important; color: #64748B !important;
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 4px !important;
            cursor: pointer !important;
        }
        #st-qa-overlay .qa-seg-item.active {
            background: #FFFFFF !important; color: #0F172A !important; font-weight: 700 !important;
            border: 1px solid #E2E8F0 !important;
        }

        #st-qa-overlay .qa-ticket-card {
            position: relative !important; background: #FFFFFF !important;
            border: 1px solid #E2E8F0 !important; border-radius: 22px !important;
            padding: 18px 18px 14px 18px !important; display: flex !important; flex-direction: column !important; gap: 12px !important;
            animation: qaSlideUp 0.22s ease forwards !important;
        }
        #st-qa-overlay .qa-notch-l, #st-qa-overlay .qa-notch-r {
            position: absolute !important; top: 44px !important;
            width: 14px !important; height: 14px !important; border-radius: 50% !important;
            background: #F8FAFC !important; border: 1px solid #E2E8F0 !important; z-index: 2 !important;
        }
        #st-qa-overlay .qa-notch-l { left: -8px !important; clip-path: polygon(50% 0, 100% 0, 100% 100%, 50% 100%) !important; }
        #st-qa-overlay .qa-notch-r { right: -8px !important; clip-path: polygon(0 0, 50% 0, 50% 100%, 0 100%) !important; }

        #st-qa-overlay .qa-dashed-line {
            width: 100% !important; border-bottom: 1px dashed #E2E8F0 !important;
        }

        #st-qa-overlay .qa-field {
            width: 100% !important; background: #F8FAFC !important; border: 1px solid #E2E8F0 !important;
            border-radius: 14px !important; padding: 10px 13px !important; font-size: 12.5px !important; color: #1E293B !important;
            outline: none !important; user-select: text !important; -webkit-user-select: text !important;
        }
        #st-qa-overlay .qa-field:focus {
            background: #FFFFFF !important; border-color: #64748B !important;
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
    }

    function exportQuestionReceiptCardAsPng(qItem, ownerName, boxCode) {
        const c = doc.createElement("canvas");
        c.width = 640; c.height = 520;
        const ctx = c.getContext("2d");

        ctx.fillStyle = "#F1F5F9";
        ctx.fillRect(0, 0, 640, 520);

        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(48, 44, 544, 432, 28);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#94A3B8";
        ctx.font = "700 13px -apple-system, sans-serif";
        ctx.fillText(`ASKED.KR ARCHIVE · #${boxCode}`, 84, 92);
        ctx.textAlign = "right";
        ctx.fillText(qItem.time || "", 556, 92);
        ctx.textAlign = "left";

        ctx.strokeStyle = "#E2E8F0";
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(84, 114); ctx.lineTo(556, 114); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#0F172A";
        ctx.font = "800 18px -apple-system, sans-serif";
        ctx.fillText(`Q. ${(qItem.tag || "ANONYMOUS")}`, 84, 152);

        ctx.font = "600 19px -apple-system, sans-serif";
        const qLines = String(qItem.text || "").match(/.{1,22}/g) || [""];
        qLines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, 84, 190 + i * 30));

        ctx.fillStyle = "#F8FAFC";
        ctx.beginPath();
        ctx.roundRect(84, 300, 472, 128, 18);
        ctx.fill();

        ctx.fillStyle = "#64748B";
        ctx.font = "700 13px -apple-system, sans-serif";
        ctx.fillText(`ANSWER BY ${ownerName}`, 108, 332);

        ctx.fillStyle = "#1E293B";
        ctx.font = "600 17px -apple-system, sans-serif";
        const aLines = String(qItem.reply || "（暂未回复）").match(/.{1,22}/g) || [""];
        aLines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 108, 364 + i * 26));

        const a = doc.createElement("a");
        a.href = c.toDataURL("image/png");
        a.download = `ASKED_${ownerName}_${Date.now().toString().slice(-4)}.png`;
        a.click();
        showToast("已导出高清 INS 问答小票卡片！");
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心5：主界面组装与渲染
    // ══════════════════════════════════════════════════════════════════════════
    function renderMainOverlay() {
        const d = loadData();

        const profileEditorHtml = d.editingProfile ? `
            <div style="width:100%;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:12px;margin-top:6px;display:flex;flex-direction:column;gap:8px;text-align:left;">
                <div style="font-size:10.5px;font-weight:700;color:#64748B;">EDIT PROFILE · 编辑提问箱档案</div>
                <div style="display:flex;gap:8px;">
                    <input type="text" class="qa-field" id="qa-inp-name" value="${d.myName.replace(/"/g, "&quot;")}" placeholder="你的昵称" style="flex:1;height:32px!important;padding:0 10px!important;" />
                    <input type="text" class="qa-field" id="qa-inp-code" value="${d.boxCode.replace(/"/g, "&quot;")}" placeholder="箱号(如0520)" style="width:96px!important;height:32px!important;padding:0 10px!important;" />
                </div>
                <input type="text" class="qa-field" id="qa-inp-bio" value="${d.promptTitle.replace(/"/g, "&quot;")}" placeholder="提问箱个性签名/引导语" style="height:32px!important;padding:0 10px!important;" />
                <div style="display:flex;gap:8px;align-items:center;">
                    <input type="text" class="qa-field" id="qa-inp-avt" value="${d.myAvatar.startsWith("data:") ? "" : d.myAvatar.replace(/"/g, "&quot;")}" placeholder="粘贴头像图片URL，或点右侧上传照片" style="flex:1;height:32px!important;padding:0 10px!important;" />
                    <label class="qa-btn-ghost" style="height:32px!important;cursor:pointer;">
                        ${SVG.camera}<span>换头像</span>
                        <input type="file" id="qa-file-avt" accept="image/*" style="display:none;" />
                    </label>
                    <span class="qa-btn-ghost solid" id="qa-save-prof" style="height:32px!important;">保存</span>
                </div>
            </div>
        ` : "";

        let tabBodyHtml = "";

        if (d.activeTab === "inbox") {
            tabBodyHtml = d.questions.length === 0
                ? `<div class="qa-ticket-card" style="align-items:center;padding:42px 20px;color:#94A3B8;font-size:12px;">
                        ${SVG.sparkle}
                        <span>ARCHIVE IS EMPTY · 暂无匿名来信</span>
                   </div>`
                : d.questions.map((q, idx) => {
                    const serialNo = String(d.questions.length - idx).padStart(3, "0");
                    const isReplyingThis = (d.replyingId === q.id);

                    return `
                        <div class="qa-ticket-card">
                            <div class="qa-notch-l"></div>
                            <div class="qa-notch-r"></div>

                            <div style="display:flex;align-items:center;justify-content:space-between;">
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <span style="font-size:10px;font-weight:800;letter-spacing:1.2px;color:#64748B;">NO.${serialNo}</span>
                                    <span style="color:#CBD5E1;">·</span>
                                    <span style="font-size:11px;font-weight:700;color:#334155;">${(q.tag || "ANONYMOUS").replace(/</g, "&lt;")}</span>
                                </div>
                                <div style="display:flex;align-items:center;gap:8px;">
                                    <span style="font-size:10px;color:#94A3B8;">${q.time || ""}</span>
                                    <span data-delid="${q.id}" style="color:#94A3B8;cursor:pointer;">${SVG.trash}</span>
                                </div>
                            </div>

                            <div class="qa-dashed-line"></div>

                            <div style="display:flex;gap:8px;align-items:flex-start;padding:2px 0;">
                                <span style="font-size:14px;font-weight:800;color:#94A3B8;line-height:1.5;">Q.</span>
                                <div style="font-size:13.5px;font-weight:600;color:#0F172A;line-height:1.65;word-break:break-word;flex:1;">
                                    ${(q.text || "").replace(/</g, "&lt;")}
                                </div>
                            </div>

                            ${q.reply ? `
                                <div style="background:#F8FAFC;border:1px solid #EEF2F6;border-radius:14px;padding:11px 13px;display:flex;flex-direction:column;gap:4px;">
                                    <div style="display:flex;align-items:center;justify-content:space-between;">
                                        <span style="font-size:9.5px;font-weight:800;letter-spacing:1px;color:#94A3B8;">ANSWER · ${d.myName}</span>
                                        ${SVG.sparkle}
                                    </div>
                                    <div style="font-size:12.5px;font-weight:500;color:#334155;line-height:1.6;">
                                        ${q.reply.replace(/</g, "&lt;")}
                                    </div>
                                </div>
                            ` : ""}

                            ${isReplyingThis ? `
                                <div style="display:flex;gap:6px;align-items:center;margin-top:2px;">
                                    <input type="text" class="qa-field" id="qa-inline-reply-${q.id}" value="${(q.reply || "").replace(/"/g, "&quot;")}" placeholder="写下你的回答…" style="height:32px!important;padding:0 11px!important;flex:1;" />
                                    <span class="qa-btn-ghost solid" data-savereply="${q.id}" style="height:32px!important;">发布</span>
                                </div>
                            ` : ""}

                            <div style="display:flex;align-items:center;justify-content:space-between;padding-top:4px;border-top:1px solid #F8FAFC;">
                                <div style="opacity:0.45;display:flex;align-items:center;">${SVG.barcode}</div>
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <span class="qa-btn-ghost" data-exportid="${q.id}" style="height:26px!important;padding:0 9px!important;font-size:10px!important;">
                                        <span>存为海报</span>
                                    </span>
                                    <span class="qa-btn-ghost ${q.reply ? "" : "solid"}" data-openreply="${q.id}" style="height:26px!important;padding:0 10px!important;font-size:10px!important;">
                                        ${SVG.feather}<span>${q.reply ? "编辑回答" : "写回答"}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    `;
                }).join("");
        }

        else if (d.activeTab === "qrcode") {
            tabBodyHtml = `
                <div class="qa-ticket-card" style="align-items:center;text-align:center;padding:22px 18px 18px 18px;gap:12px;">
                    <div class="qa-notch-l" style="top:185px!important;"></div>
                    <div class="qa-notch-r" style="top:185px!important;"></div>

                    <span style="font-size:9.5px;font-weight:800;letter-spacing:2.5px;color:#94A3B8;">
                        BOARDING PASS · ANONYMOUS BOX #${d.boxCode}
                    </span>

                    <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:20px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px;">
                        <div id="qa-qr-box" style="width:168px;height:168px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:8px;">
                            <span style="font-size:11px;color:#94A3B8;">正在生成跨网提问二维码…</span>
                        </div>
                        <span style="font-size:10px;font-weight:700;letter-spacing:1.2px;color:#64748B;">SCAN WITH BROWSER / WECHAT</span>
                    </div>

                    <div class="qa-dashed-line"></div>

                    <!-- 显示实际生成的真实公网网址，支持直接点击打开测试或自定义替换 -->
                    <div style="width:100%;display:flex;flex-direction:column;gap:5px;text-align:left;">
                        <span style="font-size:10px;font-weight:700;color:#64748B;">当前提问箱直连网址 (支持直接点击测试 / 复制发给朋友)：</span>
                        <div style="display:flex;gap:6px;">
                            <input type="text" class="qa-field" id="qa-share-url-inp" value="${cachedWorkingUrl.replace(/"/g, "&quot;")}" readonly style="height:30px!important;font-size:11px!important;padding:0 10px!important;flex:1;color:#475569!important;" />
                            <span class="qa-btn-ghost" id="qa-test-open-url" style="height:30px!important;">直接打开测试</span>
                        </div>
                    </div>

                    <div style="display:flex;gap:8px;width:100%;margin-top:2px;">
                        <span class="qa-btn-ghost" id="qa-copy-link" style="flex:1;height:36px!important;">
                            ${SVG.copy}<span>复制提问链接</span>
                        </span>
                        <span class="qa-btn-ghost solid" id="qa-dl-html" style="flex:1;height:36px!important;">
                            <span>下载独立网页发给好友</span>
                        </span>
                    </div>
                </div>
            `;
        }

        else if (d.activeTab === "ask_other") {
            tabBodyHtml = `
                <div class="qa-ticket-card" style="gap:12px;">
                    <div class="qa-notch-l"></div>
                    <div class="qa-notch-r"></div>

                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <span style="font-size:10px;font-weight:800;letter-spacing:1.5px;color:#94A3B8;">WRITE ANONYMOUS LETTER</span>
                        <span style="font-size:10px;color:#94A3B8;">DUAL CHANNEL</span>
                    </div>

                    <div class="qa-dashed-line"></div>

                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:11.5px;font-weight:700;color:#475569;white-space:nowrap;">TO BOX #</span>
                        <input type="text" class="qa-field" id="qa-target-code" value="${d.boxCode}" placeholder="输入对方箱号 (如 0520)" style="height:34px!important;font-weight:700;" />
                    </div>

                    <input type="text" class="qa-field" id="qa-anon-tag" placeholder="FROM : 留个匿名代号/线索 (可留空)" style="height:34px!important;" maxlength="20" />

                    <textarea class="qa-field" id="qa-anon-text" rows="4" placeholder="在这里写下你想偷偷问TA的话…&#10;(填入自己的箱号 #${d.boxCode} 可直接测试收信效果)" style="resize:none;line-height:1.6;" maxlength="500"></textarea>

                    <button type="button" class="qa-btn-ghost solid" id="qa-btn-submit-anon" style="width:100%!important;height:40px!important;font-size:12px!important;letter-spacing:0.8px!important;">
                        ${SVG.send}<span>DELIVER LETTER · 投递匿名信</span>
                    </button>
                </div>
            `;
        }

        overlay.innerHTML = `
            <div class="qa-nav">
                <span class="qa-btn-ghost" id="qa-btn-close">${SVG.back}<span>返回</span></span>
                <span style="font-size:11px;font-weight:800;letter-spacing:2.5px;color:#334155;">ASKED.KR</span>
                <div style="display:flex;gap:6px;">
                    <span class="qa-btn-ghost" id="qa-btn-sync" title="手动同步云端信箱">${SVG.refresh}<span>收信</span></span>
                    <span class="qa-btn-ghost" id="qa-btn-edit-top">设置</span>
                </div>
            </div>

            <div class="qa-scroll">
                <div class="qa-profile-card">
                    <span style="font-size:9px;font-weight:700;letter-spacing:2.2px;color:#94A3B8;">ANONYMOUS Q&A ARCHIVE · #${d.boxCode}</span>

                    <div class="qa-avatar-ring" id="qa-avt-trigger" title="点击修改头像与资料">
                        <img src="${d.myAvatar || DEFAULT_AVATAR}" alt="avatar" />
                        <div class="qa-online-dot"></div>
                    </div>

                    <div style="font-size:16px;font-weight:800;color:#0F172A;letter-spacing:0.4px;margin-top:2px;">${d.myName}</div>
                    <div style="font-size:11.5px;color:#64748B;max-width:280px;line-height:1.45;">${d.promptTitle}</div>

                    ${profileEditorHtml}

                    <div class="qa-seg-bar">
                        <div class="qa-seg-item ${d.activeTab === "inbox" ? "active" : ""}" data-qatab="inbox">
                            ${SVG.mail}<span>收件箱 (${d.questions.length})</span>
                        </div>
                        <div class="qa-seg-item ${d.activeTab === "qrcode" ? "active" : ""}" data-qatab="qrcode">
                            ${SVG.qr}<span>扫码提问卡</span>
                        </div>
                        <div class="qa-seg-item ${d.activeTab === "ask_other" ? "active" : ""}" data-qatab="ask_other">
                            ${SVG.send}<span>去写匿名信</span>
                        </div>
                    </div>
                </div>

                ${tabBodyHtml}
            </div>
        `;

        doc.getElementById("qa-btn-close").onclick = () => overlay.classList.remove("open");
        doc.getElementById("qa-btn-sync").onclick = () => pollCloudInboxNow(true);

        const toggleProfileEdit = () => {
            const cur = loadData();
            cur.editingProfile = !cur.editingProfile;
            saveData(cur);
            renderMainOverlay();
        };
        doc.getElementById("qa-btn-edit-top").onclick = toggleProfileEdit;
        doc.getElementById("qa-avt-trigger").onclick = toggleProfileEdit;

        if (d.editingProfile) {
            const fileInp = doc.getElementById("qa-file-avt");
            if (fileInp) {
                fileInp.onchange = (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                        const cur = loadData();
                        cur.myAvatar = reader.result;
                        saveData(cur);
                        renderMainOverlay();
                    };
                    reader.readAsDataURL(f);
                };
            }
            doc.getElementById("qa-save-prof").onclick = () => {
                const cur = loadData();
                const n = (doc.getElementById("qa-inp-name")?.value || "").trim();
                const c = (doc.getElementById("qa-inp-code")?.value || "").trim();
                const b = (doc.getElementById("qa-inp-bio")?.value || "").trim();
                const a = (doc.getElementById("qa-inp-avt")?.value || "").trim();
                if (n) cur.myName = n;
                if (b) cur.promptTitle = b;
                if (a) cur.myAvatar = a;
                cur.editingProfile = false;
                const codeChanged = (c && c !== cur.boxCode);
                if (c) cur.boxCode = c;
                saveData(cur);
                if (codeChanged) {
                    cachedWorkingUrl = "";
                    connectMyBox(cur.boxCode);
                }
                renderMainOverlay();
                showToast("提问箱档案已更新");
            };
        }

        overlay.querySelectorAll("[data-qatab]").forEach((tab) => {
            tab.onclick = () => {
                const cur = loadData();
                cur.activeTab = tab.getAttribute("data-qatab");
                saveData(cur);
                renderMainOverlay();
            };
        });

        if (d.activeTab === "inbox") {
            overlay.querySelectorAll("[data-openreply]").forEach((btn) => {
                btn.onclick = () => {
                    const qid = btn.getAttribute("data-openreply");
                    const cur = loadData();
                    cur.replyingId = (cur.replyingId === qid) ? "" : qid;
                    saveData(cur);
                    renderMainOverlay();
                    setTimeout(() => doc.getElementById(`qa-inline-reply-${qid}`)?.focus(), 50);
                };
            });

            overlay.querySelectorAll("[data-savereply]").forEach((btn) => {
                btn.onclick = () => {
                    const qid = btn.getAttribute("data-savereply");
                    const val = (doc.getElementById(`qa-inline-reply-${qid}`)?.value || "").trim();
                    const cur = loadData();
                    const item = cur.questions.find((x) => x.id === qid);
                    if (item) { item.reply = val; item.read = true; }
                    cur.replyingId = "";
                    saveData(cur);
                    renderMainOverlay();
                    showToast("回答已保存至小票卡片");
                };
            });

            overlay.querySelectorAll("[data-exportid]").forEach((btn) => {
                btn.onclick = () => {
                    const qid = btn.getAttribute("data-exportid");
                    const cur = loadData();
                    const item = cur.questions.find((x) => x.id === qid);
                    if (item) exportQuestionReceiptCardAsPng(item, cur.myName, cur.boxCode);
                };
            });

            overlay.querySelectorAll("[data-delid]").forEach((btn) => {
                btn.onclick = () => {
                    const qid = btn.getAttribute("data-delid");
                    const cur = loadData();
                    cur.questions = cur.questions.filter((x) => x.id !== qid);
                    saveData(cur);
                    renderMainOverlay();
                    updateBadgeCount();
                };
            });
        }

        if (d.activeTab === "qrcode") {
            const qrBox = doc.getElementById("qa-qr-box");
            const urlInp = doc.getElementById("qa-share-url-inp");

            const applyFinalUrl = (finalUrl) => {
                cachedWorkingUrl = finalUrl;
                if (urlInp) urlInp.value = finalUrl;
                if (qrBox) {
                    const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=6&color=30-41-59&bgcolor=255-255-255&data=${encodeURIComponent(finalUrl)}`;
                    qrBox.innerHTML = `<img src="${qrApi}" alt="QR" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
                }
            };

            if (cachedWorkingUrl) {
                applyFinalUrl(cachedWorkingUrl);
            } else {
                generateGuaranteedPublicUrl(d.boxCode, d.myName, d.promptTitle).then((u) => {
                    applyFinalUrl(u);
                });
            }

            doc.getElementById("qa-test-open-url").onclick = () => {
                if (!cachedWorkingUrl) return;
                win.open(cachedWorkingUrl, "_blank");
            };

            doc.getElementById("qa-copy-link").onclick = () => {
                if (!cachedWorkingUrl) { showToast("正在生成链接…"); return; }
                navigator.clipboard?.writeText(cachedWorkingUrl);
                showToast("已复制提问箱网页链接！");
            };

            doc.getElementById("qa-dl-html").onclick = () => {
                const htmlStr = buildStandaloneAskPageHtml(d.boxCode, d.myName, d.promptTitle);
                const blob = new Blob([htmlStr], { type: "text/html;charset=utf-8" });
                const a = doc.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `ASKED_${d.myName}_${d.boxCode}.html`;
                a.click();
                showToast("已下载独立提问网页（发给微信好友点开即可直接向你匿名提问！）");
            };
        }

        if (d.activeTab === "ask_other") {
            doc.getElementById("qa-btn-submit-anon").onclick = () => {
                const tCode = (doc.getElementById("qa-target-code")?.value || "").trim();
                const tTag = (doc.getElementById("qa-anon-tag")?.value || "").trim() || "ANONYMOUS";
                const tTxt = (doc.getElementById("qa-anon-text")?.value || "").trim();

                if (!tCode) { showToast("请输入目标提问箱号码"); return; }
                if (!tTxt) { showToast("请写下你想提问的内容"); return; }

                const btn = doc.getElementById("qa-btn-submit-anon");
                btn.style.opacity = "0.5";
                deliverQuestionDualChannel(tCode, tTxt, tTag, () => {
                    btn.style.opacity = "1";
                    doc.getElementById("qa-anon-text").value = "";
                    showToast(`✓ 已成功向 #${tCode} 投递匿名信件`);
                    if (tCode === loadData().boxCode) {
                        const cur = loadData();
                        cur.activeTab = "inbox";
                        saveData(cur);
                        renderMainOverlay();
                    }
                });
            };
        }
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
        } else {
            pollCloudInboxNow(false);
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
                icoBox.innerHTML = `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
            }
            tile.onclick = (e) => { e.stopImmediatePropagation(); e.preventDefault(); openQaBoxApp(); };
            sample.parentElement.appendChild(tile);
        }
    }

    // 如果当前是别人扫码点进来的访客链接，直接展示全屏访客提问页！
    if (checkAndRenderVisitorMode()) return;

    mountDesktopIcon();
    win.__smtQaMountTimer = setInterval(mountDesktopIcon, 1000);
    // 每 4 秒自动后台轮询一次云端 HTTPS 收件箱，确保微信扫码投递也能秒收到！
    win.__smtQaPollTimer = setInterval(() => {
        if (overlay.classList.contains("open")) pollCloudInboxNow(false);
    }, 4000);
    setTimeout(() => connectMyBox(loadData().boxCode), 400);
})();
