export type GuideSection = {
  heading: string
  paragraphs: string[]
  list?: string[]
}

export type Guide = {
  slug: string
  title: string
  description: string
  eyebrow: string
  keywords: string[]
  intro: string
  sections: GuideSection[]
  related: { href: string; label: string }[]
}

export const GUIDES: Guide[] = [
  {
    slug: "pencil-sketch-practice",
    title: "Pencil Sketch Practice: Daily Timed Drawing Drills",
    description:
      "Practice pencil sketching online with timed drills, contour exercises, and a simple daily routine. Build line control and observation in 20 minutes a day.",
    eyebrow: "Pencil sketch",
    keywords: [
      "pencil sketch practice",
      "practice pencil sketching",
      "pencil sketching exercises",
      "daily sketch practice",
      "learn to sketch with pencil",
    ],
    intro:
      "Pencil sketch practice is the fastest way to train hand–eye coordination, line control, and observation. This guide breaks down a simple daily routine you can run with timed references — no special tools beyond a pencil and paper.",
    sections: [
      {
        heading: "Why timed pencil sketch practice works",
        paragraphs: [
          "Short, timed sketches force you to commit to lines instead of overworking every stroke. That pressure builds confidence and teaches you to see big shapes before details — the core skill behind strong pencil sketching.",
          "On SketchOverFlow you can run the same drill with curated reference images: pick a category, set a timer, and sketch one subject at a time until the clock advances.",
        ],
      },
      {
        heading: "A 20-minute daily pencil sketch routine",
        paragraphs: [
          "Keep the session short enough to finish every day. Consistency beats long, rare marathons.",
        ],
        list: [
          "2 minutes — warm-up contours and straight lines",
          "6 minutes — 30-second gesture or outline sketches",
          "8 minutes — one longer study with light and shadow",
          "4 minutes — review: what shape or proportion felt wrong?",
        ],
      },
      {
        heading: "Pencil sketch exercises for beginners",
        paragraphs: [
          "Rotate these exercises across the week so your hand and eye stay challenged without plateaus.",
        ],
        list: [
          "Contour drawing — edge of the subject without looking at the paper for short bursts",
          "Blind and modified contour — slow observation of hands, cups, or leaves",
          "Shape breakdown — circle, oval, and box before any detail",
          "Value scale — 5-step shading from light to dark on a simple form",
          "Timed studies — 30s, 1m, and 2m full sketches of the same subject type",
        ],
      },
      {
        heading: "Common pencil sketching mistakes",
        paragraphs: [
          "Pressing too hard too early makes erasing messy and lines stiff. Start light, then commit.",
          "Detailing faces or logos before the gesture is correct. Block the pose and proportions first.",
          "Practicing only subjects you already enjoy. Rotate hands, feet, perspective, and still life so weak areas improve.",
        ],
      },
      {
        heading: "How to practice pencil sketching online",
        paragraphs: [
          "Use timed reference practice when you cannot carry a sketchbook. Choose a category such as object drawing or human figure, start a session, and treat each image as a single sketch page.",
          "Track sessions over weeks. Small daily volume with reflection will beat random scrolling through references.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Start timed sketch practice" },
      { href: "/category/object-drawing", label: "Object drawing references" },
      { href: "/guides/human-anatomy-drawing", label: "Human anatomy drawing guide" },
      { href: "/guides/object-sketching-practice", label: "Object sketching practice" },
    ],
  },
  {
    slug: "human-anatomy-drawing",
    title: "Human Anatomy Drawing Practice: Timed Figure Exercises",
    description:
      "Practice human anatomy drawing online with proportion landmarks, gesture drills, and timed figure references. Build structure before detail every day.",
    eyebrow: "Anatomy",
    keywords: [
      "human anatomy drawing",
      "anatomy drawing practice",
      "anatomy for artists",
      "figure drawing anatomy",
      "how to practice anatomy drawing",
    ],
    intro:
      "Human anatomy drawing gets easier when you stop memorizing every muscle and start practicing landmarks, proportion, and gesture. Use timed figure references to build structure under pressure.",
    sections: [
      {
        heading: "What to learn first in anatomy drawing",
        paragraphs: [
          "Start with the big masses: ribcage, pelvis, and head. Learn how they tilt and twist in a pose. Only then add limb volumes and surface muscles.",
          "Anatomy for artists is about readable structure, not textbook labels. If the gesture and proportion are wrong, muscle detail will not save the drawing.",
        ],
        list: [
          "Head, ribcage, pelvis relationship",
          "Shoulder and hip girdles",
          "Major limb cylinders and joints",
          "Key landmarks: clavicle, iliac crest, knee, ankle",
        ],
      },
      {
        heading: "Gesture before anatomy",
        paragraphs: [
          "Gesture drawing captures the line of action in seconds. Run 30–60 second poses first so your hand learns flow before you freeze on biceps and abs.",
          "A strong sequence is: gesture → block-in → proportion check → anatomy accents.",
        ],
      },
      {
        heading: "Timed human anatomy drawing practice",
        paragraphs: [
          "Use short intervals for structure and longer intervals for construction:",
        ],
        list: [
          "30s — line of action and mass placement",
          "1m — simplified mannequin",
          "2–5m — landmarks and major muscle groups",
          "10m+ — full study with light on form",
        ],
      },
      {
        heading: "Anatomy drawing drills that actually stick",
        paragraphs: [
          "Draw the same pose twice: once as pure gesture, once as boxes and cylinders. Compare where the structure broke.",
          "Practice hands, feet, and head from multiple angles on separate days — weak points show up fast under a timer.",
          "Study from live or photo references, then immediately apply the landmark to a new angle from imagination.",
        ],
      },
      {
        heading: "Practice human anatomy drawing online",
        paragraphs: [
          "Open the human figure category on SketchOverFlow, set a timer, and treat each frame as a figure-drawing class. Alternate with gesture drawing category sessions for speed work.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Timed figure practice" },
      { href: "/category/human-figure", label: "Human figure references" },
      { href: "/guides/gesture-drawing-practice", label: "Gesture drawing practice" },
      { href: "/guides/pencil-sketch-practice", label: "Pencil sketch practice" },
    ],
  },
  {
    slug: "object-sketching-practice",
    title: "Object Sketching Practice: Timed Drawing Drills",
    description:
      "Practice object sketching with contour drills, shape breakdown, perspective boxes, and timed still-life references. See simple shapes before details.",
    eyebrow: "Object sketching",
    keywords: [
      "object sketching practice",
      "object drawing practice",
      "still life sketching",
      "everyday object drawing",
      "practice drawing objects",
    ],
    intro:
      "Object sketching practice trains you to see edges, negative space, and basic solids — skills that transfer to figures, environments, and product design. Start with everyday items and a timer.",
    sections: [
      {
        heading: "How to approach object sketching",
        paragraphs: [
          "Name the underlying forms first: sphere, cylinder, cube, cone. Place them in perspective before any texture or logo detail.",
          "Observe the silhouette and the largest shadow shape. Object drawing gets muddy when you copy local color instead of structure.",
        ],
      },
      {
        heading: "Object sketching exercises",
        paragraphs: ["Rotate subjects so your eye does not memorize one favorite mug."],
        list: [
          "5-minute still life of 2–3 related objects",
          "Contour-only pass, then a construction pass",
          "One-point perspective boxes with objects on top",
          "Negative-space drawing of a chair or tool",
          "Blind contour of a complex object, then corrected version",
        ],
      },
      {
        heading: "Timed object drawing practice session",
        paragraphs: [
          "Run a 15-minute block: three 2-minute sketches, two 4-minute studies, one longer 6-minute piece. Same object family, different angles.",
          "Use the object drawing category for auto-advancing references when you want pure volume without arranging a desk still life.",
        ],
      },
      {
        heading: "From object sketching to full scenes",
        paragraphs: [
          "Once single objects feel stable, cluster them and practice overlap, cast shadows, and horizon line. Perspective drawing becomes easier when each prop is already a solid you trust.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Start object sketch practice" },
      { href: "/category/object-drawing", label: "Object drawing references" },
      { href: "/category/still-life", label: "Still life references" },
      { href: "/guides/pencil-sketch-practice", label: "Pencil sketch practice" },
    ],
  },
  {
    slug: "gesture-drawing-practice",
    title: "Gesture Drawing Practice: 30-Second Figure Drills",
    description:
      "Improve gesture drawing practice with 30-second poses, line-of-action drills, and timed figure sessions that make sketches faster and more fluid.",
    eyebrow: "Gesture",
    keywords: [
      "gesture drawing practice",
      "gesture drawing exercises",
      "how to do gesture drawing",
      "figure gesture sketches",
      "timed gesture drawing",
    ],
    intro:
      "Gesture drawing practice is about energy and proportion, not polish. Short poses train you to capture the line of action before the clock runs out.",
    sections: [
      {
        heading: "What gesture drawing captures",
        paragraphs: [
          "A gesture sketch records movement, balance, and mass distribution. Think spine curve, shoulder–hip tilt, and where weight sits — not eyelashes.",
        ],
      },
      {
        heading: "How to practice gesture drawing",
        paragraphs: ["A reliable loop for every session:"],
        list: [
          "Find the line of action in one stroke",
          "Block head, ribcage, pelvis as simple masses",
          "Attach limbs as tapered lines or cylinders",
          "Check overlap and weight — adjust in seconds",
        ],
      },
      {
        heading: "Timing structure for gesture sessions",
        paragraphs: [
          "Mix intervals so speed and construction both improve.",
        ],
        list: [
          "15–30s — pure rhythm",
          "1m — mass and balance",
          "2m — basic construction",
          "5m — one refined gesture with light",
        ],
      },
      {
        heading: "Common gesture drawing mistakes",
        paragraphs: [
          "Starting with hands or face. Begin at the torso.",
          "Drawing every pose stiff and vertical. Look for diagonal action.",
          "Skipping review. Glance back at what felt off before the next image.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Timed gesture practice" },
      { href: "/category/gesture-drawing", label: "Gesture drawing references" },
      { href: "/guides/human-anatomy-drawing", label: "Human anatomy drawing" },
      { href: "/challenges", label: "Drawing challenges" },
    ],
  },
  {
    slug: "timed-drawing-exercises",
    title: "Timed Drawing Exercises: 30-Second to 10-Minute Drills",
    description:
      "Structured timed drawing exercises for sketching — 30-second studies to 10-minute renders — that build speed, observation, and confidence.",
    eyebrow: "Timed practice",
    keywords: [
      "timed drawing exercises",
      "timed sketching practice",
      "drawing warmups",
      "speed sketching practice",
      "daily drawing exercises",
    ],
    intro:
      "Timed drawing exercises remove perfectionism. A clock turns practice into measurable reps so you improve sketching speed and observation in short sessions.",
    sections: [
      {
        heading: "Why timers improve sketching",
        paragraphs: [
          "Time limits force prioritization: gesture, proportion, then detail. That hierarchy is exactly how professional sketch workflows run.",
        ],
      },
      {
        heading: "Timed drawing exercise ladder",
        paragraphs: ["Progress through this ladder in one sitting or split across days."],
        list: [
          "30s × 10 — contour or gesture bursts",
          "1m × 6 — full simplified sketches",
          "2m × 4 — construction and proportions",
          "5m × 2 — light and major shadows",
          "10m × 1 — one complete study",
        ],
      },
      {
        heading: "Warm-ups before longer studies",
        paragraphs: [
          "Loosen up with straight-line boxes, ellipses, and flowing S-curves for two minutes. Cold hands produce stiff sketches.",
        ],
      },
      {
        heading: "How to run timed sketching practice online",
        paragraphs: [
          "On SketchOverFlow, choose a category, set 30s–5m intervals, and let references auto-advance. Log completed sessions and notice which intervals feel rushed — that is where to add reps.",
        ],
      },
      {
        heading: "Weekly timed drawing plan",
        paragraphs: [
          "Example week: two days gesture-heavy, two days object or perspective, one day long study, one day anatomy landmarks, one day rest or review.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Open timed practice" },
      { href: "/challenges", label: "Daily drawing challenges" },
      { href: "/guides/pencil-sketch-practice", label: "Pencil sketch practice" },
      { href: "/guides/gesture-drawing-practice", label: "Gesture drawing practice" },
    ],
  },
  {
    slug: "perspective-drawing-practice",
    title: "Perspective Drawing Practice: Boxes & Depth Drills",
    description:
      "Practice perspective drawing online with horizon lines, vanishing points, one-point and two-point box drills, and timed sketching sessions.",
    eyebrow: "Perspective",
    keywords: [
      "perspective drawing practice",
      "learn perspective drawing",
      "one point perspective exercises",
      "two point perspective practice",
      "drawing depth",
    ],
    intro:
      "Perspective drawing practice turns flat shapes into believable space. Start with the horizon, place the vanishing point, and build boxes until depth becomes automatic.",
    sections: [
      {
        heading: "Horizon and vanishing point first",
        paragraphs: [
          "Every perspective study begins with a horizon line (eye level) and one or more vanishing points. Draw these lightly before any object edges.",
          "If the horizon is wrong, boxes will lean and rooms will feel tilted — fix eye level before detail.",
        ],
      },
      {
        heading: "One-point perspective drills",
        paragraphs: ["Ideal for corridors, roads, and looking straight at a face of a cube."],
        list: [
          "Draw a box facing you, then extend edges to a single vanishing point",
          "Hallway with evenly spaced doors",
          "Railway or road narrowing to the horizon",
          "Interior room with one wall parallel to the picture plane",
        ],
      },
      {
        heading: "Two-point perspective practice",
        paragraphs: [
          "Use two vanishing points on the horizon when you see two sides of a box. Keep vertical lines straight up and down.",
        ],
        list: [
          "Stack three cubes at different angles",
          "Street corner with two building faces",
          "Furniture box-in before legs and texture",
          "City block simplified to pure volumes",
        ],
      },
      {
        heading: "Common perspective mistakes",
        paragraphs: [
          "Crossing vanishing points above or below the horizon without intent.",
          "Curving straight edges — perspective lines stay straight; only freehand wobble softens them.",
          "Ignoring foreshortening on circles (they become ellipses aligned to the view).",
        ],
      },
      {
        heading: "Timed perspective sketching session",
        paragraphs: [
          "Run 2-minute box storms, then one 10-minute scene. Use the perspective category references when you want architectural subjects under a timer.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Timed practice" },
      { href: "/category/perspective", label: "Perspective references" },
      { href: "/guides/object-sketching-practice", label: "Object sketching practice" },
      { href: "/guides/timed-drawing-exercises", label: "Timed drawing exercises" },
    ],
  },
  {
    slug: "drawing-hands-and-feet",
    title: "Drawing Hands and Feet: Structure & Timed Practice",
    description:
      "Learn to draw hands and feet with simple forms, joint landmarks, and timed practice drills so fingers, arches, and gestures stop looking stiff.",
    eyebrow: "Hands & feet",
    keywords: [
      "how to draw hands",
      "how to draw feet",
      "hand drawing practice",
      "foot drawing exercises",
      "anatomy hands feet sketch",
    ],
    intro:
      "Hands and feet fail when you draw every finger first. Block the palm, heel, and mass of the fingers as one unit, then split the digits.",
    sections: [
      {
        heading: "Hand structure in four shapes",
        paragraphs: [
          "Treat the hand as a palm box, a thumb wedge, a finger mitt, and a wrist cylinder. Gesture the action of the pose before any knuckles.",
        ],
        list: [
          "Palm as a slightly curved plane",
          "Thumb as a separate low wedge",
          "Four fingers as a mitten until the silhouette is right",
          "Knuckles as a rhythmic arc, not four equal dots",
        ],
      },
      {
        heading: "Foot structure for drawing",
        paragraphs: [
          "The foot is a wedge with a raised arch and a heel block. Toes are a short row on the front mass — draw the big toe group vs. small toes.",
        ],
        list: [
          "Heel ball + arch triangle",
          "Ankle bones (medial higher than lateral)",
          "Toe line as a soft curve, not a straight ruler",
          "Weight shift: which side of the foot is loaded?",
        ],
      },
      {
        heading: "Hand and foot drawing exercises",
        paragraphs: ["Rotate these so both sides of the brain stay engaged."],
        list: [
          "30-second gesture hands from life (your own)",
          "Mitten silhouettes only, then open into fingers",
          "Feet in shoe vs. bare — same underlying wedge",
          "Negative space between fingers for tricky grips",
          "Rotate a simple cup-hold from three angles",
        ],
      },
      {
        heading: "Common mistakes",
        paragraphs: [
          "Sausage fingers of equal length. Fingers taper and foreshorten.",
          "Flat feet with no arch or heel separation from toes.",
          "Symmetrical hands in every pose — break the mirror.",
        ],
      },
      {
        heading: "Practice hands and feet online",
        paragraphs: [
          "Use the hands and feet categories on SketchOverFlow for focused reference sets, then apply the mitten-first rule under a one-minute timer.",
        ],
      },
    ],
    related: [
      { href: "/category/hands", label: "Hand references" },
      { href: "/category/feet", label: "Foot references" },
      { href: "/guides/human-anatomy-drawing", label: "Human anatomy drawing" },
      { href: "/guides/pencil-sketch-practice", label: "Pencil sketch practice" },
    ],
  },
  {
    slug: "figure-drawing-for-beginners",
    title: "Figure Drawing for Beginners: Proportions & Gesture",
    description:
      "A beginner-friendly path into figure drawing — gesture, proportion landmarks, and short timed practice sessions you can start today.",
    eyebrow: "Figure drawing",
    keywords: [
      "figure drawing for beginners",
      "learn figure drawing",
      "beginner figure drawing practice",
      "how to draw the figure",
      "life drawing basics",
    ],
    intro:
      "Figure drawing for beginners does not require knowing every muscle. Learn to see the pose, place major masses, and practice short poses until proportion steadies.",
    sections: [
      {
        heading: "What beginners should ignore at first",
        paragraphs: [
          "Skip nipples, abs etching, and fashion details. Your first jobs are line of action, head–ribcage–pelvis, and balance.",
        ],
      },
      {
        heading: "The beginner figure drawing order",
        paragraphs: ["Follow this order on every page until it becomes habit."],
        list: [
          "Line of action in one stroke",
          "Three masses: head, ribcage, pelvis",
          "Limbs as simple lines with joint dots",
          "Silhouette check against the reference",
          "Only then light shapes or anatomy accents",
        ],
      },
      {
        heading: "Proportion landmarks that matter",
        paragraphs: [
          "Classic adult figure: about 7.5–8 heads tall (stylized art can differ). Useful checks:",
        ],
        list: [
          "Elvis line at mid-torso for arms at rest",
          "Navel vs. crotch as waist landmarks",
          "Knees near vertical mid of the legs",
          "Hands roughly face-size (varies with style)",
        ],
      },
      {
        heading: "Timed sessions for beginners",
        paragraphs: [
          "Start with 1–2 minute poses for two weeks, then add 5-minute constructions. Quality of observation beats long, stagnant renders.",
        ],
      },
      {
        heading: "Where to practice figure drawing online",
        paragraphs: [
          "Open human figure references, set a timer, and run the beginner order above. Pair with gesture drawing practice for warmer sessions.",
        ],
      },
    ],
    related: [
      { href: "/category/human-figure", label: "Human figure references" },
      { href: "/guides/gesture-drawing-practice", label: "Gesture drawing practice" },
      { href: "/guides/human-anatomy-drawing", label: "Human anatomy drawing" },
      { href: "/practice", label: "Start practice" },
    ],
  },
  {
    slug: "still-life-sketching",
    title: "Still Life Sketching Practice: Light, Shape & Form",
    description:
      "Practice still life sketching with everyday objects — shape breakdown, light direction, value studies, and timed drawing sessions for stronger art.",
    eyebrow: "Still life",
    keywords: [
      "still life sketching",
      "still life drawing practice",
      "everyday object still life",
      "light and shadow drawing",
      "composition exercises drawing",
    ],
    intro:
      "Still life sketching is controlled practice: you choose the light, the angle, and the difficulty. It builds the same eye you need for figures and scenes.",
    sections: [
      {
        heading: "Set up a simple still life",
        paragraphs: [
          "Three related objects, one window or lamp, plain background. Overlap two items so depth reads clearly.",
          "Change eye level often — bird’s-eye and worm’s-eye views retrain stale habits.",
        ],
      },
      {
        heading: "Shape breakdown before shading",
        paragraphs: [
          "Name sphere, cylinder, cube for each item. Draw construction lines through centers. Only after proportion is stable add cast shadows.",
        ],
      },
      {
        heading: "Light and shadow exercise",
        paragraphs: ["Use one light source so shapes stay consistent."],
        list: [
          "Map the terminator on a sphere and apple",
          "Cast shadow direction vs. light direction check",
          "Five-step value strip, then apply to a cup",
          "Negative shape between two bottles",
        ],
      },
      {
        heading: "Timed still life sketching sessions",
        paragraphs: [
          "Two-minute shape studies, then one eight-minute rendering. Rotate subjects weekly: kitchen tools, fruit, crumpled cloth, chairs.",
        ],
      },
      {
        heading: "Practice still life online",
        paragraphs: [
          "The still life and object drawing categories give instant subjects when your desk is empty. Treat each auto-advance frame like a studio setup.",
        ],
      },
    ],
    related: [
      { href: "/category/still-life", label: "Still life references" },
      { href: "/guides/object-sketching-practice", label: "Object sketching practice" },
      { href: "/guides/pencil-sketch-practice", label: "Pencil sketch practice" },
      { href: "/challenges", label: "Drawing challenges" },
    ],
  },
  {
    slug: "daily-sketch-habit",
    title: "Daily Sketch Habit: How to Practice Drawing Every Day",
    description:
      "Build a daily sketch habit with short timed sessions, streak tracking, and realistic goals — so drawing practice becomes automatic.",
    eyebrow: "Daily habit",
    keywords: [
      "daily sketch habit",
      "how to practice drawing daily",
      "drawing habit for beginners",
      "streak drawing practice",
      "short daily drawing routine",
    ],
    intro:
      "A daily sketch habit beats occasional marathon sessions. Shrink the commitment until skipping feels harder than drawing for ten minutes.",
    sections: [
      {
        heading: "Why short daily sketching wins",
        paragraphs: [
          "Skill compounds with frequency. Ten focused minutes every day trains observation and hand memory more reliably than a three-hour Sunday panic.",
        ],
      },
      {
        heading: "Design a habit that survives busy days",
        paragraphs: ["Attach sketching to an existing routine and remove friction."],
        list: [
          "Same time each day (morning coffee or evening wind-down)",
          "Gear ready: one pencil, one notebook, or bookmark /practice",
          "Minimum viable session: 10 minutes or 5 timed frames",
          "Track streaks — visual chains motivate",
          "Miss a day? Resume, don’t restart from zero guilt",
        ],
      },
      {
        heading: "Weekly theme structure",
        paragraphs: [
          "Themes reduce decision fatigue: Monday gesture, Tuesday objects, Wednesday perspective, Thursday anatomy, Friday long study, weekend wildcards.",
        ],
      },
      {
        heading: "Measure progress without vanity metrics",
        paragraphs: [
          "Compare week-old pages to today’s. Note one specific improvement (proportions, cleaner ellipses) and one target for next week.",
        ],
      },
      {
        heading: "Use challenges to stay accountable",
        paragraphs: [
          "Join active challenges on SketchOverFlow so external deadlines reinforce your personal streak. Pair a weekly challenge with your daily minimum.",
        ],
      },
    ],
    related: [
      { href: "/practice", label: "Start timed sketch practice" },
      { href: "/category/object-drawing", label: "Object drawing references" },
      { href: "/guides/human-anatomy-drawing", label: "Human anatomy drawing guide" },
      { href: "/guides/object-sketching-practice", label: "Object sketching practice" },
    ],
  },
]

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug)
}
