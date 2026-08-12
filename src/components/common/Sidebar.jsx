import { NavLink } from "react-router-dom";

function Sidebar() {
  const links = [
    { name: "Dashboard", path: "/" },
    { name: "Applications", path: "/applications" },
    { name: "Networking", path: "/networking" },
    { name: "Analytics", path: "/analytics" },
    { name: "Sponsorship", path: "/sponsorship" },
    { name: "AI Assistant", path: "/ai-assistant" },
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-900 p-6 border-r border-slate-800">
      <h2 className="text-2xl font-bold mb-8">AndroFlow AI</h2>

      <nav className="space-y-3">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `block px-4 py-3 rounded-xl transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`
            }
          >
            {link.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
