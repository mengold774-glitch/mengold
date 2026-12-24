# MenGold

Личный квиз-сайт. Главная: пиксельный 3D-Сатурн (Three.js, дизеринг в стиле логотипа) и квиз-модули на орбите. Квиз работает как Quizizz: раунд с таймером и очками за скорость, серии, бонусы 50/50 и +15 с, тренировка и разбор ошибок. Список ошибок и повтор доступны подписчикам Plus/Pro и Creator. Языки: RU, ҚАЗ, оба сразу.

Подготовка по теории открывается отдельным экраном с символическим Нептуном и доступна при активной подписке Plus или Pro, а также Creator. В ней собраны двуязычные теоретические вопросы по математике и физике и краткие черновые ответы с формулами для проверки. Ответ открывается после попытки вспомнить; отметки «вспомнил / повторить» сохраняются на устройстве.

```
npm i
npm run dev      # локально
npm run build    # dist/ для GitHub Pages
```

## Google accounts
The separate atmospheric entry scene precedes the existing Saturn welcome for new
visitors. Returning players keep their direct orbit; “Войти” / “Кіру” opens accounts.
Guest play and legacy recovery still work.

Google Identity Services uses the **public Web OAuth client ID only**, never a client
secret. The owner's public client ID is configured in `src/config.js`. An empty
`VITE_GOOGLE_CLIENT_ID` override shows “Google-вход · скоро” and loads no Google script.
To activate:
1. Google Cloud OAuth Web client: JavaScript origins
   `https://mengold774-glitch.github.io` and later `https://ziglee.app`
   (no `/mengold/` path). Configure consent screen and test users/publishing as needed.
2. Update the public fallback in `src/config.js` if the client ID changes. Local or CI
   builds may override it with `VITE_GOOGLE_CLIENT_ID=… npm run build`.
   GitHub App cannot manage Actions variables in this installation (403), so no
   Actions variable is required.
3. Set the **same** value in backend Convex prod `GOOGLE_CLIENT_ID` via the
   `mengold-leaderboard` Space environment-variable tool. Backend fails closed until set.
4. Test an old player in their original browser: Google login binds the existing identity.
   Then test a second clean device, nickname, points, subscription/badges, quizzes and
   local/cloud statistics. Sign-out affects only that device.

Google ID tokens are verified server-side (Google JWKS signature, issuer, audience,
expiry). They are not persisted. The returned independent MenGold session is saved only
after successful verification. A Google/player collision is refused without replacing
either player. New Google users choose a nickname.

Progress fields `played`, `answered`, `correct`, `best`, `wrong`, `wrongPick`, `last`
sync privately with optimistic revisions; first import takes maximum counters/bests and
unions mistakes, subsequent writes send local counter deltas and retry conflicts.
Language, sound, local builder drafts and welcome flags stay on each device. Offline
progress remains local until reconnect; visible devices refresh every minute and on
return to the tab. The leaderboard remains server-authoritative.

Tests: `node tests/entry.mjs` mocks the Google UI to keep layout tests offline.
For missing-ID behavior build with `VITE_GOOGLE_CLIENT_ID='' npm run build` and run
`EXPECT_GOOGLE_DISABLED=1 node tests/entry.mjs`. For configured auth
fixtures run `VITE_GOOGLE_CLIENT_ID=mock-client.apps.googleusercontent.com npm run build`
then `node tests/accounts.mjs` against preview; **rebuild without mock config before release**.

## Структура
- `src/modules/socpol/questions.json`: 150 вопросов (soc, pol, mix), поля `kk`, `ru`, `a` (верный вариант в исходном порядке), `why`, `conf`.
- `src/modules/socpol/config.js`: наборы на орбите (Соц-пол, Социология, Политология, микс, Блиц и культура).
- `src/quiz/quiz.js`: движок квиза. `src/saturn.js`: сцена и орбита. `src/style.css`: дизайн-система.
- `src/theory-questions.js` и `src/theory.js`: двуязычные теоретические вопросы и локальный режим повторения; `src/neptune.js`: символическая сцена Нептуна.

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
