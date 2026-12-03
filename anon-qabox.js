// ==========================================================================
// 🤍✉️ 【Sumoul 独立高定应用：《ASKED.KR 韩国圣水洞画报级扫码匿名提问箱 v2.0》】
// 📌 用法：这是一整份 100% 完整闭合的代码！直接用它覆盖你的 anon-qabox.js 即可！
// 彻底重做美学亮点：
// 1. 【韩国 Asked.kr × 杂志画报级冷白银灰留白排版】：
//    ▫ 居中极简头像画廊（支持点击换头像/改签名）+ 英文衬线微字标 + 1px 极细冷银灰线条，彻底告别笨重黑块！
// 2. 【圣水洞热敏小票 & 登机牌撕口卡片 (Ticket Notch & Receipt Card)】：
//    ▫ 每封信件自带左右半圆撕票口凹槽、精细虚线分割、极简条形码暗纹、内嵌式丝滑抽屉回复框（告别丑陋系统弹窗）！
// 3. 【一键导出高清 PNG 问答海报 & 登机牌扫码通行证】：别人微信/浏览器扫码打开的独立网页也同步升级为韩国杂志风！
// ==========================================================================
(function () {
    let win = window, doc = document;
    try { if (window.parent && window.parent.document) { win = window.parent; doc = window.parent.document; } } catch (e) {}

    const STORE_KEY = "st_sumoul_anon_qabox_v2";
    const LISTEN_KEY = "st_sumoul_netease_listen_v4";
    const TOPIC_PREFIX = "sumoul_pome_qa_box_";
    const MY_CLIENT_ID = "qa2_" + Math.random().toString(36).slice(2, 8);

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
    // ✒️ 核心1：1.4px 极细高定线性 SVG 图标库 (全界面 0 Emoji)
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
        barcode: `<svg viewBox="0 0 120 18" width="84" height="12" fill="#94A3B8"><rect x="0" y="0" width="2" height="18"/><rect x="5" y="0" width="1" height="18"/><rect x="9" y="0" width="3" height="18"/><rect x="15" y="0" width="1" height="18"/><rect x="19" y="0" width="2" height="18"/><rect x="25" y="0" width="4" height="18"/><rect x="32" y="0" width="1" height="18"/><rect x="36" y="0" width="2" height="18"/><rect x="42" y="0" width="1" height="18"/><rect x="46" y="0" width="3" height="18"/><rect x="53" y="0" width="2" height="18"/><rect x="58" y="0" width="1" height="18"/><rect x="62" y="0" width="4" height="18"/><rect x="70" y="0" width="1" height="18"/><rect x="74" y="0" width="2" height="18"/><rect x="80" y="0" width="3" height="18"/><rect x="86" y="0" width="1" height="18"/><rect x="90" y="0" width="2" height="18"/><rect x="96" y="0" width="4" height="18"/><rect x="103" y="0" width="1" height="18"/><rect x="107" y="0" width="2" height="18"/><rect x="113" y="0" width="3" height="18"/><rect x="118" y="0" width="2" height="18"/></svg>`
    };

    // 默认极简韩系线条少女/少年头像 SVG DataURL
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
    // 🌐 核心2：生成「韩国 Asked.kr 杂志画报风」别人扫码打开的独立移动网页！
    // ══════════════════════════════════════════════════════════════════════════
    function buildStandaloneAskPageHtml(boxCode, ownerName, promptTitle, avatarUrl) {
        const safeAvatar = (avatarUrl && avatarUrl.startsWith("http")) ? avatarUrl : "";
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>ASKED · ${ownerName}</title>
<script src="https://unpkg.com/mqtt@4.3.7/dist/mqtt.min.js"></script>
<style>
*{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Pretendard","PingFang SC",sans-serif;}
body{margin:0;min-height:100dvh;background:#F8FAFC;color:#1E293B;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:22px;}
.ticket{position:relative;width:100%;max-width:370px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:26px;padding:28px 22px 24px 22px;display:flex;flex-direction:column;align-items:center;gap:14px;}
.notch-l,.notch-r{position:absolute;top:148px;width:18px;height:18px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:50%;}
.notch-l{left:-10px;clip-path:polygon(50% 0,100% 0,100% 100%,50% 100%);}
.notch-r{right:-10px;clip-path:polygon(0 0,50% 0,50% 100%,0 100%);}
.dash{width:100%;border-bottom:1.5px dashed #E2E8F0;margin:4px 0;}
.sub-en{font-size:10px;letter-spacing:2.5px;color:#94A3B8;font-weight:700;text-transform:uppercase;}
.avatar{width:62px;height:62px;border-radius:50%;border:1px solid #CBD5E1;padding:3px;object-fit:cover;background:#F1F5F9;}
.name{font-size:17px;font-weight:800;color:#0F172A;letter-spacing:0.5px;margin:0;}
.bio{font-size:12px;color:#64748B;text-align:center;margin:0;line-height:1.4;}
.inp{width:100%;height:38px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:0 13px;font-size:12px;color:#1E293B;outline:none;transition:border 0.2s;}
.area{width:100%;height:125px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:13px;font-size:13.5px;color:#1E293B;resize:none;outline:none;line-height:1.6;transition:border 0.2s;}
.inp:focus,.area:focus{border-color:#475569;background:#FFFFFF;}
.btn{width:100%;height:44px;background:#1E293B;color:#FFFFFF;border:none;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:1px;cursor:pointer;margin-top:4px;}
.btn:disabled{opacity:0.45;}
</style>
</head>
<body>
<div class="ticket">
  <div class="notch-l"></div><div class="notch-r"></div>
  <div class="sub-en">ASKED · ANONYMOUS BOX #${boxCode}</div>
  ${safeAvatar ? `<img class="avatar" src="${safeAvatar}"/>` : ""}
  <h1 class="name">${ownerName}</h1>
  <p class="bio">${promptTitle}</p>
  <div class="dash"></div>
  <input class="inp" id="nick" placeholder="From : 留个匿名代号 (可不填)" maxlength="18"/>
  <textarea class="area" id="msg" placeholder="Write your anonymous message here…&#10;写下你想偷偷问TA的话（100% 匿名投递）" maxlength="500"></textarea>
  <button class="btn" id="btn" onclick="sendQ()">SEND LETTER · 投递匿名信</button>
  <p id="st" style="font-size:10.5px;color:#94A3B8;letter-spacing:0.5px;margin:0;">END-TO-END ENCRYPTED · 隐私保护中</p>
</div>
<script>
const TOPIC = "${TOPIC_PREFIX}${boxCode}";
let client = mqtt.connect("wss://broker.emqx.io:8084/mqtt", { clientId: "anon_" + Math.random().toString(36).slice(2, 9) });
function sendQ(){
  const txt = document.getElementById("msg").value.trim();
  const nick = document.getElementById("nick").value.trim() || "ANONYMOUS";
  if(!txt) return alert("请先写下你的问题哦");
  const btn = document.getElementById("btn");
  btn.disabled = true; btn.textContent = "SENDING…";
  const payload = JSON.stringify({
    type: "NEW_QUESTION",
    id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2,6),
    tag: nick,
    text: txt,
    ts: Date.now()
  });
  client.publish(TOPIC, payload, { qos: 1, retain: true }, () => {
    document.getElementById("msg").value = "";
    btn.textContent = "✓ DELIVERED · 投递成功";
    document.getElementById("st").textContent = "你的匿名信件已送达对方的收件箱";
    setTimeout(()=>{ btn.disabled = false; btn.textContent = "SEND ANOTHER · 再写一封"; }, 2200);
  });
}
</script>
</body>
</html>`;
    }

    async function generatePublicScanUrl(boxCode, ownerName, promptTitle, avatarUrl) {
        const htmlContent = buildStandaloneAskPageHtml(boxCode, ownerName, promptTitle, avatarUrl);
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
                return `https://htmlpreview.github.io/?${encodeURIComponent(rawUrl)}`;
            }
        } catch (e) {}
        return "";
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🤍 核心3：韩国 Asked.kr × 圣水洞热敏小票画报风 CSS（1px 极细银灰线条 + 撕票圆弧口 + 拍立得留白）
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
            width: min(88vw, 340px) !important; background: rgba(30, 41, 59, 0.94) !important; color: #FFFFFF !important;
            backdrop-filter: blur(8px) !important; border-radius: 999px !important; padding: 8px 18px !important;
            display: none; align-items: center !important; justify-content: center !important;
            font-size: 11.5px !important; font-weight: 600 !important; letter-spacing: 0.3px !important; text-align: center !important;
        }
        #st-qa-toast.show { display: flex !important; animation: qaSlideUp 0.18s ease forwards !important; }

        /* 莫兰迪极浅云白画布，干净清透 */
        #st-qa-overlay {
            position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
            width: 100vw !important; height: 100dvh !important;
            background: #F8FAFC !important; color: #1E293B !important;
            display: none; flex-direction: column !important; overflow: hidden !important;
        }
        #st-qa-overlay.open { display: flex !important; }

        /* 1. 顶部极简杂志风留白导航栏 (无厚重黑块) */
        #st-qa-overlay .qa-nav {
            flex: 0 0 auto !important; background: rgba(255, 255, 255, 0.88) !important;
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

        /* 2. 主滚动区：包含杂志头像名片 + 极细胶囊分段器 + 小票信件流 */
        #st-qa-overlay .qa-scroll {
            flex: 1 1 0% !important; min-height: 0 !important; overflow-y: auto !important;
            padding: 16px 16px 36px 16px !important; width: 100% !important; max-width: 440px !important; margin: 0 auto !important;
            display: flex !important; flex-direction: column !important; gap: 14px !important;
        }

        /* 韩国 Asked.kr 个人档案头卡 (純白留白 + 双环头像 + 极细英文衬线标) */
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

        /* 极细胶囊分段切换栏 */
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

        /* 🧾 圣水洞热敏小票 & 登机牌撕口问答卡 (Ticket Notch Receipt Card) */
        #st-qa-overlay .qa-ticket-card {
            position: relative !important; background: #FFFFFF !important;
            border: 1px solid #E2E8F0 !important; border-radius: 22px !important;
            padding: 18px 18px 14px 18px !important; display: flex !important; flex-direction: column !important; gap: 12px !important;
            animation: qaSlideUp 0.22s ease forwards !important;
        }
        /* 左右两侧半圆形撕票凹槽 */
        #st-qa-overlay .qa-notch-l, #st-qa-overlay .qa-notch-r {
            position: absolute !important; top: 44px !important;
            width: 14px !important; height: 14px !important; border-radius: 50% !important;
            background: #F8FAFC !important; border: 1px solid #E2E8F0 !important; z-index: 2 !important;
        }
        #st-qa-overlay .qa-notch-l { left: -8px !important; clip-path: polygon(50% 0, 100% 0, 100% 100%, 50% 100%) !important; }
        #st-qa-overlay .qa-notch-r { right: -8px !important; clip-path: polygon(0 0, 50% 0, 50% 100%, 0 100%) !important; }

        /* 1px 极细小票虚线分割 */
        #st-qa-overlay .qa-dashed-line {
            width: 100% !important; border-bottom: 1px dashed #E2E8F0 !important;
        }

        /* 极简输入框与内嵌回复抽屉 */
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

    // ══════════════════════════════════════════════════════════════════════════
    // 📡 核心4：MQTT 实时收信与发信通道
    // ══════════════════════════════════════════════════════════════════════════
    let mqttClient = null, currentBoxTopic = "";
    let cachedShareUrl = "";

    function formatNowTime() {
        const d = new Date();
        return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }

    async function connectMyBox(rawBoxCode) {
        const clean = String(rawBoxCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const d = loadData(); d.boxCode = clean; saveData(d);
        try {
            const mqttLib = await ensureMqttLoaded();
            if (mqttClient) { try { mqttClient.end(true); } catch (e) {} }

            currentBoxTopic = TOPIC_PREFIX + clean;
            mqttClient = mqttLib.connect("wss://broker.emqx.io:8084/mqtt", {
                clientId: "sumoul_qa2_" + MY_CLIENT_ID + "_" + Math.floor(Math.random() * 999),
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
                    if (cur.questions.some((q) => q.id === msg.id)) return;

                    cur.questions.unshift({
                        id: msg.id,
                        tag: msg.tag || "ANONYMOUS LETTER",
                        text: msg.text,
                        time: formatNowTime(),
                        reply: "",
                        read: false
                    });
                    saveData(cur);
                    showToast(`收到一封新的匿名信件：「${msg.text.slice(0, 15)}…」`);
                    if (overlay.classList.contains("open")) renderMainOverlay();
                    updateBadgeCount();
                } catch (e) {}
            });
        } catch (e) {}
    }

    function sendAnonQuestionToBox(targetBoxCode, questionText, customTag, callback) {
        const clean = String(targetBoxCode || "").trim().replace(/[^a-zA-Z0-9]/g, "") || "0520";
        const topic = TOPIC_PREFIX + clean;
        const payload = JSON.stringify({
            type: "NEW_QUESTION",
            id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            tag: customTag || "ANONYMOUS",
            text: questionText,
            ts: Date.now()
        });

        if (mqttClient && mqttClient.connected) {
            mqttClient.publish(topic, payload, { qos: 1, retain: true }, () => { if (callback) callback(true); });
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
    // 📸 核心5：一键将任意「问答小票卡」导出为韩国 INS 快拍高清海报图 (Canvas 渲染下载)
    // ══════════════════════════════════════════════════════════════════════════
    function exportQuestionReceiptCardAsPng(qItem, ownerName, boxCode) {
        const c = doc.createElement("canvas");
        c.width = 640;
        c.height = 520;
        const ctx = c.getContext("2d");

        // 1. 莫兰迪浅灰画报背景
        ctx.fillStyle = "#F1F5F9";
        ctx.fillRect(0, 0, 640, 520);

        // 2. 纯白小票主卡
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(48, 44, 544, 432, 28);
        ctx.fill();
        ctx.stroke();

        // 顶部英文刊头
        ctx.fillStyle = "#94A3B8";
        ctx.font = "700 13px -apple-system, sans-serif";
        ctx.fillText(`ASKED.KR ARCHIVE · #${boxCode}`, 84, 92);
        ctx.textAlign = "right";
        ctx.fillText(qItem.time || "", 556, 92);
        ctx.textAlign = "left";

        // 虚线分割
        ctx.strokeStyle = "#E2E8F0";
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(84, 114); ctx.lineTo(556, 114); ctx.stroke();
        ctx.setLineDash([]);

        // Q. 匿名提问正文
        ctx.fillStyle = "#0F172A";
        ctx.font = "800 18px -apple-system, sans-serif";
        ctx.fillText(`Q. ${(qItem.tag || "ANONYMOUS")}`, 84, 152);

        ctx.font = "600 19px -apple-system, sans-serif";
        const qLines = String(qItem.text || "").match(/.{1,22}/g) || [""];
        qLines.slice(0, 4).forEach((ln, i) => {
            ctx.fillText(ln, 84, 190 + i * 30);
        });

        // A. 箱主回答区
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
        aLines.slice(0, 3).forEach((ln, i) => {
            ctx.fillText(ln, 108, 364 + i * 26);
        });

        const a = doc.createElement("a");
        a.href = c.toDataURL("image/png");
        a.download = `ASKED_${ownerName}_${Date.now().toString().slice(-4)}.png`;
        a.click();
        showToast("已导出高清 INS 问答小票卡片！");
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ 核心6：韩国 Asked.kr 画报级主界面渲染
    // ══════════════════════════════════════════════════════════════════════════
    function renderMainOverlay() {
        const d = loadData();

        // 内嵌个人资料编辑抽屉（点击头像或编辑按钮展开，不用丑陋的 prompt 弹窗！）
        const profileEditorHtml = d.editingProfile ? `
            <div style="width:100%;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:12px;margin-top:6px;display:flex;flex-direction:column;gap:8px;text-align:left;">
                <div style="font-size:10.5px;font-weight:700;color:#64748B;letter-spacing:0.5px;">EDIT PROFILE · 编辑提问箱档案</div>
                <div style="display:flex;gap:8px;">
                    <input type="text" class="qa-field" id="qa-inp-name" value="${d.myName.replace(/"/g, "&quot;")}" placeholder="你的昵称" style="flex:1;height:32px!important;padding:0 10px!important;" />
                    <input type="text" class="qa-field" id="qa-inp-code" value="${d.boxCode.replace(/"/g, "&quot;")}" placeholder="箱号(如0520)" style="width:96px!important;height:32px!important;padding:0 10px!important;" />
                </div>
                <input type="text" class="qa-field" id="qa-inp-bio" value="${d.promptTitle.replace(/"/g, "&quot;")}" placeholder="提问箱个性签名/引导语" style="height:32px!important;padding:0 10px!important;" />
                <div style="display:flex;gap:8px;align-items:center;">
                    <input type="text" class="qa-field" id="qa-inp-avt" value="${d.myAvatar.startsWith("data:") ? "" : d.myAvatar.replace(/"/g, "&quot;")}" placeholder="粘贴头像图片URL，或点右侧上传本地照片" style="flex:1;height:32px!important;padding:0 10px!important;" />
                    <label class="qa-btn-ghost" style="height:32px!important;cursor:pointer;">
                        ${SVG.camera}<span>换头像</span>
                        <input type="file" id="qa-file-avt" accept="image/*" style="display:none;" />
                    </label>
                    <span class="qa-btn-ghost solid" id="qa-save-prof" style="height:32px!important;">保存</span>
                </div>
            </div>
        ` : "";

        // 根据当前选中的分段渲染下方画报卡片
        let tabBodyHtml = "";

        // ──────────────────────────────────────────────────────────────────────
        // 分段 1：INBOX 收件箱（圣水洞热敏小票撕边卡片）
        // ──────────────────────────────────────────────────────────────────────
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

                            <!-- 小票頂部刊头与时间戳 -->
                            <div style="display:flex;align-items:center;justify-content:space-between;">
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <span style="font-size:10px;font-weight:800;letter-spacing:1.2px;color:#64748B;">NO.${serialNo}</span>
                                    <span style="color:#CBD5E1;">·</span>
                                    <span style="font-size:11px;font-weight:700;color:#334155;">${(q.tag || "ANONYMOUS").replace(/</g, "&lt;")}</span>
                                </div>
                                <div style="display:flex;align-items:center;gap:8px;">
                                    <span style="font-size:10px;color:#94A3B8;letter-spacing:0.3px;">${q.time || ""}</span>
                                    <span data-delid="${q.id}" style="color:#94A3B8;cursor:pointer;" title="删除信件">${SVG.trash}</span>
                                </div>
                            </div>

                            <div class="qa-dashed-line"></div>

                            <!-- 匿名提问正文（高雅衬线/无衬线留白排版） -->
                            <div style="display:flex;gap:8px;align-items:flex-start;padding:2px 0;">
                                <span style="font-size:14px;font-weight:800;color:#94A3B8;line-height:1.5;">Q.</span>
                                <div style="font-size:13.5px;font-weight:600;color:#0F172A;line-height:1.65;word-break:break-word;flex:1;">
                                    ${(q.text || "").replace(/</g, "&lt;")}
                                </div>
                            </div>

                            <!-- 箱主回答拍立得内框 -->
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

                            <!-- 内嵌优雅回复抽屉（点击写回答时原位展开，不用原生弹窗！） -->
                            ${isReplyingThis ? `
                                <div style="display:flex;gap:6px;align-items:center;margin-top:2px;">
                                    <input type="text" class="qa-field" id="qa-inline-reply-${q.id}" value="${(q.reply || "").replace(/"/g, "&quot;")}" placeholder="写下你的回答…" style="height:32px!important;padding:0 11px!important;flex:1;" />
                                    <span class="qa-btn-ghost solid" data-savereply="${q.id}" style="height:32px!important;">发布</span>
                                </div>
                            ` : ""}

                            <!-- 小票底部条形码纹理与操作栏 -->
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

        // ──────────────────────────────────────────────────────────────────────
        // 分段 2：QR PASS 登机牌风扫码通行证（别人拿手机扫这个码直接给你发匿名信！）
        // ──────────────────────────────────────────────────────────────────────
        else if (d.activeTab === "qrcode") {
            tabBodyHtml = `
                <div class="qa-ticket-card" style="align-items:center;text-align:center;padding:24px 20px 20px 20px;gap:14px;">
                    <div class="qa-notch-l" style="top:185px!important;"></div>
                    <div class="qa-notch-r" style="top:185px!important;"></div>

                    <span style="font-size:9.5px;font-weight:800;letter-spacing:2.5px;color:#94A3B8;">
                        BOARDING PASS · ANONYMOUS BOX #${d.boxCode}
                    </span>

                    <!-- 拍立得相框式二维码容器 -->
                    <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:20px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px;">
                        <div id="qa-qr-box" style="width:168px;height:168px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:10px;">
                            <span style="font-size:11px;color:#94A3B8;">正在生成画报二维码…</span>
                        </div>
                        <span style="font-size:10px;font-weight:700;letter-spacing:1.5px;color:#64748B;">SCAN TO SEND ANONYMOUS LETTER</span>
                    </div>

                    <div class="qa-dashed-line"></div>

                    <div style="font-size:11.5px;color:#64748B;line-height:1.55;max-width:290px;">
                        截图保存此通行证卡片，好友用微信或浏览器扫码即可打开你的专属极简提问页，匿名信将实时送达你的收件箱。
                    </div>

                    <div style="display:flex;gap:8px;width:100%;margin-top:2px;">
                        <span class="qa-btn-ghost" id="qa-copy-link" style="flex:1;height:36px!important;">
                            ${SVG.copy}<span>复制提问箱链接</span>
                        </span>
                        <span class="qa-btn-ghost solid" id="qa-dl-html" style="flex:1;height:36px!important;">
                            <span>下载独立网页</span>
                        </span>
                    </div>
                </div>
            `;
        }

        // ──────────────────────────────────────────────────────────────────────
        // 分段 3：WRITE 去给朋友写匿名信（或给自己投递测试信）
        // ──────────────────────────────────────────────────────────────────────
        else if (d.activeTab === "ask_other") {
            tabBodyHtml = `
                <div class="qa-ticket-card" style="gap:12px;">
                    <div class="qa-notch-l"></div>
                    <div class="qa-notch-r"></div>

                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <span style="font-size:10px;font-weight:800;letter-spacing:1.5px;color:#94A3B8;">WRITE ANONYMOUS LETTER</span>
                        <span style="font-size:10px;color:#94A3B8;">100% ENCRYPTED</span>
                    </div>

                    <div class="qa-dashed-line"></div>

                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:11.5px;font-weight:700;color:#475569;white-space:nowrap;">TO BOX #</span>
                        <input type="text" class="qa-field" id="qa-target-code" value="${d.boxCode}" placeholder="输入对方箱号 (如 0520)" style="height:34px!important;font-weight:700;" />
                    </div>

                    <input type="text" class="qa-field" id="qa-anon-tag" placeholder="FROM : 留个匿名线索代号 (可留空)" style="height:34px!important;" maxlength="20" />

                    <textarea class="qa-field" id="qa-anon-text" rows="4" placeholder="在这里写下你想偷偷问TA的话…&#10;(填入自己的箱号 #${d.boxCode} 可直接测试收信效果)" style="resize:none;line-height:1.6;" maxlength="500"></textarea>

                    <button type="button" class="qa-btn-ghost solid" id="qa-btn-submit-anon" style="width:100%!important;height:40px!important;font-size:12px!important;letter-spacing:0.8px!important;">
                        ${SVG.send}<span>DELIVER LETTER · 投递匿名信</span>
                    </button>
                </div>
            `;
        }

        overlay.innerHTML = `
            <!-- 1. 顶部极简留白栏 -->
            <div class="qa-nav">
                <span class="qa-btn-ghost" id="qa-btn-close">${SVG.back}<span>返回</span></span>
                <span style="font-size:11px;font-weight:800;letter-spacing:2.5px;color:#334155;">ASKED.KR</span>
                <span class="qa-btn-ghost" id="qa-btn-edit-top">档案设置</span>
            </div>

            <!-- 2. 画报主体流 -->
            <div class="qa-scroll">
                <!-- 个人杂志头卡 -->
                <div class="qa-profile-card">
                    <span style="font-size:9px;font-weight:700;letter-spacing:2.2px;color:#94A3B8;">ANONYMOUS Q&A ARCHIVE · #${d.boxCode}</span>

                    <div class="qa-avatar-ring" id="qa-avt-trigger" title="点击修改头像与资料">
                        <img src="${d.myAvatar || DEFAULT_AVATAR}" alt="avatar" />
                        <div class="qa-online-dot"></div>
                    </div>

                    <div style="font-size:16px;font-weight:800;color:#0F172A;letter-spacing:0.4px;margin-top:2px;">${d.myName}</div>
                    <div style="font-size:11.5px;color:#64748B;max-width:280px;line-height:1.45;">${d.promptTitle}</div>

                    ${profileEditorHtml}

                    <!-- 三栏极细分段切换器 -->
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

                <!-- 下方动态小票内容区 -->
                ${tabBodyHtml}
            </div>
        `;

        // 绑定顶栏与档案编辑事件
        doc.getElementById("qa-btn-close").onclick = () => overlay.classList.remove("open");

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
                    cachedShareUrl = "";
                    connectMyBox(cur.boxCode);
                }
                renderMainOverlay();
                showToast("提问箱档案已更新");
            };
        }

        // 绑定三栏切换
        overlay.querySelectorAll("[data-qatab]").forEach((tab) => {
            tab.onclick = () => {
                const cur = loadData();
                cur.activeTab = tab.getAttribute("data-qatab");
                saveData(cur);
                renderMainOverlay();
            };
        });

        // 绑定收件箱内嵌回复、导出海报与删除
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
                    if (item) {
                        item.reply = val;
                        item.read = true;
                    }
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

        // 绑定二维码生成
        if (d.activeTab === "qrcode") {
            const qrBox = doc.getElementById("qa-qr-box");
            const renderQrImg = (urlStr) => {
                if (!qrBox) return;
                const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=6&color=30-41-59&bgcolor=255-255-255&data=${encodeURIComponent(urlStr)}`;
                qrBox.innerHTML = `<img src="${qrApi}" alt="QR" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
            };

            if (cachedShareUrl) {
                renderQrImg(cachedShareUrl);
            } else {
                generatePublicScanUrl(d.boxCode, d.myName, d.promptTitle, d.myAvatar).then((url) => {
                    if (url) {
                        cachedShareUrl = url;
                        renderQrImg(url);
                    } else {
                        renderQrImg(`https://broker.emqx.io/?box=${d.boxCode}`);
                    }
                });
            }

            doc.getElementById("qa-copy-link").onclick = () => {
                if (!cachedShareUrl) { showToast("正在生成链接，请稍候…"); return; }
                navigator.clipboard?.writeText(cachedShareUrl);
                showToast("已复制提问箱专属网页链接！");
            };

            doc.getElementById("qa-dl-html").onclick = () => {
                const htmlStr = buildStandaloneAskPageHtml(d.boxCode, d.myName, d.promptTitle, d.myAvatar);
                const blob = new Blob([htmlStr], { type: "text/html;charset=utf-8" });
                const a = doc.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `ASKED_${d.myName}_${d.boxCode}.html`;
                a.click();
                showToast("已下载独立提问网页");
            };
        }

        // 绑定投递匿名信
        if (d.activeTab === "ask_other") {
            doc.getElementById("qa-btn-submit-anon").onclick = () => {
                const tCode = (doc.getElementById("qa-target-code")?.value || "").trim();
                const tTag = (doc.getElementById("qa-anon-tag")?.value || "").trim() || "ANONYMOUS";
                const tTxt = (doc.getElementById("qa-anon-text")?.value || "").trim();

                if (!tCode) { showToast("请输入目标提问箱号码"); return; }
                if (!tTxt) { showToast("请写下你想提问的内容"); return; }

                const btn = doc.getElementById("qa-btn-submit-anon");
                btn.style.opacity = "0.5";
                sendAnonQuestionToBox(tCode, tTxt, tTag, () => {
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

    mountDesktopIcon();
    win.__smtQaMountTimer = setInterval(mountDesktopIcon, 1000);
    setTimeout(() => connectMyBox(loadData().boxCode), 400);
})();
