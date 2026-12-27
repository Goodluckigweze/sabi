/* Sentient Front Door data: interface strings and exam topic dataset.
   Everything here runs on the phone. No network calls. */

var STRINGS = {
  en: {
    brandSub: "Daily-need AI, Pidgin and world languages",
    introTitle: "What do you need today?",
    introText: "Free help for the tasks that matter: CV, application letter, exam topics, research with sources. Built for cheap phones and bad network. No sign up, and in this demo nothing leaves your phone.",
    creditLabel: "Daily free credits",
    creditLeft: "of 20 left",
    creditNote: "Credits refresh every day. Stake SENT for more daily credits is coming in phase 2.",
    cvName: "CV Builder", cvDesc: "Answer a few questions, get a clean CV",
    letterName: "Application Letter", letterDesc: "A formal letter ready to submit",
    examName: "Exam Explainer", examDesc: "WAEC and JAMB topics, explained simply",
    researchName: "Ask and Research", researchDesc: "Ask anything, get an answer with sources",
    stakeTitle: "SENT credits, phase 2 preview",
    stakeText: "Stake SENT past a threshold and collect daily credits every day. Need more? Burn a little SENT and get extra credits at once. This panel is mock state only. No wallet connection and no real transaction in this demo.",
    stakeLabel: "Stake SENT (mock)", burnLabel: "Burn SENT for credits (mock)",
    stakeNote: "Rates are examples only. Real rates will follow the live SENT price when phase 2 launches.",
    footText: "Open source demo. Your answers stay on your phone. Receipts prove every completed task.",
    placeholder: "Type here...",
    welcome: "Welcome to Sentient Front Door. I can build your CV, write an application letter, explain a WAEC or JAMB topic, or research a question with sources. Tap a service above, or just tell me what you need.",
    notEnough: "Your free credits are finished for today. They refresh tomorrow. In phase 2, staking SENT will give you more daily credits.",
    receiptTitle: "Task receipt",
    copy: "Copy result", download: "Download .txt", copied: "Copied",
    showAnswer: "Show answer"
  },
  pcm: {
    brandSub: "Daily-need AI, Pidgin and world languages",
    introTitle: "Wetin you need today?",
    introText: "Free help for the tasks wey matter: CV, application letter, exam topics, research with sources. E dey work for cheap phone, even when network no good. No sign up, nothing dey leave your phone for this demo.",
    creditLabel: "Daily free credits",
    creditLeft: "of 20 remain",
    creditNote: "Credits refresh every day. Stake SENT for more daily credits dey come for phase 2.",
    cvName: "CV Builder", cvDesc: "Answer small questions, collect clean CV",
    letterName: "Application Letter", letterDesc: "Formal letter wey ready to submit",
    examName: "Exam Explainer", examDesc: "WAEC and JAMB topics, simple breakdown",
    researchName: "Ask and Research", researchDesc: "Ask anything, collect answer with sources",
    stakeTitle: "SENT credits, phase 2 preview",
    stakeText: "Stake SENT reach threshold, collect daily credits every day. Need more? Burn small SENT, collect extra credits sharp sharp. This panel na mock state only. No wallet connection, no real transaction for this demo.",
    stakeLabel: "Stake SENT (mock)", burnLabel: "Burn SENT for credits (mock)",
    stakeNote: "Rates na example only. Real rates go follow live SENT price when phase 2 launch.",
    footText: "Open source demo. Your answers stay for your phone. Receipts prove every completed task.",
    placeholder: "Type here...",
    welcome: "Welcome to Sentient Front Door. I fit build your CV, write application letter, explain WAEC or JAMB topic, or research question with sources give you. Tap one service for up, or just tell me wetin you need.",
    notEnough: "Your free credits don finish for today. Dem go refresh tomorrow. For phase 2, staking SENT go give you more daily credits.",
    receiptTitle: "Task receipt",
    copy: "Copy result", download: "Download .txt", copied: "Copied",
    showAnswer: "Show answer"
  }
};

/* Exam dataset: subject -> topics with simple explanation, key points,
   one practice question and its answer. Written for WAEC and JAMB level. */
var EXAM_DATA = {
  "Mathematics": [
    { topic: "Quadratic Equations",
      explain: "A quadratic equation has the form ax squared plus bx plus c equals zero. You solve it by factorising, completing the square, or using the quadratic formula: x equals minus b plus or minus the square root of b squared minus 4ac, all over 2a.",
      points: ["The highest power of x is 2", "Two solutions are expected", "The discriminant b squared minus 4ac tells you if roots are real"],
      question: "Solve x squared minus 5x plus 6 equals 0.",
      answer: "Factorise: (x minus 2)(x minus 3) equals 0, so x equals 2 or x equals 3." },
    { topic: "Simultaneous Equations",
      explain: "Two equations with two unknowns, x and y. Solve by elimination (add or subtract to remove one unknown) or substitution (make one unknown the subject and put it into the other equation).",
      points: ["You need as many equations as unknowns", "Elimination is fastest when coefficients match", "Always check by substituting back"],
      question: "Solve x plus y equals 10 and x minus y equals 4.",
      answer: "Add both: 2x equals 14, x equals 7. Then y equals 3." }
  ],
  "English Language": [
    { topic: "Parts of Speech",
      explain: "Every word in a sentence does a job. Nouns name things, verbs show action or state, adjectives describe nouns, adverbs describe verbs, pronouns replace nouns, prepositions show position or time, conjunctions join words or clauses, interjections show sudden feeling.",
      points: ["Eight parts of speech in total", "The same word can change job in different sentences", "WAEC loves testing function in context"],
      question: "In 'The diligent student passed easily', what part of speech is 'easily'?",
      answer: "Adverb. It describes how the student passed." },
    { topic: "Comprehension Strategy",
      explain: "Read the questions first, then read the passage with the questions in mind. Answers are inside the passage. Use your own words where the question asks, and lift exact words only for vocabulary questions.",
      points: ["Questions first, passage second", "One mark per point, answer in full sentences", "Vocabulary answers must fit the context"],
      question: "Why read questions before the passage?",
      answer: "So you know what to look for while reading, which saves time and improves accuracy." }
  ],
  "Biology": [
    { topic: "Photosynthesis",
      explain: "Green plants make food using sunlight, carbon dioxide and water, producing glucose and oxygen. It happens in chloroplasts, using the green pigment chlorophyll. Equation: 6CO2 plus 6H2O, with light, gives C6H12O6 plus 6O2.",
      points: ["Needs light, chlorophyll, CO2 and water", "Oxygen comes from splitting water", "Rate increases with light intensity until a limit"],
      question: "Name two factors that limit the rate of photosynthesis.",
      answer: "Light intensity, carbon dioxide concentration, and temperature. Any two." },
    { topic: "The Cell",
      explain: "The cell is the smallest unit of life. Plant and animal cells share a nucleus, cytoplasm and cell membrane. Plant cells also have a cell wall, chloroplasts and a large vacuole, which animal cells do not have.",
      points: ["Nucleus controls cell activities", "Mitochondria release energy", "Cell wall gives plant cells shape and support"],
      question: "Which organelle releases energy in the cell?",
      answer: "The mitochondrion, through respiration." }
  ],
  "Chemistry": [
    { topic: "Acids and Bases",
      explain: "Acids produce hydrogen ions in water and turn blue litmus red. Bases neutralise acids, and soluble bases are called alkalis. The pH scale runs 0 to 14: below 7 is acidic, 7 is neutral, above 7 is alkaline.",
      points: ["Acid plus base gives salt plus water", "Strong acids ionise completely", "Indicators show pH by colour change"],
      question: "What is formed when hydrochloric acid reacts with sodium hydroxide?",
      answer: "Sodium chloride (salt) and water." },
    { topic: "Atomic Structure",
      explain: "An atom has a nucleus of protons and neutrons, with electrons moving around it in shells. Atomic number equals number of protons. Mass number equals protons plus neutrons. Isotopes are atoms of the same element with different numbers of neutrons.",
      points: ["Protons decide the element", "Electrons decide chemical behaviour", "First shell holds 2, second holds 8"],
      question: "An atom has 11 protons and 12 neutrons. What is its mass number?",
      answer: "23. Mass number is protons plus neutrons." }
  ],
  "Physics": [
    { topic: "Newton Laws of Motion",
      explain: "First law: a body stays at rest or moves steadily unless a force acts. Second law: force equals mass times acceleration, F equals ma. Third law: every action has an equal and opposite reaction.",
      points: ["Inertia is resistance to change of motion", "F equals ma, force in newtons", "Action and reaction act on different bodies"],
      question: "A 5 kg mass accelerates at 4 metres per second squared. Find the force.",
      answer: "F equals ma equals 5 times 4 equals 20 newtons." },
    { topic: "Electric Current",
      explain: "Current is the rate of flow of charge, measured in amperes. Voltage pushes the charge, resistance opposes it. Ohm law: V equals IR. In series, current is the same everywhere. In parallel, voltage is the same across branches.",
      points: ["V equals IR is the master equation", "Series resistances add up", "Parallel branches share voltage"],
      question: "A 12 volt battery drives current through a 4 ohm resistor. Find the current.",
      answer: "I equals V over R equals 12 over 4 equals 3 amperes." }
  ],
  "Economics": [
    { topic: "Demand and Supply",
      explain: "Demand is the quantity buyers will take at each price; as price rises, demand falls. Supply is the quantity sellers offer; as price rises, supply rises. Equilibrium price is where demand equals supply.",
      points: ["Demand curve slopes downward", "Supply curve slopes upward", "Shortage pushes price up, surplus pushes it down"],
      question: "What happens to price when demand exceeds supply?",
      answer: "Price rises until demand and supply balance at equilibrium." },
    { topic: "Inflation",
      explain: "Inflation is a persistent rise in the general price level, which reduces the value of money. Causes include too much money chasing few goods, rising production costs, and imported price increases. It hurts savers and people on fixed incomes.",
      points: ["Measured with a consumer price index", "Demand-pull and cost-push are main types", "Central banks fight it with interest rates"],
      question: "Name one effect of inflation on savers.",
      answer: "Their savings lose purchasing power over time." }
  ],
  "Government": [
    { topic: "Separation of Powers",
      explain: "Government power is divided into three arms: legislature makes laws, executive implements them, judiciary interprets them. Separation prevents abuse of power, while checks and balances let each arm limit the others.",
      points: ["Legislature: National Assembly in Nigeria", "Executive: President and ministers", "Judiciary: courts, headed by the Chief Justice"],
      question: "Which arm of government interprets laws?",
      answer: "The judiciary." },
    { topic: "Federalism",
      explain: "Federalism shares power between a central government and state governments, each with its own sphere written in the constitution. Nigeria runs a federal system with 36 states and the FCT.",
      points: ["Exclusive list belongs to the centre", "Concurrent list is shared", "Residual powers stay with states"],
      question: "Give one advantage of federalism.",
      answer: "It brings government closer to the people and protects minority interests." }
  ],
  "Literature": [
    { topic: "Figures of Speech",
      explain: "Simile compares using like or as. Metaphor compares directly. Personification gives human qualities to non-human things. Hyperbole is deliberate exaggeration. Irony says the opposite of what is meant.",
      points: ["Simile uses like or as", "Metaphor says one thing is another", "Personification makes objects act human"],
      question: "Identify the figure: 'The wind whispered through the trees.'",
      answer: "Personification. The wind is given the human act of whispering." }
  ]
};

/* Launch language set, ordered for Nigeria first, then languages of
   crypto-restricted and crypto-negative countries: Pidgin, Chinese,
   Russian, Hindi, Turkish, Vietnamese, Indonesian, Arabic, French,
   Spanish, Portuguese, English. Core screens are translated. Guided service
   questions run in full in Pidgin and English in v0 and fall back
   honestly in other languages until full translation lands. */
var LANGUAGES = [
  { code: "pcm", name: "Pidgin", native: "Naija Pidgin" },
  { code: "zh", name: "Chinese", native: "中文" },
  { code: "ru", name: "Russian", native: "Русский" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "tr", name: "Turkish", native: "Turkce" },
  { code: "vi", name: "Vietnamese", native: "Tieng Viet" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ar", name: "Arabic", native: "العربية" },
  { code: "fr", name: "French", native: "Francais" },
  { code: "es", name: "Spanish", native: "Espanol" },
  { code: "pt", name: "Portuguese", native: "Portugues" },
  { code: "en", name: "English", native: "English" }
];

STRINGS.fr = {
  brandSub: "IA du quotidien, Pidgin et langues du monde",
  introTitle: "De quoi avez-vous besoin aujourd'hui ?",
  introText: "Aide gratuite pour les taches qui comptent : CV, lettre de candidature, sujets d'examen. Concu pour les telephones simples et les mauvais reseaux. Aucune inscription, et dans cette demo rien ne quitte votre telephone.",
  creditLabel: "Credits gratuits du jour", creditLeft: "sur 20 restants",
  creditNote: "Les credits se renouvellent chaque jour. Le staking SENT pour plus de credits arrive en phase 2.",
  cvName: "Createur de CV", cvDesc: "Repondez a quelques questions, obtenez un CV propre",
  letterName: "Lettre de candidature", letterDesc: "Une lettre formelle prete a envoyer",
  examName: "Explicateur d'examen", examDesc: "Sujets WAEC et JAMB, expliques simplement",
  stakeTitle: "Credits SENT, apercu phase 2",
  stakeText: "Mettez des SENT en staking et recevez des credits quotidiens. Besoin de plus ? Brulez un peu de SENT pour des credits immediats. Ce panneau est une maquette. Aucun portefeuille, aucune vraie transaction dans cette demo.",
  stakeLabel: "Staker SENT (maquette)", burnLabel: "Bruler SENT pour credits (maquette)",
  stakeNote: "Taux d'exemple uniquement. Les vrais taux suivront le prix SENT en direct au lancement de la phase 2.",
  footText: "Demo open source. Vos reponses restent sur votre telephone. Les recus prouvent chaque tache terminee.",
  placeholder: "Ecrivez ici...",
  welcome: "Bienvenue sur Sentient Front Door. Je peux creer votre CV, ecrire une lettre de candidature ou expliquer un sujet WAEC ou JAMB. Touchez un service ci-dessus. Note : les questions guidees sont completes en Pidgin et en anglais dans cette demo.",
  receiptTitle: "Recu de tache", copy: "Copier le resultat", download: "Telecharger .txt", copied: "Copie", showAnswer: "Voir la reponse"
};
STRINGS.es = {
  brandSub: "IA diaria, Pidgin e idiomas del mundo",
  introTitle: "Que necesitas hoy?",
  introText: "Ayuda gratuita para las tareas que importan: CV, carta de solicitud, temas de examen. Hecho para telefonos sencillos y mala red. Sin registro, y en esta demo nada sale de tu telefono.",
  creditLabel: "Creditos gratis diarios", creditLeft: "de 20 restantes",
  creditNote: "Los creditos se renuevan cada dia. El staking de SENT para mas creditos llega en la fase 2.",
  cvName: "Creador de CV", cvDesc: "Responde unas preguntas y obten un CV limpio",
  letterName: "Carta de solicitud", letterDesc: "Una carta formal lista para enviar",
  examName: "Explicador de examen", examDesc: "Temas WAEC y JAMB, explicados simple",
  stakeTitle: "Creditos SENT, vista fase 2",
  stakeText: "Haz staking de SENT y recibe creditos diarios. Necesitas mas? Quema un poco de SENT por creditos al instante. Este panel es solo una maqueta. Sin billetera y sin transacciones reales en esta demo.",
  stakeLabel: "Staking SENT (maqueta)", burnLabel: "Quemar SENT por creditos (maqueta)",
  stakeNote: "Tasas de ejemplo. Las tasas reales seguiran el precio SENT en vivo en la fase 2.",
  footText: "Demo de codigo abierto. Tus respuestas quedan en tu telefono. Los recibos prueban cada tarea.",
  placeholder: "Escribe aqui...",
  welcome: "Bienvenido a Sentient Front Door. Puedo crear tu CV, escribir una carta o explicar un tema WAEC o JAMB. Toca un servicio arriba. Nota: las preguntas guiadas estan completas en Pidgin e ingles en esta demo.",
  receiptTitle: "Recibo de tarea", copy: "Copiar resultado", download: "Descargar .txt", copied: "Copiado", showAnswer: "Ver respuesta"
};
STRINGS.ar = {
  brandSub: "ذكاء اصطناعي يومي، بيدجين ولغات العالم",
  introTitle: "ماذا تحتاج اليوم؟",
  introText: "مساعدة مجانية للمهام المهمة: السيرة الذاتية، خطاب التقديم، مواضيع الامتحان. مصمم للهواتف البسيطة والشبكات الضعيفة. بدون تسجيل، وفي هذا العرض لا يغادر شيء هاتفك.",
  creditLabel: "الرصيد المجاني اليومي", creditLeft: "من 20 متبقيا",
  creditNote: "يتجدد الرصيد كل يوم. رهن SENT لمزيد من الرصيد قادم في المرحلة الثانية.",
  cvName: "منشئ السيرة الذاتية", cvDesc: "أجب عن أسئلة قليلة واحصل على سيرة نظيفة",
  letterName: "خطاب التقديم", letterDesc: "خطاب رسمي جاهز للإرسال",
  examName: "شارح الامتحان", examDesc: "مواضيع WAEC و JAMB بشرح بسيط",
  stakeTitle: "رصيد SENT، معاينة المرحلة الثانية",
  stakeText: "ارهن SENT واحصل على رصيد يومي. تحتاج المزيد؟ احرق قليلا من SENT لرصيد فوري. هذه اللوحة نموذج فقط. لا محفظة ولا معاملات حقيقية في هذا العرض.",
  stakeLabel: "رهن SENT (نموذج)", burnLabel: "حرق SENT مقابل رصيد (نموذج)",
  stakeNote: "الأسعار أمثلة فقط. الأسعار الحقيقية ستتبع سعر SENT المباشر في المرحلة الثانية.",
  footText: "عرض مفتوح المصدر. إجاباتك تبقى على هاتفك. الإيصالات تثبت كل مهمة.",
  placeholder: "اكتب هنا...",
  welcome: "مرحبا بك في Sentient Front Door. أستطيع إنشاء سيرتك الذاتية أو كتابة خطاب تقديم أو شرح موضوع امتحان. اضغط خدمة في الأعلى. ملاحظة: الأسئلة الموجهة كاملة بالبيدجين والإنجليزية في هذا العرض.",
  receiptTitle: "إيصال المهمة", copy: "نسخ النتيجة", download: "تنزيل .txt", copied: "تم النسخ", showAnswer: "إظهار الإجابة"
};
STRINGS.pt = {
  brandSub: "IA do dia a dia, Pidgin e linguas do mundo",
  introTitle: "Do que voce precisa hoje?",
  introText: "Ajuda gratuita para as tarefas que importam: CV, carta de candidatura, temas de exame. Feito para telemoveis simples e rede fraca. Sem registo, e nesta demo nada sai do seu telemovel.",
  creditLabel: "Creditos gratis diarios", creditLeft: "de 20 restantes",
  creditNote: "Os creditos renovam todos os dias. Staking de SENT para mais creditos chega na fase 2.",
  cvName: "Criador de CV", cvDesc: "Responda a algumas perguntas e receba um CV limpo",
  letterName: "Carta de candidatura", letterDesc: "Uma carta formal pronta a enviar",
  examName: "Explicador de exame", examDesc: "Temas WAEC e JAMB, explicados de forma simples",
  stakeTitle: "Creditos SENT, previa fase 2",
  stakeText: "Faca staking de SENT e receba creditos diarios. Precisa de mais? Queime um pouco de SENT por creditos imediatos. Este painel e apenas maquete. Sem carteira e sem transacoes reais nesta demo.",
  stakeLabel: "Staking SENT (maquete)", burnLabel: "Queimar SENT por creditos (maquete)",
  stakeNote: "Taxas de exemplo. As taxas reais seguirao o preco SENT ao vivo na fase 2.",
  footText: "Demo open source. As suas respostas ficam no telemovel. Os recibos provam cada tarefa.",
  placeholder: "Escreva aqui...",
  welcome: "Bem-vindo ao Sentient Front Door. Posso criar o seu CV, escrever uma carta ou explicar um tema WAEC ou JAMB. Toque num servico acima. Nota: as perguntas guiadas estao completas em Pidgin e ingles nesta demo.",
  receiptTitle: "Recibo da tarefa", copy: "Copiar resultado", download: "Baixar .txt", copied: "Copiado", showAnswer: "Ver resposta"
};
STRINGS.hi = {
  brandSub: "रोज़ की AI, पिजिन और दुनिया की भाषाएँ",
  introTitle: "आज आपको क्या चाहिए?",
  introText: "महत्वपूर्ण कामों के लिए मुफ्त मदद: CV, आवेदन पत्र, परीक्षा के विषय। सस्ते फोन और खराब नेटवर्क के लिए बना है। कोई साइन अप नहीं, और इस डेमो में कुछ भी आपके फोन से बाहर नहीं जाता।",
  creditLabel: "रोज़ के मुफ्त क्रेडिट", creditLeft: "में से 20 बचे",
  creditNote: "क्रेडिट हर दिन नए होते हैं। अधिक क्रेडिट के लिए SENT स्टेकिंग चरण 2 में आ रही है।",
  cvName: "CV निर्माता", cvDesc: "कुछ सवालों के जवाब दें, साफ CV पाएं",
  letterName: "आवेदन पत्र", letterDesc: "भेजने के लिए तैयार औपचारिक पत्र",
  examName: "परीक्षा समझाने वाला", examDesc: "WAEC और JAMB विषय, आसान भाषा में",
  stakeTitle: "SENT क्रेडिट, चरण 2 झलक",
  stakeText: "SENT स्टेक करें और रोज़ क्रेडिट पाएं। और चाहिए? थोड़ा SENT जलाकर तुरंत क्रेडिट पाएं। यह पैनल केवल नमूना है। इस डेमो में कोई वॉलेट या असली लेनदेन नहीं है।",
  stakeLabel: "SENT स्टेक (नमूना)", burnLabel: "क्रेडिट के लिए SENT जलाएं (नमूना)",
  stakeNote: "दरें केवल उदाहरण हैं। असली दरें चरण 2 में लाइव SENT कीमत पर होंगी।",
  footText: "ओपन सोर्स डेमो। आपके जवाब आपके फोन पर रहते हैं। रसीदें हर काम का प्रमाण हैं।",
  placeholder: "यहाँ लिखें...",
  welcome: "Sentient Front Door में स्वागत है। मैं आपका CV बना सकता हूं, आवेदन पत्र लिख सकता हूं या परीक्षा विषय समझा सकता हूं। ऊपर कोई सेवा चुनें। नोट: गाइडेड सवाल इस डेमो में पिजिन और अंग्रेजी में पूरे हैं।",
  receiptTitle: "कार्य रसीद", copy: "परिणाम कॉपी करें", download: ".txt डाउनलोड", copied: "कॉपी हुआ", showAnswer: "उत्तर देखें"
};

STRINGS.zh = {
  brandSub: "日常 AI，皮钦语与世界语言",
  introTitle: "你今天需要什么？",
  introText: "为重要任务提供免费帮助：简历、申请信、考试主题。为廉价手机和差网络而建。无需注册，本演示中没有任何内容离开你的手机。",
  creditLabel: "每日免费积分", creditLeft: "共 20，剩余",
  creditNote: "积分每天刷新。质押 SENT 获得更多每日积分将在第二阶段推出。",
  cvName: "简历生成器", cvDesc: "回答几个问题，获得一份干净的简历",
  letterName: "申请信", letterDesc: "一封可直接提交的正式信件",
  examName: "考试讲解", examDesc: "WAEC 和 JAMB 主题，简单讲解",
  stakeTitle: "SENT 积分，第二阶段预览",
  stakeText: "质押 SENT 达到门槛，每天领取积分。需要更多？销毁少量 SENT 立即获得额外积分。此面板仅为模拟状态。本演示无钱包连接，无真实交易。",
  stakeLabel: "质押 SENT（模拟）", burnLabel: "销毁 SENT 换积分（模拟）",
  stakeNote: "费率仅为示例。真实费率将在第二阶段跟随 SENT 实时价格。",
  footText: "开源演示。你的回答留在你的手机上。收据证明每个完成的任务。",
  placeholder: "在此输入...",
  welcome: "欢迎使用 Sentient Front Door。我可以帮你制作简历、写申请信或讲解 WAEC 或 JAMB 主题。点击上方服务。注意：本演示中引导问题以皮钦语和英语完整提供。",
  receiptTitle: "任务收据", copy: "复制结果", download: "下载 .txt", copied: "已复制", showAnswer: "显示答案"
};
STRINGS.ru = {
  brandSub: "Повседневный ИИ, пиджин и языки мира",
  introTitle: "Что вам нужно сегодня?",
  introText: "Бесплатная помощь с важными задачами: резюме, заявление, темы экзаменов. Сделано для дешевых телефонов и плохой сети. Без регистрации, и в этой демо-версии ничего не покидает ваш телефон.",
  creditLabel: "Ежедневные бесплатные кредиты", creditLeft: "из 20 осталось",
  creditNote: "Кредиты обновляются каждый день. Стейкинг SENT для большего числа кредитов появится во второй фазе.",
  cvName: "Конструктор резюме", cvDesc: "Ответьте на несколько вопросов и получите чистое резюме",
  letterName: "Письмо-заявление", letterDesc: "Официальное письмо, готовое к отправке",
  examName: "Разбор экзамена", examDesc: "Темы WAEC и JAMB простым языком",
  stakeTitle: "Кредиты SENT, превью второй фазы",
  stakeText: "Стейкайте SENT и получайте ежедневные кредиты. Нужно больше? Сожгите немного SENT ради мгновенных кредитов. Эта панель только макет. Без кошелька и реальных транзакций в этой демо-версии.",
  stakeLabel: "Стейкинг SENT (макет)", burnLabel: "Сжечь SENT за кредиты (макет)",
  stakeNote: "Ставки только пример. Реальные ставки будут следовать живой цене SENT во второй фазе.",
  footText: "Открытая демо-версия. Ваши ответы остаются на телефоне. Чеки подтверждают каждую задачу.",
  placeholder: "Пишите здесь...",
  welcome: "Добро пожаловать в Sentient Front Door. Я могу составить резюме, написать заявление или разобрать тему WAEC или JAMB. Нажмите услугу выше. Примечание: вопросы с подсказками полны на пиджине и английском в этой демо-версии.",
  receiptTitle: "Чек задачи", copy: "Копировать результат", download: "Скачать .txt", copied: "Скопировано", showAnswer: "Показать ответ"
};
STRINGS.tr = {
  brandSub: "Gunluk AI, Pidgin ve dunya dilleri",
  introTitle: "Bugun neye ihtiyacin var?",
  introText: "Onemli isler icin ucretsiz yardim: CV, basvuru mektubu, sinav konulari. Ucuz telefonlar ve kotu ag icin yapildi. Kayit yok ve bu demoda hicbir sey telefonundan cikmaz.",
  creditLabel: "Gunluk ucretsiz kredi", creditLeft: "20 krediden kalan",
  creditNote: "Krediler her gun yenilenir. Daha fazla kredi icin SENT stake ikinci fazda geliyor.",
  cvName: "CV Olusturucu", cvDesc: "Bir kac soruyu cevapla, temiz bir CV al",
  letterName: "Basvuru Mektubu", letterDesc: "Gondermeye hazir resmi mektup",
  examName: "Sinav Anlatici", examDesc: "WAEC ve JAMB konulari, basit anlatim",
  stakeTitle: "SENT kredileri, ikinci faz onizleme",
  stakeText: "SENT stake et, her gun kredi al. Daha fazlasi mi lazim? Biraz SENT yak, aninda kredi al. Bu panel sadece maket. Bu demoda cuzdan baglantisi ve gercek islem yok.",
  stakeLabel: "SENT stake (maket)", burnLabel: "Kredi icin SENT yak (maket)",
  stakeNote: "Oranlar sadece ornek. Gercek oranlar ikinci fazda canli SENT fiyatini izleyecek.",
  footText: "Acik kaynak demo. Cevaplarin telefonunda kalir. Makbuzlar her gorevi kanitlar.",
  placeholder: "Buraya yaz...",
  welcome: "Sentient Front Door hos geldin. CV hazirlayabilir, basvuru mektubu yazabilir veya WAEC ya da JAMB konusu anlatabilirim. Yukaridan bir hizmet sec. Not: yonlendirmeli sorular bu demoda Pidgin ve Ingilizce tamdir.",
  receiptTitle: "Gorev makbuzu", copy: "Sonucu kopyala", download: ".txt indir", copied: "Kopyalandi", showAnswer: "Cevabi goster"
};
STRINGS.vi = {
  brandSub: "AI hang ngay, Pidgin va ngon ngu the gioi",
  introTitle: "Hom nay ban can gi?",
  introText: "Tro giup mien phi cho cac viec quan trong: CV, thu xin viec, chu de thi. Lam cho dien thoai re va mang yeu. Khong dang ky, va trong ban demo nay khong co gi roi khoi dien thoai cua ban.",
  creditLabel: "Tin dung mien phi hang ngay", creditLeft: "tren 20 con lai",
  creditNote: "Tin dung lam moi moi ngay. Stake SENT de co them tin dung se den o giai doan 2.",
  cvName: "Tao CV", cvDesc: "Tra loi vai cau hoi, nhan CV sach dep",
  letterName: "Thu xin viec", letterDesc: "Thu trang trong san sang gui",
  examName: "Giai thich bai thi", examDesc: "Chu de WAEC va JAMB, giai thich don gian",
  stakeTitle: "Tin dung SENT, xem truoc giai doan 2",
  stakeText: "Stake SENT de nhan tin dung hang ngay. Can them? Dot mot it SENT de co tin dung ngay. Bang nay chi la mo phong. Khong vi, khong giao dich that trong ban demo nay.",
  stakeLabel: "Stake SENT (mo phong)", burnLabel: "Dot SENT lay tin dung (mo phong)",
  stakeNote: "Ty le chi la vi du. Ty le that se theo gia SENT truc tiep o giai doan 2.",
  footText: "Demo ma nguon mo. Cau tra loi o lai tren dien thoai. Bien lai chung minh moi nhiem vu.",
  placeholder: "Go vao day...",
  welcome: "Chao mung den Sentient Front Door. Toi co the tao CV, viet thu xin viec hoac giai thich chu de WAEC hay JAMB. Cham vao dich vu o tren. Luu y: cau hoi huong dan day du bang Pidgin va tieng Anh trong ban demo nay.",
  receiptTitle: "Bien lai nhiem vu", copy: "Sao chep ket qua", download: "Tai .txt", copied: "Da sao chep", showAnswer: "Xem dap an"
};
STRINGS.id = {
  brandSub: "AI harian, Pidgin dan bahasa dunia",
  introTitle: "Apa yang kamu butuhkan hari ini?",
  introText: "Bantuan gratis untuk tugas penting: CV, surat lamaran, topik ujian. Dibuat untuk ponsel murah dan jaringan buruk. Tanpa daftar, dan dalam demo ini tidak ada yang keluar dari ponselmu.",
  creditLabel: "Kredit gratis harian", creditLeft: "dari 20 tersisa",
  creditNote: "Kredit diperbarui setiap hari. Stake SENT untuk kredit lebih banyak hadir di fase 2.",
  cvName: "Pembuat CV", cvDesc: "Jawab beberapa pertanyaan, dapat CV rapi",
  letterName: "Surat Lamaran", letterDesc: "Surat resmi siap dikirim",
  examName: "Penjelas Ujian", examDesc: "Topik WAEC dan JAMB, dijelaskan sederhana",
  stakeTitle: "Kredit SENT, pratinjau fase 2",
  stakeText: "Stake SENT dan terima kredit harian. Butuh lebih? Bakar sedikit SENT untuk kredit instan. Panel ini hanya mock. Tanpa dompet dan tanpa transaksi nyata dalam demo ini.",
  stakeLabel: "Stake SENT (mock)", burnLabel: "Bakar SENT untuk kredit (mock)",
  stakeNote: "Tarif hanya contoh. Tarif nyata akan mengikuti harga SENT langsung di fase 2.",
  footText: "Demo open source. Jawabanmu tetap di ponsel. Kuitansi membuktikan setiap tugas.",
  placeholder: "Ketik di sini...",
  welcome: "Selamat datang di Sentient Front Door. Saya bisa membuat CV, menulis surat lamaran, atau menjelaskan topik WAEC atau JAMB. Ketuk layanan di atas. Catatan: pertanyaan panduan lengkap dalam Pidgin dan Inggris dalam demo ini.",
  receiptTitle: "Kuitansi tugas", copy: "Salin hasil", download: "Unduh .txt", copied: "Tersalin", showAnswer: "Lihat jawaban"
};

/* Agent layer strings for every launch language. The roster, command
   strip and live trace are main screens, so they translate with the
   rest of the dashboard. Guided questions stay Pidgin and English. */
Object.assign(STRINGS.en, {
  agentsTitle: "Your agents", agentsSub: "Six agents run this front door. Tap one to put it to work, and watch every step in the live trace.",
  agentsOnline: "5 agents online, 1 in preview", creditsWord: "credits", languageWord: "Language", themeWord: "Theme",
  lightWord: "Light", darkWord: "Dark",
  statusLive: "Live", statusOnDevice: "On-device", statusPreview: "Preview", statusWorking: "Working",
  routerName: "Router Agent", routerRole: "Reads every request and routes it to the right specialist",
  cvAgentName: "CV Agent", cvAgentRole: "Builds a clean CV from guided answers",
  letterAgentName: "Letter Agent", letterAgentRole: "Writes a formal application letter ready to submit",
  examAgentName: "Exam Agent", examAgentRole: "Explains WAEC and JAMB topics with practice questions",
  researchAgentName: "Research Agent", researchAgentRole: "Live model answers, split into sub-questions first",
  guardName: "Guard Agent", guardRole: "Checks every money action before it can move",
  freeWord: "Free", traceTitle: "Live agent trace",
  traceIdle: "No task running yet. Tap an agent or ask a question and every step will show here as it happens."
});
Object.assign(STRINGS.pcm, {
  agentsTitle: "Your agents", agentsSub: "Na six agents dey run this front door. Tap one make e work, and watch every step for the live trace.",
  agentsOnline: "5 agents online, 1 for preview", creditsWord: "credits", languageWord: "Language", themeWord: "Theme",
  lightWord: "Light", darkWord: "Dark",
  statusLive: "Live", statusOnDevice: "For phone", statusPreview: "Preview", statusWorking: "Dey work",
  routerName: "Router Agent", routerRole: "E dey read every request, send am go the right specialist",
  cvAgentName: "CV Agent", cvAgentRole: "E dey build clean CV from your answers",
  letterAgentName: "Letter Agent", letterAgentRole: "E dey write formal application letter wey ready to submit",
  examAgentName: "Exam Agent", examAgentRole: "E dey explain WAEC and JAMB topics with practice questions",
  researchAgentName: "Research Agent", researchAgentRole: "Live model answers, e dey split question first",
  guardName: "Guard Agent", guardRole: "E dey check every money action before e fit move",
  freeWord: "Free", traceTitle: "Live agent trace",
  traceIdle: "No task dey run yet. Tap one agent or ask question, every step go show here as e dey happen."
});
Object.assign(STRINGS.zh, {
  researchName: "提问与研究", researchDesc: "问任何问题，获得带来源的答案",
  agentsTitle: "你的智能体", agentsSub: "六个智能体运行这个入口。点击一个让它工作，并在实时轨迹中观看每一步。",
  agentsOnline: "5 个智能体在线，1 个预览中", creditsWord: "积分", languageWord: "语言", themeWord: "主题",
  lightWord: "浅色", darkWord: "深色",
  statusLive: "实时", statusOnDevice: "本机运行", statusPreview: "预览", statusWorking: "工作中",
  routerName: "路由智能体", routerRole: "读取每个请求并转交给合适的专家",
  cvAgentName: "简历智能体", cvAgentRole: "根据引导回答生成一份干净的简历",
  letterAgentName: "信件智能体", letterAgentRole: "写一封可直接提交的正式申请信",
  examAgentName: "考试智能体", examAgentRole: "讲解 WAEC 和 JAMB 主题并附练习题",
  researchAgentName: "研究智能体", researchAgentRole: "实时模型回答，先拆分为子问题",
  guardName: "守护智能体", guardRole: "在任何资金操作移动之前先检查",
  freeWord: "免费", traceTitle: "实时智能体轨迹",
  traceIdle: "尚无任务运行。点击一个智能体或提出问题，每一步都会实时显示在这里。"
});
Object.assign(STRINGS.ru, {
  researchName: "Вопросы и исследование", researchDesc: "Спросите что угодно и получите ответ с источниками",
  agentsTitle: "Ваши агенты", agentsSub: "Шесть агентов ведут эту дверь. Нажмите одного, чтобы он начал работу, и следите за каждым шагом в живом треке.",
  agentsOnline: "5 агентов онлайн, 1 в превью", creditsWord: "кредитов", languageWord: "Язык", themeWord: "Тема",
  lightWord: "Светлая", darkWord: "Темная",
  statusLive: "Вживую", statusOnDevice: "На устройстве", statusPreview: "Превью", statusWorking: "Работает",
  routerName: "Агент-маршрутизатор", routerRole: "Читает каждый запрос и отправляет нужному специалисту",
  cvAgentName: "Агент резюме", cvAgentRole: "Собирает чистое резюме из ваших ответов",
  letterAgentName: "Агент писем", letterAgentRole: "Пишет официальное письмо, готовое к отправке",
  examAgentName: "Агент экзаменов", examAgentRole: "Объясняет темы WAEC и JAMB с практическими вопросами",
  researchAgentName: "Агент исследований", researchAgentRole: "Живые ответы модели, сначала разбивает вопрос на части",
  guardName: "Агент-страж", guardRole: "Проверяет каждое денежное действие до его выполнения",
  freeWord: "Бесплатно", traceTitle: "Живой трек агентов",
  traceIdle: "Задач пока нет. Нажмите агента или задайте вопрос, и каждый шаг появится здесь по мере выполнения."
});
Object.assign(STRINGS.hi, {
  researchName: "पूछें और शोध करें", researchDesc: "कुछ भी पूछें, स्रोतों के साथ उत्तर पाएं",
  agentsTitle: "आपके एजेंट", agentsSub: "छह एजेंट यह फ्रंट डोर चलाते हैं। किसी एक को काम पर लगाने के लिए टैप करें और लाइव ट्रेस में हर कदम देखें।",
  agentsOnline: "5 एजेंट ऑनलाइन, 1 प्रीव्यू में", creditsWord: "क्रेडिट", languageWord: "भाषा", themeWord: "थीम",
  lightWord: "हल्की", darkWord: "गहरी",
  statusLive: "लाइव", statusOnDevice: "डिवाइस पर", statusPreview: "प्रीव्यू", statusWorking: "काम कर रहा है",
  routerName: "राउटर एजेंट", routerRole: "हर अनुरोध पढ़ता है और सही विशेषज्ञ को भेजता है",
  cvAgentName: "CV एजेंट", cvAgentRole: "आपके जवाबों से साफ CV बनाता है",
  letterAgentName: "पत्र एजेंट", letterAgentRole: "भेजने के लिए तैयार औपचारिक आवेदन पत्र लिखता है",
  examAgentName: "परीक्षा एजेंट", examAgentRole: "अभ्यास प्रश्नों के साथ WAEC और JAMB विषय समझाता है",
  researchAgentName: "शोध एजेंट", researchAgentRole: "लाइव मॉडल उत्तर, पहले सवाल को छोटे हिस्सों में बांटता है",
  guardName: "गार्ड एजेंट", guardRole: "हर पैसे के काम को हिलने से पहले जांचता है",
  freeWord: "मुफ्त", traceTitle: "लाइव एजेंट ट्रेस",
  traceIdle: "अभी कोई काम नहीं चल रहा। किसी एजेंट को टैप करें या सवाल पूछें, हर कदम यहां दिखेगा।"
});
Object.assign(STRINGS.tr, {
  researchName: "Sor ve Arastir", researchDesc: "Her seyi sor, kaynakli cevap al",
  agentsTitle: "Ajanlarin", agentsSub: "Bu kapiyi alti ajan calistirir. Birine dokun, calissin ve her adimi canli izde gor.",
  agentsOnline: "5 ajan cevrimici, 1 onizlemede", creditsWord: "kredi", languageWord: "Dil", themeWord: "Tema",
  lightWord: "Acik", darkWord: "Koyu",
  statusLive: "Canli", statusOnDevice: "Cihazda", statusPreview: "Onizleme", statusWorking: "Calisiyor",
  routerName: "Yonlendirici Ajan", routerRole: "Her istegi okur ve dogru uzmana gonderir",
  cvAgentName: "CV Ajani", cvAgentRole: "Cevaplarindan temiz bir CV hazirlar",
  letterAgentName: "Mektup Ajani", letterAgentRole: "Gondermeye hazir resmi basvuru mektubu yazar",
  examAgentName: "Sinav Ajani", examAgentRole: "WAEC ve JAMB konularini pratik sorularla anlatir",
  researchAgentName: "Arastirma Ajani", researchAgentRole: "Canli model cevaplari, once soruyu parcalara boler",
  guardName: "Koruma Ajani", guardRole: "Her para islemini hareket etmeden once kontrol eder",
  freeWord: "Ucretsiz", traceTitle: "Canli ajan izi",
  traceIdle: "Henuz calisan gorev yok. Bir ajana dokun veya soru sor, her adim burada gorunur."
});
Object.assign(STRINGS.vi, {
  researchName: "Hoi va Nghien cuu", researchDesc: "Hoi bat cu dieu gi, nhan cau tra loi kem nguon",
  agentsTitle: "Cac tac nhan cua ban", agentsSub: "Sau tac nhan van hanh cua nay. Cham mot tac nhan de no lam viec va xem tung buoc trong dau vet truc tiep.",
  agentsOnline: "5 tac nhan truc tuyen, 1 dang xem truoc", creditsWord: "tin dung", languageWord: "Ngon ngu", themeWord: "Giao dien",
  lightWord: "Sang", darkWord: "Toi",
  statusLive: "Truc tiep", statusOnDevice: "Tren may", statusPreview: "Xem truoc", statusWorking: "Dang lam",
  routerName: "Tac nhan dieu huong", routerRole: "Doc moi yeu cau va chuyen den dung chuyen gia",
  cvAgentName: "Tac nhan CV", cvAgentRole: "Tao CV sach tu cac cau tra loi cua ban",
  letterAgentName: "Tac nhan thu", letterAgentRole: "Viet thu xin viec trang trong san sang gui",
  examAgentName: "Tac nhan thi", examAgentRole: "Giai thich chu de WAEC va JAMB kem cau hoi luyen tap",
  researchAgentName: "Tac nhan nghien cuu", researchAgentRole: "Cau tra loi model truc tiep, chia nho cau hoi truoc",
  guardName: "Tac nhan bao ve", guardRole: "Kiem tra moi hanh dong tien truoc khi no di chuyen",
  freeWord: "Mien phi", traceTitle: "Dau vet tac nhan truc tiep",
  traceIdle: "Chua co nhiem vu nao. Cham mot tac nhan hoac dat cau hoi, tung buoc se hien o day."
});
Object.assign(STRINGS.id, {
  researchName: "Tanya dan Riset", researchDesc: "Tanya apa saja, dapat jawaban dengan sumber",
  agentsTitle: "Agen kamu", agentsSub: "Enam agen menjalankan pintu ini. Ketuk satu untuk bekerja dan lihat setiap langkah di jejak langsung.",
  agentsOnline: "5 agen online, 1 pratinjau", creditsWord: "kredit", languageWord: "Bahasa", themeWord: "Tema",
  lightWord: "Terang", darkWord: "Gelap",
  statusLive: "Langsung", statusOnDevice: "Di perangkat", statusPreview: "Pratinjau", statusWorking: "Bekerja",
  routerName: "Agen Router", routerRole: "Membaca setiap permintaan dan mengirim ke spesialis yang tepat",
  cvAgentName: "Agen CV", cvAgentRole: "Membuat CV rapi dari jawabanmu",
  letterAgentName: "Agen Surat", letterAgentRole: "Menulis surat lamaran resmi siap kirim",
  examAgentName: "Agen Ujian", examAgentRole: "Menjelaskan topik WAEC dan JAMB dengan soal latihan",
  researchAgentName: "Agen Riset", researchAgentRole: "Jawaban model langsung, membagi pertanyaan dulu",
  guardName: "Agen Penjaga", guardRole: "Memeriksa setiap aksi uang sebelum bergerak",
  freeWord: "Gratis", traceTitle: "Jejak agen langsung",
  traceIdle: "Belum ada tugas berjalan. Ketuk agen atau ajukan pertanyaan, setiap langkah muncul di sini."
});
Object.assign(STRINGS.ar, {
  researchName: "اسأل وابحث", researchDesc: "اسأل أي شيء واحصل على إجابة مع المصادر",
  agentsTitle: "وكلاؤك", agentsSub: "ستة وكلاء يديرون هذا الباب. اضغط واحدا ليعمل وشاهد كل خطوة في التتبع المباشر.",
  agentsOnline: "5 وكلاء متصلون، 1 في المعاينة", creditsWord: "رصيد", languageWord: "اللغة", themeWord: "المظهر",
  lightWord: "فاتح", darkWord: "داكن",
  statusLive: "مباشر", statusOnDevice: "على الجهاز", statusPreview: "معاينة", statusWorking: "يعمل",
  routerName: "وكيل التوجيه", routerRole: "يقرأ كل طلب ويرسله إلى المختص الصحيح",
  cvAgentName: "وكيل السيرة الذاتية", cvAgentRole: "يبني سيرة نظيفة من إجاباتك",
  letterAgentName: "وكيل الخطابات", letterAgentRole: "يكتب خطاب تقديم رسمي جاهز للإرسال",
  examAgentName: "وكيل الامتحان", examAgentRole: "يشرح مواضيع WAEC و JAMB مع أسئلة تدريبية",
  researchAgentName: "وكيل البحث", researchAgentRole: "إجابات نموذج مباشرة، يقسم السؤال أولا",
  guardName: "وكيل الحماية", guardRole: "يفحص كل إجراء مالي قبل أن يتحرك",
  freeWord: "مجاني", traceTitle: "تتبع الوكلاء المباشر",
  traceIdle: "لا مهمة تعمل بعد. اضغط وكيلا أو اطرح سؤالا وستظهر كل خطوة هنا."
});
Object.assign(STRINGS.fr, {
  researchName: "Questions et recherche", researchDesc: "Posez toute question, reponse avec sources",
  agentsTitle: "Vos agents", agentsSub: "Six agents font tourner cette porte. Touchez-en un pour le mettre au travail et suivez chaque etape dans la trace en direct.",
  agentsOnline: "5 agents en ligne, 1 en apercu", creditsWord: "credits", languageWord: "Langue", themeWord: "Theme",
  lightWord: "Clair", darkWord: "Sombre",
  statusLive: "En direct", statusOnDevice: "Sur l'appareil", statusPreview: "Apercu", statusWorking: "Au travail",
  routerName: "Agent routeur", routerRole: "Lit chaque demande et l'envoie au bon specialiste",
  cvAgentName: "Agent CV", cvAgentRole: "Construit un CV propre a partir de vos reponses",
  letterAgentName: "Agent lettres", letterAgentRole: "Ecrit une lettre de candidature formelle prete a envoyer",
  examAgentName: "Agent examen", examAgentRole: "Explique les sujets WAEC et JAMB avec des exercices",
  researchAgentName: "Agent recherche", researchAgentRole: "Reponses du modele en direct, question divisee d'abord",
  guardName: "Agent garde", guardRole: "Verifie chaque action d'argent avant qu'elle bouge",
  freeWord: "Gratuit", traceTitle: "Trace des agents en direct",
  traceIdle: "Aucune tache en cours. Touchez un agent ou posez une question, chaque etape apparaitra ici."
});
Object.assign(STRINGS.es, {
  researchName: "Pregunta e investiga", researchDesc: "Pregunta lo que sea, respuesta con fuentes",
  agentsTitle: "Tus agentes", agentsSub: "Seis agentes mueven esta puerta. Toca uno para que trabaje y mira cada paso en el rastro en vivo.",
  agentsOnline: "5 agentes en linea, 1 en vista previa", creditsWord: "creditos", languageWord: "Idioma", themeWord: "Tema",
  lightWord: "Claro", darkWord: "Oscuro",
  statusLive: "En vivo", statusOnDevice: "En el dispositivo", statusPreview: "Vista previa", statusWorking: "Trabajando",
  routerName: "Agente enrutador", routerRole: "Lee cada solicitud y la envia al especialista correcto",
  cvAgentName: "Agente de CV", cvAgentRole: "Crea un CV limpio desde tus respuestas",
  letterAgentName: "Agente de cartas", letterAgentRole: "Escribe una carta de solicitud formal lista para enviar",
  examAgentName: "Agente de examen", examAgentRole: "Explica temas WAEC y JAMB con preguntas de practica",
  researchAgentName: "Agente de investigacion", researchAgentRole: "Respuestas del modelo en vivo, divide la pregunta primero",
  guardName: "Agente guardia", guardRole: "Revisa cada accion de dinero antes de que se mueva",
  freeWord: "Gratis", traceTitle: "Rastro de agentes en vivo",
  traceIdle: "Aun no hay tarea en marcha. Toca un agente o haz una pregunta y cada paso aparecera aqui."
});
Object.assign(STRINGS.pt, {
  researchName: "Pergunte e pesquise", researchDesc: "Pergunte qualquer coisa, resposta com fontes",
  agentsTitle: "Os seus agentes", agentsSub: "Seis agentes movem esta porta. Toque num para trabalhar e veja cada passo no rasto ao vivo.",
  agentsOnline: "5 agentes online, 1 em previa", creditsWord: "creditos", languageWord: "Idioma", themeWord: "Tema",
  lightWord: "Claro", darkWord: "Escuro",
  statusLive: "Ao vivo", statusOnDevice: "No aparelho", statusPreview: "Previa", statusWorking: "A trabalhar",
  routerName: "Agente roteador", routerRole: "Le cada pedido e envia ao especialista certo",
  cvAgentName: "Agente de CV", cvAgentRole: "Cria um CV limpo a partir das suas respostas",
  letterAgentName: "Agente de cartas", letterAgentRole: "Escreve uma carta de candidatura formal pronta a enviar",
  examAgentName: "Agente de exame", examAgentRole: "Explica temas WAEC e JAMB com perguntas de pratica",
  researchAgentName: "Agente de pesquisa", researchAgentRole: "Respostas do modelo ao vivo, divide a pergunta primeiro",
  guardName: "Agente guarda", guardRole: "Verifica cada acao de dinheiro antes de se mover",
  freeWord: "Gratis", traceTitle: "Rasto de agentes ao vivo",
  traceIdle: "Ainda sem tarefa em curso. Toque num agente ou faca uma pergunta e cada passo aparece aqui."
});

/* Chat history and menu strings, every launch language. */
Object.assign(STRINGS.en, { newChat: "New chat", historyTitle: "Chats", roadmapBtn: "Roadmap and SENT credits", deleteChat: "Delete chat" });
Object.assign(STRINGS.pcm, { newChat: "New chat", historyTitle: "Chats", roadmapBtn: "Roadmap and SENT credits", deleteChat: "Delete chat" });
Object.assign(STRINGS.zh, { newChat: "新对话", historyTitle: "对话", roadmapBtn: "路线图与 SENT 积分", deleteChat: "删除对话" });
Object.assign(STRINGS.ru, { newChat: "Новый чат", historyTitle: "Чаты", roadmapBtn: "Дорожная карта и кредиты SENT", deleteChat: "Удалить чат" });
Object.assign(STRINGS.hi, { newChat: "नई चैट", historyTitle: "चैट", roadmapBtn: "रोडमैप और SENT क्रेडिट", deleteChat: "चैट हटाएं" });
Object.assign(STRINGS.tr, { newChat: "Yeni sohbet", historyTitle: "Sohbetler", roadmapBtn: "Yol haritasi ve SENT kredileri", deleteChat: "Sohbeti sil" });
Object.assign(STRINGS.vi, { newChat: "Cuoc tro chuyen moi", historyTitle: "Tro chuyen", roadmapBtn: "Lo trinh va tin dung SENT", deleteChat: "Xoa tro chuyen" });
Object.assign(STRINGS.id, { newChat: "Chat baru", historyTitle: "Chat", roadmapBtn: "Peta jalan dan kredit SENT", deleteChat: "Hapus chat" });
Object.assign(STRINGS.ar, { newChat: "محادثة جديدة", historyTitle: "المحادثات", roadmapBtn: "خارطة الطريق ورصيد SENT", deleteChat: "حذف المحادثة" });
Object.assign(STRINGS.fr, { newChat: "Nouvelle discussion", historyTitle: "Discussions", roadmapBtn: "Feuille de route et credits SENT", deleteChat: "Supprimer" });
Object.assign(STRINGS.es, { newChat: "Nuevo chat", historyTitle: "Chats", roadmapBtn: "Hoja de ruta y creditos SENT", deleteChat: "Eliminar chat" });
Object.assign(STRINGS.pt, { newChat: "Nova conversa", historyTitle: "Conversas", roadmapBtn: "Roteiro e creditos SENT", deleteChat: "Apagar conversa" });
