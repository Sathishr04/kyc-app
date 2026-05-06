import React, { useState } from 'react';
import { 
  Camera, Upload, CheckCircle, CreditCard, ShieldCheck, 
  ArrowRight, Globe, Zap, Shield, Star, Wallet, ChevronRight, Landmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './AppGem.css';

// --- Global Theme Components ---

const ProgressHeader = ({ step }) => {
  const progress = (step / 6) * 100;
  return (
    <div className="px-8 pt-8 pb-4">
      <div className="flex justify-between text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-2">
        <span>Step {step + 1} of 7</span>
        <span>{Math.round(progress)}% Complete</span>
      </div>
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-blue-600 to-indigo-600"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  );
};

// --- Screen Components ---

const WelcomePage = ({ next }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-6">
    <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
      <Landmark className="text-blue-600 w-10 h-10" />
    </div>
    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">OneWorld Banking</h1>
    <p className="text-gray-500 max-w-xs mx-auto leading-relaxed">Apply for your global credit card in under 2 minutes using our AI-powered KYC.</p>
    <button onClick={next} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
      Get Started <ArrowRight size={20} />
    </button>
  </motion.div>
);

const UploadID = ({ next, setData }) => {
  const [isSimulating, setIsSimulating] = useState(false);

  const handleUpload = () => {
    setIsSimulating(true);
    // Simulating AI analyzing the ID
    setTimeout(() => {
      setData(prev => ({ ...prev, idType: 'Passport' }));
      next();
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Identity Document</h2>
      <p className="text-sm text-gray-500">Upload your ID. Our AI will automatically detect the country and extract details.</p>
      <div 
        onClick={!isSimulating ? handleUpload : null}
        className="border-2 border-dashed border-gray-200 rounded-3xl p-12 flex flex-col items-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group"
      >
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
          <Upload className="text-gray-400 group-hover:text-blue-600" size={32} />
        </div>
        <span className="font-semibold text-gray-700">{isSimulating ? 'Reading Document...' : 'Click to Upload ID'}</span>
        <p className="text-xs text-gray-400 mt-2">Supports JPG, PNG or PDF</p>
      </div>
    </div>
  );
};

const SelfieCheck = ({ next }) => {
  const [isCaptured, setIsCaptured] = useState(false);

  const handleCapture = () => {
    setIsCaptured(true);
    setTimeout(next, 1500);
  };

  return (
    <div className="space-y-6 text-center">
      <h2 className="text-2xl font-bold">Liveness Check</h2>
      <p className="text-sm text-gray-500">Position your face in the frame to verify identity.</p>
      <div className="w-56 h-56 rounded-full border-4 border-blue-600 mx-auto overflow-hidden bg-gray-50 flex items-center justify-center relative shadow-inner">
        <Camera size={48} className="text-gray-200" />
        <div className="absolute inset-0 bg-blue-600 opacity-5 animate-pulse"></div>
      </div>
      <button onClick={handleCapture} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold">
        {isCaptured ? 'Matching...' : 'Verify Face'}
      </button>
    </div>
  );
};

const KYCProcessing = ({ next }) => {
  React.useEffect(() => { setTimeout(next, 3000); }, [next]);
  return (
    <div className="text-center space-y-6 py-10">
      <div className="relative w-20 h-20 mx-auto">
        <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <h2 className="text-2xl font-bold">Global Verification</h2>
      <p className="text-sm text-gray-500 px-4">Connecting to international identity databases and checking compliance rules...</p>
    </div>
  );
};

const CardSelection = ({ next, setData, currentData }) => {
  const cards = [
    { id: 'plat', name: 'Infinite Platinum', perks: 'Zero FX fees • Airport Lounge', color: 'bg-slate-900', icon: Shield },
    { id: 'gold', name: 'Global Rewards', perks: '5% Cashback • Insurance', color: 'bg-amber-500', icon: Star },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Choose your card</h2>
      <div className="space-y-3">
        {cards.map(c => (
          <div key={c.id} onClick={() => setData(prev => ({ ...prev, card: c.name }))} 
               className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${currentData.card === c.name ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-blue-200'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${c.color} text-white`}><c.icon size={20} /></div>
              <div className="flex-1"><h3 className="font-bold text-sm">{c.name}</h3><p className="text-[10px] text-gray-500">{c.perks}</p></div>
              {currentData.card === c.name && <CheckCircle className="text-blue-600" size={18} />}
            </div>
          </div>
        ))}
      </div>
      <button onClick={next} disabled={!currentData.card} className="w-full bg-blue-600 disabled:opacity-50 text-white py-4 rounded-2xl font-bold">Confirm Selection</button>
    </div>
  );
};

const ReviewPage = ({ next, data }) => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Review Application</h2>
    <div className="bg-gray-50 rounded-2xl p-5 space-y-4 border border-gray-100 text-sm">
      <div className="flex justify-between"><span className="text-gray-500">ID Status</span><span className="font-bold text-green-600 uppercase text-[10px]">Verified</span></div>
      <div className="flex justify-between"><span className="text-gray-500">Selected Card</span><span className="font-bold">{data.card}</span></div>
      <div className="flex justify-between"><span className="text-gray-500">Region</span><span className="font-bold">Global (Multi-Currency)</span></div>
    </div>
    <button onClick={next} className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
      Issue My Card <ChevronRight size={20} />
    </button>
  </div>
);

const SuccessPage = () => (
  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-10 space-y-6">
    <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto shadow-lg shadow-green-100">
      <CheckCircle size={40} />
    </div>
    <h2 className="text-3xl font-bold">Success!</h2>
    <p className="text-sm text-gray-500">Your virtual card is now active. Check your email for next steps.</p>
    <div className="bg-gray-900 p-6 rounded-3xl text-white text-left relative overflow-hidden h-40 flex flex-col justify-between">
        <div className="flex justify-between items-start">
            <Zap className="text-blue-400" size={24} />
            <Globe className="opacity-20" size={40} />
        </div>
        <div>
            <p className="text-xs opacity-50 uppercase tracking-widest">Virtual Card</p>
            <p className="text-lg font-mono mt-1">**** **** **** 4292</p>
        </div>
    </div>
    <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold">View Dashboard</button>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ idType: '', card: '' });

  const nextStep = () => setStep(s => s + 1);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.1)] overflow-hidden border border-gray-100">
        
        {step < 6 && <ProgressHeader step={step} />}

        <div className="px-8 pb-12 pt-4">
          <AnimatePresence mode="wait">
            {step === 0 && <WelcomePage next={nextStep} key="w" />}
            {step === 1 && <UploadID next={nextStep} setData={setData} key="u" />}
            {step === 2 && <SelfieCheck next={nextStep} key="s" />}
            {step === 3 && <KYCProcessing next={nextStep} key="p" />}
            {step === 4 && <CardSelection next={nextStep} setData={setData} currentData={data} key="c" />}
            {step === 5 && <ReviewPage next={nextStep} data={data} key="r" />}
            {step === 6 && <SuccessPage key="success" />}
          </AnimatePresence>
        </div>

        <div className="p-4 bg-gray-50 text-center flex items-center justify-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
          <ShieldCheck size={12} /> Powered by OneWorld AI Compliance
        </div>
      </div>
    </div>
  );
}