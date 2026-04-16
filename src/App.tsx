/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithPopup } from "firebase/auth";
import { Toaster } from "@/components/ui/sonner";
import { ProjectProvider, useProject } from "@/context/ProjectContext";

import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/layout/PageTransition";
import Landing from "@/pages/Landing";
import ManualBuilder from "@/pages/ManualBuilder";
import Dashboard from "@/pages/Dashboard";
import Projects from "@/pages/Projects";
import Clients from "@/pages/Clients";
import Invoice from "@/pages/Invoice";
import Settings from "@/pages/Settings";
import { Button } from "@/components/ui/button";
import { Sparkles, LogIn } from "lucide-react";

const APP_VERSION = "1.0.2";

function AppContent() {
  const [user, loading] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState("dashboard");
  const { setSelection, setCurrentProject } = useProject();

  const handleAnalysisComplete = (data: any) => {
    setCurrentProject(null);
    setSelection({
      pages: data.suggestedPages,
      features: data.suggestedFeatures,
      designMultiplier: 1.2, // Premium multiplier for analyzed projects
      addons: [],
    });
    setActiveTab("create-manual");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex flex-col items-center gap-4"
        >
          <Sparkles className="h-12 w-12 text-white" />
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">Initializing Hynex OS</p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-black px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="mb-4 text-5xl font-bold tracking-tighter">HYNEX LABS</h1>
          <p className="mb-12 text-white/60">Internal Operating System for Integrated Digital Experiences</p>
          <div className="flex flex-col items-center gap-6">
            <Button
              onClick={() => signInWithPopup(auth, googleProvider)}
              className="h-14 gap-3 rounded-2xl px-10 text-lg transition-all hover:scale-105"
            >
              <LogIn className="h-5 w-5" />
              Sign in with Google
            </Button>
            <p className="text-[10px] font-mono uppercase tracking-widest text-white/40">v{APP_VERSION}</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="pl-20">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <PageTransition key="dashboard">
              <Dashboard setActiveTab={setActiveTab} />
            </PageTransition>
          )}
          {activeTab === "create" && (
            <PageTransition key="landing">
              <Landing 
                onStartManual={() => setActiveTab("create-manual")} 
                onAnalysisComplete={handleAnalysisComplete}
              />
            </PageTransition>
          )}
          {activeTab === "create-manual" && (
            <PageTransition key="manual">
              <ManualBuilder onGenerateInvoice={() => setActiveTab("invoice")} />
            </PageTransition>
          )}
          {activeTab === "projects" && (
            <PageTransition key="projects">
              <Projects setActiveTab={setActiveTab} />
            </PageTransition>
          )}
          {activeTab === "clients" && (
            <PageTransition key="clients">
              <Clients setActiveTab={setActiveTab} />
            </PageTransition>
          )}
          {activeTab === "invoice" && (
            <PageTransition key="invoice">
              <Invoice />
            </PageTransition>
          )}
          {activeTab === "settings" && (
            <PageTransition key="settings">
              <Settings />
            </PageTransition>
          )}
        </AnimatePresence>
      </main>
      <Toaster position="top-center" theme="dark" />
    </div>
  );
}

export default function App() {
  return (
    <ProjectProvider>
      <AppContent />
    </ProjectProvider>
  );
}
