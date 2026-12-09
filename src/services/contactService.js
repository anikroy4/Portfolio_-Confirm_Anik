const DEFAULT_WEB3FORMS_KEY = 'e4106535-020e-4d43-8efc-40bf4f2e77e9';

export async function submitContactMessage(formElement, source = 'portfolio') {
  const formData = new FormData(formElement);
  const payload = {
    name: String(formData.get('name') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    message: String(formData.get('message') || '').trim(),
    source
  };

  try {
    const apiResponse = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const contentType = apiResponse.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const apiData = await apiResponse.json();
      if (apiResponse.ok && apiData?.success) {
        return { success: true, message: 'Form Submitted Successfully', data: apiData };
      }
      if (apiResponse.status >= 400 && apiResponse.status < 500) {
        return {
          success: false,
          message: apiData?.message || 'Please check your input and try again.'
        };
      }
    }
  } catch {
    // Fall through to direct Web3Forms fallback if /api/contact is unavailable
  }

  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || DEFAULT_WEB3FORMS_KEY;
  formData.append('access_key', accessKey);

  const fallbackResponse = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    body: formData
  });
  const fallbackData = await fallbackResponse.json();

  if (fallbackData.success) {
    return { success: true, message: 'Form Submitted Successfully', data: fallbackData };
  }

  return {
    success: false,
    message: fallbackData.message || 'Error submitting form'
  };
}
