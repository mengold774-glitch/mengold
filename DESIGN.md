# MenGold: дизайн
## Google entry / atmospheric signal
Separate entry scene before the existing Saturn welcome; returning players stay on their orbit and open it with the account control. The owner clarified the photo: the bright streak is Saturn's nearly edge-on ring, in front of a huge Earth night side, not ejecta. The entry now draws a recognisable small banded Saturn globe and thin tilted annulus, with a lit ring tip, against rotating real Earth coastlines, sparse night-side city lights, cloud bands and a thin muted-blue atmosphere. Planets stay paper/ink/dither with restrained lime city pixels; no red or orange jet. Ring shimmer, a slow foreground drift and star exposure twinkle run at a capped 30fps in the same 3px raster. Reduced motion freezes the scene and stops its idle RAF; the existing land mask is reused, no new asset or renderer is allocated. The scene leases the existing WebGL context and disposes its geometry/material/texture on departure. The Google control uses Google's official Identity Services component when configured; without a client ID it clearly says “soon” and keeps guest entry available. Entry reuses the existing square controls, language segment and typefaces.

Настроение: ночной космос, 8-бит, строго чёрно-белое как логотип. Один акцент: лайм `#c6ff3d` (верно, главная кнопка). Красный `#ff5a36` только для ошибки.
Тип: Press Start 2P (заголовки, числа; есть кириллица и казахские буквы), Onest (текст).
Форма: «пиксельная» рамка 3px через box-shadow, жёсткая тень у кнопок, без скруглений.
Фирменный элемент: Сатурн с ч/б дизерингом (Bayer 8x8) в низком разрешении; карточки модулей летят по орбите, за планетой уходят под неё (два слоя).
Референсы: логотип MG-Сатурн (пиксельная геометрия), Quizizz (механика раунда), impeccable (запрет на шаблонный AI-вид: без градиентов, карточек в карточках, Inter).

## Community / quiz studio
The existing MenGold identity stays authoritative: pixel geometry, Press Start 2P + Onest, ink / paper / lime and red only for errors. No new fonts or image assets; all planets share one WebGL renderer.

Content structure: orbit → studio (rules and metadata → question editor → preview / share) → launch confirmation → direct-link lobby / play / results. Players can also open the community list, switch to their own quizzes and see moderation state.

References: existing MG Saturn (pixel orbit geometry, asymmetric celestial composition); existing Quizizz-like lobby (recognisable preview/play actions and answer controls). Deliberate deviation: creation uses a clear two-column desktop workspace, not moving orbit controls; mobile collapses to a single editing column. Onest form labels 14px, body / fields 16px, section headers 20px; display 20–32px with 1.65 leading. 12 / 20 / 24 / 32 / 64px rhythm, square fields and native 20px radio controls. Studio reuses existing ink / line tokens, lime marks the selected answer and publish action.

Signature interaction: the orbit's ✦ control launches a finite 20-pixel burst and a short personalised signal. A CSS comet crosses periodically. Effects use transforms / opacity only, respect reduced motion, require no new assets or continuous JavaScript animation, and pause behind the quiz. Approved quiz cards update the existing Saturn scene without allocating another WebGL renderer.


## Mercury / planetary navigation
Mood: nostalgic discovery. Existing app surfaces remain practical: orbit → create (Mercury and introduction → metadata → question editor), leaderboard (Earth → rankings), return to Saturn.

Direction candidates: a solar flare globe; an engineering wireframe; a crater atlas. Chosen: crater atlas, because it reads as Mercury rather than another Saturn. References: MG Saturn supplies Bayer 8×8 ink/paper, 3–4px raster and perspective scale; MG Earth supplies shaded globe silhouette and a restrained scientific annotation. Deviation: raised crater rims / dark basins and a broken sunward arc, never planetary rings. The model stays isolated above its two-part caption; no competing outline word behind it.

Keep Press Start 2P / Onest and existing ink #07070a, paper #f5f5f0, mute #8d8d98, line #2d2d38, lime #c6ff3d. No red decoration. Globe region: 340px desktop / 260px mobile; captions 12px, body 16px, display 20–32px; 12 / 16 / 20 / 24 / 32px spacing. The form remains the working surface. Mercury is intentionally enlarged in the composition while its cratered, ringless silhouette carries its identity.

Navigation: 980ms perspective-camera arrival, finite 2D departure plate and 24 pixel star streaks; no input shield, no artificial navigation delay. Under prefers-reduced-motion all flights and idle Mercury rotation stop. One persistent WebGL renderer/context is leased by Saturn / Earth / Mercury; scene geometries, materials, observers and RAFs are released on leaving.

## First arrival / intro
Mood: nostalgic discovery, cinematic scale. Content order: MenGold identity and language → real Saturn from below its rings → invitation and concise product description → primary “На орбиту / Орбитаға” → three routes (play, rankings, creation). This is a welcome surface, not another working dashboard.

Candidates: a pixel arcade title card; a dense star atlas; a cinematic ring flyby. Chosen: ring flyby. References: existing MG Saturn supplies exact Bayer geometry, black/paper palette and square lime controls; cinematic-institutional (Sharplink / Mercury register) supplies a single dominant rendered subject and corner annotations; Doron Supply's retro-tech register supplies the numbered compact route dock, without copying its dense all-mono layout. Deliberate deviation: warm, readable Onest display instead of tiny pixel text for the invitation, with the original pixel logo and CTA retained.

Desktop: asymmetric 5/12 text + 7/12 planet composition; display 56–96px / 1.02 / 750, tracking -.055em, body 16px / 1.6, labels 12–14px. Mobile: planet before copy, 48–56px display, 14px body; routes stack and the page scrolls at short heights. 16 / 24 / 32px spacing; existing tokens and logo only. No new imagery, fonts, renderer or WebGL context.

Saturn camera is off-axis at (6,-6,23), looking across the rings, with slow drift and rotation. Start/skip interpolates to the unchanged home camera over 1100ms; reduced motion snaps and disables drift. The welcome screen appears only on an empty root hash for a new visitor without a nickname or saved intro dismissal. Returning visitors and shared quiz hashes bypass it. Nickname entry is deferred until an action needs it, so the start button really enters the orbit. Escape and a header skip action also enter home; focus lands on its main CTA. Language stays accessible throughout.


## Membership / identity
Keep the established pixel identity. Plus and Pro are two equal-width pricing panels with an open, large numerical hierarchy (stacked on mobile); Pro alone gets a lime border. Manual-sales action opens the owner's approved Telegram contact @wernzer and asks for plan + nick; no payment is processed on-site. Promo and recovery are separate labeled workflows below the plans. Limits and prices come from the backend plan config. Creator is a stepped lime pixel seal with a star, Plus an outlined monochrome tag, Pro an outlined lime diamond tag. Badges use one renderer across header, rankings and author lines. Recovery is explicitly a profile transfer: old device/token and old code are revoked. No new fonts or imagery.

## Neptune / theory preparation
The theory deck is a separate study surface reached through one compact home action, not another header control. Neptune is a symbolic monochrome planet in the existing pixel/dither language, rendered through the shared WebGL context and the existing finite planet-flight transition. Reduced-motion preferences remain respected.

The first version uses the supplied bilingual theory prompts for scope: 30 mathematics and 30 physics questions, kept in their 20 / 30 exam-ticket groups. The numbered task group is excluded. Each prompt has a concise bilingual draft answer with relevant formulas, marked for the owner to review. Learners recall before revealing the draft, mark questions as remembered or needing review, and keep progress locally on the device.

Access requires a current Plus or Pro subscription verified from the server; server-verified Creator status also unlocks this study surface.

The mistakes list and mistake-review quiz use the same Plus / Pro / Creator entitlement gate, including every home and quiz-results entry point.
