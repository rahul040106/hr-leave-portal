import { CalendarDays, SendHorizonal } from "lucide-react";

function LeaveForm({ form, setForm, saving, onSubmit }) {
  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  return (
    <section className="panel leave-form-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Application</p>
          <h2>Submit Leave</h2>
        </div>
        <CalendarDays size={24} />
      </div>

      <form onSubmit={onSubmit}>
        <label>
          Leave Type
          <select value={form.leaveType} onChange={(event) => updateField("leaveType", event.target.value)}>
            <option>Casual Leave</option>
            <option>Sick Leave</option>
            <option>Earned Leave</option>
            <option>Emergency Leave</option>
            <option>Unpaid Leave</option>
            <option>Work From Home</option>
          </select>
        </label>

        <div className="form-row">
          <label>
            Start Date
            <input
              required
              type="date"
              value={form.startDate}
              onChange={(event) => updateField("startDate", event.target.value)}
            />
          </label>
          <label>
            End Date
            <input
              required
              type="date"
              value={form.endDate}
              onChange={(event) => updateField("endDate", event.target.value)}
            />
          </label>
        </div>

        <label>
          Number of Days
          <input
            required
            min="0.5"
            step="0.5"
            type="number"
            value={form.numberOfDays}
            onChange={(event) => updateField("numberOfDays", event.target.value)}
            placeholder="3"
          />
        </label>

        <label>
          Reason
          <textarea
            required
            rows="4"
            value={form.reason}
            onChange={(event) => updateField("reason", event.target.value)}
            placeholder="Explain the purpose of leave"
          />
        </label>

        <div className="form-row">
          <label>
            Handover To
            <input
              value={form.handoverTo}
              onChange={(event) => updateField("handoverTo", event.target.value)}
              placeholder="Team member"
            />
          </label>
          <label>
            Contact During Leave
            <input
              value={form.contactDuringLeave}
              onChange={(event) => updateField("contactDuringLeave", event.target.value)}
              placeholder="+91..."
            />
          </label>
        </div>

        <label>
          Emergency Contact
          <input
            value={form.emergencyContact}
            onChange={(event) => updateField("emergencyContact", event.target.value)}
            placeholder="Family contact number"
          />
        </label>

        <button className="primary-button" type="submit" disabled={saving}>
          <SendHorizonal size={17} />
          {saving ? "Submitting..." : "Submit Application"}
        </button>
      </form>
    </section>
  );
}

export default LeaveForm;
