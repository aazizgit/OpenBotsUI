/* Demo content in one place. Replace these records when a backend is connected. */
window.MagnitContent = {
  offers: [
  {
    "id": "newyear",
    "title": "Бегом за подарками",
    "tag": "СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ",
    "image": "assets/images/offers/newyear.svg",
    "date": "06.12.2026",
    "summary": "Праздничные подарки и сюрпризы",
    "body": "Откройте новогоднюю подборку подарков и предложений. Подробности и действующие условия смотрите на сайте Магнита.",
    "source": "https://magnit.ru/itogi",
    "artwork": "demo"
  },
  {
    "id": "cashback",
    "title": "Выбирайте кешбэк в декабре",
    "tag": "СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ",
    "image": "assets/images/offers/cashback.svg",
    "date": "06.12.2026",
    "summary": "Больше возможностей для выгодных покупок",
    "body": "Посмотрите доступные категории кешбэка и условия программы лояльности Магнит Плюс.",
    "source": "https://magnit.ru/promo-catalog",
    "artwork": "demo"
  },
  {
    "id": "prizes",
    "title": "Все дороги ведут к призам",
    "tag": "СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ",
    "image": "assets/images/offers/prizes.svg",
    "date": "06.12.2026",
    "summary": "Акции и игры с призами",
    "body": "Узнайте, какие призовые акции доступны и как принять в них участие. Условия и сроки — на сайте Магнита.",
    "source": "https://magnit.ru/promo-catalog",
    "artwork": "demo"
  },
  {
    "id": "kitchen",
    "title": "Коллекция для кухни",
    "tag": "СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ",
    "image": "assets/images/offers/kitchen.svg",
    "date": "06.12.2026",
    "summary": "Royal Küchen & Bohemia",
    "body": "Подборка посуды и аксессуаров для кухни. Актуальный ассортимент и условия предложения смотрите в каталоге Магнита.",
    "source": "https://magnit.ru/promo-catalog",
    "artwork": "demo"
  },
  {
    "id": "bonus",
    "title": "1500 бонусов Магнит Плюс",
    "tag": "СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ",
    "image": "assets/images/offers/bonus.svg",
    "date": "06.12.2026",
    "summary": "Предложение Магнит Пэй",
    "body": "Предложение из каталога Магнита связано с первой покупкой по карте Магнит Пэй ВТБ. Действуют ограничения; перед участием проверьте полные условия на официальном сайте.",
    "source": "https://magnit.ru/promo-catalog",
    "artwork": "demo"
  }
],
  messages:[
    {id:'latest', title:'Новые возможности Магнит Плюс', date:'Сегодня', logo:true, body:'Узнайте, что нового появилось в приложении и как использовать бонусы ещё выгоднее.'},
    {id:'bonus-1', title:'Лови 1000 бонусов!', date:'06.08.2026 12:27:11', logo:true, body:'Лови 1000 бонусов!\nПросто так, для настроения. Заходи и проверяй — мы уже зачислили их на твой счет!\nГлавное — не зевай: потратить нужно до 16.08.26.', summary:'Просто так, для настроения. Заходи и проверяй — мы уже всё подготовили.'},
    {id:'bonus-2', title:'Просто так, для настроения.', date:'06.08.2026 12:21:06', body:'Заходи и проверяй — мы уже зачислили бонусы в твой аккаунт.'},
    {id:'bonus-3', title:'Лови 1000 бонусов!', date:'06.08.2026 12:15:07', body:'Приятный сюрприз уже ждёт тебя внутри приложения.'},
    {id:'push-1', title:'Столичные Бани. Тест PUSH 10.04.2026', date:'10.04.2026 22:01:13', body:''},
    {id:'push-2', title:'Столичные Бани. Тест PUSH 3.02.2026', date:'03.02.2026 23:01:05', body:''},
    {id:'holiday', title:'Ваш праздничный БОНУС в Столичных Банях', date:'27.01.2026 20:32:08', body:'Фирменное парение и выгодные предложения уже внутри сообщения.'}
  ],
  giftSettings: { limit: 5, rules: 'Текст о правилах установки дат', storageKey: 'magnit.gift-dates.v1' },
  bonusHistory: [
    {type:'both', credited:120, spent:350, date:'8 декабря, 15:40'},
    {type:'credit', credited:150, date:'8 декабря, 14:35'},
    {type:'debit', spent:200, date:'7 декабря, 18:20'},
    {type:'expire', expired:50, date:'5 декабря, 00:00'},
    {type:'credit', credited:75, date:'4 декабря, 12:45'},
    {type:'debit', spent:40, date:'3 декабря, 16:20'}
  ],
  info:{geography:'География',profile:'Профиль',legal:'Правовая информация',about:'О нас',contact:'Связаться с нами'}
};
