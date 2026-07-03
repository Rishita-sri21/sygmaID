import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from '../firebase';
import { 
  Sparkles, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Chrome, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Database,
  Fingerprint,
  Cpu,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (user: any, isDemo?: boolean) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // States for UX feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Background floating particle generation
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; duration: number }>>([]);
  
  useEffect(() => {
    // Populate starfield coordinates
    const list = Array.from({ length: 45 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.5 + 1,
      duration: Math.random() * 8 + 4
    }));
    setParticles(list);
  }, []);

  // Real Email/Password login
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please fill in all security fields.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      if (isSignUp) {
        // Register
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        setSuccessMsg('Cosmic ledger record created successfully! Syncing IdentityCore...');
        setTimeout(() => {
          onLoginSuccess(userCredential.user);
        }, 1200);
      } else {
        // Sign In
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        setSuccessMsg('Digital identity credentials verified.');
        setTimeout(() => {
          onLoginSuccess(userCredential.user);
        }, 800);
      }
    } catch (error: any) {
      console.error('Firebase Auth Error:', error);
      let humanizedMessage = error.message;
      if (error.code === 'auth/invalid-credential') {
        humanizedMessage = 'The login details entered do not match any authorized identity.';
      } else if (error.code === 'auth/email-already-in-use') {
        humanizedMessage = 'This email node is already registered in the SygmaID network.';
      } else if (error.code === 'auth/weak-password') {
        humanizedMessage = 'Passkey must consist of at least 6 secure characters.';
      }
      setErrorMsg(humanizedMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Real Google Sign-In Popup
  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setSuccessMsg(`Welcome, external node verified: ${result.user.displayName}`);
      setTimeout(() => {
        onLoginSuccess(result.user);
      }, 1000);
    } catch (error: any) {
      console.error('Google Sign In Error:', error);
      if (error.code === 'auth/popup-blocked') {
        setErrorMsg('The sign-in popup was blocked. Please enable popups or use the Instant Demo access.');
      } else {
        setErrorMsg(error.message || 'Google authorization sequence terminated.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Immediate Sandbox Bypass (for lightning-fast preview evaluation)
  const handleDemoBypass = () => {
    setErrorMsg(null);
    setSuccessMsg('Initializing sandbox telemetry. Booting profile...');
    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess({
        uid: 'demo-user-sygma',
        email: 'workspace.operator@sygma.io',
        displayName: 'Sygma Operator',
        photoURL: null
      }, true);
    }, 1000);
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 flex flex-col justify-center items-center overflow-hidden font-sans select-none">
      
      {/* Absolute Cosmic Animated Grid Backdrop */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35" />
      
      {/* Ambient radial glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />
      
      {/* Starfield Layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute bg-white rounded-full opacity-35"
            style={{
              top: `${p.y}%`,
              left: `${p.x}%`,
              width: p.size,
              height: p.size,
            }}
            animate={{
              opacity: [0.1, 0.7, 0.1],
              scale: [1, 1.4, 1]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Floating Network Constellation Line effect (decorative SVGs) */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <svg className="w-full h-full">
          <motion.path 
            d="M -100 200 C 300 100, 600 400, 1500 150" 
            stroke="url(#neonGradient)" 
            strokeWidth="1.5" 
            fill="none"
            animate={{
              strokeDashoffset: [1000, 0]
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
            strokeDasharray="15, 15"
          />
          <defs>
            <linearGradient id="neonGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Login Card Panel */}
      <div className="relative z-10 w-full max-w-md px-4">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white font-extrabold text-2xl mb-4 shadow-[0_0_30px_rgba(37,99,235,0.4)] border border-blue-400/20"
          >
            Σ
          </motion.div>
          <motion.h1 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent"
          >
            SYGMA<span className="text-blue-500 font-bold">ID</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 5, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xs text-slate-400 mt-1 font-medium tracking-wide uppercase flex items-center justify-center gap-1.5"
          >
            <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
            Decentralized Career Path Intelligence
          </motion.p>
        </div>

        {/* Content Box */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-950/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
        >
          {/* Subtle glow border effect */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

          <div className="mb-6 flex justify-between items-center border-b border-slate-900 pb-4">
            <h2 className="text-sm font-bold text-slate-200">
              {isSignUp ? "Create Digital Key" : "Verify Authority Node"}
            </h2>
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition"
            >
              {isSignUp ? "Have key? Login" : "Register Node"}
            </button>
          </div>

          {/* Feedback messages */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-3 bg-rose-950/40 border border-rose-800/40 text-rose-300 rounded-xl text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-3 bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 rounded-xl text-xs flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secure credentials form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="E.g., Dr. Elizabeth Shaw"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-cyan-500/50 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Identity Node Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="name@sygma.io"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-cyan-500/50 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Passkey String</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-cyan-500/50 rounded-xl py-2.5 pl-10 pr-10 text-xs font-medium text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300 transition"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(37,99,235,0.2)] disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isSignUp ? "Authorize Registry" : "Decrypt Core Ledger"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Third-Party real Auth Integrators */}
          <div className="relative my-6 text-center">
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-slate-900" />
            <span className="relative bg-slate-950 px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Real Authenticator Proxy
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {/* Real Google Auth */}
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              type="button"
              className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
            >
              <Chrome className="w-4 h-4 text-cyan-400" />
              <span>Sign In with Google</span>
            </button>

            {/* Sandbox Direct Entry Bypass for ease of use in blocked popups */}
            <button
              onClick={handleDemoBypass}
              disabled={isLoading}
              type="button"
              className="w-full bg-gradient-to-r from-indigo-950 to-slate-900 hover:from-indigo-900 hover:to-slate-800 border border-indigo-500/20 hover:border-indigo-500/30 text-indigo-200 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer shadow-3xs"
            >
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Instant Demo Operator Gateway</span>
            </button>
          </div>

          {/* Secure Terminal Logs (No tech larping, just actual helpful configuration tip) */}
          <div className="mt-6 p-3 bg-slate-900/40 border border-slate-800/40 rounded-xl text-[10px] text-slate-500 space-y-1.5 font-mono">
            <div className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Security Guard Activated</span>
            </div>
            <p className="leading-relaxed">This ledger uses direct Firebase Auth sessions paired with secure Firestore rules.</p>
          </div>
        </motion.div>

        {/* System copyright indicator */}
        <p className="text-center text-[10px] text-slate-600 mt-6 tracking-wide uppercase">
          Sygma Network Protocol v3.8 • 256-Bit Encrypted
        </p>
      </div>
    </div>
  );
}
