import { CalendarClock, Mail, MessageSquareText, UserRound } from "lucide-react";

const formatDate = (value) => {
  if (!value) {
    return "Not set";
  }
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

function LeaveCard({ leave, isHr, onSelect }) {
  return (
    <article className="leave-card">
      <div className="leave-card-top">
        <div>
          <h3>{leave.leaveType}</h3>
          <p>
            {formatDate(leave.startDate)} to {formatDate(leave.endDate)}
          </p>
        </div>
        <span className={`status-badge ${leave.status.toLowerCase()}`}>{leave.status}</span>
      </div>

      <div className="leave-meta">
        <span>
          <CalendarClock size={16} />
          Requested: {leave.numberOfDays} day{Number(leave.numberOfDays) === 1 ? "" : "s"}
        </span>
        {leave.adjustedDays ? (
          <span>
            <CalendarClock size={16} />
            HR Adjusted: {leave.adjustedDays} day{Number(leave.adjustedDays) === 1 ? "" : "s"}
          </span>
        ) : null}
        <span>
          <UserRound size={16} />
          {leave.employeeName}
        </span>
        <span>
          <Mail size={16} />
          {leave.employeeEmail}
        </span>
      </div>

      <p className="leave-reason">{leave.reason}</p>

      {leave.hrNote ? (
        <div className="hr-note">
          <MessageSquareText size={16} />
          <span>{leave.hrNote}</span>
        </div>
      ) : null}

      {isHr ? (
        <button className="secondary-button" type="button" onClick={() => onSelect(leave)}>
          Review Application
        </button>
      ) : null}
    </article>
  );
}

export default LeaveCard;
