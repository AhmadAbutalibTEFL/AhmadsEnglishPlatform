# EST passage formatting release

The site change removes the nested mobile passage scroller and renders paragraph breaks supplied by the course bank. The question bank and student sheets are stored privately and are **not** in this repository. Merging the PR alone does not refresh them.

The reviewed private release contains six replacement files: `est-locked.js` and the student PDFs for `inferences`, `literal`, `reasoning`, `structure`, and `transitions` in `pdfs/`. The paths mirror their destinations in the existing private `est-content` bucket. No teacher key changes, access-policy changes or public copies are needed.

Before release, compare the current locked bundle with the baseline SHA-256 in the private manifest. Also check the five destination PDFs haven't been updated separately. Back up the existing six objects. Once the site PR is merged and published, replace only the reviewed private objects, preserving their names, media types and access rules. Then open Literal detail practice and its student sheet while signed into an account with EST access; verify the beginning of the passage and its second paragraph. Verify the same lesson remains locked while signed out. If the bundle or PDFs have diverged, do not overwrite them; recheck the source first.

To reproduce the private review assets locally (Python 3, Chrome; `CHROME_BIN` can select the executable):

```sh
python scripts/apply-est-passage-fix.py /private/original/est-locked.js /private/review/manifest.json /private/output
node --check /private/output/est-locked.js
python scripts/print-est-homework.py /private/output/homework-data.json /private/output/pdfs inferences literal reasoning structure transitions
```

Do not commit the manifest, contents of the private bucket or generated PDFs. The print script keeps paragraph breaks, existing underlining, choices and the answer sheet. The replacement papers do not change the answer order or answer keys. This release does not change the old EST course.
