const GENERIC_MESSAGE = 'Something went wrong. Please try again.';
const NETWORK_MESSAGE = 'Cannot reach the server. Check your connection and try again.';

// With responseType 'blob' an error body arrives as a Blob. Turn it back into the parsed JSON so getErrorInfo can read it.
export async function readBlobError(error) {
  const data = error?.response?.data;
  if (data instanceof Blob) {
    try {
      error.response.data = JSON.parse(await data.text());
    } catch {
      error.response.data = undefined;
    }
  }
  return error;
}

export function getErrorInfo(error) {
  const data = error?.response?.data;
  if (!error?.response) return { message: NETWORK_MESSAGE, errors: {} };
  return {
    message: typeof data?.message === 'string' ? data.message : GENERIC_MESSAGE,
    errors: data?.errors && typeof data.errors === 'object' ? data.errors : {},
  };
}
