export default function Navbar({ user, activeTab, onSwitchTab, onLogout }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-base shadow-sm">
          M+
        </div>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-slate-900">MediSlot</h1>
          <p className="text-xs text-slate-500">Multi-Specialty Clinic Appointment Scheduling</p>
        </div>
      </div>

      <nav className="flex items-center gap-2 overflow-x-auto max-w-full">
        {!user && (
          <span className="text-xs text-slate-500 px-2">Not signed in</span>
        )}

        {user?.role === 'patient' && (
          <>
            <button
              onClick={() => onSwitchTab('book')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'book'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Find &amp; Book
            </button>
            <button
              onClick={() => onSwitchTab('appointments')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'appointments'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              My Appointments
            </button>
          </>
        )}

        {user?.role === 'admin' && (
          <button
            onClick={() => onSwitchTab('admin')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap bg-emerald-700 text-white"
          >
            Admin Portal
          </button>
        )}

        {user && (
          <>
            <span className="hidden sm:inline-block text-xs px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
              {user.name} ({user.role === 'admin' ? 'Admin' : 'Patient'})
            </span>
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
            >
              Logout
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
