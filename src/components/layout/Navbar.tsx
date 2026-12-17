import { Search, Bell, User } from "lucide-react";

export default function Navbar() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-sm text-slate-500">Welcome to your cloud storage</p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search files..."
            className="w-44 text-sm outline-none"
          />
        </div>

        <button className="relative text-slate-500">
          <Bell size={21} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <User size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Administrator
            </p>
            <p className="text-xs text-slate-500">Cloud Manager</p>
          </div>
        </div>
      </div>
    </header>
  );
}
