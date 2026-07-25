const MAX_THEME_ID_LENGTH = 64;

function stableNameHash(value: string) {
  let hash = 0x811c9dc5;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function themeIdFromName(name: string) {
  if (!name.trim()) return "";
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_THEME_ID_LENGTH)
    .replace(/-+$/g, "");
  return slug || `theme-${stableNameHash(name.trim())}`;
}

export function requestedThemeIdentity(name: string) {
  const normalizedName = name.trim().replace(/\s+/g, " ");
  if (normalizedName.length < 2 || normalizedName.length > 80) {
    throw new Error("Theme name must contain 2–80 characters.");
  }
  return { name: normalizedName, id: themeIdFromName(normalizedName) };
}
