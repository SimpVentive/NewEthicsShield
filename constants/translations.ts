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
    sNo: string;
    clickToView: string;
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
    notTakenUp: string;
    underInvestigation: string;
  };
  languages: {
    english: string;
    hindi: string;
    telugu: string;
  };
  success: {
    title: string;
    subtitle: string;
    referenceLabel: string;
    nextSteps: {
      title: string;
      step1: string;
      step2: string;
      step3: string;
      step4: string;
    };
    timeline: {
      title: string;
      acknowledgment: string;
      investigation: string;
      updates: string;
    };
    contact: {
      title: string;
      email: string;
      phone: string;
      portal: string;
    };
    preferences: {
      title: string;
      emailLabel: string;
      smsLabel: string;
      saved: string;
    };
    mailbox: {
      title: string;
      placeholder: string;
      send: string;
      noMessages: string;
    };
    downloadSummary: string;
    trackStatus: string;
    backToDashboard: string;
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
      sNo: 'S.No',
      clickToView: 'Click to view details',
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
      notTakenUp: 'Not Taken Up',
      underInvestigation: 'Under Investigation',
    },
    languages: {
      english: 'English',
      hindi: 'हिंदी',
      telugu: 'తెలుగు',
    },
    success: {
      title: 'Report Submitted Successfully',
      subtitle: 'Thank you for your courage in reporting. Your complaint has been securely received.',
      referenceLabel: 'Your Complaint Reference',
      nextSteps: {
        title: 'What Happens Next',
        step1: 'Your report will be reviewed by our ethics team within 24-48 hours',
        step2: 'An investigator will be assigned to your case',
        step3: 'You will receive updates via your preferred communication channel',
        step4: 'All information will be handled with strict confidentiality',
      },
      timeline: {
        title: 'Expected Timeline',
        acknowledgment: 'Acknowledgment: Within 48 hours',
        investigation: 'Investigation: 7-14 business days',
        updates: 'Regular updates every 3-5 business days',
      },
      contact: {
        title: 'Contact Information',
        email: 'ethics@aparna.com',
        phone: '+91 40 1234 5678',
        portal: 'Track your report status anytime',
      },
      preferences: {
        title: 'Notification Preferences',
        emailLabel: 'Receive email updates',
        smsLabel: 'Receive SMS updates',
        saved: 'Preferences saved',
      },
      mailbox: {
        title: 'Secure Mailbox',
        placeholder: 'Type your message here...',
        send: 'Send Message',
        noMessages: 'No messages yet. You can send a message to the investigation team here.',
      },
      downloadSummary: 'Download Report Summary',
      trackStatus: 'Track Status',
      backToDashboard: 'Back to Dashboard',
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
      sNo: 'क्र.सं.',
      clickToView: 'विवरण देखने के लिए क्लिक करें',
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
      notTakenUp: 'नहीं लिया गया',
      underInvestigation: 'जांच के तहत',
    },
    languages: {
      english: 'English',
      hindi: 'हिंदी',
      telugu: 'తెలుగు',
    },
    success: {
      title: 'रिपोर्ट सफलतापूर्वक सबमिट की गई',
      subtitle: 'रिपोर्ट करने के लिए आपके साहस के लिए धन्यवाद। आपकी शिकायत सुरक्षित रूप से प्राप्त हो गई है।',
      referenceLabel: 'आपका शिकायत संदर्भ',
      nextSteps: {
        title: 'आगे क्या होगा',
        step1: 'आपकी रिपोर्ट 24-48 घंटों के भीतर हमारी नैतिकता टीम द्वारा समीक्षा की जाएगी',
        step2: 'आपके मामले को एक जांचकर्ता सौंपा जाएगा',
        step3: 'आपको अपने पसंदीदा संचार चैनल के माध्यम से अपडेट प्राप्त होंगे',
        step4: 'सभी जानकारी को सख्त गोपनीयता के साथ संभाला जाएगा',
      },
      timeline: {
        title: 'अपेक्षित समयरेखा',
        acknowledgment: 'पावती: 48 घंटों के भीतर',
        investigation: 'जांच: 7-14 व्यावसायिक दिन',
        updates: 'हर 3-5 व्यावसायिक दिनों में नियमित अपडेट',
      },
      contact: {
        title: 'संपर्क जानकारी',
        email: 'ethics@aparna.com',
        phone: '+91 40 1234 5678',
        portal: 'अपनी रिपोर्ट स्थिति को किसी भी समय ट्रैक करें',
      },
      preferences: {
        title: 'अधिसूचना प्राथमिकताएं',
        emailLabel: 'ईमेल अपडेट प्राप्त करें',
        smsLabel: 'एसएमएस अपडेट प्राप्त करें',
        saved: 'प्राथमिकताएं सहेजी गईं',
      },
      mailbox: {
        title: 'सुरक्षित मेलबॉक्स',
        placeholder: 'यहां अपना संदेश टाइप करें...',
        send: 'संदेश भेजें',
        noMessages: 'अभी तक कोई संदेश नहीं। आप यहां जांच टीम को संदेश भेज सकते हैं।',
      },
      downloadSummary: 'रिपोर्ट सारांश डाउनलोड करें',
      trackStatus: 'स्थिति ट्रैक करें',
      backToDashboard: 'डैशबोर्ड पर वापस जाएं',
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
      sNo: 'స.నం.',
      clickToView: 'వివరాలు చూడటానికి క్లిక్ చేయండి',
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
      notTakenUp: 'తీసుకోబడలేదు',
      underInvestigation: 'విచారణలో',
    },
    languages: {
      english: 'English',
      hindi: 'हिंदी',
      telugu: 'తెలుగు',
    },
    success: {
      title: 'నివేదిక విజయవంతంగా సమర్పించబడింది',
      subtitle: 'నివేదించే సాహసం కోసం धన्यवाద. మీ ఫిర్యాదు సురక్షితంగా స్వీకరించబడింది.',
      referenceLabel: 'మీ ఫిర్యాదు సూచన',
      nextSteps: {
        title: 'తరువాత ఏమి జరుగుతుంది',
        step1: 'మీ నివేదిక 24-48 గంటల్లో మా నైతిక బృందం చేత సమీక్షించబడుతుంది',
        step2: 'మీ కేసుకు ఒక పరిశోధకుడు కేటాయించబడతారు',
        step3: 'మీ ఇష్టమైన కమ్యూనికేషన్ ఛానెల్ ద్వారా మీకు నవీకరణలు అందుతాయి',
        step4: 'అన్ని సమాచారం కఠిన గోప్యతతో నిర్వహించబడుతుంది',
      },
      timeline: {
        title: 'ఆశించిన కాల వ్యవధి',
        acknowledgment: 'అంగీకారం: 48 గంటల్లో',
        investigation: 'విచారణ: 7-14 వ్యాపార దినాలు',
        updates: 'ప్రతి 3-5 వ్యాపార దినాల్లో క్రమం తప్పకుండా నవీకరణలు',
      },
      contact: {
        title: 'సంప్రదింపు సమాచారం',
        email: 'ethics@aparna.com',
        phone: '+91 40 1234 5678',
        portal: 'మీ నివేదిక స్థితిని ఎప్పుడైనా ట్రాక్ చేయండి',
      },
      preferences: {
        title: 'నోటిఫికేషన్ ప్రాధాన్యతలు',
        emailLabel: 'ఇమెయిల్ నవీకరణలను స్వీకరించండి',
        smsLabel: 'SMS నవీకరణలను స్వీకరించండి',
        saved: 'ప్రాధాన్యతలు సేవ్ చేయబడ్డాయి',
      },
      mailbox: {
        title: 'సురక్షిత మెయిల్‌బాక్స్',
        placeholder: 'ఇక్కడ మీ సందేశాన్ని టైప్ చేయండి...',
        send: 'సందేశం పంపండి',
        noMessages: 'ఇంకా సందేశాలు లేవు. మీరు ఇక్కడ విచారణ బృందానికి సందేశం పంపవచ్చు.',
      },
      downloadSummary: 'నివేదిక సారాంశం డౌన్‌లోడ్ చేయండి',
      trackStatus: 'స్థితిని ట్రాక్ చేయండి',
      backToDashboard: 'డాష్‌బోర్డ్‌కు తిరిగి వెళ్ళండి',
    },
  },
};
