/** French texts of the experiences page, loaded with its chunk. */
export const frExperiences = {
  pageTitle: 'Expériences',
  duration: {
    years_one: '{{count}} an',
    years_other: '{{count}} ans',
    months_one: '{{count}} mois',
    months_other: '{{count}} mois',
  },
  // Read by screen readers between the start and the end of a period, in place of the arrow or
  // the dash that the screen shows between them
  periodTo: 'à',
  sewan: {
    name: 'Sewan Groupe',
    contract: 'CDI',
    city: 'Paris\u00a0(75)',
    title: 'Développeur Fullstack Senior (Node.js, TypeScript, React)',
    start: 'juin 2021',
    end: 'Aujourd’hui',
    intro1: 'Je suis l’un des membres de l’équipe core chargé de moderniser la plateforme ',
    introStrong: 'Sophia GO',
    intro2:
      '\u00a0: le SaaS B2B en marque blanche de Sewan pour les opérateurs et revendeurs télécom. Mes principales missions\u00a0:',
    b1: 'Mettre en place (architecture) et maintenir le socle applicatif commun utilisé par différentes équipes sur différents sujets métier',
    b2: 'Livrer des sujets produit de bout en bout, de l’API GraphQL aux écrans React\u00a0: facturation électronique (France, Belgique et Espagne), permissions, prix temporels',
    b3: 'Faire évoluer l’API GraphQL (Node.js, Apollo Server) qui relie nos applications aux services back de Sewan\u00a0: conception du schéma, resolvers, permissions et tests',
    b4: 'Faire évoluer des services Python (tableau de bord, permissions, import en masse)',
    b5: 'Maintenir notre bibliothèque de composants partagée (design system), dont je suis le référent',
  },
  wibilong: {
    title: 'Développeur Fullstack (Node.js, AWS Lambda, React)',
    name: 'Wibilong',
    contract: 'CDI',
    city: 'Paris\u00a0(75)',
    start: 'sept. 2019',
    end: 'juin 2021',
    intro:
      'Fonctionnalités back et front de trois solutions SaaS (WiService V3, WiManager, WiSell), dans une équipe de deux développeurs.',
    b1: 'API REST Node.js et fonctions serverless AWS (Lambda, API Gateway), documentées avec Swagger',
    b2: 'Maintien en condition opérationnelle des trois produits et participation aux choix techniques de la V3 de WiService',
    b3: 'Écrans React à partir des maquettes produit',
  },
  supralog: {
    title: 'Apprenti développeur Fullstack (NestJS, Google Cloud Platform, React)',
    name: 'Supralog',
    contract: 'Alternance',
    city: 'Antibes\u00a0(06)',
    start: 'juin 2018',
    end: 'août 2019',
    proj1Title: 'Fédération française de badminton',
    proj1Desc:
      'Dans une équipe de deux développeurs, refonte intégrale (front et back) de leur nouvel espace licencié à partir des maquettes produit et du cahier des charges de l’API REST. Architecture back en microservices avec NestJS sur Google Cloud. Architecture front monolithique en SPA avec gestion d’état.',
    proj2Title: 'Eurovent Certita Certification',
    proj2Desc:
      'Dans une équipe de sept ingénieurs, refonte en React de leur système d’information CLARIS.',
  },
  beepeers: {
    title: 'Développeur React.js',
    name: 'Beepeers',
    contract: 'Stage',
    city: 'Valbonne\u00a0(06)',
    start: 'mai 2017',
    end: 'août 2017',
    proj1Title: 'Dream Nation Festival 2017\u00a0: site événementiel',
    proj1State: 'Livré dans les délais',
    proj1Desc:
      'Conception et réalisation du site du festival, avec un système de réservation (billet et hôtel) et de paiement en ligne.',
    proj1B1: 'Conception\u00a0: maquettes des écrans, architecture',
    proj1B2:
      'Réalisation en React, en partie à partir de composants existants\u202f; réservation de billet et d’hôtel (Fasticket) et paiement par carte bancaire (Weezevent)',
    proj1B3: 'Maintenance des sites existants en AngularJS',
    cvIntro:
      'Site du Dream Nation Festival 2017, avec réservation (billet et hôtel) et paiement en ligne.',
  },
} as const;
