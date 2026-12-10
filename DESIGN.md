# MenGold: дизайн
Настроение: ночной космос, 8-бит, строго чёрно-белое как логотип. Один акцент: лайм `#c6ff3d` (верно, главная кнопка). Красный `#ff5a36` только для ошибки.
Тип: Press Start 2P (заголовки, числа; есть кириллица и казахские буквы), Onest (текст).
Форма: «пиксельная» рамка 3px через box-shadow, жёсткая тень у кнопок, без скруглений.
Фирменный элемент: Сатурн с ч/б дизерингом (Bayer 8x8) в низком разрешении; карточки модулей летят по орбите, за планетой уходят под неё (два слоя).
Референсы: логотип MG-Сатурн (пиксельная геометрия), Quizizz (механика раунда), impeccable (запрет на шаблонный AI-вид: без градиентов, карточек в карточках, Inter).

## Community / quiz studio
The existing MenGold identity stays authoritative: pixel geometry, Press Start 2P + Onest, ink / paper / lime and red only for errors. No new fonts, images or WebGL scenes.

Content structure: orbit → studio (rules and metadata → question editor → preview / share) → launch confirmation → direct-link lobby / play / results. Players can also open the community list, switch to their own quizzes and see moderation state.

References: existing MG Saturn (pixel orbit geometry, asymmetric celestial composition); existing Quizizz-like lobby (recognisable preview/play actions and answer controls). Deliberate deviation: creation uses a clear two-column desktop workspace, not moving orbit controls; mobile collapses to a single editing column. Onest form labels 14px, body / fields 16px, section headers 20px; display 20–32px with 1.65 leading. 12 / 20 / 24 / 32 / 64px rhythm, square fields and native 20px radio controls. Studio reuses existing ink / line tokens, lime marks the selected answer and publish action.

Signature interaction: the orbit's ✦ control launches a finite 20-pixel burst and a short personalised signal. A CSS comet crosses periodically. Effects use transforms / opacity only, respect reduced motion, require no new assets or continuous JavaScript animation, and pause behind the quiz. Approved quiz cards update the existing Saturn scene without allocating another WebGL renderer.
