// Sponsored cards shown to Basic owners. ponytail: static content; move to an admin-managed table when sales sells ads.
export const ADS = [
  {
    id: 'a01', sponsor: 'Lac Hub Coworking', tone: 'navy',
    title: { fr: 'Un bureau aux Berges du Lac dès 290 DT/mois', en: 'A desk at Les Berges du Lac from 290 TND/month', ar: 'بيرو في البحيرة من 290 دينار في الشهر' },
    body: {
      fr: 'Postes flexibles, salles de réunion et fibre, à deux pas des investisseurs. Premier mois offert aux membres Fekrti.',
      en: 'Flexible desks, meeting rooms and fibre, a short walk from investors. First month free for Fekrti members.',
      ar: 'بلايص مرنة، قاعات اجتماعات وفيبر، قريب من المستثمرين. الشهر الأول بلاش لأعضاء فكرتي.',
    },
    cta: { fr: 'Réserver une visite', en: 'Book a visit', ar: 'احجز زيارة' },
  },
  {
    id: 'a02', sponsor: 'Bilan Plus Conseil', tone: 'emerald',
    title: { fr: 'Votre comptabilité de startup, sans stress', en: 'Startup accounting, stress-free', ar: 'المحاسبة متاع مشروعك بلا تعب راس' },
    body: {
      fr: 'Déclarations fiscales, paie et états financiers prêts pour vos investisseurs. Forfait jeunes entreprises.',
      en: 'Tax filings, payroll and investor-ready financial statements. A special package for young companies.',
      ar: 'التصاريح الجبائية، الشهريات والقوائم المالية جاهزة للمستثمرين. عرض خاص للمؤسسات الجديدة.',
    },
    cta: { fr: 'Demander un devis', en: 'Get a quote', ar: 'اطلب عرض سوم' },
  },
  {
    id: 'a03', sponsor: 'Studio Nakhla', tone: 'sand',
    title: { fr: 'Un logo qui raconte votre projet', en: 'A logo that tells your story', ar: 'لوغو يحكي حكاية مشروعك' },
    body: {
      fr: 'Identité visuelle, charte graphique et maquettes de packaging par une équipe de designers tunisiens.',
      en: 'Visual identity, brand guidelines and packaging mock-ups by a team of Tunisian designers.',
      ar: 'هوية بصرية، شارت غرافيك وتصاميم تعليب مع فريق ديزاينرز تونسيين.',
    },
    cta: { fr: 'Voir le portfolio', en: 'See the portfolio', ar: 'شوف الأعمال' },
  },
  {
    id: 'a04', sponsor: 'Académie Ra2ed', tone: 'emerald',
    title: { fr: 'Préparez votre levée en 6 semaines', en: 'Get ready to raise in 6 weeks', ar: 'حضّر روحك للتمويل في 6 جمعات' },
    body: {
      fr: 'Pitch, valorisation et négociation : un programme du soir animé par des fondateurs qui ont déjà levé.',
      en: 'Pitching, valuation and negotiation: an evening programme led by founders who have already raised.',
      ar: 'البيتش، التقييم والتفاوض: برنامج في الليل مع مؤسسين جمعو تمويل قبل.',
    },
    cta: { fr: 'S’inscrire', en: 'Sign up', ar: 'سجّل' },
  },
];

export const adService = { list: () => ADS }
