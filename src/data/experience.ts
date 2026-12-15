export type Job = {
  role: string;
  org: string;
  note?: string;
  badge?: string;
  period: string;
  current: boolean;
  points: string[];
};

export const jobs: Job[] = [
  {
    role: "Lead Flutter Developer",
    org: "Anexa Soft",
    note: "Remote software agency",
    period: "Feb 2026 — Present",
    current: true,
    points: [
      "Lead Flutter development for client products on iOS and Android: app architecture, code standards and release quality.",
      "Turn client requirements into scope, milestones and estimates, and deliver from kickoff to store launch.",
      "Review code and set up shared foundations (clean architecture, Riverpod, GetX) so the team ships consistently.",
    ],
  },
  {
    role: "Freelance Flutter Developer",
    org: "Upwork & own Google Play portfolio",
    badge: "Top Rated · 100% JSS",
    period: "Feb 2022 — Present",
    current: true,
    points: [
      "Shipped 20+ apps to the App Store and Google Play, owning submission, review guidelines and policy compliance.",
      "Built multiple live streaming, video/voice calling and real-time chat apps on Agora, ZEGOCLOUD and LiveKit.",
      "Delivered live map tracking, payment gateways, push notifications and AdMob on Firebase and REST APIs, with repeat clients.",
    ],
  },
];

export const education = [
  { title: "Bachelor of Arts (B.A.)", org: "National University — Moulvibazar Govt. College", year: "2018" },
  { title: "Flutter App Development", org: "Ostad", year: "2024" },
  { title: "Flutter App Development", org: "ICT Division, Govt. of Bangladesh", year: "2022" },
];

export const languages = [
  { name: "English", level: "Fluent (professional)" },
  { name: "Bengali", level: "Native" },
];
