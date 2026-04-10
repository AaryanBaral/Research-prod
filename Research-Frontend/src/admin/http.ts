import { getUserFacingErrorMessage } from "@/lib/errorMessage";

export const getErrorMessage = (error: unknown, fallback: string) =>
  getUserFacingErrorMessage(error, fallback);
