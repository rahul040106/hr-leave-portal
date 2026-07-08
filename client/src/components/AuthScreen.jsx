import { BriefcaseBusiness, Lock, Mail, ShieldCheck, UserPlus, UsersRound } from "lucide-react";

function AuthScreen({ mode, form, setMode, setForm, loading, error, onSubmit }) {
  const isSignup = mode === "register";

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  return (
    <main className="auth-screen">
      <section className="auth-hero">
        <div className="auth-copy">
          <p className="eyebrow">HR Operations</p>
          <h1>Leave approvals without messy paperwork.</h1>
          <p>
            Employees submit leave requests, HR reviews every detail, adjusts dates or days when needed, and records
            clear decision notes in one secure portal.
          </p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="brand-lockup">
          <span>
            <BriefcaseBusiness size={25} />
          </span>
          <div>
            <strong>HR Leave Portal</strong>
            <small>Role based MERN workflow</small>
          </div>
        </div>

        <div className="auth-title">
          <p className="eyebrow">{isSignup ? "Create workspace account" : "Secure login"}</p>
          <h2>{isSignup ? "Choose your role" : "Login with email"}</h2>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          {isSignup ? (
            <>
              <label>
                Full Name
                <span className="field-with-icon">
                  <UserPlus size={17} />
                  <input
                    required
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="Aarav Sharma"
                  />
                </span>
              </label>

              <div className="role-picker" aria-label="Select account role">
                {["employee", "hr"].map((role) => (
                  <button
                    className={form.role === role ? "active" : ""}
                    key={role}
                    type="button"
                    onClick={() => updateField("role", role)}
                  >
                    {role === "hr" ? <ShieldCheck size={18} /> : <UsersRound size={18} />}
                    {role === "hr" ? "HR" : "Employee"}
                  </button>
                ))}
              </div>

              <div className="form-row">
                <label>
                  Department
                  <input
                    value={form.department}
                    onChange={(event) => updateField("department", event.target.value)}
                    placeholder="Engineering"
                  />
                </label>
                <label>
                  Designation
                  <input
                    value={form.designation}
                    onChange={(event) => updateField("designation", event.target.value)}
                    placeholder="Developer"
                  />
                </label>
              </div>
            </>
          ) : null}

          <label>
            Email
            <span className="field-with-icon">
              <Mail size={17} />
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="name@company.com"
              />
            </span>
          </label>

          <label>
            Password
            <span className="field-with-icon">
              <Lock size={17} />
              <input
                required
                minLength="6"
                type="password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="Minimum 6 characters"
              />
            </span>
          </label>

          {error ? <p className="error-message">{error}</p> : null}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Create Account" : "Login"}
          </button>
        </form>

        <button className="text-button" type="button" onClick={() => setMode(isSignup ? "login" : "register")}>
          {isSignup ? "Already registered? Login" : "Need an account? Sign up"}
        </button>
      </section>
    </main>
  );
}

export default AuthScreen;
