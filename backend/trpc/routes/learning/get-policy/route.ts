import { publicProcedure } from "../../../create-context";
import { z } from "zod";

export const getPolicyProcedure = publicProcedure
  .input(
    z.object({
      version: z.string().optional(),
    })
  )
  .query(async ({ input }) => {
    return {
      content: `# Aparna Ethics Shield - Code of Conduct

## Introduction

At Aparna Enterprises, we are committed to maintaining the highest standards of ethical conduct...`,
      version: "1.0",
      effectiveDate: "2025-01-01",
      lastUpdated: "2025-01-01",
    };
  });
