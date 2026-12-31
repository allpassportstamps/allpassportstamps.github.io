(() => {
  'use strict';

  const body = document.querySelector('.article-page .post-body');
  if (!body) return;
  const headings = Array.from(body.querySelectorAll('h2, h3'))
    .filter(heading => heading.textContent.trim() && !heading.closest('details'));
  if (headings.length < 3) return;

  const menu = document.createElement('details');
  menu.className = 'post-jump';
  const summary = document.createElement('summary');
  summary.textContent = 'Jump to';
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Post sections');
  const list = document.createElement('ul');
  const generatedIds = new Set();

  headings.forEach((heading, index) => {
    if (!heading.id) {
      const base = `post-section-${index + 1}`;
      let id = base;
      let suffix = 2;
      while (document.getElementById(id)) id = `${base}-${suffix++}`;
      heading.id = id;
      generatedIds.add(id);
    }
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = heading.textContent.trim();
    link.href = `#${encodeURIComponent(heading.id)}`;
    item.append(link);
    list.append(item);
  });

  nav.append(list);
  menu.append(summary, nav);
  body.before(menu);

  // The browser handles existing fragment targets; newly assigned IDs need
  // an initial scroll when a reader opens a direct link to one of them.
  try {
    const target = decodeURIComponent(window.location.hash.slice(1));
    if (generatedIds.has(target)) document.getElementById(target).scrollIntoView();
  } catch {
    // A malformed URL fragment should not prevent the menu from working.
  }
})();
