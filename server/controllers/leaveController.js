import mongoose from "mongoose";
import LeaveRequest from "../models/LeaveRequest.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const parseDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const calculateDays = (startDate, endDate) => {
  const start = parseDate(startDate);
  const end = parseDate(endDate);

  if (!start || !end || end < start) {
    return null;
  }

  const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
  return diff + 1;
};

const addNote = (leave, user, action, note) => {
  leave.notes.push({
    action,
    note: note || "",
    actorName: user.name,
    actorRole: user.role
  });
};

export const getLeaves = async (req, res, next) => {
  try {
    const { status = "all", search = "" } = req.query;
    const query = req.user.role === "hr" ? {} : { employee: req.user._id };

    if (status !== "all") {
      query.status = status;
    }

    if (search.trim()) {
      query.$or = [
        { employeeName: { $regex: search.trim(), $options: "i" } },
        { employeeEmail: { $regex: search.trim(), $options: "i" } },
        { department: { $regex: search.trim(), $options: "i" } },
        { leaveType: { $regex: search.trim(), $options: "i" } },
        { reason: { $regex: search.trim(), $options: "i" } }
      ];
    }

    const leaves = await LeaveRequest.find(query).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    next(error);
  }
};

export const createLeave = async (req, res, next) => {
  try {
    const {
      leaveType,
      startDate,
      endDate,
      numberOfDays,
      reason,
      contactDuringLeave,
      handoverTo,
      emergencyContact
    } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      res.status(400);
      throw new Error("Leave type, dates, and reason are required");
    }

    const calculatedDays = calculateDays(startDate, endDate);

    if (!calculatedDays) {
      res.status(400);
      throw new Error("End date must be the same as or after start date");
    }

    const leave = new LeaveRequest({
      employee: req.user._id,
      employeeName: req.user.name,
      employeeEmail: req.user.email,
      department: req.user.department,
      designation: req.user.designation,
      leaveType,
      startDate,
      endDate,
      numberOfDays: numberOfDays ? Number(numberOfDays) : calculatedDays,
      reason,
      contactDuringLeave,
      handoverTo,
      emergencyContact
    });

    addNote(leave, req.user, "submitted", "Leave application submitted by employee.");
    await leave.save();

    res.status(201).json(leave);
  } catch (error) {
    next(error);
  }
};

export const updateLeaveByEmployee = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid leave id");
    }

    const leave = await LeaveRequest.findOne({ _id: req.params.id, employee: req.user._id });

    if (!leave) {
      res.status(404);
      throw new Error("Leave request not found");
    }

    if (leave.status !== "Pending") {
      res.status(400);
      throw new Error("Only pending leave requests can be edited by employee");
    }

    const allowedFields = [
      "leaveType",
      "startDate",
      "endDate",
      "numberOfDays",
      "reason",
      "contactDuringLeave",
      "handoverTo",
      "emergencyContact"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        leave[field] = req.body[field];
      }
    });

    if (req.body.startDate || req.body.endDate) {
      const days = calculateDays(leave.startDate, leave.endDate);
      if (!days) {
        res.status(400);
        throw new Error("End date must be the same as or after start date");
      }
      leave.numberOfDays = req.body.numberOfDays ? Number(req.body.numberOfDays) : days;
    }

    addNote(leave, req.user, "updated", "Employee updated a pending leave request.");
    await leave.save();

    res.json(leave);
  } catch (error) {
    next(error);
  }
};

export const decideLeave = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid leave id");
    }

    const { status, adjustedStartDate, adjustedEndDate, adjustedDays, hrNote } = req.body;

    if (!["Approved", "Rejected", "Cancelled"].includes(status)) {
      res.status(400);
      throw new Error("HR decision must be Approved, Rejected, or Cancelled");
    }

    if (!hrNote?.trim()) {
      res.status(400);
      throw new Error("HR note or reason is required");
    }

    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      res.status(404);
      throw new Error("Leave request not found");
    }

    leave.status = status;
    leave.hrDecisionBy = req.user._id;
    leave.hrDecisionByName = req.user.name;
    leave.hrNote = hrNote;

    if (adjustedStartDate) {
      leave.adjustedStartDate = adjustedStartDate;
    }

    if (adjustedEndDate) {
      leave.adjustedEndDate = adjustedEndDate;
    }

    if (adjustedDays) {
      leave.adjustedDays = Number(adjustedDays);
    }

    addNote(leave, req.user, status.toLowerCase(), hrNote);
    await leave.save();

    res.json(leave);
  } catch (error) {
    next(error);
  }
};

export const hrUpdateLeave = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid leave id");
    }

    const { adjustedStartDate, adjustedEndDate, adjustedDays, hrNote, status } = req.body;

    if (!hrNote?.trim()) {
      res.status(400);
      throw new Error("HR note is required for every change");
    }

    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      res.status(404);
      throw new Error("Leave request not found");
    }

    if (adjustedStartDate) {
      leave.adjustedStartDate = adjustedStartDate;
    }

    if (adjustedEndDate) {
      leave.adjustedEndDate = adjustedEndDate;
    }

    if (adjustedDays) {
      leave.adjustedDays = Number(adjustedDays);
    }

    if (status && ["Pending", "Approved", "Rejected", "Cancelled"].includes(status)) {
      leave.status = status;
    }

    leave.hrDecisionBy = req.user._id;
    leave.hrDecisionByName = req.user.name;
    leave.hrNote = hrNote;
    addNote(leave, req.user, "updated", hrNote);
    await leave.save();

    res.json(leave);
  } catch (error) {
    next(error);
  }
};
