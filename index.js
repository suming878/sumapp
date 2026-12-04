// ==========================================================================
// 🗂️ 【手机端极简总目录 index.js (已加入 listen.js 一起听歌 + draw.js 你画我猜)】
// ==========================================================================
(async function () {
    const FILES = [
        // 1. 你原来的 1 万行老代码底座（如果没改名成 legacy.js 就会自动跳过）
        "./legacy.js",

        // 2. 你现在正在用的独立新功能小文件（想关掉哪个，直接把哪一行删掉即可！）
        "./listen.js",              // 🎧 真人好友联机一起听歌
        "./draw.js",                // 🎨 刚刚做好的：真人好友联机你画我猜
        "./apps/x-persona.js",      // X 人设个人主页
        "./widgets/mochi-pet.js",   // 输入框趴趴小麻薯团子
        "./apps/app-1.js",          // 开发者应用锁
        "./apps/app-3.js",          // 预留空位
        "./farm.js",              // 农场
        "./ittakestwo.js",              // 双人
        "./gomoku.js",              // 五子棋
        "./labyrinth.js",              // 盲人
        "./whackmole.js",              // 盲人
        "./anon-qabox.js",              // 提问
        "./st-toolkit.js",              // 功能
    ];

    // 👇 下面这段是【总加载发动机】，千万别删它！
    for (const f of FILES) {
        try {
            await import(new URL(f, import.meta.url).href);
        } catch (e) {
            // 还没创建的文件会自动跳过，绝不影响其他功能运行！
        }
    }
})();
