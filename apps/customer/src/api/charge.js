// Deprecated client-side Stripe helper.
// The SPA should call the backend at /api/v1/ps/charge/stripe instead of embedding secret keys.
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

export default async function proxyChargeRequest(payload = {}) {
  const endpoint = `${API_URL}/api/v1/ps/charge/stripe`;
  const response = await axios.post(endpoint, payload);
  return response.data;
}