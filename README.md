<div align="center">

# Атлас

### Промо-сайт тур-агентства

Одностраничный сайт с закатной сценой в горах, живой картой сезонов, планировщиком поездки и плавными анимациями.<br>
Без фреймворков и без единой картинки: вся графика нарисована в SVG. Собирается в статические файлы.

<br>

![JavaScript](https://img.shields.io/badge/Vanilla_JS-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite_8-646cff?style=for-the-badge&logo=vite&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP_3.13-0ae448?style=for-the-badge&logo=greensock&logoColor=white)
![SVG](https://img.shields.io/badge/SVG-ffb13b?style=for-the-badge&logo=svg&logoColor=black)
![Lenis](https://img.shields.io/badge/Lenis-0b1426?style=for-the-badge&logoColor=white)

**[О проекте](#о-проекте) · [Скриншоты](#как-выглядит) · [Что внутри](#что-внутри) · [Тесты](#тесты)**

<br>

<img src="docs/screenshots/desktop-hero.jpg" alt="Первый экран: заголовок «Мир ближе, чем кажется» на фоне заката в горах" width="100%">

</div>

<br>

## О проекте

«Атлас» — сайт тур-агентства авторских путешествий. Задача сайта — увлечь с первого экрана и довести посетителя до заявки: показать направления, подсказать, куда ехать в нужный месяц, посчитать стоимость и дать связаться с менеджером.

<table>
  <tr>
    <td width="50%" valign="middle">
      <b>Первое впечатление</b><br>Закат в горах из семи слоёв: при прокрутке солнце садится, а слои расходятся с разной скоростью. На компьютере сцена ещё и следует за курсором.
    </td>
    <td width="50%" valign="middle">
      <b>Куда и когда</b><br>Направления едут лентой при прокрутке. Точечная карта мира с мерцающими огнями городов подсвечивает, где сейчас лучший сезон, а по точке открывается погода и цена.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="middle">
      <b>Выбор и расчёт</b><br>Горящие туры с фильтрами и избранным. Карточка тура переносит выбор в планировщик, где цена пересчитывается сразу при движении ползунков.
    </td>
    <td width="50%" valign="middle">
      <b>Доверие и заявка</b><br>Табло вылетов с перелистывающимися цифрами, отзывы в виде открыток, которые можно смахивать, личный менеджер и форма с проверкой телефона.
    </td>
  </tr>
</table>

<br>

## Как выглядит

### Компьютер

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/desktop-destinations.jpg" alt="Направления"><br><b>Направления</b><br><sub>горизонтальная лента при прокрутке</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/desktop-about.jpg" alt="О нас"><br><b>О нас</b><br><sub>табло вылетов и маршрут с самолётиком</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/desktop-seasons.jpg" alt="Сезоны"><br><b>Сезоны</b><br><sub>живая карта мира по месяцам</sub></td>
    <td align="center"><img src="docs/screenshots/desktop-tours.jpg" alt="Горящие туры"><br><b>Туры</b><br><sub>фильтры, избранное, анимация Flip</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/desktop-planner.jpg" alt="Планировщик"><br><b>Планировщик</b><br><sub>калькулятор поездки</sub></td>
    <td align="center"><img src="docs/screenshots/desktop-reviews.jpg" alt="Отзывы"><br><b>Отзывы</b><br><sub>стопка открыток</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/screenshots/desktop-contact.jpg" alt="Заявка и менеджер"><br><b>Заявка</b><br><sub>личный менеджер и форма</sub></td>
  </tr>
</table>

### Телефон

> Мобильная версия — не уменьшенная копия: меню в полноэкранной шторке, месяцы сеткой, туры по три с кнопкой «Показать ещё», параллакс первого экрана — на чистом CSS.

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-hero.jpg" alt="Мобильная версия: первый экран" width="180"><br><sub><b>Первый экран</b></sub></td>
    <td align="center"><img src="docs/screenshots/mobile-seasons.jpg" alt="Мобильная версия: сезоны" width="180"><br><sub><b>Сезоны</b></sub></td>
    <td align="center"><img src="docs/screenshots/mobile-tours.jpg" alt="Мобильная версия: туры" width="180"><br><sub><b>Туры</b></sub></td>
    <td align="center"><img src="docs/screenshots/mobile-planner.jpg" alt="Мобильная версия: планировщик" width="180"><br><sub><b>Планировщик</b></sub></td>
    <td align="center"><img src="docs/screenshots/mobile-reviews.jpg" alt="Мобильная версия: отзывы" width="180"><br><sub><b>Отзывы</b></sub></td>
  </tr>
</table>
</div>

<br>

## Что внутри

<table>
  <tr>
    <td width="50%" valign="middle">
      <b>Скорость</b><br>~119 КБ JS и ~15 КБ CSS в gzip, ни одной картинки в контенте: иллюстрации, обложки туров и аватары — inline SVG. Шрифты лежат на самом сайте, два шрифта первого экрана предзагружаются. Тяжёлые слои и бесконечные анимации работают только пока их секция на экране.
    </td>
    <td width="50%" valign="middle">
      <b>Плавность</b><br>Анимируются только <code>transform</code> и <code>opacity</code>. Появления при прокрутке идут через Web Animations API, на компоновщике браузера: Safari не теряет кадры, даже когда главный поток занят. На тач-экранах — нативная прокрутка без Lenis.
    </td>
  </tr>
  <tr>
    <td valign="middle">
      <b>Доступность</b><br>Учитывается системная настройка «Уменьшить движение»: без плавной прокрутки, параллакса и закреплённых секций. Семантичная разметка, подписи для экранных дикторов, видимый фокус, ссылка «Перейти к содержанию».
    </td>
    <td valign="middle">
      <b>Аккуратность</b><br>Эффекты для мыши (магнитные кнопки, наклон карточек, параллакс за курсором) включаются только при точном указателе. Каждая перезагрузка открывает сайт с начала.
    </td>
  </tr>
  <tr>
    <td valign="middle">
      <b>Безопасность</b><br>Строгая политика CSP: скрипты, стили и шрифты — только с самого сайта, никаких сторонних запросов. Пользовательский ввод выводится только как текст, поля формы ограничены по длине.
    </td>
    <td valign="middle">
      <b>SEO и превью</b><br>Описание страницы, превью для соцсетей (Open Graph), разметка Schema.org для тур-агентства, favicon и иконка для iPhone.
    </td>
  </tr>
</table>

**Стек:** Vanilla JS (ES-модули) · Vite 8 · GSAP 3.13 (ScrollTrigger, Flip, SplitText) · Lenis · Web Animations API · Fontsource (шрифты локально) · CSS custom properties

<br>

## Структура

```
index.html          оболочка страницы, мета-теги, CSP
vite.config.js      предзагрузка шрифтов первого экрана
public/             favicon, иконка для iPhone, превью для соцсетей, robots.txt
src/
├── main.js         сборка страницы: монтирование секций, порядок триггеров прокрутки
├── core/           общее: прокрутка, анимации, форматирование, сквозной маршрут, декор фона, выпадающий список
├── sections/       блоки страницы: preloader, header, hero, destinations, about, seasons,
│                   tours, planner, reviews, contact, footer (у каждого свои html, css и index.js)
└── styles/         шрифты, дизайн-токены и глобальные стили
tests/              автотесты
```

<br>

