import type { AppTranslations } from '../types.ts';

/** English texts of the app, loaded with it: every text of the site but those of the CV alone. */
export const enApp = {
  meta: {
    home: {
      title: 'Issoufi ADAM - Fullstack Developer',
      description:
        'Fullstack Node.js, TypeScript and React developer with {{years}} years of experience.',
    },
    notFound: {
      title: 'Page not found - Issoufi ADAM',
      description: 'This page does not exist.',
    },
    ogImageAlt: 'Issoufi ADAM, fullstack Node.js, TypeScript and React developer',
    siteName: 'Issoufi ADAM',
    ownerName: 'Issoufi ADAM',
    webApp: {
      name: 'Issoufi ADAM - Fullstack Developer',
      shortName: 'Issoufi ADAM',
      description:
        'Fullstack Node.js, TypeScript and React developer with {{years}} years of experience.',
    },
  },
  errors: {
    backHome: 'Back to home',
    notFound: {
      title: 'Page not found',
      message: 'The page {{path}} does not exist.',
      messageWithoutPath: 'This page does not exist.',
    },
    unexpected: {
      title: 'Something went wrong',
      message: 'This page could not be displayed. Reload it to try again.',
      reload: 'Reload the page',
    },
  },
  langToggle: {
    label: 'Language',
  },
  burgerMenu: {
    open: 'Open menu',
    close: 'Close menu',
  },
  skipLink: {
    text: 'Skip to content',
  },
  newTabLink: {
    notice: '(opens in a new tab)',
  },
  cv: {
    download: 'Download my CV',
    fullCv: 'View the full CV',
    short: 'CV',
    documentName: 'CV',
  },
  profiles: {
    github: 'GitHub',
    linkedIn: 'LinkedIn',
  },
  sections: {
    navLabel: 'Sections',
    about: 'About',
    experiences: 'Experience',
    projects: 'Projects',
    contact: 'Contact',
  },
  identity: {
    location: 'Paris, France',
    name: 'Issoufi ADAM',
    title: '<accent>Senior</accent> fullstack developer',
    technologies: 'Main technologies',
  },
  home: {
    heading: 'Issoufi ADAM, senior fullstack developer',
  },
  about: {
    lead: 'I have loved building websites / web applications <accent>since 2014</accent>.',
    discovery_one:
      'In 2017, I discovered <highlight>Node.js and React</highlight> during an internship, and I fell in love with them right away. So I specialized, and I have now been working with React for <highlight>{{count}} year</highlight>.',
    discovery_other:
      'In 2017, I discovered <highlight>Node.js and React</highlight> during an internship, and I fell in love with them right away. So I specialized, and I have now been working with React for <highlight>{{count}} years</highlight>.',
    react:
      'What I like about React is its philosophy, which gives me a lot of architectural freedom, and JSX, which lets me think about an interface and break it down naturally. It is an approach that suits me, and one that I have found in no other framework or library.',
    ai: 'Since 2023, I have been bringing AI into the way I work to be more productive. I started with GitHub Copilot as a smart autocomplete, then moved on to Cursor. And today, I use <highlight>Claude Code</highlight> for agentic development.',
  },
  experiences: {
    current: 'Current',
    period: '{{start}} to {{end}}',
    periodToNow: '{{start}} to present',
    technologies: 'Technologies',
    jobs: {
      sewan: {
        title: 'Senior fullstack developer',
        company: 'Sewan Groupe',
        text: "Core team of Sophia GO, Sewan's white-label B2B SaaS for telecom operators and resellers: the shared application foundation, product features end to end from the GraphQL API to the React screens (e-invoicing, permissions, time-based pricing), Python services and the shared component library, of which I am the lead.",
      },
      wibilong: {
        title: 'Fullstack developer',
        company: 'Wibilong',
        text: 'Back end and front end of three SaaS products (WiService V3, WiManager, WiSell) in a team of two developers: a Node.js REST API, AWS serverless functions documented with Swagger, and React screens built from the product mockups.',
      },
      supralog: {
        title: 'Fullstack developer, work-study',
        company: 'Supralog',
        text: "Complete redesign of the member area of the French Badminton Federation (NestJS microservices on Google Cloud, a React single-page app) and React redesign of Eurovent Certita's CLARIS information system.",
      },
      juniorMiageConcept: {
        title: 'PHP developer',
        company: 'Junior MIAGE Concept',
        text: "Redesign of Study SARL's class booking platform and development of its new booking module.",
      },
      beepeers: {
        title: 'React developer, internship',
        company: 'Beepeers',
        text: 'Website of the Dream Nation Festival 2017, with online payment (Weezevent) and ticket and hotel booking (Fasticket).',
      },
      espeNice: {
        title: 'Moodle administrator',
        company: 'ESPE de Nice',
        text: 'Administration of the Moodle e-learning platform: management of the CMS and of the courses.',
      },
    },
  },
  projects: {
    visitSite: 'Visit the site',
    sourceCode: 'GitHub',
    technologies: 'Technologies',
    names: {
      chess: 'Chess game',
      connectFour: 'Connect Four',
      audioPluginStore: 'Audio plugin store',
      calculator: 'Calculator',
    },
    types: {
      webApp: 'Web application',
    },
  },
  contact: {
    intro: 'Write to me directly:',
  },
  footer: {
    copyright: '© {{year}} Issoufi ADAM',
  },
} as const satisfies AppTranslations;
