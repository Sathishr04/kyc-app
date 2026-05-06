import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const extractID = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/kyc/extract', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const verifyKYC = async (extractedData) => {
  const { data } = await api.post('/kyc/verify', extractedData);
  return data;
};

export const sendChatMessage = async (sessionId, message, step) => {
  const { data } = await api.post('/chat/message', {
    session_id: sessionId,
    message,
    step,
  });
  return data;
};

export const applyForCard = async (payload) => {
  const { data } = await api.post('/card/apply', payload);
  return data;
};
