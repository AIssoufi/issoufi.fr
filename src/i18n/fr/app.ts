/** French texts of the app, loaded with it: every text of the site but those of the CV alone. */
export const frApp = {
  meta: {
    home: {
      title: 'Issoufi ADAM - Développeur Fullstack Senior',
      description:
        'Développeur fullstack senior (Node.js, TypeScript, React) avec {{years}} ans d’expérience.',
    },
    legal: {
      title: 'Mentions légales - Issoufi ADAM',
      description:
        'Qui édite et qui héberge issoufi.fr, et ce que le site garde dans votre navigateur.',
    },
    notFound: {
      title: 'Page introuvable - Issoufi ADAM',
      description: 'Cette page n’existe pas.',
    },
    ogImageAlt: 'Issoufi ADAM, développeur fullstack senior (Node.js, TypeScript, React)',
    // The names of the site and of its owner, which link previews (og:site_name), search engines
    // (the structured data of the pages) and the CV show: the same for now, kept apart so that
    // either can change alone
    siteName: 'Issoufi ADAM',
    ownerName: 'Issoufi ADAM',
    // The texts of the installed app (its web app manifest): the title and the description of the
    // home page for now, kept apart so that either can change alone
    webApp: {
      name: 'Issoufi ADAM - Développeur Fullstack Senior',
      shortName: 'Issoufi ADAM',
      description:
        'Développeur fullstack senior (Node.js, TypeScript, React) avec {{years}} ans d’expérience.',
    },
  },
  errors: {
    backHome: 'Retour à l’accueil',
    notFound: {
      title: 'Page introuvable',
      message: 'La page {{path}} n’existe pas.',
      // The page rendered at build time, which cannot know the path that the visitor typed
      messageWithoutPath: 'Cette page n’existe pas.',
    },
    unexpected: {
      title: 'Une erreur est survenue',
      message: 'Cette page n’a pas pu s’afficher. Rechargez-la pour réessayer.',
      reload: 'Recharger la page',
    },
  },
  langToggle: {
    label: 'Langue',
  },
  burgerMenu: {
    open: 'Ouvrir le menu',
    close: 'Fermer le menu',
  },
  skipLink: {
    text: 'Aller au contenu',
  },
  newTabLink: {
    // Read by screen readers after the text of every link that opens a new tab
    notice: '(nouvel onglet)',
  },
  cv: {
    download: 'Télécharger le CV',
    // Name of the document, which `pnpm cv` writes in the title of the PDF
    documentName: 'CV',
  },
  profiles: {
    github: 'GitHub',
    linkedIn: 'LinkedIn',
  },
  // Titles of the sections of the home page, which the section menu lists, by their id
  sections: {
    navLabel: 'Sections',
    about: 'À propos',
    experiences: 'Expériences',
    projects: 'Projets',
    contact: 'Contact',
  },
  identity: {
    location: 'Paris, France',
    name: 'Issoufi ADAM',
    // Where the logo leads, on every page but the home page: read by screen readers only
    home: 'Accueil',
    // The words between the accent tags take the accent color
    title: 'Développeur fullstack <accent>senior</accent>',
    technologies: 'Technologies principales',
  },
  home: {
    // The heading of the page, read by screen readers only: the identity shows the same on screen
    heading: 'Issoufi ADAM, développeur fullstack senior',
  },
  // The words between the accent tags take the accent color, those between the highlight tags the
  // color of the main text
  about: {
    lead: 'J’aime construire des sites / applications web <accent>depuis 2014</accent>.',
    // Counted from 2017, by getYearsOfExperience (src/utils/career.ts)
    discovery_one:
      'En 2017, j’ai découvert <highlight>Node.js et React</highlight> lors d’un stage, et j’en suis tout de suite tombé amoureux. Je me suis donc spécialisé, et cela fait maintenant <highlight>{{count}} an</highlight> que je fais du React.',
    discovery_other:
      'En 2017, j’ai découvert <highlight>Node.js et React</highlight> lors d’un stage, et j’en suis tout de suite tombé amoureux. Je me suis donc spécialisé, et cela fait maintenant <highlight>{{count}} ans</highlight> que je fais du React.',
    react:
      'Ce qui me plaît dans React, c’est sa philosophie, qui me laisse une grande liberté architecturale, et le JSX, qui me permet de penser et de découper une interface de façon naturelle. C’est une approche qui me correspond et que je ne retrouve dans aucun autre framework ou bibliothèque.',
    ai: 'Depuis 2023, j’intègre l’IA dans ma façon de travailler pour améliorer ma productivité. J’ai commencé par utiliser GitHub Copilot comme autocomplétion intelligente, puis je suis passé à Cursor. Et aujourd’hui, j’utilise <highlight>Claude Code</highlight> pour le développement agentique.',
  },
  experiences: {
    current: 'En poste',
    // End of the title of the current job, for screen readers only, since the badge sits out of
    // the heading: its comma marks a pause after the title
    currentInTitle: ', en poste',
    // Years of a job, from its first one to its last one
    period: '{{start}} à {{end}}',
    periodToNow: '{{start}} à aujourd’hui',
    technologies: 'Technologies',
    // Button under the latest jobs, which shows the earlier ones, then hides them
    showEarlier_one: 'Voir l’expérience précédente',
    showEarlier_other: 'Voir les {{count}} précédentes',
    hideEarlier: 'Masquer',
    // Short texts of each job, by the summary of its company in
    // src/pages/Home/Experiences/.data/experiences.json; the CV prints the long ones (exp.*)
    jobs: {
      sewan: {
        title: 'Développeur fullstack senior',
        company: 'Sewan Groupe',
        text: 'Équipe core de Sophia GO, le SaaS B2B en marque blanche de Sewan pour les opérateurs et revendeurs télécom\u00a0: socle applicatif commun, sujets produit de bout en bout de l’API GraphQL aux écrans React (facturation électronique, permissions, prix temporels), services Python et bibliothèque de composants partagée, dont je suis le référent.',
      },
      wibilong: {
        title: 'Développeur fullstack',
        company: 'Wibilong',
        text: 'Back et front de trois solutions SaaS (WiService V3, WiManager, WiSell) dans une équipe de deux développeurs\u00a0: API REST Node.js, fonctions serverless AWS documentées avec Swagger, écrans React à partir des maquettes produit.',
      },
      supralog: {
        title: 'Développeur fullstack',
        company: 'Supralog',
        text: 'Refonte complète de l’espace licencié de la Fédération française de badminton (microservices NestJS sur Google Cloud, SPA React) et refonte en React du système d’information CLARIS d’Eurovent Certita.',
      },
      juniorMiageConcept: {
        title: 'Développeur PHP',
        company: 'Junior MIAGE Concept',
        text: 'Refonte de la plateforme de réservation de cours de Study SARL et développement de son nouveau module de réservation.',
      },
      beepeers: {
        title: 'Développeur React, stage',
        company: 'Beepeers',
        text: 'Site du Dream Nation Festival 2017, avec paiement en ligne (Weezevent) et réservation de billets et d’hôtels (Fasticket).',
      },
      espeNice: {
        title: 'Administrateur Moodle',
        company: 'ESPE de Nice',
        text: 'Administration de la plateforme d’apprentissage en ligne Moodle\u00a0: gestion du CMS et des cours.',
      },
    },
  },
  projects: {
    tryIt: 'Essayer',
    sourceCode: 'GitHub',
    designSystem: 'Design system',
    api: 'API',
    technologies: 'Technologies',
    // Button over the looping animation of a card, which pauses it, then plays it again, named
    // after the project; the "unnamed" texts serve a card without a name
    animation: {
      pause: 'Mettre en pause l’animation de {{name}}',
      play: 'Lire l’animation de {{name}}',
      pauseUnnamed: 'Mettre en pause l’animation',
      playUnnamed: 'Lire l’animation',
    },
    // Toggle buttons above the cards, which show the projects with a design system or an API. A
    // screen reader hears the name of a button, then its count ("Tout, 5 projets")
    filters: {
      label: 'Filtrer les projets',
      all: 'Tout',
      designSystem: 'Design system',
      api: 'API',
      count_one: ', {{count}} projet',
      count_other: ', {{count}} projets',
    },
    // Names, types and descriptions of the projects, by the nameKey, typeKey and descriptionKey
    // of src/pages/Home/Projects/.data/projects.json
    names: {
      fanal: 'Fanal',
      chess: 'Jeu d’échecs',
      connectFour: 'Puissance 4',
      audioPlugins: 'Plugins audio',
      calculator: 'Calculatrice',
    },
    types: {
      saas: 'SaaS',
      game: 'Jeu',
      catalog: 'Catalogue',
      tool: 'Outil',
    },
    descriptions: {
      fanal:
        'Programmateur de publications pour Facebook, LinkedIn, YouTube, TikTok et X\u00a0: calendrier, rôles d’équipe, validation avant publication et statistiques.',
      chess:
        'Jeu d’échecs contre l’ordinateur sur huit niveaux, ou à deux sur le même écran, avec toutes les règles\u00a0: roque, prise en passant, promotion, pat et parties nulles.',
      connectFour:
        'Puissance 4 en ligne avec un ami grâce à un lien ou un code, contre l’ordinateur sur trois niveaux, ou à deux sur le même écran. Jouable entièrement au clavier.',
      audioPlugins:
        'Catalogue de plugins audio où chaque effet prend la forme d’une pédale\u00a0: réglages interactifs, comparaison et constructeur de pédalier à partager.',
      calculator:
        'Une calculatrice repensée en instrument néon\u00a0: particules à chaque touche, historique synchronisé et calcul en direct à plusieurs.',
    },
  },
  contact: {
    intro: 'Un poste, un projet ou simplement une question\u202f? Écrivez-moi.',
    // Button beside the email address, which copies it: its text, the end of its name for screen
    // readers, then its text once it copied
    copy: 'Copier',
    emailAddress: 'l’adresse e-mail',
    copied: 'Copié',
  },
  // Must stay true of the site as it runs (see src/pages/Legal/Legal.tsx)
  legal: {
    title: 'Mentions légales',
    publisher: {
      title: 'Éditeur',
      name: 'Issoufi ADAM, éditeur du site et directeur de la publication.',
      email: 'Adresse e-mail\u00a0:',
    },
    host: {
      title: 'Hébergeur',
      name: 'Cloudflare, Inc.',
      address: '101 Townsend Street, San Francisco, CA 94107, États-Unis',
      phone: 'Téléphone\u00a0: +1 650 319 8930',
    },
    data: {
      title: 'Données et cookies',
      cookies: 'Le site ne dépose aucun cookie.',
      language:
        'Si vous changez de langue avec le bouton FR / EN, votre navigateur garde ce choix, pour ouvrir l’accueil dans cette langue à votre prochaine visite. Il y reste jusqu’à ce que vous effaciez les données du site.',
      reload:
        'Si une page se recharge parce que le site vient d’être mis à jour, votre navigateur garde l’heure de ce rechargement, pour ne pas le répéter en boucle. Il l’oublie quand vous fermez l’onglet.',
      storage:
        'Ces deux informations restent dans votre navigateur\u00a0: le site ne les envoie nulle part.',
      host: 'Pour afficher le site, l’hébergeur traite des données techniques de connexion, dont votre adresse IP. Ce traitement repose sur l’intérêt légitime de l’éditeur\u00a0: faire fonctionner le site et le protéger. Sans ces données, le site ne peut pas s’afficher. L’hébergeur conserve ces données selon sa politique de confidentialité. Votre navigateur peut aussi lui signaler un échec de connexion.',
      transfer:
        'L’hébergeur, une société américaine, peut traiter ces données hors de l’Union européenne, surtout aux États-Unis. Ce transfert s’appuie sur le cadre de protection des données entre l’Union européenne et les États-Unis (Data Privacy Framework) ou, à défaut, sur les clauses contractuelles types de la Commission européenne.',
      transferSafeguards:
        'Ces garanties figurent dans l’<link>accord de traitement des données de Cloudflare</link>.',
      hostPolicy: 'Politique de confidentialité de Cloudflare',
      emails:
        'Si vous écrivez à l’éditeur, il utilise votre adresse et votre message pour vous répondre, et les garde 3 ans après le dernier échange. Rien ne vous oblige à lui écrire, mais sans votre adresse il ne peut pas vous répondre.',
      emailsProcessing:
        'Ce traitement repose sur son intérêt légitime\u00a0: répondre aux messages qu’il reçoit. Ces e-mails passent par OVH, qui les transmet à la messagerie de l’éditeur, chez Apple. Apple peut traiter ces données hors de l’Union européenne, sur la base des clauses contractuelles types de la Commission européenne.',
      emailsSafeguards: 'Vous pouvez <link>demander une copie de ces clauses à Apple</link>.',
      rights:
        'Pour consulter, corriger ou faire effacer des données qui vous concernent, en faire limiter l’utilisation ou vous opposer à leur traitement, écrivez à l’adresse e-mail ci-dessus. Vous pouvez aussi adresser une réclamation à la CNIL.',
    },
  },
  footer: {
    copyright: '© {{year}} Issoufi ADAM',
    legal: 'Mentions légales',
  },
} as const;
