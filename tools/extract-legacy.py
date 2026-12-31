#!/usr/bin/env python3
"""Split the legacy single-file NutriPath app into maintainable sources.

This is a one-off migration helper. It preserves the original JavaScript
order: the build script concatenates the modules in the explicit order
declared in tools/build.mjs.
"""
from pathlib import Path
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
LEGACY = ROOT.parent / "nutripath" / "index.html"
SRC = ROOT / "src"
JS = SRC / "js"

# (first line in the legacy file, output module). Lines are 1-based and were
# taken from the section banners already present in the legacy source.
SECTIONS = [
    (302, "00-language.js"),
    (310, "01-utils.js"),
    (333, "02-auth-and-local-bridge.js"),
    (622, "03-food-seed.js"),
    (673, "04-state-schema.js"),
    (697, "05-demo-data.js"),
    (796, "06-codice-fiscale.js"),
    (953, "07-nutrition-calculations.js"),
    (1011, "08-ui-shell.js"),
    (1092, "09-dashboard.js"),
    (1151, "10-clients.js"),
    (1332, "11-meal-plan-editor.js"),
    (1816, "12-foods-ui.js"),
    (1876, "13-calculators-ui.js"),
    (1976, "14-timeline.js"),
    (2072, "15-custom-modules.js"),
    (2195, "16-reports.js"),
    (2296, "17-measurements.js"),
    (2420, "18-print-editor.js"),
    (2543, "19-agenda.js"),
    (2603, "20-library.js"),
    (2647, "21-invoicing.js"),
    (2741, "22-faq.js"),
    (2766, "23-i18n-dictionary.js"),
    (2835, "24-boot-and-import.js"),
]


def main() -> None:
    html = LEGACY.read_text(encoding="utf-8")
    lines = html.splitlines()

    style_start = html.index("<style>") + len("<style>")
    style_end = html.index("</style>", style_start)
    head = html[: html.index("<style>")]
    css = html[style_start:style_end].strip() + "\n"

    body_start = html.index("<body>") + len("<body>")
    script_start = html.index("<script>", body_start)
    body = html[body_start:script_start].strip() + "\n"

    # The favicon and the in-app logo were giant base64 blobs in the source.
    # Keep a placeholder in source; build.mjs inlines src/assets/logo.png.
    head = re.sub(
        r'href="data:image/png;base64,[^"]+"',
        'href="__NUTRIPATH_LOGO_DATA_URI__"',
        head,
        count=1,
    )
    (SRC / "head.html").write_text(head, encoding="utf-8")
    (SRC / "styles.css").write_text(css, encoding="utf-8")
    (SRC / "body.html").write_text(body, encoding="utf-8")

    JS.mkdir(parents=True, exist_ok=True)
    for index, (start_line, filename) in enumerate(SECTIONS):
        end_line = (
            SECTIONS[index + 1][0] - 1
            if index + 1 < len(SECTIONS)
            else 2878  # last JavaScript line, before </script>
        )
        chunk = "\n".join(lines[start_line - 1 : end_line]).rstrip() + "\n"
        chunk = re.sub(
            r'var LOGO_SRC="data:image/png;base64,[^"]+";',
            'var LOGO_SRC="__NUTRIPATH_LOGO_DATA_URI__";',
            chunk,
        )
        belfiore = re.search(r'var BELFIORE_RAW=("(?:\\.|[^"\\])*");', chunk)
        if belfiore:
            data_dir = SRC / "data"
            data_dir.mkdir(parents=True, exist_ok=True)
            raw = json.loads(belfiore.group(1))
            (data_dir / "belfiore.tsv").write_text(raw, encoding="utf-8")
            chunk = (
                chunk[: belfiore.start()]
                + "var BELFIORE_RAW=__NUTRIPATH_BELFIORE_JSON__;"
                + chunk[belfiore.end() :]
            )
        (JS / filename).write_text(chunk, encoding="utf-8")

    (SRC / "assets").mkdir(parents=True, exist_ok=True)
    shutil.copyfile(LEGACY.parent / "logo.png", SRC / "assets" / "logo.png")
    print(f"Extracted {len(SECTIONS)} JavaScript modules into {JS}")


if __name__ == "__main__":
    main()
