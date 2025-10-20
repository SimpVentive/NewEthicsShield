export type Language = 'en' | 'hi' | 'te';

export interface Translations {
  welcome: {
    title: string;
    subtitle: string;
  };
  important: {
    title: string;
    message: string;
    note: string;
    attachments: string;
  };
  expectations: {
    title: string;
    confidential: string;
    anonymous: string;
    investigation: string;
    updates: string;
  };
  actions: {
    proceed: string;
    back: string;
    continue: string;
    submit: string;
    save: string;
  };
  tabs: {
    dashboard: string;
    report: string;
    learning: string;
    certification: string;
    logout: string;
  };
  dashboard: {
    title: string;
    complaints: string;
    noComplaints: string;
    viewDetails: string;
  };
  report: {
    title: string;
    continueToReport: string;
    selectCategory: string;
    selectSubCategory: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
  };
  complaint: {
    date: string;
    type: string;
    evidence: string;
    status: string;
    pending: string;
    investigating: string;
    resolved: string;
    closed: string;
  };
  languages: {
    english: string;
    hindi: string;
    telugu: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    welcome: {
      title: 'Welcome to EthicsShield',
      subtitle: 'Your Voice Matters in Maintaining Ethical Standards in This Organization',
    },
    important: {
      title: 'Important Message',
      message:
        'Reporting unethical practices is a critical matter, and at Aparna, we take this very seriously. To ensure such issues are addressed at their root, it is essential that we have all relevant details.\n\nWhile it may not always be possible to have evidence in all instances, we kindly request you to provide as much information as possible to enable quick and appropriate action on the person(s) involved.',
      note: 'NOTE: Attachments',
      attachments:
        'You can attach relevant documents, images, or other evidence to support your report.',
    },
    expectations: {
      title: 'What You Can Expect from Reporting',
      confidential: 'Confidential handling of your report',
      anonymous: 'Anonymous reporting options',
      investigation: 'Prompt investigation',
      updates: 'Regular updates on your concern',
    },
    actions: {
      proceed: 'PROCEED TO REPORT',
      back: 'Back',
      continue: 'Continue',
      submit: 'Submit',
      save: 'Save',
    },
    tabs: {
      dashboard: 'Dashboard',
      report: 'Report',
      learning: 'Learning',
      certification: 'Certification',
      logout: 'Logout',
    },
    dashboard: {
      title: 'My Complaints',
      complaints: 'Complaints',
      noComplaints: 'No complaints filed yet',
      viewDetails: 'View Details',
    },
    report: {
      title: 'File a Report',
      continueToReport: 'Continue to Report',
      selectCategory: 'Select Complaint Category',
      selectSubCategory: 'Select Sub-Category',
      step1: 'Type',
      step2: 'Details',
      step3: 'People',
      step4: 'Evidence',
      step5: 'Review',
    },
    complaint: {
      date: 'Date',
      type: 'Type',
      evidence: 'Evidence',
      status: 'Status',
      pending: 'Pending',
      investigating: 'Investigating',
      resolved: 'Resolved',
      closed: 'Closed',
    },
    languages: {
      english: 'English',
      hindi: 'हिंदी',
      telugu: 'తెలుగు',
    },
  },
  hi: {
    welcome: {
      title: 'एथिक्सशील्ड में आपका स्वागत है',
      subtitle: 'इस संगठन में नैतिक मानकों को बनाए रखने में आपकी आवाज़ मायने रखती है',
    },
    important: {
      title: 'महत्वपूर्ण संदेश',
      message:
        'अनैतिक प्रथाओं की रिपोर्ट करना एक महत्वपूर्ण मामला है, और अपर्णा में हम इसे बहुत गंभीरता से लेते हैं। यह सुनिश्चित करने के लिए कि ऐसे मुद्दों को उनकी जड़ से संबोधित किया जाए, यह आवश्यक है कि हमारे पास सभी प्रासंगिक विवरण हों।\n\nहालांकि हर मामले में सबूत होना हमेशा संभव नहीं हो सकता, हम आपसे अनुरोध करते हैं कि संबंधित व्यक्ति/व्यक्तियों के खिलाफ त्वरित और उचित कार्रवाई सक्षम करने के लिए यथासंभव अधिक से अधिक जानकारी प्रदान करें।',
      note: 'नोट: संलग्नक',
      attachments:
        'आप अपनी रिपोर्ट का समर्थन करने के लिए प्रासंगिक दस्तावेज़, छवियां या अन्य साक्ष्य संलग्न कर सकते हैं।',
    },
    expectations: {
      title: 'रिपोर्टिंग से आप क्या उम्मीद कर सकते हैं',
      confidential: 'आपकी रिपोर्ट की गोपनीय प्रबंधन',
      anonymous: 'गुमनाम रिपोर्टिंग विकल्प',
      investigation: 'त्वरित जांच',
      updates: 'आपकी चिंता पर नियमित अपडेट',
    },
    actions: {
      proceed: 'रिपोर्ट करने के लिए आगे बढ़ें',
      back: 'वापस',
      continue: 'जारी रखें',
      submit: 'सबमिट करें',
      save: 'सेव करें',
    },
    tabs: {
      dashboard: 'डैशबोर्ड',
      report: 'रिपोर्ट',
      learning: 'सीखना',
      certification: 'प्रमाणीकरण',
      logout: 'लॉगआउट',
    },
    dashboard: {
      title: 'मेरी शिकायतें',
      complaints: 'शिकायतें',
      noComplaints: 'अभी तक कोई शिकायत दर्ज नहीं',
      viewDetails: 'विवरण देखें',
    },
    report: {
      title: 'रिपोर्ट दर्ज करें',
      continueToReport: 'रिपोर्ट करने के लिए जारी रखें',
      selectCategory: 'शिकायत श्रेणी चुनें',
      selectSubCategory: 'उप-श्रेणी चुनें',
      step1: 'प्रकार',
      step2: 'विवरण',
      step3: 'लोग',
      step4: 'सबूत',
      step5: 'समीक्षा',
    },
    complaint: {
      date: 'तारीख',
      type: 'प्रकार',
      evidence: 'सबूत',
      status: 'स्थिति',
      pending: 'लंबित',
      investigating: 'जांच में',
      resolved: 'हल',
      closed: 'बंद',
    },
    languages: {
      english: 'English',
      hindi: 'हिंदी',
      telugu: 'తెలుగు',
    },
  },
  te: {
    welcome: {
      title: 'ఎథిక్స్‌షీల్డ్‌కు స్వాగతం',
      subtitle: 'ఈ సంస్థలో నైతిక ప్రమాణాలను కొనసాగించడంలో మీ స్వరానికి విలువ ఉంది',
    },
    important: {
      title: 'ముఖ్యమైన సందేశం',
      message:
        'అనైతిక పద్ధతులను నివేదించడం చాలా ముఖ్యమైన విషయం, మరియు అపర్ణా వద్ద మేము దీనిని చాలా తీవ్రంగా పరిగణిస్తాము. అటువంటి సమస్యలను వాటి మూలం వద్ద పరిష్కరించడానికి, మాకు అన్ని సంబంధిత వివరాలు ఉండటం అవసరం.\n\nఅన్ని సందర్భాల్లో సాక్ష్యం ఉండకపోవచ్చు, కానీ సంబంధిత వ్యక్తి/వ్యక్తులపై త్వరిత మరియు తగిన చర్య తీసుకోవడానికి మీరు వీలైనంత ఎక్కువ సమాచారం అందించమని మేము మిమ్మల్ని కోరుతున్నాము.',
      note: 'గమనిక: జోడింపులు',
      attachments:
        'మీరు మీ నివేదికకు మద్దతుగా సంబంధిత పత్రాలు, చిత్రాలు లేదా ఇతర సాక్ష్యాలను జతచేయవచ్చు.',
    },
    expectations: {
      title: 'రిపోర్టింగ్ నుండి మీరు ఏమి ఆశించవచ్చు',
      confidential: 'మీ నివేదిక యొక్క గోప్య నిర్వహణ',
      anonymous: 'అనామక రిపోర్టింగ్ ఎంపికలు',
      investigation: 'త్వరిత విచారణ',
      updates: 'మీ ఆందోళనపై క్రమం తప్పకుండా నవీకరణలు',
    },
    actions: {
      proceed: 'నివేదించడానికి కొనసాగండి',
      back: 'వెనుకకు',
      continue: 'కొనసాగించండి',
      submit: 'సమర్పించండి',
      save: 'సేవ్ చేయండి',
    },
    tabs: {
      dashboard: 'డాష్‌బోర్డ్',
      report: 'నివేదిక',
      learning: 'నేర్చుకోవడం',
      certification: 'ధృవీకరణ',
      logout: 'లాగ్అవుట్',
    },
    dashboard: {
      title: 'నా ఫిర్యాదులు',
      complaints: 'ఫిర్యాదులు',
      noComplaints: 'ఇంకా ఫిర్యాదులు దాఖలు కాలేదు',
      viewDetails: 'వివరాలు చూడండి',
    },
    report: {
      title: 'నివేదిక దాఖలు చేయండి',
      continueToReport: 'నివేదించడానికి కొనసాగండి',
      selectCategory: 'ఫిర్యాదు వర్గాన్ని ఎంచుకోండి',
      selectSubCategory: 'ఉప-వర్గాన్ని ఎంచుకోండి',
      step1: 'రకం',
      step2: 'వివరాలు',
      step3: 'వ్యక్తులు',
      step4: 'సాక్ష్యం',
      step5: 'సమీక్ష',
    },
    complaint: {
      date: 'తేదీ',
      type: 'రకం',
      evidence: 'సాక్ష్యం',
      status: 'స్థితి',
      pending: 'పెండింగ్',
      investigating: 'విచారణలో',
      resolved: 'పరిష్కరించబడింది',
      closed: 'మూసివేయబడింది',
    },
    languages: {
      english: 'English',
      hindi: 'हिंदी',
      telugu: 'తెలుగు',
    },
  },
};
