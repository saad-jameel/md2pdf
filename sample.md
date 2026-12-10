# Example document

A small file to try `md2pdf` on. It has the things that usually break: code, links and a table.

## Code

```bash
for f in *.md; do
  echo "converting $f"   # long lines wrap instead of being cut off
done
```

Inline code looks like `md2pdf --out "G:\My Drive\Notes"` and links look like [this one](https://github.com/saad-jameel/md2pdf).

## Table

| Source | Licence | Where the licence was read | Commercial use |
|---|---|---|---|
| gpsd `test/daemon/*` | BSD-2-Clause | `https://gitlab.com/gpsd/gpsd/-/raw/master/COPYING` | Yes, with attribution |
| SignalK `samples/*` | Apache-2.0 | GitHub repo licence metadata | Yes, with attribution |
