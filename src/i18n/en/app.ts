import type { AppTranslations } from '../types.ts';

/** English texts of the app, loaded with it: every text of the site but those of the CV alone. */
export const enApp = {
  meta: {
    home: {
      title: 'Issoufi ADAM - Senior Fullstack Developer',
      description:
        'Senior fullstack developer (Node.js, TypeScript, React) with {{years}} years of experience.',
    },
    notFound: {
      title: 'Page not found - Issoufi ADAM',
      description: 'This page does not exist.',
    },
    ogImageAlt: 'Issoufi ADAM, senior fullstack developer (Node.js, TypeScript, React)',
    siteName: 'Issoufi ADAM',
    ownerName: 'Issoufi ADAM',
    webApp: {
      name: 'Issoufi ADAM - Senior Fullstack Developer',
      shortName: 'Issoufi ADAM',
      description:
        'Senior fullstack developer (Node.js, TypeScript, React) with {{years}} years of experience.',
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
    interest: 'I am interested in React and Node.js roles with a design system to build or grow.',
    technologies: 'Main technologies',
  },
  home: {
    heading: 'Issoufi ADAM, senior fullstack developer',
  },
  about: {
    lead: "My strong point is <accent>design systems</accent>: I am the go-to person for Sewan's, and my project Fanal has its own.",
    discovery_one:
      'I have loved building websites / web applications since 2014. In 2017, I discovered <highlight>Node.js and React</highlight> during an internship, and I fell in love with them right away. So I specialized, and I have now been working with React for <highlight>{{count}} year</highlight>.',
    discovery_other:
      'I have loved building websites / web applications since 2014. In 2017, I discovered <highlight>Node.js and React</highlight> during an internship, and I fell in love with them right away. So I specialized, and I have now been working with React for <highlight>{{count}} years</highlight>.',
    react:
      'What I like about React is its philosophy, which gives me a lot of architectural freedom, and JSX, which lets me think about an interface and break it down naturally. It is an approach that suits me, and one that I have found in no other framework or library.',
    ai: 'Since 2023, I have been bringing AI into the way I work to be more productive. I started with GitHub Copilot as a smart autocomplete, then moved on to Cursor. And today, I use <highlight>Claude Code</highlight> for agentic development.',
  },
  experiences: {
    current: 'Current',
    currentInTitle: ', current',
    period: '{{start}} to {{end}}',
    periodToNow: '{{start}} to present',
    technologies: 'Technologies',
    showEarlier_one: 'Show the earlier job',
    showEarlier_other: 'Show the {{count}} earlier jobs',
    hideEarlier: 'Hide',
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
        title: 'Fullstack developer',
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
    tryIt: 'Try it',
    sourceCode: 'GitHub',
    designSystem: 'Design system',
    api: 'API',
    technologies: 'Technologies',
    animation: {
      pause: 'Pause the {{name}} animation',
      play: 'Play the {{name}} animation',
      pauseUnnamed: 'Pause the animation',
      playUnnamed: 'Play the animation',
    },
    filters: {
      label: 'Filter the projects',
      all: 'All',
      designSystem: 'Design system',
      api: 'API',
      count_one: ', {{count}} project',
      count_other: ', {{count}} projects',
    },
    names: {
      fanal: 'Fanal',
      chess: 'Chess game',
      connectFour: 'Connect Four',
      audioPlugins: 'Audio plugins',
      calculator: 'Calculator',
    },
    types: {
      saas: 'SaaS',
      game: 'Game',
      catalog: 'Catalog',
      tool: 'Tool',
    },
    descriptions: {
      fanal:
        'A post scheduler for Facebook, LinkedIn, YouTube, TikTok and X: calendar, team roles, review before publishing and statistics.',
      chess:
        'Two-player chess in the browser, with every rule (castling, en passant, promotion, stalemate and draws) and the move list in algebraic notation.',
      connectFour:
        'Connect Four online with a friend through a link or a code, against the computer on three levels, or two players on one screen. Fully playable with the keyboard.',
      audioPlugins:
        'A catalog of audio plugins where every effect takes the shape of a pedal: interactive controls, comparison and a pedalboard builder to share.',
      calculator:
        'A calculator rethought as a neon instrument: particles on every key, a synced history and live calculations with others.',
    },
  },
  contact: {
    intro: 'A job, a project or just a question? Write to me.',
    copy: 'Copy',
    emailAddress: 'the email address',
    copied: 'Copied',
  },
  footer: {
    copyright: '© {{year}} Issoufi ADAM',
  },
} as const satisfies AppTranslations;
