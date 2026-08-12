import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/common/Sidebar";

import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import Networking from "./pages/Networking";
import Analytics from "./pages/Analytics";
import Sponsorship from "./pages/Sponsorship";
import AIAssistant from "./pages/AIAssistant";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      <Sidebar />

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/networking" element={<Networking />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/sponsorship" element={<Sponsorship />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
      </Routes>
    </div>
  );
}

export default App;
