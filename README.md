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

Each result includes a link that opens the same sheet on [writesheet.fyi](https://writesheet.fyi) for small changes. Print at **Actual size** or 100% to keep the guides accurate.

Check the content before printing. An assistant can misread a photo or pick the wrong Pinyin for a character with several readings.

## How it stays up to date

This repository holds instructions and a small launcher, not layout code. On each run the launcher asks `https://writesheet.fyi` for the current engine, checks its SHA-256 hash, and runs it on your computer. The website and the engine share the same layout code, so your PDFs match the site. If the site cannot be reached, the last downloaded version is used.

## Security and privacy

- The launcher downloads and runs JavaScript from `writesheet.fyi` over HTTPS. The hash catches damaged downloads, but running it means trusting that site. No other site is accepted.
- PDFs are made on your computer. The website receives requests for the fonts and individual character strokes a sheet needs, not the whole sheet.
- Your AI provider handles the text and photos you send to the assistant.
- Edit links contain the practice text. Anyone with the link can read it.
- Downloads are cached in `~/.cache/writesheet` (or `$XDG_CACHE_HOME/writesheet`). You can delete that folder at any time.

## Use it without an assistant

```sh
node scripts/writesheet.mjs help
node scripts/writesheet.mjs make --subject english --text "Emma" --title "My name"
```

## Development

`npm test` checks the launcher offline with a stand-in website. `npm run test:live` checks this skill against the published engine.

## License

[MIT](LICENSE) for this repository. Fonts and stroke data are downloaded from the website under [their own licenses](https://writesheet.fyi/help/en/licenses/).
