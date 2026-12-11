import mongoose from "mongoose";
import Task from "../models/Task.js";

const statuses = ["Pending", "In Progress", "Completed"];
const priorities = ["Low", "Medium", "High"];

const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

const isValidTaskInput = (body, requireTitle = false) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "A task object is required";
  }

  if (requireTitle && (typeof body.title !== "string" || !body.title.trim())) {
    return "A non-empty title is required";
  }

  if (
    Object.hasOwn(body, "title") &&
    (typeof body.title !== "string" || !body.title.trim())
  ) {
    return "Title must be a non-empty string";
  }

  if (Object.hasOwn(body, "status") && !statuses.includes(body.status)) {
    return "Status must be Pending, In Progress, or Completed";
  }

  if (Object.hasOwn(body, "priority") && !priorities.includes(body.priority)) {
    return "Priority must be Low, Medium, or High";
  }

  return null;
};

const getTaskUpdates = (body) => {
  const updates = {};
  const fields = ["title", "description", "status", "priority", "dueDate"];

  for (const field of fields) {
    if (Object.hasOwn(body, field)) {
      updates[field] = field === "title" ? body[field].trim() : body[field];
    }
  }

  return updates;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const handleDatabaseError = (res, error, message) => {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return sendError(res, 400, "Task data is invalid");
  }

  return sendError(res, 500, message);
};

export const getTasks = async (req, res) => {
  const { status, priority, search } = req.query;

  if (status !== undefined && !statuses.includes(status)) {
    return sendError(res, 400, "Status filter is invalid");
  }

  if (priority !== undefined && !priorities.includes(priority)) {
    return sendError(res, 400, "Priority filter is invalid");
  }

  if (search !== undefined && typeof search !== "string") {
    return sendError(res, 400, "Search must be a string");
  }

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const titleSearch = search?.trim();
  if (titleSearch) {
    filter.title = { $regex: escapeRegex(titleSearch), $options: "i" };
  }

  try {
    const tasks = await Task.find(filter);
    return res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    return handleDatabaseError(res, error, "Unable to get tasks");
  }
};

export const getTask = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return sendError(res, 400, "Task ID is invalid");
  }

  try {
    const task = await Task.findById(req.params.id);
    if (!task) return sendError(res, 404, "Task not found");

    return res.status(200).json({ success: true, data: task });
  } catch (error) {
    return handleDatabaseError(res, error, "Unable to get task");
  }
};

export const createTask = async (req, res) => {
  const validationError = isValidTaskInput(req.body, true);
  if (validationError) return sendError(res, 400, validationError);

  try {
    const task = await Task.create(getTaskUpdates(req.body));
    return res.status(201).json({
      success: true,
      message: "Task created",
      data: task,
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Unable to create task");
  }
};

export const updateTask = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return sendError(res, 400, "Task ID is invalid");
  }

  const validationError = isValidTaskInput(req.body);
  if (validationError) return sendError(res, 400, validationError);

  const updates = getTaskUpdates(req.body);
  if (Object.keys(updates).length === 0) {
    return sendError(res, 400, "At least one task field is required");
  }

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!task) return sendError(res, 404, "Task not found");

    return res.status(200).json({
      success: true,
      message: "Task updated",
      data: task,
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Unable to update task");
  }
};

export const deleteTask = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return sendError(res, 400, "Task ID is invalid");
  }

  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return sendError(res, 404, "Task not found");

    return res.status(200).json({
      success: true,
      message: "Task deleted",
      data: task,
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Unable to delete task");
  }
};
