// Every image here is a real result of the Fast pipeline (media/ is built by tools/build_media.py).
// area: [x, y, w, h] in % of the photo, for recipes that were run on a selected area. x: where the before/after divider rests, in %. wide: two columns.
const RECIPES = [
  { id: "sweater", cat: "Outfits", t: "Wear this sweater", p: "Replace the woman's striped shirt with the sweater from image 2.", b: "woman", a: "woman_sweater", ref: "sweater", wide: 1, pos: "72% 60%" },
  { id: "denim", cat: "Outfits", t: "Borrow a jacket", p: "Dress the man in the light blue denim jacket from image 2, worn open over his white t-shirt.", b: "man", a: "man_denim", ref: "denim", pos: "50% 70%" },
  { id: "gold", cat: "Light", t: "Golden hour", p: "Relight the scene with warm golden sunset light coming from the left.", b: "man", a: "man_gold", pos: "50% 40%" },
  { id: "chair", x: 12, cat: "Products", t: "See furniture at home", p: "Replace the wooden coffee table with the green armchair from image 2.", b: "room", a: "room_chair", ref: "armchair", wide: 1, pos: "20% 80%" },
  { id: "logojacket", cat: "Logos", t: "Logo on a jacket", p: "Print the logo from image 2, exactly as it looks, on the chest of the white jacket.", b: "coffee", a: "coffee_logo", ref: "logo", area: [46, 46, 32, 44], wide: 1, pos: "74% 80%" },
  { id: "braces", cat: "Clean up", t: "Remove braces", p: "Remove the braces from her teeth.", b: "braces", a: "braces_off", pos: "44% 38%" },
  { id: "leather", cat: "Outfits", t: "Change the material", p: "Change the blue denim jacket to a black leather jacket.", b: "hoodie", a: "hoodie_leather", pos: "50% 60%" },
  { id: "snow", cat: "Light", t: "Make it winter", p: "Change the season to winter with snow on the ground and buildings.", b: "woman", a: "woman_snow", wide: 1, pos: "50% 60%" },
  { id: "bottle", cat: "Products", t: "Product in hand", p: "Replace the coffee cup in the woman's hand with the pink serum bottle from image 2.", b: "coffee", a: "coffee_bottle", ref: "bottle", wide: 1, pos: "74% 80%" },
  { id: "red", cat: "Outfits", t: "Recolour a dress", p: "Change the woman's black dress to a red dress.", b: "couple", a: "couple_red", pos: "40% 70%" },
  { id: "sign", cat: "Logos", t: "Brand a shop window", p: "Replace the red For Rent sign with a white sign that shows the logo from image 2.", b: "sign", a: "sign_logo", ref: "logo", wide: 1, pos: "40% 50%" },
  { id: "sofa", cat: "Products", t: "Try a new colour", p: "Change the gray sofa to a deep emerald green velvet sofa.", b: "room", a: "room_green", wide: 1, pos: "50% 80%" },
  { id: "sky", cat: "Light", t: "Fix a grey sky", p: "Replace the gray sky with a clear blue sky.", b: "paris", a: "paris_blue", pos: "50% 30%" },
  { id: "person", cat: "Clean up", t: "Remove a person", p: "Remove the man sitting on the right.", b: "group", a: "group_two", wide: 1, pos: "60% 50%" },
  { id: "orange", x: 5, cat: "Outfits", t: "Dress one person in a group", p: "Replace the brown coat of the man on the left with the orange puffer jacket from image 2.", b: "group", a: "group_orange", ref: "orange", area: [0, 0, 33.5, 100], wide: 1, pos: "0% 50%" },
  { id: "glare", cat: "Clean up", t: "Clear the glare", p: "Remove the reflections from the glasses so the eye is clearly visible.", b: "glasses", a: "glasses_clear", wide: 1, pos: "40% 50%" },
  { id: "cone", cat: "Clean up", t: "Tidy the background", p: "Remove the orange traffic cone on the right and the woman in the background behind the man.", b: "phone", a: "phone_clean", pos: "60% 60%" },
  { id: "tee", cat: "Logos", t: "Print on a t-shirt", p: "Print the logo from image 2, exactly as it looks, large on the chest of the white t-shirt.", b: "man", a: "man_tee", ref: "logo", area: [12, 60, 85, 40], pos: "50% 100%" },
  { id: "car", x: 20, cat: "Logos", t: "Sticker on a car", p: "Add a large white square sticker with the logo from image 2, exactly as it looks, in the middle of the front door of the car.", b: "car", a: "car_logo", ref: "logo", area: [22, 38, 34, 40], wide: 1, pos: "35% 60%" },
  { id: "box", cat: "Clean up", t: "Clear a flat lay", p: "Remove the patterned box in the top right corner and fill the area with the same beige surface.", b: "serum", a: "serum_clean", wide: 1, pos: "90% 20%" },
];
const SAMPLES = { woman: "Woman in a square", man: "Portrait", room: "Living room", coffee: "Street portrait", group: "Three friends", hoodie: "Man in a hoodie", lead: "Woman on a street", car: "Car", woman_small: "Woman with glasses" };
// Face sliders, -100..100 on the page. lo / hi: the LivePortrait value at each end (names as in facialedit/worker/edits.py);
// no lo = the slider starts at 0. rel: added to how open the eyes or lips already are. tools/build_sliders.py uses the same numbers.
const SLIDERS = [
  ["Mouth", [
    { k: "smile", t: "Smile", lo: -.3, hi: 1.3, a: "Less", b: "More" },
    { k: "lip3", t: "Jaw", lo: -90, hi: 120, a: "Pressed", b: "Dropped" },
    { k: "lip_open", t: "Part the lips", hi: .5, rel: "lip0", a: "As is", b: "Open" },
    { k: "lip2", t: "Grin", hi: 15, a: "None", b: "Teeth" },
    { k: "lip0", t: "Pout", lo: -.09, hi: .09, a: "Flat", b: "Pout" },
    { k: "lip1", t: "Mouth width", lo: 15, hi: -20, a: "Narrow", b: "Wide" }]],
  ["Eyes", [
    { k: "eye_x", t: "Look sideways", lo: -24, hi: 24, a: "Left", b: "Right" },
    { k: "eye_y", t: "Look up or down", lo: -40, hi: 40, a: "Down", b: "Up" },
    { k: "eye_open", t: "Eyelids", lo: -1, hi: .2, rel: "eye0", a: "Closed", b: "Wide" },
    { k: "wink", t: "Wink", hi: 30, a: "None", b: "Full" },
    { k: "eyebrow", t: "Eyebrows", lo: -25, hi: 25, a: "Frown", b: "Raised" }]],
  ["Head", [
    { k: "yaw", t: "Turn", lo: 25, hi: -25, a: "Left", b: "Right" },
    { k: "pitch", t: "Nod", lo: 15, hi: -15, a: "Down", b: "Up" },
    { k: "roll", t: "Tilt", lo: -15, hi: 15, a: "Left", b: "Right" }]],
];
// Starting points: they only set the sliders. shot: saved picture for the sample when several sliders move at once.
const LOOKS = [
  ["Smile", { smile: 62 }], ["Serious", { smile: -100 }], ["Surprised", { lip_open: 90, eyebrow: 56, eye_open: 40 }, "p_surprised"], ["Frown", { eyebrow: -72 }],
  ["Wink", { wink: 67 }], ["Eyes closed", { eye_open: -100 }],
];
const TIPS = [
  { t: "Select the area for anything small", d: "Logos and lettering come out sharper when you paint over the spot first. The editor then works on that area alone.", bad: ["tip_logo_bad", "Whole photo"], good: ["tip_logo_good", "Area selected"] },
  { t: "More than one person? Select one", d: "Without a selection, the jacket spread to the person next to him. With his side selected, only he changes.", bad: ["tip_group_bad", "No selection"], good: ["tip_group_good", "His side selected"] },
  { t: "Make big changes one at a time", d: "A new jacket and a logo in one request reframed the portrait. Jacket first, logo second kept his face and pose.", bad: ["tip_two_bad", "Both at once"], good: ["tip_two_good", "Two edits"] },
  { t: "Use a clean reference, then try again", d: "The shirt photo had hair across it, and some of it was printed on the fabric. Asking for clean fabric and trying another version fixed it.", bad: ["tip_ref_bad", "First try"], good: ["tip_ref_good", "Reworded, new version"] },
];

// ---------- the editor's functions: three groups, each function with its own advice, example prompts and real results ----------
// Demos below are real Fast results too (spotedit/demos/20261215_promo_video, 20261216_function_demos). nocard: not on the landing grid.
const KEEP_HER = " Keep her face, pose and everything else exactly as it is.";
RECIPES.push(
  { id: "f_plant", nocard: 1, t: "Add a plant", p: "Add one tall green monstera plant in a white ceramic pot on the floor to the left of the sofa. Only one plant.", b: "room", a: "room_plant" },
  { id: "f_carblue", nocard: 1, t: "Repaint a car", p: "Change the colour of the car to bright metallic blue. Keep the windows, wheels, lights and the background exactly as they are.", b: "car", a: "car_blue" },
  { id: "f_paris", nocard: 1, t: "Paris, from a photo", p: "Replace the background with the place from image 2. Keep her exactly as she is: same pose, same size, same place in the picture.", b: "lead", a: "lead_b_paris", ref: "paris" },
  { id: "f_kyoto", nocard: 1, t: "Kyoto, from a photo", p: "Replace the background with the place from image 2. Keep her exactly as she is: same pose, same size, same place in the picture.", b: "lead", a: "lead_b_kyoto", ref: "kyoto" },
  { id: "f_neon", nocard: 1, t: "Neon wall", p: "Replace the background with a dark brick wall with a big glowing pink neon sign that says \"OPEN\" above her head.", b: "lead", a: "lead_n_base" },
  { id: "f_tlove", nocard: 1, t: "Change shirt text", p: "Change the text \"HELLO\" on her t-shirt to \"LOVE\", same bold black letters.", b: "lead_t_base", a: "lead_t_love" },
  { id: "f_nsale", nocard: 1, t: "Change a neon sign", p: "Change the neon sign to say \"SALE\" in glowing yellow neon letters.", b: "lead_n_base", a: "lead_n_sale" },
  { id: "f_leather", nocard: 1, t: "Leather jacket", p: "Dress her in the black leather jacket from image 2, replacing her white t-shirt." + KEEP_HER, b: "lead", a: "lead_o_leather", ref: "leather" },
  { id: "f_rain", nocard: 1, t: "Raincoat", p: "Dress her in the yellow raincoat from image 2, replacing her white t-shirt." + KEEP_HER, b: "lead", a: "lead_o_rain", ref: "rain" },
  { id: "f_tweed", nocard: 1, t: "Tweed jacket", p: "Dress her in the pink tweed jacket from image 2, replacing her white t-shirt." + KEEP_HER, b: "lead", a: "lead_o_tweed", ref: "tweed" },
  { id: "f_linen", nocard: 1, t: "Summer dress", p: "Dress her in a flowing white linen summer dress.", b: "day_x0", a: "day_o2" },
  { id: "f_satin", nocard: 1, t: "Evening dress", p: "Dress her in an elegant black satin evening dress with thin straps.", b: "day_x0", a: "day_o1" },
  { id: "f_bag", nocard: 1, t: "Add a handbag", p: "Add one small red leather handbag on a thin gold chain strap over her shoulder, hanging at her hip. Only one bag.", b: "day_a2", a: "day_a3" },
  { id: "f_scarf", nocard: 1, t: "Silk scarf", p: "Tie a silk scarf with a colorful pattern around her neck." + KEEP_HER, b: "lead", a: "lead_a_scarf" },
  { id: "f_pink", nocard: 1, t: "Pastel pink", p: "Change her hair color to pastel pink." + KEEP_HER, b: "lead", a: "lead_h_pink" },
  { id: "f_blue", nocard: 1, t: "Electric blue", p: "Change her hair color to electric blue." + KEEP_HER, b: "lead", a: "lead_h_blue" },
  { id: "f_platinum", nocard: 1, t: "Platinum blonde", p: "Change her hair color to platinum blonde." + KEEP_HER, b: "lead", a: "lead_h_platinum" },
  { id: "f_grouphair", nocard: 1, t: "One person in a group", p: "Change only the hair colour of the woman in the middle, the one in the cream sweater and long black coat, to copper red. Keep the two men, her face and everything else exactly as it is.", b: "group", a: "group_hair" },
  { id: "f_curls", nocard: 1, t: "Big curls", p: "Give her big voluminous natural curly hair." + KEEP_HER, b: "lead", a: "lead_hs_curls" },
  { id: "f_bob", nocard: 1, t: "Sleek bob", p: "Give her a sleek chin-length black bob haircut with straight bangs." + KEEP_HER, b: "lead", a: "lead_hs_bob" },
  { id: "f_braids", nocard: 1, t: "Box braids", p: "Give her long box braids." + KEEP_HER, b: "lead", a: "lead_hs_braids" },
  { id: "f_pixie", nocard: 1, t: "Pixie cut", p: "Give her a short platinum pixie cut." + KEEP_HER, b: "lead", a: "lead_hs_pixie" },
  { id: "f_sun", nocard: 1, t: "Sunglasses", p: "Give her black cat-eye sunglasses. Keep everything else exactly as it is.", b: "lead", a: "lead_a_sun" },
  { id: "f_round", nocard: 1, t: "Round glasses", p: "Give her round gold-rimmed glasses. Keep everything else exactly as it is.", b: "lead", a: "lead_a_round" },
  { id: "f_beret", nocard: 1, t: "Beret", p: "Put a red wool beret on her head." + KEEP_HER, b: "lead", a: "lead_a_beret" },
  { id: "f_cowboy", nocard: 1, t: "Cowboy hat", p: "Put a tan cowboy hat on her head." + KEEP_HER, b: "lead", a: "lead_a_cowboy" },
  { id: "f_makeup", nocard: 1, t: "Lipstick & eyeliner", p: "Add rosy pink lipstick and subtle black winged eyeliner. Keep her smile, her skin, her face, her glasses and everything else exactly as it is.", b: "woman_small", a: "woman_makeup" },
);
// ref: "off" (no reference slot), "opt" (optional), "need" (the function is about the reference); area: false = no area tool
// tip: how to ask; ex: example prompts (a click puts one in the box); demo: recipe ids, shown as before / after examples
const FUNCS = {
  photo: { t: "Photo", list: [
    { id: "remove", t: "Remove", d: "Take out people, objects, text, reflections or clutter. The space is filled to match the rest of the photo.", ref: "off",
      tip: "Say what to remove and where it is, such as “the man sitting on the right”. For one small thing, select its area.",
      ex: ["Remove the man sitting on the right.", "Remove the orange traffic cone and the woman in the background.", "Remove the reflections from the glasses so the eyes are clearly visible.", "Remove the braces from her teeth."],
      demo: ["person", "cone", "glare", "braces", "box"] },
    { id: "add", t: "Add", d: "Put something new into the photo: an object, a plant, a sign, a sticker or a logo.", ref: "opt",
      tip: "Say what to add, where, and how big. For a specific product or logo, add its picture as image 2.",
      ex: ["Add one tall green monstera plant in a white ceramic pot on the floor to the left of the sofa. Only one plant.", "Add a large white square sticker with the logo from image 2 in the middle of the car door.", "Add a small wooden bench on the left side of the path."],
      demo: ["f_plant", "car"] },
    { id: "replace", t: "Replace", d: "Swap one thing for another, described in words or shown in a reference picture.", ref: "opt",
      tip: "Name the old thing and the new one: “Replace the coffee table with the armchair from image 2.”",
      ex: ["Replace the wooden coffee table with the green armchair from image 2.", "Replace the coffee cup in her hand with the pink serum bottle from image 2.", "Replace the gray sky with a clear blue sky."],
      demo: ["chair", "bottle", "sky"] },
    { id: "colour", t: "Colour", d: "Change the colour or material of one thing. Its shape, folds and light stay.", ref: "off",
      tip: "Name the thing and the new colour or material: “Change the gray sofa to emerald green velvet.”",
      ex: ["Change the gray sofa to a deep emerald green velvet sofa.", "Change the colour of the car to bright metallic blue. Keep the windows, wheels and the background exactly as they are.", "Make the wooden floor light oak."],
      demo: ["f_carblue", "sofa"] },
    { id: "relight", t: "Relight", d: "Change the light, the time of day, the season or the weather of the whole photo.", ref: "off", area: false,
      tip: "Describe the light and where it comes from: “warm golden sunset light from the left”.",
      ex: ["Relight the scene with warm golden sunset light coming from the left.", "Change the season to winter with snow on the ground and buildings.", "Make it a rainy evening with wet streets and glowing shop lights."],
      demo: ["gold", "snow"] },
    { id: "background", t: "Background", d: "Put the person somewhere else. Describe the place, or show it in a photo (image 2). The person stays as they are.", ref: "opt", area: false,
      tip: "Add “Keep her exactly as she is: same pose, same size” so the person doesn’t move.",
      ex: ["Replace the background with the place from image 2. Keep her exactly as she is: same pose, same size, same place in the picture.", "Replace the background with a sunny tropical beach with turquoise sea and palm trees. Keep him exactly as he is.", "Replace the background with a dark brick wall with a glowing pink neon sign that says \"OPEN\"."],
      demo: ["f_paris", "f_kyoto", "f_neon"] },
    { id: "text", t: "Text & logos", d: "Change the words on signs, shirts and packaging, or put a logo on them.", ref: "opt",
      tip: "Put the new words in quotes and name the old words to remove, or bits of them can stay. Short words come out best. For a logo, add it as image 2 and select where it goes.",
      ex: ["Change the text \"HELLO\" on her t-shirt to \"LOVE\", same bold black letters.", "Change the neon sign to say \"SALE\" in glowing yellow neon letters.", "Replace all the text on the red sign with the single word \"SOLD\" in big white capital letters. Remove the words FOR RENT and TELEFON completely.", "Replace the red For Rent sign with a white sign that shows the logo from image 2."],
      demo: ["f_tlove", "f_nsale", "sign"] },
    { id: "custom", t: "Custom", custom: true, ref: "opt", d: "Anything else: write your own request.", ex: [], demo: [],
      ph: "Describe your edit in detail: what to change, where it is in the photo, how it should look, and what must stay the same.",
      tip: "The more precise, the better: name the thing and where it is, describe the result, and say what must not change." },
  ] },
  clothes: { t: "Clothes", list: [
    { id: "tryon", t: "Try on", d: "Dress someone in clothes from a product photo or any other picture. Add the clothes as image 2.", ref: "need",
      tip: "Say which piece from image 2 and what it replaces: “the leather jacket from image 2, replacing her white t-shirt”.",
      ex: ["Dress her in the black leather jacket from image 2, replacing her white t-shirt." + KEEP_HER, "Replace the woman's striped shirt with the sweater from image 2.", "Dress the man in the light blue denim jacket from image 2, worn open over his white t-shirt."],
      demo: ["f_leather", "sweater", "denim", "f_rain", "f_tweed"] },
    { id: "outfit", t: "New outfit", d: "Describe an outfit and the person wears it: dresses, suits, sportswear, costumes.", ref: "off",
      tip: "Describe the cut, the fabric and the colour: “a flowing white linen summer dress”.",
      ex: ["Dress her in a flowing white linen summer dress.", "Dress her in an elegant black satin evening dress with thin straps.", "Dress him in a tailored navy suit with a white shirt and no tie."],
      demo: ["f_linen", "f_satin"] },
    { id: "recolour", t: "Colour & fabric", d: "Same clothes, another colour or material: denim to leather, black to red.", ref: "off",
      tip: "Name the piece and the new colour or fabric. Add “plain, no print” if you want no pattern.",
      ex: ["Change the blue denim jacket to a black leather jacket.", "Change the woman's black dress to a red dress.", "Change her t-shirt to a plain bright yellow t-shirt with no print."],
      demo: ["leather", "red"] },
    { id: "group", t: "One person in a group", d: "Change the clothes of one person only. Say who it is by where they stand and what they wear, and select their side.", ref: "opt",
      tip: "Describe the person precisely and say who must stay the same. Selecting their side of the photo helps most.",
      ex: ["Replace the brown coat of the man on the left with the orange puffer jacket from image 2.", "Change the long black coat of the woman in the middle to a camel wool coat. Keep the two men exactly as they are."],
      demo: ["orange"] },
    { id: "print", t: "Logos & prints", d: "Put a logo, a print or a pattern on clothes.", ref: "opt",
      tip: "Add the logo as image 2 and select the spot on the clothes for crisp edges.",
      ex: ["Print the logo from image 2, exactly as it looks, large on the chest of the white t-shirt.", "Print the logo from image 2, exactly as it looks, on the chest of the white jacket.", "Change her white t-shirt to a t-shirt with thin navy blue stripes."],
      demo: ["tee", "logojacket"] },
    { id: "extras", t: "Bags & accessories", d: "Add a bag, a belt, a scarf or jewellery to an outfit.", ref: "opt",
      tip: "Say what, where it sits and how many: “one small red handbag over her shoulder. Only one bag.”",
      ex: ["Add one small red leather handbag on a thin gold chain strap over her shoulder, hanging at her hip. Only one bag.", "Tie a silk scarf with a colorful pattern around her neck.", "Add a brown leather belt with a gold buckle."],
      demo: ["f_bag", "f_scarf"] },
    { id: "custom", t: "Custom", custom: true, ref: "opt", d: "Anything else: write your own request.", ex: [], demo: [],
      ph: "Describe your edit in detail: what to change, where it is in the photo, how it should look, and what must stay the same.",
      tip: "The more precise, the better: name the thing and where it is, describe the result, and say what must not change." },
  ] },
  face: { t: "Face", list: [
    { id: "expression", t: "Expression", d: "Fourteen sliders for the mouth, eyes and head, with a live preview.", sliders: true },
    { id: "haircolor", t: "Hair colour", d: "Any colour, from natural shades to pastels and rainbows. Only the hair changes.", ref: "off",
      tip: "Name the colour and add “keep her face and everything else exactly as it is”. In a group, say exactly who.",
      ex: ["Change her hair color to pastel pink." + KEEP_HER, "Change his hair to natural dark brown, almost black. Keep his face and everything else exactly as it is.",
           "Change only the hair colour of the woman in the middle, the one in the cream sweater and long black coat, to copper red. Keep the two men, her face and everything else exactly as it is."],
      demo: ["f_pink", "f_grouphair", "f_blue", "f_platinum"] },
    { id: "hairstyle", t: "Hairstyle", d: "Curls, braids, a bob, a pixie cut, a ponytail: try a new cut before the salon.", ref: "opt",
      tip: "Describe length, texture and colour together: “a sleek chin-length black bob with straight bangs”.",
      ex: ["Give her big voluminous natural curly hair." + KEEP_HER, "Give her a sleek chin-length black bob haircut with straight bangs." + KEEP_HER,
           "Give the man on the right, in the beige sweater and dark scarf, a short buzz cut. Keep the other two people and everything else exactly as it is."],
      demo: ["f_curls", "f_bob", "f_braids", "f_pixie"] },
    { id: "decor", t: "Glasses, hats & makeup", d: "Sunglasses, glasses, hats, earrings, headphones and makeup.", ref: "opt",
      tip: "Say what and its style; for makeup, name each part: lipstick, blush, eyeliner.",
      ex: ["Give her black cat-eye sunglasses. Keep everything else exactly as it is.", "Add rosy pink lipstick and subtle black winged eyeliner. Keep her smile, her skin, her face, her glasses and everything else exactly as it is.",
           "Put round gold-rimmed glasses on the man on the left, the one in the grey coat and plaid scarf. Keep the other two people exactly as they are."],
      demo: ["f_sun", "f_makeup", "f_round", "f_beret", "f_cowboy"] },
    { id: "custom", t: "Custom", custom: true, ref: "opt", d: "Anything else: write your own request.", ex: [], demo: [],
      ph: "Describe your edit in detail: what to change, where it is in the photo, how it should look, and what must stay the same.",
      tip: "The more precise, the better: name the thing and where it is, describe the result, and say what must not change." },
  ] },
};
// what each group offers as a quick start on the empty editor
const GROUP_SAMPLES = { photo: ["room", "coffee", "group", "car"], clothes: ["lead", "woman", "man", "hoodie", "group"], face: ["lead", "woman_small", "group", "man"] };

// Credits per finished edit by the photo's size (megapixels = width x height / 1e6); the gateway's SF_CREDIT_TIERS must match.
const CREDIT_TIERS = [[4, 10], [12, 15], [24, 20], [60, 25]];
const creditsFor = (w, h) => { const mp = w * h / 1e6; return (CREDIT_TIERS.find(([top]) => mp <= top) || CREDIT_TIERS[CREDIT_TIERS.length - 1])[1]; };
// nanopocket.ai launch price (lib/spotedit2.ts): until Dec 24, 11:59 pm PT a finished edit is charged 30% less. The page still
// reserves creditsFor() (the gateway's own price); the site charges chargeFor() when it settles and gives the rest back.
const LAUNCH_OFF = 30, LAUNCH_ENDS_AT = Date.parse("2026-12-25T07:59:59Z");
const launchOn = () => Date.now() <= LAUNCH_ENDS_AT;
const chargeFor = (w, h) => { const c = creditsFor(w, h); return launchOn() ? Math.round(c * (100 - LAUNCH_OFF) / 100) : c; };
