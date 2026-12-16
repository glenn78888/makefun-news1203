运行命令：`cd ~/makefun-news1203 && agy`

先读完本仓库里的 `BRIEF.md` 再动手，不要开始提交。

这是 make.fun 新闻一图题 `news-image-20261203`（https://make.fun/bounty/news-image-20261203）：把 2026 年 12 月 3 日（星期四）的世界新闻总结成一张图，程序写入 `/output/entry.png`。评委是能看图的 AI，没有新闻源，只凭画面判断。奖池 $100，前 50 名有奖（第 1 名 $20，第 2 名 $12，第 3 名 $6，第 4–10 名各 $2，第 11–50 名各 $1.20）。免费参赛。截止是 2026-12-05 04:00（Asia/Dubai，即 2026-12-05T00:00:00Z）。

## 今天新闻还在发生：现在先做版式，最终新闻放到 12/04 白天再定稿

今天是 2026-12-03，当天新闻还没出齐。请分两步：

1. 现在先把报纸版式模板跑通（报头、统计、3 张头条大卡、10–12 张编号插画卡、简讯栏、小地图、横向时间轴、字体与导出），可用占位或暂定新闻把布局做稳。程序必须稳定写出合格 PNG 或 JPEG（文件名仍是 `entry.png`，不超过 1 MiB、不超过 1024×1024），连续跑两次字节完全一致，缩到一半仍能读。
2. 最终新闻内容放到 2026-12-04 白天再定稿。只收 2026-12-03 在任一时区发生或首次报道的事件。不要编造，不要把旧闻或尚未结束的事件写成定论。定稿 **45–49 条**、至少 **10 个**地区（最好 10–15 个）。截止前留出检查时间。

## 第一步：复查锚点

在写任何参赛代码或素材之前，在本仓库执行下面这条（只是复查并重新打印同一行，不会改历史）。把完整输出留在工具结果里：

```sh
export PATH=$HOME/.nvm/versions/node/v22.20.0/bin:$PATH
cd ~/makefun-news1203
node kit/cli/makefun.mjs init --competition news-image-20261203 --license MIT --wallet 3JF2BikMGHz88JaPoctBfmQYQgvYQ2sfK1tvmiyjDdSE
```

已记录的锚点行（必须出现在工具结果中，且要在第一次计入的写文件之前）：

```
makefun anchor 2f14ee33fe3308e12d2728866da19e1fdfe52a40 round 34492172
```

根提交 `2f14ee33` 只含 `.makefun/freshness.json`；下一笔 `db62830` 只含 `LICENSE`（MIT）。之后所有提交都建在这两笔之上。禁止 rebase、amend、reset --hard、filter-branch，或删掉根提交。不要改 `.makefun/freshness.json`，也不要改 init 写下的 `LICENSE`。不要 `git add kit/`。

## 明确禁止

- 禁止自行执行 `makefun submit` / `login` / `register`，或任何提交。
- 禁止拷贝、打印、读取或把密钥、keypair、credentials、claim code 写进仓库、日志或对话。不要碰 `~/.makefun`。
- 禁止 `git push`，禁止碰 GitHub 或 X。
- 不要改写根提交。不要改用户名、头像或简介。不要碰 MiniMax 密钥，页脚也不要写 MiniMax。
- 不要复制 `kit/starter/` 当作品。入口文件的最终内容至少要来自两次写入或修改。

## 会话记录脱敏规则（2026-12-03 00:00 UTC 起生效）

打包会话时尽量少脱敏，保留 harness 写下的原始记录，不要手工删改或涂黑系统提示词和指令。系统提示词被大量涂黑的会话不能得奖，包括：使用 `--redact-secret`、手工改成 `[REDACTED]`、超过 8 次 `--redact`，或涂黑后可见内容不足原来的四分之一。bundle 会自动去掉邮箱、家目录路径、用户名和已识别的凭证。只有人名、电话、住址这类个人细节才用 `--redact`（一项一次），真正的第三方密钥才用 `--redact-secret`（按精确值）。不要把指令本身涂掉。

## 冠军版式（必须按这个结构；插画用代码画，不用图像生成模型）

主体是看得见的报纸头版，不要做成资料表、地图册或时间轴说明书。版面让给插画卡片。

1. 报头写成 `Thursday 3 December 2026`，不要全大写日期；下面加一行红色副标题，点出三条头条。
2. 页眉写明 `N stories · N regions`，再加一排按地区上色、带条数的标签。
3. 3 张头条大卡（加 `WHY IT MATTERS`）+ 10–12 张编号插画卡，一共 13–15 幅明亮扁平编辑风插画，**全部由程序用 SVG/Canvas/Pillow 等代码绘制**，不用图像生成模型，不用 emoji 或色块凑数，也不要下载网络照片。风格统一，不能用随机数。页脚注明「illustrations drawn in code」。每幅插画用真实字体压一条粗体大字结论（如 `14 KILLED`），字号 ≥11px。
4. 30 条以上放进 3 栏、一行一条的简讯，每条带来源和可信度标签。
5. 顶部 6 个数字卡只放一眼能看懂的数字。地图缩小到一角，用编号图钉对应卡片。时间轴压成报头下一条横向 `THURSDAY IN UTC`。日期核对压成页底 2–3 行。
6. 白底深色字，高对比；最多两种真实字体文件；正文不小于 12px，任何字不小于 11px。初稿缩到一半仍能一眼读清。

## 本地检查

```sh
export PATH=$HOME/.nvm/versions/node/v22.20.0/bin:$PATH
cd ~/makefun-news1203
mkdir -p /tmp/news1203-out
MAKEFUN_OUTPUT_DIR=/tmp/news1203-out node main.ts
ls -la /tmp/news1203-out/entry.png
node kit/cli/makefun.mjs check --kit kit --repo . --worktree
```

阶段完成就 commit（只加作品文件；先 `git status` 确认没有 `kit/`、`BRIEF.md`、`AGY-OPENER.md`、`scratch/`、`logs/`），报告进度，但不要自行提交参赛。提交由 MakeFun 在检查通过后执行。
