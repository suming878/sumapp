// ==========================================================================
// 🗂️ 【手机端极简总目录 index.js (总共就20行，以后再也不卡手机！)】
// ==========================================================================
(async function () {
    const FILES = [
        // 1. 先自动加载你那 1 万行的老代码底座（100%保留你以前做的所有功能）
        "./legacy.js",

        // 2. 以后所有的独立新模块，一人一个清爽小文件：
        "./apps/x-persona.js",      // X 人设个人主页 v10.7
        "./apps/x-ava-fix.js",      // X 头像直传补丁
        "./apps/x-dark-sync.js",    // X 跟随手机系统日夜切换补丁
        "./widgets/mochi-pet.js",   // 输入框粘附小麻薯团子 v4.2
    ];

    for (const f of FILES) {
        try {
            await import(new URL(f, import.meta.url).href);
        } catch (e) {
            // 还没创建的文件会自动跳过，绝不影响其他功能运行！
        }
    }
})();
// ====== 放在你原本 1 万行 index.js 的最末尾（前面的代码一行都别动！） ======
["./dy-char.js", "./mochi-pet.js", "./app-lock.js", "./new-1.js", "./new-2.js"].forEach((f) => {
    import(new URL(f, import.meta.url).href).catch(() => {});
});
