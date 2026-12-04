// Internal files are never served (SECURITY.md rule): the repo's notes and build tools answer 404.
// Added 2026-12-04: until then this site served CLAUDE.md, SECURITY.md, README.md and tools/ publicly.
const HIDDEN = /^\/(SECURITY\.md|CLAUDE\.md|README\.md|INDEXING\.md|\.gitignore|tools\/|functions\/|\.git)/i;
export async function onRequest(ctx) {
  const p = new URL(ctx.request.url).pathname;
  if (HIDDEN.test(p)) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain", "x-robots-tag": "noindex" } });
  return ctx.next();
}
