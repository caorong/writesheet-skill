# WriteSheet Skill：让 AI 帮你生成字帖

[English](README.md) · [官网 一页字帖](https://writesheet.fyi/home/zh-cn/)

告诉 AI 助手要练什么，直接得到可打印的**字帖 PDF**：汉字田字格、笔顺描红、拼音、注音、数字、控笔，以及英语等 9 种外语。

> 把“春眠不觉晓，处处闻啼鸟”做成字帖，标题写“春晓”。
>
> 把这张照片里的生字做成笔顺描红，去掉重复的字。

| 汉字田字格 | 笔顺描红 | 英语 |
| --- | --- | --- |
| ![汉字田字格描红字帖](assets/hanzi.png) | ![汉字笔顺描红字帖](assets/stroke-order.png) | ![英语书写练习纸](assets/english.png) |

## 安装

需要 [Node.js](https://nodejs.org) 22 或更新版本，以及能运行命令并支持 skill 的 AI 工具。

**Claude Code**（所有项目可用）：

```sh
git clone https://github.com/caorong/writesheet-skill.git ~/.claude/skills/writesheet
```

**其他支持 skill 的工具**，用 [skills](https://github.com/vercel-labs/skills) 安装器：

```sh
npx skills add caorong/writesheet-skill
```

装好后直接用平常的话提要求。

## 可以要求什么

- **练习类型**：汉字、拼音、注音、数字、48 种控笔图案，以及英语、西班牙语、葡萄牙语、法语、德语、俄语、日语假名、韩语、阿拉伯语
- **空白练习纸**：田字格、拼音四线格、数字日字格、外语书写横线
- **笔顺描红**：一格一笔，按编号练习（以大陆写法为准）
- **版式**：格子大小、描红数量、空白行、格线颜色、A4 或 Letter
- **标题**：自定义；中文类字帖也可以隐藏标题和姓名日期栏

每次都会同时给出 PDF 和**预览链接**，点开就能在 [writesheet.fyi](https://writesheet.fyi/home/zh-cn/) 看到同一份字帖，还可以调整版式后重新下载。打印时选“**实际大小**”或 100%，格子尺寸才准确。

打印前请核对内容：AI 可能认错照片里的字，也可能标错多音字的拼音。

## 在 Codex 等带沙箱的工具里使用

Codex 会识别 `~/.agents/skills/writesheet`：

```sh
git clone https://github.com/caorong/writesheet-skill.git ~/.agents/skills/writesheet
```

它的沙箱通常禁止联网，所以可能会请求权限。请允许访问 `writesheet.fyi`：只会下载字体和笔顺数据，不会下载代码。没有权限时，skill 应当停下说明，而不是自己画一份代替。

## 怎样保持和官网一致

仓库里附带可阅读的排版引擎，由网站的同一份代码构建，所以 PDF 与网页一致。官网发布不同的引擎后，本仓库会收到通过测试的更新 PR；已安装的 skill 会提示可以更新：

```sh
git -C ~/.claude/skills/writesheet pull   # 用 git 安装的
npx skills update                         # 用 skills 安装器安装的
```

## 安全与隐私

- 会运行的代码都在这个仓库里，不会下载可执行内容。
- PDF 在你的电脑上生成。网站会收到所需字体和单个汉字笔顺的请求，以及一次版本查询，不会收到整份内容。网站上的文件加载失败时，会向 jsDelivr 请求相同的固定版本文件。
- 你发给 AI 助手的文字和照片由该助手的服务商处理。
- 预览链接把练习内容放在 `#` 号后面，浏览器不会把这部分发给网站，但拿到链接的人都能读到。`?from=skill` 只告诉网站这次访问来自本 skill。
- 字体和笔顺缓存在 `~/.cache/writesheet`（或 `$XDG_CACHE_HOME/writesheet`）；该位置不能写入时使用临时目录。可以随时删除。

## 不用 AI 助手也能运行

```sh
node scripts/writesheet.mjs help
node scripts/writesheet.mjs make --text 春眠不觉晓 --title 春晓
```

## 开发

`npm test` 用模拟网站离线检查启动脚本；`npm run test:live` 用官网数据实际生成字帖；`node tools/update-engine.mjs` 取回官网当前的引擎。

## 许可证

除引擎外使用 [MIT](LICENSE)，引擎见[单独说明](THIRD_PARTY_NOTICES.md)。下载的字体和笔顺数据适用[各自的许可](https://writesheet.fyi/help/zh-cn/licenses/)。
