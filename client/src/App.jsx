import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarCheck2,
  Clock3,
  LogOut,
  Search,
  ShieldCheck,
  UserRound,
  XCircle
} from "lucide-react";
import api, { setAuthToken } from "./api";
import AuthScreen from "./components/AuthScreen.jsx";
import HrActionPanel from "./components/HrActionPanel.jsx";
import LeaveCard from "./components/LeaveCard.jsx";
import LeaveForm from "./components/LeaveForm.jsx";

const emptyAuthForm = {
  name: "",
  email: "",
  password: "",
  role: "employee",
  department: "",
  designation: ""
};

const emptyLeaveForm = {
  leaveType: "Casual Leave",
  startDate: "",
  endDate: "",
  numberOfDays: "",
  reason: "",
  contactDuringLeave: "",
  handoverTo: "",
  emergencyContact: ""
};

const emptyActionForm = {
  adjustedStartDate: "",
  adjustedEndDate: "",
  adjustedDays: "",
  hrNote: ""
};

const storedToken = localStorage.getItem("hrLeaveToken");
const storedUser = localStorage.getItem("hrLeaveUser");

if (storedToken) {
  setAuthToken(storedToken);
}

function App() {
  const [token, setToken] = useState(storedToken || "");
  const [user, setUser] = useState(storedUser ? JSON.parse(storedUser) : null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(emptyAuthForm);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [leaves, setLeaves] = useState([]);
  const [leaveForm, setLeaveForm] = useState(emptyLeaveForm);
  const [actionForm, setActionForm] = useState(emptyActionForm);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(Boolean(storedToken));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isHr = user?.role === "hr";

  const stats = useMemo(() => {
    return {
      total: leaves.length,
      pending: leaves.filter((leave) => leave.status === "Pending").length,
      approved: leaves.filter((leave) => leave.status === "Approved").length,
      rejected: leaves.filter((leave) => leave.status === "Rejected").length,
      cancelled: leaves.filter((leave) => leave.status === "Cancelled").length
    };
  }, [leaves]);

  const setSession = (session) => {
    setToken(session.token);
    setUser(session.user);
    setAuthToken(session.token);
    localStorage.setItem("hrLeaveToken", session.token);
    localStorage.setItem("hrLeaveUser", JSON.stringify(session.user));
  };

  const fetchLeaves = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/leaves", {
        params: {
          status,
          search
        }
      });
      setLeaves(data);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      setError(err.response?.data?.message || "Unable to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(fetchLeaves, 250);
    return () => clearTimeout(debounce);
  }, [token, status, search]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const payload =
        authMode === "register"
          ? authForm
          : {
              email: authForm.email,
              password: authForm.password
            };

      const { data } = await api.post(`/auth/${authMode}`, payload);
      setSession(data);
      setAuthForm(emptyAuthForm);
      setLeaves([]);
    } catch (err) {
      setAuthError(err.response?.data?.message || "Authentication failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken("");
    setUser(null);
    setLeaves([]);
    setSelectedLeave(null);
    setActionForm(emptyActionForm);
    setLeaveForm(emptyLeaveForm);
    setAuthToken("");
    localStorage.removeItem("hrLeaveToken");
    localStorage.removeItem("hrLeaveUser");
  };

  const handleLeaveSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.post("/leaves", leaveForm);
      setLeaveForm(emptyLeaveForm);
      setMessage("Leave application submitted successfully.");
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit leave application.");
    } finally {
      setSaving(false);
    }
  };

  const selectLeave = (leave) => {
    setSelectedLeave(leave);
    setActionForm({
      adjustedStartDate: leave.adjustedStartDate ? new Date(leave.adjustedStartDate).toISOString().slice(0, 10) : "",
      adjustedEndDate: leave.adjustedEndDate ? new Date(leave.adjustedEndDate).toISOString().slice(0, 10) : "",
      adjustedDays: leave.adjustedDays || "",
      hrNote: ""
    });
  };

  const hrPayload = (decisionStatus) => ({
    status: decisionStatus,
    adjustedStartDate: actionForm.adjustedStartDate || undefined,
    adjustedEndDate: actionForm.adjustedEndDate || undefined,
    adjustedDays: actionForm.adjustedDays || undefined,
    hrNote: actionForm.hrNote
  });

  const handleDecision = async (decisionStatus) => {
    if (!selectedLeave) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.patch(`/leaves/${selectedLeave._id}/decision`, hrPayload(decisionStatus));
      setMessage(`Leave ${decisionStatus.toLowerCase()} successfully.`);
      setActionForm(emptyActionForm);
      setSelectedLeave(null);
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update leave decision.");
    } finally {
      setSaving(false);
    }
  };

  const handleHrUpdate = async () => {
    if (!selectedLeave) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.patch(`/leaves/${selectedLeave._id}/hr-update`, hrPayload(selectedLeave.status));
      setMessage("Leave details updated by HR.");
      setActionForm(emptyActionForm);
      setSelectedLeave(null);
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save HR changes.");
    } finally {
      setSaving(false);
    }
  };

  if (!token || !user) {
    return (
      <AuthScreen
        mode={authMode}
        form={authForm}
        setMode={setAuthMode}
        setForm={setAuthForm}
        loading={authLoading}
        error={authError}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <span>
            <BriefcaseBusiness size={24} />
          </span>
          <div>
            <strong>HR Leave Portal</strong>
            <small>{isHr ? "HR approval console" : "Employee self-service"}</small>
          </div>
        </div>

        <div className="account-menu">
          <span>
            <UserRound size={17} />
            {user.name}
          </span>
          <span className="role-pill">{isHr ? "HR" : "Employee"}</span>
          <button type="button" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">Leave Management</p>
          <h1>{isHr ? "Approve, adjust, and audit leave requests." : "Submit and track your leave requests."}</h1>
          <p className="hero-text">
            Login automatically fetches your role and profile details from MongoDB, then opens the correct dashboard.
          </p>
        </div>
        <div className="profile-card">
          <ShieldCheck size={30} />
          <strong>{user.department || "General"}</strong>
          <span>{user.designation || (isHr ? "HR Manager" : "Employee")}</span>
          <small>{user.email}</small>
        </div>
      </section>

      <section className="stats-grid">
        <article>
          <CalendarCheck2 size={22} />
          <span>Total</span>
          <strong>{stats.total}</strong>
        </article>
        <article>
          <Clock3 size={22} />
          <span>Pending</span>
          <strong>{stats.pending}</strong>
        </article>
        <article>
          <ShieldCheck size={22} />
          <span>Approved</span>
          <strong>{stats.approved}</strong>
        </article>
        <article>
          <XCircle size={22} />
          <span>Rejected / Cancelled</span>
          <strong>{stats.rejected + stats.cancelled}</strong>
        </article>
      </section>

      <section className={isHr ? "workspace hr-workspace" : "workspace"}>
        {!isHr ? <LeaveForm form={leaveForm} setForm={setLeaveForm} saving={saving} onSubmit={handleLeaveSubmit} /> : null}

        <section className="panel list-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{isHr ? "All Applications" : "My Applications"}</p>
              <h2>{status === "all" ? "Leave Requests" : status}</h2>
            </div>
          </div>

          <div className="toolbar">
            <label className="search-box">
              <Search size={18} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={isHr ? "Search employee, department, reason" : "Search your requests"}
              />
            </label>

            <div className="segmented-control">
              {["all", "Pending", "Approved", "Rejected", "Cancelled"].map((item) => (
                <button
                  className={status === item ? "active" : ""}
                  key={item}
                  type="button"
                  onClick={() => setStatus(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {message ? <p className="success-message">{message}</p> : null}
          {error ? <p className="error-message">{error}</p> : null}

          {loading ? (
            <div className="skeleton-list">
              <span />
              <span />
              <span />
            </div>
          ) : leaves.length ? (
            <div className="leave-grid">
              {leaves.map((leave) => (
                <LeaveCard key={leave._id} leave={leave} isHr={isHr} onSelect={selectLeave} />
              ))}
            </div>
          ) : (
            <div className="empty-state">No leave requests found.</div>
          )}
        </section>

        {isHr ? (
          <HrActionPanel
            selectedLeave={selectedLeave}
            actionForm={actionForm}
            setActionForm={setActionForm}
            saving={saving}
            onDecision={handleDecision}
            onUpdate={handleHrUpdate}
          />
        ) : null}
      </section>
    </main>
  );
}

export default App;
