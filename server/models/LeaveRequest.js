import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ["submitted", "approved", "rejected", "updated", "cancelled"],
      required: true
    },
    note: {
      type: String,
      trim: true,
      default: ""
    },
    actorName: {
      type: String,
      required: true
    },
    actorRole: {
      type: String,
      enum: ["employee", "hr"],
      required: true
    }
  },
  {
    timestamps: true
  }
);

const leaveRequestSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LeavePortalUser",
      required: true,
      index: true
    },
    employeeName: {
      type: String,
      required: true
    },
    employeeEmail: {
      type: String,
      required: true
    },
    department: {
      type: String,
      required: true
    },
    designation: {
      type: String,
      default: ""
    },
    leaveType: {
      type: String,
      enum: ["Casual Leave", "Sick Leave", "Earned Leave", "Emergency Leave", "Unpaid Leave", "Work From Home"],
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    numberOfDays: {
      type: Number,
      required: true,
      min: 0.5
    },
    adjustedStartDate: Date,
    adjustedEndDate: Date,
    adjustedDays: {
      type: Number,
      min: 0.5
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: [800, "Reason cannot exceed 800 characters"]
    },
    contactDuringLeave: {
      type: String,
      trim: true,
      default: ""
    },
    handoverTo: {
      type: String,
      trim: true,
      default: ""
    },
    emergencyContact: {
      type: String,
      trim: true,
      default: ""
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Cancelled"],
      default: "Pending",
      index: true
    },
    hrDecisionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LeavePortalUser"
    },
    hrDecisionByName: String,
    hrNote: {
      type: String,
      trim: true,
      default: ""
    },
    notes: [noteSchema]
  },
  {
    timestamps: true
  }
);

const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);

export default LeaveRequest;
