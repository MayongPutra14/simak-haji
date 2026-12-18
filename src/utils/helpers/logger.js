export const getSafeErrorMessage = (error, fallback = 'Terjadi kesalahan.') => {
  if (!error) return fallback;
  if (typeof error === 'string') return error;

  const serverMessage = error.response?.data?.message;
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }

  if (typeof error.message === 'string' && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

// log only safe messages, never full error objects containing request config/headers
export const logSafeError = (context, error) => {
  const message = getSafeErrorMessage(error, 'Unknown error');
  console.error(context, message);
};
