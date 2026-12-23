import ts from 'typescript';
import {posix as path} from 'node:path';
import {inspectorChunks} from '../../studio/editor/inspectors/chunks.js';
import {TEMPLATE_PREVIEW_FILES} from '../../studio/templates/template-manifest.js';

function forbidden(from, to) {
  if (from.startsWith('cloud/src/') !== to.startsWith('cloud/src/')) return true;
  const editor = to.startsWith('studio/editor/') || to === 'studio/app.js';
  const mobile = to.startsWith('studio/mobile/');
  if (from.startsWith('studio/templates/')) return editor || mobile;
  if (from.startsWith('studio/renderer/')) return editor;
  if (from.startsWith('studio/mobile/')) return to.startsWith('studio/editor/desktop/');
  return /^studio\/editor\/(?!mobile\/)/.test(from) && mobile;
}

function scripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([,attrs,body]) => {
    const src = attrs.match(/\bsrc=["']([^"']+)/i)?.[1];
    if (!src) return body;
    return 'import ' + JSON.stringify(/^(?:[./]|\w+:)/.test(src) ? src : './'+src);
  }).join(';\n');
}

export function analyzeModules(sources) {
  const errors = [], graph = new Map();
  let edges = 0;
  for (const [file, source] of sources) {
    const targets = new Set();
    graph.set(file, targets);
    function add(spec) {
      if (!/^([.]?\.\/|\/(?!\/))/.test(spec)) return;
      const clean = spec.split(/[?#]/)[0];
      const to = clean.startsWith('/') ? path.normalize(clean).slice(1) : path.join(path.dirname(file), clean);
      if (targets.has(to)) return;
      targets.add(to);
      if (!sources.has(to)) errors.push('missing module: '+file+' → '+to);
      if (forbidden(file,to)) errors.push('forbidden dependency: '+file+' → '+to);
    }
    const code = file.endsWith('.html') ? scripts(source) : source;
    const ast = ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
    function visit(node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        if (node.moduleSpecifier) add(node.moduleSpecifier.text);
      } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const arg = node.arguments[0];
        if (ts.isStringLiteralLike(arg)) add(arg.text);
        else if (file === 'studio/editor/inspectors/chunks.js' && arg.getText() === 'path')
          Object.values(inspectorChunks).forEach(chunk => add(chunk.source));
        else if (file === 'studio/templates/preview-registry.js' && arg.getText().startsWith('TEMPLATE_PREVIEW_FILES['))
          Object.values(TEMPLATE_PREVIEW_FILES).forEach(add);
        else errors.push('unresolved dynamic import: '+file+' → '+arg.getText());
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
    edges += targets.size;
  }
  const done = new Set(), stack = [];
  function walk(file) {
    if (done.has(file)) return;
    const index = stack.indexOf(file);
    if (index >= 0) {
      errors.push('cycle: '+[...stack.slice(index), file].join(' → '));
      return;
    }
    stack.push(file);
    for (const to of graph.get(file) || []) walk(to);
    stack.pop();
    done.add(file);
  }
  for (const file of graph.keys()) walk(file);
  return {errors, edges};
}
