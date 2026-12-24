# WriteSheet Skill: AI handwriting worksheet generator

[简体中文](README.zh-CN.md) · [Website](https://writesheet.fyi)

Tell your AI assistant what to practice and get a printable **handwriting worksheet PDF**: Chinese characters with stroke order, Pinyin, Zhuyin, numbers, pen control, and tracing sheets for nine more languages.

> Make a tracing sheet for the name Emma on US Letter paper.
>
> Turn the Chinese characters in this photo into a stroke-order worksheet, without repeats.

| Chinese characters | Stroke order | English |
| --- | --- | --- |
| ![Chinese character tracing worksheet in tianzige grids](assets/hanzi.png) | ![Chinese stroke order worksheet](assets/stroke-order.png) | ![English handwriting worksheet with guide lines](assets/english.png) |

## Install

You need [Node.js](https://nodejs.org) 22 or later and an AI tool that can run commands and load skills.

**Claude Code**, for all your projects:

```sh
git clone https://github.com/caorong/writesheet-skill.git ~/.claude/skills/writesheet
```

**Other tools that support skills**, using the [skills](https://github.com/vercel-labs/skills) installer:

```sh
npx skills add caorong/writesheet-skill
```

Then ask for a worksheet in your own words.

## What you can ask for

- **Subjects:** Chinese characters, Pinyin, Zhuyin (Bopomofo), numbers, 48 pen-control patterns, English, Spanish, Portuguese, French, German, Russian, Japanese kana, Korean and Arabic
- **Blank paper:** tianzige grids, Pinyin lines, number grids and handwriting guide lines
- **Stroke order:** numbered, step-by-step tracing (mainland China conventions for Chinese)
- **Layout:** guide size, tracing count, blank rows, guide color, A4 or US Letter
- **Heading:** your own title, or none on Chinese sheets

Each result comes with the PDF and a **preview link** that opens the same sheet on [writesheet.fyi](https://writesheet.fyi), where you can check it, adjust the layout and download it again. Print at **Actual size** or 100% to keep the guides accurate.

Check the content before printing. An assistant can misread a photo or pick the wrong Pinyin for a character with several readings.

## Codex and other sandboxed agents

Codex finds the skill in `~/.agents/skills/writesheet`:

```sh
git clone https://github.com/caorong/writesheet-skill.git ~/.agents/skills/writesheet
```

Its sandbox usually blocks network access, so it may ask for permission. Allow `writesheet.fyi`; only fonts and stroke data are downloaded, never code. Without permission the skill should stop rather than draw an imitation.

## How it stays up to date

The skill includes the layout engine in readable form, built from the same code as the website, so PDFs match the site. When the site publishes a different engine, this repository gets a tested pull request, and installed copies tell you that an update is available:

```sh
git -C ~/.claude/skills/writesheet pull   # installed with git
npx skills update                         # installed with the skills installer
```

## Security and privacy

- All code that runs is in this repository. Nothing executable is downloaded.
- PDFs are made on your computer. The website receives requests for the fonts and individual character strokes a sheet needs, plus a small version check. If a file cannot be loaded there, the same pinned file is requested from jsDelivr.
- Your AI provider handles the text and photos you send to the assistant.
- Preview links keep the practice text after the `#` sign, which browsers do not send to the website. Anyone with the link can still read it. `?from=skill` only tells the website that a visit came from this skill.
- Fonts and strokes are cached in `~/.cache/writesheet` (or `$XDG_CACHE_HOME/writesheet`), or in the temporary folder when that is not writable. You can delete them at any time.

## Use it without an assistant

```sh
node scripts/writesheet.mjs help
node scripts/writesheet.mjs make --subject english --text "Emma" --title "My name"
```

## Development

`npm test` checks the launcher offline with a stand-in website. `npm run test:live` makes sheets with data from the website. `node tools/update-engine.mjs` fetches the published engine.

## License

[MIT](LICENSE), except the engine, which has [its own notices](THIRD_PARTY_NOTICES.md). Downloaded fonts and stroke data have [separate licenses](https://writesheet.fyi/help/en/licenses/).
