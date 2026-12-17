"use client";

import {
  LayoutDashboard,
  Database,
  Files,
  Settings,
  Cloud,
  LogOut,
  FolderOpen,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Buckets", icon: Database },
  { name: "All Files", icon: Files },
  { name: "Folders", icon: FolderOpen },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-slate-950 text-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-blue-600 p-2">
          <Cloud size={25} />
        </div>

        <div>
          <h1 className="text-lg font-bold">CloudStorage</h1>
          <p className="text-xs text-slate-400">Bucket Management</p>
        </div>
      </div>

      <div className="px-5 py-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  index === 0
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-5">
        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
          <Settings size={19} />
          Settings
        </button>

        <button className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 hover:bg-slate-800">
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}
