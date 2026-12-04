import { DairyFarmProfile, FarmFamilyContext } from '../types/farm';

const DEFAULT_DISCLAIMER =
  'Fiche fictive créée à des fins pédagogiques. Les personnes sont inventées; toute ressemblance avec des personnes réelles est fortuite.';

export const FARM_FAMILY_CONTEXTS: Record<string, FarmFamilyContext> = {
  'maskita-ref': {
    farmId: 'maskita-ref',
    farmName: 'Ferme Maskita',
    municipalityRegion: 'Saint-Hyacinthe (Montérégie)',
    legalFormAndOwners: 'Ferme modèle de référence ITAQ — gabarit SIGA (Kevin Ten Have)',
    dossierBenchmarks:
      '45 vaches en lactation (7 taries, 42 taures), quota effectif de 71,77 kg MG/jour (base 69,82 + 2,80 %), 150 ha cultivés. Stabulation libre — logettes. Ratio d’endettement de 0,34. Sert de référence comptable (copie SIGA du 2025-04-01), relevé PLQ Septembre 2026 et contrôle Lactanet QC 13008 pour les 16 fermes étudiantes GTEA.',
    people: [
      {
        name: 'Kevin Ten Have',
        age: '—',
        relation: 'Gestionnaire de référence (ITAQ)',
        role: 'Troupeau laitier, grandes cultures, suivi SIGA, PLQ et Lactanet.',
        intention5Years: 'Maintenir le dossier étalon pour les analyses comparatives GTEA.',
      },
    ],
    history: [
      {
        year: '2025-04-01',
        event: 'Extraction de la copie de sécurité comptable SIGA (.evobak) servant de structure étalon.',
      },
      {
        year: '2026-09',
        event: 'Calibration sur le relevé de paie PLQ Septembre 2026 (607 957 L / 12 mois) et le sommaire Lactanet QC 13008.',
      },
    ],
    whoDecides:
      'Ferme modèle de référence utilisée dans le cours GTEA (ITAQ, campus de Saint-Hyacinthe) pour valider la structure des comptes SIGA, le plan de fertilisation PAEF et l’équilibre des 8 contrôles croisés.',
    relations: [],
    stakes: [
      'Gabarit technique et comptable de référence pour l’ensemble des 16 fermes familiales fictives du cours.',
    ],
    strengths:
      'Structure comptable complète, haute productivité par vache (13 510 kg/an) et équilibre financier de référence.',
    quotes: [],
    pedagogicalDisclaimer:
      'Dossier de référence pédagogique ITAQ Saint-Hyacinthe basé sur la structure comptable SIGA de Ferme Maskita.',
  },

  'ferme-01': {
    farmId: 'ferme-01',
    farmName: 'Ferme Valmont inc.',
    municipalityRegion: 'Saint-Jacques (Lanaudière)',
    legalFormAndOwners: 'Société par actions – actionnaires : Stéphanie Valois et Jean-François Monty',
    dossierBenchmarks:
      '78 vaches, quota de 90 kg MG/jour, 111 ha dont 28 loués. Coûts d’exploitation supérieurs aux repères : machinerie abondante, frais vétérinaires élevés, forte utilisation de main-d’œuvre salariée (79 500 $). Main-d’œuvre familiale de 2 UTP. Ratio d’endettement de 0,44.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Valmont_8cbfcb95.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Valmont.pdf',
    targetSalaries: 79500,
    baselineCows: 78,
    people: [
      {
        name: 'Stéphanie Valois',
        age: '44',
        relation: 'Actionnaire à 50 %, conjointe de Jean-François',
        role: 'Troupeau, santé, reproduction et gestion des employés. Environ 55 h par semaine.',
        intention5Years: 'Réduire les problèmes de santé du troupeau; ne veut pas couper dans les soins.',
      },
      {
        name: 'Jean-François Monty',
        age: '46',
        relation: 'Actionnaire à 50 %, conjoint de Stéphanie',
        role: 'Cultures, machinerie, achats et finances. Environ 55 h par semaine.',
        intention5Years: 'Garder un parc de machinerie complet et récent; se dit prêt à couper « ailleurs ».',
      },
      {
        name: 'Yannick Brisson',
        age: '36',
        relation: 'Employé à temps plein',
        role: 'Traite et alimentation. Troisième personne à occuper ce poste en quatre ans.',
        intention5Years: 'Reste pour l’instant; trouve les consignes changeantes.',
      },
      {
        name: 'Mégane Lafortune',
        age: '23',
        relation: 'Employée à temps plein',
        role: 'Veaux, traite et soins. Embauchée il y a 8 mois.',
        intention5Years: 'Aime le troupeau; hésite à rester à cause de l’ambiance.',
      },
      {
        name: 'Zoé et Raphaël Monty',
        age: '16 et 13',
        relation: 'Enfants du couple',
        role: 'Zoé aide aux veaux la fin de semaine; Raphaël s’intéresse aux tracteurs.',
        intention5Years: 'Trop tôt pour le dire; Zoé parle de médecine vétérinaire.',
      },
      {
        name: 'Claude Valois',
        age: '72',
        relation: 'Père de Stéphanie, ancien propriétaire',
        role: 'Retraité à Joliette. Vient rarement.',
        intention5Years: 'Trouve qu’il y a « trop de fer dans la cour ».',
      },
    ],
    history: [
      { year: '1974', event: 'Claude Valois s’établit à Saint-Jacques.' },
      { year: '2006', event: 'Stéphanie prend la relève avec Jean-François, fils de producteur de grandes cultures; « Valmont » réunit leurs deux noms.' },
      { year: '2011', event: 'stabulation libre et salle de traite.' },
      { year: '2016', event: 'achat de quota; première embauche à temps plein.' },
      { year: '2019', event: 'achat d’une moissonneuse-batteuse et d’un semoir, décidé par Jean-François.' },
      { year: '2021', event: 'hausse marquée des frais vétérinaires; Stéphanie met en place un suivi de santé mensuel.' },
      { year: '2022 à 2025', event: 'trois employés se succèdent au même poste.' },
      { year: '2026', event: 'le conseiller en gestion signale des coûts nettement au-dessus des repères.' },
    ],
    whoDecides:
      'Le couple a divisé la ferme en deux territoires : elle l’étable, lui les champs et les achats. Chacun décide chez soi sans consulter l’autre. Jean-François paie les factures, de sorte que Stéphanie découvre certaines dépenses après coup, et lui les factures du vétérinaire.',
    relations: [
      {
        parties: 'Stéphanie et Jean-François',
        summary: 'Un pacte tacite : je ne commente pas tes dépenses, tu ne commentes pas les miennes. La paix du ménage tient à ce silence.',
      },
      {
        parties: 'Stéphanie et les employés',
        summary: 'Elle est exigeante et présente; les employés l’apprécient, mais reçoivent des consignes contraires de Jean-François.',
      },
      {
        parties: 'Jean-François et Claude',
        summary: 'Froide depuis l’achat de la batteuse. Le beau-père a dit ce qu’il en pensait devant les enfants.',
      },
      {
        parties: 'Le couple et le conseiller',
        summary: 'Chacun attend que le conseiller dise à l’autre ce qu’il n’ose pas lui dire.',
      },
    ],
    stakes: [
      'Les chiffres montrent trois postes trop élevés, et chacun appartient à quelqu’un. La machinerie est le domaine de Jean-François, les frais vétérinaires celui de Stéphanie, et les salaires découlent de leur façon de travailler chacun de son côté. Toucher à un poste, c’est critiquer une personne.',
      'Le roulement des employés coûte cher en formation et en erreurs. Les départs ont tous la même cause : des consignes qui changent selon le patron et aucune description de tâches.',
      'Le diagnostic financier est simple; la difficulté est d’amener deux conjoints à regarder ensemble les dépenses de l’autre sans que la discussion déborde sur le couple.',
    ],
    strengths:
      'Deux gestionnaires compétents dans leur secteur, un troupeau productif et des enfants attachés à la ferme. Le couple a demandé un diagnostic : c’est un premier pas.',
    quotes: [
      { text: 'Je ne touche pas à ses tracteurs, il ne touche pas à mes vaches. C’est comme ça qu’on est encore mariés.', speaker: 'Stéphanie' },
      { text: 'Une machine qui brise en pleine récolte, ça coûte plus cher qu’une machine neuve.', speaker: 'Jean-François' },
      { text: 'Une vache malade que je ne soigne pas, c’est une vache que je perds. Je ne couperai pas là-dessus.', speaker: 'Stéphanie' },
      { text: 'On engage, on forme, ils partent. Je ne comprends pas pourquoi.', speaker: 'Jean-François' },
      { text: 'Le matin, c’est elle qui me dit quoi faire. L’après-midi, c’est lui qui me dit le contraire.', speaker: 'Yannick' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-02': {
    farmId: 'ferme-02',
    farmName: 'Ferme Tremblay-Lapointe',
    municipalityRegion: 'Hébertville (Saguenay–Lac-Saint-Jean)',
    legalFormAndOwners: 'Entreprise individuelle – propriétaire : Gilles Tremblay',
    dossierBenchmarks:
      '45 vaches, quota de 48 kg MG/jour, 99 ha cultivés dont 10 loués. Main-d’œuvre familiale de 1,5 UTP et 30 000 $ de salaires. Ratio d’endettement de 0,17. Bâtiments et machinerie largement amortis. Propriétaire de 58 ans, sans relève identifiée.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Tremblay-Lapointe_897ac229.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Tremblay-Lapointe.pdf',
    targetSalaries: 30000,
    baselineCows: 45,
    people: [
      {
        name: 'Gilles Tremblay',
        age: '58',
        relation: 'Propriétaire unique',
        role: 'Traite, troupeau et champs. Environ 65 h par semaine, sept jours sur sept.',
        intention5Years: 'Ralentir, sans voir la ferme démantelée. Repousse la discussion sur la suite.',
      },
      {
        name: 'Louise Lapointe',
        age: '57',
        relation: 'Conjointe',
        role: 'Tenue de livres et soin des veaux, environ 20 h par semaine. Emploi à temps partiel à la caisse du village.',
        intention5Years: 'Arrêter à 60 ans et voyager. Veut une date et un plan.',
      },
      {
        name: 'Simon Tremblay',
        age: '28',
        relation: 'Fils',
        role: 'Mécanicien de machinerie lourde à Alma. Aide aux foins et à l’entretien de la machinerie.',
        intention5Years: 'N’a pas dit non à la ferme, mais ne veut pas d’une vie réglée par la traite.',
      },
      {
        name: 'Mélanie Tremblay',
        age: '31',
        relation: 'Fille',
        role: 'Infirmière à Québec. Aucune implication.',
        intention5Years: 'Pas d’intérêt pour la relève. Tient à ce que le partage soit équitable.',
      },
      {
        name: 'Kevin Girard',
        age: '24',
        relation: 'Employé à temps partiel',
        role: 'Traite du soir et fins de semaine, environ 25 h par semaine. Diplômé en production animale.',
        intention5Years: 'Aimerait s’établir en production laitière, mais n’a pas de capital.',
      },
      {
        name: 'Roland Tremblay',
        age: '86',
        relation: 'Père de Gilles',
        role: 'Vit en résidence à Hébertville.',
        intention5Years: 'Demande à chaque visite qui prendra la ferme.',
      },
    ],
    history: [
      { year: '1968', event: 'Roland Tremblay achète la terre du rang avec 22 vaches.' },
      { year: '1985', event: 'construction de l’étable actuelle.' },
      { year: '1994', event: 'Gilles prend la relève avec Louise; la ferme prend le nom Tremblay-Lapointe.' },
      { year: '2001', event: 'achat de quota et de la terre du voisin.' },
      { year: '2008', event: 'derniers investissements importants dans les bâtiments et l’équipement de traite.' },
      { year: '2015', event: 'Simon part étudier la mécanique; personne ne parle de relève.' },
      { year: '2022', event: 'embauche de Kevin, d’abord pour les fins de semaine.' },
      { year: '2026', event: 'deux voisins ont fait savoir qu’ils achèteraient la terre et le quota.' },
    ],
    whoDecides:
      'Gilles décide seul de tout ce qui touche la ferme, comme son père avant lui. Louise tient les livres et connaît les chiffres mieux que lui, mais elle n’est pas propriétaire. Les enfants n’ont jamais été consultés.',
    relations: [
      {
        parties: 'Gilles et Louise',
        summary: 'Trente-deux ans de travail côte à côte. Elle veut un plan; il change de sujet. C’est leur seul vrai sujet de dispute.',
      },
      {
        parties: 'Gilles et Simon',
        summary: 'Ils travaillent bien ensemble sur la machinerie et se parlent peu du reste. Chacun attend que l’autre aborde la question.',
      },
      {
        parties: 'Gilles et Kevin',
        summary: 'Gilles apprécie le jeune homme et lui confie de plus en plus le troupeau. Il n’a jamais imaginé lui vendre la ferme.',
      },
      {
        parties: 'Simon et Kevin',
        summary: 'Du même âge, ils s’entendent bien : l’un aime les champs, l’autre les vaches.',
      },
      {
        parties: 'Mélanie et ses parents',
        summary: 'Elle vient peu, mais appelle sa mère chaque semaine et l’encourage à exiger une date.',
      },
    ],
    stakes: [
      'La ferme est rentable et peu endettée, mais elle n’a pas de relève identifiée. Gilles évite le sujet : pour lui, parler de transfert, c’est déjà commencer à partir. Louise, elle, compte les années.',
      'Personne n’a jamais demandé clairement à Simon ce qu’il voulait. Il aime la machinerie et les champs, moins le troupeau. Kevin connaît les vaches et rêve de s’établir, mais il ne voit pas comment racheter une ferme de cette valeur. Mélanie ne veut pas de la ferme, mais elle s’attend à ne pas être oubliée.',
      'Trois issues se dessinent : un transfert à Simon, peut-être avec un associé, un transfert à une relève non apparentée, ou la vente aux voisins. Chaque année sans décision réduit les options, et la retraite du couple dépend entièrement de la valeur de la ferme.',
    ],
    strengths:
      'Une entreprise saine, un couple solide, un fils et un employé compétents qui s’entendent. Tous les éléments d’une solution sont présents; il manque la conversation.',
    quotes: [
      { text: 'J’ai pas travaillé quarante ans pour voir le quota partir à l’encan.', speaker: 'Gilles' },
      { text: 'On n’a jamais vraiment demandé à Simon ce qu’il voulait. On a supposé.', speaker: 'Louise' },
      { text: 'Tant que les vaches sont bien, je suis bien. Le reste, on verra.', speaker: 'Gilles' },
      { text: 'À 60 ans, je veux pouvoir partir trois semaines sans appeler à l’étable.', speaker: 'Louise' },
      { text: 'Mon père ne m’a jamais demandé si je voulais la ferme. Il a juste arrêté d’en parler quand je suis parti.', speaker: 'Simon' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-03': {
    farmId: 'ferme-03',
    farmName: 'Ferme Lavallée et Fils SENC',
    municipalityRegion: 'Saint-Albert (Centre-du-Québec)',
    legalFormAndOwners: 'Société en nom collectif – associés : Marc Lavallée et Olivier Lavallée',
    dossierBenchmarks:
      '89 vaches, quota de 110 kg MG/jour (achat de 5 kg durant l’exercice), 140 ha dont 14 loués. Deux robots de traite. Main-d’œuvre familiale de 2,5 UTP et 47 500 $ de salaires. Ratio d’endettement de 0,27. L’entreprise prépare l’intégration de la relève.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Lavallee_et_Fils_4a6980bc.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Lavallee_et_Fils.pdf',
    targetSalaries: 47500,
    baselineCows: 89,
    people: [
      {
        name: 'Marc Lavallée',
        age: '57',
        relation: 'Associé, père',
        role: 'Direction générale, cultures et finances. Environ 55 h par semaine.',
        intention5Years: 'Se retirer graduellement d’ici 8 ans, en restant associé le plus longtemps possible.',
      },
      {
        name: 'Olivier Lavallée',
        age: '30',
        relation: 'Associé depuis 2020, fils aîné',
        role: 'Troupeau, robots, alimentation. Environ 60 h par semaine.',
        intention5Years: 'Devenir le gestionnaire principal. Craint de voir sa place diluée.',
      },
      {
        name: 'Sylvie Marcoux',
        age: '55',
        relation: 'Conjointe de Marc, mère',
        role: 'Tenue de livres, paie et veaux, environ 20 h par semaine. Non associée.',
        intention5Years: 'Que le partage entre les trois enfants soit clair avant la retraite.',
      },
      {
        name: 'Camille Lavallée',
        age: '25',
        relation: 'Fille cadette',
        role: 'Agronome dans un club-conseil. Aide aux récoltes. Souhaite se joindre à la société.',
        intention5Years: 'Entrer comme associée d’ici 2 ans, responsable des cultures.',
      },
      {
        name: 'Étienne Lavallée',
        age: '27',
        relation: 'Fils, hors ferme',
        role: 'Ingénieur à Drummondville. Aucune implication.',
        intention5Years: 'Ne veut pas de la ferme; s’attend à une part équitable de l’héritage.',
      },
      {
        name: 'Dave Pellerin',
        age: '34',
        relation: 'Employé à temps plein',
        role: 'Alimentation, entretien et remplacement à l’étable. À la ferme depuis 6 ans.',
        intention5Years: 'Rester; se demande ce que deviendra son rôle si Camille arrive.',
      },
    ],
    history: [
      { year: '1971', event: 'Fernand Lavallée, père de Marc, achète la ferme avec 30 vaches.' },
      { year: '1995', event: 'Marc s’associe à son père; la ferme devient « Lavallée et Fils ».' },
      { year: '2003', event: 'Fernand se retire; Marc et Sylvie exploitent seuls.' },
      { year: '2017', event: 'Olivier revient après ses études et un stage dans l’Ouest.' },
      { year: '2019', event: 'installation de deux robots de traite, projet porté par Olivier.' },
      { year: '2020', event: 'Olivier devient associé.' },
      { year: '2024', event: 'Camille annonce qu’elle veut se joindre à l’entreprise.' },
      { year: '2026', event: 'achat de 5 kg de quota; les discussions sur l’entrée de Camille commencent avec un conseiller.' },
    ],
    whoDecides:
      'Marc garde le dernier mot sur les finances et les investissements. Olivier décide de tout ce qui touche le troupeau. Sylvie n’est pas associée, mais rien d’important ne se signe sans qu’elle ait vu les chiffres.',
    relations: [
      {
        parties: 'Marc et Olivier',
        summary: 'Relation solide, bâtie sur le succès des robots. Marc tarde toutefois à céder les finances, et Olivier n’ose pas le demander.',
      },
      {
        parties: 'Olivier et Camille',
        summary: 'Ils s’apprécient, mais n’ont jamais travaillé ensemble. Olivier craint qu’une sœur agronome remette en question ses choix d’alimentation.',
      },
      {
        parties: 'Marc et Camille',
        summary: 'Marc est fier d’elle et lui parle déjà comme à une associée, ce qui agace Olivier.',
      },
      {
        parties: 'Sylvie et les trois enfants',
        summary: 'Elle est celle à qui chacun se confie. Elle porte seule la question d’Étienne.',
      },
    ],
    stakes: [
      'L’entreprise va bien, et c’est ce qui rend la discussion délicate : personne ne veut briser ce qui fonctionne. L’arrivée de Camille soulève trois questions restées sans réponse. Quelle part recevra-t-elle, alors qu’Olivier a investi six ans de travail et porté le projet des robots? Qui décidera des cultures, domaine que Marc dirige encore? Et y a-t-il assez de revenus pour faire vivre une personne de plus?',
      'Le nom même de la ferme, « Lavallée et Fils », revient dans les conversations. Camille en plaisante, mais elle y voit un signe.',
      'Étienne ne demande rien, mais ses parents savent qu’un transfert à rabais à deux enfants sur trois peut laisser des traces.',
    ],
    strengths:
      'La famille se parle, les finances sont saines et les parents ont fait appel à un conseiller avant que la situation ne se complique. Les compétences d’Olivier et de Camille sont complémentaires.',
    quotes: [
      { text: 'Avec Olivier, ça s’est fait tout seul. Avec deux, il faut l’écrire.', speaker: 'Marc' },
      { text: 'Je suis content qu’elle vienne. Je veux juste savoir ce que ça change pour moi.', speaker: 'Olivier' },
      { text: 'On a trois enfants, pas deux. Je ne veux pas qu’Étienne l’apprenne chez le notaire.', speaker: 'Sylvie' },
      { text: 'Lavallée et Fils… Il va falloir repeindre la pancarte.', speaker: 'Camille' },
      { text: 'Je suis prêt à lâcher les champs. Les chiffres, donnez-moi encore un peu de temps.', speaker: 'Marc' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-04': {
    farmId: 'ferme-04',
    farmName: 'Ferme Holstanie inc.',
    municipalityRegion: 'Coaticook (Estrie)',
    legalFormAndOwners: 'Société par actions – famille Bouchard, 3 actionnaires',
    dossierBenchmarks:
      '110 vaches (hausse de 10 vaches en fin d’exercice), quota de 140 kg MG/jour, 126 ha dont 32 loués. Agrandissement de l’étable réalisé durant l’exercice et financé à long terme. Main-d’œuvre familiale de 3 UTP et 51 000 $ de salaires. Ratio d’endettement de 0,55.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Holstanie_0e21ccea.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Holstanie.pdf',
    targetSalaries: 51000,
    baselineCows: 110,
    people: [
      {
        name: 'Mathieu Bouchard',
        age: '46',
        relation: 'Actionnaire, frère aîné',
        role: 'Président. Finances, achats, relations avec la banque et les fournisseurs. Environ 60 h par semaine.',
        intention5Years: 'Continuer la croissance : viser 150 vaches et acheter de la terre.',
      },
      {
        name: 'Éric Bouchard',
        age: '43',
        relation: 'Actionnaire, frère',
        role: 'Cultures, machinerie et entretien des bâtiments. Environ 55 h par semaine.',
        intention5Years: 'Consolider et rembourser. Veut du temps pour ses trois adolescents.',
      },
      {
        name: 'Valérie Bouchard',
        age: '39',
        relation: 'Actionnaire, sœur cadette',
        role: 'Gérante du troupeau : reproduction, santé, génétique. Environ 55 h par semaine.',
        intention5Years: 'Améliorer la performance du troupeau actuel avant d’en ajouter.',
      },
      {
        name: 'Réal Bouchard',
        age: '71',
        relation: 'Père, fondateur',
        role: 'Retraité, n’a plus d’actions. Passe à la ferme tous les jours.',
        intention5Years: 'Voir la ferme grossir; appuie ouvertement Mathieu.',
      },
      {
        name: 'Nancy Giroux',
        age: '44',
        relation: 'Conjointe de Mathieu',
        role: 'Infirmière. Aucune part, mais très présente dans les discussions.',
        intention5Years: 'Soutient le projet de croissance de Mathieu.',
      },
      {
        name: 'Alexis Roy',
        age: '29',
        relation: 'Employé à temps plein',
        role: 'Traite, alimentation et soins. À la ferme depuis 4 ans.',
        intention5Years: 'Aimerait des responsabilités claires; reçoit des consignes de trois patrons.',
      },
    ],
    history: [
      { year: '1978', event: 'Réal Bouchard s’établit avec 35 vaches Holstein pur-sang; le nom « Holstanie » vient de sa passion pour la race.' },
      { year: '1999', event: 'première stabulation libre et salle de traite.' },
      { year: '2005', event: 'Mathieu s’associe à son père.' },
      { year: '2009', event: 'Éric se joint à l’entreprise après dix ans comme mécanicien.' },
      { year: '2014', event: 'Valérie, technicienne en santé animale, revient et prend le troupeau en charge.' },
      { year: '2018', event: 'Réal vend ses dernières actions à ses trois enfants, en parts égales.' },
      { year: '2023', event: 'achat de quota et location de 32 ha.' },
      { year: '2026', event: 'agrandissement de l’étable; le vote s’est fait à deux contre un.' },
    ],
    whoDecides:
      'Les trois actionnaires détiennent chacun un tiers. Les décisions se prennent à la majorité, ce qui fait souvent de Valérie l’arbitre entre ses deux frères. Mathieu, comme président, prépare les dossiers et arrive aux réunions avec un projet déjà monté.',
    relations: [
      {
        parties: 'Mathieu et Éric',
        summary: 'Deux visions opposées : l’un mesure la réussite à la taille, l’autre à la qualité de vie. Ils se parlent peu en dehors du travail.',
      },
      {
        parties: 'Valérie et ses frères',
        summary: 'Chacun cherche son appui avant les réunions. Elle en a assez d’être celle qui départage.',
      },
      {
        parties: 'Réal et Mathieu',
        summary: 'Le père voit dans son aîné son continuateur et le dit devant les autres, ce qui blesse Éric.',
      },
      {
        parties: 'Les trois actionnaires et Alexis',
        summary: 'L’employé reçoit parfois trois consignes différentes dans la même journée.',
      },
    ],
    stakes: [
      'L’agrandissement de 2026 a été voté à deux contre un : Mathieu et Valérie pour, Éric contre. Valérie a appuyé le projet pour le confort des vaches, pas pour grossir. Mathieu y a vu un feu vert pour la suite; Éric, la preuve qu’on ne l’écoute pas.',
      'Avec un endettement en hausse, le prochain désaccord sera plus lourd de conséquences. Aucune convention entre actionnaires ne prévoit ce qui arriverait si l’un des trois voulait se retirer. Éric y pense, sans l’avoir dit.',
      'La génération suivante approche : les enfants d’Éric ont 13, 15 et 17 ans, ceux de Mathieu 12 et 16. Personne n’a parlé de la place qu’ils pourraient prendre.',
    ],
    strengths:
      'Trois compétences complémentaires, un troupeau performant et une entreprise rentable. Les trois tiennent à la ferme et à leur père.',
    quotes: [
      { text: 'Dans le lait, celui qui n’avance pas recule.', speaker: 'Mathieu' },
      { text: 'On a une belle ferme. Je voudrais avoir le temps de la regarder.', speaker: 'Éric' },
      { text: 'Je suis tannée d’être le vote du milieu.', speaker: 'Valérie' },
      { text: 'J’ai voté pour les vaches, pas pour les 150.', speaker: 'Valérie' },
      { text: 'Mathieu, il a ça dans le sang, comme moi.', speaker: 'Réal' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-05': {
    farmId: 'ferme-05',
    farmName: 'Ferme du Rang Double inc.',
    municipalityRegion: 'Saint-Elzéar (Chaudière-Appalaches)',
    legalFormAndOwners: 'Société par actions – actionnaires : Catherine Roy et Maxime Gosselin',
    dossierBenchmarks:
      '51 vaches, quota de 55 kg MG/jour, 57 ha cultivés dont 14 loués. Main-d’œuvre familiale de 2 UTP et 6 500 $ de salaires. Ratio d’endettement de 0,59; liquidités serrées, marge de crédit sollicitée. Relève non apparentée établie il y a quatre ans.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_du_Rang_Double_7332093d.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_du_Rang_Double.pdf',
    targetSalaries: 6500,
    baselineCows: 51,
    people: [
      {
        name: 'Catherine Roy',
        age: '32',
        relation: 'Actionnaire à 50 %, conjointe de Maxime',
        role: 'Troupeau, traite, veaux et tenue de livres. Environ 65 h par semaine.',
        intention5Years: 'Tenir jusqu’à ce que la dette baisse. Voudrait une journée de congé par semaine.',
      },
      {
        name: 'Maxime Gosselin',
        age: '34',
        relation: 'Actionnaire à 50 %, conjoint de Catherine',
        role: 'Champs, alimentation, mécanique et traite. Environ 70 h par semaine.',
        intention5Years: 'Acheter du quota dès que possible. Refuse l’idée d’un emploi à l’extérieur.',
      },
      {
        name: 'Raymond Nadeau',
        age: '67',
        relation: 'Ancien propriétaire, vendeur de la ferme',
        role: 'Habite au village. Passe chaque semaine, aide aux foins et conseille.',
        intention5Years: 'Voir « sa » ferme réussir; a du mal à ne pas commenter les changements.',
      },
      {
        name: 'Élodie et Thomas',
        age: '5 et 2',
        relation: 'Enfants du couple',
        role: 'Élodie est à la maternelle; Thomas à la garderie trois jours par semaine.',
        intention5Years: '—',
      },
      {
        name: 'Ginette Roy',
        age: '61',
        relation: 'Mère de Catherine',
        role: 'Habite à 90 minutes. Vient garder une fin de semaine par mois.',
        intention5Years: 'Aider davantage, mais la distance limite sa présence.',
      },
      {
        name: 'William Lessard',
        age: '17',
        relation: 'Étudiant, employé d’été',
        role: 'Foins et traite du soir en juillet et août.',
        intention5Years: 'Retourne aux études à l’automne.',
      },
    ],
    history: [
      { year: '1979', event: 'Raymond Nadeau s’établit sur le rang Double.' },
      { year: '2016', event: 'Catherine et Maxime, tous deux employés sur des fermes laitières, se rencontrent et forment le projet de s’établir.' },
      { year: '2020', event: 'sans relève, Raymond met la ferme en vente et choisit le jeune couple plutôt qu’un voisin plus offrant.' },
      { year: '2022', event: 'achat de la ferme, du troupeau et du quota; l’essentiel du prix est financé.' },
      { year: '2023', event: 'première année complète; un bris de réservoir à lait force un emprunt imprévu.' },
      { year: '2024', event: 'naissance de Thomas; Catherine reprend la traite après six semaines.' },
      { year: '2025', event: 'la marge de crédit sert presque toute l’année.' },
      { year: '2026', event: 'quatrième année; les paiements sont faits, mais sans coussin.' },
    ],
    whoDecides:
      'Tout se décide à deux, souvent tard le soir, une fois les enfants couchés. Il n’y a ni réunion ni budget suivi au mois : on regarde le solde de la marge. Raymond n’a aucun pouvoir, mais son opinion pèse.',
    relations: [
      {
        parties: 'Catherine et Maxime',
        summary: 'Un couple uni par le projet, mais usé par la fatigue. Ils parlent de la ferme du matin au soir et presque jamais d’autre chose.',
      },
      {
        parties: 'Maxime et Raymond',
        summary: 'Raymond est à la fois un mentor et un rappel constant de « comment c’était avant ». Maxime l’écoute, puis fait à sa tête, ce qui crée des froids.',
      },
      {
        parties: 'Catherine et sa mère',
        summary: 'Ginette trouve que sa fille s’épuise et le dit. Catherine se sent jugée plutôt que soutenue.',
      },
      {
        parties: 'Le couple et le voisinage',
        summary: 'Nouveaux dans la paroisse, ils ont peu de liens. Le voisin qui voulait acheter la ferme leur parle à peine.',
      },
    ],
    stakes: [
      'La ferme est techniquement correcte, mais elle ne laisse aucune marge. Chaque imprévu passe par la marge de crédit. Catherine a évoqué l’idée de reprendre un emploi à temps partiel pour souffler financièrement; Maxime y voit un aveu d’échec et craint de se retrouver seul à l’étable.',
      'Le couple n’a pris aucun congé depuis l’achat. Sans famille à proximité et sans employé régulier, personne ne peut les remplacer plus d’une journée. La fatigue commence à peser sur les décisions et sur la patience de chacun.',
      'Ils n’ont jamais dit clairement à Raymond ce qu’ils attendaient de lui : un coup de main, un conseil sur demande, ou de la distance.',
    ],
    strengths:
      'Deux personnes compétentes, travaillantes et d’accord sur le but. Un vendeur bienveillant qui veut leur réussite. Un troupeau qu’ils connaissent bien.',
    quotes: [
      { text: 'On n’a pas acheté une ferme, on a acheté une dette avec des vaches dessus.', speaker: 'Maxime' },
      { text: 'Je ne veux pas arrêter. Je veux juste dormir un dimanche.', speaker: 'Catherine' },
      { text: 'Raymond nous a choisis. Des fois, j’ai l’impression qu’il nous surveille pour voir s’il a bien fait.', speaker: 'Maxime' },
      { text: 'Si je vais travailler ailleurs, ce n’est pas contre toi, c’est pour nous.', speaker: 'Catherine' },
      { text: 'Dans mon temps, on ne changeait pas la ration aux six mois. Mais c’est plus mes vaches.', speaker: 'Raymond' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-06': {
    farmId: 'ferme-06',
    farmName: 'Ferme Bérubé-Gagnon inc.',
    municipalityRegion: 'Saint-Fabien (Bas-Saint-Laurent)',
    legalFormAndOwners: 'Société par actions – actionnaires : Sylvie Bérubé et Denis Gagnon',
    dossierBenchmarks:
      '58 vaches, quota de 62 kg MG/jour, 117 ha dont 12 loués. Stabulation entravée; ration dominée par les fourrages d’herbe; céréales cultivées pour le troupeau. Main-d’œuvre familiale de 2 UTP et 28 500 $ de salaires. Ratio d’endettement de 0,37. Conversion en stabulation libre envisagée d’ici cinq ans.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Berube-Gagnon_cccacce1.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Berube-Gagnon.pdf',
    targetSalaries: 28500,
    baselineCows: 58,
    people: [
      {
        name: 'Sylvie Bérubé',
        age: '52',
        relation: 'Actionnaire, conjointe de Denis',
        role: 'Troupeau, génétique, traite et comptabilité. Environ 55 h par semaine. La ferme vient de sa famille.',
        intention5Years: 'Bâtir une stabulation libre seulement si une relève s’engage par écrit.',
      },
      {
        name: 'Denis Gagnon',
        age: '54',
        relation: 'Actionnaire, conjoint de Sylvie',
        role: 'Fourrages, céréales, machinerie et traite. Environ 60 h par semaine.',
        intention5Years: 'Alléger le travail physique; la traite en entravée lui pèse de plus en plus.',
      },
      {
        name: 'Gabriel Gagnon',
        age: '22',
        relation: 'Fils',
        role: 'Étudiant en gestion d’entreprise agricole. Travaille à la ferme l’été et une fin de semaine sur deux.',
        intention5Years: 'Revenir à la ferme, à condition qu’elle soit modernisée. Parle de robot.',
      },
      {
        name: 'Laurence Gagnon',
        age: '25',
        relation: 'Fille',
        role: 'Enseignante à Rimouski. Vient aider aux foins.',
        intention5Years: 'Pas d’intérêt pour la relève; proche de sa mère.',
      },
      {
        name: 'Rosaire Bérubé',
        age: '81',
        relation: 'Père de Sylvie',
        role: 'Vit en résidence au village. Vient voir les vaches chaque dimanche.',
        intention5Years: 'Que la ferme reste « aux Bérubé ».',
      },
      {
        name: 'Jean-Guy Michaud',
        age: '58',
        relation: 'Employé à temps partiel',
        role: 'Traite du matin cinq jours par semaine, depuis 11 ans.',
        intention5Years: 'Travailler encore quelques années, pas davantage.',
      },
    ],
    history: [
      { year: '1954', event: 'Rosaire Bérubé reprend la terre de son père.' },
      { year: '1976', event: 'construction de l’étable entravée actuelle.' },
      { year: '1998', event: 'Sylvie et Denis prennent la relève; Denis, fils de cultivateur d’une paroisse voisine, n’hérite pas de la ferme de sa famille.' },
      { year: '2006', event: 'agrandissement de l’étable et achat de quota.' },
      { year: '2015', event: 'virage vers une ration à forte proportion de fourrages d’herbe pour réduire les achats de concentrés.' },
      { year: '2023', event: 'Gabriel commence ses études en gestion agricole.' },
      { year: '2025', event: 'première soumission pour une stabulation libre; le montant fait reculer Sylvie.' },
      { year: '2026', event: 'Gabriel termine ses études dans un an; la décision ne peut plus attendre longtemps.' },
    ],
    whoDecides:
      'Sylvie et Denis décident ensemble, mais Sylvie a un poids particulier : c’est la ferme de sa famille et c’est elle qui tient les chiffres. Gabriel donne son avis sans avoir de voix officielle.',
    relations: [
      {
        parties: 'Sylvie et Denis',
        summary: 'Un couple de travail rodé depuis 28 ans. Denis veut bâtir pour moins souffrir; Sylvie veut des garanties avant d’endetter la ferme.',
      },
      {
        parties: 'Denis et Gabriel',
        summary: 'Complices dans les champs. Denis voit dans le projet de son fils la solution à sa propre fatigue.',
      },
      {
        parties: 'Sylvie et Gabriel',
        summary: 'Elle l’aime, mais doute : il n’a jamais travaillé ailleurs ni géré seul. Il vit ses questions comme un manque de confiance.',
      },
      {
        parties: 'Sylvie et Rosaire',
        summary: 'Chaque dimanche, il lui rappelle que la ferme porte son nom. Cela pèse sur ses choix.',
      },
    ],
    stakes: [
      'Le projet de stabulation libre est pris dans un cercle : les parents ne veulent pas investir sans relève assurée, et Gabriel ne veut pas s’engager dans une étable qu’il juge dépassée. Chacun attend que l’autre fasse le premier pas.',
      'Derrière la question du bâtiment, il y a celle de la confiance. Sylvie voudrait que Gabriel travaille deux ans ailleurs avant de revenir. Denis, lui, craint de ne plus pouvoir tenir physiquement si l’on attend. Jean-Guy, sur qui repose la traite du matin, approche lui aussi de la retraite.',
      'Laurence observe sans prendre parti, mais sa mère lui confie ses doutes, ce que Gabriel a fini par apprendre.',
    ],
    strengths:
      'Une ferme peu endettée, une régie des fourrages maîtrisée et un fils formé qui veut revenir. Le couple a l’habitude de régler ses différends sans éclat.',
    quotes: [
      { text: 'Je ne bâtirai pas une étable d’un million pour quelqu’un qui est peut-être.', speaker: 'Sylvie' },
      { text: 'Mes genoux, eux, ils ne peuvent pas attendre cinq ans.', speaker: 'Denis' },
      { text: 'Vous voulez que je m’engage, mais vous ne me laissez rien décider.', speaker: 'Gabriel' },
      { text: 'Mon père l’a bâtie en 1976, cette étable. Lui dire qu’on la vide, ce n’est pas rien.', speaker: 'Sylvie' },
      { text: 'Qu’il aille voir ailleurs deux ans. S’il revient, on saura que c’est pour vrai.', speaker: 'Sylvie' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-07': {
    farmId: 'ferme-07',
    farmName: 'Ferme Belle-Rive inc.',
    municipalityRegion: 'Saint-Hugues (Montérégie)',
    legalFormAndOwners: 'Société par actions – actionnaires : Julie Ménard et Patrick Ménard',
    dossierBenchmarks:
      '64 vaches, quota de 75 kg MG/jour, 98 ha cultivés dont 10 loués. Stabulation libre avec salon de traite. Main-d’œuvre familiale de 2 UTP et 31 500 $ de salaires. Ratio d’endettement de 0,38. On envisage le remplacement de la machinerie de récolte.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Belle-Rive_ad83077d.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Belle-Rive.pdf',
    targetSalaries: 31500,
    baselineCows: 64,
    people: [
      {
        name: 'Julie Ménard',
        age: '41',
        relation: 'Actionnaire à 50 %, sœur de Patrick',
        role: 'Troupeau, traite du matin, finances et relations avec les conseillers. Environ 55 h par semaine.',
        intention5Years: 'Améliorer la marge avant d’investir. Veut des fins de semaine en alternance.',
      },
      {
        name: 'Patrick Ménard',
        age: '38',
        relation: 'Actionnaire à 50 %, frère de Julie',
        role: 'Cultures, machinerie, traite du soir. Environ 60 h par semaine, davantage aux récoltes.',
        intention5Years: 'Remplacer la machinerie de récolte et rester autonome dans les champs.',
      },
      {
        name: 'Gaétan Ménard',
        age: '68',
        relation: 'Père, fondateur de la ferme',
        role: 'Retraité, habite la maison voisine. Conduit un tracteur aux foins et donne son avis.',
        intention5Years: 'Voir ses deux enfants s’entendre. Ne veut plus trancher à leur place.',
      },
      {
        name: 'Francine Ménard',
        age: '66',
        relation: 'Mère',
        role: 'Retraitée. A tenu les livres jusqu’en 2016. Garde les petits-enfants au besoin.',
        intention5Years: 'Profiter de sa retraite; s’inquiète des silences entre Julie et Patrick.',
      },
      {
        name: 'Sébastien Paré',
        age: '43',
        relation: 'Conjoint de Julie',
        role: 'Électricien, aucune part dans l’entreprise. Dépanne à l’occasion.',
        intention5Years: 'Souhaite que Julie soit plus présente à la maison; deux enfants de 12 et 9 ans.',
      },
      {
        name: 'Noémie Fortin',
        age: '19',
        relation: 'Employée à temps partiel',
        role: 'Traite trois soirs par semaine et une fin de semaine sur deux. Étudiante.',
        intention5Years: 'Partira à la fin de ses études, dans deux ans.',
      },
    ],
    history: [
      { year: '1987', event: 'Gaétan et Francine Ménard achètent la ferme d’un producteur sans relève, avec 32 vaches en stabulation entravée.' },
      { year: '1996', event: 'achat de la terre voisine.' },
      { year: '2004', event: 'construction de la stabulation libre et du salon de traite.' },
      { year: '2012', event: 'Julie revient à la ferme après cinq ans comme technicienne en production laitière.' },
      { year: '2016', event: 'transfert à Julie et Patrick, à parts égales; création de la société par actions.' },
      { year: '2019', event: 'achat de quota; Gaétan et Francine déménagent dans la maison voisine.' },
      { year: '2024', event: 'la fourragère tombe en panne en pleine récolte; l’idée de remplacer la machinerie fait surface.' },
      { year: '2026', event: 'le projet de machinerie n’est toujours pas tranché.' },
    ],
    whoDecides:
      'Chacun est maître dans son secteur : Julie dans l’étable, Patrick dans les champs. Les décisions d’investissement exigent leur accord à tous les deux, et il n’existe aucun mécanisme en cas de désaccord. Pendant des années, c’est Gaétan qui tranchait; il refuse maintenant de le faire.',
    relations: [
      {
        parties: 'Julie et Patrick',
        summary: 'Ils s’entendent bien au quotidien et se font confiance pour le travail. Ils évitent les sujets qui fâchent : quand l’un n’est pas d’accord, il se tait et le projet reste en suspens.',
      },
      {
        parties: 'Patrick et Gaétan',
        summary: 'Très proches. Patrick demande souvent l’avis de son père avant d’en parler à sa sœur, ce que Julie vit comme une alliance contre elle.',
      },
      {
        parties: 'Julie et Sébastien',
        summary: 'Sébastien trouve que la ferme prend toute la place. Julie se sent coincée entre sa famille et son associé.',
      },
      {
        parties: 'Les associés et Noémie',
        summary: 'Bonne relation, mais personne ne prépare son départ ni son remplacement.',
      },
    ],
    stakes: [
      'Le désaccord porte en apparence sur la machinerie. Patrick veut acheter une fourragère et une presse récentes pour ne plus dépendre de personne. Julie a calculé que le forfait ou une CUMA coûterait moins cher et préférerait investir dans le confort des vaches.',
      'Au fond, c’est une question de place. Patrick se sent jugé sur ses dépenses par une sœur qui « tient les cordons de la bourse ». Julie a l’impression de porter seule le souci financier. Ni l’un ni l’autre n’a de relève en vue : les enfants de Julie sont jeunes et Patrick, célibataire, n’en a pas.',
      'Sans règle pour décider à deux, chaque projet important risque de finir de la même façon : remis à plus tard.',
    ],
    strengths:
      'Le frère et la sœur se respectent, leurs compétences se complètent et les parents sont disponibles sans s’imposer. Les deux veulent que la ferme reste dans la famille.',
    quotes: [
      { text: 'On est 50-50. Ça veut dire que quand on n’est pas d’accord, on ne fait rien.', speaker: 'Julie' },
      { text: 'Je ne veux pas attendre après un forfaitaire quand le foin est prêt. Le foin, lui, n’attend pas.', speaker: 'Patrick' },
      { text: 'Moi, je compte. Lui, il rêve. Il faut les deux, mais pas en même temps.', speaker: 'Julie' },
      { text: 'Mon père décidait pour nous. Maintenant, il nous regarde et il dit : arrangez-vous.', speaker: 'Patrick' },
      { text: 'Je leur ai donné une ferme. Je ne peux pas leur donner l’entente avec.', speaker: 'Gaétan' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-08': {
    farmId: 'ferme-08',
    farmName: 'Ferme Laitière Grand-Rang inc.',
    municipalityRegion: 'Saint-Damase (Montérégie)',
    legalFormAndOwners: 'Société par actions – actionnaires : Patrick Lussier et Isabelle Lussier',
    dossierBenchmarks:
      '103 vaches, quota de 124 kg MG/jour, 138 ha. Étable neuve en 2023, stabulation libre et 2 robots de traite. Main-d’œuvre : 2 propriétaires, 2 employés à temps plein et 2 travailleurs étrangers. Autonomie financière de 0,28; perte nette de 34 739 $; coût de revient de 105,72 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Laitiere_Grand-Rang_56a1a223.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Laitiere_Grand-Rang.pdf',
    people: [
      {
        name: 'Patrick Lussier',
        age: '42',
        relation: 'Actionnaire, conjoint d’Isabelle',
        role: 'Direction, troupeau, robots et cultures. Environ 70 h par semaine.',
        intention5Years: 'Passer à travers les prochaines années sans vendre d’actifs. Parle peu de ses inquiétudes.',
      },
      {
        name: 'Isabelle Lussier',
        age: '40',
        relation: 'Actionnaire, conjointe de Patrick',
        role: 'Administration, veaux, gestion des employés. Environ 45 h par semaine. A quitté son poste d’éducatrice en 2023.',
        intention5Years: 'Retrouver un équilibre familial; envisage de reprendre un emploi à l’extérieur.',
      },
      {
        name: 'Emma, Nathan et Alice',
        age: '13, 10 et 7',
        relation: 'Enfants du couple',
        role: 'Emma aide aux veaux. Activités sportives et scolaires à plusieurs soirs par semaine.',
        intention5Years: '—',
      },
      {
        name: 'Jacques Lussier',
        age: '70',
        relation: 'Père de Patrick, ancien propriétaire',
        role: 'Retraité. Passe l’avant-midi à la ferme; répare et conduit le tracteur.',
        intention5Years: 'Aider son fils. Trouve que « c’est devenu trop gros ».',
      },
      {
        name: 'Cynthia Benoit',
        age: '31',
        relation: 'Employée à temps plein',
        role: 'Troupeau et robots; remplace Patrick à l’étable. À la ferme depuis 3 ans.',
        intention5Years: 'Voudrait un horaire stable et un titre de gérante de troupeau.',
      },
      {
        name: 'Pascal Morin; Diego et Mateo',
        age: '48; 29 et 25',
        relation: 'Employé à temps plein; travailleurs étrangers',
        role: 'Pascal : champs et machinerie. Diego et Mateo : alimentation et nettoyage, logés sur place.',
        intention5Years: 'Pascal reste. Les deux travailleurs souhaitent renouveler leur contrat.',
      },
    ],
    history: [
      { year: '1981', event: 'Jacques Lussier achète la ferme du Grand-Rang avec 38 vaches.' },
      { year: '2009', event: 'Patrick s’associe à son père.' },
      { year: '2013', event: 'Patrick et Isabelle rachètent les parts de Jacques.' },
      { year: '2018', event: 'achat de quota; l’ancienne étable est à pleine capacité.' },
      { year: '2022', event: 'décision de bâtir à neuf plutôt que d’agrandir.' },
      { year: '2023', event: 'étable neuve et 2 robots; Isabelle quitte son emploi pour travailler à la ferme.' },
      { year: '2024', event: 'arrivée de deux travailleurs étrangers; aménagement d’un logement.' },
      { year: '2025', event: 'l’exercice se termine par une perte nette; le prêteur demande un suivi trimestriel.' },
    ],
    whoDecides:
      'Patrick prend les décisions techniques et financières. Isabelle gère le personnel et l’administration, mais elle a le sentiment d’exécuter un projet qu’elle n’a pas choisi. Les décisions familiales (horaires, congés, activités des enfants) reposent presque entièrement sur elle.',
    relations: [
      {
        parties: 'Patrick et Isabelle',
        summary: 'Le projet d’étable était celui de Patrick; Isabelle l’a suivi. Depuis la perte, ils évitent d’en parler pour ne pas se disputer devant les enfants.',
      },
      {
        parties: 'Patrick et Jacques',
        summary: 'Le père aide beaucoup, et rappelle souvent qu’il n’aurait pas bâti si gros. Patrick encaisse en silence.',
      },
      {
        parties: 'Isabelle et Cynthia',
        summary: 'Bonne entente; Isabelle voudrait lui confier plus de responsabilités, Patrick hésite à déléguer le troupeau.',
      },
      {
        parties: 'La famille et les travailleurs logés sur place',
        summary: 'Diego et Mateo vivent à cent mètres de la maison. Isabelle s’occupe de leurs courses et de leurs papiers, une tâche que personne n’avait prévue.',
      },
    ],
    stakes: [
      'La pression financière s’est installée dans la vie de famille. Patrick travaille davantage pour compenser et s’isole. Isabelle a perdu son revenu, son réseau de collègues et ses soirées. Elle songe à reprendre un emploi, ce qui apporterait un revenu stable, mais retirerait à la ferme la personne qui tient le personnel et la paperasse.',
      'Patrick ne délègue pas le troupeau, même à Cynthia, qui en est capable. Résultat : il ne prend aucun congé et les décisions attendent qu’il ait le temps.',
      'Le suivi trimestriel exigé par le prêteur est vécu comme une humiliation par Patrick et comme un soulagement par Isabelle, qui y voit enfin une occasion de regarder les chiffres à deux.',
    ],
    strengths:
      'Des installations performantes, une employée prête à prendre du galon, un père disponible et un couple qui tient malgré la tension.',
    quotes: [
      { text: 'J’ai voulu cette étable-là. Alors c’est à moi de la faire marcher.', speaker: 'Patrick' },
      { text: 'J’ai laissé ma job pour la ferme. Je ne veux pas laisser ma famille en plus.', speaker: 'Isabelle' },
      { text: 'Avec 38 vaches, je dormais mieux que lui avec 100.', speaker: 'Jacques' },
      { text: 'Je connais chaque vache. Donnez-moi les clés, pas juste l’horaire.', speaker: 'Cynthia' },
      { text: 'Quand la banque pose les questions, au moins on est deux à entendre les réponses.', speaker: 'Isabelle' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-09': {
    farmId: 'ferme-09',
    farmName: 'Ferme Laitière et Porcine Beaulieu inc.',
    municipalityRegion: 'Saint-Elzéar (Chaudière-Appalaches)',
    legalFormAndOwners: 'Société par actions – actionnaires : Bruno, Caroline et Antoine Beaulieu',
    dossierBenchmarks:
      '156 vaches, quota de 206 kg MG/jour, 293 ha. Stabulation libre et 3 robots de traite. Production porcine en complément. Main-d’œuvre : 3 propriétaires, 2 employés à temps plein et 1 travailleur étranger. Autonomie financière de 0,35; bénéfice net de 203 966 $; coût de revient de 87,34 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Laitiere_et_Porcine_Beaulieu_2046b0f5.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Laitiere_et_Porcine_Beaulieu.pdf',
    people: [
      {
        name: 'Bruno Beaulieu',
        age: '56',
        relation: 'Actionnaire principal, père',
        role: 'Direction, porcherie, cultures et commercialisation des grains. Environ 60 h par semaine.',
        intention5Years: 'Transférer d’ici 7 ans, en gardant les deux productions sous le même toit.',
      },
      {
        name: 'Caroline Beaulieu',
        age: '54',
        relation: 'Actionnaire, mère',
        role: 'Administration, paie, ressources humaines et suivi des programmes. Environ 40 h par semaine.',
        intention5Years: 'Préparer un transfert équitable entre ses deux fils.',
      },
      {
        name: 'Antoine Beaulieu',
        age: '28',
        relation: 'Actionnaire depuis 2022, fils aîné',
        role: 'Responsable du secteur laitier : robots, troupeau, relève. Environ 60 h par semaine.',
        intention5Years: 'Développer le lait; juge que la porcherie détourne du capital et du temps.',
      },
      {
        name: 'Guillaume Beaulieu',
        age: '25',
        relation: 'Fils cadet, non actionnaire',
        role: 'Technicien pour un intégrateur porcin de la région. Aide les fins de semaine.',
        intention5Years: 'Revenir pour reprendre la porcherie, s’il y a une place et des parts.',
      },
      {
        name: 'Marie-Pier Lachance',
        age: '27',
        relation: 'Conjointe d’Antoine',
        role: 'Technologue en génie civil. Aucune part.',
        intention5Years: 'Veut savoir ce qui appartient à Antoine avant d’acheter une maison.',
      },
      {
        name: 'Steve Vachon, Émilie Turcotte; Carlos',
        age: '41, 30; 33',
        relation: 'Employés à temps plein; travailleur étranger',
        role: 'Steve : porcherie et champs, 12 ans d’ancienneté. Émilie : veaux et étable. Carlos : étable, depuis 2 ans.',
        intention5Years: 'Steve s’inquiète pour son poste si la porcherie ferme.',
      },
    ],
    history: [
      { year: '1965', event: 'Henri Beaulieu s’établit en production laitière.' },
      { year: '1992', event: 'Bruno prend la relève et ajoute une porcherie pour diversifier les revenus.' },
      { year: '1998', event: 'crise du porc; la production laitière soutient l’entreprise.' },
      { year: '2012', event: 'achat de terres; les grandes cultures prennent de l’ampleur.' },
      { year: '2017', event: 'stabulation libre et deux premiers robots.' },
      { year: '2020', event: 'Antoine revient après ses études; troisième robot.' },
      { year: '2022', event: 'Antoine devient actionnaire.' },
      { year: '2025', event: 'Guillaume annonce son intention de revenir; la porcherie a besoin de rénovations importantes.' },
    ],
    whoDecides:
      'Bruno dirige et tranche. Caroline tient l’administration et fait office de conseil de famille à elle seule. Antoine décide dans l’étable, mais les investissements passent par son père. Guillaume n’a aucune voix, bien qu’on parle de lui à chaque réunion.',
    relations: [
      {
        parties: 'Bruno et Antoine',
        summary: 'Respect mutuel, désaccord stratégique. Le père a bâti la porcherie; le fils la voit comme le maillon faible.',
      },
      {
        parties: 'Antoine et Guillaume',
        summary: 'Bons frères, concurrents potentiels. Chacun défend « sa » production et, à travers elle, sa place.',
      },
      {
        parties: 'Caroline et ses fils',
        summary: 'Elle refuse de choisir entre eux et cherche une structure qui donne à chacun un secteur.',
      },
      {
        parties: 'Bruno et Steve',
        summary: 'Douze ans de travail ensemble à la porcherie. Bruno se sent responsable de lui.',
      },
      {
        parties: 'Antoine et Marie-Pier',
        summary: 'Elle pousse pour de la clarté; il lui demande de la patience.',
      },
    ],
    stakes: [
      'L’entreprise est rentable et assez grande pour faire vivre deux relèves, mais pas sans choix. La porcherie doit être rénovée ou fermée. La rénover, c’est faire une place à Guillaume et immobiliser du capital qu’Antoine destinait au lait. La fermer, c’est fermer aussi la porte au cadet.',
      'Bruno voudrait garder une seule entreprise avec deux secteurs. Antoine préférerait deux entités distinctes pour que chacun réponde de ses résultats. Guillaume, lui, attend qu’on lui dise s’il a une place avant de quitter un bon emploi.',
      'Personne n’a encore chiffré les deux scénarios côte à côte. La discussion reste donc au niveau des convictions, et des loyautés.',
    ],
    strengths:
      'Une entreprise solide, deux fils formés et intéressés, une mère qui tient les fils de la communication et un employé clé loyal.',
    quotes: [
      { text: 'En 1998, c’est le lait qui a sauvé le porc. Un jour, ce sera peut-être l’inverse.', speaker: 'Bruno' },
      { text: 'Je ne veux pas que mes robots paient pour une porcherie à refaire.', speaker: 'Antoine' },
      { text: 'Je ne demande pas la moitié de la ferme. Je demande de savoir si j’ai ma place.', speaker: 'Guillaume' },
      { text: 'J’ai deux garçons. Je ne signerai rien qui en laisse un dehors.', speaker: 'Caroline' },
      { text: 'Si la porcherie ferme, qu’est-ce que je deviens, moi?', speaker: 'Steve' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-10': {
    farmId: 'ferme-10',
    farmName: 'Ferme La Colline Verte inc.',
    municipalityRegion: 'Saint-Isidore (Chaudière-Appalaches)',
    legalFormAndOwners: 'Société par actions – actionnaires : Pierre Gagnon et Hélène Gagnon',
    dossierBenchmarks:
      '28 vaches, quota de 34 kg MG/jour, 82 ha. Stabulation entravée, lactoduc à 6 unités. Main-d’œuvre : les 2 propriétaires et 1 employé à temps partiel. Travaux à forfait pour des voisins (pressage, épandage). Autonomie financière de 0,86; bénéfice net de 61 820 $; coût de revient de 80,62 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_La_Colline_Verte_3a0f7a01.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_La_Colline_Verte.pdf',
    people: [
      {
        name: 'Pierre Gagnon',
        age: '59',
        relation: 'Actionnaire, conjoint d’Hélène',
        role: 'Traite matin et soir, champs, travaux à forfait. Environ 60 h par semaine.',
        intention5Years: 'Traire jusqu’à 65 ans. Ne s’imagine pas sans vaches.',
      },
      {
        name: 'Hélène Gagnon',
        age: '57',
        relation: 'Actionnaire, conjointe de Pierre',
        role: 'Traite du soir, veaux, comptabilité. Environ 35 h par semaine.',
        intention5Years: 'Vendre le quota d’ici 2 ans, garder la terre, les cultures et le forfait.',
      },
      {
        name: 'Jonathan Gagnon',
        age: '26',
        relation: 'Neveu de Pierre',
        role: 'Employé sur une grande ferme laitière de la région. Vient aider aux foins.',
        intention5Years: 'S’établir. A demandé s’il pourrait louer l’étable et racheter le troupeau graduellement.',
      },
      {
        name: 'Isabelle Gagnon',
        age: '33',
        relation: 'Fille',
        role: 'Physiothérapeute à Lévis. Aucune implication.',
        intention5Years: 'Pas d’intérêt pour la ferme; veut que ses parents arrêtent en santé.',
      },
      {
        name: 'Mathis Gagnon',
        age: '30',
        relation: 'Fils',
        role: 'Soudeur à Sainte-Marie. Aide pour la machinerie.',
        intention5Years: 'Garderait volontiers la terre et la maison, pas le troupeau.',
      },
      {
        name: 'Olivier Drouin',
        age: '17',
        relation: 'Employé à temps partiel',
        role: 'Fils d’un voisin. Traite la fin de semaine et l’été.',
        intention5Years: 'Part étudier dans un an.',
      },
    ],
    history: [
      { year: '1949', event: 'Émile Gagnon, grand-père de Pierre, défriche le haut de la colline.' },
      { year: '1987', event: 'construction du premier silo; Pierre travaille déjà avec son père.' },
      { year: '1992', event: 'Pierre et Hélène prennent la relève.' },
      { year: '1998', event: 'second silo et achat de quota; le troupeau atteint sa taille actuelle.' },
      { year: '2010', event: 'début du pressage et de l’épandage à forfait pour des voisins.' },
      { year: '2018', event: 'dernier prêt important remboursé; depuis, la ferme investit peu.' },
      { year: '2024', event: 'Jonathan parle pour la première fois de s’établir sur la ferme de son oncle.' },
      { year: '2025', event: 'Hélène demande une évaluation de la valeur du quota et des terres.' },
    ],
    whoDecides:
      'Pierre et Hélène ont toujours décidé ensemble, et c’est la première fois en trente-trois ans qu’ils ne s’entendent pas. Comme ils détiennent la société à deux, aucune décision ne peut se prendre sans l’autre.',
    relations: [
      {
        parties: 'Pierre et Hélène',
        summary: 'Un couple uni, pris dans un désaccord sur la fin de carrière. Elle a fait ses calculs; lui ne veut pas les regarder.',
      },
      {
        parties: 'Pierre et Jonathan',
        summary: 'Le neveu ressemble à l’oncle : il aime les vaches. Pierre y voit une façon de continuer sans le dire à Hélène.',
      },
      {
        parties: 'Hélène et Jonathan',
        summary: 'Elle l’aime bien, mais craint un arrangement familial flou où le couple financerait la relève à même sa retraite.',
      },
      {
        parties: 'Les parents et leurs enfants',
        summary: 'Isabelle et Mathis appuient leur mère. Pierre se sent seul contre trois.',
      },
    ],
    stakes: [
      'La ferme est petite, rentable et presque sans dette. Le désaccord ne porte pas sur l’argent, mais sur ce que sera la vie après les vaches. Pour Hélène, vendre le quota maintenant assure la retraite et libère du temps. Pour Pierre, arrêter de traire, c’est cesser d’être cultivateur.',
      'La proposition de Jonathan complique les choses. Elle offre une troisième voie, mais elle repose sur la confiance et sur des conditions que personne n’a encore mises par écrit : loyer, prix du troupeau, durée, place de Pierre dans l’étable.',
      'Mathis voudrait la terre et la maison. Si le quota est vendu, si Jonathan loue l’étable ou si tout reste en l’état, sa place n’est pas la même. Personne ne lui a demandé de préciser ce qu’il souhaite.',
    ],
    strengths:
      'Une situation financière qui laisse le choix, un couple qui se parle, un neveu sérieux et des enfants présents. Aucune urgence ne force une mauvaise décision.',
    quotes: [
      { text: 'Qu’est-ce que je vais faire à 6 heures le matin, moi, sans vaches?', speaker: 'Pierre' },
      { text: 'On a assez pour arrêter. Ce qu’on n’a pas, c’est du temps à perdre.', speaker: 'Hélène' },
      { text: 'Je ne demande pas un cadeau. Je demande une chance, avec un contrat.', speaker: 'Jonathan' },
      { text: 'Si c’est la famille, ça ne veut pas dire que ça ne s’écrit pas.', speaker: 'Hélène' },
      { text: 'Mon grand-père a monté cette colline avec des chevaux. Ce n’est pas moi qui vais fermer l’étable.', speaker: 'Pierre' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-11': {
    farmId: 'ferme-11',
    farmName: 'Ferme Horizon Plus inc.',
    municipalityRegion: 'Sainte-Hélène-de-Bagot (Montérégie)',
    legalFormAndOwners: 'Société par actions – actionnaires : Stéphane, Karine et Félix Lambert',
    dossierBenchmarks:
      '109 vaches, quota de 143 kg MG/jour, 184 ha. Étable neuve en 2023, stabulation libre et 2 robots de traite. Main-d’œuvre : 2 propriétaires, 2 employés à temps plein et 2 travailleurs étrangers. Autonomie financière de 0,34; perte nette de 34 840 $; coût de revient de 104,33 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Horizon_Plus_9c6935f8.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Horizon_Plus.pdf',
    people: [
      {
        name: 'Stéphane Lambert',
        age: '45',
        relation: 'Actionnaire principal',
        role: 'Direction, cultures, finances et travaux à forfait. Environ 65 h par semaine.',
        intention5Years: 'Rentabiliser l’étable neuve, puis continuer de grossir. Décide vite et souvent seul.',
      },
      {
        name: 'Karine Lambert',
        age: '43',
        relation: 'Actionnaire, conjointe de Stéphane',
        role: 'Paie et administration, environ 10 h par semaine. Technicienne comptable dans un bureau de Saint-Hyacinthe.',
        intention5Years: 'Revenir à des résultats positifs avant tout nouveau projet.',
      },
      {
        name: 'Félix Lambert',
        age: '24',
        relation: 'Actionnaire depuis 2024, fils',
        role: 'Troupeau, robots et suivi des données. Environ 60 h par semaine. Diplômé en gestion d’entreprise agricole.',
        intention5Years: 'Obtenir de vraies responsabilités et un plan de transfert écrit.',
      },
      {
        name: 'Martin Gélinas',
        age: '38',
        relation: 'Employé depuis 9 ans',
        role: 'Responsable des champs et de la machinerie, à temps plein.',
        intention5Years: 'Rester, s’il garde son autonomie et son rôle.',
      },
      {
        name: 'Audrey Fontaine',
        age: '26',
        relation: 'Employée à temps plein',
        role: 'Soins du troupeau, veaux et vaches en transition.',
        intention5Years: 'Incertaine; trouve la charge lourde depuis l’agrandissement.',
      },
      {
        name: 'José et Luis',
        age: '31 et 27',
        relation: 'Travailleurs étrangers temporaires',
        role: 'Alimentation, nettoyage et aide à l’étable. Parlent surtout espagnol.',
        intention5Years: 'Renouveler leur contrat si le climat de travail reste bon.',
      },
    ],
    history: [
      { year: '1986', event: 'Normand Lambert, père de Stéphane, achète la ferme avec 40 vaches en stabulation entravée.' },
      { year: '2008', event: 'Stéphane et Karine prennent la relève.' },
      { year: '2014', event: 'achat de terres; début des travaux à forfait pour des voisins.' },
      { year: '2016', event: 'embauche de Martin.' },
      { year: '2021', event: 'Félix commence ses études en gestion agricole; le projet d’étable neuve prend forme.' },
      { year: '2023', event: 'construction de l’étable neuve et installation de 2 robots de traite.' },
      { year: '2024', event: 'Félix devient actionnaire; arrivée des deux travailleurs étrangers.' },
      { year: '2025', event: 'l’exercice se termine par une perte nette.' },
    ],
    whoDecides:
      'Stéphane décide, comme avant l’agrandissement. Karine signe et voit les chiffres, mais n’est informée de certains projets qu’au moment du financement. Félix dirige le troupeau au quotidien sans autorité reconnue sur les employés.',
    relations: [
      {
        parties: 'Stéphane et Karine',
        summary: 'Elle freine, il accélère. Leurs discussions sur la ferme se terminent souvent par « on en reparlera ».',
      },
      {
        parties: 'Stéphane et Félix',
        summary: 'Le père est fier de son fils, mais le traite encore en apprenti. Félix hésite entre s’affirmer et attendre son tour.',
      },
      {
        parties: 'Félix et Martin',
        summary: 'Tension ouverte. Martin, quatorze ans de plus et neuf ans d’ancienneté, accepte mal les consignes du « fils du boss ».',
      },
      {
        parties: 'Audrey et l’équipe',
        summary: 'Elle fait le lien avec José et Luis, qu’elle forme par gestes et avec une application de traduction. Personne ne l’a nommée responsable.',
      },
      {
        parties: 'Rosalie et la ferme',
        summary: 'La sœur de Félix, 21 ans, étudie à l’université et n’y travaille pas. Ses parents veulent être équitables envers elle.',
      },
    ],
    stakes: [
      'L’entreprise a grossi plus vite que son organisation. Stéphane porte seul les grandes décisions. Karine, qui voit les chiffres, s’inquiète de la perte. Félix maîtrise les robots et les données, mais il apprend souvent les décisions une fois qu’elles sont prises.',
      'L’équipe compte maintenant six personnes en plus de la famille. Il n’y a ni réunion d’équipe, ni description de tâches, ni personne clairement responsable des travailleurs étrangers. Les erreurs à l’étable sont attribuées tantôt à la langue, tantôt à Félix, tantôt à personne.',
      'Si Martin ou Audrey partait, la ferme perdrait un savoir-faire difficile à remplacer au moment où elle a le moins de marge financière.',
    ],
    strengths:
      'Des installations neuves, une relève formée et déjà actionnaire, des employés d’expérience et une conjointe qui maîtrise les chiffres.',
    quotes: [
      { text: 'On a bâti une étable pour quarante ans. Il faut juste passer les cinq premières.', speaker: 'Stéphane' },
      { text: 'Je ne suis pas contre les projets. Je suis contre les projets qu’on apprend à la banque.', speaker: 'Karine' },
      { text: 'Je suis actionnaire sur papier. Dans la cour, je suis encore le fils du boss.', speaker: 'Félix' },
      { text: 'Avant, on était quatre et on se parlait en dînant. Aujourd’hui, on est neuf et on ne se parle plus.', speaker: 'Stéphane' },
      { text: 'J’étais ici avant qu’il ait son permis de conduire.', speaker: 'Martin, à propos de Félix' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-12': {
    farmId: 'ferme-12',
    farmName: 'Ferme Héritage Morin inc.',
    municipalityRegion: 'La Présentation (Montérégie)',
    legalFormAndOwners: 'Société par actions – relève : Jessica Morin; cédants : Luc Morin et Diane Brodeur',
    dossierBenchmarks:
      '54 vaches, quota de 65 kg MG/jour, 99 ha. Stabulation libre et salle de traite double-6. Main-d’œuvre : les 2 actionnaires de la relève, les cédants en aide occasionnelle et 1 employé à temps plein. Autonomie financière de 0,16; bénéfice net de 19 683 $; coût de revient de 103,86 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Heritage_Morin_fe58de38.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Heritage_Morin.pdf',
    people: [
      {
        name: 'Jessica Morin',
        age: '28',
        relation: 'Actionnaire principale, fille des cédants',
        role: 'Gestion du troupeau, finances et relations avec les conseillers. Environ 60 h par semaine.',
        intention5Years: 'Stabiliser les finances, puis moderniser la régie. Veut décider par elle-même.',
      },
      {
        name: 'Alexandre Côté',
        age: '30',
        relation: 'Conjoint de Jessica, actionnaire minoritaire',
        role: 'Champs, machinerie et entretien. Environ 55 h par semaine. Ancien mécanicien agricole.',
        intention5Years: 'Prendre une vraie place dans les décisions, pas seulement dans les travaux.',
      },
      {
        name: 'Luc Morin',
        age: '61',
        relation: 'Cédant, père de Jessica',
        role: 'Présent presque tous les matins; aide aux champs et aux récoltes, sans horaire fixe.',
        intention5Years: 'Rester utile et voir la ferme durer. A du mal à lâcher prise.',
      },
      {
        name: 'Diane Brodeur',
        age: '59',
        relation: 'Cédante, mère de Jessica',
        role: 'A tenu les livres pendant 30 ans; les a remis à Jessica. Garde sa petite-fille deux jours par semaine.',
        intention5Years: 'Profiter de sa retraite. Souhaite que Luc ralentisse pour vrai.',
      },
      {
        name: 'Samuel Dion',
        age: '22',
        relation: 'Employé à temps plein',
        role: 'Traite, alimentation et soins. Environ 40 h par semaine.',
        intention5Years: 'Rester si les conditions et l’horaire demeurent stables.',
      },
      {
        name: 'Marc-André Morin',
        age: '32',
        relation: 'Frère de Jessica',
        role: 'Comptable à Montréal. Aucune implication.',
        intention5Years: 'A accepté le transfert à sa sœur; suit de loin la santé financière de la ferme.',
      },
    ],
    history: [
      { year: '1958', event: 'Armand Morin fonde la ferme sur la terre familiale.' },
      { year: '1989', event: 'Luc et Diane prennent la relève.' },
      { year: '2001', event: 'construction du premier silo-tour.' },
      { year: '2010', event: 'passage à la stabulation libre et à la salle de traite; second silo.' },
      { year: '2019', event: 'Jessica revient à la ferme après ses études et deux ans dans un centre d’insémination.' },
      { year: '2021', event: 'Alexandre quitte son emploi de mécanicien pour travailler à la ferme.' },
      { year: '2023', event: 'transfert à Jessica et Alexandre; le financement du transfert pèse lourd sur l’entreprise.' },
      { year: '2024', event: 'naissance de Léa; Luc reprend une partie de la traite pendant trois mois, et ne s’en retire pas tout à fait.' },
    ],
    whoDecides:
      'Sur papier, Jessica décide, avec Alexandre. Dans les faits, Luc continue de donner des consignes à l’étable et aux champs. Les décisions financières sont très encadrées par le prêteur, ce qui laisse peu de latitude.',
    relations: [
      {
        parties: 'Jessica et Luc',
        summary: 'Beaucoup d’affection et un désaccord de fond sur la régie. Elle veut des données; il se fie à son œil. Ni l’un ni l’autre ne veut blesser l’autre.',
      },
      {
        parties: 'Alexandre et Luc',
        summary: 'Ils travaillent ensemble aux champs. Luc lui explique encore comment faire ce qu’il fait depuis quatre ans.',
      },
      {
        parties: 'Jessica et Alexandre',
        summary: 'Solidaires, mais Alexandre reproche à Jessica de ménager son père à ses dépens.',
      },
      {
        parties: 'Diane et Luc',
        summary: 'Elle a tourné la page; lui non. Elle sert de messagère entre le père et la fille.',
      },
      {
        parties: 'Samuel et ses trois patrons',
        summary: 'Il ne sait pas toujours qui écouter et finit par suivre celui qui est sur place.',
      },
    ],
    stakes: [
      'Le transfert est fait sur papier, mais pas encore dans les habitudes. Luc arrive à l’étable à 5 h 30 et continue de donner les consignes à Samuel. Jessica veut revoir l’alimentation et le suivi de la reproduction; son père juge que « ça a toujours bien marché comme ça ».',
      'Alexandre fait une grande part des heures, mais il se sent encore « le gendre ». Avec une jeune enfant et une ferme très endettée, le couple n’a presque aucune marge, ni en temps ni en argent. Une erreur de régie ou un départ de Samuel se ferait sentir tout de suite.',
      'L’aide des cédants est précieuse et gratuite, ce qui rend la conversation plus difficile : comment demander à quelqu’un de rendre service autrement?',
    ],
    strengths:
      'Une relève formée et déterminée, des cédants disponibles et de bonne foi, un frère qui a accepté le transfert sans conflit.',
    quotes: [
      { text: 'Mon père m’a vendu la ferme, mais il n’a pas encore vendu sa chaise.', speaker: 'Jessica' },
      { text: 'Je veux bien me taire, mais quand je vois une vache qui boite, je le dis.', speaker: 'Luc' },
      { text: 'Les paiements passent avant tout le reste. Ça ne laisse pas grand place à l’erreur.', speaker: 'Jessica' },
      { text: 'Ça fait deux ans que je suis actionnaire, et on me présente encore comme le chum de Jessica.', speaker: 'Alexandre' },
      { text: 'Luc dit qu’il est à la retraite. Il est à la retraite à l’étable.', speaker: 'Diane' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-13': {
    farmId: 'ferme-13',
    farmName: 'Ferme Vallée-Bleue inc.',
    municipalityRegion: 'Warwick (Centre-du-Québec)',
    legalFormAndOwners: 'Société par actions – actionnaires : François Bélanger et Nathalie Bélanger',
    dossierBenchmarks:
      '59 vaches, quota de 73 kg MG/jour, 109 ha. Stabulation libre, salle de traite double-6 en parallèle. Main-d’œuvre : 2 propriétaires et 1 employé à temps plein. Pressage à forfait. Autonomie financière de 0,50; bénéfice net de 91 326 $; coût de revient de 83,75 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Vallee-Bleue_f58e070d.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Vallee-Bleue.pdf',
    people: [
      {
        name: 'François Bélanger',
        age: '48',
        relation: 'Actionnaire, conjoint de Nathalie',
        role: 'Troupeau, traite, cultures, forfait. Environ 65 h par semaine.',
        intention5Years: 'Alléger sa charge. Ne voit pas comment ajouter un projet sans s’épuiser.',
      },
      {
        name: 'Nathalie Bélanger',
        age: '47',
        relation: 'Actionnaire, conjointe de François',
        role: 'Comptabilité, veaux, traite d’appoint, environ 30 h par semaine. A travaillé 12 ans dans une fromagerie de la région.',
        intention5Years: 'Lancer un projet de mise en marché locale lié au lait de la ferme.',
      },
      {
        name: 'Maude Bélanger',
        age: '20',
        relation: 'Fille',
        role: 'Étudiante en transformation des aliments.',
        intention5Years: 'Travailler avec sa mère sur un projet de transformation; pas dans l’étable.',
      },
      {
        name: 'Loïc Bélanger',
        age: '17',
        relation: 'Fils',
        role: 'Au secondaire. Aide à contrecœur.',
        intention5Years: 'Veut devenir électricien. Pas d’intérêt pour la ferme.',
      },
      {
        name: 'Benoît Bélanger',
        age: '52',
        relation: 'Frère de François',
        role: 'Camionneur. Avait renoncé à la ferme en 2003.',
        intention5Years: 'Aucune attente; reste proche de son frère.',
      },
      {
        name: 'Jordan Hamel',
        age: '26',
        relation: 'Employé à temps plein',
        role: 'Traite, alimentation, pressage. À la ferme depuis 3 ans.',
        intention5Years: 'Aimerait plus de responsabilités et, un jour, s’associer.',
      },
    ],
    history: [
      { year: '1972', event: 'Gérard Bélanger s’établit dans la vallée.' },
      { year: '1997', event: 'premier silo-tour.' },
      { year: '2003', event: 'François prend la relève; son frère Benoît choisit le camionnage.' },
      { year: '2011', event: 'stabulation libre, salle de traite et second silo.' },
      { year: '2012 à 2024', event: 'Nathalie travaille à l’extérieur, dans une fromagerie.' },
      { year: '2019', event: 'début du pressage à forfait.' },
      { year: '2024', event: 'Nathalie quitte son emploi pour revenir à la ferme avec l’idée d’un projet.' },
      { year: '2025', event: 'Maude choisit ses études en fonction de ce projet.' },
    ],
    whoDecides:
      'François a dirigé seul la ferme pendant vingt ans, Nathalie travaillant à l’extérieur. Depuis son retour, les rôles ne sont pas redéfinis : elle est actionnaire, mais elle a le sentiment de devoir demander la permission.',
    relations: [
      {
        parties: 'François et Nathalie',
        summary: 'Il est fatigué; elle est pleine d’élan. Il entend dans son projet une charge de plus, elle entend dans ses réserves un refus.',
      },
      {
        parties: 'Nathalie et Maude',
        summary: 'Mère et fille montent le projet ensemble, tableaux et visites à l’appui. François se sent mis devant le fait accompli.',
      },
      {
        parties: 'François et Jordan',
        summary: 'L’employé est fiable et ambitieux. François n’a jamais pensé lui déléguer la régie, ni lui offrir des parts.',
      },
      {
        parties: 'François et Loïc',
        summary: 'Le père a compris que son fils ne reprendrait pas la ferme; ils n’en ont jamais parlé.',
      },
    ],
    stakes: [
      'Le projet de Nathalie repose sur un savoir-faire réel et sur une région où la transformation laitière est bien implantée. Mais il arrive dans une ferme où une seule personne porte presque tout le travail de production. Sans alléger la charge de François, tout projet s’ajoute sur ses épaules.',
      'La solution passe peut-être par Jordan, qui voudrait justement plus de responsabilités. Lui confier le troupeau libérerait François, mais cela suppose de déléguer, de mieux payer et peut-être de partager la propriété avec quelqu’un qui n’est pas de la famille.',
      'La relève est incertaine : Loïc ne veut pas de la ferme, Maude veut la transformation et non l’étable. Qui traira dans quinze ans? La question n’a pas été posée.',
    ],
    strengths:
      'Une ferme rentable, une expertise rare en transformation au sein du couple, une fille engagée et un employé de valeur.',
    quotes: [
      { text: 'Ton projet est beau. Dis-moi juste qui va traire pendant que tu le fais.', speaker: 'François' },
      { text: 'J’ai fait du fromage douze ans pour les autres. Je sais ce que ça vaut, notre lait.', speaker: 'Nathalie' },
      { text: 'Je n’ai pas choisi mon programme pour travailler ailleurs.', speaker: 'Maude' },
      { text: 'Je ferais plus si on me laissait faire plus.', speaker: 'Jordan' },
      { text: 'Loïc ne la prendra pas, la ferme. Je le sais. On n’en parle pas.', speaker: 'François' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-14': {
    farmId: 'ferme-14',
    farmName: 'Ferme Sous-Bois inc.',
    municipalityRegion: 'Hébertville (Saguenay–Lac-Saint-Jean)',
    legalFormAndOwners: 'Société par actions – actionnaires : Yvan Tremblay et Nicole Gauthier',
    dossierBenchmarks:
      '33 vaches, quota de 40 kg MG/jour, 83 ha. Stabulation entravée, lactoduc à 6 unités. Main-d’œuvre : les 2 propriétaires et 1 employé à temps partiel. Travaux à forfait pour des voisins. Autonomie financière de 0,91; bénéfice net de 88 704 $; coût de revient de 71,00 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Sous-Bois_9e1a91bb.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Sous-Bois.pdf',
    people: [
      {
        name: 'Yvan Tremblay',
        age: '63',
        relation: 'Actionnaire, conjoint de Nicole',
        role: 'Traite, champs, forfait. Environ 55 h par semaine.',
        intention5Years: 'Transmettre la ferme telle qu’elle est, sans dette. Refuse d’emprunter à son âge.',
      },
      {
        name: 'Nicole Gauthier',
        age: '60',
        relation: 'Actionnaire, conjointe d’Yvan',
        role: 'Veaux, traite du soir, comptabilité. Environ 30 h par semaine.',
        intention5Years: 'Aider sa fille à revenir; prête à prendre un risque mesuré.',
      },
      {
        name: 'Marianne Tremblay',
        age: '34',
        relation: 'Fille',
        role: 'Technologue en transformation des aliments à Québec. Veut revenir s’établir.',
        intention5Years: 'Reprendre la ferme et y ajouter la transformation du lait et la vente directe.',
      },
      {
        name: 'Julien Fortier',
        age: '36',
        relation: 'Conjoint de Marianne',
        role: 'Cuisinier. N’a jamais travaillé sur une ferme.',
        intention5Years: 'Suivre Marianne; s’occuperait de la vente et de l’accueil.',
      },
      {
        name: 'Dominic Tremblay',
        age: '38',
        relation: 'Fils',
        role: 'Opérateur à l’aluminerie d’Alma. Aide aux récoltes.',
        intention5Years: 'Ne veut pas la ferme; doute du projet de sa sœur et craint pour le patrimoine de ses parents.',
      },
      {
        name: 'Bastien Côté',
        age: '20',
        relation: 'Employé à temps partiel',
        role: 'Traite la fin de semaine et l’été.',
        intention5Years: 'Disponible encore deux ans.',
      },
    ],
    history: [
      { year: '1958', event: 'Adélard Tremblay ouvre la terre au bord du boisé.' },
      { year: '1987', event: 'premier silo-tour; Yvan travaille avec son père.' },
      { year: '1990', event: 'Yvan et Nicole prennent la relève.' },
      { year: '1998', event: 'second silo; le troupeau atteint 33 vaches et n’a plus changé.' },
      { year: '2012', event: 'dernier emprunt remboursé; règle d’or d’Yvan : « on achète quand on a l’argent ».' },
      { year: '2020', event: 'Marianne commence à parler d’un retour dans la région.' },
      { year: '2024', event: 'elle présente à ses parents un projet de transformation à la ferme.' },
      { year: '2025', event: 'Yvan a 63 ans; aucune décision n’est prise.' },
    ],
    whoDecides:
      'Yvan décide, et sa règle n’a jamais varié : pas de dette. Nicole a toujours suivi, mais pour la première fois elle défend un autre point de vue. Marianne n’a aucun pouvoir tant que rien n’est transféré.',
    relations: [
      {
        parties: 'Yvan et Marianne',
        summary: 'Il est fier d’elle et inquiet de son projet. Elle se sent écoutée, mais pas entendue.',
      },
      {
        parties: 'Yvan et Nicole',
        summary: 'Trente-cinq ans d’accord sur tout. Le projet de leur fille est leur premier vrai désaccord.',
      },
      {
        parties: 'Marianne et Dominic',
        summary: 'Le frère pense que sa sœur va « brûler » ce que les parents ont mis une vie à bâtir. Elle lui reproche de juger sans proposer.',
      },
      {
        parties: 'Yvan et Julien',
        summary: 'Poli, distant. Yvan ne voit pas ce qu’un cuisinier fera dans une étable.',
      },
    ],
    stakes: [
      'La ferme est petite, sans dette et très rentable pour sa taille. Yvan y voit la preuve que sa façon de faire est la bonne. Marianne y voit une base solide pour un projet qui exigerait d’emprunter : un local de transformation, de l’équipement, des permis.',
      'Deux logiques s’affrontent. Pour le père, transmettre une ferme sans dette est le plus beau cadeau. Pour la fille, une ferme de 33 vaches ne fera pas vivre un ménage de plus sans valeur ajoutée. Chacun a raison dans son cadre.',
      'Le temps joue contre tous : Yvan veut ralentir, Marianne ne quittera pas son emploi sans engagement clair, et Dominic attend de savoir ce qu’il adviendra de l’héritage.',
    ],
    strengths:
      'Une santé financière exceptionnelle, une fille qualifiée dans un domaine complémentaire, une mère qui fait le pont et aucune urgence financière.',
    quotes: [
      { text: 'J’ai mis vingt ans à me débarrasser de la banque. Je ne la ferai pas rentrer par la porte d’en arrière.', speaker: 'Yvan' },
      { text: 'Avec 33 vaches, papa, on ne vit pas à quatre. Il faut vendre autre chose que du lait en vrac.', speaker: 'Marianne' },
      { text: 'Il ne lui dit pas non. Il lui dit : pas tout de suite. À 63 ans, c’est pareil.', speaker: 'Nicole' },
      { text: 'Du fromage… On est des cultivateurs, pas des commerçants.', speaker: 'Yvan' },
      { text: 'Si ça ne marche pas, ce n’est pas elle qui perd, c’est eux.', speaker: 'Dominic' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-15': {
    farmId: 'ferme-15',
    farmName: 'Ferme Petit-Bois inc.',
    municipalityRegion: 'Saint-Prosper (Chaudière-Appalaches)',
    legalFormAndOwners: 'Société par actions – actionnaires : Daniel Poulin et Josée Veilleux',
    dossierBenchmarks:
      '74 vaches, quota de 94 kg MG/jour, 138 ha. Stabulation libre, salle de traite double-6 en parallèle. Main-d’œuvre : 2 propriétaires et 1 employé à temps plein. Pressage à forfait. Autonomie financière de 0,49; bénéfice net de 98 374 $; coût de revient de 86,96 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Petit-Bois_7a78b16a.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Petit-Bois.pdf',
    people: [
      {
        name: 'Daniel Poulin',
        age: '51',
        relation: 'Actionnaire, conjoint de Josée',
        role: 'Troupeau, traite, cultures. Environ 60 h par semaine.',
        intention5Years: 'Continuer comme maintenant. Se méfie des projets qui « éparpillent ».',
      },
      {
        name: 'Josée Veilleux',
        age: '49',
        relation: 'Actionnaire, conjointe de Daniel',
        role: 'Finances, veaux, traite du soir. Environ 45 h par semaine.',
        intention5Years: 'Diversifier les revenus; cherche un projet à elle pour les quinze prochaines années.',
      },
      {
        name: 'Zachary Poulin',
        age: '19',
        relation: 'Fils cadet',
        role: 'Étudiant en gestion d’entreprise agricole. Travaille à la ferme l’été.',
        intention5Years: 'Revenir dès la fin de ses études, dans un an.',
      },
      {
        name: 'Anne-Sophie Poulin',
        age: '23',
        relation: 'Fille aînée',
        role: 'Études en marketing à Québec.',
        intention5Years: 'Pas intéressée par la production; ouverte à aider sa mère pour un projet de mise en marché.',
      },
      {
        name: 'Florent Rodrigue',
        age: '58',
        relation: 'Employé à temps plein',
        role: 'Traite du matin, alimentation, entretien. À la ferme depuis 16 ans.',
        intention5Years: 'Prendre sa retraite vers 62 ans. Connaît la ferme mieux que quiconque.',
      },
      {
        name: 'Yvon Poulin',
        age: '77',
        relation: 'Père de Daniel',
        role: 'Retraité, habite au village.',
        intention5Years: 'Content que son petit-fils veuille revenir.',
      },
    ],
    history: [
      { year: '1969', event: 'Yvon Poulin reprend la terre familiale, bordée d’un boisé qui donne son nom à la ferme.' },
      { year: '1997', event: 'construction du premier silo-tour.' },
      { year: '2000', event: 'Daniel et Josée prennent la relève.' },
      { year: '2009', event: 'embauche de Florent.' },
      { year: '2011', event: 'stabulation libre, salle de traite et second silo.' },
      { year: '2017', event: 'achat de quota; début du pressage à forfait.' },
      { year: '2024', event: 'Zachary commence ses études et annonce son intention de revenir.' },
      { year: '2025', event: 'Josée présente à Daniel une première idée de diversification; il ne répond pas.' },
    ],
    whoDecides:
      'Daniel et Josée décident à deux, mais Daniel a un droit de veto de fait : ce qu’il ne veut pas faire ne se fait pas, parce que c’est lui qui trait. Josée tient les finances et sait que la ferme a les moyens d’un projet.',
    relations: [
      {
        parties: 'Daniel et Josée',
        summary: 'Un couple stable où l’un est satisfait et l’autre a envie d’autre chose. Josée a l’impression que ses idées sont accueillies par le silence.',
      },
      {
        parties: 'Daniel et Zachary',
        summary: 'Le père est heureux, mais voudrait que son fils travaille ailleurs deux ans. Le fils y voit un report inutile.',
      },
      {
        parties: 'Josée et Anne-Sophie',
        summary: 'La fille encourage sa mère et serait prête à s’associer à un projet de vente ou de transformation.',
      },
      {
        parties: 'Daniel et Florent',
        summary: 'Seize ans de confiance. Daniel n’a jamais envisagé la ferme sans lui.',
      },
      {
        parties: 'Zachary et Florent',
        summary: 'Florent lui a tout montré. Personne n’a planifié le passage du savoir-faire avant sa retraite.',
      },
    ],
    stakes: [
      'La ferme va bien, et c’est justement ce qui rend le changement difficile à justifier aux yeux de Daniel. Josée, elle, pense à la suite : un fils qui revient, un employé clé qui partira dans quatre ans et deux revenus à tirer de la même entreprise.',
      'Trois calendriers se chevauchent sans avoir été mis côte à côte : le retour de Zachary dans un an, le départ de Florent vers 2029 et le désir de Josée de lancer un projet maintenant. Zachary pourrait remplacer Florent, mais il veut être une relève, pas un employé.',
      'Daniel ne dit pas non; il ne dit rien. Josée commence à monter son projet avec sa fille, sans lui.',
    ],
    strengths:
      'Une entreprise rentable et peu risquée, deux enfants intéressés chacun à sa façon, un employé d’expérience encore là pour former la relève.',
    quotes: [
      { text: 'On fait bien une chose. Pourquoi en faire mal deux?', speaker: 'Daniel' },
      { text: 'J’ai 49 ans. Je ne veux pas faire les veaux et les chiffres jusqu’à 65.', speaker: 'Josée' },
      { text: 'Aller travailler ailleurs pour apprendre quoi? Tout ce que je veux savoir est ici.', speaker: 'Zachary' },
      { text: 'Florent va partir un jour. On fait comme si ça n’arriverait pas.', speaker: 'Josée' },
      { text: 'Quand je propose quelque chose, il me dit : on verra. Ça fait un an qu’on voit.', speaker: 'Josée' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },

  'ferme-16': {
    farmId: 'ferme-16',
    farmName: 'Ferme Les Jeunes Pousses inc.',
    municipalityRegion: 'Saint-Félix-de-Kingsey (Centre-du-Québec)',
    legalFormAndOwners: 'Société par actions – relève : Vincent Lapointe et Marie-Ève Lapointe; cédants : Jacques et Line Lapointe',
    dossierBenchmarks:
      '69 vaches, quota de 85 kg MG/jour, 134 ha. Stabulation libre; un robot de traite installé en 2025. Main-d’œuvre : les 2 actionnaires de la relève, les cédants en aide occasionnelle et 1 employé à temps plein. Autonomie financière de 0,24; bénéfice net pratiquement nul (11 $); coût de revient de 105,13 $/hl.',
    pdfUrl: '/assets/aistudio/6_Fiche_famille_Ferme_Les_Jeunes_Pousses_2b05cce3.pdf',
    pdfFileName: '6_Fiche_famille_Ferme_Les_Jeunes_Pousses.pdf',
    people: [
      {
        name: 'Vincent Lapointe',
        age: '30',
        relation: 'Actionnaire à 50 %, frère de Marie-Ève',
        role: 'Cultures, machinerie, robot et entretien. Environ 60 h par semaine.',
        intention5Years: 'Rentabiliser le robot; envisage un second robot pour ne plus dépendre d’un employé.',
      },
      {
        name: 'Marie-Ève Lapointe',
        age: '29',
        relation: 'Actionnaire à 50 %, sœur de Vincent',
        role: 'Troupeau, alimentation, finances. Environ 50 h par semaine. Mère d’un garçon de 1 an.',
        intention5Years: 'Faire une pause dans les investissements et dégager un salaire décent pour chacun.',
      },
      {
        name: 'Jacques Lapointe',
        age: '62',
        relation: 'Cédant, père',
        role: 'Aide aux champs et à l’étable, surtout le matin. Doutait du robot.',
        intention5Years: 'Toucher les paiements du transfert sans voir ses enfants s’épuiser.',
      },
      {
        name: 'Line Lapointe',
        age: '60',
        relation: 'Cédante, mère',
        role: 'Garde son petit-fils trois jours par semaine; ne travaille plus à la ferme.',
        intention5Years: 'Que le frère et la sœur restent en bons termes, quoi qu’il arrive à la ferme.',
      },
      {
        name: 'Jérémie Houle',
        age: '31',
        relation: 'Conjoint de Marie-Ève',
        role: 'Enseignant au secondaire. Aucune part.',
        intention5Years: 'Voudrait que Marie-Ève réduise ses heures; un deuxième enfant est souhaité.',
      },
      {
        name: 'Amélie Proulx et Tristan Blais',
        age: '27 et 24',
        relation: 'Conjointe de Vincent; employé à temps plein',
        role: 'Amélie : infirmière auxiliaire, aucune part. Tristan : traite d’appoint, alimentation, champs.',
        intention5Years: 'Amélie veut bâtir une maison sur la ferme. Tristan se demande si le robot rend son poste inutile.',
      },
    ],
    history: [
      { year: '1983', event: 'Jacques et Line s’établissent sur une ferme achetée d’un oncle.' },
      { year: '2001', event: 'construction du premier silo-tour.' },
      { year: '2010', event: 'second silo; passage à la stabulation libre avec salle de traite.' },
      { year: '2018', event: 'Vincent revient après ses études; Marie-Ève le rejoint l’année suivante.' },
      { year: '2022', event: 'transfert aux deux enfants à parts égales; la ferme est rebaptisée « Les Jeunes Pousses ».' },
      { year: '2024', event: 'naissance du fils de Marie-Ève; Jacques la remplace à l’étable pendant quatre mois.' },
      { year: '2025', event: 'installation d’un robot de traite, proposé par Vincent et accepté par Marie-Ève après de longues hésitations.' },
      { year: '2025', event: 'l’exercice se termine à l’équilibre, sans marge.' },
    ],
    whoDecides:
      'Le frère et la sœur détiennent chacun la moitié des actions et se sont promis de tout décider à deux. En pratique, Vincent propose les projets et Marie-Ève, qui tient les finances, se retrouve dans le rôle de celle qui dit non ou qui cède.',
    relations: [
      {
        parties: 'Vincent et Marie-Ève',
        summary: 'Proches depuis l’enfance. Le robot a laissé une trace : elle a accepté à contrecœur, et le résultat financier lui donne raison pour l’instant.',
      },
      {
        parties: 'Vincent et Jacques',
        summary: 'Le père avait prédit que le robot coûterait trop cher. Vincent veut lui prouver le contraire.',
      },
      {
        parties: 'Marie-Ève et Jérémie',
        summary: 'Il ne vient pas du milieu agricole et comprend mal qu’on travaille autant pour si peu de revenu.',
      },
      {
        parties: 'Les deux conjoints',
        summary: 'Amélie et Jérémie ne détiennent rien, mais leurs attentes (maison, horaires, enfants) pèsent sur chaque décision.',
      },
      {
        parties: 'Les associés et Tristan',
        summary: 'Vincent pense qu’un second robot remplacerait l’employé; Marie-Ève juge qu’on ne peut pas se passer de lui.',
      },
    ],
    stakes: [
      'L’entreprise ne dégage aucun surplus alors que deux ménages en dépendent, sans compter les paiements dus aux cédants. Vincent répond par l’investissement : un second robot réduirait la main-d’œuvre. Marie-Ève répond par la prudence : rembourser d’abord.',
      'Rien n’a été prévu pour le cas où l’un des deux voudrait ralentir, se retirer ou transmettre ses parts. Avec un jeune enfant et un autre souhaité, Marie-Ève se demande si elle peut tenir le rythme. Elle n’ose pas le dire à son frère, de peur qu’il y voie un abandon.',
      'Les parents dépendent des paiements pour leur retraite. Ils voient la tension monter et ne savent pas s’ils ont le droit de s’en mêler.',
    ],
    strengths:
      'Un frère et une sœur qui s’estiment, des cédants présents sans être envahissants, des installations récentes et un employé fiable.',
    quotes: [
      { text: 'On s’était dit : toujours à deux. On n’avait pas dit quoi faire quand on n’est pas d’accord.', speaker: 'Marie-Ève' },
      { text: 'Le robot, c’est pas une dépense, c’est un employé qui ne démissionne pas.', speaker: 'Vincent' },
      { text: 'J’ai dit oui au premier. Ne me demande pas de dire oui au deuxième cette année.', speaker: 'Marie-Ève' },
      { text: 'Je leur ai vendu une ferme qui faisait vivre une famille. Là, il y en a deux.', speaker: 'Jacques' },
      { text: 'Je ne veux pas qu’ils se perdent comme frère et sœur pour une question de vaches.', speaker: 'Line' },
    ],
    pedagogicalDisclaimer: DEFAULT_DISCLAIMER,
  },
};

function normalizeFarmKey(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function getFarmFamilyContext(profile: DairyFarmProfile): FarmFamilyContext | null {
  if (FARM_FAMILY_CONTEXTS[profile.id]) {
    return FARM_FAMILY_CONTEXTS[profile.id];
  }
  const target = normalizeFarmKey(profile.name);
  for (const ctx of Object.values(FARM_FAMILY_CONTEXTS)) {
    const ctxKey = normalizeFarmKey(ctx.farmName);
    if (ctxKey === target || target.includes(ctxKey) || ctxKey.includes(target)) {
      return ctx;
    }
  }
  return null;
}
