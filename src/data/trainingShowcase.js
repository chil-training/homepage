// The public training showcase on the homepage.
//
// Training themes live in Firestore behind a login, so the signed-out homepage
// cannot read them at build time. This static list is the public preview
// instead — edit it directly whenever the training offer changes.
//
// Shape of each entry:
//   {
//     title: "Understanding health data",         // card heading
//     description: "One or two sentences...",     // card body
//     audience: "For clinicians and analysts",     // optional footer line
//     accent: "teal",                              // a key from src/data/challengeAccents.js
//   }
//
// Every card links to /auth/register. With no entries the showcase section is
// not rendered at all.

export const TRAINING_SHOWCASE = [
  {
    title: "Understanding health data",
    description:
      "Where health data comes from, what it can tell you, and how to use it responsibly to improve care.",
    audience: "For clinicians, analysts and managers",
    accent: "teal",
  },
  {
    title: "AI and machine learning in health",
    description:
      "A practical introduction to machine learning and generative AI — what they can and cannot do in a clinical setting.",
    audience: "For anyone curious about AI",
    accent: "pink",
  },
  {
    title: "Human-centred design",
    description:
      "Design services and tools around the people who use them, from discovery research through to prototyping and testing.",
    audience: "For innovators, designers and service leads",
    accent: "orange",
  },
  {
    title: "Evaluation and impact",
    description:
      "How to measure whether a digital health intervention works, and explain the results to the people who make decisions.",
    audience: "For project leads and researchers",
    accent: "green",
  },
  {
    title: "HealthTech Innovation Bootcamp",
    description:
      "An intensive, team-based programme that takes an idea from problem to pitched prototype, with mentoring from clinicians, researchers and industry.",
    audience: "For students, founders and NHS staff",
    accent: "sky",
  },
  {
    title: "University CPD courses",
    description:
      "Accredited continuing professional development for health and care staff who want to build specialist data and innovation skills.",
    audience: "For practising professionals",
    accent: "burgundy",
  },
];
