/* 独立文章或目录入口沿用原有导航。仅在唱片集内返回时保留播放器。 */
(() => {
  'use strict';
  if (window.parent === window || window.name !== 'recordArticle') return;
  document.querySelector('base').target = '_parent';
  function back(event) {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    window.parent.postMessage('music:back', '*');
  }
  document.querySelector('.mast-actions .back').addEventListener('click', back);
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.querySelector('dialog[open]')) back(event);
  });
})();
