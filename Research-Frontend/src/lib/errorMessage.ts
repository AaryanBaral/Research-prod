import axios from "axios";

const offlineMessage =
  "We couldn't connect to the server. Please check your internet connection and try again.";

const serviceMessage =
  "The server is having trouble right now. Please wait a moment and try again.";

export const getUserFacingErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const responseMessage = error.response?.data?.error;
    if (typeof responseMessage === "string" && responseMessage.trim()) {
      return responseMessage;
    }

    if (!error.response) {
      return offlineMessage;
    }

    if (error.response.status >= 500) {
      return serviceMessage;
    }

    if (typeof error.message === "string" && error.message.trim()) {
      return error.message;
    }
  }

  if (error instanceof TypeError) {
    return offlineMessage;
  }

  if (error instanceof Error) {
    if (
      error.message.includes("Failed to fetch") ||
      error.message.includes("Network Error") ||
      error.message.includes("Load failed")
    ) {
      return offlineMessage;
    }

    if (error.message.trim()) {
      return error.message;
    }
  }

  return fallback;
};
