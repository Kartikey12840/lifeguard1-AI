import React, { useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  auth,
  signOut,
  User as FirebaseUser
} from './firebase';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { Commitment } from './types';

// Importing Views
import LandingPage from './components/LandingPage';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import CommitmentsView from './components/CommitmentsView';
import AIBrainView from './components/AIBrainView';
import RescueModeView from './components/RescueModeView';
import LifeSimulationView from './components/LifeSimulationView';
import InsightsView from './components/InsightsView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  
  // App navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Core Data
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [customDirectives, setCustomDirectives] = useState<string>('');

  // Targets for navigation between tabs
  const [rescueTargetId, setRescueTargetId] = useState<string>('');
  const [simulateTargetId, setSimulateTargetId] = useState<string>('');

  // Handle Auth State Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      setAuthChecking(true);
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          isGuest: false
        });
      } else {
        // Check if guest session is already stored in localStorage
        const storedGuest = localStorage.getItem('lifeguard_guest_user');
        if (storedGuest) {
          setUser(JSON.parse(storedGuest));
        } else {
          setUser(null);
        }
      }
      setAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);

  // Fetch Commitments & Directives when user changes
  useEffect(() => {
    if (!user) {
      setCommitments([]);
      setCustomDirectives('');
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        if (user.isGuest) {
          // Load Guest Data
          const localComs = localStorage.getItem(`lifeguard_coms_${user.uid}`);
          const localDirectives = localStorage.getItem(`lifeguard_directives_${user.uid}`);
          setCommitments(localComs ? JSON.parse(localComs) : []);
          setCustomDirectives(localDirectives || 'I am a busy student wanting to optimize my preparation timelines.');
        } else {
          // Load Firestore Data
          const q = query(collection(db, 'commitments'), where('userId', '==', user.uid));
          const querySnapshot = await getDocs(q);
          const loadedComs: Commitment[] = [];
          querySnapshot.forEach((d) => {
            loadedComs.push({ id: d.id, ...d.data() } as Commitment);
          });
          setCommitments(loadedComs);

          // Directives doc
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setCustomDirectives(docSnap.data().directives || '');
          }
        }
      } catch (err) {
        console.error("Error loading obligations data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  // Guest login trigger
  const handleGuestLogin = () => {
    const guestUser = {
      uid: 'guest_hackathon_judge_99',
      displayName: 'Demo Judge',
      email: 'judge@hackathon.org',
      photoURL: null,
      isGuest: true
    };
    localStorage.setItem('lifeguard_guest_user', JSON.stringify(guestUser));
    setUser(guestUser);
  };

  // Sign out
  const handleLogout = async () => {
    if (user?.isGuest) {
      localStorage.removeItem('lifeguard_guest_user');
      setUser(null);
    } else {
      await signOut(auth);
    }
    setActiveTab('dashboard');
  };

  // 1. Add Commitment
  const handleAddCommitment = async (item: Omit<Commitment, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;
    const now = new Date().toISOString();
    
    const newRecord = {
      ...item,
      userId: user.uid,
      createdAt: now,
      updatedAt: now
    };

    try {
      if (user.isGuest) {
        // Save Guest
        const id = 'com_' + Math.random().toString(36).substring(2, 11);
        const saved: Commitment = { id, ...newRecord };
        const updated = [...commitments, saved];
        setCommitments(updated);
        localStorage.setItem(`lifeguard_coms_${user.uid}`, JSON.stringify(updated));
      } else {
        // Save Firestore
        const docRef = await addDoc(collection(db, 'commitments'), newRecord);
        const saved: Commitment = { id: docRef.id, ...newRecord };
        setCommitments([...commitments, saved]);
      }
    } catch (err) {
      console.error("Failed to save obligation:", err);
    }
  };

  // 2. Toggle Complete
  const handleToggleComplete = async (id: string) => {
    const updated = commitments.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          status: (c.status === 'pending' ? 'completed' : 'pending') as 'pending' | 'completed',
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    setCommitments(updated);

    try {
      if (user?.isGuest) {
        localStorage.setItem(`lifeguard_coms_${user.uid}`, JSON.stringify(updated));
      } else {
        const item = updated.find(c => c.id === id);
        if (item) {
          const docRef = doc(db, 'commitments', id);
          await updateDoc(docRef, {
            status: item.status,
            updatedAt: item.updatedAt
          });
        }
      }
    } catch (err) {
      console.error("Failed to toggle completion:", err);
    }
  };

  // 3. Delete Commitment
  const handleDeleteCommitment = async (id: string) => {
    const updated = commitments.filter(c => c.id !== id);
    setCommitments(updated);

    try {
      if (user?.isGuest) {
        localStorage.setItem(`lifeguard_coms_${user.uid}`, JSON.stringify(updated));
      } else {
        await deleteDoc(doc(db, 'commitments', id));
      }
    } catch (err) {
      console.error("Failed to delete record:", err);
    }
  };

  // 4. Save AI Directives
  const handleSaveDirectives = async (directives: string) => {
    setCustomDirectives(directives);
    try {
      if (user?.isGuest) {
        localStorage.setItem(`lifeguard_directives_${user.uid}`, directives);
      } else {
        const docRef = doc(db, 'users', user.uid);
        await setDoc(docRef, { directives }, { merge: true });
      }
    } catch (err) {
      console.error("Failed to save directives:", err);
    }
  };

  // 5. Load Demo Sandbox Data (Very critical for hackathon judges!)
  const handleLoadDemo = async () => {
    if (!user) return;
    const now = new Date().toISOString();

    const demoItems: Omit<Commitment, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        userId: user.uid,
        title: "DBMS Coursework Assignment",
        description: "Submit ER model, normalization proofs, and SQL injection prevention schema. Worth 15% overall grade.",
        type: "assignment",
        priority: "high",
        dueDate: "2026-06-30", // Tomorrow
        dueTime: "23:59",
        estimatedEffort: 5,
        status: "pending",
        riskLevel: "high",
        riskScore: 78,
        preparationSteps: [
          "Normalize mock database to 3NF/BCNF",
          "Draw and clean the entity-relationship diagrams",
          "Draft required SQL queries in local workbench"
        ],
        reminderSuggestions: ["Start this immediately. Estimated 5 hours is high workload."]
      },
      {
        userId: user.uid,
        title: "TCS Final Round Placement Interview",
        description: "Panel interview assessing DSA algorithms, OOPs, DBMS queries, and past internship projects.",
        type: "interview",
        priority: "critical",
        dueDate: "2026-07-01", // In 2 days
        dueTime: "10:00",
        estimatedEffort: 3,
        status: "pending",
        riskLevel: "critical",
        riskScore: 94,
        preparationSteps: [
          "Prepare brief, professional self-introduction script",
          "Review classic bubble, quick, and merge sorting complexities",
          "Log in 10 minutes prior on webex to inspect webcam/audio"
        ],
        reminderSuggestions: ["Critical item. Join 10 minutes early with steady internet connection."]
      },
      {
        userId: user.uid,
        title: "Electricity & Utility Bill",
        description: "Residential power invoice. Late penalty triggers in 24 hours.",
        type: "bill",
        priority: "high",
        dueDate: "2026-06-29", // Today
        dueTime: "18:00",
        estimatedEffort: 0.5,
        status: "pending",
        riskLevel: "high",
        riskScore: 82,
        preparationSteps: [
          "Check utility portal invoice amount",
          "Pay before evening timeline cutoff"
        ],
        reminderSuggestions: ["Pay before 6:00 PM tonight to avoid utility shut-off."]
      },
      {
        userId: user.uid,
        title: "Vibe2Ship Design Team Sync",
        description: "Align team on backlog review, dashboard layouts, and pitch deck draft.",
        type: "meeting",
        priority: "medium",
        dueDate: "2026-06-29", // Today
        dueTime: "19:30",
        estimatedEffort: 1.5,
        status: "pending",
        riskLevel: "low",
        riskScore: 30,
        preparationSteps: [
          "Open joint figma canvas boards",
          "Review checklist updates"
        ],
        reminderSuggestions: ["Sync design backlog details before the meeting."]
      },
      {
        userId: user.uid,
        title: "Hackathon MVP Submission Deadline",
        description: "Deploy production build on Cloud Run, complete GitHub README setup, and record pitching script.",
        type: "deadline",
        priority: "critical",
        dueDate: "2026-07-02", // In 3 days
        dueTime: "23:59",
        estimatedEffort: 12,
        status: "pending",
        riskLevel: "critical",
        riskScore: 88,
        preparationSteps: [
          "Double check final production bundle build errors",
          "Verify Firestore and firebase security rules deploy",
          "Record high-quality 2 minute video walkthrough"
        ],
        reminderSuggestions: ["High effort required. Allocate at least 4 hours daily starting today."]
      }
    ];

    try {
      if (user.isGuest) {
        // Bulk save Guest
        const updated = [...commitments];
        demoItems.forEach((item) => {
          const id = 'com_' + Math.random().toString(36).substring(2, 11);
          updated.push({
            id,
            ...item,
            createdAt: now,
            updatedAt: now
          });
        });
        setCommitments(updated);
        localStorage.setItem(`lifeguard_coms_${user.uid}`, JSON.stringify(updated));
      } else {
        // Bulk save Firestore with write batch
        const batch = writeBatch(db);
        const newSaved: Commitment[] = [];
        
        for (const item of demoItems) {
          const docRef = doc(collection(db, 'commitments'));
          const record = { id: docRef.id, ...item, createdAt: now, updatedAt: now };
          batch.set(docRef, { ...item, createdAt: now, updatedAt: now });
          newSaved.push(record);
        }
        await batch.commit();
        setCommitments([...commitments, ...newSaved]);
      }
    } catch (err) {
      console.error("Failed to load sandbox records:", err);
    }
  };

  // 6. Clear Data
  const handleClearData = async () => {
    if (!user) return;
    try {
      if (user.isGuest) {
        setCommitments([]);
        localStorage.setItem(`lifeguard_coms_${user.uid}`, JSON.stringify([]));
      } else {
        // Fetch all user docs and delete them (Firestore batch)
        const q = query(collection(db, 'commitments'), where('userId', '==', user.uid));
        const snap = await getDocs(q);
        const batch = writeBatch(db);
        snap.forEach((d) => {
          batch.delete(doc(db, 'commitments', d.id));
        });
        await batch.commit();
        setCommitments([]);
      }
    } catch (err) {
      console.error("Failed to purge records:", err);
    }
  };

  // Render Loading Splash while auth checks
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#090b11] text-slate-100 flex flex-col items-center justify-center font-sans">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center animate-pulse shadow-lg mb-4">
          <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <p className="text-xs font-mono text-slate-500 uppercase tracking-widest animate-pulse">Synchronising Sentinel Grid</p>
      </div>
    );
  }

  // Render Landing if unauthenticated
  if (!user) {
    return (
      <LandingPage
        onGuestLogin={handleGuestLogin}
        loading={loading}
        setLoading={setLoading}
      />
    );
  }

  // Active View router
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            commitments={commitments}
            onNavigate={setActiveTab}
            onSetRescueTarget={setRescueTargetId}
            onSetSimulateTarget={setSimulateTargetId}
          />
        );
      case 'commitments':
        return (
          <CommitmentsView
            commitments={commitments}
            onAddCommitment={handleAddCommitment}
            onToggleComplete={handleToggleComplete}
            onDeleteCommitment={handleDeleteCommitment}
          />
        );
      case 'brain':
        return <AIBrainView commitments={commitments} />;
      case 'rescue':
        return <RescueModeView commitments={commitments} initialTargetId={rescueTargetId} />;
      case 'simulate':
        return <LifeSimulationView commitments={commitments} initialTargetId={simulateTargetId} />;
      case 'insights':
        return <InsightsView commitments={commitments} />;
      case 'settings':
        return (
          <SettingsView
            onLoadDemo={handleLoadDemo}
            onClearData={handleClearData}
            customDirectives={customDirectives}
            onSaveDirectives={handleSaveDirectives}
          />
        );
      default:
        return (
          <DashboardView
            commitments={commitments}
            onNavigate={setActiveTab}
            onSetRescueTarget={setRescueTargetId}
            onSetSimulateTarget={setSimulateTargetId}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#090b11] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-blue-600/30">
      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // Reset targets on natural tab navigation
          if (tab !== 'rescue') setRescueTargetId('');
          if (tab !== 'simulate') setSimulateTargetId('');
        }}
        user={user}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <main id="app-main-content" className="flex-1 px-4 py-6 sm:px-8 sm:py-8 overflow-y-auto max-h-screen bg-[#090b11]">
        {/* Render actual content */}
        {renderActiveView()}
      </main>
    </div>
  );
}
