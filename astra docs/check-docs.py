"""Check companion links and catalog invariants with the Python standard library."""

from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit


COMPANION = Path(__file__).resolve().parent
ROOT = COMPANION.parent
errors = []
checked = 0


def check_link(source, destination):
    global checked
    destination = destination.strip().strip("<>")
    parts = urlsplit(destination)
    if parts.scheme or parts.netloc or not parts.path:
        return
    path = unquote(parts.path)
    target = (source.parent / path).resolve()
    if not target.is_relative_to(ROOT):
        errors.append(f"{source.relative_to(ROOT)}: link escapes repository: {destination}")
    elif not target.exists():
        errors.append(f"{source.relative_to(ROOT)}: missing target: {destination}")
    checked += 1


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("href", "src") and value:
                check_link(COMPANION / "index.html", value)


markdown_files = sorted(COMPANION.rglob("*.md")) + [ROOT / "README.md", ROOT / "LEARNER-GUIDE.md"]
for source in markdown_files:
    text = source.read_text(encoding="utf-8-sig")
    # Ignore fenced snippets; match inline links with plain or angle-bracket paths.
    text = re.sub(r"^\s*```.*?^\s*```\s*$", "", text, flags=re.M | re.S)
    for match in re.finditer(r"\[[^\]]*\]\((<[^>]+>|[^)]+)\)", text):
        check_link(source, match.group(1))

Links().feed((COMPANION / "index.html").read_text(encoding="utf-8"))
script = (COMPANION / "studio.js").read_text(encoding="utf-8")
for filename in ("studio.js", "practice.js"):
    contents = (COMPANION / filename).read_text(encoding="utf-8")
    for path in re.findall(r'"([^"\n]+\.(?:md|cs))"', contents):
        check_link(COMPANION / filename, path)
for number in range(1, 16):
    check_link(COMPANION / "studio.js", f"../docs/sprints/sprint-{number:02d}.md")
checkpoint_section = script.split("const resources =", 1)[0]
checkpoint_ids = re.findall(r'\["([a-z]+)",\s*"', checkpoint_section)
legacy_ids = {"trace", "invariant", "test", "boundary", "criteria", "slice", "contract", "review", "race", "tenant", "retry", "durability", "adr", "rollout", "incident", "capstone"}
if len(checkpoint_ids) != 20 or len(set(checkpoint_ids)) != 20 or not legacy_ids.issubset(checkpoint_ids):
    errors.append("studio.js: expected twenty unique checkpoint IDs, preserving all sixteen original IDs")
if errors:
    print("\n".join(errors))
    sys.exit(1)
print(f"PASS: {checked} local links across {len(markdown_files)} Markdown files and the studio; 20 unique checkpoints, including all 16 original IDs.")
