import type { Translations } from '../types.ts';

/** English texts of the experiences page, loaded with its chunk. */
export const enExperiences = {
  pageTitle: 'Experience',
  duration: {
    years_one: '{{count}} year',
    years_other: '{{count}} years',
    months_one: '{{count}} month',
    months_other: '{{count}} months',
  },
  periodTo: 'to',
  sewan: {
    name: 'Sewan Groupe',
    contract: 'Permanent',
    city: 'Paris\u00a0(75)',
    title: 'Senior Fullstack Developer (Node.js, TypeScript, React)',
    start: 'June 2021',
    end: 'Present',
    intro1: 'I am one of the members of the core team modernizing the ',
    introStrong: 'Sophia GO',
    intro2:
      " platform, Sewan's white-label B2B SaaS for telecom operators and resellers. My main missions:",
    b1: 'Set up (architecture) and maintain the shared application foundation that several teams use for various business topics',
    b2: 'Deliver product features end to end, from the GraphQL API to the React screens: e-invoicing (France, Belgium and Spain), permissions, time-based pricing',
    b3: "Evolve the GraphQL API (Node.js, Apollo Server) that connects our applications to Sewan's back-end services: schema design, resolvers, permissions and tests",
    b4: 'Evolve Python services (dashboard, permissions, bulk import)',
    b5: 'Maintain our shared component library (design system), for which I am the go-to person',
  },
  wibilong: {
    title: 'Fullstack Developer (Node.js, AWS Lambda, React)',
    name: 'Wibilong',
    contract: 'Permanent',
    city: 'Paris\u00a0(75)',
    start: 'Sept. 2019',
    end: 'June 2021',
    intro:
      'Back-end and front-end features of three SaaS products (WiService V3, WiManager, WiSell), within a two-developer team.',
    b1: 'Node.js REST APIs and AWS serverless functions (Lambda, API Gateway), documented with Swagger',
    b2: 'Kept the three products running in production and took part in the technical choices of WiService V3',
    b3: 'React screens built from the product mockups',
  },
  supralog: {
    title: 'Fullstack Apprentice Developer (NestJS, Google Cloud Platform, React)',
    name: 'Supralog',
    contract: 'Apprenticeship',
    city: 'Antibes\u00a0(06)',
    start: 'June 2018',
    end: 'Aug. 2019',
    proj1Title: 'French Badminton Federation',
    proj1Desc:
      'Within a team of two developers, complete overhaul (front end and back end) of their new licensee portal, from the product mockups and the REST API specification. Microservice back-end architecture with NestJS on Google Cloud. Monolithic single-page front-end architecture with state management.',
    proj2Title: 'Eurovent Certita Certification',
    proj2Desc:
      'Within a team of seven engineers, React overhaul of their CLARIS information system.',
  },
  beepeers: {
    title: 'React.js Developer',
    name: 'Beepeers',
    contract: 'Internship',
    city: 'Valbonne\u00a0(06)',
    start: 'May 2017',
    end: 'Aug. 2017',
    proj1Title: 'Dream Nation Festival 2017: Event Website',
    proj1State: 'Delivered on time',
    proj1Desc:
      'Design and development of the festival website, with a booking (ticket and hotel) and online payment system.',
    proj1B1: 'Design: screen mockups, architecture',
    proj1B2:
      'React development, partly from existing components; ticket and hotel booking (Fasticket) and card payment (Weezevent)',
    proj1B3: 'Maintenance of existing AngularJS websites',
    cvIntro:
      'Website of the Dream Nation Festival 2017, with booking (ticket and hotel) and online payment.',
  },
} as const satisfies Translations['exp'];
