/* One source of truth for the seven website pieces and the six styles.
   index.html and piece.html both render from this file. */

window.STYLES = {
  simple: {
    label: "Simple",
    blurb: "Calm, fast and easy to read. Type and white space do the work.",
    fonts: { display: "Source Serif 4", body: "Source Sans 3" },
    colors: [["Paper", "#FBFAF7"], ["Ink", "#1C1B19"], ["Stone", "#8A8478"], ["Line", "#E4E0D8"], ["Accent", "#2F5D50"]],
    accents: [["Forest", "#2F5D50"], ["Brick", "#A3472F"], ["Navy", "#2B3A55"], ["Ink", "#1C1B19"]]
  },
  vibe: {
    label: "Vibe-coded",
    blurb: "Dark, glowing and techy. The look most AI-built sites land on, done on purpose.",
    fonts: { display: "Space Grotesk", body: "Inter" },
    colors: [["Void", "#07060D"], ["Panel", "#14121F"], ["Violet", "#7C3AED"], ["Cyan", "#22D3EE"], ["Text", "#E9E7F5"]],
    accents: [["Violet", "#7C3AED"], ["Magenta", "#C026D3"], ["Blue", "#2563EB"], ["Teal", "#0F766E"]]
  },
  modern: {
    label: "Modern",
    blurb: "Photo-led and airy. Bold and light type, a handwritten accent and soft color blocks.",
    fonts: { display: "Mulish", body: "Allura script accents" },
    colors: [["Ink", "#191919"], ["Mist", "#CFD7E3"], ["Sage", "#D8DDC9"], ["Blush", "#F1D9D5"], ["Sand", "#EBDFCD"]],
    accents: [["Ink", "#191919"], ["Clay", "#8A4B2F"], ["Olive", "#4B5A2A"], ["Slate", "#2F3E4E"]]
  },
  motion: {
    label: "Motion",
    blurb: "Big type and lots of movement. The site performs as you scroll.",
    fonts: { display: "Anton", body: "DM Sans" },
    colors: [["Night", "#0E0E0E"], ["Bone", "#F2EDE4"], ["Lime", "#C6F432"], ["Flare", "#FF3D7F"], ["Smoke", "#2A2A2A"]],
    accents: [["Lime", "#C6F432"], ["Flare", "#FF3D7F"], ["Cyan", "#22D3EE"], ["Amber", "#FFB020"]]
  },
  playful: {
    label: "Playful",
    blurb: "Bright, bouncy and friendly. Chunky shapes, candy colors and stickers.",
    fonts: { display: "Fredoka", body: "Nunito" },
    colors: [["Cream", "#FFF4DE"], ["Tomato", "#FF5A3C"], ["Sunny", "#FFC83D"], ["Cobalt", "#2D5BFF"], ["Cocoa", "#2B1E16"]],
    accents: [["Tomato", "#D23A22"], ["Cobalt", "#2D5BFF"], ["Grape", "#7B3FE4"], ["Leaf", "#1A7A42"]]
  },
  luxe: {
    label: "Luxe",
    blurb: "Deep green and gold, Art Deco lines and elegant type. Made for salons, spas and fine dining.",
    fonts: { display: "Bodoni Moda", body: "Jost" },
    colors: [["Emerald", "#0F2A22"], ["Forest", "#163A2F"], ["Gold", "#C9A55C"], ["Ivory", "#F4EDE0"], ["Garnet", "#7A2E3A"]],
    accents: [["Gold", "#C9A55C"], ["Champagne", "#E3CFA4"], ["Rose gold", "#C98E7A"], ["Ivory", "#F4EDE0"]]
  }
};

window.STYLE_ORDER = ["simple", "vibe", "modern", "motion", "playful", "luxe"];

/* Palette moods for the Color piece's customize page. */
window.PALETTES = {
  warm: [["Cream", "#FFF3E2"], ["Terracotta", "#C8553D"], ["Mustard", "#E0A526"], ["Rust", "#8C3B22"], ["Cocoa", "#3B2A20"]],
  cool: [["Ice", "#EEF4F8"], ["Sky", "#7FB3D5"], ["Ocean", "#2E6F95"], ["Navy", "#1B2F45"], ["Mint", "#A8DCC8"]],
  earthy: [["Linen", "#F2EDE3"], ["Sage", "#9CAF88"], ["Olive", "#5B6B3A"], ["Clay", "#B07A57"], ["Bark", "#4A3B2E"]],
  bold: [["White", "#FFFFFF"], ["Electric", "#2D5BFF"], ["Hot pink", "#FF2E88"], ["Sun", "#FFD400"], ["Black", "#111111"]]
};

/* Motions anyone can try on a piece's customize page (studio.js plays them). */
window.MOTIONS = [
  ["fade", "Fade up"], ["slide", "Slide in"], ["zoom", "Zoom in"], ["blur", "Blur to sharp"],
  ["flip", "Flip in"], ["bounce", "Bounce"], ["stagger", "One by one"], ["wipe", "Wipe reveal"]
];

/* Each piece's own customize options (piece.html).
   choices: [label, value]. A choice with value "" is the default (or the first one).
   With target, the value is text written into that element of the preview.
   Without target, the value lands on the preview as data-o-<name>, and CSS reacts.
   kind "font" sets the preview's fonts; kind "palette" swaps the color swatches. */
window.PIECES = [
  {
    id: "hero", motion: "Letter-by-letter rise and a curtain reveal",
    title: "First impression",
    short: "The top of your homepage. Visitors decide in a few seconds whether to stay, so it has to say who you are and what to do next.",
    long: [
      "The first screen is the most valuable space on your site. Most visitors never scroll past it, so it carries your name, what you do, where you are and one clear next step.",
      "We shape it around your customers. A barbershop leads with booking, a restaurant with the menu and hours, a contractor with a free estimate."
    ],
    changes: ["Headline and tagline", "Photo, video or no image at all", "The main button and where it goes", "Layout: centered, split or full-screen",
      "A second button, like Call us next to Book now", "Your hours, address or an open-now badge up top", "A short announcement bar for specials or holiday hours"],
    options: [
      { name: "layout", legend: "Layout", choices: [["Style default", ""], ["Centered", "center"], ["Left-aligned", "left"], ["Split with photo", "split"], ["Photo background", "photo"]] },
      { name: "button", legend: "Main button", target: ".spec-hero .spec-btn:not(.spec-btn-alt)", choices: [["Book now", "Book now"], ["Call now", "Call now"], ["Get a free quote", "Get a free quote"], ["See the menu", "See the menu"], ["Order online", "Order online"]] },
      { name: "extra", legend: "Extra up top", choices: [["None", ""], ["Announcement bar", "bar"], ["Open-now badge", "open"], ["Second button", "second"]] }
    ],
    demo:
      '<div class="spec spec-hero"><div class="spec-bar"><i></i><i></i><i></i></div>' +
      '<span class="spec-announce">Special this week: 20% off your first visit</span>' +
      '<div class="spec-hero-body"><span class="spec-photo" aria-hidden="true"></span><span class="spec-kicker">Sample business</span>' +
      '<span class="spec-open">Open now, until 7 PM</span>' +
      '<strong class="spec-h" data-bizname="Your business name">Your business name</strong>' +
      '<span class="spec-p">One line on what you do and who you do it for.</span>' +
      '<button type="button" class="spec-btn" data-open-project="I would like customers to be able to book online.">Book now</button>' +
      '<button type="button" class="spec-btn spec-btn-alt spec-btn2" data-open-project="I would like a call button next to my main button.">Call us</button></div></div>'
  },
  {
    id: "navigation", motion: "Slide-in with a staggered drop",
    title: "Navigation",
    short: "The menu that gets people where they want to go. On phones it has to work with one thumb.",
    long: [
      "Good navigation is invisible. Customers find hours, prices and the booking button without thinking about it.",
      "Most of your visitors are on a phone, so we design the mobile menu first and keep the most important action one tap away."
    ],
    changes: ["Which pages appear and in what order", "A sticky header that follows the scroll", "A highlighted call-to-action button", "Mobile menu style",
      "A tap-to-call phone number in the header", "A bottom tab bar on phones", "Logo size and where it sits"],
    options: [
      { name: "button", legend: "Header button", target: ".nav-cta", choices: [["Book now", "Book now"], ["Call us", "Call us"], ["Get a quote", "Get a quote"], ["Order online", "Order online"]] },
      { name: "mobile", legend: "Phone menu", choices: [["Menu button", ""], ["Bottom tab bar", "tabs"], ["Sticky call button", "call"]] },
      { name: "phone", legend: "Phone number in header", choices: [["Hide", ""], ["Show", "on"]] }
    ],
    demo:
      '<div class="spec spec-nav"><div class="spec-navbar"><b data-logo>Logo</b><span>Services</span><span>About</span><span>Contact</span><small class="nav-phone">(309) 555-0100</small><button type="button" class="nav-cta" data-open-project="I would like customers to be able to book online.">Book now</button></div>' +
      '<div class="spec-phone"><div class="spec-navbar small"><b data-logo>Logo</b><span class="burger"><i></i><i></i><i></i></span></div><div class="spec-lines"><i></i><i></i><i></i></div>' +
      '<div class="spec-tabbar" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span class="spec-callbar" aria-hidden="true">Call now</span></div></div>'
  },
  {
    id: "typography", motion: "Scroll-scrubbed scale and letter spacing",
    title: "Typography",
    short: "The fonts and how they are sized. Type carries your personality before anyone reads a word.",
    long: [
      "A heritage barbershop, a taco shop and a law office should not share a font. Type sets the tone of the whole site.",
      "We pair one font with personality for headings with a plain, very readable one for prices, hours and forms."
    ],
    changes: ["Heading font", "Body font", "Size and spacing", "How bold or quiet headings feel",
      "A handwritten or script accent for one word", "Text size that stays easy to read for older customers", "Matching the lettering on your sign or menu"],
    options: [
      { name: "fonts", legend: "Font pairing", kind: "font", choices: [["Style default", ""], ["Classic", "Source Serif 4|Source Sans 3"], ["Clean", "Mulish|Mulish"], ["Techy", "Space Grotesk|Inter"], ["Poster", "Anton|DM Sans"], ["Friendly", "Fredoka|Nunito"], ["Elegant", "Bodoni Moda|Jost"]] },
      { name: "size", legend: "Heading size", choices: [["Quiet", "quiet"], ["Balanced", ""], ["Loud", "loud"]] },
      { name: "script", legend: "Script accent", choices: [["None", ""], ["Add one", "on"]] }
    ],
    demo:
      '<div class="spec spec-type"><span class="spec-aa">Aa</span><div><span class="spec-script">Fresh daily</span><strong class="spec-h">Headline font</strong>' +
      '<span class="spec-p">Body text stays plain and easy to read, even at small sizes on a phone.</span>' +
      '<span class="spec-fonts"><span data-font="display"></span> + <span data-font="body"></span></span></div></div>'
  },
  {
    id: "color", motion: "Scroll-driven color shift and wipe-up swatches",
    title: "Color and brand",
    short: "Your palette and logo. Color is how people recognize you before they read your name.",
    long: [
      "We build a small palette from your brand, your space or your signage. That means one or two main colors, neutrals and one accent for buttons.",
      "Every color pair is checked so text stays readable for everyone, including people with low vision."
    ],
    changes: ["Main and accent colors", "Light or dark background", "Logo placement and size", "Button and link colors",
      "A palette pulled from a photo of your shop", "Seasonal colors for holidays", "A dark mode visitors can switch on"],
    options: [
      { name: "palette", legend: "Palette mood", kind: "palette", choices: [["Style palette", ""], ["Warm", "warm"], ["Cool", "cool"], ["Earthy", "earthy"], ["Bold", "bold"]] },
      { name: "bg", legend: "Background", choices: [["Style default", ""], ["Light", "light"], ["Dark", "dark"], ["Tinted", "tint"]] },
      { name: "mode", legend: "Dark mode switch", choices: [["Hide", ""], ["Show", "on"]] }
    ],
    demo: '<div class="spec spec-color"><button type="button" class="spec-mode" aria-pressed="false">Dark mode</button><div class="spec-swatches"></div></div>'
  },
  {
    id: "services", motion: "Pinned horizontal scroll",
    title: "Services and menu",
    short: "What you sell and what it costs. The section customers come back to most.",
    long: [
      "Clear prices and descriptions answer the questions people would otherwise call about.",
      "It can be a simple list, cards with photos, or a full menu with categories. We match how your customers actually choose."
    ],
    changes: ["List, cards or full menu", "Prices shown or 'starting at'", "Photos per item", "Categories and order",
      "Labels like Popular, New or Spicy", "How long each service takes", "Add-ons and package deals"],
    options: [
      { name: "layout", legend: "Layout", choices: [["Cards", ""], ["List", "list"], ["Menu board", "menu"]] },
      { name: "price", legend: "Prices", target: ".spec-card > span:last-child", choices: [["Starting at", "From $00"], ["Exact", "$00"], ["Ask for a quote", "Ask for a quote"], ["Hidden", ""]] },
      { name: "tag", legend: "Label on a service", target: ".spec-tag", choices: [["None", ""], ["Popular", "Popular"], ["New", "New"], ["Best value", "Best value"]] }
    ],
    demo:
      '<div class="spec spec-services"><div class="spec-card"><span class="spec-tag"></span><span class="spec-thumb"></span><b>Sample service</b><span>From $00</span></div>' +
      '<div class="spec-card"><span class="spec-thumb"></span><b>Sample service</b><span>From $00</span></div>' +
      '<div class="spec-card"><span class="spec-thumb"></span><b>Sample service</b><span>From $00</span></div></div>'
  },
  {
    id: "booking", motion: "3D tilt and a magnetic button",
    title: "Booking and contact",
    short: "The moment a visitor becomes a customer. Booking, ordering or asking for a quote should take less than a minute.",
    long: [
      "This is where the site earns its keep. Every extra field or confusing step loses customers.",
      "We build what fits: a booking calendar with open time slots, a quote form for contractors, or a simple call and directions button.",
      "Have a website you love? Send us the link when you start a project, and we will use it as a reference for yours."
    ],
    changes: ["Booking calendar, quote form or call button", "Which details you ask for", "Where requests are sent", "Confirmation message",
      "A spot for customers to share a reference link or photo", "Reminders by text or email", "Deposits or no-show rules"],
    options: [
      { name: "type", legend: "Booking type", choices: [["Time slots", ""], ["Quote request", "quote"], ["Call and directions", "call"]] },
      { name: "ref", legend: "Photo or link field", choices: [["Hide", ""], ["Show", "on"]] },
      { name: "confirm", legend: "After they book", target: ".spec-confirm", choices: [["Thank-you message", "Then: a thank-you message on screen"], ["Text reminder", "Then: a text reminder the day before"], ["Email confirmation", "Then: an email confirmation right away"]] }
    ],
    demo:
      '<div class="spec spec-booking"><span class="spec-field">Your name</span>' +
      '<span class="spec-field bk-q">What do you need?</span>' +
      '<span class="spec-field bk-ref">Photo or link of what you want (optional)</span>' +
      '<div class="spec-slots bk-s">' +
      '<button type="button" class="slot" aria-pressed="false">9:00</button><button type="button" class="slot" aria-pressed="false">10:30</button>' +
      '<button type="button" class="slot" aria-pressed="false">1:00</button><button type="button" class="slot" aria-pressed="false">3:30</button></div>' +
      '<button type="button" class="spec-btn bk-s" data-demo-cta="booking">Request time</button>' +
      '<button type="button" class="spec-btn bk-q" data-open-project="I would like a quote request form on my site.">Send request</button>' +
      '<div class="spec-callrow bk-c"><button type="button" class="spec-btn" data-open-project="I would like call and directions buttons on my site.">Call now</button>' +
      '<button type="button" class="spec-btn spec-btn-alt" data-open-project="I would like call and directions buttons on my site.">Get directions</button></div>' +
      '<small class="spec-note spec-msg bk-s" role="status" aria-live="polite">Demo only. Tap a time, then request it.</small><small class="spec-confirm"></small></div>'
  },
  {
    id: "trust", motion: "Typewriter text and a spring pop",
    title: "Reviews and trust",
    short: "Proof that you are real and good at what you do. Reviews, years in business and credentials.",
    long: [
      "People trust other customers more than they trust you. Real reviews placed near the booking button do a lot of the selling.",
      "We only use your real reviews and credentials. We never make any up."
    ],
    changes: ["Which reviews to feature", "Badges: licensed, insured, years in business", "Placement near the booking step", "Photos of your work",
      "Before and after photos", "Awards, press and community work", "A live link to your Google reviews"],
    options: [
      { name: "layout", legend: "Layout", choices: [["Review card", ""], ["Rating summary", "summary"], ["Badges only", "badges"]] },
      { name: "source", legend: "Review source", target: ".spec-src", choices: [["Google", "From Google reviews"], ["Yelp", "From Yelp"], ["Facebook", "From Facebook"], ["Your own site", "Collected on your site"]] },
      { name: "photos", legend: "Work photos", choices: [["None", ""], ["Before and after", "ba"], ["Photo strip", "strip"]] }
    ],
    demo:
      '<div class="spec spec-trust"><div class="spec-review"><span class="stars"><i>&#9734;</i><i>&#9734;</i><i>&#9734;</i><i>&#9734;</i><i>&#9734;</i></span>' +
      '<span class="spec-p">Your real customer review goes here.</span><b>Customer name</b><small class="spec-src">From Google reviews</small></div>' +
      '<div class="spec-summary"><strong>0.0</strong><span class="spec-summary-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span class="spec-p">Your average from 00 real reviews</span></div>' +
      '<div class="spec-badges"><span>Licensed</span><span>Insured</span><span>Since 19XX</span></div>' +
      '<div class="spec-ba"><span>Before</span><span>After</span></div><div class="spec-strip" aria-hidden="true"><i></i><i></i><i></i></div></div>'
  }
];
