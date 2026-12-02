#!/usr/bin/env python3
"""
build_standalone.py
Bundles Cyber Surfers' modular JS files (js/**/*.js) and JSON data banks (data/*.json)
into index.html so the game launches directly by double-clicking index.html (file://)
as well as through any local HTTP server.

Usage:
  python build_standalone.py         # Rebuild standalone index.html from js/ and data/
  python build_standalone.py --dev   # Restore index.html to load ./js/main.js directly
"""

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INDEX_HTML = ROOT / "index.html"
ENTRY_REL = "js/main.js"
THREE_CDN_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"

DATA_FILES = [
    "./data/levels.json",
    "./data/learning-cards.json",
    "./data/questions.json",
    "./data/characters.json",
    "./data/powerups.json",
]

START_MARKER = "<!-- CYBER_SURFERS_BUNDLE_START -->"
END_MARKER = "<!-- CYBER_SURFERS_BUNDLE_END -->"

IMPORT_RE = re.compile(
    r"^\s*import\s+(.+?)\s+from\s+['\"]([^'\"]+)['\"]\s*;?\s*$"
)
EXPORT_DECL_RE = re.compile(
    r"^(\s*)export\s+((?:async\s+)?(?:function|class|const|let|var)\s+(\w+))"
)
EXPORT_LIST_RE = re.compile(r"^\s*export\s*\{([^}]+)\}\s*;?\s*$")


def resolve_import(from_rel: str, target: str) -> str:
    if not target.startswith("."):
        return target
    from_dir = Path(from_rel).parent
    resolved = os.path.normpath(str(from_dir / target)).replace("\\", "/")
    return resolved


def collect_modules_topo(entry_rel: str) -> list[str]:
    visited: set[str] = set()
    visiting: set[str] = set()
    order: list[str] = []

    def dfs(mod_rel: str) -> None:
        if mod_rel in visited:
            return
        if mod_rel in visiting:
            raise RuntimeError(f"Circular import detected involving {mod_rel}")
        visiting.add(mod_rel)

        mod_path = ROOT / mod_rel
        if not mod_path.exists():
            raise FileNotFoundError(f"Missing JS module: {mod_path}")

        src = mod_path.read_text(encoding="utf-8")
        for line in src.splitlines():
            m = IMPORT_RE.match(line)
            if m:
                target = m.group(2)
                if target.startswith("."):
                    dep_rel = resolve_import(mod_rel, target)
                    dfs(dep_rel)

        visiting.remove(mod_rel)
        visited.add(mod_rel)
        order.append(mod_rel)

    dfs(entry_rel)
    return order


def transform_module(mod_rel: str) -> str:
    src = (ROOT / mod_rel).read_text(encoding="utf-8")
    out_lines: list[str] = []
    exports: list[tuple[str, str]] = []  # (export_name, local_name)

    for lineno, line in enumerate(src.splitlines(), 1):
        m_imp = IMPORT_RE.match(line)
        if m_imp:
            spec, target = m_imp.group(1).strip(), m_imp.group(2)
            if target == "three":
                # THREE is already imported once at the top of the inline module
                continue
            if not target.startswith("."):
                raise ValueError(f"Unsupported external import in {mod_rel}:{lineno}: {line}")
            dep_rel = resolve_import(mod_rel, target)
            if spec.startswith("{") and spec.endswith("}"):
                inner = spec[1:-1].strip()
                bindings = []
                for part in inner.split(","):
                    part = part.strip()
                    if not part:
                        continue
                    if " as " in part:
                        orig, alias = [p.strip() for p in part.split(" as ", 1)]
                        bindings.append(f"{orig}: {alias}")
                    else:
                        bindings.append(part)
                out_lines.append(
                    f'const {{ {", ".join(bindings)} }} = __modules[{json.dumps(dep_rel)}];'
                )
            elif spec.startswith("* as "):
                alias = spec[5:].strip()
                out_lines.append(f'const {alias} = __modules[{json.dumps(dep_rel)}];')
            else:
                raise ValueError(f"Unsupported import syntax in {mod_rel}:{lineno}: {line}")
            continue

        m_exp_decl = EXPORT_DECL_RE.match(line)
        if m_exp_decl:
            indent, rest_prefix, name = m_exp_decl.group(1), m_exp_decl.group(2), m_exp_decl.group(3)
            exports.append((name, name))
            replaced = indent + rest_prefix + line[m_exp_decl.end():]
            out_lines.append(replaced)
            continue

        m_exp_list = EXPORT_LIST_RE.match(line)
        if m_exp_list:
            for item in m_exp_list.group(1).split(","):
                item = item.strip()
                if not item:
                    continue
                if " as " in item:
                    local, exported = [p.strip() for p in item.split(" as ", 1)]
                    exports.append((exported, local))
                else:
                    exports.append((item, item))
            continue

        # Escape </script> if it ever appears inside a JS string literal
        safe_line = re.sub(r"</script", "<\\/script", line, flags=re.IGNORECASE)
        out_lines.append(safe_line)

    body = "\n".join(out_lines)
    export_entries = ", ".join(
        local if exp == local else f"{exp}: {local}" for exp, local in exports
    )
    return (
        f"    // --- {mod_rel} ---\n"
        f"    __modules[{json.dumps(mod_rel)}] = (() => {{\n"
        f"{body}\n"
        f"      return {{ {export_entries} }};\n"
        f"    }})();"
    )


def build_embedded_data_js() -> str:
    data_map = {}
    for rel_url in DATA_FILES:
        file_path = ROOT / rel_url.lstrip("./")
        if not file_path.exists():
            raise FileNotFoundError(f"Missing data JSON file: {file_path}")
        data_map[rel_url] = json.loads(file_path.read_text(encoding="utf-8"))
    raw_json = json.dumps(data_map, ensure_ascii=False, separators=(",", ":"))
    # Prevent any accidental </script> termination inside HTML
    safe_json = raw_json.replace("</", "<\\/")
    return f"    window.__CYBER_SURFERS_DATA__ = {safe_json};"


def build_bundle_block() -> str:
    order = collect_modules_topo(ENTRY_REL)
    data_js = build_embedded_data_js()
    modules_js = "\n\n".join(transform_module(m) for m in order)

    return f"""  {START_MARKER}
  <script type="module">
    let THREE;
    try {{
      THREE = await import({json.dumps(THREE_CDN_URL)});
    }} catch (err) {{
      console.error('Three.js CDN load error:', err);
      const status = document.getElementById('loading-status');
      const bar = document.getElementById('loading-bar-fill');
      if (status) status.textContent = 'Startup Error: Unable to load Three.js from CDN. Please check your internet connection and reload.';
      if (bar) bar.style.background = '#ff2a5f';
      throw err;
    }}

{data_js}

    const __modules = {{}};

{modules_js}
  </script>
  {END_MARKER}"""


def update_index_html(new_block: str) -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")

    marker_pattern = re.compile(
        rf"[ \t]*{re.escape(START_MARKER)}.*?{re.escape(END_MARKER)}",
        flags=re.DOTALL,
    )
    dev_script_pattern = re.compile(
        r'[ \t]*<script\s+type="module"\s+src="\./js/main\.js"\s*>\s*</script>'
    )

    if marker_pattern.search(html):
        updated = marker_pattern.sub(lambda _: new_block, html, count=1)
    elif dev_script_pattern.search(html):
        updated = dev_script_pattern.sub(lambda _: new_block, html, count=1)
    else:
        raise RuntimeError(
            "Could not find bundle markers or <script type=\"module\" src=\"./js/main.js\"></script> in index.html"
        )

    INDEX_HTML.write_text(updated, encoding="utf-8")


def main() -> None:
    if "--dev" in sys.argv:
        dev_block = f'  {START_MARKER}\n  <script type="module" src="./js/main.js"></script>\n  {END_MARKER}'
        update_index_html(dev_block)
        print("Restored index.html to modular dev mode (./js/main.js).")
        return

    order = collect_modules_topo(ENTRY_REL)
    bundle = build_bundle_block()
    update_index_html(bundle)
    size_kb = INDEX_HTML.stat().st_size / 1024
    print(f"Built standalone index.html ({size_kb:.1f} KB) with {len(order)} JS modules and {len(DATA_FILES)} JSON banks.")


if __name__ == "__main__":
    main()
