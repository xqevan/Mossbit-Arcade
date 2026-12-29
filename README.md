# Pepe Arcade

## Версия 6.1

- Pond Courier: лодка, усиленные течения, щука и цапля. Три доставки прогоняют цаплю.
- Orbit Bloom: три орбиты, смена направления и босс-призма.
- Pepe Jump: два заряда джетпака, прилив, противники и кольца облачного стража.
- Fly Catcher: отскок языка от паутины, ветер и стрекоза с защитными узлами.
- Табло, билет, шкаф и стена наклеек получили новый декор. Наклейки имеют разные рисунки.
- Движок кеширует слои и снижает детализацию при низкой частоте кадров. Сохранения используют прежние ключи.

## Замер

Один прогон Chrome в headless-режиме без GPU, видимый Canvas 800×480, по 90 кадров на игру. FPS зависит от устройства и нагрузки.

| Игра | 6.0 FPS | 6.1 FPS |
| --- | ---: | ---: |
| Pond Courier | 59.3 | 58.7 |
| Orbit Bloom | 60.0 | 60.0 |
| Pepe Jump | 60.0 | 60.0 |
| Fly Catcher | 59.3 | 59.3 |

В отдельном синтетическом тесте медианное время обновления и отрисовки снизилось с 5.075 до 2.466 мс для Pond, с 1.345 до 0.109 мс для Orbit, с 7.052 до 0.954 мс для Jump и с 0.457 до 0.360 мс для Fly. Это время вызовов Canvas, включая отложенную работу браузера не полностью.

## Version 6.1

Pond adds a skiff, currents, a pike and a heron boss. Orbit adds three lanes, reverse beats and a prism boss. Jump adds jetpack charges, tides, enemies and guardian gates. Fly adds web ricochets, wind and a dragonfly with shield nodes. The hall has illustrated stickers and furnished panels. The engine caches layers and adapts detail to frame time. Existing save keys are unchanged.

The table above reports one headless Chrome run with GPU disabled, at 800×480 and 90 frames per game. Results vary by device. The separate synthetic draw/update timings measure Canvas calls and do not fully capture deferred browser work.

---

RU · [English](#english)

## Играть

Откройте `index.html` в современном браузере. Установка и сервер не нужны. Все четыре игры и шрифты лежат рядом с сайтом.

- **Pond Courier** — стрелки или WASD, пробел для рывка. На телефоне ведите пальцем по полю.
- **Orbit Bloom** — ↑↓ или касание кольца меняет орбиту. Пробел или кнопка ловит точку в зелёном секторе.
- **Pepe Jump** — стрелки влево и вправо или A/D, пробел для джетпака, заряд возвращается при посадке. На телефоне ведите пальцем по полю.
- **Fly Catcher** — нажимайте на мух, избегайте ос. Можно целиться стрелками и стрелять пробелом.

При первом запуске выберите ник. Жетоны выдаются за завершённые заходы. Билет дня даёт ещё 20 жетонов за выполнение цели. В магазине можно купить и надеть костюм. Звук включается общей кнопкой. В игре доступны пауза, рестарт и выход. F3 показывает отладку.

## Сохранения

Ник, три лучших результата каждой игры, достижения, жетоны, костюм и серия билетов хранятся в `localStorage` этого браузера. Это личное табло без сервера. При очистке данных браузера прогресс исчезнет. При запрете хранилища игра работает до закрытия страницы. У файлового адреса и сайта на GitHub Pages разные хранилища. Поведение хранения для локальных файлов зависит от браузера.

## GitHub Pages

1. Войдите в GitHub и создайте новый репозиторий, например `pepe-arcade`.
2. Откройте **Add file → Upload files**. Загрузите содержимое папки сайта так, чтобы `index.html` находился в корне репозитория.
3. Нажмите **Commit changes**.
4. Откройте **Settings → Pages**. В разделе **Build and deployment** выберите **Deploy from a branch**.
5. Выберите ветку `main` и папку `/(root)`, затем **Save**.
6. Дождитесь появления адреса в разделе Pages. Для обновления загрузите изменённые файлы в тот же репозиторий и снова нажмите **Commit changes**. Pages обновится автоматически.

## Устройство проекта

`pepe-engine.js` содержит фиксированный игровой шаг, сцены, Canvas, звук, частицы и отладку. `pond.js`, `orbit.js`, `jump.js`, `fly.js` содержат правила и рисование игр. `game.js` управляет окнами и вводом. `store.js`, `profile.js` и `progress.js` отвечают за результаты, профиль и жетоны. `arcade.js` управляет главной страницей и магазином.

Для проверки синтаксиса при установленном Node.js выполните `node check.cjs`. Для игры Node.js не нужен.

## English

## Play

Open `index.html` in a modern browser. No installation or server is needed. The games and fonts are included.

- **Pond Courier** — arrows or WASD to move, Space to dash. Drag on the field on touch devices.
- **Orbit Bloom** — use ↑↓ or tap a ring to switch orbits. Press Space or Catch when the point reaches the green sector.
- **Pepe Jump** — left/right arrows or A/D to move, Space for the jetpack, which refills on landing. Drag on the field on touch devices.
- **Fly Catcher** — tap flies and avoid wasps. You can also aim with the arrow keys and shoot with Space.

Choose a nickname before playing. Completed runs earn tokens. Claim 20 more by completing the daily ticket. Buy and equip outfits in the shop. The sound button controls audio. Games include pause, restart and exit. F3 toggles debug display.

## Saves

Your nickname, three best results per game, achievements, tokens, outfit and ticket streak live in this browser's `localStorage`. The leaderboard is personal and runs without a server. Clearing browser data removes progress. If storage is unavailable, progress lasts until the page closes. Local files and GitHub Pages use separate storage. Local file storage behavior varies by browser.

## GitHub Pages

1. Sign in to GitHub and create a repository, such as `pepe-arcade`.
2. Select **Add file → Upload files**. Upload the contents of the site folder, with `index.html` at the repository root.
3. Select **Commit changes**.
4. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` and `/(root)`, then **Save**.
6. Wait for the Pages address to appear. To update, upload changed files to the same repository and commit again. Pages will rebuild automatically.

## Project layout

`pepe-engine.js` provides the fixed timestep, scenes, Canvas helpers, audio, particles and debug display. The four game files contain gameplay and rendering. `game.js` handles dialogs and input. `store.js`, `profile.js` and `progress.js` handle scores, profiles and tokens. `arcade.js` controls the home page and shop.

With Node.js installed, run `node check.cjs` for a syntax and path check. Node.js is not required to play.

