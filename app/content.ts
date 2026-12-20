export const copy = {
  brand: "If Dogs Could Talk",
  metadata: {
    title: "If Dogs Could Talk — What Would Yours Say?",
    description:
      "A calm illustrated picture-book imagining what dogs would say if they had the words. Build your dog, keep their portrait card, and share quiet conversations privately in your browser.",
    skip: "Skip to content",
  },
  nav: {
    label: "Main navigation",
    story: "Story",
    rio: "Rio",
    talk: "Talk",
    meet: "Meet your dog",
  },
  hero: {
    whisper: "An imagined picture-book",
    edition: "Edition 01 · Private & Local",
    epigraph: "“They never learned our alphabet — yet somehow understood every silence.”",
    chapters: [
      { id: "#part-1", num: "01", label: "The morning walk" },
      { id: "#part-2", num: "02", label: "The quiet look" },
      { id: "#whisper", num: "03", label: "Ask one question" },
      { id: "#rio", num: "04", label: "Rio's story" },
    ],
    title: "IF DOGS COULD TALK",
    vertical: "WHAT WOULD YOURS SAY",
    note: "A quiet corner to imagine the small, funny, tender things your dog might speak — if only they had the words.",
    cta: "Meet your dog",
    secondary: "Start talking",
  },
  part1: {
    label: "Part.",
    num: "01",
    title: "The morning walk, in their words.",
    lines: [
      "“Every street corner is a newspaper written in wind. Thank you for letting me read the whole thing slowly.”",
      "“You never noticed, but I checked three times behind us just to make sure you were still there.”",
    ],
    caption: "First words imagined",
  },
  part2: {
    label: "Part.",
    num: "02",
    title: "What that quiet look really says.",
    lines: [
      "“I don't know the names of your worries. I only know how to fold myself right beside your knee until the room feels lighter.”",
      "“Also… I heard the biscuit tin open from two rooms away.”",
    ],
    caption: "Between the barks",
  },
  part3: {
    label: "Part.",
    num: "03",
    vertical: "ORDINARY LOVE",
    title: "Ask one quiet question.",
    intro: "Choose a line below to hear an imagined answer right here.",
    prompts: [
      {
        q: "Why do you follow me everywhere?",
        a: "Because whatever room you're in is where the warmth is. Also, statistically, you walk near the fridge a lot.",
      },
      {
        q: "What was our best day?",
        a: "Honestly? Any ordinary day you sat down on the floor with me, smiled, and didn't rush the walk.",
      },
      {
        q: "Do you know I love you?",
        a: "Every time your voice softens when you say my name, my whole tail already knows.",
      },
      {
        q: "What are you dreaming about?",
        a: "Slow-motion squirrels, open car windows, and one endless warm square of afternoon sun.",
      },
    ],
  },
  dusk: {
    caption: "Six months or sixteen years — every ordinary walk stays.",
  },
  rio: {
    label: "Part.",
    num: "04",
    title: "Rio's story.",
    intro:
      "A small chapter kept in an imagined first person, drawn only from the joyful memories shared here. Original footage and photos stay private.",
    chapters: [
      {
        num: "01",
        tag: "The beginning",
        title: "I followed my person home",
        text: "I was a tiny stray puppy stranded on a wide, noisy street. I kept following the kind person who stopped for me. They kept me safe when bigger dogs bothered me, and always kept my mum in mind too.",
      },
      {
        num: "02",
        tag: "Everyday sun",
        title: "Six or seven golden months",
        text: "Everyday walks, unhurried games, and slow warm afternoons stretched across the rooftop. It was short, yes — and it was a really good little life.",
      },
      {
        num: "03",
        tag: "Small mischief",
        title: "Partners in tiny cookie crimes",
        text: "Whenever my person tried to sneak a sweet or a cookie, I happily joined the quiet operation. I loved chewing things I probably shouldn't — and looking innocent right after.",
      },
      {
        num: "04",
        tag: "Held softly",
        title: "Only the sunlight belongs here",
        text: "My life ended in an accident, so no picture of that day is kept on this page — only the walks, the warmth, and the love that stays in the telling.",
      },
    ],
    loopsLabel: "Silent illustrated loops · original footage kept private",
    loops: [
      {
        id: "walk",
        caption: "01 / On the walk",
        loop: "/assets/illustrated/rio-walk.webp",
        poster: "/assets/illustrated/rio-walk-poster.webp",
        alt: "Stylized silent illustrated loop of Rio walking",
      },
      {
        id: "close",
        caption: "02 / A little mischief",
        loop: "/assets/illustrated/rio-close.webp",
        poster: "/assets/illustrated/rio-close-poster.webp",
        alt: "Stylized silent close-up loop of Rio",
      },
      {
        id: "home",
        caption: "03 / Rooftop afternoons",
        loop: "/assets/illustrated/rio-home.webp",
        poster: "/assets/illustrated/rio-home-poster.webp",
        alt: "Stylized silent loop of Rio resting near home",
      },
    ],
    letterTitle: "A letter I wish I could hear",
    letter:
      "You did the best you could for me. I got to walk beside you, play with you, sneak cookies with you, and nap in the warm rooftop sun. Thank you for protecting the small puppy I was, and for loving me even when I chewed things I shouldn't. I was your partner in crime. You were my person.",
    letterSignature: "— kept softly, for you and for Rio.",
    letterNote: "Imagined words written from shared memories — never a claim to transmit a real message.",
  },
  closing: {
    title: "What would yours say?",
    note: "Build a character for your own dog, listen to their imagined voice, or keep a small keepsake postcard — privately in this browser.",
    primary: "Meet your dog",
    secondary: "Start talking",
  },
  footer: {
    privacy: "Private in your browser. Zero API keys. Original footage stays private.",
  },
} as const;
