// Dummy activity: investor feedback, interest requests, conversations, reports and sponsored ads.

const fb = (id, projectId, investorId, stars, fr, en, ar, at) => ({ id, projectId, investorId, stars, comment: { fr, en, ar }, at });

export const FEEDBACK = [
  // p01 DataSouk (owner.pro)
  fb('f01', 'p01', 'i01', 5, 'Équipe solide et traction réelle. Les tableaux de bord sont déjà utilisés par deux marques nationales.', 'Strong team and real traction. The dashboards are already used by two national brands.', 'فريق قوي وعندهم نتائج حقيقية. زوز ماركات كبار يخدمو بالداشبورد من توّا.', '2025-08-20T10:15:00Z'),
  fb('f02', 'p01', 'i09', 4, 'Très bon produit. J’aimerais voir un plan plus clair sur la protection des données des épiciers.', 'Great product. I’d like a clearer plan on protecting grocers’ data.', 'برودوي باهي برشا. نحب نشوف خطة أوضح على حماية الداتا متاع العطّارة.', '2025-10-03T14:40:00Z'),
  fb('f03', 'p01', 'i05', 5, 'Modèle économique malin : le gratuit d’un côté finance le payant de l’autre.', 'Smart business model: the free side feeds the paid side.', 'فكرة ذكية: البلاش من جيهة يجيب الفلوس من جيهة أخرى.', '2025-12-01T09:05:00Z'),
  fb('f04', 'p01', 'i11', 4, 'Croissance impressionnante, mais la dépendance à quelques grandes marques reste un risque.', 'Impressive growth, but relying on a few big brands is still a risk.', 'النمو يعجب، أما الاعتماد على شوية ماركات كبار يبقى خطر.', '2026-03-12T16:20:00Z'),
  // p12 SaqiaTech (owner.pro)
  fb('f05', 'p12', 'i03', 4, 'Je connais bien les palmeraies de Kébili : le besoin est réel. Le prix du boîtier doit encore baisser.', 'I know Kebili’s palm groves well: the need is real. The unit price still has to come down.', 'نعرف غابات قبلي مليح، الحاجة موجودة. أما سوم البواطة لازم ينقص شوية.', '2026-04-08T11:30:00Z'),
  fb('f06', 'p12', 'i07', 3, 'Idée pertinente, mais le pilote est encore petit pour juger. À revoir après la saison d’été.', 'Relevant idea, but the pilot is too small to judge. Worth revisiting after the summer season.', 'الفكرة في بلاصتها، أما التجربة مازالت صغيرة. نرجعولها بعد الصيف.', '2026-05-15T08:50:00Z'),
  fb('f07', 'p12', 'i01', 5, 'Économiser l’eau dans le Sud, c’est l’enjeu des dix prochaines années. Bravo pour l’approche SMS.', 'Saving water in the South is the challenge of the next decade. Well done on the SMS approach.', 'توفير الماء في الجنوب هو التحدي متاع العشرة سنين الجايين. برافو على فكرة الـSMS.', '2026-06-10T17:45:00Z'),
  // p02 Shams Gabès (owner.proplus)
  fb('f08', 'p02', 'i02', 5, 'Exécution remarquable sur le terrain et taux de remboursement excellent.', 'Remarkable field execution and an excellent repayment rate.', 'خدمة ميدانية تشرّف والخلاص ماشي مية مية.', '2025-09-10T10:00:00Z'),
  fb('f09', 'p02', 'i07', 5, 'Le dimensionnement technique est sérieux, on sent l’expérience de l’équipe.', 'The technical sizing is serious; you can feel the team’s experience.', 'الدراسة التقنية صحيحة، تحس بالتجربة متاع الفريق.', '2025-11-02T13:25:00Z'),
  fb('f10', 'p02', 'i11', 4, 'Très bon projet. La gestion du risque de change sur les panneaux importés mérite plus de détails.', 'Very good project. Currency risk on imported panels deserves more detail.', 'مشروع باهي برشا. لازم توضيح أكثر على خطر العملة في البانوات المورّدة.', '2026-02-05T15:10:00Z'),
  fb('f11', 'p02', 'i13', 5, 'Impact concret pour les agriculteurs et chiffres transparents. Rien à redire.', 'Concrete impact for farmers and transparent numbers. Nothing to fault.', 'أثر واضح على الفلاحة وأرقام شفافة. ما عندي ما نقول.', '2026-07-19T09:40:00Z'),
  // p07 MedLink (owner.proplus)
  fb('f12', 'p07', 'i05', 5, 'Les médecins de mon réseau l’adoptent sans formation. C’est rare.', 'Doctors in my network adopt it without training. That’s rare.', 'الأطباء اللي نعرفهم بداو يخدمو بيه بلا تكوين. حاجة نادرة.', '2025-09-28T12:00:00Z'),
  fb('f13', 'p07', 'i01', 5, 'Vision claire, équipe complémentaire et marché énorme. Un de mes meilleurs dossiers.', 'Clear vision, complementary team and a huge market. One of my best deals.', 'رؤية واضحة، فريق يكمّل بعضو، وسوق كبير. من أحسن المشاريع اللي شفتهم.', '2025-10-05T18:30:00Z'),
  fb('f14', 'p07', 'i13', 4, 'Excellent côté produit. Il faut accélérer la certification pour rassurer les cliniques.', 'Excellent on product. Certification needs to move faster to reassure clinics.', 'البرودوي ممتاز. لازم يسرعو في الشهادة باش الكلينيكات يطمانو.', '2026-04-22T10:55:00Z'),
  // p03 Kairouan Weave (owner.basic)
  fb('f15', 'p03', 'i04', 4, 'Beau travail avec les tisserandes. La photo produit et le storytelling sont à soigner.', 'Lovely work with the weavers. Product photos and storytelling need polishing.', 'خدمة مزيانة مع النسّاجات. التصاور والحكاية متاع البرودوي يلزمهم شوية خدمة.', '2026-05-30T14:15:00Z'),
  fb('f16', 'p03', 'i16', 3, 'Le produit est beau mais la stratégie export reste floue. Quels pays en priorité ?', 'The product is beautiful but the export strategy is vague. Which countries first?', 'البرودوي يعجب أما خطة التصدير مش واضحة. شنية البلدان الأولى؟', '2026-06-12T09:20:00Z'),
  fb('f17', 'p03', 'i08', 4, 'Les hôtels de Djerba pourraient être de bons premiers clients pour vos tapis.', 'Djerba hotels could be good first customers for your rugs.', 'الأوتيلات في جربة ينجمو يكونو أول حرفاء للزرابي متاعكم.', '2026-08-04T16:05:00Z'),
  // others
  fb('f18', 'p04', 'i01', 5, 'Produit excellent et packaging digne des grandes marques italiennes.', 'Excellent product and packaging worthy of the big Italian brands.', 'الزيت ممتاز والتعليب ينافس الماركات الطليانية.', '2025-09-30T11:10:00Z'),
  fb('f19', 'p04', 'i06', 4, 'Bonne traçabilité. Les volumes restent modestes pour l’Allemagne.', 'Good traceability. Volumes are still modest for Germany.', 'التتبّع باهي. الكميات مازالت صغيرة على ألمانيا.', '2026-01-04T10:30:00Z'),
  fb('f20', 'p05', 'i08', 5, 'Concept authentique, très demandé par nos clients européens.', 'An authentic concept, much requested by our European guests.', 'فكرة أصيلة، والحرفاء الأوروبيين يطلبو فيها برشا.', '2025-10-20T13:00:00Z'),
  fb('f21', 'p06', 'i03', 5, 'Enfin une marque de dattes qui respecte le producteur.', 'Finally a date brand that respects the grower.', 'أخيرا ماركة دقلة تحترم الفلاح.', '2025-08-15T08:45:00Z'),
  fb('f22', 'p06', 'i10', 4, 'La chaîne du froid est bien pensée. À suivre sur l’export.', 'The cold chain is well designed. One to watch on export.', 'التبريد مخدوم مليح. نشوفو كيفاش يمشي التصدير.', '2026-01-18T15:35:00Z'),
  fb('f23', 'p08', 'i06', 3, 'Bonne idée mais marges serrées. La logistique doit être optimisée.', 'Good idea but tight margins. Logistics need optimising.', 'فكرة باهية أما الربح صغير. اللوجستيك لازمو تحسين.', '2026-02-02T12:20:00Z'),
  fb('f24', 'p10', 'i09', 4, 'Taux d’insertion convaincant. Il faut un suivi après l’embauche.', 'Convincing placement rate. Post-hire follow-up is needed.', 'نسبة التشغيل تقنع. لازم متابعة بعد ما يخدمو.', '2026-03-10T09:15:00Z'),
  fb('f25', 'p11', 'i02', 4, 'Produit simple et utile. L’agrément BCT sera le vrai test.', 'Simple and useful product. Central bank approval will be the real test.', 'برودوي ساهل ومفيد. الترخيص متاع البنك المركزي هو الامتحان الحقيقي.', '2026-04-25T17:00:00Z'),
  fb('f26', 'p13', 'i15', 5, 'Impact visible sur les plages de Monastir. Bravo.', 'Visible impact on Monastir’s beaches. Well done.', 'الأثر باين في شطوط المنستير. برافو.', '2026-01-10T10:40:00Z'),
  fb('f27', 'p15', 'i16', 4, 'Belle identité de marque, il faut maîtriser le stock.', 'Nice brand identity; stock control needs work.', 'هوية الماركة مزيانة، أما لازم تحكّمو في الستوك.', '2026-02-27T14:50:00Z'),
  fb('f28', 'p16', 'i11', 5, 'Indicateurs opérationnels solides, équipe très rigoureuse.', 'Solid operating metrics and a very rigorous team.', 'أرقام صحيحة وفريق منظّم برشا.', '2026-01-28T11:25:00Z'),
  fb('f29', 'p16', 'i01', 4, 'Bon potentiel. L’électrification de la flotte coûtera plus cher que prévu.', 'Good potential. Electrifying the fleet will cost more than planned.', 'الإمكانيات موجودة. الكاميونات الكهربائية باش تكلّف أكثر من المتوقّع.', '2025-09-18T16:00:00Z'),
  fb('f30', 'p18', 'i07', 4, 'Offre clé en main bien pensée pour les particuliers.', 'A well-designed turnkey offer for households.', 'عرض كامل ومدروس للديار.', '2026-03-05T09:30:00Z'),
  fb('f31', 'p23', 'i10', 3, 'Le marché est là, mais la concurrence informelle est forte.', 'The market is there, but informal competition is strong.', 'السوق موجود، أما المنافسة متاع الخدمة بالكلمة قوية.', '2026-03-29T13:45:00Z'),
  fb('f32', 'p24', 'i05', 4, 'Concept très tunisien, adoption rapide chez les jeunes actifs.', 'A very Tunisian concept, quickly adopted by young professionals.', 'فكرة تونسية مية بالمية، والشباب الخدّام دخلو فيها بالزربة.', '2025-11-12T10:10:00Z'),
  fb('f33', 'p24', 'i13', 2, 'Le cadre juridique de la tontine numérique me paraît encore fragile.', 'The legal framework for digital savings circles still seems fragile to me.', 'الإطار القانوني متاع الجمعية الرقمية مازال ما يطمّنش.', '2026-02-20T15:55:00Z'),
  fb('f34', 'p29', 'i13', 5, 'Projet utile pour les régions. L’équipe médicale est crédible.', 'A useful project for the regions. The medical team is credible.', 'مشروع ينفع الجهات، والفريق الطبي يتآمن.', '2026-04-02T08:35:00Z'),
  fb('f35', 'p30', 'i09', 5, 'L’interface en derja est un vrai avantage concurrentiel.', 'The Tunisian Arabic interface is a real competitive edge.', 'الواجهة بالدارجة نقطة قوة كبيرة.', '2025-12-05T12:40:00Z'),
  fb('f36', 'p35', 'i11', 4, 'Scoring intéressant, à valider sur un cycle complet de remboursement.', 'Interesting scoring, to be validated over a full repayment cycle.', 'السكور يهمّ، لازم نشوفوه على دورة خلاص كاملة.', '2026-02-18T14:05:00Z'),
  fb('f37', 'p36', 'i15', 4, 'Produit convaincant, les tests de résistance sont rassurants.', 'Convincing product; the strength tests are reassuring.', 'البرودوي يقنع، وتجارب الصلابة تطمّن.', '2026-03-17T11:15:00Z'),
  fb('f38', 'p40', 'i05', 3, 'Utile, mais facile à copier. Il faut construire un fossé produit.', 'Useful, but easy to copy. A product moat is needed.', 'مفيد، أما ساهل باش يتقلّد. لازم حاجة تميّزكم.', '2026-04-29T16:30:00Z'),
  fb('f39', 'p47', 'i08', 5, 'Le camp le plus soigné que j’ai vu à Douz.', 'The most polished camp I’ve seen in Douz.', 'أنظف وأحلى كامب شفتو في دوز.', '2025-10-22T19:00:00Z'),
  fb('f40', 'p48', 'i07', 4, 'Approche durable crédible, besoin de capitaux important.', 'A credible sustainable approach, with a large capital need.', 'طريقة مستدامة تتآمن، أما تحتاج فلوس برشا.', '2026-01-25T10:20:00Z'),
];

export const INTERESTS = [
  // owner.pro (p01, p12): 1 accepted + 2 pending
  {
    id: 'n01', projectId: 'p01', investorId: 'i01', status: 'accepted', at: '2025-08-12T09:30:00Z',
    message: {
      fr: 'Bonjour Youssef, DataSouk m’intéresse beaucoup. Pouvons-nous échanger sur vos indicateurs de rétention ?',
      en: 'Hi Youssef, I’m very interested in DataSouk. Could we talk about your retention metrics?',
      ar: 'عسلامة يوسف، DataSouk عاجبني برشا. نجمو نحكيو على أرقام الرجوع متاع الحرفاء؟',
    },
  },
  {
    id: 'n02', projectId: 'p12', investorId: 'i03', status: 'pending', at: '2026-11-17T15:10:00Z',
    message: {
      fr: 'J’ai plusieurs hectares à Kébili, je serais prêt à tester SaqiaTech et à en discuter.',
      en: 'I own several hectares in Kebili and would be happy to trial SaqiaTech and discuss investing.',
      ar: 'عندي هكتارات في قبلي، مستعد نجرّب SaqiaTech ونحكيو على الاستثمار.',
    },
  },
  {
    id: 'n03', projectId: 'p01', investorId: 'i10', status: 'pending', at: '2026-11-21T11:45:00Z',
    message: {
      fr: 'Votre réseau d’épiciers pourrait servir nos producteurs du Cap Bon. Un appel cette semaine ?',
      en: 'Your grocer network could serve our Cap Bon growers. A call this week?',
      ar: 'الشبكة متاع العطّارة عندكم تنجم تخدم فلاحة الوطن القبلي. نحكيو في التليفون هالجمعة؟',
    },
  },
  // owner.proplus (p02, p07): 2 accepted + 1 pending
  {
    id: 'n04', projectId: 'p07', investorId: 'i01', status: 'accepted', at: '2025-09-15T10:00:00Z',
    message: {
      fr: 'Salma, MedLink correspond exactement à ma thèse e-santé. J’aimerais rencontrer l’équipe.',
      en: 'Salma, MedLink fits my e-health thesis exactly. I’d like to meet the team.',
      ar: 'سلمى، MedLink هو بالضبط النوع اللي نلوّج عليه في الصحة الرقمية. نحب نتلاقى بالفريق.',
    },
  },
  {
    id: 'n05', projectId: 'p02', investorId: 'i11', status: 'accepted', at: '2026-01-20T14:20:00Z',
    message: {
      fr: 'Atlas Growth souhaite participer à votre prochain tour. Pouvez-vous partager vos états financiers ?',
      en: 'Atlas Growth would like to join your next round. Could you share your financial statements?',
      ar: 'Atlas Growth تحب تدخل في التمويل الجاي. تنجمو تبعثولنا القوائم المالية؟',
    },
  },
  {
    id: 'n06', projectId: 'p02', investorId: 'i13', status: 'pending', at: '2026-11-19T08:55:00Z',
    message: {
      fr: 'Je suis curieuse de votre modèle de location-vente. Disponible pour un échange ?',
      en: 'I’m curious about your rent-to-own model. Available for a chat?',
      ar: 'يهمّني نفهم الكراء اللي يولّي ملك. عندك وقت نحكيو؟',
    },
  },
  // owner.basic (p03): 1 pending, 0 accepted
  {
    id: 'n07', projectId: 'p03', investorId: 'i02', status: 'pending', at: '2026-11-22T17:30:00Z',
    message: {
      fr: 'Vos tapis sont superbes. J’aimerais comprendre vos marges et vos volumes prévus.',
      en: 'Your rugs are superb. I’d like to understand your margins and projected volumes.',
      ar: 'الزرابي متاعكم تهبل. نحب نفهم الربح والكميات اللي متوقعينها.',
    },
  },
  // other projects
  {
    id: 'n08', projectId: 'p04', investorId: 'i01', status: 'accepted', at: '2025-09-22T12:15:00Z',
    message: {
      fr: 'Mohamed, votre huile est excellente. Parlons de l’export vers l’Allemagne.',
      en: 'Mohamed, your oil is excellent. Let’s talk about exporting to Germany.',
      ar: 'محمد، الزيت متاعك ممتاز. نحكيو على التصدير لألمانيا.',
    },
  },
  {
    id: 'n09', projectId: 'p05', investorId: 'i12', status: 'pending', at: '2026-11-10T10:05:00Z',
    message: {
      fr: 'Je cherche à diversifier vers l’hébergement. Dar Menzel m’intéresse.',
      en: 'I’m looking to diversify into hospitality. Dar Menzel caught my eye.',
      ar: 'نحب ندخل في الإقامة السياحية، وDar Menzel عجبتني.',
    },
  },
  {
    id: 'n10', projectId: 'p16', investorId: 'i11', status: 'accepted', at: '2026-01-08T16:40:00Z',
    message: {
      fr: 'Vos chiffres opérationnels sont solides. Nous aimerions discuter d’un ticket plus important.',
      en: 'Your operating numbers are solid. We’d like to discuss a larger ticket.',
      ar: 'الأرقام متاعكم صحيحة. نحبو نحكيو على مبلغ أكبر.',
    },
  },
  {
    id: 'n11', projectId: 'p24', investorId: 'i05', status: 'declined', at: '2026-06-02T09:25:00Z',
    message: {
      fr: 'Je souhaiterais augmenter ma participation dans Jam3iya.',
      en: 'I’d like to increase my stake in Jam3iya.',
      ar: 'نحب نزيد في المساهمة متاعي في Jam3iya.',
    },
  },
  {
    id: 'n12', projectId: 'p47', investorId: 'i08', status: 'accepted', at: '2025-10-12T18:10:00Z',
    message: {
      fr: 'Le Djerba Capital Club aimerait visiter le camp avant de s’engager.',
      en: 'Djerba Capital Club would like to visit the camp before committing.',
      ar: 'Djerba Capital Club يحب يزور الكامب قبل ما يقرّر.',
    },
  },
  {
    id: 'n13', projectId: 'p13', investorId: 'i02', status: 'declined', at: '2026-05-14T13:35:00Z',
    message: {
      fr: 'Qarura pourrait-elle s’étendre au Sahel avec nos partenaires de la grande distribution ?',
      en: 'Could Qarura expand across the Sahel with our retail partners?',
      ar: 'Qarura تنجم تتوسّع في الساحل مع شركاءنا في المغازات الكبار؟',
    },
  },
  {
    id: 'n14', projectId: 'p30', investorId: 'i09', status: 'pending', at: '2026-11-23T11:00:00Z',
    message: {
      fr: 'Je suis prêt à remettre un ticket. On fait un point sur la feuille de route ?',
      en: 'I’m ready to write another cheque. Shall we review the roadmap?',
      ar: 'مستعد نزيد نستثمر. نعملو نقطة على الخطة؟',
    },
  },
];

export const CONVERSATIONS = [
  {
    id: 'c01', projectId: 'p01', investorId: 'i01', ownerEmail: 'owner.pro@fekrti.tn',
    messages: [
      { from: 'owner', text: 'Bonjour M. Mansour, merci pour votre intérêt ! Je vous envoie notre dashboard de rétention.', at: '2025-08-12T11:02:00Z' },
      { from: 'investor', text: 'Merci Youssef. 82 % de rétention à 6 mois chez les épiciers, c’est très bon. Comment vous les recrutez ?', at: '2025-08-12T13:40:00Z' },
      { from: 'owner', text: 'Surtout par le bouche-à-oreille et via deux grossistes partenaires à Ben Arous.', at: '2025-08-12T14:05:00Z' },
      { from: 'investor', text: 'Parfait. On se voit jeudi au Lac ? Je viendrai avec un associé de Carthage Angels.', at: '2025-08-13T09:20:00Z' },
      { from: 'owner', text: 'Jeudi 15h c’est parfait, je réserve une salle.', at: '2025-08-13T09:45:00Z' },
      { from: 'investor', text: 'Super rencontre. On part sur 60 000 DT, je vous envoie la lettre d’intention.', at: '2025-08-29T18:10:00Z' },
    ],
  },
  {
    id: 'c02', projectId: 'p07', investorId: 'i01', ownerEmail: 'owner.proplus@fekrti.tn',
    messages: [
      { from: 'owner', text: 'Hello Karim, thanks for reaching out. Happy to set up a demo with our medical director.', at: '2025-09-15T12:30:00Z' },
      { from: 'investor', text: 'Great. What’s your timeline for the health-data hosting certification?', at: '2025-09-15T15:00:00Z' },
      { from: 'owner', text: 'We filed in July, we expect an answer by Q1. The audit went well.', at: '2025-09-16T08:50:00Z' },
      { from: 'investor', text: 'Good. I’d like to see the churn per clinic, broken down by city.', at: '2025-09-16T10:15:00Z' },
      { from: 'owner', text: 'Sent to your email. Sousse is our strongest, Monastir is catching up.', at: '2025-09-17T09:30:00Z' },
      { from: 'investor', text: 'Numbers look solid. Let’s do 80k TND. I’ll loop in my lawyer.', at: '2025-09-26T17:00:00Z' },
      { from: 'owner', text: 'Wonderful news, thank you! Talk soon.', at: '2025-09-26T17:22:00Z' },
    ],
  },
  {
    id: 'c03', projectId: 'p02', investorId: 'i11', ownerEmail: 'owner.proplus@fekrti.tn',
    messages: [
      { from: 'owner', text: 'عسلامة مدام فاطمة، بعثتلك القوائم المالية متاع 2025 على الإيميل.', at: '2026-01-20T16:00:00Z' },
      { from: 'investor', text: 'يعيشك سلمى. نسبة الخلاص متاع الفلاحة 96%؟ هذا ممتاز.', at: '2026-01-21T09:10:00Z' },
      { from: 'owner', text: 'إي، خاطر القسط ديما أقل من فاتورة المازوط، الفلاح عندو مصلحة يخلّص.', at: '2026-01-21T09:35:00Z' },
      { from: 'investor', text: 'مفهوم. نحب نزور جنان أو زوز في قابس قبل ما نقرّرو.', at: '2026-01-22T14:00:00Z' },
      { from: 'owner', text: 'مرحبا بيك، السبت الجاي يناسبك؟ نعدّيو على شنني والمطوية.', at: '2026-01-22T14:20:00Z' },
      { from: 'investor', text: 'الزيارة كانت ممتازة. Atlas Growth داخلة بـ80 ألف دينار.', at: '2026-02-12T11:45:00Z' },
    ],
  },
  {
    id: 'c04', projectId: 'p04', investorId: 'i01', ownerEmail: 'mohamed.karray@example.tn',
    messages: [
      { from: 'owner', text: 'Bonjour, merci pour votre message ! Nous avons déjà un importateur à Munich intéressé.', at: '2025-09-22T14:00:00Z' },
      { from: 'investor', text: 'Très bien. Quels volumes pour la première commande ?', at: '2025-09-22T16:30:00Z' },
      { from: 'owner', text: '12 000 bouteilles de 50 cl, livraison en janvier.', at: '2025-09-23T08:15:00Z' },
      { from: 'investor', text: 'Ok, c’est concret. Je peux mettre 40 000 DT pour la seconde ligne.', at: '2025-10-08T10:00:00Z' },
      { from: 'owner', text: 'Merci beaucoup, je prépare le pacte d’associés.', at: '2025-10-08T10:40:00Z' },
    ],
  },
  {
    id: 'c05', projectId: 'p16', investorId: 'i11', ownerEmail: 'achraf.zribi@example.tn',
    messages: [
      { from: 'owner', text: 'Bonjour Mme Gharbi, avec plaisir. Quel montant envisagez-vous ?', at: '2026-01-08T17:30:00Z' },
      { from: 'investor', text: 'Autour de 60 000 DT, avec un siège d’observateur au conseil.', at: '2026-01-09T09:00:00Z' },
      { from: 'owner', text: 'Ça nous convient. On peut se voir à l’entrepôt de Ben Arous ?', at: '2026-01-09T09:25:00Z' },
      { from: 'investor', text: 'Mardi matin, 9h. Préparez les coûts par tournée svp.', at: '2026-01-09T11:10:00Z' },
    ],
  },
  {
    id: 'c06', projectId: 'p47', investorId: 'i08', ownerEmail: 'taoufik.bensalem@example.tn',
    messages: [
      { from: 'owner', text: 'أهلا مدام إيناس، مرحبا بيكم في الكامب وقتلي تحبو.', at: '2025-10-12T19:00:00Z' },
      { from: 'investor', text: 'يعيشك. نجيو أنا وزوز من النادي آخر الجمعة، فما بلاصة؟', at: '2025-10-13T08:30:00Z' },
      { from: 'owner', text: 'إي، نحضّرولكم ثلاثة خيام. تحبو جولة بالجمل مع الصباح؟', at: '2025-10-13T09:00:00Z' },
      { from: 'investor', text: 'أكيد! وحضّرلنا الأرقام متاع الموسم اللي فات.', at: '2025-10-13T09:20:00Z' },
      { from: 'investor', text: 'Merci pour l’accueil, c’était magnifique. Le club met 30 000 DT.', at: '2025-10-27T12:00:00Z' },
      { from: 'owner', text: 'Merci infiniment, on vous attend pour la saison prochaine !', at: '2025-10-27T12:35:00Z' },
    ],
  },
];

export const REPORTS = [
  {
    id: 'r01', projectId: 'p54', reason: 'fraud', reporterId: 'i05', at: '2026-10-23T10:20:00Z', status: 'resolved',
    details: {
      fr: 'Rendement garanti de 100 % en six mois : cela ressemble à un schéma de Ponzi.',
      en: 'A guaranteed 100% return in six months looks like a Ponzi scheme.',
      ar: 'ربح مضمون 100% في ستة شهر، هذا يشبه للتحيّل الهرمي.',
    },
  },
  {
    id: 'r02', projectId: 'p23', reason: 'misleading', reporterId: 'i10', at: '2026-11-05T14:00:00Z', status: 'open',
    details: {
      fr: 'Le chiffre de 25 % de revenus supplémentaires n’est appuyé par aucune donnée dans les documents.',
      en: 'The 25% extra revenue claim isn’t backed by any data in the documents.',
      ar: 'رقم 25% زيادة في المدخول ما فماش حتى داتا تثبّتو في الوثائق.',
    },
  },
  {
    id: 'r03', projectId: 'p37', reason: 'duplicate', reporterId: 'i12', at: '2026-11-09T09:45:00Z', status: 'open',
    details: {
      fr: 'Un projet très similaire semble déjà publié sous un autre nom par le même porteur.',
      en: 'A very similar project seems to be already listed under another name by the same owner.',
      ar: 'يظهرلي نفس المشروع منشور باسم آخر من نفس الشخص.',
    },
  },
  {
    id: 'r04', projectId: 'p50', reason: 'inappropriate', reporterId: 'i04', at: '2026-11-14T16:30:00Z', status: 'open',
    details: {
      fr: 'Certaines photos du dossier reprennent des visuels de marques sans autorisation.',
      en: 'Some photos in the file reuse brand visuals without permission.',
      ar: 'شوية تصاور في الملف ماخوذة من ماركات بلا إذن.',
    },
  },
  {
    id: 'r05', projectId: 'p11', reason: 'misleading', reporterId: 'i13', at: '2026-11-18T11:15:00Z', status: 'open',
    details: {
      fr: 'Le projet laisse entendre que l’agrément BCT est acquis alors qu’il est seulement en cours.',
      en: 'The project implies central bank approval is granted when it is only pending.',
      ar: 'المشروع يفهّم الناس اللي عندو ترخيص البنك المركزي، والحقيقة مازال في الطريق.',
    },
  },
  {
    id: 'r06', projectId: 'p26', reason: 'duplicate', reporterId: 'i03', at: '2026-08-02T08:50:00Z', status: 'dismissed',
    details: {
      fr: 'Ressemble à un autre projet d’hébergement à Tataouine.',
      en: 'Looks like another accommodation project in Tataouine.',
      ar: 'يشبه لمشروع إقامة آخر في تطاوين.',
    },
  },
];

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
