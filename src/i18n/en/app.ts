import type { AppTranslations } from '../types.ts';

/** English texts of the app, loaded with it: every text of the site but those of the CV alone. */
export const enApp = {
  meta: {
    home: {
      title: 'Issoufi ADAM - Senior Fullstack Developer',
      description:
        'Senior fullstack developer (Node.js, TypeScript, React) with {{years}} years of experience.',
    },
    legal: {
      title: 'Legal notice - Issoufi ADAM',
      description:
        'Who publishes and who hosts issoufi.fr, and what the site keeps in your browser.',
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
    home: 'Home',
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
        text: "Core team of Sophia GO, Sewan's white-label B2B SaaS for telecom operators and resellers: the shared application foundation, product features end to end from the GraphQL API to the React screens (e-invoicing, permissions, time-based pricing), Python services and the shared component library, for which I am the go-to person.",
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
        'Chess against the computer on eight levels, or two players on one screen, with every rule: castling, en passant, promotion, stalemate and draws.',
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
  legal: {
    title: 'Legal notice',
    publisher: {
      title: 'Publisher',
      name: 'Issoufi ADAM, publisher of the site and publication director.',
      email: 'Email address:',
    },
    host: {
      title: 'Host',
      name: 'Cloudflare, Inc.',
      address: '101 Townsend Street, San Francisco, CA 94107, United States',
      phone: 'Phone: +1 650 319 8930',
    },
    data: {
      title: 'Data and cookies',
      cookies: 'The site sets no cookie.',
      language:
        'If you change the language with the FR / EN button, your browser keeps that choice, to open the home page in that language on your next visit. It stays there until you clear the data of the site.',
      reload:
        'If a page reloads because the site has just been updated, your browser keeps the time of that reload, so as not to repeat it in a loop. It forgets it when you close the tab.',
      storage: 'Both stay in your browser: the site sends them nowhere.',
      host: 'To show you the site, the host processes technical connection data, including your IP address. This processing is based on the legitimate interest of the publisher: to run the site and protect it. Without this data, the site cannot be shown. The host keeps this data in accordance with its privacy policy. Your browser may also report a failed connection to it.',
      transfer:
        'The host, a US company, may process this data outside the European Union, mainly in the United States. This transfer relies on the EU-U.S. Data Privacy Framework or, failing that, on the standard contractual clauses of the European Commission.',
      transferSafeguards:
        'These safeguards are set out in the <link>Cloudflare data processing addendum</link>.',
      hostPolicy: 'Cloudflare privacy policy',
      emails:
        'If you write to the publisher, they use your address and your message to answer you, and keep them for 3 years after the last exchange. Nothing obliges you to write to them, but without your address they cannot answer you.',
      emailsProcessing:
        'This processing is based on their legitimate interest: to answer the messages they receive. These emails go through OVH, which forwards them to the mailbox of the publisher, at Apple. Apple may process this data outside the European Union, under the standard contractual clauses of the European Commission.',
      emailsSafeguards: 'You can <link>ask Apple for a copy of these clauses</link>.',
      rights:
        'To see, correct or erase data about you, restrict its use or object to its processing, write to the email address above. You may also file a complaint with the CNIL, the French data protection authority.',
    },
  },
  footer: {
    copyright: '© {{year}} Issoufi ADAM',
    legal: 'Legal notice',
  },
} as const satisfies AppTranslations;
