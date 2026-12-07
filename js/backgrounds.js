(() => {
  const themes = ['original', 'berry', 'sage', 'festive', 'aurora'];
  const key = 'magnit.v10.background';
  let index = 0;
  try {
    const saved = sessionStorage.getItem(key);
    const nav = performance.getEntriesByType('navigation')[0];
    const reload = nav ? nav.type === 'reload' : performance.navigation?.type === 1;
    if (reload && saved !== null && /^\d+$/.test(saved)) index = (Number(saved) + 1) % themes.length;
    else if (nav?.type === 'back_forward' && saved !== null && /^\d+$/.test(saved)) index = Number(saved) % themes.length;
    sessionStorage.setItem(key, String(index));
  } catch (_) { /* storage disabled: retain the original background */ }
  document.documentElement.dataset.background = themes[index];
})();
