Release **`<notes>` 2.1.0** on macOS (Apple Silicon) and Windows (x64) — one shared Rust + Tauri codebase. Plain Markdown files in a folder you own, git history, on-device speech recognition, boards, presentations, widgets, formulas, and PDF export.

### What's new in 2.1.0
- **Folder & Note Navigation (#75):** redesigned folder/note tree & overview interaction, smoother drag-and-drop, and cyclic move protection.
- **Tags for Notes & Folders (#74):** explicit frontmatter tags for notes and folder tags (no unwanted auto-tags), quick tag filtering in overview, and automatic tag remapping when moving folders.
- **Linked Fragments (#52):** internal wiki-links (`[[note]]`), live embedded blocks (`![[note^id]]` for text and tables), backlinks tracking, and cycle protection.
- **Diagrams in Notes (#64):** expanded offline Mermaid SVG rendering (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `mindmap`), diagram titles, and error isolation.
- **Smooth Theme Switch (#60):** smooth transitions between light and dark themes across all sections and embedded widgets.
- **GitHub Release Updates (#77):** built-in update checker in Settings → About via public GitHub Releases API (no token, no telemetry) with SemVer comparison and direct installer links.

### Install
- **macOS (Apple Silicon):** open `notes_2.1.0_aarch64.dmg` and drag `<notes>` to Applications. First launch: **Right-click → Open** (or *System Settings → Privacy & Security → Open Anyway*). If macOS reports the app is damaged, run `xattr -cr /Applications/notes.app`.
- **Windows 10 / 11 (x64):** run `notes_2.1.0_x64-setup.exe`. On SmartScreen, click **More info → Run anyway**.
