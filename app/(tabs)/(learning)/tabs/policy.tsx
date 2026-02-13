import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Download, Clock } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

interface PolicyTabProps {
  trainingType: 'posh' | 'safety' | 'code_of_conduct' | 'gifts_hospitality';
}

export default function PolicyTab({ trainingType }: PolicyTabProps) {
  const { theme } = useTheme();
  const [selectedVersion, setSelectedVersion] = useState<string>('current');

  const backendPolicyType = (trainingType === 'gifts_hospitality') ? 'posh' : trainingType;
  const policyQuery = trpc.learning.getPolicy.useQuery({ trainingType: backendPolicyType, version: selectedVersion }, { enabled: trainingType !== 'gifts_hospitality' });

  const safetyPolicyContent = `# Workplace Safety Policy

## Purpose

This Workplace Safety Policy establishes comprehensive guidelines to ensure a safe and healthy work environment for all employees, contractors, and visitors at our facilities.

## Core Safety Principles

### 1. Zero Harm
- We are committed to preventing all accidents and injuries
- Every incident is preventable
- Safety is everyone's responsibility
- Stop work authority - anyone can stop unsafe work

### 2. Risk Management
- Identify hazards before starting work
- Assess and control risks
- Use proper personal protective equipment (PPE)
- Follow all safety procedures and protocols

## Safety Categories and Requirements

### Fall Protection
- Use guardrails, safety nets, or personal fall arrest systems when working at heights above 6 feet
- Inspect fall protection equipment before each use
- Anchor points must support 5,000 lbs per person
- Training required annually

### Hazard Communication (HazCom)
- All chemicals must be properly labeled
- Safety Data Sheets (SDS) available for all chemicals
- Workers trained on chemical hazards
- Use appropriate PPE when handling hazardous materials

### Electrical Safety
- Only qualified electricians perform electrical work
- Lockout/Tagout (LOTO) before servicing equipment
- Maintain proper clearances from power lines
- Ground fault circuit interrupters (GFCIs) required

### Machine Guarding & LOTO
- All moving parts must be guarded
- Follow LOTO procedures before maintenance
- De-energize, isolate, and verify zero energy
- Personal locks - never remove someone else's lock

### Personal Protective Equipment (PPE)
- Hard hats in designated areas
- Safety glasses with side shields
- Steel-toed boots
- Hearing protection in high-noise areas (>85 dB)
- Respirators when required (fit testing mandatory)
- High-visibility clothing in traffic areas

### Fire Safety
- Know location of fire extinguishers and exits
- Report fire hazards immediately
- Participate in fire drills
- Hot work permits required for welding/cutting
- Keep fire exits and extinguishers accessible

### Emergency Preparedness
- Emergency evacuation routes posted
- Assembly points identified
- Emergency contacts available
- First aid kits and AEDs accessible
- Emergency response team trained

## Reporting Requirements

### Incident Reporting
- Report all injuries immediately, no matter how minor
- Near-miss incidents must be reported within 24 hours
- Use EthicsShield platform for safety concerns
- Management investigates all incidents

### Hazard Identification
- Conduct daily safety inspections
- Report unsafe conditions immediately
- Participate in safety audits
- Suggest safety improvements

## Training Requirements

All employees must complete:
- General safety orientation
- Job-specific safety training
- Annual refresher training
- Training after incidents or procedure changes
- Certification for specialized equipment

## Enforcement

### Violations
Safety violations may result in:
- Verbal warning
- Written warning
- Suspension
- Termination
- Legal action (for willful violations)

### Responsibilities

**Management:**
- Provide safe work environment
- Supply necessary PPE
- Conduct safety training
- Investigate incidents
- Enforce safety policies

**Supervisors:**
- Conduct daily safety briefings
- Ensure workers follow procedures
- Correct unsafe conditions
- Recognize safe behavior

**Employees:**
- Follow all safety rules
- Use required PPE
- Report hazards
- Participate in training
- Look out for coworkers

---

**Version:** 2.0  
**Effective Date:** January 1, 2025  
**Last Updated:** January 1, 2025  
**Next Review:** June 1, 2025  

For safety concerns, use the EthicsShield platform or contact safety@aparna.com`;

  const dummyPolicyContent = `# Aparna Ethics Shield - Code of Conduct

## Introduction

At Aparna Enterprises, we are committed to maintaining the highest standards of ethical conduct in all our business operations. This Ethics Policy outlines the principles and standards that guide our behavior and decision-making processes.

## Core Values

### 1. Integrity
We conduct our business with honesty, transparency, and fairness. Every employee is expected to:
- Act with integrity in all business dealings
- Avoid conflicts of interest
- Report any ethical concerns promptly

### 2. Respect
We treat all individuals with dignity and respect:
- Zero tolerance for harassment or discrimination
- Respect for diversity and inclusion
- Professional conduct at all times

### 3. Accountability
We take responsibility for our actions:
- Own up to mistakes
- Learn from failures
- Continuous improvement

## Workplace Conduct

### Harassment and Discrimination
Aparna Enterprises strictly prohibits:
- Sexual harassment
- Discrimination based on race, gender, religion, age, or disability
- Bullying or intimidation
- Retaliation against whistleblowers

### Safety First
- Follow all health and safety protocols
- Report unsafe conditions immediately
- Use protective equipment as required
- Participate in safety training

## Financial Integrity

### Anti-Corruption
We maintain zero tolerance for:
- Bribery and kickbacks
- Embezzlement
- Fraudulent financial reporting
- Misuse of company resources

### Conflicts of Interest
Employees must:
- Disclose potential conflicts
- Avoid personal gain at company expense
- Maintain objectivity in business decisions

## Data Protection and Privacy

### Confidentiality
- Protect sensitive company information
- Respect customer privacy
- Follow data protection regulations
- Use information only for legitimate business purposes

### Information Security
- Use strong passwords
- Report security breaches immediately
- Don't share credentials
- Follow IT security policies

## Reporting Mechanisms

### EthicsShield Platform
- Anonymous reporting available
- Confidential investigation process
- No retaliation policy
- Regular updates on complaint status

### What to Report
- Violations of this policy
- Illegal activities
- Safety concerns
- Unethical behavior

## Consequences

Violations of this ethics policy may result in:
- Verbal or written warnings
- Mandatory training
- Suspension
- Termination of employment
- Legal action (where applicable)

## Training and Awareness

All employees must:
- Complete annual ethics training
- Pass the ethics certification quiz
- Stay updated on policy changes
- Report concerns promptly

## Leadership Commitment

Our leadership team is committed to:
- Leading by example
- Fostering an ethical culture
- Supporting whistleblowers
- Continuous policy improvement

## Policy Updates

This policy is reviewed annually and updated as needed. All employees will be notified of changes and required to acknowledge the updated policy.

---

**Version:** 1.0  
**Effective Date:** January 1, 2025  
**Last Updated:** January 1, 2025  
**Next Review:** January 1, 2026  

For questions or concerns, contact the Ethics Committee at ethics@aparna.com or use the EthicsShield platform.`;

  const giftsHospitalityContent = `# APARNA CONSTRUCTIONS AND ESTATES PVT. LTD.

## GIFTS & BUSINESS HOSPITALITY POLICY

---

**Policy Title:** Gifts & Business Hospitality
**Policy Code:** HR–G&BH–02
**Version:** 2.0
**Effective Date:** 1st Jan 2026
**Supersedes:** All prior circulars, instructions, or practices relating to gifts or hospitality
**Approved By:** Board of Directors – ACEPL / AIHPL
**Policy Owner & Custodian:** Head – Human Resources

---

## 1. POLICY STATEMENT

ACEPL and AIHPL ("the Company") are committed to conducting all business activities with the highest standards of integrity, transparency, and ethical conduct. The Company maintains a zero-tolerance stance toward bribery, corruption, conflicts of interest, or any practice that compromises independent judgment or creates undue influence in business decision-making.

## 2. PURPOSE

The purpose of this Policy is to establish a clear, uniform, and enforceable framework governing the offering, acceptance, and disclosure of gifts, hospitality, entertainment, and business courtesies, so as to prevent conflicts of interest, bribery, corruption, or reputational risk, and to ensure that all business relationships are conducted in a fair, transparent, and ethical manner consistent with the Company's values and governance standards.

## 3. OBJECTIVE

a. Define acceptable and unacceptable practices relating to gifts and hospitality
b. Safeguard independent judgment in business decisions
c. Prevent real or perceived undue influence
d. Protect the Company and its Associates from legal, regulatory, and reputational risk
e. Ensure transparency through disclosure and documentation
f. Provide a clear mechanism for reporting and addressing violations

## 4. SCOPE & APPLICABILITY

This Policy applies to:
- All ACEPL / AIHPL Associates, irrespective of designation, seniority, function, location, or mode of engagement
- All business interactions with customers, suppliers, contractors, consultants, vendors, government officials, and other external stakeholders
- Both the giving and receiving of gifts, hospitality, entertainment, travel, or any other benefit

This Policy applies in addition to, and shall be read together with:
- Whistleblower / Transparency & Ethics Policy (TEP)
- Code of Conduct
- All other applicable Company policies

## 5. DEFINITIONS & INTERPRETATION

**5.1 Gift:** Any item or benefit of value, whether tangible or intangible, given without expectation of equivalent return, including cash, valuables, services, discounts, favours, hospitality, entertainment, travel, or privileges.

**5.2 Hospitality:** Meals, refreshments, accommodation, travel, events, or entertainment offered in connection with business activities.

**5.3 Cash Equivalent:** Any form of money or easily convertible asset, including gold, silver, gift cards, vouchers, or valuables.

**5.4 Interpretation:** In case of ambiguity, interpretation shall rest with the Head – HR. In the event of conflict, applicable law shall prevail, followed by this Policy.

## 6. POLICY PROVISIONS

### 6.1 Absolute Prohibitions
No Associate shall, under any circumstances:
- Solicit gifts or hospitality from any business associate
- Accept cash or cash equivalents
- Accept bribes, kickbacks, or unlawful benefits
- Accept favours in the form of services, employment, or materials
- Offer or accept gifts intended to influence business decisions

### 6.2 Accepting Gifts
Gifts may be accepted only if all the following conditions are met:
- Of nominal value
- Given in good faith
- Not frequent or excessive
- Do not create an obligation or expectation
- Align with cultural and customary practices

Any gift valued at INR 5,000 or more must be reported to the Function Head / Project Head and Head – HR.

Where a gift violates this Policy:
- It shall be returned with a polite explanation, or
- If return is impractical, reported to Head – HR for disposal decision

Consumable gifts may be shared internally where appropriate.

### 6.3 Offering Gifts
Associates may offer gifts only if:
- Not perceived as a bribe
- Compliant with law and recipient's internal policies
- Drawn from Company-approved promotional items

Prior approval is mandatory for gifts exceeding INR 5,000.
All offered gifts must be disclosed to Head – HR.

### 6.4 Meals & Refreshments
Meals and refreshments may be offered or accepted only when:
- Directly linked to legitimate business activity
- Reasonable and proportionate
- Properly documented with business purpose

### 6.5 Business Hospitality
Hospitality may be accepted only if:
- Infrequent
- Business-related
- Reasonable and in good taste

Hospitality involving adult entertainment or political affiliations is strictly prohibited.

### 6.6 Travel & Accommodation
- Travel or accommodation offered by business associates shall not be accepted unless reimbursed
- Family members shall not accompany business travel unless at personal expense
- All such arrangements require prior disclosure to Head – HR

### 6.7 Government Officials
Offering gifts, money, or benefits to government officials is **strictly prohibited**, unless expressly approved in advance by the Managing Director / Director and permitted by law.

## 7. ROLES & RESPONSIBILITIES

**Associates:**
- Comply fully with this Policy
- Exercise sound judgment
- Disclose gifts and hospitality as required

**Head – HR:**
- Policy custodian
- Interpretive authority
- Approval of exceptions
- Record maintenance

**Directors / MD:**
- Approval authority for sensitive or government-related matters

## 8. REPORTING & DISCLOSURE MECHANISM

All actual or suspected violations shall be reported through:
- **Aparna EthicsShield App**, or
- aparna.ombudsman@aparnaconstructions.com

Reports may be made confidentially and in good faith.

## 9. CONFIDENTIALITY & NON-RETALIATION

The Company shall ensure:
- Confidential handling of all reports
- Protection against retaliation
- Fair and unbiased review

Any retaliation shall itself constitute a serious violation.

## 10. INVESTIGATION & DECISION-MAKING

Reported matters shall be examined in a fair, impartial, and time-bound manner by the designated authority in accordance with the TEP and principles of natural justice.

## 11. DISCIPLINARY ACTION & CONSEQUENCES

Violation of this Policy may result in:
- Disciplinary action up to termination
- Termination of contracts or engagements
- Recovery of losses
- Legal or criminal proceedings, where applicable

The Company reserves all rights under law.

## 12. EXCEPTIONS & WAIVERS

Any exception to this Policy must be:
- Rare
- Documented
- Approved in writing by Head – HR / Director

No exception shall create precedent.

## 13. RECORDS & RETENTION

All disclosures, approvals, and reports shall be documented and retained by HR for audit and governance purposes.

## 14. MONITORING, REVIEW & AUDIT

The Company shall periodically review this Policy to ensure continued relevance, effectiveness, and compliance with law.

## 15. COMMUNICATION & ACKNOWLEDGEMENT

This Policy shall be:
- Communicated to all Associates
- Made accessible on official platforms
- Acknowledged by Associates as required

## 16. LEGAL & REGULATORY COMPLIANCE

This Policy shall be interpreted in conformity with applicable laws. If any provision is held invalid, the remainder shall continue in full force.

## 17. STANDARD OF PROOF & EVIDENTIARY THRESHOLD

Any determination of violation under this Policy shall be based on a balanced assessment of reasonable evidence, which may include documentary records, electronic data, witness statements, circumstantial evidence, and reasonable inferences drawn therefrom. Absolute or conclusive proof shall not be required, provided that the findings are supported by a preponderance of credible evidence and recorded with reasons.

## 18. NON-WAIVER OF COMPANY RIGHTS

The failure or delay by the Company at any time to enforce any provision of this Policy shall not be construed as a waiver of its right to enforce such provision at a later stage, nor shall any single or partial exercise of any right preclude the exercise of any other right available under this Policy, contract, or applicable law.

## 19. ANONYMOUS REPORTING CLARIFICATION CLAUSE

Reports under this Policy may be made anonymously through the Aparna EthicsShield App or other designated reporting channels. Anonymous disclosures made in good faith and supported by credible information shall be examined with the same seriousness as identified reports, subject to availability of sufficient information for review.

## 20. "WHEN IN DOUBT" DEFAULT RULE

**Guiding Principle in Case of Doubt:** Where an Associate is uncertain about the permissibility or appropriateness of any gift, hospitality, or business courtesy under this Policy, the Associate shall refrain from accepting or offering the same until prior guidance or written approval is obtained from the Head – Human Resources. In all such cases, the presumption shall be in favour of disclosure and restraint.

## 21. SUPERSESSION & AMENDMENT

This Policy supersedes all previous instructions on the subject and may be amended only with appropriate authority approval.

## 22. FINAL AUTHORITY

The interpretation, enforcement, and amendment of this Policy shall rest with the Head – HR / Director, whose decision shall be final and binding, subject to applicable law.

---

**Ref No:** ACEPL/HRM/Policy No: 10/2024/R0
**Issue Date:** 01-10-2024
**Rev. No:** 00

For questions or concerns, contact the Ethics Committee via the EthicsShield platform or email aparna.ombudsman@aparnaconstructions.com`;

  const codeOfConductContent = `# APARNA CONSTRUCTIONS AND ESTATES PRIVATE LIMITED

## CODE OF CONDUCT / ప్రవర్తనా నియమావళి

---

**As an Aparnite, I declare that I shall:**

అపర్ణ సంస్థలో ఉద్యోగిగా సంస్థ ప్రవర్తనా నియమావళికి కట్టుబడి ఉంటానని తెలియజేస్తున్నాను.

---

• **Always contribute to the achievement of VISION, MISSION & OBJECTIVES of our company.**
  ఎల్లప్పుడూ నా సంస్థ లక్ష్యాలకు, ఆశయాలకు కట్టుబడి ఉంటాను.

• **Maintain the highest standards of integrity and behaviour demanded by job in respect of financial dealings, purchase of material & services, execution of projects, employment of people and dealing with customers & vendors.**
  ఆర్థిక లావాదేవీలు, వస్తువుల కొనుగోళ్లు, నిర్మాణముల నిర్వహణ ఉద్యోగ నియమకాలు, కస్టమర్ల వ్యవహారముల నందు సత్ప్రవర్తన, నవ్విలింతతో అత్యున్నతస్థాయిన ప్రమాణాలను పాటిస్తాను.

• **Conduct my self as a responsible employee, committed to the achievement of our company's goals and objectives.**
  నా సంస్థ లక్ష్యాలు మరియు ఆశయాల సాధనకు నాకు నేనుగా మనస్ఫూర్తిగా బాధ్యత గల ఉద్యోగి అంకిత భావముతు కలిగియుందును.

• **Not allow any self interest to interfere with my official work.**
  నా కార్యాలయ పనిలో ఎటువంటి స్వార్థపూరిత జోక్యాన్ని రానివ్వను.

• **Endeavour to enhance the image and reputation of our company while dealing with other business representatives, government departments, professional bodies, business forums, associations, customers and vendors.**
  వ్యాపార ప్రతినిధులతో, ప్రభుత్వ విభాగాలతో, పుత్తి మరియు వ్యాపార సంబంధిత సంస్థలతో, కస్టమర్లతో వ్యవహరించేటప్పుడు నా సంస్థ మంచిపేరు, ప్రతిష్టలను పెంపొందించుటకు విశ్రయత్నము చేస్తాను.

• **Not resort to or involve in any such action which may bring the company into disrepute.**
  సంస్థకు అప్రతిష్ట కలుగజేసే ఏ పని చేయను, చేయుటకు తోడ్పడను.

• **Not accept or receive any improper gratification in any form or manner whatsoever in connection with or in the course of my employment in the company.**
  సంస్థలో నా ఉద్యోగ కాలములో ఏవిధమైనసేవలకు ఏ రకమైనానూ అక్రమ మార్గములో లబ్దిపొందుటకు గాని ప్రభావమను స్వీకరించుటకు గానీ అంగీకరించను.

• **Not disclose any information of a confidential nature that I may acquire in the course of my employment in the company and shall not use such information for personal gain.**
  సంస్థలో నా ఉద్యోగ కాలములో గ్రహించిన నిగూఢ సమాచారమును బహిరంగతము చేయను మరియు నా స్వార్థమునకు ఉపయోగించను.

• **Not misbehave with management, colleagues and visitors of our company.**
  సందర్శకులు, యాజమాన్యం మరియు నా సహోద్యోగులంటో పత్తివర్తన కలిగియుందును.

• **Recognize and accept the dignity of an individual as human being irrespective of religion, nationality, region, language, caste, or creed.**
  ఒక మానవుడివారిగా జాతి, మత, కుల, వర్ణ, భాష, ప్రాంతాలకు అతీతంగా వ్యక్తులను గౌరవిద్దను.

---

**Place:**                    **Date:**                    **Candidate's Signature**

---

*This Code of Conduct is applicable to all employees of Aparna Constructions and Estates Private Limited.*`;

  const downloadPolicy = () => {
    console.log('Downloading policy...');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.headerTop}>
          <View style={styles.titleRow}>
            <FileText size={24} color={theme.colors.primary} />
            <Text style={[styles.title, { color: theme.colors.foreground }]}>
              {trainingType === 'posh' ? 'Ethics Policy' : trainingType === 'safety' ? 'Safety Policy' : trainingType === 'gifts_hospitality' ? 'Gifts & Hospitality Policy' : 'Code of Conduct'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.downloadButton, { backgroundColor: theme.colors.primary }]}
            onPress={downloadPolicy}
          >
            <Download size={16} color="#FFFFFF" />
            <Text style={styles.downloadText}>Download</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.versionInfo}>
          <Clock size={14} color={theme.colors.mutedForeground} />
          <Text style={[styles.versionText, { color: theme.colors.mutedForeground }]}>
            {trainingType === 'gifts_hospitality' ? 'Version 2.0 • Effective: Jan 1, 2026' : 'Version 1.0 • Last updated: Jan 1, 2025'}
          </Text>
        </View>
      </View>

      <View style={[styles.policyContent, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.markdown, { color: theme.colors.foreground }]}>
          {trainingType === 'code_of_conduct' 
            ? codeOfConductContent 
            : trainingType === 'gifts_hospitality'
            ? giftsHospitalityContent
            : (policyQuery.data?.content || (trainingType === 'safety' ? safetyPolicyContent : dummyPolicyContent))}
        </Text>
      </View>
      <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
          Please Login to access quiz and certification.
        </Text>
      </View>
      <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
          By continuing to use EthicsShield, you acknowledge that you have read and understand this policy.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  downloadText: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  versionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  versionText: {
    fontSize: fontSize.xs,
  },
  policyContent: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  markdown: {
    fontSize: fontSize.base,
    lineHeight: 24,
  },
  footer: {
    borderRadius: 8,
    padding: spacing.md,
  },
  footerText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
});
