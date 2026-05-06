import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { extractID, verifyKYC, sendChatMessage, applyForCard } from '../services/api';

const SESSION_ID = uuidv4();

export const STEPS = {
  WELCOME:   'welcome',
  UPLOAD:    'upload',
  ANALYZING: 'analyzing',
  KYC:       'kyc',
  CARD_SEL:  'card_select',
  REVIEW:    'review',
  DONE:      'done',
};

export function useChat() {
  const [messages,     setMessages]     = useState([]);
  const [step,         setStep]         = useState(STEPS.WELCOME);
  const [isTyping,     setIsTyping]     = useState(false);
  const [extractedData, setExtracted]   = useState(null);
  const [kycResult,    setKycResult]    = useState(null);
  const [application,  setApplication]  = useState(null);

  const addMsg = useCallback((msg) => {
    setMessages(prev => [...prev, { id: uuidv4(), ts: new Date(), ...msg }]);
  }, []);

  const botMsg = useCallback((content, extra = {}) => {
    addMsg({ role: 'bot', content, ...extra });
  }, [addMsg]);

  const userMsg = useCallback((content) => {
    addMsg({ role: 'user', content });
  }, [addMsg]);

  const startConversation = useCallback(() => {
    botMsg('👋 Welcome to NovaBanc Card Application! I support applicants from 190+ countries. To get started, please upload your government-issued ID — passport, national ID, or driver\'s license all work great.', { type: 'welcome' });
    setStep(STEPS.UPLOAD);
  }, [botMsg]);

  const handleIDUpload = useCallback(async (file) => {
    userMsg(`📎 ${file.name}`);
    setStep(STEPS.ANALYZING);
    setIsTyping(true);
    botMsg('Analyzing your document with AI…', { type: 'analyzing' });

    try {
      const data = await extractID(file);
      setExtracted(data);
      botMsg('', { type: 'id_extracted', data });
      setStep(STEPS.KYC);
      setIsTyping(true);

      // Auto-run KYC
      botMsg(`Running KYC verification via **${data.kyc_provider}**…`, { type: 'kyc_running' });
      const kyc = await verifyKYC(data);
      setKycResult(kyc);
      setIsTyping(false);
      botMsg('', { type: 'kyc_done', data: kyc });
      setStep(STEPS.CARD_SEL);
      botMsg('KYC passed ✅ Which card would you like to apply for?', { type: 'card_prompt' });
    } catch (err) {
      setIsTyping(false);
      setStep(STEPS.UPLOAD);
      botMsg(`Sorry, I couldn't read that document. ${err?.response?.data?.detail || 'Please try a clearer photo.'}`);
    }
  }, [userMsg, botMsg]);

  const selectCard = useCallback(async (cardType) => {
    userMsg(cardType.charAt(0).toUpperCase() + cardType.slice(1) + ' card');
    setIsTyping(true);
    setStep(STEPS.REVIEW);

    try {
      const result = await applyForCard({
        session_id:     SESSION_ID,
        card_type:      cardType,
        extracted_data: extractedData,
        kyc_result:     kycResult,
      });
      setApplication(result);
      setIsTyping(false);
      botMsg('', { type: 'application_done', data: result });
      setStep(STEPS.DONE);
    } catch (err) {
      setIsTyping(false);
      botMsg(`Application error: ${err?.response?.data?.detail || 'Please try again.'}`);
    }
  }, [userMsg, botMsg, extractedData, kycResult]);

  const sendTextMessage = useCallback(async (text) => {
    userMsg(text);
    setIsTyping(true);
    try {
      const res = await sendChatMessage(SESSION_ID, text, step);
      setIsTyping(false);
      botMsg(res.reply);
    } catch {
      setIsTyping(false);
      botMsg("I'm having trouble connecting right now. Please try again.");
    }
  }, [userMsg, botMsg, step]);

  return {
    messages, step, isTyping, extractedData, kycResult, application,
    startConversation, handleIDUpload, selectCard, sendTextMessage,
  };
}
