import { createTRPCRouter } from "./create-context";
import hiRoute from "./routes/example/hi/route";
import { employeeLoginProcedure } from "./routes/auth/employee-login/route";
import { adminLoginProcedure } from "./routes/auth/admin-login/route";
import { verify2FAProcedure } from "./routes/auth/verify-2fa/route";
import { sendOTPProcedure } from "./routes/auth/send-otp/route";
import { verifyOTPProcedure } from "./routes/auth/verify-otp/route";
import { forgotPasswordProcedure } from "./routes/auth/forgot-password/route";
import { validateSessionProcedure } from "./routes/auth/validate-session/route";
import { createComplaintProcedure } from "./routes/complaints/create/route";
import { listComplaintsProcedure } from "./routes/complaints/list/route";
import { getComplaintProcedure } from "./routes/complaints/get/route";
import { updatePreferencesProcedure } from "./routes/complaints/update-preferences/route";
import { sendMessageProcedure } from "./routes/complaints/send-message/route";
import { generatePDFProcedure } from "./routes/complaints/generate-pdf/route";
import { uploadFileProcedure } from "./routes/files/upload/route";
import { getPolicyProcedure } from "./routes/learning/get-policy/route";
import { getLearningContentProcedure } from "./routes/learning/get-learning-content/route";
import { getQuizQuestionsProcedure } from "./routes/learning/get-quiz-questions/route";
import { submitQuizProcedure } from "./routes/learning/submit-quiz/route";
import { getCertificatesProcedure } from "./routes/learning/get-certificates/route";
import { generateCertificateProcedure } from "./routes/learning/generate-certificate/route";
import { getPolicyProgressProcedure } from "./routes/learning/get-policy-progress/route";
import { getMyQuizRuleProcedure, getQuizRulesProcedure, updateQuizRulesProcedure } from "./routes/learning/quiz-rules/route";
import { updatePolicyProcedure } from "./routes/learning/admin/update-policy/route";
import { updateVideoUrlProcedure } from "./routes/learning/admin/update-video/route";
import { listVideosProcedure, createVideoProcedure, deleteVideoProcedure } from "./routes/learning/admin/manage-videos/route";
import { listPolicyTypesProcedure } from "./routes/learning/admin/list-policy-types/route";
import {
  addQuestionProcedure,
  updateQuestionProcedure,
  deleteQuestionProcedure,
  getQuestionBankProcedure,
} from "./routes/learning/admin/manage-questions/route";
import {
  getLearningSettingsProcedure,
  updateLearningSettingsProcedure,
} from "./routes/learning/admin/settings/route";
import {
  getCertificateSettingsProcedure,
  updateCertificateSettingsProcedure,
} from "./routes/learning/admin/certificate-settings/route";
import { listPoliciesProcedure } from "./routes/learning/admin/list-policies/route";
import { createPolicyProcedure } from "./routes/learning/admin/create-policy/route";
import { deletePolicyProcedure } from "./routes/learning/admin/delete-policy/route";
import { createUserProcedure } from "./routes/admin/users/create/route";
import { listUsersProcedure } from "./routes/admin/users/list/route";
import { updateUserProcedure } from "./routes/admin/users/update/route";
import { logAuditEventProcedure, getAuditLogsProcedure } from "./routes/admin/audit/log/route";
import { listCasesProcedure } from "./routes/admin/cases/list/route";
import { assignCaseProcedure } from "./routes/admin/cases/assign/route";
import { updateCaseStatusProcedure } from "./routes/admin/cases/update-status/route";
import { listAllCasesProcedure } from "./routes/admin/cases/list-all-cases/route";
import { getCaseDetailsProcedure } from "./routes/admin/cases/get-case-details/route";
import { assignCommitteeProcedure } from "./routes/admin/cases/assign-committee/route";
import { assignInvestigatorProcedure } from "./routes/admin/cases/assign-investigator/route";
import { getAvailableCommitteeMembersProcedure } from "./routes/admin/cases/get-available-committee-members/route";
import { addCommitteeMemberProcedure } from "./routes/admin/cases/add-committee-member/route";
import { removeCommitteeMemberProcedure } from "./routes/admin/cases/remove-committee-member/route";
import { validateCommitteeProcedure } from "./routes/admin/cases/validate-committee/route";
import { createComplaintProcedure as poshCreateComplaint } from "./routes/posh/create-complaint/route";
import { listComplaintsProcedure as poshListComplaints } from "./routes/posh/list-complaints/route";
import { getComplaintProcedure as poshGetComplaint } from "./routes/posh/get-complaint/route";
import { acknowledgeComplaintProcedure } from "./routes/posh/acknowledge-complaint/route";
import { startInquiryProcedure } from "./routes/posh/start-inquiry/route";
import { updateInquiryFindingsProcedure } from "./routes/posh/update-inquiry-findings/route";
import { takeActionProcedure } from "./routes/posh/take-action/route";
import { getSLADashboardProcedure } from "./routes/posh/get-sla-dashboard/route";
import { updateInvestigationReportProcedure } from "./routes/posh/update-investigation-report/route";
import { generateInvestigationReportProcedure } from "./routes/posh/generate-investigation-report/route";
import { generateAnnualReportProcedure } from "./routes/posh/generate-annual-report/route";
import { exportAnnualReportPDFProcedure } from "./routes/posh/export-annual-report-pdf/route";
import { ceoDashboardProcedure } from "./routes/admin/dashboard/ceo/route";
import { chroDashboardProcedure } from "./routes/admin/dashboard/chro/route";
import { legalDashboardProcedure } from "./routes/admin/dashboard/legal/route";
import { complaintsDetailProcedure } from "./routes/admin/dashboard/complaints-detail/route";
import { caseDetailProcedure } from "./routes/admin/dashboard/case-detail/route";
import { getNewComplaintsProcedure } from "./routes/admin/dashboard/new-complaints/route";
import { listMessagesProcedure, sendMessageProcedure as adminSendMessage } from "./routes/admin/communications/list-messages/route";
import { listDocumentsProcedure } from "./routes/admin/documents/list-documents/route";
import { dashboardStatsProcedure } from "./routes/admin/dashboard/stats/route";
import { listTrainersProcedure, searchTrainersForCommitteeProcedure } from "./routes/admin/trainers/list/route";
import { createTrainerProcedure, bulkUploadTrainersProcedure } from "./routes/admin/trainers/create/route";
import { updateTrainerProcedure, deleteTrainerProcedure, getTrainerProcedure } from "./routes/admin/trainers/update/route";
import { assignTrainerToCommitteeProcedure, removeTrainerFromCommitteeProcedure, getTrainerAssignmentsProcedure } from "./routes/admin/trainers/assign/route";
import {
  checkAccessProcedure,
  getDeclarationProcedure,
  createAndSignDeclarationProcedure,
  revokeDeclarationProcedure,
  logAccessEventProcedure,
  getAccessLogsProcedure,
  getBreachAlertsProcedure,
  updateBreachAlertProcedure,
  assignCaseRoleProcedure,
  getCaseRoleAssignmentsProcedure,
} from "./routes/posh/confidentiality/route";
import {
  createEscalationProcedure,
  listEscalationsProcedure,
  getEscalationDetailsProcedure,
  updateEscalationStatusProcedure,
  getActiveEscalationCountProcedure,
} from "./routes/emergency/escalation/route";
import {
  assessRetaliationRiskProcedure,
  getRetaliationAssessmentProcedure,
  selectProtectionMeasuresProcedure,
  triggerHRNotificationProcedure,
  updateAssessmentStatusProcedure,
  listRetaliationAssessmentsProcedure,
} from "./routes/posh/retaliation-protection/route";
import {
  getRiskConfigProcedure,
  updateRiskRuleProcedure,
  addRiskRuleProcedure,
  deleteRiskRuleProcedure,
  updateThresholdProcedure,
  updateMeasureConfigProcedure,
  addMeasureConfigProcedure,
  deleteMeasureConfigProcedure,
  updateSeniorityLevelProcedure,
  addSeniorityLevelProcedure,
  deleteSeniorityLevelProcedure,
  resetToDefaultsProcedure,
} from "./routes/posh/risk-config/route";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
  }),
  auth: createTRPCRouter({
    employeeLogin: employeeLoginProcedure,
    adminLogin: adminLoginProcedure,
    verify2FA: verify2FAProcedure,
    sendOTP: sendOTPProcedure,
    verifyOTP: verifyOTPProcedure,
    forgotPassword: forgotPasswordProcedure,
    validateSession: validateSessionProcedure,
  }),
  complaints: createTRPCRouter({
    create: createComplaintProcedure,
    list: listComplaintsProcedure,
    get: getComplaintProcedure,
    updatePreferences: updatePreferencesProcedure,
    sendMessage: sendMessageProcedure,
    generatePDF: generatePDFProcedure,
  }),
  files: createTRPCRouter({
    upload: uploadFileProcedure,
  }),
  learning: createTRPCRouter({
    getPolicy: getPolicyProcedure,
    getLearningContent: getLearningContentProcedure,
    getQuizQuestions: getQuizQuestionsProcedure,
    submitQuiz: submitQuizProcedure,
    getCertificates: getCertificatesProcedure,
    generateCertificate: generateCertificateProcedure,
    getPolicyProgress: getPolicyProgressProcedure,
    getMyQuizRule: getMyQuizRuleProcedure,
    admin: createTRPCRouter({
      getQuizRules: getQuizRulesProcedure,
      updateQuizRules: updateQuizRulesProcedure,
      updatePolicy: updatePolicyProcedure,
      updateVideoUrl: updateVideoUrlProcedure,
      listVideos: listVideosProcedure,
      createVideo: createVideoProcedure,
      deleteVideo: deleteVideoProcedure,
      listPolicyTypes: listPolicyTypesProcedure,
      addQuestion: addQuestionProcedure,
      updateQuestion: updateQuestionProcedure,
      deleteQuestion: deleteQuestionProcedure,
      getQuestionBank: getQuestionBankProcedure,
      getSettings: getLearningSettingsProcedure,
      updateSettings: updateLearningSettingsProcedure,
      listPolicies: listPoliciesProcedure,
      createPolicy: createPolicyProcedure,
      deletePolicy: deletePolicyProcedure,
      getCertificateSettings: getCertificateSettingsProcedure,
      updateCertificateSettings: updateCertificateSettingsProcedure,
    }),
  }),
  posh: createTRPCRouter({
    createComplaint: poshCreateComplaint,
    listComplaints: poshListComplaints,
    getComplaint: poshGetComplaint,
    acknowledgeComplaint: acknowledgeComplaintProcedure,
    startInquiry: startInquiryProcedure,
    updateInquiryFindings: updateInquiryFindingsProcedure,
    takeAction: takeActionProcedure,
    getSLADashboard: getSLADashboardProcedure,
    updateInvestigationReport: updateInvestigationReportProcedure,
    generateInvestigationReport: generateInvestigationReportProcedure,
    generateAnnualReport: generateAnnualReportProcedure,
    exportAnnualReportPDF: exportAnnualReportPDFProcedure,
    retaliation: createTRPCRouter({
      assessRisk: assessRetaliationRiskProcedure,
      getAssessment: getRetaliationAssessmentProcedure,
      selectMeasures: selectProtectionMeasuresProcedure,
      triggerHRNotification: triggerHRNotificationProcedure,
      updateStatus: updateAssessmentStatusProcedure,
      listAssessments: listRetaliationAssessmentsProcedure,
    }),
    riskConfig: createTRPCRouter({
      getConfig: getRiskConfigProcedure,
      updateRule: updateRiskRuleProcedure,
      addRule: addRiskRuleProcedure,
      deleteRule: deleteRiskRuleProcedure,
      updateThreshold: updateThresholdProcedure,
      updateMeasure: updateMeasureConfigProcedure,
      addMeasure: addMeasureConfigProcedure,
      deleteMeasure: deleteMeasureConfigProcedure,
      updateSeniority: updateSeniorityLevelProcedure,
      addSeniority: addSeniorityLevelProcedure,
      deleteSeniority: deleteSeniorityLevelProcedure,
      resetDefaults: resetToDefaultsProcedure,
    }),
    confidentiality: createTRPCRouter({
      checkAccess: checkAccessProcedure,
      getDeclaration: getDeclarationProcedure,
      signDeclaration: createAndSignDeclarationProcedure,
      revokeDeclaration: revokeDeclarationProcedure,
      logAccessEvent: logAccessEventProcedure,
      getAccessLogs: getAccessLogsProcedure,
      getBreachAlerts: getBreachAlertsProcedure,
      updateBreachAlert: updateBreachAlertProcedure,
      assignCaseRole: assignCaseRoleProcedure,
      getCaseRoleAssignments: getCaseRoleAssignmentsProcedure,
    }),
  }),
  admin: createTRPCRouter({
    users: createTRPCRouter({
      create: createUserProcedure,
      list: listUsersProcedure,
      update: updateUserProcedure,
    }),
    audit: createTRPCRouter({
      logEvent: logAuditEventProcedure,
      getLogs: getAuditLogsProcedure,
    }),
    cases: createTRPCRouter({
      list: listCasesProcedure,
      listAll: listAllCasesProcedure,
      getDetails: getCaseDetailsProcedure,
      assign: assignCaseProcedure,
      assignCommittee: assignCommitteeProcedure,
      assignInvestigator: assignInvestigatorProcedure,
      getAvailableCommitteeMembers: getAvailableCommitteeMembersProcedure,
      addCommitteeMember: addCommitteeMemberProcedure,
      removeCommitteeMember: removeCommitteeMemberProcedure,
      validateCommittee: validateCommitteeProcedure,
      updateStatus: updateCaseStatusProcedure,
    }),
    dashboard: createTRPCRouter({
      stats: dashboardStatsProcedure,
      ceo: ceoDashboardProcedure,
      chro: chroDashboardProcedure,
      legal: legalDashboardProcedure,
      complaintsDetail: complaintsDetailProcedure,
      caseDetail: caseDetailProcedure,
      newComplaints: getNewComplaintsProcedure,
    }),
    communications: createTRPCRouter({
      listMessages: listMessagesProcedure,
      sendMessage: adminSendMessage,
    }),
    documents: createTRPCRouter({
      listDocuments: listDocumentsProcedure,
    }),
    trainers: createTRPCRouter({
      list: listTrainersProcedure,
      search: searchTrainersForCommitteeProcedure,
      create: createTrainerProcedure,
      bulkUpload: bulkUploadTrainersProcedure,
      update: updateTrainerProcedure,
      delete: deleteTrainerProcedure,
      get: getTrainerProcedure,
      assign: assignTrainerToCommitteeProcedure,
      removeAssignment: removeTrainerFromCommitteeProcedure,
      getAssignments: getTrainerAssignmentsProcedure,
    }),
  }),
  emergency: createTRPCRouter({
    createEscalation: createEscalationProcedure,
    listEscalations: listEscalationsProcedure,
    getEscalationDetails: getEscalationDetailsProcedure,
    updateEscalationStatus: updateEscalationStatusProcedure,
    getActiveEscalationCount: getActiveEscalationCountProcedure,
  }),
});

export type AppRouter = typeof appRouter;