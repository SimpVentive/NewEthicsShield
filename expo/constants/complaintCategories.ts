export interface SubCategory {
  id: string;
  name: string;
  nameHi: string;
  nameTe: string;
  description?: string;
  descriptionHi?: string;
  descriptionTe?: string;
}

export interface Category {
  id: string;
  name: string;
  nameHi: string;
  nameTe: string;
  description: string;
  descriptionHi: string;
  descriptionTe: string;
  icon: string;
  color: string;
  subCategories: SubCategory[];
}

export const complaintCategories: Category[] = [
  {
    id: 'financial',
    name: 'Financial Misconduct',
    nameHi: 'वित्तीय कदाचार',
    nameTe: 'ఆర్థిక దుష్ప్రవర్తన',
    description: 'Improper or illegal handling of money or financial activities.',
    descriptionHi: 'पैसे या वित्तीय गतिविधियों के अनुचित या अवैध संचालन।',
    descriptionTe: 'డబ్బు లేదా ఆర్థిక కార్యకలాపాల అనుచిత లేదా చట్టవిరుద్ధ నిర్వహణ.',
    icon: '₹',
    color: '#10b981',
    subCategories: [
      { id: 'fraud', name: 'Fraud', nameHi: 'धोखाधड़ी', nameTe: 'మోసం',description: 'Wrongfully cheating someone to gain money, property, or advantage.', descriptionHi: 'पैसे, संपत्ति, या लाभ प्राप्त करने के लिए किसी को गलत तरीके से धोखा देना।', descriptionTe: 'డబ్బు, ఆస్తి, లేదా లాభం పొందడానికి ఎవరికైనా తప్పుగా మోసం చేయడం.' },
      { id: 'embezzlement', name: 'Embezzlement', nameHi: 'गबन', nameTe: 'అపహరణ',description: 'Theft or misappropriation of funds placed in one\'s trust or belonging to one\'s employer.', descriptionHi: 'किसी के भरोसे में रखे गए या किसी के नियोक्ता की संपत्ति का चोरी या दुरुपयोग।', descriptionTe: 'ఎవరైనా నమ్మకంలో ఉంచిన లేదా వారి ఉద్యోగి యొక్క ఆస్తిని దొంగతనం లేదా దుర్వినియోగం చేయడం.' },
      { id: 'bribery', name: 'Bribery', nameHi: 'रिश्वतखोरी', nameTe: 'లంచం',description: 'Offering, giving, receiving, or soliciting something of value to influence the actions of an official or other person in charge of a public or legal duty.', descriptionHi: 'किसी अधिकारी या सार्वजनिक या कानूनी कर्तव्य के प्रभारी अन्य व्यक्ति की कार्रवाई को प्रभावित करने के लिए मूल्यवान वस्तु की पेशकश, देना, प्राप्त करना, या मांगना।', descriptionTe: 'ఒక అధికారిక లేదా ప్రజా లేదా చట్టబద్ధమైన కర్తవ్యాన్ని నిర్వహించే ఇతర వ్యక్తి యొక్క చర్యలను ప్రభావితం చేయడానికి విలువైన వస్తువును ఆఫర్ చేయడం, ఇవ్వడం, స్వీకరించడం లేదా కోరడం.' },
      { id: 'money-laundering', name: 'Money Laundering', nameHi: 'मनी लॉन्ड्रिंग', nameTe: 'మనీ లాండరింగ్', description: 'The process of concealing the origins of money obtained illegally by passing it through a complex sequence of banking transfers or commercial transactions.', descriptionHi: 'अवैध रूप से प्राप्त पैसे की उत्पत्ति को छुपाने की प्रक्रिया, इसे बैंकिंग ट्रांसफर या व्यावसायिक लेनदेन की जटिल श्रृंखला के माध्यम से पास करके।', descriptionTe: 'చట్టవిరుద్ధంగా పొందిన డబ్బు యొక్క మూలాలను దాచే ప్రక్రియ, దీన్ని బ్యాంకింగ్ ట్రాన్స్‌ఫర్‌లు లేదా వాణిజ్య లావాదేవీల యొక్క సంక్లిష్ట క్రమంలో గడిపే ద్వారా.'   },
      { id: 'financial-others', name: 'Financial Others', nameHi: 'Financial Others', nameTe: 'Financial Others', description:'Financial Others', descriptionHi:'Financial Others', descriptionTe:'Financial Others'}
    ],
  },
  {
    id: 'harassment',
    name: 'Harassment/Discrimination',
    nameHi: 'उत्पीड़न/भेदभाव',
    nameTe: 'వేధింపు/వివక్ష',
    description: 'Report any form of workplace harassment or discrimination',
    descriptionHi: 'कार्यस्थल पर किसी भी प्रकार के उत्पीड़न या भेदभाव की रिपोर्ट करें',
    descriptionTe: 'పని స్థలంలో ఏదైనా రకమైన వేధింపు లేదా వివక్షను నివేదించండి',
    icon: 'users',
    color: '#ef4444',
    subCategories: [
      { id: 'verbal-written', name: 'Verbal/Written Harassment', nameHi: 'मौखिक/लिखित उत्पीड़न', nameTe: 'మౌఖిక/వ్రాతపూర్వక వేధింపు', description: 'Verbal or written actions that cause harm or distress.', descriptionHi: 'मौखिक या लिखित क्रियाएं जो हानि या कष्ट पहुंचाती हैं।', descriptionTe: 'మౌఖిక లేదా వ్రాతపూర్వక చర్యలు హాని లేదా బాధ కలిగిస్తాయి.' },
      { id: 'sexual', name: 'Sexual Harassment', nameHi: 'यौन उत्पीड़न', nameTe: 'లైంగిక వేధింపు', description: 'Unwelcome sexual advances or conduct in the workplace.', descriptionHi: 'कार्यस्थल पर अवांछित यौन प्रस्ताव या व्यवहार।', descriptionTe: 'పని స్థలంలో ఆహ్వానించని లైంగిక అభ్యర్థనలు లేదా ప్రవర్తన.' },
      { id: 'bullying', name: 'Bullying/Intimidation', nameHi: 'धमकाना/धमकी', nameTe: 'బెదిరింపు', description: 'Repeated aggressive behavior intended to hurt or dominate.', descriptionHi: 'बार-बार आक्रामक व्यवहार जो चोट पहुँचाने या प्रभुत्व स्थापित करने का इरादा रखता है।', descriptionTe: 'పునరావృత ఆగ్రహపూరిత ప్రవర్తన, ఇది నొప్పి కలిగించడానికి లేదా ఆధిపత్యం సాధించడానికి ఉద్దేశించబడింది.' },
      { id: 'discrimination-race', name: 'Discrimination (Race)', nameHi: 'भेदभाव (नस्ल)', nameTe: 'వివక్ష (జాతి)', description: 'Unfair treatment based on race or ethnicity.', descriptionHi: 'जाति या नस्ल के आधार पर अनुचित व्यवहार।', descriptionTe: 'జాతి లేదా వంశానికి ఆధారంగా అన్యాయమైన వ్యవహారం.' },
      { id: 'discrimination-gender', name: 'Discrimination (Gender)', nameHi: 'भेदभाव (लिंग)', nameTe: 'వివక్ష (లింగం)', description: 'Unfair treatment based on gender or gender identity.', descriptionHi: 'लिंग या लिंग पहचान के आधार पर अनुचित व्यवहार।', descriptionTe: 'లింగం లేదా లింగ గుర్తింపు ఆధారంగా అన్యాయమైన వ్యవహారం.' },
      { id: 'discrimination-religion', name: 'Discrimination (Religion)', nameHi: 'भेदभाव (धर्म)', nameTe: 'వివక్ష (మతం)', description: 'Unfair treatment based on religion or belief.', descriptionHi: 'धर्म या विश्वास के आधार पर अनुचित व्यवहार।', descriptionTe: 'మతం లేదా నమ్మకం ఆధారంగా అన్యాయమైన వ్యవహారం.' },
      { id: 'cyberbullying', name: 'Cyberbullying/Online Harassment', nameHi: 'साइबर धमकी/ऑनलाइन उत्पीड़न', nameTe: 'సైబర్ బెదిరింపు/ఆన్‌లైన్ వేధింపు', description: 'Harassment through digital platforms.', descriptionHi: 'डिजिटल प्लेटफार्मों के माध्यम से उत्पीड़न।', descriptionTe: 'డిజిటల్ ప్లాట్‌ఫారమ్‌ల ద్వారా వేధింపు.' },
      { id: 'retaliation', name: 'Retaliation', nameHi: 'प्रतिशोध', nameTe: 'ప్రతీకారం', description: 'Adverse actions taken against someone for reporting misconduct.', descriptionHi: 'दुराचार की रिपोर्ट करने के लिए किसी के खिलाफ उठाए गए प्रतिकूल कदम।', descriptionTe: 'దుష్ప్రవర్తనను నివేదించినందుకు ఎవరో వ్యతిరేక చర్యలు తీసుకోవడం.' },
      { id: 'harassment-others', name: 'Harassment Others', nameHi: 'Harassment Others', nameTe: 'Harassment Others', description:'Harassment Others', descriptionHi:'Harassment Others', descriptionTe:'Harassment Others'}
    ],
  },
  {
    id: 'posh-harassment',
    name: 'POSH Harassment',
    nameHi: 'POSH उत्पीड़न',
    nameTe: 'POSH వేధింపు',
    description: 'Report sexual harassment and POSH-related workplace misconduct',
    descriptionHi: 'यौन उत्पीड़न और POSH से संबंधित कार्यस्थल दुराचार की रिपोर्ट करें',
    descriptionTe: 'లైంగిక వేధింపు మరియు POSH సంభందిత కార్యస్థల అనుచిత ప్రవర్తన నివేదించండి',
    icon: 'shield-alert',
    color: '#d97706',
    subCategories: [
      { id: 'posh-sexual', name: 'Sexual Harassment', nameHi: 'यौन उत्पीड़न', nameTe: 'లైంగిక వేధింపు', description: 'Unwelcome sexual advances or conduct in the workplace.', descriptionHi: 'कार्यस्थल पर अवांछित यौन प्रस्ताव या व्यवहार।', descriptionTe: 'పని స్థలంలో ఆహ్వానించని లైంగిక అభ్యర్థనలు లేదా ప్రవర్తన.' },
      { id: 'posh-physical', name: 'Physical Harassment', nameHi: 'शारीरिक उत्पीड़न', nameTe: 'శారీరక వేధింపు', description: 'Physical misconduct or assault in the workplace.', descriptionHi: 'कार्यस्थल में शारीरिक दुराचार या हमला।', descriptionTe: 'పని స్థలంలో శారీరక అనుచిత ప్రవర్తన లేదా దాడి.' },
      { id: 'posh-verbal', name: 'Verbal Harassment', nameHi: 'मौखिक उत्पीड़न', nameTe: 'మౌఖిక వేధింపు', description: 'Offensive language, comments, or intimidation.', descriptionHi: 'अपमानजनक भाषा, टिप्पणी या डराना।', descriptionTe: 'అవమానకరమైన భాష, వ్యాఖ్యలు లేదా బెదిరింపు.' },
      { id: 'posh-others', name: 'POSH Others', nameHi: 'POSH Others', nameTe: 'POSH Others', description:'POSH Others', descriptionHi:'POSH Others', descriptionTe:'POSH Others'}
    ],
  },
  {
    id: 'safety',
    name: 'Safety Violations',
    nameHi: 'सुरक्षा उल्लंघन',
    nameTe: 'భద్రతా ఉల్లంఘనలు',
    description: 'Report unsafe conditions or health & safety violations',
    descriptionHi: 'असुरक्षित स्थितियों या स्वास्थ्य और सुरक्षा उल्लंघनों की रिपोर्ट करें',
    descriptionTe: 'అసురక్షిత పరిస్థితులు లేదా ఆరోగ్య మరియు భద్రతా ఉల్లంఘనలను నివేదించండి',
    icon: 'shield-alert',
    color: '#f59e0b',
    subCategories: [
      { id: 'near-misses', name: 'Near Misses', nameHi: 'निकट चूक', nameTe: 'దగ్గరి తప్పిపోవడం', description: 'Incidents that could have resulted in injury or damage but did not.', descriptionHi: 'ऐसे घटनाक्रम जो चोट या नुकसान का कारण बन सकते थे लेकिन नहीं बने।', descriptionTe: 'గాయాలు లేదా నష్టం కలిగించగల సంఘటనలు కానీ అవి కాలేదు.' },
      { id: 'accidents', name: 'Accidents/Injuries', nameHi: 'दुर्घटनाएं/चोटें', nameTe: 'ప్రమాదాలు/గాయాలు', description: 'Report workplace accidents or injuries.', descriptionHi: 'कार्यस्थल पर दुर्घटनाओं या चोटों की रिपोर्ट करें।', descriptionTe: 'పని స్థలంలో ప్రమాదాలు లేదా గాయాలను నివేదించండి.' },
      { id: 'unsafe-conditions', name: 'Unsafe Conditions', nameHi: 'असुरक्षित स्थितियाँ', nameTe: 'అసురక్షిత పరిస్థితులు', description: 'Hazardous situations that could lead to accidents.', descriptionHi: 'ऐसी खतरनाक स्थितियाँ जो दुर्घटनाओं का कारण बन सकती हैं।', descriptionTe: 'ప్రమాదాలకు దారితీసే ప్రమాదకర పరిస్థితులు.' },
      { id: 'equipment-violations', name: 'Equipment Violations', nameHi: 'उपकरण उल्लंघन', nameTe: 'పరికరాల ఉల్లంఘనలు', description: 'Improper use or maintenance of safety equipment.', descriptionHi: 'सुरक्षा उपकरणों का अनुचित उपयोग या रखरखाव।', descriptionTe: 'భద్రతా పరికరాల అనుచిత ఉపయోగం లేదా నిర్వహణ.' },
      { id: 'protocol-violations', name: 'H&S Protocol Violations', nameHi: 'स्वास्थ्य और सुरक्षा प्रोटोकॉल उल्लंघन', nameTe: 'ఆరోగ్య మరియు భద్రతా ప్రోటోకాల్ ఉల్లంఘనలు', description: 'Failure to follow health and safety procedures.', descriptionHi: 'स्वास्थ्य और सुरक्षा प्रक्रियाओं का पालन न करना।', descriptionTe: 'ఆరోగ్య మరియు భద్రతా ప్రక్రియలను అనుసరించకపోవడం.' },
      { id: 'environmental', name: 'Environmental Hazards', nameHi: 'पर्यावरणीय खतरे', nameTe: 'పర్యావరణ ప్రమాదాలు', description: 'Situations that pose a risk to the environment.', descriptionHi: 'ऐसी स्थितियाँ जो पर्यावरण के लिए जोखिम पैदा करती हैं।', descriptionTe: 'పర్యావరణానికి ప్రమాదం కలిగించే పరిస్థితులు.' },
      { id: 'emergency-failures', name: 'Emergency Response Failures', nameHi: 'आपातकालीन प्रतिक्रिया विफलता', nameTe: 'అత్యవసర ప్రతిస్పందన వైఫల్యాలు', description: 'Inadequate response to emergencies or drills.', descriptionHi: 'आपात स्थितियों या ड्रिलों के प्रति अपर्याप्त प्रतिक्रिया।', descriptionTe: 'అత్యవసర పరిస్థితులకు లేదా డ్రిల్లులకు తగిన ప్రతిస్పందన లేకపోవడం.' },
      { id: 'safety-others', name: 'Safety Others', nameHi: 'Safety Others', nameTe: 'Safety Others', description:'Safety Others', descriptionHi:'Safety Others', descriptionTe:'Safety Others'}
    ],
  },
  {
    id: 'data-privacy',
    name: 'Data Privacy Violations',
    nameHi: 'डेटा गोपनीयता उल्लंघन',
    nameTe: 'డేటా గోప్యతా ఉల్లంఘనలు',
    description: 'Report unauthorized access or misuse of personal data',
    descriptionHi: 'व्यक्तिगत डेटा की अनधिकृत पहुंच या दुरुपयोग की रिपोर्ट करें',
    descriptionTe: 'వ్యక్తిగత డేటాకు అనధికార ప్రవేశం లేదా దుర్వినియోగాన్ని నివేదించండి',
    icon: 'lock',
    color: '#8b5cf6',
    subCategories: [
      { id: 'unauthorized-access', name: 'Unauthorized Access', nameHi: 'अनधिकृत पहुंच', nameTe: 'అనధికార ప్రవేశం', description: 'Accessing personal data without permission.', descriptionHi: 'अनुमति के बिना व्यक्तिगत डेटा तक पहुंच।', descriptionTe: 'అనుమతి లేకుండా వ్యక్తిగత డేటాకు ప్రవేశించడం.' },
      { id: 'breach', name: 'Data Breach/Leak', nameHi: 'डेटा उल्लंघन/लीक', nameTe: 'డేటా ఉల్లంఘన/లీక్', description: 'Exposure of sensitive personal information.', descriptionHi: 'संवेदनशील व्यक्तिगत जानकारी का खुलासा।', descriptionTe: 'సున్నితమైన వ్యక్తిగత సమాచారాన్ని ప్రదర్శించడం.' },
      { id: 'misuse', name: 'Misuse of Personal Info', nameHi: 'व्यक्तिगत जानकारी का दुरुपयोग', nameTe: 'వ్యక్తిగత సమాచారం దుర్వినియోగం', description: 'Using personal data for unauthorized purposes.', descriptionHi: 'अनधिकृत उद्देश्यों के लिए व्यक्तिगत डेटा का उपयोग।', descriptionTe: 'అనధికార ఉద్దేశ్యాల కోసం వ్యక్తిగత డేటాను ఉపయోగించడం.' },
      { id: 'inadequate-protection', name: 'Inadequate Data Protection', nameHi: 'अपर्याप्त डेटा सुरक्षा', nameTe: 'సరిపోని డేటా రక్షణ', description: 'Failure to safeguard personal information.', descriptionHi: 'व्यक्तिगत जानकारी की सुरक्षा में विफलता।', descriptionTe: 'వ్యక్తిగత సమాచారాన్ని రక్షించడంలో విఫలం.' },
      { id: 'policy-violations', name: 'Privacy Policy Violations', nameHi: 'गोपनीयता नीति उल्लंघन', nameTe: 'గోప్యతా విధానం ఉల్లంఘనలు', description: 'Not adhering to established privacy policies.', descriptionHi: 'स्थापित गोपनीयता नीतियों का पालन न करना।', descriptionTe: 'స్థాపించబడిన గోప్యతా విధానాలను పాటించకపోవడం.' },
      { id: 'unauthorized-sharing', name: 'Unauthorized Data Sharing', nameHi: 'अनधिकृत डेटा साझाकरण', nameTe: 'అనధికార డేటా భాగస్వామ్యం', description: 'Sharing personal data without consent.', descriptionHi: 'सहमति के बिना व्यक्तिगत डेटा साझा करना।', descriptionTe: 'సమ్మతి లేకుండా వ్యక్తిగత డేటాను పంచుకోవడం.' },
      { id: 'data-privacy-others', name: 'Data Privacy Others', nameHi: 'Data Privacy Others', nameTe: 'Data Privacy Others', description:'Data Privacy Others', descriptionHi:'Data Privacy Others', descriptionTe:'Data Privacy Others'}
    ],
  },
  {
    id: 'corruption',
    name: 'Corruption',
    nameHi: 'भ्रष्टाचार',
    nameTe: 'అవినీతి',
    description: 'Report bribery, conflicts of interest, or misuse of resources',
    descriptionHi: 'रिश्वतखोरी, हितों के टकराव, या संसाधनों के दुरुपयोग की रिपोर्ट करें',
    descriptionTe: 'లంచం, ఆసక్తుల సంఘర్షణ, లేదా వనరుల దుర్వినియోగాన్ని నివేదించండి',
    icon: 'alert-triangle',
    color: '#dc2626',
    subCategories: [
      { id: 'bribery-kickbacks', name: 'Bribery/Kickbacks', nameHi: 'रिश्वतखोरी/किकबैक', nameTe: 'లంచం/కిక్‌బ్యాక్స్', description: 'Offering or receiving bribes or kickbacks.', descriptionHi: 'रिश्वतखोरी या किकबैक की पेशकश या प्राप्त करना।', descriptionTe: 'లంచాలు లేదా కిక్‌బ్యాక్స్ ఆఫర్ చేయడం లేదా స్వీకరించడం.' },
      { id: 'conflict-of-interest', name: 'Conflict of Interest', nameHi: 'हितों का टकराव', nameTe: 'ఆసక్తుల సంఘర్షణ', description: 'Situations where personal interests conflict with professional duties.', descriptionHi: 'ऐसी स्थितियाँ जहाँ व्यक्तिगत हित पेशेवर कर्तव्यों के साथ टकराते हैं।', descriptionTe: 'వ్యక్తిగత ఆసక్తులు వృత్తిపరమైన కర్తవ్యాలతో విరుద్ధంగా ఉన్న పరిస్థితులు.' },
      { id: 'embezzlement-theft', name: 'Embezzlement/Theft', nameHi: 'गबन/चोरी', nameTe: 'అపహరణ/దొంగతనం', description: 'Misappropriation or theft of company resources.', descriptionHi: 'कंपनी संसाधनों का दुरुपयोग या चोरी।', descriptionTe: 'కంపెనీ వనరుల దుర్వినియోగం లేదా దొంగతనం.' },
      { id: 'fraudulent-reporting', name: 'Fraudulent Reporting', nameHi: 'धोखाधड़ी रिपोर्टिंग', nameTe: 'మోసపూరిత నివేదన', description: 'Falsifying reports or documents for personal gain.', descriptionHi: 'व्यक्तिगत लाभ के लिए रिपोर्टों या दस्तावेजों को झूठा बनाना।', descriptionTe: 'వ్యక్తిగత లాభం కోసం నివేదికలు లేదా డాక్యుమెంట్లను అబద్ధంగా చేయడం.' },
      { id: 'misuse-resources', name: 'Misuse of Resources', nameHi: 'संसाधनों का दुरुपयोग', nameTe: 'వనరుల దుర్వినియోగం', description: 'Using company resources for personal benefit.', descriptionHi: 'व्यक्तिगत लाभ के लिए कंपनी संसाधनों का उपयोग।', descriptionTe: 'వ్యక్తిగత లాభం కోసం కంపెనీ వనరులను ఉపయోగించడం.' },
      { id: 'nepotism', name: 'Nepotism/Favoritism', nameHi: 'भाई-भतीजावाद/पक्षपात', nameTe: 'నెపోటిజం/పక్షపాతం', description: 'Favoring relatives or friends in professional decisions.', descriptionHi: 'पेशेवर निर्णयों में रिश्तेदारों या दोस्तों को पक्षपात करना।', descriptionTe: 'వృత్తిపరమైన నిర్ణయాలలో బంధువులు లేదా మిత్రులను ప్రాధాన్యం ఇవ్వడం.' },
      { id: 'corruption-others', name: 'Corruption Others', nameHi: 'Corruption Others', nameTe: 'Corruption Others', description:'Corruption Others', descriptionHi:'Corruption Others', descriptionTe:'Corruption Others'}
    ],
  },
  {
    id: 'others',
    name: 'Others',
    nameHi: 'अन्य',
    nameTe: 'ఇతరులు',
    description: 'Report policy violations or any other ethical concerns',
    descriptionHi: 'नीति उल्लंघन या किसी अन्य नैतिक चिंताओं की रिपोर्ट करें',
    descriptionTe: 'విధానం ఉల్లంఘన లేదా ఇతర నైతిక సమస్యలను నివేదించండి',
    icon: 'more-horizontal',
    color: '#6b7280',
    subCategories: [
      { id: 'substance-abuse', name: 'Substance Abuse', nameHi: 'मादक द्रव्यों का सेवन', nameTe: 'మాదకద్రవ్య దుర్వినియోగం', description: 'Use of illegal drugs or alcohol in the workplace.', descriptionHi: 'कार्यस्थल में अवैध ड्रग्स या शराब का उपयोग।', descriptionTe: 'పని స్థలంలో అక్రమ మాదకద్రవ్యాలు లేదా మద్యం వినియోగం.' },
      { id: 'policy-violations', name: 'Policy Violations', nameHi: 'नीति उल्लंघन', nameTe: 'విధానం ఉల్లంఘనలు', description: 'Not adhering to company policies or procedures.', descriptionHi: 'कंपनी की नीतियों या प्रक्रियाओं का पालन न करना।', descriptionTe: 'కంపెనీ విధానాలు లేదా ప్రక్రియలను పాటించకపోవడం.' },
      { id: 'misrepresentation', name: 'Misrepresentation', nameHi: 'गलत प्रस्तुति', nameTe: 'తప్పుగా ప్రాతినిధ్యం', description: 'Providing false or misleading information.', descriptionHi: 'झूठी या भ्रामक जानकारी प्रदान करना।', descriptionTe: 'అబద్ధమైన లేదా మోసపూరిత సమాచారం అందించడం.' },
      { id: 'ip-theft', name: 'Intellectual Property Theft', nameHi: 'बौद्धिक संपदा की चोरी', nameTe: 'మేధో సంపత్తి దొంగతనం', description: 'Unauthorized use or theft of intellectual property.', descriptionHi: 'बौद्धिक संपदा का अनधिकृत उपयोग या चोरी।', descriptionTe: 'మేధో సంపత్తి యొక్క అనధికార ఉపయోగం లేదా దొంగతనం.' },
      { id: 'time-theft', name: 'Time Theft/Attendance Fraud', nameHi: 'समय चोरी/उपस्थिति धोखाधड़ी', nameTe: 'సమయ దొంగతనం/హాజరు మోసం', description: 'Falsifying time records or attendance.', descriptionHi: 'समय रिकॉर्ड या उपस्थिति को झूठा बनाना।', descriptionTe: 'సమయ రికార్డులు లేదా హాజరును అబద్ధంగా చేయడం.' },
      { id: 'unprofessional', name: 'Unprofessional Conduct', nameHi: 'अव्यावसायिक आचरण', nameTe: 'వృత్తిపరమైన ప్రవర్తన కాదు', description: 'Behavior that does not meet professional standards.', descriptionHi: 'ऐसा व्यवहार जो पेशेवर मानकों को पूरा नहीं करता।', descriptionTe: 'వృత్తిపరమైన ప్రమాణాలను తీరని ప్రవర్తన.' },
      { id: 'others-others', name: 'Others', nameHi: 'Others', nameTe: 'Others', description:'Others', descriptionHi:'Others', descriptionTe:'Others'}
    ],
  },
];
