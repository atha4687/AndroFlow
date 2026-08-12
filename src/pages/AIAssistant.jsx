function AIAssistant() {
  const suggestions = [
    "Write a follow-up email for my Google application",
    "Improve my resume bullet for a software internship",
    "Generate a LinkedIn message to a recruiter",
    "Explain why this company may sponsor international students",
  ];

  return (
    <main className="flex-1 p-8">
      <h1 className="text-4xl font-bold mb-2">AI Assistant</h1>
      <p className="text-slate-400 mb-8">
        Get help with applications, recruiter messages, follow-ups, and sponsorship strategy.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="space-y-4 mb-6">
            <div className="bg-slate-800 rounded-2xl p-4">
              <p className="text-sm text-slate-400 mb-1">AndroFlow AI</p>
              <p>
                Hi Ali, I can help you write follow-ups, improve application strategy,
                and prepare stronger recruiter messages.
              </p>
            </div>

            <div className="bg-blue-600 rounded-2xl p-4 ml-12">
              <p className="text-sm text-blue-100 mb-1">You</p>
              <p>Help me follow up after applying for a software internship.</p>
            </div>

            <div className="bg-slate-800 rounded-2xl p-4">
              <p className="text-sm text-slate-400 mb-1">AndroFlow AI</p>
              <p>
                Sure — mention the role, show interest, and ask if there are any updates
                on your application timeline.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              placeholder="Ask AndroFlow AI something..."
            />
            <button className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-medium">
              Send
            </button>
          </div>
        </section>

        <aside className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Prompts</h2>

          <div className="space-y-3">
            {suggestions.map((item) => (
              <button
                key={item}
                className="w-full text-left bg-slate-800 hover:bg-slate-700 rounded-xl p-4 text-sm text-slate-200"
              >
                {item}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default AIAssistant;