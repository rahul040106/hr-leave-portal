import { CheckCircle2, Edit3, ShieldX, XCircle } from "lucide-react";

const toDateInput = (value) => {
  if (!value) {
    return "";
  }
  return new Date(value).toISOString().slice(0, 10);
};

function HrActionPanel({ selectedLeave, actionForm, setActionForm, saving, onDecision, onUpdate }) {
  if (!selectedLeave) {
    return (
      <section className="panel hr-action-panel">
        <p className="eyebrow">HR Review</p>
        <h2>Select an application</h2>
        <p className="muted">Choose a leave request from the list to approve, reject, edit, or cancel it.</p>
      </section>
    );
  }

  const updateField = (field, value) => {
    setActionForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  return (
    <section className="panel hr-action-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">HR Review</p>
          <h2>{selectedLeave.employeeName}</h2>
        </div>
        <span className={`status-badge ${selectedLeave.status.toLowerCase()}`}>{selectedLeave.status}</span>
      </div>

      <div className="review-summary">
        <span>{selectedLeave.leaveType}</span>
        <strong>
          {toDateInput(selectedLeave.startDate)} to {toDateInput(selectedLeave.endDate)}
        </strong>
        <span>{selectedLeave.numberOfDays} requested days</span>
      </div>

      <form>
        <div className="form-row">
          <label>
            HR Start Date
            <input
              type="date"
              value={actionForm.adjustedStartDate}
              onChange={(event) => updateField("adjustedStartDate", event.target.value)}
            />
          </label>
          <label>
            HR End Date
            <input
              type="date"
              value={actionForm.adjustedEndDate}
              onChange={(event) => updateField("adjustedEndDate", event.target.value)}
            />
          </label>
        </div>

        <label>
          HR Approved / Changed Days
          <input
            min="0.5"
            step="0.5"
            type="number"
            value={actionForm.adjustedDays}
            onChange={(event) => updateField("adjustedDays", event.target.value)}
            placeholder="2"
          />
        </label>

        <label>
          HR Note / Reason
          <textarea
            required
            rows="5"
            value={actionForm.hrNote}
            onChange={(event) => updateField("hrNote", event.target.value)}
            placeholder="Write the reason for approval, rejection, cancellation, or date/day change"
          />
        </label>

        <div className="hr-actions">
          <button className="approve-button" type="button" disabled={saving} onClick={() => onDecision("Approved")}>
            <CheckCircle2 size={17} />
            Approve
          </button>
          <button className="reject-button" type="button" disabled={saving} onClick={() => onDecision("Rejected")}>
            <XCircle size={17} />
            Reject
          </button>
          <button className="cancel-button" type="button" disabled={saving} onClick={() => onDecision("Cancelled")}>
            <ShieldX size={17} />
            Cancel
          </button>
          <button className="secondary-button" type="button" disabled={saving} onClick={onUpdate}>
            <Edit3 size={17} />
            Save Edit
          </button>
        </div>
      </form>
    </section>
  );
}

export default HrActionPanel;
