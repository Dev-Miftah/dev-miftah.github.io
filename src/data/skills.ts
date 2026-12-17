export type SkillGroup = {
  id: string;
  title: string;
  blurb: string;
  items: string[];
};

/* Mirrors the six skill rows on the CV, so both stay in step */
export const skillGroups: SkillGroup[] = [
  {
    id: "mobile",
    title: "Mobile & desktop",
    blurb: "One codebase, three stores, native where it counts.",
    items: [
      "Flutter",
      "Dart",
      "iOS",
      "Android",
      "macOS desktop",
      "Windows desktop",
      "Platform channels (Swift)",
      "Responsive & custom UI",
      "Animations",
    ],
  },
  {
    id: "architecture",
    title: "Architecture",
    blurb: "Structure a team can still move fast in after a year.",
    items: [
      "Riverpod",
      "GetX",
      "Provider",
      "Clean Architecture",
      "MVVM",
      "go_router",
      "OOP & SOLID",
      "Reusable widget systems",
    ],
  },
  {
    id: "realtime",
    title: "Real-time & video",
    blurb: "Live rooms, calls and streams that hold up under load.",
    items: [
      "Agora",
      "ZEGOCLOUD",
      "LiveKit",
      "Live streaming",
      "Video & voice calls",
      "Real-time chat",
      "RTSP / HLS playback",
    ],
  },
  {
    id: "backend",
    title: "Backend & data",
    blurb: "The server side of a mobile product, owned end to end.",
    items: [
      "Firebase Auth",
      "Firestore",
      "Cloud Functions",
      "FCM",
      "REST APIs",
      "SQLite",
      "SharedPreferences",
    ],
  },
  {
    id: "features",
    title: "Product features",
    blurb: "The pieces every client asks for, already solved.",
    items: [
      "Google Maps",
      "Live tracking",
      "Payment gateways",
      "Push notifications",
      "AdMob monetization",
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    blurb: "Shipping is a skill. Review guidelines included.",
    items: [
      "Git",
      "GitHub Actions CI",
      "Unit & integration testing",
      "App Store Connect",
      "Google Play Console",
      "Figma handoff",
      "Agile",
    ],
  },
];
