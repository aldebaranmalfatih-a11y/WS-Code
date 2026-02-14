// ...existing code...
/*
  Five small utilities to replicate a page by cloning nodes and inlining computed styles.
  Usage (in browser):
    const { cloneNodeDeep, inlineComputedStyles, serializeReplica, createReplicaWindow, downloadReplica } = require('./util/Replicator');
    const replicaHTML = serializeReplica();             // returns complete HTML string
    createReplicaWindow();                              // opens replica in new tab/window
    downloadReplica('site-replica.html');              // downloads replica file
*/

function inlineComputedStyles(originalElem, cloneElem) {
  if (!(originalElem instanceof Element) || !(cloneElem instanceof Element)) return;
  const cs = window.getComputedStyle(originalElem);
  // Build a cssText from computed properties to approximate appearance
  let cssText = '';
  for (let i = 0; i < cs.length; i++) {
    const prop = cs[i];
    const val = cs.getPropertyValue(prop);
    cssText += `${prop}:${val};`;
  }
  cloneElem.style.cssText = cssText;
  // Copy attributes that affect rendering (class/id are already cloned)
  if (originalElem.hasAttribute('dir')) cloneElem.setAttribute('dir', originalElem.getAttribute('dir'));
  if (originalElem.hasAttribute('lang')) cloneElem.setAttribute('lang', originalElem.getAttribute('lang'));
  return cloneElem;
}

function cloneNodeDeep(root = document.documentElement) {
  if (!root || !(root instanceof Node)) throw new TypeError('cloneNodeDeep expects a DOM Node');
  // Deep clone the subtree
  const cloneRoot = root.cloneNode(true);

  // Walk original and clone in parallel to inline computed styles
  const origWalker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null, false);
  const cloneWalker = document.createTreeWalker(cloneRoot, NodeFilter.SHOW_ELEMENT, null, false);

  // Inline styles for root element
  if (root instanceof Element && cloneRoot instanceof Element) inlineComputedStyles(root, cloneRoot);

  while (origWalker.nextNode()) {
    cloneWalker.nextNode();
    inlineComputedStyles(origWalker.currentNode, cloneWalker.currentNode);
  }

  return cloneRoot;
}

function serializeReplica(root = document.documentElement) {
  // Create a clone with inlined styles and produce a complete HTML string
  const cloned = cloneNodeDeep(root);
  // Ensure meta / charset and viewport are present in head if available from original document
  let headHtml = '';
  const origHead = document.head;
  if (origHead) {
    // copy useful head children (meta, title, base, link[rel=icon], stylesheets that are same-origin)
    const allowedTags = ['META','TITLE','BASE','LINK','STYLE'];
    origHead.childNodes.forEach((n) => {
      if (n.nodeType === Node.ELEMENT_NODE && allowedTags.includes(n.tagName)) {
        // For LINK tags, only include those that are harmless (rel icons or manifest); external css is skipped
        if (n.tagName === 'LINK') {
          const rel = n.getAttribute('rel') || '';
          if (!/stylesheet/i.test(rel)) headHtml += n.outerHTML;
        } else {
          headHtml += n.outerHTML || '';
        }
      }
      if (n.nodeType === Node.TEXT_NODE) headHtml += n.textContent;
    });
  }

  // Build full document (doctype + head + body)
  const bodyHtml = cloned.tagName && cloned.tagName.toLowerCase() === 'html'
    ? cloned.innerHTML
    : cloned.outerHTML;

  const html = '<!doctype html>\n' +
    '<html>\n' +
    '<head>\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    headHtml + '\n' +
    '</head>\n' +
    `<body>${bodyHtml}</body>\n` +
    '</html>';

  return html;
}

function createReplicaWindow(root = document.documentElement) {
  const html = serializeReplica(root);
  const w = window.open('', '_blank');
  if (!w) throw new Error('Failed to open new window (popup blocked?)');
  w.document.open();
  w.document.write(html);
  w.document.close();
  return w;
}

function downloadReplica(filename = 'replica.html', root = document.documentElement) {
  const html = serializeReplica(root);
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

module.exports = {
  inlineComputedStyles,
  cloneNodeDeep,
  serializeReplica,
  createReplicaWindow,
  downloadReplica,
};
// ...existing code...