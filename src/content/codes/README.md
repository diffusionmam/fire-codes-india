# Code texts

Put the full text of a fire code here as `<slug>.mdx`. The site builds a page for it at `/codes/<slug>/`.

- Name the file after the jurisdiction's slug (the last part of its register address, for example `kerala.mdx` or `andaman-and-nicobar-islands.mdx`) and the register entry links to the page by itself.
- Any other name works for a text that belongs to no single jurisdiction, for example `unified-code-draft.mdx`. Link to it from `src/data/documents.json`.

Start the file with a title and a one-line standfirst, then write the code in Markdown. Use `##` for Parts or Chapters and `###` for sections: the contents rail builds itself from them.

```mdx
---
title: "Kerala Fire Code (draft)"
standfirst: "Draft State code on the pattern of the Unified Fire Code of India."
---

## Part I. Administration

### 101. Scope

This code applies to ...
```

This folder holds no code text yet. The file you are reading is not built into the site.
