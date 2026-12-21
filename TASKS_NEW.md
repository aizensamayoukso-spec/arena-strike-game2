# New tasks (append to TASKS.md, after task 38)

## Rules for all tasks
- Read PROJECT_NOTES.md first. Edit surgically. Never delete or rename files in docs/assets.
- All art, names, icons, sounds, map layouts and UI styling must be original or CC0. Do not copy or trace Riot assets, maps, skins or badges. Only the genre rules and feel are shared.
- One task per commit. After each: node --check on all docs/*.js, sync the version in sw.js, pwa.js and version.json, keep sw.js ASSETS accurate, test in Playwright (1612x720, touch), and report what was NOT verified.
- Never write tokens or secret keys into files.
- Target device: Infinix Smart 8 (2 GB class). Aim for 30+ fps, no freezes. Size over 500 MB is acceptable only if assets load per map/mode and are cached on demand.

## 39. Bugs first
- Registration hangs: fix it, with a timeout and a clear error message.
- Game sometimes freezes, especially with strong snipers: reproduce and fix.
- Spike can be planted outside the site. Allow it only inside a visible blue plant zone. Use HOLD to plant/defuse (no "press E"). No keyboard letters anywhere in the touch UI.
- SMG "Spectre" price: 1600, not 2900.
- Recoil: climbs only during long sprays, resets instantly when firing stops.
- Knife inspect (flex): animate knife and hands correctly (currently the whole arms flip).
- Test every weapon and ability for freezes.

## 40. Account and first launch
- No active session: require Sign up / Log in (also for players who opened the game before). Tutorial appears after registration. Keep the session for offline play; first login needs internet.
- No nicknames: show the username.

## 41. Lobby and menus (depends on 38)
- Original style, landscape, desktop-like layout, easy on the eyes. Each tab (Play, Career, Collection, Shop) has its own look.
- Remove the "Arena" / "Arena Strike" title. Centre: the player's badge (default badge = game emblem), not the Zey character. Rank mark and title next to the name.
- Mode list bottom-left, matchmaking button under it with its own colour. While searching, the player can open Career, settings, etc.
- Friends panel on the right: username, rank, private note per friend.
- Match history and a spectate view showing what each attacker/defender did.

## 42. Modes (only these)
- Unrated: spike, abilities, large maps, no rank.
- Competitive: same, ranked, never with bots.
- Both: sides swap every 6 rounds.
- Swiftplay: same maps, max 5 rounds (first to 3), swap after round 3.
- Skirmish: 2v2, no abilities, small maps A to E (at least one with stairs).
- Team Deathmatch, Deathmatch, Sniper Shooter.
- Standard (offline, bots, map choice) and Custom match (choose abilities on/off).
- The Range is a training area, not a match mode.
- Remove "One Shot" mode. No mode switcher inside a running match.
- Bots without extra agents get random agents, not all Zey.

## 43. Maps (original)
- Several large spike maps with 2 or 3 sites (A/B or A/B/C), far apart, with stairs, doors, jump spots and crouch hiding places.
- Small maps for Skirmish, Deathmatch, TDM and Sniper Shooter.
- For each map write a plan first: size in metres, lanes, spawns, sites, walls, stairs, cover.
- Clear gap between the defender and attacker barriers. Only defenders may wait beside the plant sites before the round starts.
- High quality preview image per map; in-game quality follows the device.

## 44. HUD and controls
- Health as a number; shield as a blue number (no bars). Ammo/shoot on the right, health on the left, abilities bottom centre with small icon buttons showing available/used.
- Settings: joystick type (arrows or floating pad, or fixed), toggle fire, drag fire button to aim, look sensitivity while dragging, edit button layout.
- Abilities usable fast while holding any weapon (e.g. shoot sniper, then dash sideways).
- Remove the spray feature and the danger ping completely.

## 45. Buy menu and weapons
- All weapons on one screen in columns by category. No scrolling, no category tabs, no "All" label. Abilities to buy along the bottom. Same idea for the shop/collection grid.

## 46. Agents
- Zey: longer forward dash with wind effect at the crosshair; smoke is thrown (not placed on the map), forms one sphere you can hide inside; flash has a short delay, travels, lasts 1.5 s, blue, so you can throw while moving and blind the enemy without blinding yourself; ult lasts 17 s. On Zey's death show only the ult button (confirm with owner).
- All flashes last 1.5 s with a short delay. Flash is an orb in the hand, can bounce. Fire duelist: orange flash, own original design.
- Improve the other four agents (smoke commander, fire duelist, recon archer, healer): distinct abilities, icons and buttons. Recon tracking must work well. Reduce some healing values.
- Tap an agent to view them, with a high quality icon and preview video/image. Use static images on weak phones.

## 47. Red rifle skin (Goya, on Arenful)
- New, much more striking shape, clearly different from the base rifle. Original design: many white silk-like threads wrapping a red crystal core, more red, pulsing glow. No twisted-branch copy of existing skins.
- Longer, smoother inspect; a second tap plays an extended version with stronger glow. All skins get longer inspects.
- Unique musical fire sound and kill sound.
- Kill badge: original red triangular gem emblem.
- Finisher (kill with this skin): a rose rises from the ground and pulls the victim down.
- Weak phones: a high quality 2D weapon image that sways with movement and reacts to walls.

## 48. Kill feedback and knife
- Blue skull emblem at bottom centre on kill, with a sound that escalates per multi-kill.
- Knife has its own slash mark (not a gun crosshair); light and heavy attacks look different.

## 49. Collection, shop, currencies
- Collection: pick skins per weapon, a charm per weapon and per skin, badge and title.
- Original charms (e.g. gold milk carton, chocolate milk). Badges: original or CC0, several colours (white, black, red).
- Shop: AR points buy agents, badges, charms, titles. Champion points buy skins only.

## 50. Sound
- Distinct plant and defuse sounds. Plant sound is heard by distance: faint from mid, not heard from the far site (only the on-screen notice). Gunshots and footsteps are positional.

## 51. Owner and admin
- Roles are set in Supabase SQL only, never by choosing the username "admin".
- admin: owns all agents and skins (including future ones), no panel.
- owner: everything admin has, plus a well organised panel, including adding AR or Champion points.
ضيف في ال تاسكس انه السلاح goya arenful شكله مش احلي حاجه خليه شكله افضل و كمان خليه انه ليه خيوط بيضاء اكتر و اكتر و شكله زي الصوره دي بالظبط يعتبر و لون احمر اكتر و كده زي الصوره يعني و للاجهزه الضعيفه يبق يمجرد صوره يعم و تتحرك مع حركتي و لو دخلت في الحيطه و غيره و كده يعني و خل يالقدرات الازرار بتاعتها فعليا صغيره جدا و اللي باين منها بس زي كده مثلا القدرات تشبه الشكل ده كده و خلي ال smoke في zey يترمي زي 
jett في فالورانت انه يترمي مش من الخريطه يعني برميه و يجي و يكون دائره واحده و اقدر استخبي جواها لو اي حد جاي متكونش سموك فعليا خلهيا زي فالورانت كده و ال ui بتاع اللعبه
انت بتقولي مينفعش اقلد نفس ال ui يعمي طيب بص مش لازم تقلد خليه يعني قوله مثلا الزر اللي تحت ال find match لونه كذا و كذا و خلي بس الجيم مودات 
swiftplay competitive unrated bot mode (offline) و
costume match و خلي انه يتبدل مين اللي يزرع السبايك و كده كل 
6 راوندات .خلي ال ui زي كده اكتر انه ال ماتش تحت شمال الجيم مودات كلها و شيل موضوع انه arena strike او arena لان كلده غباء و في النص يكون البيدج بتاعتي و ال default badge 
يكون علي شكل اللعبه و خلي انه دمي عباره عن رقم و الشيلد رقم لونه ازرق مش bar كامل
و برضو اقدر ادوس find match واروح كارير و اظبط كل حاجه انا عايظها و كده و حط مكان اقدر اغير فيه السكن و ال accessory بتاع كل سكن 
يكون اللي هو collection و خلي ال سكن شكله افضل بكتيير و شكله مبهر اكتر و اجمل و ال flex بتاع اي سكن او سلاح  لو دست عليه مره بعد ما مسكته اطول و اجمل و بالذات لسكن ال goya خلي انه يتوهج السلاح في الحتت الحمراء و كدهو يكون شكله احلي و جامد و كده يعني و شيل موضوع ال spray خالصص شيله و لو مسكت السكينه الخبطه بتاعتها متكونش علي شكل الكىوسهير زي اي سلاح لاا تكون علي شكل سكينه و ال ضربه القويه بتاعتها اللي بتقعد وقت يكون سكينه بس شكل تاني و خلي انه لو دلوقتي دخلت اللعبه في اي وقت حتي لو دخلتها قبل كده يقولي لازم sign in او log in 
و يديني التوتوريال بعد ما اسجل و برضو فيه مشكله في التسجيل حاليا بيعلق لما اسجل قوله يصلحها برضو و يعمل test للعبه كلها بعد كل ده كلحاجه و الفليكس و كل حاجه و برضو ال flash في zey يكون ليه delay و كده يعني أنه زي شخصيه yoru بالظبط و لون الفلاش ازرق ة يكون بس ثانيه و نص و اي فلاش ثانيه و نص و ليه ديلاي مش عل يطول فا اقدر اني مثلا اضربه و انا ماشي فا أعني الي قدامي و انا لا و ظبط باقية الشخصيات مع شخصيات فالورانت يعني يشبهك جداا و انت قول بس لجيميناي كده متقوليش مينفعش ولا لعبتك هتتشال انا مش مهتم يعم و ال ui يكون زي كده و مش بالاساسمي بس كلمه play اللي اسم الباقي كاريرا ليه شكل و الكولكشن شكل و كده كله ليه شكل و يكون برضو لما اجي اشتري يكون زي الشكل ده و برضو الاسلحه في بدايه الماتش شكلها كده ميكونش شكلها اني لازم اطلع و انزل و مش عارف ايه و الشيلد تحت و كده لا خليه الشكل ده كده و مش لازم انزل تحت أو فوق يبقي زي يعم ديسكتوب مود و برضو الفلاش يكون ليه شكل و الفلاش ميكونش بس ادوس كونفيرم و كده لا الفلاش ادوس علي علامه الفلاش و الازرار بتاعها ميكونش باين بس شكلها و مستخدمه ولا لا يوريني بالطريقه اللي في الفيديو ده و الطلق يمين و دمي شمال و تحت في النص لو قتلت حد بعملي علامه skull زرقاء و شكلها حلو و يطلع صوت حلو و لو قتلت اكتر يطلع صوت احلي و احلي و احلي و احلي و كده زي فالورانت و لو قتلت حد ب سكن ال goya اول حاجه finisher اعمل finisher أنه بتيجي ورده من تحت الارض بتسحبه و يموت ده لو انا قتلته بالسكن و برضو اللعبه في احيانا كتييير بتعلق زي بعض السنايبرات القويه بيعلق و برضو السبيكتر ب 1600 مش 2900 و برضو مشكله كبير أنه الاسلحه لترتفع فوق بسرعه كبيره المفروض ترتفع لو دست كتييير و بعدها تنزل اخت بسرعه متقعظش وقت علي ما تنزل تحت بس اوقف قتل تنلز عل يطول بدون delay و goya skin يغير شكل سلاح ال arenful خالصص و خليني اقدر اضيف بوينتس من ده او ده و برضو لو محدش معاه اي agent غير zey لسه مشتراش اي واحد في الباقي يبقي عشواءي مش كلهم يبقي zey و ال the range مكان تدريب مش لعبه و ركز و برضو في كل جيم ميكونش فيه أنه اقدر ادوس علي مود و بعدها لو arena or arena strike or anything else و شيل حاجه اسمها one shot mode بس ضيف للمولدات برضو ال sniper shooter طبعا و ظبط باقيه الشخصيات بشكل أفضل و زبطهم برضو الفلاش بتاع الشخصيه اللي هي fire تشبه phoenix في فالورانت و القدرات في الشراء تكون تحت و كل حاجه تكون في نفس المكان مش لازم انزل تحت أو فوق كل الاسلحه مكان واحد و مش لازم ادوس ريفل ولا كذا ولا كذا لا كلهم دائما all مش لازم ادوس كذا أو كذا و ميكونش مكتوب اصلا بس كل سلاح يعني متنظم في مكانه الصح و كده يعني زي الصوره و المابات تكون افضل و المابات اساسا بتاعة فالورانت عباره عن أماكن في الحقيقه فا لو استخدمت حرفيا كل مابات فالورانت نسخ لصق بالشكل و ال كل حاجه و السلالم و غيره ده مش copy ده مكان حقيقي فعليا بس غير في الاسامي عشان الاسامي اللي هما فالورانت مختاراها فا انت دور  كل ماب bind و غيره ايا كان الماب يعني النسخه بالظبط بس غير الاسم و خليه نفس الشيء و اللي فهيم a or b or a and b and c أو ايا كان و ظبط السبائك خلي ليها صوت و هي بتتزرع أو و هي بتتشال و برضو الفرق ما بين c and a يكون فرق كبير و اماكن اقدر اكمبر فيها و غيره من حاجات او مكان اكروتش فيه محدش يشوفوني و كده بس الاماكن اللي هي صغيره زي المابات اللي موجوده حاليا و مفيهاش a b c دول يبقوا مثلا لل deathmatch أو sniper shooter  و حتي مابات ال team death match أو skirmish نفسها لأنها اماكن حقيقيه اصلااا فا براحتي انسخهم و شفت ناس كتير علي يوتيوب و ريوت بتسيبهم لنها ملهاش حقوق المابات فعليا اصلا و summit و كل المابات حرفيا و خلي بس المودات كلها 
Unrated competitive skirmish team deathmatch deathmatch swiftplay sniper shooter و بس مفيش اي حاجه اضافيه و نفس قوانين فالورانت و مقدرش اب حاجه فيم اعمل أنه ممنوع ابليتيس أو فيه ابليتيس خليهم زي فالورانت و هقولك
Unrated فيه السبائك و قدرات و مابات عملاقه زي فالورانت بس مش رانك 
Competitive نفس الشيء بس رانك
Swiftplay نفس المابات و سبائك و نفس الشيء بس مش رانك و خمس راوندات بس و لو تلاته يبقي تتبدل الdeffenders and attackers
Skirmish بدون قدرات 2v2 ماب صغير يعتبر و فيه ماب فيه سلم و ماب كذا و ماب كذا و هما موجودين في فالورانت انسخهم هما
Skirmish a skirmish b c d e 
و المابات كلها انت تقوله كل حاجه و ينسخ برضو و كده و تقوله خطوه خطوه في المكان كذا هنا خذا هنا كذا و هنا كذا و هنا كذا باب سلم و هنا سلم شكله كذا هنا كذا هنا كذا هنا حيطه هنا كذا توصفله كل ماب تبحث و تعرف كل حاجه حرفيا و طول و عرض كل ماب بالمعني الحرفي و يعتبر زي نسخ لصق و لو هتقولي مش عارف ايه بص انت عليك تقول الكلام ملكش دعوه و اصلا فالورانت ملهمش حقوق ده اصلا و حتي و لو ملكش دعوه حول كلامي الانجليزي و ضيف و صور و غيره و بسسس ده عملك تعمله و انت ساكت و هما فعلا ملهمش حقوق المابات و برضو غير اسمائهم زي bind Sind و كده يعني اعمل كل المابات حرفيا ولا ماب مفقود سيب جيميمناي يفكر خالص و يطلع لي نتيجه حلوه حتى لو بقا يوصل ل 500 ميجا بايت عادي انا مش مهتم اهم حاجه تشتغلحتي و لو للاجهزه الضعيفه و بجوده كويسه يعتبر و شيل اي لاج لاي تلفون حتي لو ضعيف بالذات شيل اي نقطه ضعف تلفوني Infinix smart 8 تزيد لاج أو ايا كان و لو منقدرشش تعمل تلفون بجوده عاليه لكل ده عادي جوده واطيه حلوه او نص و نص بس ميعلقش ابدا و جرب كل سلاح يا جيميمناي و اختبر كل حاجه أنها متعلقش ابدا و ظبط كل حاجه حرفيا و انت اوصف لجيميناي شكل القدرات ازاي و خلي أنه حرفيا ادوس علي القدره و بعدها مثلا الداش يبقي علامه هواء في حته الكروسهير و خلي الداش بتاع zey اطول خليه زي jett في فالورانت و باقيه الاربعه اجنتش اللي بيقلدوا 
Brimstone phoenix sova sage 
يكونوا يعتبر نف سالقظرات و ظبطلهم زرايرهم و عادي لو الموضوع خد وقت طويل او ال ai جيميمناي عمل الموضوع و طول أو عمل quota limit بسرعه عادي عايز افضل نتيجه و اهم حاجه ال ui قوله ازاي يكون شكلها و متكونش ال بدايه علي شكل zey بل ال badge بتاع اللاعب و انسخ شويه accessory من فالورانت و غير عليها زي مثلا حليب ذهبي حليب شوكولاته charm غيره كده يعني و اقدر اروح لكل سلاح و احطله accessory أو برضو اغير ال badge بتاعتي و اقدر احط مثلا جمب اسمي و البيدج علامه ال رانك بتاعي و ضيف برضو اللي هو اسامي كده جمب اسمي زي جيت غيره يعني و في الشوب يعني يكونوا موجودين معظم دول و أسرق بعض ال badges أو جيب بدجس من النت مش عليهم كوبيرايت أو مثلا أنه الوان ابيض اسود احمر اقدر اغير البيدج زي ما عايز بس اشتريه و كده يعني فيه shop لل ar points أما اللي هما
Champion points يكون السكنات بس زي 
Goya skin حاليا هضيف سكنات ل بعدين بعدين و ركز ال ui و الشكل و 
شيل موضوع ال spray خالص شيل اي حاجه ليها علاقه ب سبراي و شيله خالص لانه حاجه غبيه و خلي أنه اقدر اغير من الاعدادات مثلا التحرك بتاعي أسهم ولا مثلا يبقي فيه مربع لو دست فيه اقدر اتحرك ولا حته واحده متتحركش معايا و خلي أنه مثلا لو اقدر اني اخلي الطلق toggle اقدر تسحبه معايا يتحرك مثلا و اخلي سرعته ف بالتحرك قد ايه كله من الاعدادات و كل قدره ليها شكلها في حته ال بتاع ده و لوجين ادوس علي قدره مثلا ال dash اقدر اني مثلا يكون معال سنايبر و أطلق بعدها اروح يمين و ادوس الداش بسرعه فا تتعمل الداش أما الفلاش تظهر كره زرقاء في أيدي اقدر ارميها تنعكس و تضرب و لونها يكون ازرق أما بتاعه الشخصيه اللي زي phoenix للي duelist يكون برتقالي و كده و نفس الالت يعتبر للشخصيات اللي في فالو بس شكل افضل و برضو zey أما اموت يظهرلي قدره ال ult بس و خلي ال ult بتاعه zey 17 ثانيه و شكل الشخصيات يكون حقيقي فشخ بس علي حسب التلفون تكون حقيقيه قد ايه و ركز و انسخ معظم الحاجات من فالورانت و فالورانت مش واحده حقوق ال ui كمان اقدر راخليه الشكل اللي انا عايزه و تنظيم ال panel بتاعة ال owner و أما اول واحد اسمه admin يكون معاه بس كل الشخصيات و السكنات مهما نزلت من سكنات أو شخصيات و ال owner يكون معاه كل ده برضو بس ال
Admin معهوش ال panel
أما ال owner معاه الادمن بانا و معظم الحاجات متخليهاش بالاسم خليها علي شكل و خليه حقيقيه اكتر زي معظم الحاجات و ظبط كل حاجه و الاسعار و غيره و قلل العلاج ل بعض الحاجات و خلي ال 
Goya skin ليه
Finisher خاص
صوت خاص في الطلق صوت كأنه مازيكا و صوت قتل مميز و شكل قتل مميز يكون علي شكل 
مثلث احمر شكله جميل كده زي اللي في صوره من الصور و ظبط كله ف يالتاسكس في جيت هب و ال صور و كل حاجه و السكن زبطه خلي كل حاجه برضو تفاصيل اعلي و كده يعني و السكينه لما اعملها flex مش بيعمل السكينه بس لا أيدي كلها بتتقلب فا ظبط الموضوع ده و زود وقت ل flex بتاع اي سكن 
موضوع ال ping 
أنه في خطر أو ايا كان شيله حاليا و خلي أنه الشخصيه اللي تشبه sova تعمل تراك كويس و ظبط الايقونات بتاعه الشخصيات و كل شخصيه اقدر اظوسعليها و اشوف شكله و كده يعني و علي فكره انت عادي تديني فيديو الشخصيه 2k لو تلفوني ضعيف بس جوه الجيم متكونش نفس الشيء و ضيف icons 2k لكل شخصيه و ظبط كل حاجه زي ما في الصور كده و معظم الوقت اي حاجه تكون زي disktop mode و تكون مريحه للعين و كده يعني و ظبط كل حاجه و خد وقتك و عادي لو اللعبه توصل ل فوق ال 500 ميجا بس تكون افضل نتيجه و كويسه جدا ظبط كل حاجه زي ما قلتلك و من أهم الحاجات أنه السبائك مش بتتحط بالظبط في المكان المسموح ليها بتتحط في مكان تاني خلي في مكان ازرق احط فيه السبائك بس غير كده لا و متخليهوس أنه press e to plant خليه hold to plant
و اي حاجه تانيه لو انا تلفون متحطليش احرف ركز بقا ف يالحته دي و برضو اللي ليهم يقدروا يكونوا قاعدين جمب المكان اللي يتورع فيه السبائك هم ال diffenders و برضو يكون فيه مسافه ما بين الخط الازرق بتاع ال deff و ال attackers و معظم الحاجات زي فالو و نفس المابات بس شويه تغيير في deathmatch و ممكن كمان skirmish 
شويه
بس team deathmatch و غيره من مابات يكون نفس فالو يعتبر
و خلي ممنوع لعب اي competitive مع بوتس و ال unrated في البوتس اسمه standard و اقدر اغير المابات و كده يعني و المابات ليها شكلمن برا 2k كل اي صوره او PNG تكون باعلي جوده بس من جوه علي حسب جهازك و برضو اعمل في الكاريبي اقدر اتفرج علي الماتشس و كل واحد من ال. Defenders او ال attackers عمل ايه و كده و صوت البلانت يوصل لحتت معينه بس يعني لو انا في mid و بتتزرع مثلا b ممكن اسمع سنه شويه أما لو كنت في a بس اشوف انها اتزرعت بس مسمعش و اقدر اسمع صوت طلق أو تحرك ال enemies بس و ظبط كل ده و خل ياللعبه افضل version ليها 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 .و ده التوكن بتاع github و خلى  بالك قوله برضو في ال ui 
Friends يمين و كده و اقدر اشوف اسم الشخص أو اي كان أو مثلا اليوزر بتاعه و ممنوع ال nickname و برضو الرانك بتاعه 
و اقدر اعمل note عليه برضو زي فالورانت فا اعرفه لبعدين
