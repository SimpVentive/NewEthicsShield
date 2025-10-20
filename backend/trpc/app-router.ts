import { createTRPCRouter } from "./create-context";
import hiRoute from "./routes/example/hi/route";
import { employeeLoginProcedure } from "./routes/auth/employee-login/route";
import { verify2FAProcedure } from "./routes/auth/verify-2fa/route";
import { sendOTPProcedure } from "./routes/auth/send-otp/route";
import { verifyOTPProcedure } from "./routes/auth/verify-otp/route";
import { forgotPasswordProcedure } from "./routes/auth/forgot-password/route";
import { createComplaintProcedure } from "./routes/complaints/create/route";
import { listComplaintsProcedure } from "./routes/complaints/list/route";
import { getComplaintProcedure } from "./routes/complaints/get/route";
import { uploadFileProcedure } from "./routes/files/upload/route";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
  }),
  auth: createTRPCRouter({
    employeeLogin: employeeLoginProcedure,
    verify2FA: verify2FAProcedure,
    sendOTP: sendOTPProcedure,
    verifyOTP: verifyOTPProcedure,
    forgotPassword: forgotPasswordProcedure,
  }),
  complaints: createTRPCRouter({
    create: createComplaintProcedure,
    list: listComplaintsProcedure,
    get: getComplaintProcedure,
  }),
  files: createTRPCRouter({
    upload: uploadFileProcedure,
  }),
});

export type AppRouter = typeof appRouter;