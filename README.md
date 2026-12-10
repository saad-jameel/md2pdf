# md2pdf

Markdown → clean A4 PDF, from **WSL (bash/zsh)** or **Windows PowerShell**. Built for reading and annotating notes on a tablet.

![Example output](images/example-output.png)

## Install

Needs Node.js 18+.

**WSL**
```bash
git clone https://github.com/saad-jameel/md2pdf.git ~/md2pdf-tools && cd ~/md2pdf-tools && npm install
mkdir -p ~/.local/bin && ln -sf ~/md2pdf-tools/md2pdf ~/.local/bin/md2pdf
```

**Windows (PowerShell)**
```powershell
git clone https://github.com/saad-jameel/md2pdf.git $HOME\md2pdf-tools; cd $HOME\md2pdf-tools
$env:PUPPETEER_SKIP_DOWNLOAD = '1'; npm install; npm install-scripts approve puppeteer
```

## Use

```
md2pdf                          pick .md files from the current folder, then choose where to save
md2pdf a.md b.md                convert these files
md2pdf a.md --out <folder>      no questions
--force                         overwrite PDFs that are newer than their .md
--landscape / --portrait        force orientation   (PowerShell: -Landscape / -Portrait)
```

## How it works

- **Look** — VS Code "Markdown PDF" style: grey code box, Consolas, thin table lines
- **Tables** — wrap to fit the page; a table with 6+ columns switches the page to landscape
- **Output folder** — Enter = last used, paste a path, or `b` to open the Windows folder picker
- **Windows paths in WSL** — paste `G:\My Drive\...` as-is; no mounting, Windows does the copy
- **Safe re-runs** — a PDF already in the folder and newer than its `.md` is skipped
- **Engine** — [md-to-pdf](https://github.com/simonhaenisch/md-to-pdf) (Puppeteer); Windows uses your installed Chrome or Edge

Try it: `md2pdf sample.md`

---

Built with the help of [Claude](https://claude.ai) (Claude Code).
