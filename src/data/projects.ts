export type Category = "app" | "dashboard" | "web" | "ui";

export type Shot = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  title: string;
  name: string;
  tagline: string;
  summary: string;
  category: Category;
  /** Pulls the card to full width in the grid */
  feature?: boolean;
  accent: string;
  cover: { src: string; alt: string; width: number; height: number };
  icon?: string;
  tech: string[];
  facts: { label: string; value: string }[];
  highlights: string[];
  links: { label: string; href: string; primary?: boolean }[];
  gallery: Shot[];
};

export const CATEGORY_LABEL: Record<Category | "all", string> = {
  all: "All work",
  app: "Apps",
  dashboard: "Dashboards",
  web: "Web",
  ui: "UI design",
};

/* Covers are all 5:3; shot dimensions vary per project, so each set declares its own. */
const cover = (slug: string, alt: string, width = 1600, height = 960) => ({
  src: `/work/${slug}/cover.webp`,
  alt,
  width,
  height,
});

const shots = (
  slug: string,
  size: [number, number],
  entries: [alt: string, caption: string][],
): Shot[] =>
  entries.map(([alt, caption], i) => ({
    src: `/work/${slug}/shot-${i + 1}.webp`,
    alt,
    caption,
    width: size[0],
    height: size[1],
  }));

export const projects: Project[] = [
  // ── Home Cams ───────────────────────────────────────────────────────────
  {
    slug: "home-cams",
    title: "Home Cams",
    name: "IP Camera Viewer",
    tagline:
      "A free, open-source app that keeps IP cameras live on Mac, Windows, Android and iPhone — no time limits, no subscription and no cloud in between.",
    summary:
      "Camera makers cut live view after a few minutes and push you to a paid cloud plan. Home Cams plays each camera's own RTSP stream over the local network instead, so live view lasts as long as the window is open — with a GPU night filter, motion zones that tell people from leaves, and streams that heal themselves. Version 2 took the whole thing cross-platform: every feature on every platform, from one Flutter codebase.",
    category: "app",
    feature: true,
    accent: "#4FC3F7",
    cover: cover("home-cams", "Home Cams showing four live cameras in a grid", 1280, 768),
    icon: "/work/home-cams/icon.webp",
    tech: [
      "Flutter",
      "Dart",
      "media_kit (libmpv, FFmpeg)",
      "GLSL shaders",
      "Apple Vision",
      "TensorFlow Lite",
      "Swift platform channels",
      "RTSP",
      "ONVIF",
      "HLS",
      "GitHub Actions",
    ],
    facts: [
      { label: "Type", value: "Open-source product" },
      { label: "Role", value: "Design, development, testing, release" },
      { label: "Platform", value: "macOS, Windows, Android, iPhone & iPad" },
      { label: "Release", value: "v2.0.0 · December 2026" },
      { label: "Licence", value: "MIT" },
    ],
    highlights: [
      "One Flutter codebase on five platforms, with no feature held back on any of them — the v2 release added Windows, Android, iPhone and iPad to the Mac app.",
      "Low-latency RTSP pipeline on media_kit — only the camera in full view streams HD, which keeps CPU use down.",
      "Night filter written as a GLSL shader on the GPU, switched on automatically when infrared frames are detected.",
      "Motion engine in a Dart isolate: background model, blob tracking, gust and flash rejection, and tracking that keeps up when a slower device drops the frame rate.",
      "Person detection on two stacks behind one interface — Apple Vision through a Swift platform channel, and a bundled EfficientDet-Lite0 model on TensorFlow Lite for Windows and Android.",
      "ONVIF WS-Discovery with WS-Security, raw-socket RTSP probing with Digest auth, and Hikvision SADP, all built in-house.",
      "A touch layout for phones and tablets: cameras in a scrolling list, hold to reorder, settings as a bottom sheet, swipe between cameras, and Android's Back gesture unwinding the stack a step at a time.",
      "Streams recover on their own after freezes, Wi-Fi drops, IP changes or corrupted frames, and fall back HD → SD.",
      "End-to-end tests run against a fake RTSP/ONVIF camera on macOS, Windows, the Android emulator and the iOS simulator in CI.",
    ],
    links: [
      { label: "View on GitHub", href: "https://github.com/Dev-Miftah/home-cams", primary: true },
      { label: "Download", href: "https://github.com/Dev-Miftah/home-cams/releases/latest" },
    ],
    gallery: [
      ...shots("home-cams", [1280, 768], [
        ["Home Cams welcome screen with add and discover buttons", "First launch — add a camera or let the app find them"],
        ["Brand picker listing EZVIZ, Hikvision, Dahua, Reolink and TP-Link Tapo", "Presets for eight brands, plus any RTSP camera"],
        ["One camera in full view in HD with playback controls", "Full view in HD with quick controls"],
        ["Night vision frame split: unfiltered left, Strong night filter right", "The GPU night filter: original and Strong"],
        ["Motion zones drawn over a street: an area box and a crossing strip", "Motion zones — area boxes and crossing strips"],
        ["Per-camera settings for login, night filter, motion and sound", "Per-camera settings"],
      ]),
      // v2 shots, in the order the platforms arrived
      { src: "/work/home-cams/shot-7.webp", alt: "Four cameras in a grid in the Windows app", caption: "The same grid on Windows 10 and 11", width: 1028, height: 749 },
      { src: "/work/home-cams/shot-8.webp", alt: "Cameras in a scrolling list on an Android phone", caption: "On a phone the cameras scroll in a list", width: 540, height: 1200 },
      { src: "/work/home-cams/shot-9.webp", alt: "Camera settings open as a bottom sheet on iPhone", caption: "Settings as a bottom sheet on iPhone and iPad", width: 540, height: 1174 },
    ],
  },

  // ── OCR Scanner ─────────────────────────────────────────────────────────
  {
    slug: "ocr-scanner",
    title: "OCR Scanner",
    name: "Offline Document OCR",
    tagline:
      "Scan documents and turn them into text on your phone, in 120+ languages, without sending a single page to the cloud.",
    summary:
      "Most scanner apps upload your pages to a server to read them, ask for an account, or lock OCR behind a subscription. This one carries Tesseract 5 compiled into the app, so recognition, editing, search and history all run on the device — and keep working in airplane mode.",
    category: "app",
    feature: true,
    accent: "#2E5BFF",
    cover: cover("ocr-scanner", "OCR Scanner: corner adjust, the home screen, and a receipt with word boxes", 1600, 976),
    icon: "/work/ocr-scanner/icon.webp",
    tech: [
      "Flutter",
      "Dart",
      "Dart FFI",
      "Tesseract 5.5",
      "OpenCV",
      "Riverpod",
      "go_router",
      "drift (SQLite)",
      "GitHub Actions",
    ],
    facts: [
      { label: "Type", value: "Open-source product" },
      { label: "Role", value: "Design, development, testing, release" },
      { label: "Platform", value: "Android, iOS & desktop" },
      { label: "Release", value: "v0.1.0 · December 2026" },
      { label: "Licence", value: "Apache-2.0" },
    ],
    highlights: [
      "tesseract_ffi: a Dart FFI binding to Tesseract 5.5, built from source with Leptonica by a Dart build hook — no prebuilt binaries, with progress, cancellation, word boxes and orientation detection.",
      "ocr_kit: a pure-Dart OCR layer running the engine on a background isolate, with OpenCV handling deskew, denoise, binarise, edge detection and perspective correction.",
      "Live page outline in the camera that shoots by itself once the page holds still, plus corner drag with a magnifier.",
      "120+ languages and 37 scripts, downloadable in fast, standard or best quality — resumable, cancellable and checksum-verified.",
      "Confidence score on every result, and word boxes that highlight doubtful words in red.",
      "Searchable history in drift/SQLite, filterable by date, with swipe-to-delete and undo.",
      "Light and dark themes, Material You, and a full Bangla translation of the interface.",
      "No account, no ads, no analytics: the only network call the app makes is a language download you start yourself.",
    ],
    links: [
      { label: "View on GitHub", href: "https://github.com/Dev-Miftah/ocr-scanner", primary: true },
      { label: "Download APK", href: "https://github.com/Dev-Miftah/ocr-scanner/releases/latest" },
    ],
    gallery: shots("ocr-scanner", [540, 1200], [
      ["OCR Scanner home screen with scan, images and PDF actions over the recognition history", "History on the home screen"],
      ["Adjusting the four corners of a photographed page", "Edge detection and corner adjust"],
      ["Recognised Bangla text with confidence, word count and language", "Bangla text, recognised offline"],
      ["A receipt with a box drawn around every recognised word", "Word boxes and confidence"],
      ["Language manager with Bangla installed and Amharic downloading", "Download only the languages you need"],
      ["History filtered to the last 7 days", "Filter the history by date"],
      ["Home screen in dark mode", "Dark mode"],
      ["The app interface translated into Bangla", "Interface in English and Bangla"],
    ]),
  },

  // ── EcoLogistik ─────────────────────────────────────────────────────────
  {
    slug: "ecologistik",
    title: "EcoLogistik",
    name: "Shared Transport & Delivery",
    tagline:
      "Every day countless trips run with empty space, while someone else needs something moved along the same route. EcoLogistik matches the two.",
    summary:
      "A German logistics app where drivers publish the trips they are already making and customers search for space along their route. Live Google Maps tracking, in-app chat between driver and customer, push notifications and Firebase auth, shipped to both stores in three languages.",
    category: "app",
    feature: true,
    accent: "#2DBE6C",
    cover: cover("ecologistik", "EcoLogistik app cover with three phone screens"),
    icon: "/work/ecologistik/icon.webp",
    tech: [
      "Flutter",
      "Dart",
      "GetX",
      "Firebase Auth",
      "Firestore",
      "Cloud Functions",
      "FCM",
      "Google Maps",
      "Localization (EN/DE/RU)",
    ],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Flutter development, end to end" },
      { label: "Platform", value: "iOS & Android" },
      { label: "Market", value: "Germany, expanding" },
      { label: "Status", value: "Live on both stores" },
    ],
    highlights: [
      "Two roles in one codebase — a driver publishes a trip, a customer searches it — sharing the same trip model and flow.",
      "Live route tracking on Google Maps, from pickup to drop-off.",
      "Real-time chat so driver and customer can agree the details before the trip.",
      "Firebase auth with email verification, Firestore for trips, Cloud Functions and FCM for reminders.",
      "Shipped in English, German and Russian, with in-app language switching.",
      "Reporting and moderation tools so the community stays safe.",
    ],
    links: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.eifelflow.ecologistik",
        primary: true,
      },
      { label: "App Store", href: "https://apps.apple.com/de/app/ecologistik/id6760197413" },
    ],
    gallery: shots("ecologistik", [422, 915], [
      ["EcoLogistik welcome screen asking the user to continue as driver or customer", "One app, two roles"],
      ["Driver dashboard with trip reminder, completed trips and upcoming trips", "Driver dashboard"],
      ["Trip summary step four of four with route and vehicle details", "Publishing a trip, step 4 of 4"],
      ["My Trips list showing upcoming trips with space available badges", "My Trips, with live capacity"],
      ["Find Your Trip search with start, destination and travel date", "Customers search along their route"],
      ["Trip details with route, date, vehicle and a message driver button", "Trip details"],
      ["In-app chat between a customer and a driver in German", "Chat before you commit"],
      ["Report user screen with reason field and previous reports", "Reporting and moderation"],
    ]),
  },

  // ── Pro Live ────────────────────────────────────────────────────────────
  {
    slug: "pro-live",
    title: "Pro Live",
    name: "Video Lives & Audio Rooms",
    tagline:
      "A social live streaming app for video lives and audio rooms, with gifts, levels, VIP and a store that keep hosts and viewers coming back.",
    summary:
      "Two live formats behind one Go Live button: a camera stream with chat and gifts, or a voice room with guest seats. Underneath sits an economy — coins, diamonds, levels, badges, VIP and a cosmetics store with expiry dates — that had to read clearly enough for a first-time viewer to trust it.",
    category: "app",
    accent: "#2196F3",
    cover: cover("pro-live", "Pro Live app cover with three phone screens"),
    icon: "/work/pro-live/icon.webp",
    tech: ["Flutter", "Dart", "Live video SDK", "Real-time chat", "Firebase", "Android", "Google Play"],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Flutter development" },
      { label: "Platform", value: "Android" },
      { label: "Category", value: "Social · Live streaming" },
      { label: "Status", value: "Live on Google Play" },
    ],
    highlights: [
      "One Go Live screen that branches into video or audio without making the user choose twice.",
      "Audio rooms with guest seats so several people hold the room at once.",
      "Animated virtual gifts, levels, badges and leaderboards that reward regular hosts.",
      "A wallet people can actually read: coins in, diamonds out, exchange in between.",
      "Store and My Bag for profile frames and room templates, each with a visible expiry.",
      "Report, block and moderation tools built into every room.",
    ],
    links: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.pro.prolive",
        primary: true,
      },
    ],
    gallery: shots("pro-live", [620, 1377], [
      ["Pro Live home feed with All, Following, PK and Party tabs over live tiles", "Home feed — every live format in one scroll"],
      ["Host profile with coins, diamonds, level, VIP and store entries", "Host profile and wallet"],
      ["Start Live screen with a title field and video or audio choice", "One screen to go live"],
      ["A video live with the chat bar and gift controls on screen", "Video live with chat and gifts"],
      ["An audio room with four guest seats around a themed background", "Audio room with guest seats"],
      ["Store listing profile frames and room templates priced in coins", "Cosmetics store"],
      ["My Bag showing owned frames and templates with expiry dates", "My Bag, with clear expiry terms"],
      ["System messages screen with a welcome notice", "System messages"],
    ]),
  },

  // ── StreamDoing ─────────────────────────────────────────────────────────
  {
    slug: "streamdoing",
    title: "StreamDoing",
    name: "Live Streaming & Chat",
    tagline:
      "A social live streaming app where people go live, host audio party rooms, take on PK battles and chat in real time.",
    summary:
      "Three live formats in one app — video lives, audio party rooms and PK matches where two hosts go head to head while viewers cheer with gifts. The discovery feed is tuned to keep rooms full, and the overlays stay out of the way of the person on camera.",
    category: "app",
    accent: "#E91E8C",
    cover: cover("streamdoing", "StreamDoing app cover with three phone screens"),
    icon: "/work/streamdoing/icon.webp",
    tech: ["Flutter", "Dart", "Live video SDK", "Real-time chat", "Firebase", "Android", "Google Play"],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Flutter development" },
      { label: "Platform", value: "Android" },
      { label: "Category", value: "Social · Live streaming" },
      { label: "Status", value: "Live on Google Play" },
    ],
    highlights: [
      "Three live formats — video, audio party rooms and PK — sharing one room engine.",
      "PK matches: two hosts head to head, viewers deciding it with gifts.",
      "Real-time chat and animated gifts layered over live video without covering the host.",
      "A trending feed that surfaces rooms with momentum, so new hosts still get seen.",
      "Follow and notifications, so viewers catch a host the moment they go live.",
    ],
    links: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.app.StreamDoing",
        primary: true,
      },
    ],
    gallery: shots("streamdoing", [620, 1344], [
      ["Trending lives feed with video call tiles", "Trending lives"],
      ["Real-time chat layered over a live video stream", "Real-time chat over video"],
      ["Party rooms list with room names and member counts", "Audio party rooms"],
      ["PK matches screen showing hosts paired head to head", "PK matches"],
      ["A party live room with twelve guest seats", "Party live, twelve seats"],
    ]),
  },

  // ── GLOBIZ ──────────────────────────────────────────────────────────────
  {
    slug: "globiz",
    title: "GLOBIZ",
    name: "Marketplace App",
    tagline:
      "A marketplace that connects buyers and sellers across electronics, vehicles, real estate and services.",
    summary:
      "List anything, find anything, and talk to the seller without leaving the app. Built on a reusable custom widget library so new categories and listing types could be added quickly rather than rebuilt each time.",
    category: "app",
    accent: "#F07C22",
    cover: cover("globiz", "GLOBIZ marketplace app cover with three phone screens"),
    icon: "/work/globiz/icon.webp",
    tech: ["Flutter", "Dart", "GetX", "Firebase", "Google Maps", "FCM"],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Flutter development" },
      { label: "Platform", value: "Android" },
      { label: "Market", value: "Kenya" },
      { label: "Status", value: "Live on Google Play" },
    ],
    highlights: [
      "One listing flow covering electronics, vehicles, property, farm and services.",
      "Search with filters, sort, price range and a map view of what is nearby.",
      "Listings priced and localised for the Kenyan market.",
      "In-app chat and offers between buyer and seller.",
      "Seller stores with verified badges and their own listing pages.",
      "A reusable custom widget library underneath, so a new category is configuration rather than new screens.",
    ],
    links: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.app.globiz",
        primary: true,
      },
    ],
    gallery: shots("globiz", [620, 1102], [
      ["GLOBIZ car category browser", "Browse by category"],
      ["A Toyota Hilux listing with price, description and chat", "A listing, with chat and offers"],
      ["Marketplace search results for land plots with filters and map view", "Search, filter and map view"],
      ["Trending Now feed and a map of listings nearby", "Trending, and what is nearby"],
      ["Browse Categories panel beside a vehicle listing and its map directions", "Categories, listings and directions"],
    ]),
  },

  // ── RealLive admin ──────────────────────────────────────────────────────
  {
    slug: "reallive-admin",
    title: "RealLive",
    name: "Live Streaming Admin Panel",
    tagline:
      "One dashboard to run a live streaming business: hosts, agencies, coins, rewards and moderation, all in one place.",
    summary:
      "The back office behind a live streaming platform. Platform stats at the top, then agencies, hosts, coin transactions, rewards and the moderation queue — the screens an operations team lives in all day, so density mattered more than decoration.",
    category: "dashboard",
    accent: "#B4392F",
    cover: cover("reallive-admin", "RealLive admin panel dashboard"),
    tech: ["React", "Vite", "Tailwind CSS", "Node.js", "Express", "REST API"],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Anexa Soft team project" },
      { label: "Platform", value: "Web admin panel" },
      { label: "Industry", value: "Social · Live streaming" },
      { label: "Access", value: "Private internal tool" },
    ],
    highlights: [
      "Platform-wide stats — users, hosts, agencies, coins and revenue — on one screen.",
      "Agency and host management with levels, earnings and payout state.",
      "Coin and diamond transaction history, searchable and exportable.",
      "Moderation queue for reports, with a clear audit trail of who acted and when.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("reallive-admin", [1400, 637], [
      ["RealLive admin dashboard with platform statistics", "Platform overview"],
      ["Agency and host management table", "Agencies and hosts"],
      ["Live streams and transaction tables", "Live streams and coin history"],
    ]),
  },

  // ── Revexa ──────────────────────────────────────────────────────────────
  {
    slug: "revexa",
    title: "Revexa",
    name: "Sales Analytics Dashboard",
    tagline:
      "A sales dashboard that shows a store owner how today is going, what is selling and where customers come from, at a glance.",
    summary:
      "Orders, products, customers and revenue for an online store in one view. Built so the first five seconds answer the only question an owner opens it for: is today better or worse than yesterday?",
    category: "dashboard",
    accent: "#6D7BF7",
    cover: cover("revexa", "Revexa sales analytics dashboard"),
    tech: ["React", "TypeScript", "Tailwind CSS", "Chart rendering", "REST API"],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Anexa Soft team project" },
      { label: "Platform", value: "Web dashboard" },
      { label: "Industry", value: "E-commerce & retail" },
    ],
    highlights: [
      "Today's sales, earnings and visitor insight above the fold.",
      "Revenue trend with a comparison line against the previous period.",
      "Top products and customer fulfilment, ranked rather than listed.",
      "Dark interface tuned for people who keep it open all day.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("revexa", [1400, 840], [
      ["Revexa dashboard with sales figures and revenue chart", "Sales overview"],
      ["Product and customer analytics tables", "Products and customers"],
    ]),
  },

  // ── Healio ──────────────────────────────────────────────────────────────
  {
    slug: "healio",
    title: "Healio",
    name: "Personal Health Dashboard",
    tagline:
      "A friendly health dashboard that turns vitals, activity and appointments into something people actually want to check every day.",
    summary:
      "Blood sugar, heart rate, blood pressure, BMI, body measurements and upcoming appointments in one warm, legible view — the opposite of the clinical dashboards this category usually ships.",
    category: "web",
    accent: "#E8C33D",
    cover: cover("healio", "Healio personal health dashboard"),
    tech: ["React", "TypeScript", "Tailwind CSS", "Chart rendering"],
    facts: [
      { label: "Type", value: "Client project" },
      { label: "Role", value: "Anexa Soft team project" },
      { label: "Platform", value: "Web app" },
      { label: "Industry", value: "Health & wellness" },
    ],
    highlights: [
      "Vitals as cards with a trend sparkline, not a wall of numbers.",
      "BMI calculator and body measurements tied to the same record.",
      "Activity growth over the year, and appointments in the same scroll.",
      "A palette that reads as reassuring rather than clinical.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("healio", [1400, 875], [
      ["Healio health overview with vitals and BMI calculator", "Health overview"],
      ["Activity growth chart and appointment calendar", "Activity and appointments"],
    ]),
  },

  // ── Sanchay ─────────────────────────────────────────────────────────────
  {
    slug: "sanchay",
    title: "Sanchay",
    name: "Mobile Wallet App UI",
    tagline:
      "A wallet that puts the balance and the four things people do most up front, and leaves the clutter out.",
    summary:
      "Balance, send, request, bills and top-up on the first screen; everything else one level down. Designed around the savings goal rather than the transaction list, because that is what people open a wallet to check.",
    category: "ui",
    accent: "#19A974",
    cover: cover("sanchay", "Sanchay wallet app UI on three phones"),
    tech: ["Figma", "Flutter", "Dart", "Biometric auth"],
    facts: [
      { label: "Role", value: "UX & UI design" },
      { label: "Platform", value: "iOS & Android" },
      { label: "Industry", value: "Fintech" },
      { label: "Market", value: "Bangladesh" },
    ],
    highlights: [
      "Balance, savings goal and four primary actions above the fold.",
      "Send money as a numeric keypad flow with slide-to-confirm.",
      "Spending insights broken down by category, with a weekly bar chart.",
      "Biometric unlock on open.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("sanchay", [1400, 840], [
      ["Sanchay wallet screens: home, send money and insights", "Home, send money and insights"],
    ]),
  },

  // ── Kenakata ────────────────────────────────────────────────────────────
  {
    slug: "kenakata",
    title: "Kenakata",
    name: "E-commerce Storefront",
    tagline:
      "A storefront for a Bangladeshi retailer: quick to browse on a phone and built around the ways people here actually pay.",
    summary:
      "A retail storefront designed for the local market first — bKash, Nagad and cash on delivery as first-class options, not an afterthought at checkout, and a category grid that survives a slow connection.",
    category: "web",
    accent: "#C9622B",
    cover: cover("kenakata", "Kenakata e-commerce storefront"),
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL", "bKash & Nagad APIs"],
    facts: [
      { label: "Role", value: "UX & UI design" },
      { label: "Platform", value: "Web, responsive" },
      { label: "Industry", value: "Retail & e-commerce" },
      { label: "Market", value: "Bangladesh" },
    ],
    highlights: [
      "Category-first browsing that works on a phone on mobile data.",
      "bKash, Nagad, card and cash on delivery surfaced before checkout.",
      "Seasonal campaign banner built into the layout, not bolted on.",
      "Delivery time, returns and support stated on the storefront itself.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("kenakata", [1400, 840], [
      ["Kenakata storefront with campaign banner and product grid", "Storefront and campaign"],
    ]),
  },

  // ── Pathshala ───────────────────────────────────────────────────────────
  {
    slug: "pathshala",
    title: "Pathshala",
    name: "Online Learning Platform",
    tagline:
      "A learning platform that keeps people moving through a course with short lessons, quizzes and a mentor to ask.",
    summary:
      "Job-ready courses in Bangla and English. The hard problem is not video delivery, it is completion — so streaks, quizzes, live classes and a mentor you can actually reach are built into the course page rather than hidden in a dashboard.",
    category: "web",
    accent: "#6C4BF4",
    cover: cover("pathshala", "Pathshala online learning platform"),
    tech: ["Next.js", "TypeScript", "NestJS", "PostgreSQL", "HLS video", "WebRTC"],
    facts: [
      { label: "Role", value: "UX & UI design" },
      { label: "Platform", value: "Web & mobile" },
      { label: "Industry", value: "Education" },
      { label: "Market", value: "Bangladesh" },
    ],
    highlights: [
      "Self-paced video, live classes, quizzes and certificates in one course page.",
      "Streaks and reminders aimed squarely at completion rate.",
      "Mentor Q&A attached to the lesson, not a separate support inbox.",
      "Offline downloads for learners on patchy connections.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("pathshala", [1400, 840], [
      ["Pathshala course catalogue with popular courses", "Course catalogue"],
    ]),
  },

  // ── Karmi HR ────────────────────────────────────────────────────────────
  {
    slug: "karmi",
    title: "Karmi HR",
    name: "HR & Payroll Platform",
    tagline:
      "An HR platform that turns attendance into payroll in four clear steps, with no spreadsheets in between.",
    summary:
      "Attendance for 186 employees across three offices, with remote check-ins and leave, feeding straight into payroll. The attendance heatmap is the centre of the product: a manager should see the month's shape before reading a single number.",
    category: "dashboard",
    accent: "#4C8C5A",
    cover: cover("karmi", "Karmi HR attendance dashboard"),
    tech: ["Next.js", "TypeScript", "NestJS", "PostgreSQL", "Redis", "Flutter"],
    facts: [
      { label: "Role", value: "UX & UI design" },
      { label: "Platform", value: "Web & mobile" },
      { label: "Industry", value: "HR tech" },
      { label: "Users", value: "HR, managers, employees" },
    ],
    highlights: [
      "Ten-day attendance heatmap across every department on one screen.",
      "Present, on leave, late and remote counted live at the top.",
      "GPS check-in from the companion mobile app.",
      "Attendance flows into payroll without a manual export step.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("karmi", [1400, 840], [
      ["Karmi HR attendance dashboard with department heatmap", "Attendance heatmap"],
    ]),
  },

  // ── Bikri ───────────────────────────────────────────────────────────────
  {
    slug: "bikri",
    title: "Bikri",
    name: "POS & Inventory Dashboard",
    tagline:
      "A POS for shops with more than one branch: owners see the day as it happens, and cashiers check out in a few taps.",
    summary:
      "Revenue, orders, average basket and low-stock alerts across every branch, plus a checkout flow fast enough for a queue. Built offline-first, because a till that stops when the internet does is not a till.",
    category: "dashboard",
    accent: "#7A3FF2",
    cover: cover("bikri", "Bikri POS and inventory dashboard"),
    tech: ["React", "TypeScript", "Node.js", "PostgreSQL", "IndexedDB", "WebSockets"],
    facts: [
      { label: "Role", value: "UX & UI design" },
      { label: "Platform", value: "Web & tablet" },
      { label: "Industry", value: "Retail" },
      { label: "Users", value: "Shop owners & cashiers" },
    ],
    highlights: [
      "Revenue, orders and average basket per branch, updating live.",
      "Low-stock alerts that name the items needing reorder, not just a count.",
      "Branch share and top products ranked side by side.",
      "Offline-first checkout on IndexedDB, syncing when the connection returns.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("bikri", [1400, 840], [
      ["Bikri sales overview with revenue chart and branch share", "Sales overview"],
    ]),
  },

  // ── DaktarDesk ──────────────────────────────────────────────────────────
  {
    slug: "daktardesk",
    title: "DaktarDesk",
    name: "Clinic Management SaaS",
    tagline:
      "A clinic system that shows reception who is free, shows doctors the full patient history, and keeps billing in the same place.",
    summary:
      "One schedule covering four doctors on duty, with appointments, check-ins, wait time and revenue read off the same board. The design problem is that reception, doctors and admins all need the same day to look different.",
    category: "dashboard",
    accent: "#2BA88B",
    cover: cover("daktardesk", "DaktarDesk clinic schedule dashboard"),
    tech: ["Next.js", "TypeScript", "NestJS", "PostgreSQL", "Redis", "SMS gateway"],
    facts: [
      { label: "Role", value: "UX & UI design" },
      { label: "Platform", value: "Web app (SaaS)" },
      { label: "Industry", value: "Healthcare" },
      { label: "Users", value: "Reception, doctors, admins" },
    ],
    highlights: [
      "Day schedule across every doctor on duty, colour-coded by appointment type.",
      "Appointments, check-ins, average wait and revenue counted live.",
      "Patient history, prescriptions and lab reports on the same record.",
      "SMS reminders to cut no-shows.",
    ],
    links: [{ label: "Discuss a similar project", href: "#contact", primary: true }],
    gallery: shots("daktardesk", [1400, 840], [
      ["DaktarDesk today's schedule across four doctors", "Today's schedule"],
    ]),
  },
];

