export interface SubCategory {
  id: string;
  name: string;
  nameHi: string;
  nameTe: string;
}

export interface Category {
  id: string;
  name: string;
  nameHi: string;
  nameTe: string;
  description: string;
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
    description: 'Report financial fraud, embezzlement, or bribery',
    icon: '₹',
    color: '#10b981',
    subCategories: [
      { id: 'fraud', name: 'Fraud', nameHi: 'धोखाधड़ी', nameTe: 'మోసం' },
      { id: 'embezzlement', name: 'Embezzlement', nameHi: 'गबन', nameTe: 'అపహరణ' },
      { id: 'bribery', name: 'Bribery', nameHi: 'रिश्वतखोरी', nameTe: 'లంచం' },
      { id: 'money-laundering', name: 'Money Laundering', nameHi: 'मनी लॉन्ड्रिंग', nameTe: 'మనీ లాండరింగ్' },
    ],
  },
  {
    id: 'harassment',
    name: 'Harassment/Discrimination',
    nameHi: 'उत्पीड़न/भेदभाव',
    nameTe: 'వేధింపు/వివక్ష',
    description: 'Report any form of workplace harassment or discrimination',
    icon: 'users',
    color: '#ef4444',
    subCategories: [
      { id: 'verbal-written', name: 'Verbal/Written Harassment', nameHi: 'मौखिक/लिखित उत्पीड़न', nameTe: 'మౌఖిక/వ్రాతపూర్వక వేధింపు' },
      { id: 'sexual', name: 'Sexual Harassment', nameHi: 'यौन उत्पीड़न', nameTe: 'లైంగిక వేధింపు' },
      { id: 'bullying', name: 'Bullying/Intimidation', nameHi: 'धमकाना/धमकी', nameTe: 'బెదిరింపు' },
      { id: 'discrimination-race', name: 'Discrimination (Race)', nameHi: 'भेदभाव (नस्ल)', nameTe: 'వివక్ష (జాతి)' },
      { id: 'discrimination-gender', name: 'Discrimination (Gender)', nameHi: 'भेदभाव (लिंग)', nameTe: 'వివక్ష (లింగం)' },
      { id: 'discrimination-religion', name: 'Discrimination (Religion)', nameHi: 'भेदभाव (धर्म)', nameTe: 'వివక్ష (మతం)' },
      { id: 'cyberbullying', name: 'Cyberbullying/Online Harassment', nameHi: 'साइबर धमकी/ऑनलाइन उत्पीड़न', nameTe: 'సైబర్ బెదిరింపు/ఆన్‌లైన్ వేధింపు' },
      { id: 'retaliation', name: 'Retaliation', nameHi: 'प्रतिशोध', nameTe: 'ప్రతీకారం' },
    ],
  },
  {
    id: 'safety',
    name: 'Safety Violations',
    nameHi: 'सुरक्षा उल्लंघन',
    nameTe: 'భద్రతా ఉల్లంఘనలు',
    description: 'Report unsafe conditions or health & safety violations',
    icon: 'shield-alert',
    color: '#f59e0b',
    subCategories: [
      { id: 'near-misses', name: 'Near Misses', nameHi: 'निकट चूक', nameTe: 'దగ్గరి తప్పిపోవడం' },
      { id: 'accidents', name: 'Accidents/Injuries', nameHi: 'दुर्घटनाएं/चोटें', nameTe: 'ప్రమాదాలు/గాయాలు' },
      { id: 'unsafe-conditions', name: 'Unsafe Conditions', nameHi: 'असुरक्षित स्थितियाँ', nameTe: 'అసురక్షిత పరిస్థితులు' },
      { id: 'equipment-violations', name: 'Equipment Violations', nameHi: 'उपकरण उल्लंघन', nameTe: 'పరికరాల ఉల్లంఘనలు' },
      { id: 'protocol-violations', name: 'H&S Protocol Violations', nameHi: 'स्वास्थ्य और सुरक्षा प्रोटोकॉल उल्लंघन', nameTe: 'ఆరోగ్య మరియు భద్రతా ప్రోటోకాల్ ఉల్లంఘనలు' },
      { id: 'environmental', name: 'Environmental Hazards', nameHi: 'पर्यावरणीय खतरे', nameTe: 'పర్యావరణ ప్రమాదాలు' },
      { id: 'emergency-failures', name: 'Emergency Response Failures', nameHi: 'आपातकालीन प्रतिक्रिया विफलता', nameTe: 'అత్యవసర ప్రతిస్పందన వైఫల్యాలు' },
    ],
  },
  {
    id: 'data-privacy',
    name: 'Data Privacy Violations',
    nameHi: 'डेटा गोपनीयता उल्लंघन',
    nameTe: 'డేటా గోప్యతా ఉల్లంఘనలు',
    description: 'Report unauthorized access or misuse of personal data',
    icon: 'lock',
    color: '#8b5cf6',
    subCategories: [
      { id: 'unauthorized-access', name: 'Unauthorized Access', nameHi: 'अनधिकृत पहुंच', nameTe: 'అనధికార ప్రవేశం' },
      { id: 'breach', name: 'Data Breach/Leak', nameHi: 'डेटा उल्लंघन/लीक', nameTe: 'డేటా ఉల్లంఘన/లీక్' },
      { id: 'misuse', name: 'Misuse of Personal Info', nameHi: 'व्यक्तिगत जानकारी का दुरुपयोग', nameTe: 'వ్యక్తిగత సమాచారం దుర్వినియోగం' },
      { id: 'inadequate-protection', name: 'Inadequate Data Protection', nameHi: 'अपर्याप्त डेटा सुरक्षा', nameTe: 'సరిపోని డేటా రక్షణ' },
      { id: 'policy-violations', name: 'Privacy Policy Violations', nameHi: 'गोपनीयता नीति उल्लंघन', nameTe: 'గోప్యతా విధానం ఉల్లంఘనలు' },
      { id: 'unauthorized-sharing', name: 'Unauthorized Data Sharing', nameHi: 'अनधिकृत डेटा साझाकरण', nameTe: 'అనధికార డేటా భాగస్వామ్యం' },
    ],
  },
  {
    id: 'corruption',
    name: 'Corruption',
    nameHi: 'भ्रष्टाचार',
    nameTe: 'అవినీతి',
    description: 'Report bribery, conflicts of interest, or misuse of resources',
    icon: 'alert-triangle',
    color: '#dc2626',
    subCategories: [
      { id: 'bribery-kickbacks', name: 'Bribery/Kickbacks', nameHi: 'रिश्वतखोरी/किकबैक', nameTe: 'లంచం/కిక్‌బ్యాక్స్' },
      { id: 'conflict-of-interest', name: 'Conflict of Interest', nameHi: 'हितों का टकराव', nameTe: 'ఆసక్తుల సంఘర్షణ' },
      { id: 'embezzlement-theft', name: 'Embezzlement/Theft', nameHi: 'गबन/चोरी', nameTe: 'అపహరణ/దొంగతనం' },
      { id: 'fraudulent-reporting', name: 'Fraudulent Reporting', nameHi: 'धोखाधड़ी रिपोर्टिंग', nameTe: 'మోసపూరిత నివేదన' },
      { id: 'misuse-resources', name: 'Misuse of Resources', nameHi: 'संसाधनों का दुरुपयोग', nameTe: 'వనరుల దుర్వినియోగం' },
      { id: 'nepotism', name: 'Nepotism/Favoritism', nameHi: 'भाई-भतीजावाद/पक्षपात', nameTe: 'నెపోటిజం/పక్షపాతం' },
    ],
  },
  {
    id: 'others',
    name: 'Others',
    nameHi: 'अन्य',
    nameTe: 'ఇతరులు',
    description: 'Report policy violations or any other ethical concerns',
    icon: 'more-horizontal',
    color: '#6b7280',
    subCategories: [
      { id: 'substance-abuse', name: 'Substance Abuse', nameHi: 'मादक द्रव्यों का सेवन', nameTe: 'మాదకద్రవ్య దుర్వినియోగం' },
      { id: 'policy-violations', name: 'Policy Violations', nameHi: 'नीति उल्लंघन', nameTe: 'విధానం ఉల్లంఘనలు' },
      { id: 'misrepresentation', name: 'Misrepresentation', nameHi: 'गलत प्रस्तुति', nameTe: 'తప్పుగా ప్రాతినిధ్యం' },
      { id: 'ip-theft', name: 'Intellectual Property Theft', nameHi: 'बौद्धिक संपदा की चोरी', nameTe: 'మేధో సంపత్తి దొంగతనం' },
      { id: 'time-theft', name: 'Time Theft/Attendance Fraud', nameHi: 'समय चोरी/उपस्थिति धोखाधड़ी', nameTe: 'సమయ దొంగతనం/హాజరు మోసం' },
      { id: 'unprofessional', name: 'Unprofessional Conduct', nameHi: 'अव्यावसायिक आचरण', nameTe: 'వృత్తిపరమైన ప్రవర్తన కాదు' },
    ],
  },
];
