import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc, writeBatch, addDoc } from 'firebase/firestore';
import { db, auth, onAuthStateChanged, signOut } from './firebase';
import { SEED_ITEMS } from './data';
import { IdentityItem, CategoryType } from './types';
import DashboardOverview from './components/DashboardOverview';
import DocumentIngester from './components/DocumentIngester';
import JourneyTimeline from './components/JourneyTimeline';
import IdentityMap from './components/IdentityMap';
import SmartRetrieval from './components/SmartRetrieval';
import LoginPage from './components/LoginPage';
import { askGemini } from "./lib/gemini";
import { createOrUpdateUser } from "./lib/user";
import { 
  FileText, 
  Award, 
  Briefcase, 
  BookOpen, 
  Layers, 
  TrendingUp, 
  Share2, 
  Search, 
  Clock, 
  Trash2, 
  X, 
  Sparkles,
  Link as LinkIcon,
  HelpCircle,
  Database,
  Calendar,
  ChevronRight,
  ExternalLink,
  Loader2,
  LogOut,
  UserCheck
} from 'lucide-react';

const handleAI = async () => {
  const reply = await askGemini("Summarize this career profile");
  console.log(reply);
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [items, setItems] = useState<IdentityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<IdentityItem | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Monitor Auth session
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
  if (firebaseUser) {
    await createOrUpdateUser(firebaseUser);
    setUser(firebaseUser);
    loadPortfolio(firebaseUser);
  } else {
    const cachedDemo = localStorage.getItem('sygma_demo_user');
    if (cachedDemo) {
      const demoUser = JSON.parse(cachedDemo);
      setUser(demoUser);
      loadPortfolio(demoUser);
    } else {
      setUser(null);
      setItems([]);
      setLoading(false);
    }
  }
  setAuthChecking(false);
});
    return () => unsubscribe();
  }, []);










  // Load items from user-specific subcollection or Seed
  const loadPortfolio = async (currentUser: any) => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const path = `users/${currentUser.uid}/digital_identity_items`;
      const colRef = collection(db, path);
      const querySnapshot = await getDocs(colRef);
      const itemsList: IdentityItem[] = [];
      
      querySnapshot.forEach((docSnap) => {
        itemsList.push({ id: docSnap.id, ...docSnap.data() } as IdentityItem);
      });

      if (itemsList.length === 0) {
        setIsSeeding(true);
        // Save initial seeds to Firestore database for this user
        for (const item of SEED_ITEMS) {
          const docRef = doc(db, path, item.id);
          await setDoc(docRef, item);
        }
        setItems(SEED_ITEMS);
        localStorage.setItem(`local_portfolio_items_${currentUser.uid}`, JSON.stringify(SEED_ITEMS));
        setIsSeeding(false);
      } else {
        // Sort items by date descending
        const sorted = itemsList.sort((a, b) => b.date.localeCompare(a.date));
        setItems(sorted);
      }
    } catch (err) {
      console.warn("Firestore database reading failed. Reverting to persistent memory buffer:", err);
      // Memory persistence fallback
      const cachedKey = `local_portfolio_items_${currentUser.uid}`;
      const cached = localStorage.getItem(cachedKey);
      if (cached) {
        setItems(JSON.parse(cached));
      } else {
        setItems(SEED_ITEMS);
        localStorage.setItem(cachedKey, JSON.stringify(SEED_ITEMS));
      }
    } finally {
      setLoading(false);
    }
  };









  // Login handler
  const handleLoginSuccess = (loggedInUser: any, isDemo: boolean = false) => {
    if (isDemo) {
      localStorage.setItem('sygma_demo_user', JSON.stringify(loggedInUser));
    }
    setUser(loggedInUser);
    loadPortfolio(loggedInUser);
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Sign out err:", e);
    }
    localStorage.removeItem('sygma_demo_user');
    setUser(null);
    setItems([]);
  };

  // Save new ingested item
  const handleSaveItem = async (newItemData: Omit<IdentityItem, 'id' | 'createdAt'>) => {
    if (!user) return;
    const newId = `item-${Date.now()}`;
    const timestamp = Date.now();
    const itemToSave: IdentityItem = {
      id: newId,
      createdAt: timestamp,
      ...newItemData
    };

    try {
      const path = `users/${user.uid}/digital_identity_items`;
      const docRef = doc(db, path, newId);
      await setDoc(docRef, itemToSave);
      
      const updatedList = [itemToSave, ...items].sort((a, b) => b.date.localeCompare(a.date));
      setItems(updatedList);
      localStorage.setItem(`local_portfolio_items_${user.uid}`, JSON.stringify(updatedList));
    } catch (err) {
      console.error("Firestore write failed, saving to local memory bank:", err);
      const updatedList = [itemToSave, ...items].sort((a, b) => b.date.localeCompare(a.date));
      setItems(updatedList);
      localStorage.setItem(`local_portfolio_items_${user.uid}`, JSON.stringify(updatedList));
    }
  };

  // Delete item
  const handleDeleteItem = async (itemId: string) => {
    if (!user) return;
    if (!confirm('Are you sure you want to remove this credential from your digital identity?')) return;
    
    try {
      const path = `users/${user.uid}/digital_identity_items`;
      const docRef = doc(db, path, itemId);
      await deleteDoc(docRef);
      
      const updatedList = items.filter(item => item.id !== itemId);
      setItems(updatedList);
      setSelectedItem(null);
      localStorage.setItem(`local_portfolio_items_${user.uid}`, JSON.stringify(updatedList));
      alert('Milestone deleted successfully.');
    } catch (err) {
      console.error("Firestore deletion failed, removing from local memory bank:", err);
      const updatedList = items.filter(item => item.id !== itemId);
      setItems(updatedList);
      setSelectedItem(null);
      localStorage.setItem(`local_portfolio_items_${user.uid}`, JSON.stringify(updatedList));
      alert('Milestone deleted from local workspace.');
    }
  };

  // Reset demo databases to seed values
  const handleResetDatabase = async () => {
    if (!user) return;
    if (!confirm('This will wipe your active database and restore the default 2023-2026 connected student footprint. Continue?')) return;
    
    setLoading(true);
    try {
      const path = `users/${user.uid}/digital_identity_items`;
      const colRef = collection(db, path);
      const snap = await getDocs(colRef);
      for (const d of snap.docs) {
        await deleteDoc(doc(db, path, d.id));
      }

      for (const item of SEED_ITEMS) {
        const docRef = doc(db, path, item.id);
        await setDoc(docRef, item);
      }
      setItems(SEED_ITEMS);
      localStorage.setItem(`local_portfolio_items_${user.uid}`, JSON.stringify(SEED_ITEMS));
      setSelectedItem(null);
      setActiveTab('dashboard');
      alert('Digital identity ledger successfully restored.');
    } catch (err) {
      console.error("Failed to reset database:", err);
      setItems(SEED_ITEMS);
      localStorage.setItem(`local_portfolio_items_${user.uid}`, JSON.stringify(SEED_ITEMS));
      setSelectedItem(null);
      alert('Digital identity cache successfully restored.');
    } finally {
      setLoading(false);
    }
  };


  const categoriesConfig: Record<string, { bg: string; icon: any; text: string }> = {
    'Certifications': { bg: 'bg-blue-50 border-blue-200 text-blue-700', text: 'text-blue-600', icon: Award },
    'Projects': { bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', text: 'text-emerald-600', icon: Layers },
    'Internships': { bg: 'bg-amber-50 border-amber-200 text-amber-700', text: 'text-amber-600', icon: Briefcase },
    'Academics': { bg: 'bg-sky-50 border-sky-200 text-sky-700', text: 'text-sky-600', icon: BookOpen },
    'Achievements': { bg: 'bg-rose-50 border-rose-200 text-rose-700', text: 'text-rose-600', icon: TrendingUp },
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-center">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-300">Synchronizing Security Tokens...</p>
        <p className="text-xs text-slate-500 mt-1">Establishing link to decentralized ledger node.</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans text-slate-900">
      
      {/* Visual Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold font-display shadow-sm">
              Σ
            </div>
            <div>
              <span className="font-bold text-slate-800 tracking-tight text-sm sm:text-base font-display">
                Sygma<span className="text-blue-600">ID</span>
              </span>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-sm ml-2">
                IdentityCore
              </span>
            </div>
          </div>

          {/* Tab Navigation links */}
          <nav className="hidden md:flex gap-1.5">
            {[
              { id: 'dashboard', name: 'Dashboard' },
              { id: 'ingest', name: 'AI Ingester' },
              { id: 'timeline', name: 'Growth Timeline' },
              { id: 'relationships', name: 'Knowledge Graph' },
              { id: 'search', name: 'Semantic Query' }
            ].map(tab => (
              <button
                key={tab.id}
                id={`tab-${tab.id}-btn`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 border border-blue-100/30 shadow-3xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>

          {/* User profile & Reset Option */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-emerald-500" />
                {user.displayName || 'Operator'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]">{user.email || 'guest@sygma.io'}</span>
            </div>
            
            <button
              id="reset-db-btn"
              onClick={handleResetDatabase}
              title="Restore standard seeds"
              className="text-[11px] font-semibold text-slate-500 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-100 px-2.5 py-1.5 rounded-lg transition"
            >
              Reset seeds
            </button>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation row */}
      <div className="md:hidden bg-white border-b border-slate-100 overflow-x-auto py-2.5 px-4 flex gap-1.5 scrollbar-none">
        {[
          { id: 'dashboard', name: 'Dashboard' },
          { id: 'ingest', name: 'Ingest' },
          { id: 'timeline', name: 'Timeline' },
          { id: 'relationships', name: 'Graph' },
          { id: 'search', name: 'AI Search' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 shrink-0 rounded-lg text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-3xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center text-center">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-3" />
            <p className="text-sm font-semibold text-gray-700">
              {isSeeding ? 'Provisioning Cloud Firestore databases...' : 'Retrieving Digital Identity Ledger...'}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Fetching academic credentials, resumes, and knowledge links.</p>
          </div>
        ) : (
          <div className="transition-all duration-300">
            {activeTab === 'dashboard' && (
              <DashboardOverview 
                items={items} 
                onSelectItem={setSelectedItem} 
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'ingest' && (
              <DocumentIngester 
                onSaveItem={handleSaveItem} 
                existingItems={items}
              />
            )}
            {activeTab === 'timeline' && (
              <JourneyTimeline 
                items={items} 
                onSelectItem={setSelectedItem}
              />
            )}
            {activeTab === 'relationships' && (
              <IdentityMap 
                items={items} 
                onSelectItem={setSelectedItem}
              />
            )}
            {activeTab === 'search' && (
              <SmartRetrieval 
                items={items} 
                onSelectItem={setSelectedItem}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer System Credits */}
      <footer className="bg-white border-t border-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <span>© 2026 IdentityCore • Intelligent Digital Identity Ledger</span>
          <div className="flex gap-4">
            <span className="flex items-center gap-1">
              <Database className="w-3.5 h-3.5" />
              Firestore Active
            </span>
            <span>Gemini 2.5 Cognitive Engine</span>
          </div>
        </div>
      </footer>

      {/* Beautiful Inspection Modal Drawer (Full Document Detail Preview) */}
      {selectedItem && (
        <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div 
            id="detail-modal"
            className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-50 flex items-start justify-between bg-slate-50/50">
              <div className="space-y-1">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${categoriesConfig[selectedItem.category]?.bg}`}>
                  {selectedItem.category}
                </span>
                <h3 className="text-base font-bold text-gray-950 tracking-tight leading-snug mt-1">{selectedItem.title}</h3>
                <p className="text-xs text-gray-500 font-medium">{selectedItem.organization} • {selectedItem.date}</p>
              </div>
              <button 
                id="close-modal-btn"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              
              {/* Abstract Summary */}
              <div className="space-y-1.5">
                <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Professional Abstract Summary</h4>
                <p className="text-xs text-gray-700 leading-relaxed bg-blue-50/30 border border-blue-100/30 p-4 rounded-xl">
                  {selectedItem.description}
                </p>
              </div>

              {/* Extracted Skills */}
              <div className="space-y-2">
                <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Identified Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedItem.skills?.map((skill, idx) => (
                    <span 
                      key={idx}
                      className="text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200 px-3 py-1 rounded-lg"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Original Raw text logs (Crucial requirement: keeping files in original format) */}
              <div className="space-y-1.5">
                <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Original Ingested Text / Transcript Logs</h4>
                <div className="bg-slate-900 border border-slate-950 text-slate-100 p-4 rounded-2xl font-mono text-[11px] leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {selectedItem.rawText || 'No original log details captured.'}
                </div>
              </div>

              {/* Document connections */}
              <div className="space-y-2">
                <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Established Semantic Ties</h4>
                {selectedItem.connections?.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No connections established for this milestone yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedItem.connections?.map((conn, idx) => {
                      const targetConfig = categoriesConfig[conn.targetCategory] || { bg: 'bg-gray-100' };
                      return (
                        <div key={idx} className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-1 flex flex-col justify-between">
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-xs font-bold text-gray-900 line-clamp-1">To: {conn.targetTitle}</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border shrink-0 ${targetConfig.bg}`}>
                              {conn.type}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-500 leading-normal">{conn.description}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* External portfolio URLs */}
              {selectedItem.portfolioUrl && (
                <div className="space-y-1.5 pt-2">
                  <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">External Reference Link</h4>
                  <a 
                    href={selectedItem.portfolioUrl} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {selectedItem.portfolioUrl}
                  </a>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="p-5 border-t border-gray-50 flex justify-between bg-slate-50/30">
              <button
                id="delete-item-btn"
                onClick={() => handleDeleteItem(selectedItem.id)}
                className="px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition duration-150 flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Remove Milestone
              </button>
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
