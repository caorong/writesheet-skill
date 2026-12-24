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

每次结果都附一个链接，在 [writesheet.fyi](https://writesheet.fyi/home/zh-cn/) 打开同一份字帖继续微调。打印时选“**实际大小**”或 100%，格子尺寸才准确。

打印前请核对内容：AI 可能认错照片里的字，也可能标错多音字的拼音。

## 怎样保持和官网一致

这个仓库只有使用说明和一个很小的启动脚本，没有排版代码。每次运行时，脚本向 `https://writesheet.fyi` 查询当前引擎，核对 SHA-256 后在你的电脑上运行。网站和引擎共用同一份排版代码，所以 PDF 与网页一致。连不上官网时，使用上次下载的版本。

## 安全与隐私

- 启动脚本会通过 HTTPS 从 `writesheet.fyi` 下载并运行 JavaScript。哈希能发现下载损坏，但使用它意味着你信任该网站。脚本不接受其他网站的代码。
- PDF 在你的电脑上生成。网站只会收到所需字体和单个汉字笔顺的请求，不会收到整份内容。
- 你发给 AI 助手的文字和照片由该助手的服务商处理。
- 微调链接含有练习内容，拿到链接的人都能读到。
- 下载内容缓存在 `~/.cache/writesheet`（或 `$XDG_CACHE_HOME/writesheet`），可以随时删除。

## 不用 AI 助手也能运行

```sh
node scripts/writesheet.mjs help
node scripts/writesheet.mjs make --text 春眠不觉晓 --title 春晓
```

## 开发

`npm test` 用模拟网站离线检查启动脚本；`npm run test:live` 用官网当前引擎检查本 skill。

## 许可证

本仓库使用 [MIT](LICENSE)。字体和笔顺数据从网站下载，适用[各自的许可](https://writesheet.fyi/help/zh-cn/licenses/)。
