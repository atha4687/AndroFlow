import { useEffect, useState } from "react";

import { API_BASE_URL } from "../config/api";

const API_URL = `${API_BASE_URL}/api/applications`;

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");
  const [deadline, setDeadline] = useState("");
  const [sponsorship, setSponsorship] = useState("Unknown");

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load applications.");
        }

        return response.json();
      })
      .then((data) => {
        setApplications(data);
      })
      .catch((error) => {
        console.error("Error fetching applications:", error);
        setMessage("Could not load applications.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const resetForm = () => {
    setCompany("");
    setRole("");
    setStatus("Applied");
    setDeadline("");
    setSponsorship("Unknown");
  };

  const handleEdit = (application) => {
    setEditingApplication(application);

    setCompany(application.company || "");
    setRole(application.role || "");
    setStatus(application.status || "Applied");
    setDeadline(application.deadline ? application.deadline.split("T")[0] : "");
    setSponsorship(application.sponsorship || "Unknown");

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (application) => {
    const confirmed = window.confirm(
      `Delete the ${application.role} application at ${application.company}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${application.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete application.");
      }

      setApplications((currentApplications) =>
        currentApplications.filter((currentApplication) => currentApplication.id !== application.id)
      );

      setMessage("Application deleted successfully.");
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!company.trim() || !role.trim()) {
      setMessage("Company and role are required.");
      return;
    }

    setIsSaving(true);
    setMessage("");

    const isEditing = Boolean(editingApplication);

    const url = isEditing ? `${API_URL}/${editingApplication.id}` : API_URL;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company,
          role,
          status,
          deadline,
          sponsorship,
        }),
      });

      const savedApplication = await response.json();

      if (!response.ok) {
        throw new Error(savedApplication.message || "Application could not be saved.");
      }

      if (isEditing) {
        setApplications((currentApplications) =>
          currentApplications.map((application) =>
            application.id === savedApplication.id ? savedApplication : application
          )
        );

        setMessage("Application updated successfully.");
      } else {
        setApplications((currentApplications) => [
          ...currentApplications,
          savedApplication,
        ]);

        setMessage("Application added successfully.");
      }

      resetForm();

      setEditingApplication(null);
      setShowForm(false);
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (applicationStatus) => {
    switch (applicationStatus) {
      case "Offer":
        return "bg-green-500/20 text-green-400";
      case "Interview":
        return "bg-blue-500/20 text-blue-400";
      case "Applied":
        return "bg-yellow-500/20 text-yellow-400";
      case "Follow Up":
        return "bg-purple-500/20 text-purple-400";
      case "Rejected":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-slate-700 text-slate-300";
    }
  };

  const formatDeadline = (applicationDeadline) => {
    if (!applicationDeadline) {
      return "No deadline";
    }

    return new Date(applicationDeadline).toLocaleDateString();
  };

  if (loading) {
    return (
      <main className="flex-1 p-8">
        <h1 className="text-4xl font-bold">Applications</h1>
        <p className="mt-4 text-slate-400">Loading applications...</p>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Applications</h1>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setEditingApplication(null);

              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "+ Add Application"}
        </button>
      </div>

      {message && <p className="mb-4 text-slate-300">{message}</p>}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-slate-900 border border-slate-800 rounded-2xl p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block" htmlFor="company">
              <span className="block text-sm font-medium text-slate-300 mb-2">
                Company
              </span>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                required
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </label>

            <label className="block" htmlFor="role">
              <span className="block text-sm font-medium text-slate-300 mb-2">
                Role
              </span>
              <input
                id="role"
                type="text"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                required
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </label>

            <label className="block" htmlFor="status">
              <span className="block text-sm font-medium text-slate-300 mb-2">
                Status
              </span>
              <select
                id="status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Follow Up">Follow Up</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>

            <label className="block" htmlFor="deadline">
              <span className="block text-sm font-medium text-slate-300 mb-2">
                Deadline
              </span>
              <input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </label>

            <label className="block" htmlFor="sponsorship">
              <span className="block text-sm font-medium text-slate-300 mb-2">
                Sponsorship
              </span>
              <select
                id="sponsorship"
                value={sponsorship}
                onChange={(event) => setSponsorship(event.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Unknown">Unknown</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-400 px-5 py-3 rounded-xl font-medium"
          >
            {isSaving
              ? "Saving..."
              : editingApplication
                ? "Update Application"
                : "Save Application"}
          </button>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-slate-400 border-b border-slate-800">
              <th className="text-left py-4">Company</th>
              <th className="text-left py-4">Role</th>
              <th className="text-left py-4">Status</th>
              <th className="text-left py-4">Deadline</th>
              <th className="text-left py-4">Sponsorship</th>
              <th className="text-left py-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {applications.map((application) => (
              <tr
                key={application.id}
                className="border-b border-slate-800 last:border-0"
              >
                <td className="py-5 pr-4">{application.company}</td>
                <td className="pr-4">{application.role}</td>

                <td className="pr-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${getStatusColor(
                      application.status
                    )}`}
                  >
                    {application.status}
                  </span>
                </td>

                <td className="pr-4">{formatDeadline(application.deadline)}</td>

                <td className="pr-4">{application.sponsorship}</td>

                <td>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(application)}
                      className="
                        rounded-lg
                        border border-slate-600
                        bg-slate-800
                        px-3 py-2
                        text-sm font-medium
                        text-slate-200
                        transition
                        hover:border-blue-500
                        hover:bg-blue-600
                        hover:text-white
                      "
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(application)}
                      className="
                        rounded-lg
                        border border-slate-700
                        bg-transparent
                        px-3 py-2
                        text-sm font-medium
                        text-slate-400
                        transition
                        hover:border-red-500
                        hover:bg-red-500/10
                        hover:text-red-400
                      "
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export default Applications;
