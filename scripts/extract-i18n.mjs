import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
const keys = new Map();
function scan(file) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  function walk(node) {
    let key;
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isJsxText(node)
    )
      key = node.text.replace(/\s+/g, ' ').trim();
    else if (ts.isTemplateExpression(node))
      key =
        node.head.text +
        node.templateSpans
          .map((span, i) => `{${i}}` + span.literal.text)
          .join('');
    if (key && /\p{Script=Han}/u.test(key))
      keys.set(key, [...(keys.get(key) ?? []), file]);
    ts.forEachChild(node, walk);
  }
  walk(source);
}
function collect(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, item.name);
    if (item.isDirectory()) collect(p);
    else if (/\.tsx?$/.test(p)) scan(p);
  }
}
collect('src/game');
scan('src/ui/Game.tsx');
scan('src/services/save.ts');
scan('src/services/share.ts');
scan('src/services/webmcp.ts');
fs.mkdirSync('outputs', { recursive: true });
fs.writeFileSync(
  'outputs/i18n-keys.json',
  JSON.stringify([...keys.keys()], null, 2),
);
console.log(`${keys.size} localized messages extracted.`);
