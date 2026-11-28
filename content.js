/* Images/videos live in dist/media/. Leave null for an empty placeholder.
   Image: { type: 'image', src: '/media/photo.jpg', alt: 'Description', caption: '...' }
   Video: { type: 'video', src: '/media/demo.mp4', poster: '/media/poster.jpg', caption: '...' } */
window.PORTFOLIO = {
  background: { src: '/media/painted-valley.webp' },
  aboutCaptionRevision: "reorder-20261122",
  aboutPhotos: [
  {
    "type": "image",
    "src": "/media/about-08.jpg",
    "previews": [{"src":"/media/about-08-640.webp","width":640},{"src":"/media/about-08-960.webp","width":960}],
    "width": 2000,
    "height": 1500,
    "title": "speaker-build.jpg",
    "alt": "A group selfie of five students in a workshop, one holding a homemade cardboard speaker with a circuit board attached.",
    "caption": "Building a speaker from scratch"
  },
  {
    "type": "image",
    "src": "/media/about-02.jpg",
    "previews": [{"src":"/media/about-02-640.webp","width":640},{"src":"/media/about-02-960.webp","width":960}],
    "width": 1536,
    "height": 2048,
    "title": "open-sauce.jpg",
    "alt": "A large yellow robot-head sculpture marked Open Sauce outside an exhibition hall.",
    "caption": "Visiting open sauce in sf"
  },
  {
    "type": "image",
    "src": "/media/about-03.jpg",
    "previews": [{"src":"/media/about-03-640.webp","width":640},{"src":"/media/about-03-960.webp","width":960}],
    "width": 1536,
    "height": 2048,
    "title": "yosemite.jpg",
    "alt": "A hiker with a backpack on a rocky trail beside a waterfall and granite cliffs.",
    "caption": "On the way down from half dome"
  },
  {
    "type": "image",
    "src": "/media/about-04.jpg",
    "previews": [{"src":"/media/about-04-640.webp","width":640},{"src":"/media/about-04-960.webp","width":960}],
    "width": 1200,
    "height": 1600,
    "title": "top-of-half-dome.jpg",
    "alt": "A person seated on a rocky ledge overlooking a deep mountain valley.",
    "caption": "Chilling at the top of half dome"
  },
  {
    "type": "image",
    "src": "/media/about-05.jpg",
    "previews": [{"src":"/media/about-05-640.webp","width":640},{"src":"/media/about-05-960.webp","width":960}],
    "width": 2048,
    "height": 1152,
    "title": "pacuare-river.jpg",
    "alt": "Kayakers paddling along a river between green forested banks.",
    "caption": "Kayaking down the Pacuare"
  },
  {
    "type": "image",
    "src": "/media/about-06.jpg",
    "previews": [{"src":"/media/about-06-640.webp","width":640},{"src":"/media/about-06-960.webp","width":960}],
    "width": 1152,
    "height": 2048,
    "title": "waterfall.jpg",
    "alt": "Three people posing on rocks at the foot of a waterfall surrounded by greenery.",
    "caption": "Random waterfall in Costa Rica"
  },
  {
    "type": "image",
    "src": "/media/about-07.jpg",
    "previews": [{"src":"/media/about-07-640.webp","width":640},{"src":"/media/about-07-960.webp","width":960}],
    "width": 2048,
    "height": 1754,
    "title": "on-stage.jpg",
    "alt": "Three musicians performing on stage with a keyboard, bass guitar, and electric guitar.",
    "caption": "Preforming at a charity fundraiser"
  },
  {
    "type": "image",
    "src": "/media/about-09.jpg",
    "previews": [{"src":"/media/about-09-640.webp","width":640},{"src":"/media/about-09-960.webp","width":960}],
    "width": 1500,
    "height": 2000,
    "title": "soldering.jpg",
    "alt": "Hands working at an electronics bench beside a 3D printed battlebot chassis, a brushless motor, and a small gear motor.",
    "caption": "Soldering for the battle bot"
  },
  {
    "type": "video",
    "src": "/media/about-10.mp4",
    "poster": "/media/about-10-poster.jpg",
    "title": "rc-car-test.mp4",
    "caption": "First test of my autonomous RC car"
  },
  {
    "type": "image",
    "src": "/media/about-01.jpg",
    "previews": [{"src":"/media/about-01-640.webp","width":640},{"src":"/media/about-01-960.webp","width":960}],
    "width": 1179,
    "height": 884,
    "title": "class-lab.jpg",
    "alt": "A group selfie beside a tall tower made from thin sticks in a lecture hall.",
    "caption": "Making the tallest tower with spaghetti and marshmallows."
  }
],
  /* Projects appear in this order on the projects page and in "recent-projects" on home.
     slug: public URL (/projects/<slug>/). tagline: short line in recent-projects.
     glyph: symbol for the recent-projects icon (Vollo uses its logo instead).
     mediaKind: 'screenshot' or 'photo', the placeholder label when media is missing. */
  projects: {
    moonwalker: {
      name: 'Moonwalker',
      slug: 'moonwalker',
      filename: 'moonwalker',
      category: 'robotics / combat robot',
      tagline: '150 g spinner, best in reverse',
      glyph: '⚙',
      mediaKind: 'photo',
      pageTitle: 'Moonwalker 150g Fairyweight Battlebot | Samuel Shaw',
      overviewHeading: '150 grams of spinning plastic.',
      notesFile: 'project-lessons.txt',
      notesEyebrow: 'looking back',
      notesHeading: 'Nothing works the first time.',
      description: 'A 150 g spinner that drove best in reverse.',
      introduction: 'A 150 g “fairyweight” spinner battlebot I built with WATBOTS, the University of Waterloo’s combat robotics design team.',
      overview: [
        'A 150 g fairyweight combat robot with a spinning weapon.',
        'Designed in SolidWorks over two months, through several complete design iterations.',
        '3D printed in PLA+ and TPU.',
        'Built with the WATBOTS design team at the University of Waterloo.',
        'Named Moonwalker because it drove better backwards than forwards.'
      ],
      notes: [
        'Learned SolidWorks from scratch and modeled multiple complete builds before settling on a design.',
        'A few days out, the robot was 10 g over the 150 g limit and had almost no space inside for the electronics.',
        'Redesigned it heavily the day before the competition, reprinted the whole robot, and spent hours wiring, soldering, insulating, and fitting everything inside.',
        'On competition day it didn’t work. For four hours, each fix exposed the next problem: solder joints, dead motors, wiring.',
        'The robot was front-heavy, so its nose dug into the uneven arena floor. Driving backwards worked better, which gave it its name.',
        'Fight 1: got flipped and lost. Over lunch another motor died. We got a semi-working fix for fight 2, but screws worked loose and we had to forfeit.',
        'Next time: leave a weight buffer, balance the robot, plan wiring space in CAD, test earlier, and use thread locker.',
        'Biggest takeaway: things rarely work the first time. Planning for failure and debugging fast matter as much as the design.'
      ],
      media: [
        { type: 'image', src: '/media/moonwalker-desk.jpg', width: 2000, height: 1500, previews: [{"src":"/media/moonwalker-desk-640.webp","width":640},{"src":"/media/moonwalker-desk-960.webp","width":960}], title: 'moonwalker.jpg', alt: 'Moonwalker, a small purple and black 3D printed battlebot with a black vertical spinner disc and white TPU wheels, sitting on a wooden table.', caption: 'Moonwalker, 150 g of PLA+ and TPU.' },
        { type: 'image', src: '/media/moonwalker-cad.png', width: 1182, height: 743, previews: [{"src":"/media/moonwalker-cad-640.webp","width":640},{"src":"/media/moonwalker-cad-960.webp","width":960}], title: 'solidworks-model.png', alt: 'SolidWorks render of an earlier Moonwalker design with a vertical spinner, two side wheels, and two front forks.', caption: 'One of the earlier SolidWorks iterations.' }
      ],
      video: { type: 'video', src: '/media/moonwalker-clip.mp4', title: 'arena.mp4', poster: '/media/moonwalker-clip-poster.jpg', caption: 'Moonwalker in the arena at competition.' }
    },
    hanoi: {
      name: 'Tower of Hanoi Gantry',
      slug: 'hanoi',
      layout: 'pinboard',
      // Square image for the homepage slideshow and the projects card, framed so the whole gantry fits.
      cover: { src: '/media/hanoi-cover.jpg', width: 960, height: 960, previews: [{"src":"/media/hanoi-cover-640.webp","width":640},{"src":"/media/hanoi-cover-960.webp","width":960}] },
      filename: 'hanoi-gantry',
      category: 'robotics / gantry',
      tagline: 'a gantry that solves the puzzle itself',
      glyph: '⇅',
      mediaKind: 'photo',
      pageTitle: 'Autonomous Tower of Hanoi Gantry Solver | Samuel Shaw',
      overviewHeading: 'One disk at a time.',
      notesFile: 'project-lessons.txt',
      notesEyebrow: 'looking back',
      notesHeading: 'From VEX parts to a printed gantry.',
      description: 'A gantry robot that solves the Tower of Hanoi on its own.',
      introduction: 'An autonomous gantry robot that solves the Tower of Hanoi puzzle, moving each disk with a 3D printed rack-and-pinion lift and a rubber-band claw.',
      overview: [
        'An autonomous gantry that solves the Tower of Hanoi puzzle by itself.',
        'A recursive Hanoi function plans every move.',
        'A 3D printed beam and supports carry the gantry.',
        'A 3D printed rack and pinion raises and lowers the claw.',
        'Solved the puzzle on demo day.',
        'I worked on both the physical gantry and the code.'
      ],
      notes: [
        'Started from a VEX frame, then replaced it with a stiffer 3D printed beam and supports.',
        'Designed a 3D printed rack and pinion to raise and lower the claw.',
        'Went through several claw designs. Rubber bands on the fingers gave it a reliable grip on every disk.',
        'Built the solver around a recursive Hanoi function, which breaks the stack into smaller stacks until each move is a single disk.',
        'Tuned the gantry body and the code together until it moved the full stack from start to finish.'
      ],
      media: [
        { type: 'image', src: '/media/hanoi-gantry.jpg', width: 1500, height: 2000, previews: [{"src":"/media/hanoi-gantry-640.webp","width":640},{"src":"/media/hanoi-gantry-960.webp","width":960}], title: 'gantry.jpg', alt: 'The finished Tower of Hanoi gantry on a lab bench: black 3D printed towers holding a white beam, a VEX carriage with a rubber-band claw, and three pegs with a stack of white hexagonal disks.', caption: 'The finished gantry with its 3D printed beam and supports.' },
        { type: 'image', src: '/media/hanoi-vex-prototype.jpg', width: 1500, height: 2000, previews: [{"src":"/media/hanoi-vex-prototype-640.webp","width":640},{"src":"/media/hanoi-vex-prototype-960.webp","width":960}], title: 'vex-prototype.jpg', alt: 'An early gantry prototype built from grey VEX beams over three pegs, with a team member assembling parts at a table beside it.', caption: 'The first version, built on a VEX frame.' }
      ],
      video: { type: 'video', src: '/media/hanoi-solve.mp4', title: 'solve.mp4', poster: '/media/hanoi-solve-poster.jpg', caption: 'The gantry moving disks between pegs.' }
    },
    library: {
      name: 'Digital Music Library',
      slug: 'library',
      // Square crop of the catalogue (logo, filters, and scores) so it reads at slideshow size.
      cover: { src: '/media/library-cover.jpg', width: 960, height: 960, previews: [{"src":"/media/library-cover-640.webp","width":640},{"src":"/media/library-cover-960.webp","width":960}] },
      filename: 'digital-music-library',
      category: 'software / organization',
      tagline: 'sheet music, organized',
      glyph: '♫',
      mediaKind: 'screenshot',
      pageTitle: 'Digital Music Library and Sheet Music Catalogue | Samuel Shaw',
      overviewHeading: 'A place for every score.',
      notesFile: 'behind-the-project.txt',
      notesEyebrow: 'a few notes',
      notesHeading: 'From scores to records.',
      description: 'Sheet music, a little easier to find.',
      introduction: 'A digital catalogue that makes a music library easier to search and organize.',
      overview: [
        'Bring music library records into a searchable digital catalogue.',
        'Browse scores with titles, composers, and library numbers in one place.',
        'Filter the collection by name, musician, and collection.'
      ],
      notes: [
        'Started with the practical challenge of finding music in a large collection.',
        'Turned the collection into structured digital records.',
        'Built a clearer way to browse the music and find the details of a score.'
      ],
      media: [
        { type: 'image', src: '/media/library-catalogue.png', width: 1897, height: 1078, previews: [{"src":"/media/library-catalogue-640.webp","width":640},{"src":"/media/library-catalogue-960.webp","width":960}], title: 'catalogue.png', alt: 'Digital Music Library catalogue with score thumbnails, titles, composers, library numbers, and collection filters.', caption: 'The catalogue: scores, composers, and filters in one place.' },
        { type: 'image', src: '/media/library-login.png', width: 1265, height: 850, previews: [{"src":"/media/library-login-640.webp","width":640},{"src":"/media/library-login-960.webp","width":960}], title: 'login.png', alt: 'Digital Music Library sign-in screen with the music library logo and username and password fields.', caption: 'The sign-in screen.' }
      ],
      video: null
    },
    drift: {
      name: 'Vollo',
      logo: { src: '/media/vollo-logo.webp' },
      slug: 'vollo',
      filename: 'vollo',
      category: 'app / file sharing',
      tagline: 'files, minus the fuss',
      mediaKind: 'screenshot',
      pageTitle: 'Vollo File Sharing App | Samuel Shaw',
      overviewHeading: 'Send it over.',
      notesFile: 'project-lessons.txt',
      notesEyebrow: 'looking back',
      notesHeading: 'Things I learned from this project.',
      description: 'Files and messages. From your device to theirs.',
      introduction: 'A quick, simple way to share files and messages wirelessly between devices.',
      overview: [
        'Share files and messages wirelessly between devices.',
        'Let the receiver accept or decline incoming transfers.',
        'Choose whether your device is available, requires a PIN, or stays hidden.',
        'Available on the Microsoft Store.'
      ],
      notes: [
        'Keep the transfer flow simple: make accepting or declining an incoming file clear.',
        'Balance easy discovery with privacy through availability and optional PIN settings.',
        'Aim for a predictable experience across devices and operating systems.'
      ],
      media: [
        { type: 'image', src: '/media/drift-receive-dark.png', width: 2048, height: 1152, previews: [{"src":"/media/drift-receive-dark-640.webp","width":640},{"src":"/media/drift-receive-dark-960.webp","width":960}], title: 'receive-dark.png', alt: 'Vollo receive screen in dark mode, showing incoming files and messages.', caption: 'Incoming files and messages, in dark mode.' },
        { type: 'image', src: '/media/vollo-microsoft-store.png', width: 1917, height: 1017, previews: [{"src":"/media/vollo-microsoft-store-640.webp","width":640},{"src":"/media/vollo-microsoft-store-960.webp","width":960}], title: 'microsoft-store.png', alt: 'Vollo on the Microsoft Store, showing its blue logo, Drift Development publisher, app description, Open button, and screenshots.', caption: 'Vollo is available on the Microsoft Store.' }
      ],
      video: { type: 'video', src: '/media/drift-promo.mp4', title: 'vollo-promo.mp4', poster: '/media/drift-receive-dark-960.webp', caption: 'A quick look at the app.' }
    }
  }
};
