# START HERE (if you just cloned this)

Hi. This is a school project about **fixtures** — the holders that keep a part still while you drill or cut it. There is a film, and there are notes. You do not need to install anything to read them.

## 1. Open the page

Double-click **`index.html`**. It opens in your browser.

If your computer asks what to open it with, pick Chrome, Edge, Firefox, or Safari.

## 2. Watch the film

On that page, press play. It runs **11 minutes 34 seconds**. It walks through the whole process, one part at a time.

If the video will not play, open this file in a video player instead:

```
video/out/fixture-poc.mp4
```

## 3. Read the short version

Open **`docs/SIX-DIVISIONS.html`**.

It has six parts. Each part has:

- what the part is for,
- the steps from start to finish,
- where the mess goes,
- how to leave the bench clean.

It is written in plain words on purpose.

## 4. Then pick a document

| If you want to know... | Open |
|---|---|
| why the holder is shaped that way | `docs/POC_DESIGN.html` |
| how the test works | `docs/ACCEPTANCE_TEST.html` |
| how the toy car line runs | `docs/ASSEMBLY_FLOW.html` |
| what parts to buy | `data/bom.csv` |

## 5. Reading the files without a browser

Everything is plain text too.

- The notes are **Markdown** (`.md`). Open them in any text editor. They are easy to read as-is.
- `data/bom.csv` opens in Excel or Google Sheets.

## What is in the folder

```
index.html          start page (open this)
docs/               the notes, as HTML and as Markdown
video/out/          the film, and one still picture per chapter
data/bom.csv        parts list
video/scene.js      the drawings for the film
video/script.json   the words for the film
tools/              small scripts, only needed if you rebuild things
```

## If you want to rebuild the film

You need Node, ffmpeg, and the `edge-tts` Python package. This is optional. The film is already here.

```bash
pip install edge-tts
node video/render.mjs
```

## One rule

Never put your hands near a drill, saw, or moving machine to "see if it works". Ask the person in charge. The notes say the same thing in more words.
