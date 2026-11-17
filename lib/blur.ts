/**
 * Tiny blurDataURL placeholders (a few hundred bytes, inlined in the HTML).
 * They show a calm, warm tone while the real picture loads, so there is no
 * white flash and the layout never jumps.
 */
function solid(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="10" viewBox="0 0 8 10"><rect width="8" height="10" fill="${color}"/></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

/** Light warm grey, matches product frames. */
export const blurLight = solid("#E7E3DC");

/** Deep neutral, matches the hero while it loads. */
export const blurDark = solid("#1B1F26");
