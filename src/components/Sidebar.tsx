import React from 'react';
import {
  LayoutDashboard,
  Calendar,
  Brain,
  LifeBuoy,
  FlaskConical,
  TrendingUp,
  Settings,
  LogOut,
  Shield,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: {
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null;
  onLogout: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  sidebarOpen,
  setSidebarOpen
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'commitments', label: 'Commitments', icon: Calendar },
    { id: 'brain', label: 'AI Brain', icon: Brain },
    { id: 'rescue', label: 'Rescue Mode', icon: LifeBuoy, accent: 'text-red-400 bg-red-950/20 border-red-500/20' },
    { id: 'simulate', label: 'Life Simulation', icon: FlaskConical },
    { id: 'insights', label: 'Insights', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setSidebarOpen(false); // Close on mobile after selection
  };

  return (
    <>
      {/* Mobile Toggle Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#0d1017] border-b border-slate-800 text-slate-100 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center">
            <Shield className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">LifeGuard AI</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 text-slate-300"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 w-64 bg-[#0d1017] border-r border-slate-800/80 p-5 flex flex-col justify-between z-50 transition-transform duration-300 transform md:translate-x-0 md:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6">
          {/* Logo */}
          <div className="hidden md:flex items-center gap-3 px-2 py-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/10">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-slate-200 block text-md leading-none">LifeGuard AI</span>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mt-1 block">Autonomous Triage</span>
            </div>
          </div>

          <div className="border-t border-slate-800/60 hidden md:block" />

          {/* Nav Links */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-200 relative group ${
                    isActive
                      ? 'bg-slate-800 text-slate-100 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {/* Left accent border */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-gradient-to-b from-blue-500 to-purple-500 rounded-r" />
                  )}

                  <Icon
                    className={`w-4.5 h-4.5 transition-transform duration-200 group-hover:scale-105 ${
                      isActive ? 'text-blue-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>

                  {/* Rescue specific accent */}
                  {item.id === 'rescue' && (
                    <span className="ml-auto text-[9px] font-mono tracking-wider uppercase font-semibold px-1.5 py-0.5 rounded border border-red-500/30 bg-red-950/40 text-red-400 animate-pulse">
                      SOS
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card */}
        <div className="flex flex-col gap-4 pt-4 border-t border-slate-800/60">
          <div className="flex items-center gap-3 px-2">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                className="w-10 h-10 rounded-full border border-slate-700"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
                {(user?.displayName || 'D')[0].toUpperCase()}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-200 truncate leading-tight">
                {user?.displayName || 'Guest User'}
              </p>
              <p className="text-xs text-slate-500 truncate leading-none mt-1">
                {user?.email || 'guest@lifeguard.ai'}
              </p>
            </div>
          </div>

          <button
            id="logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-red-950/10 border border-slate-800 hover:border-red-500/20 rounded-xl transition duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}
    </>
  );
}
