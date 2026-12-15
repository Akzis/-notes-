// Единая система тегов для заметок (YAML frontmatter `tags: [...]` + чтение #тегов) и папок (#74).
// Теги заметок хранятся прямо в .md файлах, поэтому сохраняются при перемещении, переименовании,
// синхронизации и экспорте. Теги папок хранятся отдельно и не изменяют теги дочерних файлов молча.

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, "")
    .replace(/[,\[\]]+/g, "")
    .replace(/\s+/g, "-")
    .toLowerCase();
}

export function uniqueTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const n = normalizeTag(t);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    out.push(n);
  }
  return out;
}

/** Извлекает теги из YAML frontmatter (`tags: [a, b]`) и inline `#тег` в тексте заметки. */
export function parseNoteTags(markdown: string): string[] {
  const found: string[] = [];
  const fm = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown);
  let body = markdown;
  if (fm) {
    body = markdown.slice(fm[0].length);
    const line = fm[1].match(/^tags:\s*\[([^\]]*)\]/im);
    if (line) {
      for (const part of line[1].split(",")) {
        const t = normalizeTag(part.replace(/^["']|["']$/g, ""));
        if (t) found.push(t);
      }
    }
  }
  // Inline #теги (исключаем заголовки `# `, hex-цвета `#fff`/`#123456` и код в ```...```).
  const noCode = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  const re = /(?:^|[\s(])#([a-zа-яё][a-zа-яё0-9_-]{1,32})/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(noCode))) {
    const candidate = m[1];
    if (/^[0-9a-f]{3,6}$/i.test(candidate)) continue;
    found.push(normalizeTag(candidate));
  }
  return uniqueTags(found);
}

/** Обновляет список тегов в YAML frontmatter заметки, не повреждая остальной текст и блоки. */
export function setNoteTags(markdown: string, nextTags: string[]): string {
  const tags = uniqueTags(nextTags);
  const fmRe = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/;
  const fm = fmRe.exec(markdown);
  const tagLine = `tags: [${tags.join(", ")}]`;

  if (fm) {
    const lines = fm[1].split(/\r?\n/).filter((l) => !/^tags:\s*/i.test(l.trim()));
    if (tags.length) lines.push(tagLine);
    const rest = markdown.slice(fm[0].length);
    if (!lines.length) return rest;
    return `---\n${lines.join("\n")}\n---\n${rest}`;
  }

  if (!tags.length) return markdown;
  return `---\n${tagLine}\n---\n${markdown}`;
}

/** Переименовывает тег в заметке (и в frontmatter, и в inline #тегах). */
export function renameTagInMarkdown(markdown: string, fromRaw: string, toRaw: string): string {
  const from = normalizeTag(fromRaw);
  const to = normalizeTag(toRaw);
  if (!from || !to || from === to) return markdown;
  const cur = parseNoteTags(markdown);
  if (!cur.includes(from)) return markdown;
  const next = uniqueTags(cur.map((t) => (t === from ? to : t)));
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const updatedBody = markdown.replace(new RegExp(`(^|[\\s(])#${escaped}(?![a-zа-яё0-9_-])`, "gi"), `$1#${to}`);
  return setNoteTags(updatedBody, next);
}

/** Обновляет ключи карты тегов папок при переименовании или перемещении папки. */
export function remapFolderTags(
  map: Record<string, string[]> | undefined,
  oldPath: string,
  newPath: string,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!map) return out;
  const prefix = `${oldPath}/`;
  for (const [k, v] of Object.entries(map)) {
    if (k === oldPath) out[newPath] = uniqueTags(v);
    else if (k.startsWith(prefix)) out[`${newPath}/${k.slice(prefix.length)}`] = uniqueTags(v);
    else out[k] = uniqueTags(v);
  }
  return out;
}
