# MenGold

Личный квиз-сайт. Главная: пиксельный 3D-Сатурн (Three.js, дизеринг в стиле логотипа) и квиз-модули на орбите. Квиз работает как Quizizz: раунд с таймером и очками за скорость, серии, бонусы 50/50 и +15 с, тренировка, разбор и повтор ошибок. Языки: RU, ҚАЗ, оба сразу.

```
npm i
npm run dev      # локально
npm run build    # dist/ для GitHub Pages
```

## Структура
- `src/modules/socpol/questions.json`: 150 вопросов (soc, pol, mix), поля `kk`, `ru`, `a` (верный вариант в исходном порядке), `why`, `conf`.
- `src/modules/socpol/config.js`: наборы на орбите (Соц-пол, Социология, Политология, микс, Блиц).
- `src/quiz/quiz.js`: движок квиза. `src/saturn.js`: сцена и орбита. `src/style.css`: дизайн-система.

Ответы определены по учебным определениям, не по официальному ключу вуза. Вопросы с `conf` не `high` стоит перепроверить.


## Planet navigation checks
Saturn (home), Earth (leaderboard) and Mercury (builder) share one persistent WebGL renderer. The builder owns its model lifetime; re-drawing questions disposes the old Mercury geometry / material / observer / animation loop before mounting the replacement.

Browser regression (fixtures by default; no backend writes):
```sh
npm ci
npx playwright install chromium
npm run build
npm run preview -- --port 4173  # leave running in another terminal
npm test
```
Tests cover 1440px desktop and 390px mobile in RU / KK, normal navigation through all three planets, fast repeated navigation, form use during flights, draft retention, question add/remove, reduced motion and a single WebGL context. `TEST_URL` overrides the URL; `LIVE=1` reads the real leaderboard but still makes no mutations. The harness seeds a returning visitor's local nickname preference, not a backend player. Screenshots default to `/tmp/mercury-shots` (`SCREENSHOTS` overrides).


## Культура и психология / Мәдениет және психология
`src/modules/culture/questions.json`: 150 вопросов, 15 блоков по 10, только RU/KK
из предоставленного DOCX. `a` — индекс буквы «Дұрыс жауап» исходного файла,
не экспертная правка; варианты перемешивает существующий движок при старте игры.
`why` пустое: объяснения не добавлялись. Четыре варианта сохранены там, где в
источнике только A–D. `block` / `number` сохраняют адрес вопроса в документе
(во втором вопросе блока 6 номер в файле пропущен; позиция между 1 и 3).
`source-audit.json` содержит SHA-256 DOCX, диапазоны абзацев (с нуля, включая
начальную таблицу), исходные ключи и число вариантов для проверки импорта.
Новый набор не попадает в старые «Соц-пол» / «Блиц».

`tests/module3.mjs` проверяет все 150 вопросов и ключей в RU и KK до результатов,
а также RU+ҚАЗ, перемешивание, обратную связь, разбор ошибок и изоляцию наборов.
Все обращения к API перехватываются фикстурами; тест не пишет в бэкенд.
