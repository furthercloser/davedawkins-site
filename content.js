/*
  ALL THE WORDS, IMAGES, AND COLOURS ON THE SITE LIVE IN THIS FILE.
  Edit here (or ask an AI to edit here). You should not need to touch the other files
  to change copy, add a partner, swap an image, or try a new colour combo.

  STATEMENT WORDS
    [word](role:strategy)  -> hovering lights up every partner tagged "strategy"
    [word](egg:dave)       -> hovering triggers the easter egg named "dave" (see `eggs`)
    [name](project:rithm)  -> a live partner name (see `partners`)

  IMAGES AND OBJECTS
    src    path to a file in the images/ folder (jpg, png, gif, svg all work).
           Leave "" to show a placeholder.
    frames use this instead of `src` to have several images take turns in the same spot,
           like a GIF:  frames: ["images/a.jpg", "images/b.jpg"]
           every  seconds each image stays up (2.8 if left out).
           fade   false makes them switch instantly instead of dissolving.
           Images are cropped to fill the shape, so mixed sizes are fine.
    x, y   where the top-left corner sits on the board, in pixels, measured from the
           middle of the screen. Negative x = left, negative y = up.
           The text block covers roughly x -330 to 330 and y -320 to 320, so keep things
           outside that. Images whose inner edge is near x -420 or 420 peek into view on
           load, which is what tells visitors there is more to find.
    w      width in pixels.
    ratio  shape, width:height. Using the image's own pixel size (e.g. "2320:1640") shows all of it.
    tilt   optional rotation in degrees.
    cutout true for a work image with a transparent background (no frame behind it).
    anchor which part of the image to keep when it is cropped, e.g. "left bottom".
           (All of these are sized for a 1440px-wide window and shrink on smaller ones.)

  WHERE THE FILES COME FROM
    Originals live outside this folder, in ../davedawkins-site-source. The files in images/
    are smaller web copies with location and camera data removed.
*/

window.SITE = {
  name: "Dave Dawkins",
  title: "Dave Dawkins",

  statement:
    "I'm [Dave Dawkins](egg:dave), a designer and illustrator. " +
    "I make complicated ideas clear enough to see and care about. " +
    "Getting there takes [strategy](role:strategy), [facilitation](role:facilitation), " +
    "[direction](role:direction), [drawing](role:drawing), and a lot of [building](role:building). " +
    "These days I do strategic creative direction for brand and community at [Waymo](egg:waymo).",

  // The smaller sentence under the statement. [name](project:id) makes a partner name live:
  // hovering lights up its images, clicking travels to them. The id must match a partner below.
  partners:
    "Recently I've partnered with [The Rithm Project](project:rithm), [Discern](project:discern), " +
    "[EarnIn](project:earnin), and [IDEO.org](project:ideo), and lectured at the " +
    "[Stanford d.school](project:dschool).",

  // Shown under the list when a role word is hovered. DRAFT copy.
  roles: {
    strategy: "Working out what needs to be said before deciding how it looks.",
    facilitation: "Getting a room full of people to the same picture.",
    direction: "Setting the bar and the feel, then holding both.",
    drawing: "Illustration, by hand, for when words run out.",
    building: "Taking it past the deck and into the world."
  },

  // dave:  the card that pops up on your name. `image` is the photo.
  // waymo: the car that drives under the word. `image` is the car, facing right.
  //        `href` makes the word a link that opens in a new tab.
  eggs: {
    dave: { type: "card", image: "images/dave-portrait.jpg" },
    waymo: { type: "drive", image: "images/waymo-car.png", href: "https://waymo.com/" }
  },

  /* ------------------------------------------------------------
     COLOUR COMBOS
     paper = background, ink = text, accent + accentInk = the highlight chip.
     `homeTheme` is what the page opens with. Each partner below names the combo the
     page shifts to when you travel to their corner of the board.
     ------------------------------------------------------------ */
  homeTheme: "cream",

  themes: [
    { id: "cream",  name: "Cream",  paper: "#F1EADB", ink: "#47505A", accent: "#6B4A2B", accentInk: "#F3D34A" },
    { id: "sage",   name: "Sage",   paper: "#CDD6CB", ink: "#4A5230", accent: "#56622B", accentInk: "#EEF2E2" },
    { id: "lilac",  name: "Lilac",  paper: "#BAB4E6", ink: "#2F2C55", accent: "#EBDD3A", accentInk: "#2F2C55" },
    { id: "sky",    name: "Sky",    paper: "#86C6E0", ink: "#1F3B4C", accent: "#F0DC4E", accentInk: "#1F3B4C" },
    { id: "sun",    name: "Sun",    paper: "#EBD740", ink: "#5A2414", accent: "#DD4520", accentInk: "#FBF0A6" },
    { id: "forest", name: "Forest", paper: "#133B27", ink: "#BFE4F1", accent: "#6CC0E0", accentInk: "#133B27" },
    { id: "maroon", name: "Maroon", paper: "#4F1B21", ink: "#F4C8EF", accent: "#E64CD0", accentInk: "#3A1016" }
  ],

  /* ------------------------------------------------------------
     PARTNERS
     `tags` decide which role words light a partner up. THESE TAGS ARE GUESSES. Correct them.
     `line` shows when the partner or one of its images is hovered.
     `quote` is optional: something a partner said, shown under the line when their name
     is hovered. Keep `text` word for word; `by` is who said it.
     To lock a partner that is not public yet, add  locked: true, lockedNote: "Not publicly launched yet"
     Its images get a padlock, a soft wash of the page colour, and dodge the mouse.
     Add  lockedHide: true  as well to blur the images so nothing can be made out.
     ------------------------------------------------------------ */
  projects: [
    {
      id: "rithm",
      name: "The Rithm Project",
      line: "Led art direction and illustration for their brief on young people, AI, and human connection.",
      quote: {
        text: "When we say ‘human stories deserve human hearts, heads, and hands to hold them’, Dave embodied this mission through and through.",
        by: "Alison Lee, Ph.D., Head of Research and Development, The Rithm Project"
      },
      tags: ["strategy", "direction", "drawing"],
      theme: "lilac",
      images: [
        { frames: ["images/rithm-rings-1.jpg", "images/rithm-rings-2.jpg", "images/rithm-rings-3.jpg", "images/rithm-rings-4.jpg", "images/rithm-rings-5.jpg", "images/rithm-rings-6.jpg"], every: 2,
          x: -840, y: -350, w: 420, ratio: "2320:1640", caption: "" },
        { src: "images/rithm-cover-illos.png", cutout: true, x: -400, y: -900, w: 320, ratio: "1032:1100", caption: "" },
        { frames: ["images/rithm-zine-aaron.jpg", "images/rithm-zine-yazmeen.jpg"], every: 3.2,
          x: -1300, y: -780, w: 340, ratio: "807:1200", caption: "" },
        { frames: ["images/rithm-insight-1.svg", "images/rithm-insight-2.svg", "images/rithm-insight-3.svg"], every: 2.6,
          x: -900, y: -810, w: 270, ratio: "850:1100", caption: "" }
      ]
    },
    {
      id: "discern",
      name: "Discern",
      line: "Rebranded MCert as Discern. Shaped the look and the voice, defined what good looks like in youth mental health tools, and showed a team that puts in the work to set the standard.",
      quote: {
        text: "Working with you has been a dream … thank you for bringing our rebrand from ideation to final product.",
        by: "Danielle Bicknell, Discern"
      },
      tags: ["strategy", "direction", "building"],
      theme: "sky",
      images: [
        { src: "images/discern-social.jpg", x: 440, y: -300, w: 420, ratio: "1200:630", caption: "" },
        { frames: ["images/discern-founders-1.jpg", "images/discern-founders-2.jpg", "images/discern-founders-3.jpg"], every: 2.4,
          x: 40, y: -960, w: 320, ratio: "1:1", caption: "" },
        { src: "images/discern-studio.png", x: 900, y: -760, w: 440, ratio: "1912:1306", caption: "" }
      ]
    },
    {
      id: "earnin",
      name: "EarnIn",
      // DRAFT line, taken from the EarnIn page on the old site. Check it.
      line: "Co-led a ground-up rethink of the home screen and paycheck router in two design sprints.",
      // Locked for the fun of it: the images show through a wash of the page colour and dodge the mouse.
      // Delete these two lines to show them plainly.
      locked: true,
      lockedNote: "Not publicly launched yet",
      tags: ["strategy", "direction", "building"],
      theme: "sun",
      images: [
        { frames: ["images/earnin-components.jpg", "images/earnin-notifications.jpg"], every: 3.2,
          x: 420, y: 50, w: 360, ratio: "1:1", caption: "" },
        { src: "images/earnin-card.jpg", x: 920, y: -300, w: 340, ratio: "968:1100", caption: "" },
        { frames: ["images/earnin-photo.jpg", "images/earnin-screens.jpg"], every: 3.4,
          x: 640, y: 540, w: 460, ratio: "1200:848", caption: "" }
      ]
    },
    {
      id: "ideo",
      name: "IDEO.org",
      line: "Visual communications and illustration for Reimagine Childcare, with the Robert Wood Johnson Foundation.",
      tags: ["facilitation", "drawing"],
      theme: "sage",
      images: [
        { frames: ["images/ideo-care-shirt.jpg", "images/ideo-care-laptop.jpg"], every: 3.4,
          x: -800, y: 40, w: 380, ratio: "4:3", caption: "" },
        // Five moments from a short clip, dissolving one into the next.
        { frames: ["images/ideo-nj-1.jpg", "images/ideo-nj-2.jpg", "images/ideo-nj-3.jpg", "images/ideo-nj-4.jpg", "images/ideo-nj-5.jpg"], every: 1.5,
          x: -380, y: 560, w: 340, ratio: "600:338", caption: "" },
        // The Just Trust: IDEO.org work, from Dave's time there.
        { frames: ["images/ideo-justtrust-1.jpg", "images/ideo-justtrust-2.jpg", "images/ideo-justtrust-3.jpg"], every: 3,
          x: -1300, y: 300, w: 400, ratio: "1200:848",
          caption: "The Just Trust. Directed the visual system and design language for their strategy to fund community safety models as alternatives to the criminal justice system." }
      ]
    },
    {
      id: "dschool",
      name: "Stanford d.school",
      line: "Lectured on designing preferred futures, and treated each session as a designed experience. Also taught at UC Berkeley, Rutgers Business School, Ashesi University, and the Shanghai Institute of Visual Arts.",
      tags: ["facilitation"],
      theme: "maroon",
      images: [
        { frames: ["images/dschool-talk-1.jpg", "images/dschool-talk-2.jpg"], every: 3,
          x: 60, y: 620, w: 340, ratio: "16:9", caption: "Lecturing on designing preferred futures." },
        { src: "images/dschool-class.jpg", x: 150, y: 860, w: 230, ratio: "968:1100", caption: "Teaching." }
      ]
    },
    {
      // Not named in the partners sentence, so it is something to find on the board (bottom left).
      id: "futureofus",
      name: "Future of Us",
      line: "Speculative portraits for Future of Us, a civic imagination festival in San Francisco marking the country's 250th anniversary. Each one centers a person and surrounds them with objects drawn from their hopes.",
      tags: ["drawing"],
      theme: "forest",
      images: [
        { frames: ["images/futureofus-1.jpg", "images/futureofus-2.jpg", "images/futureofus-3.jpg", "images/futureofus-4.jpg"], every: 2.8,
          x: -1180, y: 680, w: 300, ratio: "3:4", caption: "Speculative portraits. Each person sits among objects drawn from their hopes." }
      ]
    }
  ],

  /* ------------------------------------------------------------
     FOUND OBJECTS
     Things that are not work: travel photos, things on your desk, books you like.
     kind "photo"  = a rectangular picture.
     kind "cutout" = an object with its background removed (a transparent PNG).
     `label` names the placeholder. `caption` shows on hover.
     ------------------------------------------------------------ */
  objects: [
    // Travel. Places with several photos take turns in one spot.
    { kind: "photo", label: "Japan", caption: "Tokyo and Kyoto", every: 2.8,
      frames: ["images/travel-japan-1.jpg", "images/travel-japan-2.jpg", "images/travel-japan-3.jpg", "images/travel-japan-4.jpg"],
      x: -1560, y: -660, w: 200, ratio: "3:4", tilt: -2 },
    { kind: "photo", label: "Korea", caption: "South Korea", every: 3.1,
      frames: ["images/travel-korea-1.jpg", "images/travel-korea-2.jpg", "images/travel-korea-3.jpg", "images/travel-korea-4.jpg"],
      x: 430, y: -730, w: 190, ratio: "3:4", tilt: 2 },
    { kind: "photo", label: "Mexico City", caption: "Mexico City", every: 3.4,
      frames: ["images/travel-mexico-1.jpg", "images/travel-mexico-2.jpg"],
      x: 1400, y: -420, w: 210, ratio: "4:5", tilt: 1.5 },
    { kind: "photo", label: "Colombia", caption: "Colombia", every: 3.6,
      frames: ["images/travel-colombia-1.jpg", "images/travel-colombia-2.jpg"],
      x: 1400, y: -90, w: 190, ratio: "3:4", tilt: -1.5 },
    { kind: "photo", label: "Zion", caption: "Zion National Park", src: "images/travel-zion-1.jpg",
      x: -700, y: 760, w: 170, ratio: "3:5", tilt: 2.5 },
    { kind: "photo", label: "Zion panorama", caption: "Zion National Park", src: "images/travel-zion-pano.jpg",
      x: -460, y: 950, w: 440, ratio: "1800:473", tilt: -1 },
    { kind: "photo", label: "Yosemite", caption: "Yosemite", src: "images/travel-yosemite.jpg",
      x: 640, y: -1000, w: 190, ratio: "3:4", tilt: -2.5 },
    { kind: "photo", label: "Bay Area", caption: "The Bay Area", every: 3.3,
      frames: ["images/travel-bay-1.jpg", "images/travel-bay-2.jpg"],
      x: 1180, y: 640, w: 220, ratio: "4:3", tilt: -2 },
    { kind: "photo", label: "Bay Area", caption: "The Bay Area", every: 2.9,
      frames: ["images/travel-bay-4.jpg", "images/travel-bay-5.jpg", "images/travel-bay-3.jpg"],
      x: 1440, y: 500, w: 180, ratio: "3:4", tilt: 2 },

    { kind: "photo", label: "Nigeria", caption: "Nigeria", every: 3.5,
      frames: ["images/travel-nigeria-1.jpg", "images/travel-nigeria-2.jpg"],
      x: -1560, y: -180, w: 240, ratio: "3:2", tilt: 3 },
    { kind: "photo", label: "Kenya", caption: "Kikumini, Kenya", every: 3,
      frames: ["images/travel-kenya-1.jpg", "images/travel-kenya-2.jpg", "images/travel-kenya-3.jpg", "images/travel-kenya-4.jpg"],
      x: -820, y: 470, w: 230, ratio: "4:3", tilt: -1.5 },

    // Things on the desk. The cat waves: two photos switching instantly.
    { kind: "cutout", label: "Desk cat", caption: "The cat that sits on my desk. From Japan.",
      frames: ["images/object-cat-1.png", "images/object-cat-2.png"], every: 0.7, fade: false, anchor: "left bottom",
      x: -545, y: -40, w: 110, ratio: "331:361" },
    { kind: "cutout", label: "Gold glasses",   caption: "The gold pair.",   src: "images/object-glasses-gold.png",   x: 366,  y: 28,   w: 150, ratio: "640:205", tilt: -6 },
    { kind: "cutout", label: "Silver glasses", caption: "The silver pair.", src: "images/object-glasses-silver.png", x: -60,  y: -575, w: 160, ratio: "640:226", tilt: 5 },

    // Books. \n in a caption starts a new line.
    { kind: "photo", label: "Braiding Sweetgrass",  caption: "Recommended books:\nBraiding Sweetgrass\nRobin Wall Kimmerer", src: "images/book-braiding-sweetgrass.jpg",  x: -1110, y: -215, w: 130, ratio: "346:520", tilt: -4 },
    { kind: "photo", label: "Parable of the Sower", caption: "Recommended books:\nParable of the Sower\nOctavia E. Butler", src: "images/book-parable-of-the-sower.jpg", x: 670,   y: -700, w: 125, ratio: "339:520", tilt: 4 },
    { kind: "photo", label: "Invisible Man",        caption: "Recommended books:\nInvisible Man\nRalph Ellison", src: "images/book-invisible-man.jpg",        x: 455,   y: 470,  w: 125, ratio: "335:520", tilt: -5 },
    { kind: "photo", label: "Emergent Strategy",    caption: "Recommended books:\nEmergent Strategy\nadrienne maree brown", src: "images/book-emergent-strategy.jpg",    x: 850,   y: 170,  w: 125, ratio: "325:520", tilt: 6 }
  ],

  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/davidsilasdawkins/" },
    { label: "Instagram", href: "https://www.instagram.com/drawkins/" },
    {
      label: "Book a call ↗",
      href: "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ1V4SAu0xJUvSnJmIvEbanDJIEHmA6L-A4QWwagpExTvhysgPOgDpMspQnc8X1N11nvmY1ldh6f"
    }
  ]
};
