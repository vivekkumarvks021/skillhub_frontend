export const getApiErrorMessage = (
  error,
  fallbackMessage = "Something went wrong. Please try again.",
) => {
  if (!error) {
    return fallbackMessage;
  }

  if (error.status === "FETCH_ERROR") {
    return "Unable to connect to the server.";
  }

  if (error.status === "TIMEOUT_ERROR") {
    return "Request timed out. Please try again.";
  }

  if (typeof error.data?.message === "string") {
    return error.data.message;
  }

  if (typeof error.message === "string") {
    return error.message;
  }

  return fallbackMessage;
};
