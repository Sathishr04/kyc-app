import React, { useState } from 'react';
import { 
  Camera, Upload, CheckCircle, CreditCard, ShieldCheck, 
  ArrowRight, Globe, User, Landmark, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactDOM from 'react-dom/client';
import './AppGem.css'; // This line loads the Tailwind styles


// --- Sub-Components (Pages) ---

const WelcomePage = ({ next }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-6">
    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
      <Landmark className="text-blue-600 w-10 h-10" />
    </div>
    <h1 className="text-3xl font-bold text-gray-900">Welcome to OneWorld Banking</h1>
    <p className="text-gray-500 max-w-xs mx-auto">Apply for your global credit card in under 2 minutes using our AI-powered KYC.</p>
    <button onClick={next} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition">
      Get Started <ArrowRight size={20} />
    </button>
  </motion.div>
);

const UploadID = ({ next, setData }) => {
  const handleFile = (e) => {
    setData(prev => ({ ...prev, idImage: e.target.files[0].name }));
    next();
  };
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Step 1: Identity Document</h2>
      <p className="text-gray-500">Upload your Government ID. Our AI will automatically detect your country.</p>
      <label className="border-2 border-dashed border-gray-200 rounded-2xl p-10 flex flex-col items-center cursor-pointer hover:border-blue-400 transition">
        <Upload className="text-blue-500 mb-4" size={40} />
        <span className="font-medium text-gray-700">Click to upload Passport or ID</span>
        <input type="file" className="hidden" onChange={handleFile} />
      </label>
    </div>
  );
};

const SelfieCheck = ({ next }) => (
  <div className="space-y-6 text-center">
    <h2 className="text-2xl font-bold">Step 2: Liveness Check</h2>
    <p className="text-gray-500">Position your face in the frame to verify your identity.</p>
    <div className="w-64 h-64 rounded-full border-4 border-blue-500 mx-auto overflow-hidden bg-gray-100 flex items-center justify-center relative">
      <Camera size={48} className="text-gray-300" />
      <div className="absolute inset-0 border-[16px] border-white opacity-20 animate-pulse"></div>
    </div>
    <button onClick={next} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold">Capture & Verify</button>
  </div>
);

const KYCProcessing = ({ next }) => {
  React.useEffect(() => { setTimeout(next, 3000); }, [next]);
  return (
    <div className="text-center space-y-6 py-10">
      <div className="relative w-20 h-20 mx-auto">
        <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <h2 className="text-2xl font-bold">AI Verification in Progress</h2>
      <p className="text-gray-500">Detecting country regulations and verifying your document against local databases...</p>
    </div>
  );
};

const ChooseCard = ({ next, setData }) => {
  const cards = [
    { id: 'platinum', name: 'Global Platinum', color: 'bg-gray-900', perks: 'No FX Fees' },
    { id: 'gold', name: 'World Rewards', color: 'bg-yellow-600', perks: '3% Travel Cashback' }
  ];
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Choose Your Card</h2>
      <div className="space-y-4">
        {cards.map(c => (
          <div key={c.id} onClick={() => { setData(p => ({...p, card: c.name})); next(); }} 
               className={`${c.color} p-6 rounded-2xl text-white cursor-pointer hover:scale-[1.02] transition shadow-lg`}>
            <div className="flex justify-between items-start mb-8">
              <CreditCard size={32} />
              <Globe size={20} className="opacity-50" />
            </div>
            <p className="text-xl font-bold">{c.name}</p>
            <p className="text-xs opacity-70">{c.perks}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const ReviewComplete = ({ data }) => (
  <div className="space-y-6">
    <div className="bg-green-50 p-6 rounded-2xl flex items-center gap-4">
      <CheckCircle className="text-green-600" size={32} />
      <div>
        <h3 className="font-bold text-green-900">Application Success!</h3>
        <p className="text-green-700 text-sm">Your identity has been verified globally.</p>
      </div>
    </div>
    <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
      <h3 className="font-bold border-b pb-2">Application Summary</h3>
      <div className="flex justify-between text-sm"><span className="text-gray-500">Document</span> <span>{data.idImage}</span></div>
      <div className="flex justify-between text-sm"><span className="text-gray-500">Card Selected</span> <span>{data.card}</span></div>
      <div className="flex justify-between text-sm"><span className="text-gray-500">KYC Status</span> <span className="text-green-600 font-bold uppercase">Passed</span></div>
    </div>
    <button className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold">Go to Dashboard</button>
  </div>
);

// --- Main Application Controller ---

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ idImage: '', card: '' });

  const nextStep = () => setStep(s => s + 1);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
        
        {/* Top Progress Bar */}
        <div className="h-1 bg-gray-100 flex">
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <div key={s} className={`h-full transition-all duration-500 ${step >= s ? 'bg-blue-600 w-1/6' : 'w-0'}`} />
          ))}
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 0 && <WelcomePage next={nextStep} key="0" />}
            {step === 1 && <UploadID next={nextStep} setData={setData} key="1" />}
            {step === 2 && <SelfieCheck next={nextStep} key="2" />}
            {step === 3 && <KYCProcessing next={nextStep} key="3" />}
            {step === 4 && <ChooseCard next={nextStep} setData={setData} key="4" />}
            {step === 5 && <ReviewComplete data={data} key="5" />}
          </AnimatePresence>
        </div>

        {/* Branding Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-400 text-xs">
            <ShieldCheck size={14} />
            Secure Global End-to-End Encryption
          </div>
        </div>
      </div>
    </div>
  );
}