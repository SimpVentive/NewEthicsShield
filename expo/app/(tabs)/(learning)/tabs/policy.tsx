import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Clock } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';
import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';

interface PolicyTabProps {
  trainingType: string;
}

function renderInline(text: string, color: string, keyPrefix: string) {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g)
    .filter(Boolean)
    .map((part, i) => {
      const key = `${keyPrefix}-${i}`;
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return <Text key={key} style={{ fontWeight: '700', color }}>{part.slice(2, -2)}</Text>;
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return <Text key={key} style={{ fontStyle: 'italic', color }}>{part.slice(1, -1)}</Text>;
      }
      return <Text key={key} style={{ color }}>{part}</Text>;
    });
}

function MarkdownContent({ content, color, mutedColor, borderColor }: { content: string; color: string; mutedColor: string; borderColor: string }) {
  const blocks = content.replace(/\r\n/g, '\n').split('\n').flatMap((raw, index): React.ReactNode[] => {
    const line = raw.trim();
    const key = `md-${index}`;
    if (!line) return [];
    if (/^-{3,}$/.test(line)) return [<View key={key} style={[styles.mdRule, { backgroundColor: borderColor }]} />];

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const headingStyle = heading[1].length === 1 ? styles.mdH1 : heading[1].length === 2 ? styles.mdH2 : styles.mdH3;
      return [<Text key={key} style={[headingStyle, { color }]}>{renderInline(heading[2], color, key)}</Text>];
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      return [
        <View key={key} style={styles.mdBulletRow}>
          <Text style={[styles.mdBullet, { color: mutedColor }]}>•</Text>
          <Text style={[styles.mdText, { color, flex: 1 }]}>{renderInline(bullet[1], color, key)}</Text>
        </View>,
      ];
    }

    return [<Text key={key} style={[styles.mdText, { color }]}>{renderInline(line, color, key)}</Text>];
  });

  return <View style={styles.mdWrap}>{blocks}</View>;
}

export default function PolicyTab({ trainingType }: PolicyTabProps) {
  const { theme } = useTheme();
  const { isAuthenticated, user: authUser } = useAuth();
  const [selectedVersion, setSelectedVersion] = useState<string>('current');

  const policyQuery = trpc.learning.getPolicy.useQuery({ trainingType, version: selectedVersion });
  useEffect(() => {
    if (Platform.OS !== 'web') {
      ScreenCapture.preventScreenCaptureAsync();

      const sub = ScreenCapture.addScreenshotListener(() => {
        alert('Screenshot not allowed');
      });

      return () => {
        ScreenCapture.allowScreenCaptureAsync();
        sub.remove();
      };
    }
  }, []);
  const [isHidden, setIsHidden] = useState(false);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable Ctrl+C, Ctrl+U, Ctrl+S, Ctrl+P, Ctrl+Shift+I
      if (
        e.ctrlKey &&
        ['c', 'u', 's', 'p'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }

      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault(); // DevTools
      }

      if (e.key === 'F12') {
        e.preventDefault();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const preventSelection = (e: Event) => e.preventDefault();

    document.addEventListener('selectstart', preventSelection);
    document.addEventListener('mousedown', preventSelection);

    return () => {
      document.removeEventListener('selectstart', preventSelection);
      document.removeEventListener('mousedown', preventSelection);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log(e.key);
      if (e.key === 'PrintScreen') {
        alert('Screenshots are not allowed');

        // Optional: blur content temporarily
        document.body.style.filter = 'blur(10px)';
        setTimeout(() => {
          document.body.style.filter = 'none';
        }, 2000);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleVisibility = () => {
      document.body.style.filter = document.hidden
        ? 'blur(12px)'
        : 'none';
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleVisibility = () => {
      if (document.hidden) {
        document.body.style.filter = 'blur(12px)';
      } else {
        document.body.style.filter = 'none';
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }
}, []);
  useEffect(() => {
  if (Platform.OS === 'web') {
    const handleVisibility = () => {
      setIsHidden(document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }
}, []);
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

  const whistleBlowerContent = `# WHISTLE BLOWER / TRANSPARENCY & ETHICS POLICY (TEP)

## POLICY

---

**Title:** Whistle Blower / Transparency & Ethics Policy (TEP)
**Policy Code:** HR–TEP–02
**Version:** 2.0
**Effective Date:**
**Approved By:** Board of Directors – ACEPL / AIHPL
**Policy Owner & Custodian:** Head – Human Resources

---

## Policy Statement

ACEPL / AIHPL are committed to conducting all business activities with the highest standards of integrity, transparency, and accountability. The Company adopts a zero-tolerance approach toward unethical conduct, corruption, bribery, conflicts of interest, abuse of authority, or any act that undermines trust, fairness, or ethical governance. This Policy reflects the Company's commitment to protecting those who speak up in good faith and to taking decisive action against misconduct.

## Purpose

The purpose of this Policy is to establish and institutionalize a robust, transparent, and uncompromising framework to prevent, deter, detect, and address unethical conduct, conflicts of interest, corruption, bribery, and abuse of position in all business dealings of ACEPL / AIHPL. This Policy seeks to safeguard the integrity of the Company's operations by ensuring that all decisions relating to procurement, contracting, sales, service delivery, and stakeholder engagement are conducted strictly on merit, fairness, and ethical considerations, free from undue influence or personal gain. It further aims to provide a secure, confidential, and independent mechanism for Associates, Partners, and Customers to report actual, suspected, or attempted violations without fear of retaliation, while enabling fair, impartial, and time-bound examination by the designated authorities. Through this Policy, the Company reaffirms its zero-tolerance stance toward unethical practices and its commitment to upholding the highest standards of integrity, accountability, and governance across all relationships and transactions.

## The objectives of this Policy are to:

a. **Establish and reinforce** the Company's commitment to conducting all activities in an ethical manner and without deriving or permitting any undue advantage arising from personal, professional, or commercial relationships.

b. **Ensure and maintain** a clean, transparent, and fair environment for the conduct of all business operations and transactions.

c. **Encourage and promote** engagement with partners who demonstrate ethical conduct, professional competence, and long-term commitment to integrity in business dealings.

d. **Ensure that all decisions** relating to the selection of partners, determination of commercial terms and rates, verification of goods and services procured or consumed, and assessment of quality of completed or delivered items are based **solely on merit**, in accordance with approved standards and specifications, and are free from any undue influence or extraneous considerations.

e. **Deter, detect, and strictly penalize** any partner that seeks to procure business or enhance profits through unethical, improper, or unlawful means, as well as any ACEPL/AIHPL Associate who aids, abets, facilitates, or is complicit in such conduct.

f. Promote a culture of transparency, accountability, and ethical responsibility by encouraging timely reporting of actual, suspected, or attempted violations, and by assuring all reporting individuals—Associates, Partners, and Customers of confidentiality, protection against retaliation, and fair, impartial, and time-bound review of all such reports.

## Scope

This policy applies to all non-governmental and non-banking financial institutions that have engaged in any financial or commercial transaction with the Company, whether currently or at any time in the past, or that have submitted quotations, bids, or proposals for the supply of any goods or services ("Items") to the Company (hereinafter referred to as "Partners").

The Company reserves the right to determine, based on the nature, gravity, and timing of the transaction or conduct, the extent to which this policy shall be enforced in respect of past Partners.

The term "Partner" shall also include ACEPL/AIHPL customers, who shall be entitled to the rights and protections under this policy but shall not be subject to contractual or penal consequences applicable to vendors or service providers, nor required to be signatories to this policy.

This Policy shall also apply to all ACEPL/AIHPL Associates, irrespective of designation, function, seniority, location, or mode of engagement, and shall govern their conduct in all dealings with Partners, Customers, and other stakeholders, whether acting in an official or personal capacity where such conduct has a direct or indirect bearing on the interests, reputation, or operations of the Company.

## Definition

- **Items** shall mean all **goods, materials, works, and services**, whether tangible or intangible, that are **procured, purchased, engaged, consumed, or otherwise utilized** by the Company, whether directly or through any intermediary.

## Procedure

### 1. Prohibition on Gifts, Favours, and Gratification

No ACEPL/AIHPL Associate shall, under any circumstances whatsoever, **accept, solicit, or receive**, directly or indirectly, any gift, favour, hospitality, benefit, or gratification of any nature from any Partner. This prohibition shall apply at all times and shall include, without limitation, gifts offered during festivals, personal occasions, or special events.

For the avoidance of doubt, this prohibition shall apply irrespective of the value, frequency, timing, or customary nature of the gift, favour, hospitality, or benefit, and whether such offer is made before, during, or after the conclusion of any transaction or business relationship with the Company.

### 2. Prohibited Conduct and Activities

An ACEPL/AIHPL Associate shall not, directly or indirectly:

a. Render services, perform work, or act on behalf of any other individual or entity that conflicts or may reasonably be perceived to conflict with the interests of the Company.

b. Receive any form of professional compensation, remuneration, fee, benefit, or consideration from any other individual or entity in connection with the Associate's business, role, or responsibilities with the Company.

c. Hold or acquire any direct or indirect financial interest in any entity that is a Partner of the Company.

d. Disclose, share, or transmit any confidential, proprietary, or non-public information relating to the Company to any person or entity engaged in activities that may reasonably be expected to cause harm to the Company, its business interests, or its Associates.

e. Use, attempt to use, or permit the use of the Associate's position, authority, access, or influence within the Company for personal gain or for securing any undue advantage, whether for the Associate, a relative, or any third party, in a manner that conflicts or may reasonably be perceived to conflict with the interests of the Company.

### 3. Conflict of Interest – Related Parties

No ACEPL/AIHPL Associate shall engage in, participate in, influence, or be associated with any business activity that directly or indirectly involves:

3.1 Any of the Associate's direct relatives, including father, mother, siblings, children, spouse, spouse's parents, or spouse's siblings; or any entity in which such relatives have a direct or indirect financial interest.

Where such a situation arises in the normal course of business, the Associate shall:

a. **Immediately and fully recuse** himself/herself from all involvement, decision-making, and influence in relation to the matter; and

b. **Disclose and report** the conflict of interest through the **Aparna EthicsShield App** or by email to **aparna.ombudsman@aparnaconstructions.com**, should the Associate seek to continue association with the matter in any capacity.

The disclosure and recusal obligations under this clause shall apply not only to actual conflicts of interest but also to any situation that may reasonably be perceived as a conflict, and the Associate shall provide full and truthful particulars of the relationship, interest, and extent of involvement, together with any supporting information reasonably requested by the Ombudsman or the Fraud Investigation & Review Committee (FIRC).

To prevent conflicts of interest, ACEPL/AIHPL Associates are strongly advised to discourage their direct relatives from entering into any business association with the Company, except where such relatives are employed by the Company.

### 4. Personal Business Transactions with Partners

Where an ACEPL/AIHPL Associate proposes to enter into any personal business transaction with a Partner, and the Associate knows or ought reasonably to know that the counterparty is a Partner of the Company, such transaction shall be undertaken only after prior written disclosure to, and written acknowledgment by, the Head – Human Resources.

The Associate shall ensure that any such transaction is conducted strictly on an arm's-length basis and without obtaining or attempting to obtain any preferential treatment, concession, benefit, or advantage that would not otherwise be available to a similarly placed customer who is not associated with ACEPL.

### 5. Reporting Obligations for Partners

Any attempt by a Partner to offer, promise, or provide any gift, favour, or gratification, whether directly or indirectly, to an ACEPL/AIHPL Associate shall be reported by the concerned Associate within five (5) working days of such attempt through the Aparna EthicsShield App or by email to aparna.ombudsman@aparnaconstructions.com.

The failure by an Associate to report any such offer, promise, or attempt within the prescribed time shall itself constitute a violation of this Policy and may attract disciplinary action, irrespective of whether the Associate accepted or benefited from the said gift, favour, benefit, or gratification.

The report shall include all material particulars, including the name of the Partner, the individual(s) involved on behalf of the Partner, and the nature of the gift, favour, benefit, or gratification offered. Associates reporting such incidents may elect to remain anonymous.

Where the Fraud Investigation & Review Committee (FIRC), upon due examination, determines that a violation of this Policy has occurred, a "Good Aparnite" Award of INR 25,000 (Rupees Twenty-Five Thousand only) shall be granted to the reporting Associate, provided that the Associate has disclosed his or her identity at the time of reporting the matter to the FIRC.

### 6. Reporting by Associates

Any ACEPL/AIHPL Associate who becomes aware of, or has reasonable grounds to believe, that any other Associate or any Partner has violated or is attempting to violate this Policy shall report such matter within five (5) working days of becoming so aware through the Aparna EthicsShield App or by email to aparna.ombudsman@aparnaconstructions.com.

The report shall include all material particulars, including the identity of the Associate and/or Partner involved and the factual context of the actual or attempted violation. Associates making such reports may elect to remain anonymous.

For the avoidance of doubt, a report made in good faith under this clause shall be protected even if, upon investigation, the allegation is not substantiated; however, any knowingly false, malicious, or vexatious complaint shall constitute a serious violation of this Policy and may attract disciplinary action.

Where the Fraud Investigation & Review Committee (FIRC), upon due inquiry, determines that a violation of this Policy has occurred, a "Good Aparnite" Award of INR 25,000 (Rupees Twenty-Five Thousand only) shall be granted to the reporting Associate, provided that the Associate has disclosed his or her identity at the time of reporting the matter to the FIRC.

### 7. Reporting by Partners

Where any Partner (other than an ACEPL/AIHPL Customer) becomes aware of, or is subjected to, any direct or indirect demand for a gift, favour, benefit, or gratification by an ACEPL/AIHPL Associate, such Partner shall promptly and without delay report the incident, together with all material particulars—including the name of the Associate involved and the factual context of the demand—through the Aparna EthicsShield App or by email to aparna.ombudsman@aparnaconstructions.com, for consideration by the Fraud Investigation & Review Committee (FIRC).

The Company shall ensure that no Partner making such a report in good faith is subjected to any retaliation, adverse action, discrimination, or penal consequence of any nature whatsoever. All such reports shall be investigated in a confidential manner, with due care to protect the identity, business interests, and commercial standing of the reporting Partner.

For the avoidance of doubt, the Company may, where necessary for a fair investigation or to comply with applicable law, disclose limited information on a need-to-know basis to the FIRC, legal counsel, auditors, or competent authorities, while continuing to take all reasonable steps to preserve confidentiality and protect the reporting Partner to the maximum extent practicable.

### 8. Customer Reporting

Where any ACEPL/AIHPL Customer becomes aware of, or is subjected to, any direct or indirect demand for a gift, favour, benefit, or gratification by an ACEPL/AIHPL Associate, such Customer is encouraged to report the incident, with all material particulars—including the name of the Associate involved and the factual context of the demand—through the Aparna EthicsShield App or by email to aparna.ombudsman@aparnaconstructions.com within five (5) working days of becoming so aware.

The Company shall treat all such reports received from Customers with due seriousness and confidentiality, and shall ensure that no Customer making a report in good faith is subjected to any harassment, intimidation, denial of service, discrimination, or adverse treatment in connection with any transaction, complaint, or service request with the Company.

### 9. Reporting Channels

All actual, suspected, or attempted violations, concerns, or complaints observed or received by any ACEPL/AIHPL Associate or Partner shall be reported, together with all available and relevant supporting information, preferably within five (5) working days of such matter coming to notice or knowledge, through any one of the following reporting channels:

Where circumstances beyond the control of the reporting individual prevent reporting within the prescribed timeframe, the delay shall be explained in the report, and such delay alone shall not be a ground for rejecting or disregarding the report, provided it is made in good faith.

(i) Aparna EthicsShield App; or
(ii) aparna.ombudsman@aparnaconstructions.com

### 10. Process: Appointment of Ombudsman and Reporting Mechanism

The Company shall appoint a person of proven integrity and demonstrated ability to maintain strict confidentiality as the Ombudsman. The Ombudsman shall be provided with exclusive access to a dedicated reporting mechanism, namely the Aparna EthicsShield App and a confidential email address (aparna.ombudsman@aparnaconstructions.com), which shall operate independently and shall not be administered or controlled by the Company's any departments or functions.

The Ombudsman shall function with complete autonomy and impartiality and shall not be subject to the direction, supervision, or influence of any executive, department, or function of the Company in the discharge of duties under this Policy, except as expressly provided herein.

This mechanism shall enable any ACEPL/AIHPL Associate or Partner to report concerns in full confidence, without disclosure to or interference by any third party.

#### 10.1 Role of Ombudsman/Fraud Investigation & Review Committee (FIRC)

The Fraud Investigation & Review Committee (FIRC) and shall examine the merits of all complaints, concerns, or information received under this Policy. Where the Ombudsman determines that a complaint discloses reasonable prima facie merit, such matter shall be placed before the FIRC within five (5) working days of receipt of the complaint or information.

The FIRC shall conduct its examination in a fair, objective, and unbiased manner, affording due consideration to all relevant facts, documents, and representations, and shall ensure that the principles of natural justice are followed to the extent practicable during the inquiry process.

#### 10.2 Monitoring, Audit, and Investigation

The FIRC shall conduct continuous, periodic, and random reviews and checks across locations, departments, and functions where violations of this Policy are reasonably likely to occur.

Any instance where the Audit function believes that a violation of this Policy has occurred shall be reported immediately to the concerned Board of Directors. The Audit function shall maintain a dedicated investigation team comprising two (2) to four (4) Associates to examine complaints received through the EthicsShield App or the Ombudsman email.

All investigations and reviews conducted under this clause shall be documented in writing, carried out in a time-bound manner, and completed with due regard to confidentiality, data protection, and the preservation of evidence, in accordance with applicable laws and internal procedures.

### 11. Policy Acknowledgement and Communication

All ACEPL/AIHPL Associates shall be required to execute a written pledge or undertaking confirming compliance with this Policy in letter and spirit at the time of confirmation of employment.

The Human Resources function shall ensure that this Policy is widely communicated, displayed, and periodically reinforced across all locations and levels of the Company.

The Company may require periodic re-affirmation of compliance with this Policy from Associates and shall conduct awareness, training, or sensitization programs, as deemed appropriate, to reinforce understanding of obligations, reporting mechanisms, and consequences of non-compliance.

### 12. Contractual Applicability

Compliance with this Policy shall form an integral part of all contractual arrangements entered into by the Company, except agreements with ACEPL/AIHPL Customers. In the case of Customers, the Policy shall be made widely known and accessible; however, Customers shall not be required to execute or become signatories to it.

Any breach of this Policy by a Partner shall be deemed to constitute a material breach of the relevant contract, entitling the Company, without prejudice to any other rights or remedies available in law or contract, to suspend, terminate, or take such other action as may be provided under the applicable agreement or this Policy.

The Procurement, Sales, and all other departments entering into contractual arrangements shall ensure that this Policy is communicated, reiterated periodically to all Partners, and displayed on the Company's HR Blog and/or official website.

### 13. Authority of FIRC and Decision-Making

The determination as to whether any complaint, concern, or issue constitutes a violation of this Policy shall rest solely with the Fraud Investigation & Review Committee (FIRC).

The findings and determinations of the Fraud Investigation & Review Committee (FIRC) shall be authoritative and binding on all concerned parties, subject to applicable law, and shall be based on a balanced assessment of reasonable proof, documentary evidence, and/or credible circumstantial evidence.

The FIRC shall endeavor to conclude its review and issue its reasoned decision within a period of not less than fourteen (14) days and not exceeding twenty-one (21) days from the date the matter is formally placed before it by the complainant, the Audit function, or the Ombudsman. Any extension beyond the minimum period shall be determined on a case-by-case basis, having regard to the complexity, sensitivity, and scope of the matter under examination.

The FIRC may, where it considers necessary for a just and informed determination, seek additional information, clarifications, or expert opinions, and may extend the indicative timelines for recording reasons in writing, without prejudice to the validity of the proceedings or the final decision.

### 14. In the event the Committee concludes that a violation of this Policy has occurred:

Where the FIRC determines that an ACEPL/AIHPL Associate has attempted to obtain or has obtained any benefit in violation of this Policy:

14.1 The Associate shall be **terminated from employment with immediate effect**, without entitlement to notice or notice pay.

14.2 All unpaid financial and non-financial benefits shall stand **forfeited** with immediate effect.

14.3 The violation and action taken may be communicated internally, as deemed appropriate by the Company.

14.4 An amount equivalent to **two (2) times** the financial gratification received or attempted to be received, as estimated by the FIRC, shall be recoverable from the Associate and shall be payable forthwith.

14.5 The Company may initiate **civil and/or criminal proceedings**, subject to approval by the Board of Directors.

Notwithstanding the above, the Company reserves the right, based on the gravity, frequency, and circumstances of the violation, to impose additional or alternative disciplinary measures as may be permissible under applicable law, including recovery of losses, debarment from future employment with the Company or its affiliates, and reporting to regulatory or law-enforcement authorities, without prejudice to other remedies available to the Company.

### 15. Action Against Partners (Excluding Customers)

Where the FIRC determines that any Partner has induced, encouraged, or facilitated a violation of this Policy:

15.1 All existing business relationships with such Partner, including those of its subsidiaries, affiliates, sister concerns, or equivalent entities, shall be **terminated with immediate effect**.

15.2 The Partner and its related entities shall be placed on a **blacklist** for a minimum period of **five (5) years**, during which they shall not be considered for any business with the Company. The Company reserves the right to extend such period, including indefinitely, depending on the severity of the violation.

15.3 An amount equivalent to **three (3) times** the financial loss caused to the Company, as assessed by the FIRC, shall be recoverable from the Partner and shall be payable forthwith.

15.4 The Company may initiate **civil and/or criminal proceedings** against the Partner, based on the advice of the Company's legal counsel.

Notwithstanding the above, the Company reserves the right, having regard to the nature, gravity, and impact of the violation, to impose additional or alternative measures against the Partner, including permanent blacklisting, recovery of consequential losses, suspension of ongoing payments, invocation of contractual guarantees, and reporting to regulatory or law-enforcement authorities, without prejudice to any other rights or remedies available to the Company.

### 16. Version History & Revision Control

Any amendment, modification, or clarification to this Policy shall be recorded in the above table and shall take effect only upon approval by the competent authority.

### 17. Interpretation & Hierarchy of Documents

In the event of any inconsistency between this Policy and any internal guideline, standard operating procedure, contract, or practice, the provisions of this Policy shall prevail, unless otherwise required by applicable law. In case of conflict with law, the applicable law shall prevail.

### 18. Non-Waiver of Company Rights

The failure or delay by the Company at any time to enforce any provision of this Policy shall not be construed as a waiver of its right to enforce such provision at a later stage. No single or partial exercise of any right shall preclude the Company from exercising any other right available under this Policy, any contract, or applicable law.

### 19. Severability Clause

If any provision of this Policy is held to be invalid, unlawful, or unenforceable by any competent authority or court, such provision shall be severed, and the remaining provisions shall continue to remain valid, binding, and enforceable to the fullest extent permitted by law.

### 20. Guiding Principle in Case of Doubt

Where an Associate, Partner, or Customer is uncertain whether a particular conduct, transaction, or situation constitutes or may constitute a violation under this Policy, the individual shall err on the side of caution and promptly report or disclose the matter through the prescribed reporting channels. In all such cases, the presumption shall be in favour of disclosure, transparency, and good-faith reporting.

### 21. Policy Custodian & Interpretation Escalation

The Head – Human Resources shall be the custodian of this Policy and shall be responsible for its implementation, interpretation, administration, and periodic review. Any clarification or interpretation required in relation to this Policy shall be sought from the Head – Human Resources, who may, where necessary, escalate the matter to the Ombudsman, FIRC, Managing Director, or Board of Directors for guidance or decision.

---

## Definitions, Abbreviations & Full Forms

**1. ACEPL / AIHPL**
- ACEPL: Aparna Constructions & Estates Private Limited
- AIHPL: Aparna Infrahousing Private Limited

**2. Associate:** "ACEPL/AIHPL Associate" or "Associate" shall mean any individual engaged by the Company in any capacity, including but not limited to:
- Permanent employees
- Probationers
- Trainees
- Contractual employees
- Consultants
- Deputed staff/Deputation
- Workmen
- Management personnel
whether employed full-time, part-time, temporary, contractual, or otherwise, and whether engaged directly or through any third party.

**3. Whistle-Blower:** "Whistle-Blower" shall mean any ACEPL/AIHPL Associate, Partner, or Customer who, in good faith, reports or discloses any actual, suspected, or attempted violation of this Policy, unethical conduct, fraud, corruption, conflict of interest, or abuse of authority, through the prescribed reporting channels under this Policy.

**Retaliation:** "Retaliation" shall mean any direct or indirect adverse action, threat, discrimination, harassment, intimidation, coercion, or unfair treatment taken against a Whistle-Blower for making a report in good faith, including but not limited to termination, demotion, denial of benefits, adverse performance evaluation, blacklisting, or commercial disadvantage.

**4. Partner:** "Partner" shall mean any non-governmental and non-banking institution, entity, firm, company, or individual that:
- Has engaged in any financial or commercial transaction with the Company at any time in the past or presently; or
- Has submitted quotations, bids, tenders, or proposals for the supply of goods or services to the Company, whether accepted or not.
The term Partner shall include vendors, suppliers, contractors, subcontractors, service providers, consultants, and other third parties dealing with the Company.

**5. Customer:** "ACEPL/AIHPL Customer" or "Customer" shall mean any individual or entity that has purchased, booked, or otherwise acquired residential, commercial, or other offerings from the Company.
Customers shall be treated as Partners only for the purpose of rights and protections under this Policy, but shall not:
- Be subject to contractual or penal consequences applicable to vendors or service providers; or
- Be required to execute or become signatories to this Policy.

**6. Items:** "Items" shall mean all goods, materials, works, and services, whether tangible or intangible, that are procured, purchased, engaged, consumed, or otherwise utilized by the Company, either directly or through any intermediary.

**7. Gift / Favour / Gratification:** "Gift, Favour, or Gratification" shall include, without limitation, any money, hospitality, entertainment, commission, discount, concession, benefit, service, facility, privilege, or advantage of any kind, whether tangible or intangible, offered directly or indirectly, with the intent or effect of influencing a business decision or relationship.

**8. Conflict of Interest:** "Conflict of Interest" shall mean any situation in which an Associate's personal, financial, familial, or other interests, whether direct or indirect, conflict or appear to conflict with the interests of the Company.

**9. Direct Relatives:** "Direct Relatives" shall include an Associate's:
- Father
- Mother
- Siblings
- Children
- Spouse
- Spouse's parents
- Spouse's siblings

**10. Ombudsman/FIRC:** "Ombudsman" shall mean the independent authority appointed by the Company, possessing proven integrity and confidentiality, to receive, review, and process complaints under this Policy through designated reporting mechanisms.

**11. Fraud Investigation & Review Committee (FIRC)**
"FIRC" shall mean the Fraud Investigation & Review Committee, the apex authority empowered to:
- Examine complaints and reports received under this Policy
- Determine whether a violation has occurred
- Recommend or impose disciplinary, contractual, or legal actions
- Issue binding decisions in accordance with this Policy

**12. Aparna EthicsShield App:** "Aparna EthicsShield App" shall mean the Company's designated digital whistle-blower and ethics reporting platform, operated independently for the confidential reporting of concerns under this Policy.

**13. TEP:** "TEP" shall mean the Whistle Blower / Transparency & Ethics Policy, as amended from time to time.

**13. Arm's-Length Basis:** "Arm's-Length Basis" shall mean a transaction conducted between parties as if they were unrelated, ensuring that no preferential treatment, undue influence, or unfair advantage is derived by virtue of association with the Company.

**14. Board / Board of Directors:** "Board" or "Board of Directors" shall mean the duly constituted Board of Directors of ACEPL and/or AIHPL, as applicable.

---

For questions or concerns, use the Aparna EthicsShield App or contact aparna.ombudsman@aparnaconstructions.com`;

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

  const getPolicyTitle = useCallback(() => {
    switch (trainingType) {
      case 'posh': return 'Ethics Policy';
      case 'safety': return 'Safety Policy';
      case 'gifts-hospitality': return 'Gifts & Hospitality Policy';
      case 'whistle-blower': return 'Whistle Blower Policy';
      case 'code-of-conduct': return 'Code of Conduct';
      default: return 'Policy';
    }
  }, [trainingType]);

  const getPolicyContent = useCallback(() => {
    const backendContent = policyQuery.data?.content;
    if (backendContent && backendContent !== '# Policy not found\n\nNo policy is currently available for this training type.') {
      return backendContent;
    }
    switch (trainingType) {
      case 'code-of-conduct': return codeOfConductContent;
      case 'gifts-hospitality': return giftsHospitalityContent;
      case 'whistle-blower': return whistleBlowerContent;
      case 'safety': return safetyPolicyContent;
      default: return dummyPolicyContent;
    }
  }, [trainingType, policyQuery.data?.content]);

  const markdownToHtml = useCallback((md: string): string => {
    let html = md
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/^---$/gm, '<hr/>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br/>');
    html = html.replace(/(<li>.*<\/li>)/gs, (match) => `<ul>${match}</ul>`);
    html = html.replace(/<\/ul>\s*<ul>/g, '');
    return `<p>${html}</p>`;
  }, []);

  const buildPdfHtml = useCallback(() => {
    const title = getPolicyTitle();
    const content = getPolicyContent();
    const bodyHtml = markdownToHtml(content);
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.6; font-size: 14px; }
          h1 { font-size: 22px; color: #1a3a6b; border-bottom: 2px solid #1a3a6b; padding-bottom: 8px; margin-top: 24px; }
          h2 { font-size: 18px; color: #2a4a7b; margin-top: 20px; }
          h3 { font-size: 15px; color: #3a5a8b; margin-top: 16px; }
          ul { padding-left: 20px; }
          li { margin-bottom: 4px; }
          hr { border: none; border-top: 1px solid #ccc; margin: 20px 0; }
          strong { color: #1a1a1a; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { border-bottom: none; }
          .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #888; border-top: 1px solid #ddd; padding-top: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${title}</h1>
          <p style="color: #666; font-size: 12px;">Aparna Constructions & Estates Private Limited</p>
        </div>
        ${bodyHtml}
        <div class="footer">
          <p>Generated from Aparna EthicsShield App &bull; ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </body>
      </html>
    `;
  }, [getPolicyTitle, getPolicyContent, markdownToHtml]);

  return (
    <><View style={{
  position: 'absolute',
  top: '15%',
  left: '5%',
  opacity: 0.1,
  transform: [{ rotate: '-25deg' }],
  zIndex: 999
}}>
  <Text style={{ fontSize: 28 }}>
    {authUser?.email}
  </Text>
  <Text>
    {new Date().toLocaleString()}
  </Text>
</View>
<View style={{
  position: 'absolute',
  bottom: '50%',
  right: '40%',
  opacity: 0.1,
  transform: [{ rotate: '-25deg' }],
  zIndex: 999
}}>
  <Text style={{ fontSize: 28 }}>
    {authUser?.email}
  </Text>
  <Text>
    {new Date().toLocaleString()}
  </Text>
</View>
<View style={{
  position: 'absolute',
  bottom: '15%',
  right: '5%',
  opacity: 0.1,
  transform: [{ rotate: '-25deg' }],
  zIndex: 999
}}>
  <Text style={{ fontSize: 28 }}>
    {authUser?.email}
  </Text>
  <Text>
    {new Date().toLocaleString()}
  </Text>
</View>
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background },{ opacity: isHidden ? 0.2 : 1 }]}
      contentContainerStyle={styles.content}
    >
      {isAuthenticated ? null : (
        <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
          <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
            Please Login to access quiz and certification.
          </Text>
        </View>
      )}
      
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.headerTop}>
          <View style={styles.titleRow}>
            <FileText size={24} color={theme.colors.primary} />
            <Text style={[styles.title, { color: theme.colors.foreground }]}>
              {trainingType === 'posh' ? 'Ethics Policy' : trainingType === 'safety' ? 'Safety Policy' : trainingType === 'gifts-hospitality' ? 'Gifts & Hospitality Policy' : trainingType === 'whistle-blower' ? 'Whistle Blower Policy' : 'Code of Conduct'}
            </Text>
          </View>
          <View style={styles.downloadButtonPlaceholder} />
        </View>

        <View style={styles.versionInfo}>
          <Clock size={14} color={theme.colors.mutedForeground} />
          <Text style={[styles.versionText, { color: theme.colors.mutedForeground }]}>
            {trainingType === 'gifts-hospitality' ? 'Version 2.0 • Effective: Jan 1, 2026' : trainingType === 'whistle-blower' ? 'Version 2.0 • Whistle Blower / TEP' : 'Version 1.0 • Last updated: Jan 1, 2025'}
          </Text>
        </View>
      </View>

      <View style={[styles.policyContent, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]} >
        <MarkdownContent
          content={
            trainingType === 'code-of-conduct'
              ? codeOfConductContent
              : trainingType === 'gifts-hospitality'
              ? giftsHospitalityContent
              : trainingType === 'whistle-blower'
              ? whistleBlowerContent
              : (policyQuery.data?.content || (trainingType === 'safety' ? safetyPolicyContent : dummyPolicyContent))
          }
          color={theme.colors.foreground}
          mutedColor={theme.colors.mutedForeground}
          borderColor={theme.colors.border}
        />
      </View>
      {isAuthenticated ? null : (
      <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
          Please Login to access quiz and certification.
        </Text>
      </View>
      )}
      <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
          By continuing to use EthicsShield, you acknowledge that you have read and understand this policy.
        </Text>
      </View>
    </ScrollView>
    </>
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
  downloadButtonPlaceholder: {
    width: 0,
    height: 0,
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
  mdWrap: {
    gap: spacing.sm,
  },
  mdH1: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    marginTop: spacing.sm,
  },
  mdH2: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
    marginTop: spacing.md,
  },
  mdH3: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    marginTop: spacing.sm,
  },
  mdText: {
    fontSize: fontSize.base,
    lineHeight: 24,
    textAlign: 'left',
  },
  mdBulletRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingLeft: spacing.sm,
  },
  mdBullet: {
    fontSize: fontSize.base,
    lineHeight: 24,
  },
  mdRule: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.md,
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
