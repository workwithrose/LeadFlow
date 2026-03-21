import { Routes, Route, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Megaphone, Trello, CheckSquare, UserCircle, Zap, BookOpen } from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Campaigns from "./pages/Campaigns";
import Pipeline from "./pages/Pipeline";
import Tasks from "./pages/Tasks";
import MyWork from "./pages/MyWork";
import Automations from "./pages/Automations";
import Resources from "./pages/Resources";

function Sidebar() {
  const location = useLocation();
  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Campaigns", path: "/campaigns", icon: Megaphone },
    { name: "Pipeline", path: "/pipeline", icon: Trello },
    { name: "Tasks", path: "/tasks", icon: CheckSquare },
    { name: "My Work", path: "/my-work", icon: UserCircle },
    { name: "Automations", path: "/automations", icon: Zap },
    { name: "Resources", path: "/resources", icon: BookOpen },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen p-4 flex flex-col">
      <div className="flex items-center gap-2 px-2 py-4 mb-6">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
          LF
        </div>
        <span className="text-xl font-bold text-gray-900">LeadFlow OS</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-blue-600" : "text-gray-400"}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function App() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/campaigns" element={<Campaigns />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/my-work" element={<MyWork />} />
          <Route path="/automations" element={<Automations />} />
          <Route path="/resources" element={<Resources />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;