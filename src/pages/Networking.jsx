import { useEffect, useMemo, useState } from "react";

import { API_BASE_URL } from "../config/api";

const API_URL = `${API_BASE_URL}/api/contacts`;

const emptyForm = {
  name: "",
  company: "",
  role: "",
  contact_type: "Other",
  status: "Connected",
  email: "",
  linkedin_url: "",
  last_contact: "",
  next_follow_up: "",
  notes: "",
};

const contactTypes = [
  "Recruiter",
  "Engineer",
  "Hiring Manager",
  "Alumni",
  "Student",
  "Friend",
  "Professor",
  "Other",
];

const statuses = ["Connected", "Follow Up", "Referral", "Ghosted"];

function Networking() {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load contacts.");
        }

        return response.json();
      })
      .then((data) => {
        setContacts(data);
      })
      .catch((error) => {
        console.error("Fetch contacts error:", error);
        setError("Could not connect to the AndroFlow server.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const companies = useMemo(() => {
    return [
      ...new Set(contacts.map((contact) => contact.company).filter(Boolean)),
    ].sort();
  }, [contacts]);

  const companyProfiles = useMemo(() => {
    return companies.map((company) => {
      const companyContacts = contacts.filter(
        (contact) => contact.company === company
      );

      return {
        company,
        contacts: companyContacts,
        recruiters: companyContacts.filter(
          (contact) => contact.contact_type === "Recruiter"
        ).length,
        engineers: companyContacts.filter(
          (contact) => contact.contact_type === "Engineer"
        ).length,
        alumni: companyContacts.filter(
          (contact) => contact.contact_type === "Alumni"
        ).length,
      };
    });
  }, [companies, contacts]);

  const filteredContacts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return contacts.filter((contact) => {
      const searchableText = [
        contact.name,
        contact.company,
        contact.role,
        contact.contact_type,
        contact.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);
      const matchesStatus =
        statusFilter === "All" || contact.status === statusFilter;
      const matchesType =
        typeFilter === "All" || contact.contact_type === typeFilter;
      const matchesCompany =
        companyFilter === "All" || contact.company === companyFilter;

      return matchesSearch && matchesStatus && matchesType && matchesCompany;
    });
  }, [contacts, searchTerm, statusFilter, typeFilter, companyFilter]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      total: contacts.length,
      recruiters: contacts.filter(
        (contact) => contact.contact_type === "Recruiter"
      ).length,
      referrals: contacts.filter((contact) => contact.status === "Referral")
        .length,
      followUpsDue: contacts.filter((contact) => {
        if (!contact.next_follow_up) {
          return false;
        }

        const followUpDate = new Date(contact.next_follow_up);
        followUpDate.setHours(0, 0, 0, 0);

        return followUpDate <= today;
      }).length,
      activeThisMonth: contacts.filter((contact) => {
        if (!contact.last_contact) {
          return false;
        }

        const lastContactDate = new Date(contact.last_contact);
        return (
          lastContactDate.getMonth() === today.getMonth() &&
          lastContactDate.getFullYear() === today.getFullYear()
        );
      }).length,
    };
  }, [contacts]);

  const getStatusColor = (status) => {
    switch (status) {
      case "Referral":
        return "bg-green-500/20 text-green-400";
      case "Connected":
        return "bg-blue-500/20 text-blue-400";
      case "Follow Up":
        return "bg-yellow-500/20 text-yellow-400";
      case "Ghosted":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-slate-700 text-slate-300";
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not set";
    }

    return new Date(dateValue).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const convertDateForInput = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    return new Date(dateValue).toISOString().split("T")[0];
  };

  const inferContactType = (role) => {
    const normalizedRole = role.toLowerCase();

    if (normalizedRole.includes("recruiter")) {
      return "Recruiter";
    }

    if (normalizedRole.includes("engineer")) {
      return "Engineer";
    }

    if (normalizedRole.includes("manager")) {
      return "Hiring Manager";
    }

    if (normalizedRole.includes("professor")) {
      return "Professor";
    }

    return null;
  };

  const getRelationshipScore = (contact) => {
    let score = 30;

    if (contact.email) score += 12;
    if (contact.linkedin_url) score += 12;
    if (contact.last_contact) score += 16;
    if (contact.next_follow_up) score += 12;
    if (contact.status === "Referral") score += 20;
    if (contact.notes) score += 8;

    return Math.min(score, 100);
  };

  const getRelationshipLabel = (score) => {
    if (score >= 80) {
      return "Strong";
    }

    if (score >= 55) {
      return "Warm";
    }

    return "Early";
  };

  const getRelationshipStars = (score) => {
    const filledStars = Math.max(1, Math.ceil(score / 20));

    return "★".repeat(filledStars) + "☆".repeat(5 - filledStars);
  };

  const buildTimeline = (contact) => {
    const timeline = [];

    if (contact.last_contact) {
      timeline.push({
        date: formatDate(contact.last_contact),
        label: "Last contacted",
      });
    }

    if (contact.linkedin_url) {
      timeline.push({
        date: "LinkedIn",
        label: "Connected profile available",
      });
    }

    if (contact.status === "Referral") {
      timeline.push({
        date: "Referral",
        label: "Referral requested or received",
      });
    }

    if (contact.next_follow_up) {
      timeline.push({
        date: formatDate(contact.next_follow_up),
        label: "Follow-up due",
      });
    }

    if (contact.notes) {
      timeline.push({
        date: "Notes",
        label: contact.notes,
      });
    }

    return timeline;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentForm) => {
      const nextForm = {
        ...currentForm,
        [name]: value,
      };

      if (name === "role" && currentForm.contact_type === "Other") {
        const inferredType = inferContactType(value);

        if (inferredType) {
          nextForm.contact_type = inferredType;
        }
      }

      return nextForm;
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
    setError("");
  };

  const openEditForm = (contact) => {
    setEditingId(contact.id);

    setFormData({
      name: contact.name || "",
      company: contact.company || "",
      role: contact.role || "",
      contact_type: contact.contact_type || "Other",
      status: contact.status || "Connected",
      email: contact.email || "",
      linkedin_url: contact.linkedin_url || "",
      last_contact: convertDateForInput(contact.last_contact),
      next_follow_up: convertDateForInput(contact.next_follow_up),
      notes: contact.notes || "",
    });

    setSelectedContact(null);
    setSelectedCompany(null);
    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      setError("Contact name is required.");
      return;
    }

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    try {
      setSaving(true);
      setError("");

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save contact.");
      }

      if (editingId) {
        setContacts((currentContacts) =>
          currentContacts.map((contact) =>
            contact.id === editingId ? data : contact
          )
        );
      } else {
        setContacts((currentContacts) => [data, ...currentContacts]);
      }

      closeForm();
    } catch (error) {
      console.error("Save contact error:", error);
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (contact) => {
    const confirmed = window.confirm(
      `Delete ${contact.name} from your networking contacts?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${contact.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete contact.");
      }

      setContacts((currentContacts) =>
        currentContacts.filter(
          (currentContact) => currentContact.id !== contact.id
        )
      );

      if (selectedContact?.id === contact.id) {
        setSelectedContact(null);
      }
    } catch (error) {
      console.error("Delete contact error:", error);
      setError(error.message);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setTypeFilter("All");
    setCompanyFilter("All");
  };

  const openCompanyProfile = (company) => {
    const profile = companyProfiles.find(
      (companyProfile) => companyProfile.company === company
    );

    if (profile) {
      setSelectedCompany(profile);
      setSelectedContact(null);
    }
  };

  return (
    <main className="flex-1 p-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold">Networking CRM</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Manage your professional network and build stronger career
            relationships.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="w-fit rounded-xl bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700"
        >
          + Add Contact
        </button>
      </div>

      <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        <StatCard
          accent="border-blue-500/40 bg-blue-500/10"
          detail={`${stats.activeThisMonth} active this month`}
          label="Total Contacts"
          value={stats.total}
        />
        <StatCard
          accent="border-purple-500/40 bg-purple-500/10"
          detail={`${stats.recruiters === 1 ? "Contact" : "Contacts"}`}
          label="Recruiters"
          value={stats.recruiters}
        />
        <StatCard
          accent="border-green-500/40 bg-green-500/10"
          detail="Referral pipeline"
          label="Referrals"
          value={stats.referrals}
        />
        <StatCard
          accent="border-orange-500/40 bg-orange-500/10"
          detail="Needs attention"
          label="Follow-Ups Due"
          value={stats.followUpsDue}
        />
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-300">
          {error}
        </div>
      )}

      <section className="mb-6 grid grid-cols-1 gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search contacts..."
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="appearance-none rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        >
          <option value="All">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          className="appearance-none rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        >
          <option value="All">All Types</option>
          {contactTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={companyFilter}
          onChange={(event) => setCompanyFilter(event.target.value)}
          className="appearance-none rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        >
          <option value="All">All Companies</option>
          {companies.map((company) => (
            <option key={company} value={company}>
              {company}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={clearFilters}
          className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-medium text-slate-200 hover:bg-slate-800"
        >
          Clear Filters
        </button>
      </section>

      <section className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        {loading ? (
          <p className="p-6 text-slate-400">Loading contacts...</p>
        ) : contacts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-2xl">
              👥
            </div>
            <h2 className="text-xl font-semibold">
              You haven&apos;t added any networking contacts yet.
            </h2>
            <p className="mt-2 text-slate-400">
              Start building your professional network.
            </p>
            <button
              type="button"
              onClick={openAddForm}
              className="mt-6 rounded-xl bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700"
            >
              Add First Contact
            </button>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <h2 className="text-xl font-semibold">No matching contacts</h2>
            <p className="mt-2 text-slate-400">
              Adjust your search or filters to see more contacts.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-4 py-4 text-left">Name</th>
                <th className="px-4 py-4 text-left">Company</th>
                <th className="px-4 py-4 text-left">Role</th>
                <th className="px-4 py-4 text-left">Type</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-left">Strength</th>
                <th className="px-4 py-4 text-left">Follow-Up</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredContacts.map((contact) => {
                const relationshipScore = getRelationshipScore(contact);

                return (
                  <tr
                    key={contact.id}
                    className="border-b border-slate-800 last:border-0"
                  >
                    <td className="px-4 py-5">
                      <button
                        type="button"
                        onClick={() => setSelectedContact(contact)}
                        className="font-medium text-white hover:text-blue-300"
                      >
                        {contact.name}
                      </button>
                    </td>
                    <td className="px-4 py-5">
                      {contact.company ? (
                        <button
                          type="button"
                          onClick={() => openCompanyProfile(contact.company)}
                          className="text-slate-200 hover:text-blue-300"
                        >
                          {contact.company}
                        </button>
                      ) : (
                        "--"
                      )}
                    </td>
                    <td className="px-4 py-5">{contact.role || "--"}</td>
                    <td className="px-4 py-5">
                      {contact.contact_type || "Other"}
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-sm ${getStatusColor(
                          contact.status
                        )}`}
                      >
                        {contact.status || "Connected"}
                      </span>
                    </td>

                    <td className="px-4 py-5">
                      <div className="min-w-36">
                        <div className="mb-1 flex items-center justify-between gap-3">
                          <span className="text-sm font-medium text-slate-200">
                            {getRelationshipLabel(relationshipScore)}
                          </span>
                          <span className="text-xs text-yellow-300">
                            {getRelationshipStars(relationshipScore)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 rounded-full bg-slate-800">
                          <div
                            className="h-2 rounded-full bg-green-400"
                            style={{ width: `${relationshipScore}%` }}
                          />
                        </div>
                        <span className="text-sm text-slate-300">
                          {relationshipScore}%
                        </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      {formatDate(contact.next_follow_up)}
                    </td>

                    <td className="px-4 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedContact(contact)}
                          className="rounded-lg bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700"
                        >
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditForm(contact)}
                          className="rounded-lg bg-blue-500/20 px-3 py-2 text-sm text-blue-400 hover:bg-blue-500/30"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(contact)}
                          className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-400 hover:bg-red-500/30"
                        >
                          Delete
                        </button>

                        {contact.linkedin_url && (
                          <a
                            href={contact.linkedin_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700"
                          >
                            LinkedIn
                          </a>
                        )}

                        {contact.email && (
                          <a
                            href={`mailto:${contact.email}`}
                            className="rounded-lg bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700"
                          >
                            Email
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {showForm && (
        <FormModal
          editingId={editingId}
          formData={formData}
          saving={saving}
          onChange={handleChange}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}

      {selectedContact && (
        <ContactDrawer
          contact={selectedContact}
          relationshipScore={getRelationshipScore(selectedContact)}
          relationshipLabel={getRelationshipLabel(
            getRelationshipScore(selectedContact)
          )}
          relationshipStars={getRelationshipStars(
            getRelationshipScore(selectedContact)
          )}
          timeline={buildTimeline(selectedContact)}
          onClose={() => setSelectedContact(null)}
          onEdit={() => openEditForm(selectedContact)}
          onDelete={() => handleDelete(selectedContact)}
          formatDate={formatDate}
        />
      )}

      {selectedCompany && (
        <CompanyDrawer
          profile={selectedCompany}
          onClose={() => setSelectedCompany(null)}
        />
      )}
    </main>
  );
}

function StatCard({ accent, detail, label, value }) {
  return (
    <div className={`rounded-xl border px-5 py-4 ${accent}`}>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{detail}</p>
    </div>
  );
}

function FormModal({
  editingId,
  formData,
  saving,
  onChange,
  onClose,
  onSubmit,
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            {editingId ? "Edit Contact" : "Add Contact"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            Close
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormInput
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={onChange}
              placeholder="Sarah Johnson"
            />

            <FormInput
              label="Company"
              name="company"
              value={formData.company}
              onChange={onChange}
              placeholder="Google"
            />

            <FormInput
              label="Role"
              name="role"
              value={formData.role}
              onChange={onChange}
              placeholder="Software Engineer"
            />

            <FormSelect
              label="Contact Type"
              name="contact_type"
              value={formData.contact_type}
              onChange={onChange}
              options={contactTypes}
            />

            <FormSelect
              label="Status"
              name="status"
              value={formData.status}
              onChange={onChange}
              options={statuses}
            />

            <FormInput
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={onChange}
              placeholder="contact@example.com"
            />

            <FormInput
              label="LinkedIn URL"
              name="linkedin_url"
              type="url"
              value={formData.linkedin_url}
              onChange={onChange}
              placeholder="https://linkedin.com/in/example"
            />

            <FormInput
              label="Last Contact"
              name="last_contact"
              type="date"
              value={formData.last_contact}
              onChange={onChange}
            />

            <FormInput
              label="Next Follow-Up"
              name="next_follow_up"
              type="date"
              value={formData.next_follow_up}
              onChange={onChange}
            />

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-400">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={onChange}
                placeholder="Add conversation notes, referral details, or next steps..."
                rows="4"
                className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-800 px-5 py-3 font-medium hover:bg-slate-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update Contact" : "Save Contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormInput({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  type = "text",
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-slate-400">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
      />
    </div>
  );
}

function FormSelect({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className="mb-2 block text-sm text-slate-400">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function ContactDrawer({
  contact,
  relationshipScore,
  relationshipLabel,
  relationshipStars,
  timeline,
  onClose,
  onEdit,
  onDelete,
  formatDate,
}) {
  return (
    <div className="fixed inset-0 z-30 bg-slate-950/70">
      <aside className="ml-auto h-full w-full max-w-xl overflow-y-auto border-l border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">{contact.name}</h2>
            <p className="mt-2 text-slate-300">{contact.role || "Role not set"}</p>
            <p className="text-slate-400">{contact.company || "Company not set"}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-semibold">Relationship Strength</p>
              <p className="mt-1 text-sm text-yellow-300">
                {relationshipStars}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-green-400">
                {relationshipLabel}
              </p>
              <p className="text-sm text-slate-400">{relationshipScore}%</p>
            </div>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <div
              className="h-2 rounded-full bg-green-400"
              style={{ width: `${relationshipScore}%` }}
            />
          </div>
        </div>

        <dl className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ProfileField label="Email" value={contact.email || "Not set"} />
          <ProfileField label="Phone" value="Not set" />
          <ProfileField
            label="LinkedIn"
            value={contact.linkedin_url ? "Available" : "Not set"}
          />
          <ProfileField label="Resume Sent" value="Not tracked yet" />
          <ProfileField
            label="Referral Requested"
            value={contact.status === "Referral" ? "Yes" : "No"}
          />
          <ProfileField
            label="Next Follow-Up"
            value={formatDate(contact.next_follow_up)}
          />
        </dl>

        <div className="mb-6">
          <h3 className="mb-3 text-lg font-semibold">Notes</h3>
          <p className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-300">
            {contact.notes || "No notes yet."}
          </p>
        </div>

        <div className="mb-6">
          <h3 className="mb-3 text-lg font-semibold">Timeline</h3>
          {timeline.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-400">
              No timeline activity yet.
            </p>
          ) : (
            <div className="space-y-3">
              {timeline.map((item) => (
                <div
                  key={`${item.date}-${item.label}`}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                >
                  <p className="text-sm text-slate-400">{item.date}</p>
                  <p className="mt-1 text-slate-200">{item.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-xl bg-blue-600 px-4 py-3 font-medium hover:bg-blue-700"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="rounded-xl bg-red-600 px-4 py-3 font-medium hover:bg-red-700"
          >
            Delete
          </button>

          {contact.linkedin_url && (
            <a
              href={contact.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-slate-800 px-4 py-3 font-medium hover:bg-slate-700"
            >
              LinkedIn
            </a>
          )}

          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="rounded-xl bg-slate-800 px-4 py-3 font-medium hover:bg-slate-700"
            >
              Email
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}

function CompanyDrawer({ profile, onClose }) {
  const openRolesEstimate = Math.max(0, profile.contacts.length * 2);
  const applicationsEstimate = Math.max(1, profile.contacts.length);
  const strength = Math.min(
    100,
    35 + profile.recruiters * 18 + profile.engineers * 12 + profile.alumni * 10
  );

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/70">
      <aside className="ml-auto h-full w-full max-w-xl overflow-y-auto border-l border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">{profile.company}</h2>
            <p className="mt-2 text-slate-400">
              Company intelligence from your networking contacts.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            Close
          </button>
        </div>

        <dl className="mb-6 grid grid-cols-2 gap-4">
          <ProfileField label="Applications" value={applicationsEstimate} />
          <ProfileField label="Contacts" value={profile.contacts.length} />
          <ProfileField label="Recruiters" value={profile.recruiters} />
          <ProfileField label="Engineers" value={profile.engineers} />
          <ProfileField label="Alumni" value={profile.alumni} />
          <ProfileField label="Open Roles" value={openRolesEstimate} />
        </dl>

        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Networking Strength</p>
            <p className="text-green-400">{strength}%</p>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <div
              className="h-2 rounded-full bg-green-400"
              style={{ width: `${strength}%` }}
            />
          </div>
        </div>

        <div className="mb-6">
          <h3 className="mb-3 text-lg font-semibold">Contacts</h3>
          <div className="space-y-3">
            {profile.contacts.map((contact) => (
              <div
                key={contact.id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-4"
              >
                <p className="font-medium">{contact.name}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {contact.role || "Role not set"} •{" "}
                  {contact.contact_type || "Other"}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <ProfileField
            label="Interview Tips"
            value="Add notes from recruiter calls and alumni chats here next."
          />
          <ProfileField
            label="Notes"
            value="This can later connect directly to Applications and Analytics."
          />
        </div>
      </aside>
    </div>
  );
}

function ProfileField({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <dt className="text-sm text-slate-400">{label}</dt>
      <dd className="mt-1 font-medium text-white">{value}</dd>
    </div>
  );
}

export default Networking;
