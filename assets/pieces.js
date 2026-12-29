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

window.PIECES = [
  {
    id: "hero", motion: "Letter-by-letter rise and a curtain reveal",
    title: "First impression",
    short: "The top of your homepage. Visitors decide in a few seconds whether to stay, so it has to say who you are and what to do next.",
    long: [
      "The first screen is the most valuable space on your site. Most visitors never scroll past it, so it carries your name, what you do, where you are and one clear next step.",
      "We shape it around your customers. A barbershop leads with booking, a restaurant with the menu and hours, a contractor with a free estimate."
    ],
    changes: ["Headline and tagline", "Photo, video or no image at all", "The main button and where it goes", "Layout: centered, split or full-screen"],
    demo:
      '<div class="spec spec-hero"><div class="spec-bar"><i></i><i></i><i></i></div>' +
      '<div class="spec-hero-body"><span class="spec-kicker">Sample business</span>' +
      '<strong class="spec-h">Your business name</strong>' +
      '<span class="spec-p">One line on what you do and who you do it for.</span>' +
      '<button type="button" class="spec-btn" data-demo-cta="On your site, this opens your booking page.">Book now</button>' +
      '<small class="spec-note spec-msg" role="status" aria-live="polite"></small></div></div>'
  },
  {
    id: "navigation", motion: "Slide-in with a staggered drop",
    title: "Navigation",
    short: "The menu that gets people where they want to go. On phones it has to work with one thumb.",
    long: [
      "Good navigation is invisible. Customers find hours, prices and the booking button without thinking about it.",
      "Most of your visitors are on a phone, so we design the mobile menu first and keep the most important action one tap away."
    ],
    changes: ["Which pages appear and in what order", "A sticky header that follows the scroll", "A highlighted call-to-action button", "Mobile menu style"],
    demo:
      '<div class="spec spec-nav"><div class="spec-navbar"><b>Logo</b><span>Services</span><span>About</span><span>Contact</span><button type="button" class="nav-cta" data-demo-cta="On your site, this button stays one tap away on every page.">Book now</button></div>' +
      '<small class="spec-note spec-msg" role="status" aria-live="polite"></small>' +
      '<div class="spec-phone"><div class="spec-navbar small"><b>Logo</b><span class="burger"><i></i><i></i><i></i></span></div><div class="spec-lines"><i></i><i></i><i></i></div></div></div>'
  },
  {
    id: "typography", motion: "Scroll-scrubbed scale and letter spacing",
    title: "Typography",
    short: "The fonts and how they are sized. Type carries your personality before anyone reads a word.",
    long: [
      "A heritage barbershop, a taco shop and a law office should not share a font. Type sets the tone of the whole site.",
      "We pair one font with personality for headings with a plain, very readable one for prices, hours and forms."
    ],
    changes: ["Heading font", "Body font", "Size and spacing", "How bold or quiet headings feel"],
    demo:
      '<div class="spec spec-type"><span class="spec-aa">Aa</span><div><strong class="spec-h">Headline font</strong>' +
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
    changes: ["Main and accent colors", "Light or dark background", "Logo placement and size", "Button and link colors"],
    demo: '<div class="spec spec-color"><div class="spec-swatches"></div></div>'
  },
  {
    id: "services", motion: "Pinned horizontal scroll",
    title: "Services and menu",
    short: "What you sell and what it costs. The section customers come back to most.",
    long: [
      "Clear prices and descriptions answer the questions people would otherwise call about.",
      "It can be a simple list, cards with photos, or a full menu with categories. We match how your customers actually choose."
    ],
    changes: ["List, cards or full menu", "Prices shown or 'starting at'", "Photos per item", "Categories and order"],
    demo:
      '<div class="spec spec-services"><div class="spec-card"><span class="spec-thumb"></span><b>Sample service</b><span>From $00</span></div>' +
      '<div class="spec-card"><span class="spec-thumb"></span><b>Sample service</b><span>From $00</span></div>' +
      '<div class="spec-card"><span class="spec-thumb"></span><b>Sample service</b><span>From $00</span></div></div>'
  },
  {
    id: "booking", motion: "3D tilt and a magnetic button",
    title: "Booking and contact",
    short: "The moment a visitor becomes a customer. Booking, ordering or asking for a quote should take less than a minute.",
    long: [
      "This is where the site earns its keep. Every extra field or confusing step loses customers.",
      "We build what fits: a booking calendar with open time slots, a quote form for contractors, or a simple call and directions button."
    ],
    changes: ["Booking calendar, quote form or call button", "Which details you ask for", "Where requests are sent", "Confirmation message"],
    demo:
      '<div class="spec spec-booking"><span class="spec-field">Your name</span><div class="spec-slots">' +
      '<button type="button" class="slot" aria-pressed="false">9:00</button><button type="button" class="slot" aria-pressed="false">10:30</button>' +
      '<button type="button" class="slot" aria-pressed="false">1:00</button><button type="button" class="slot" aria-pressed="false">3:30</button></div>' +
      '<button type="button" class="spec-btn" data-demo-cta="booking">Request time</button>' +
      '<small class="spec-note spec-msg" role="status" aria-live="polite">Demo only. Tap a time, then request it.</small></div>'
  },
  {
    id: "trust", motion: "Typewriter text and a spring pop",
    title: "Reviews and trust",
    short: "Proof that you are real and good at what you do. Reviews, years in business and credentials.",
    long: [
      "People trust other customers more than they trust you. Real reviews placed near the booking button do a lot of the selling.",
      "We only use your real reviews and credentials. We never make any up."
    ],
    changes: ["Which reviews to feature", "Badges: licensed, insured, years in business", "Placement near the booking step", "Photos of your work"],
    demo:
      '<div class="spec spec-trust"><div class="spec-review"><span class="stars"><i>&#9734;</i><i>&#9734;</i><i>&#9734;</i><i>&#9734;</i><i>&#9734;</i></span>' +
      '<span class="spec-p">Your real customer review goes here.</span><b>Customer name</b></div>' +
      '<div class="spec-badges"><span>Licensed</span><span>Insured</span><span>Since 19XX</span></div></div>'
  }
];
