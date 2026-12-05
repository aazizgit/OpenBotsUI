(() => {
  function setup() {
    const app = window.Telegram?.WebApp;
    if (!app) return;
    try {
      app.ready();
      if (app.isVersionAtLeast('6.1')) app.setHeaderColor('#dce4e2');
      if (app.isVersionAtLeast('6.1')) app.setBackgroundColor('#dce4e2');
    } catch (error) { console.debug('Telegram shell:',error); }
  }
  if (window.Telegram?.WebApp) setup();
  else if (/tgWebAppData|tgWebAppVersion/.test(location.hash + location.search) || /Telegram/i.test(navigator.userAgent)) {
    const script = document.createElement('script');
    script.src='https://telegram.org/js/telegram-web-app.js';script.onload=setup;script.async=true;document.head.append(script);
  }
})();
