import StatCard from "../components/common/StatCard";

function Dashboard() {
  const applications = [
    { company: "Google", role: "SWE Intern", status: "Applied", deadline: "June 20" },
    { company: "Microsoft", role: "Explore Intern", status: "Interview", deadline: "June 25" },
    { company: "Capital One", role: "Technology Intern", status: "Follow Up", deadline: "July 1" },
  ];

  return (
    <main className="flex-1 p-8">
      <h2 className="text-4xl font-bold">Dashboard</h2>
      <p className="text-slate-400 mt-2">
        Track applications, referrals, deadlines, and offers.
      </p>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <StatCard title="Applications" value="24" />
        <StatCard title="Interviews" value="5" />
        <StatCard title="Offers" value="1" />
        <StatCard title="Follow Ups" value="7" />
      </section>

      <section className="mt-10 bg-slate-900 rounded-xl border border-slate-800 p-6">
        <h3 className="text-2xl font-bold mb-4">Recent Applications</h3>

        <table className="w-full text-left">
          <thead className="text-slate-400">
            <tr>
              <th className="py-3">Company</th>
              <th>Role</th>
              <th>Status</th>
              <th>Deadline</th>
            </tr>
          </thead>

          <tbody>
            {applications.map((app) => (
              <tr key={app.company} className="border-t border-slate-800">
                <td className="py-4">{app.company}</td>
                <td>{app.role}</td>
                <td>{app.status}</td>
                <td>{app.deadline}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

export default Dashboard;
