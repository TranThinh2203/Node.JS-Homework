const taskService = require("../services/taskService");

const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["todo", "doing", "done"];
const ALLOWED_UPDATE_FIELDS = ["title", "priority", "status"];

const missingTask = (res) => res.status(404).json({ error: "Task not found" });
const invalidId = (res) => res.status(400).json({ error: "Invalid id" });

function parsePositiveSafeInt(value) {
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) {
    return null;
  }

  const num = Number(value);
  if (!Number.isSafeInteger(num) || num <= 0) {
    return null;
  }

  return num;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function list(req, res) {
  const filters = {};

  if (req.query.status !== undefined) {
    if (
      typeof req.query.status !== "string" ||
      !VALID_STATUSES.includes(req.query.status)
    ) {
      return res.status(400).json({ error: "Invalid status query" });
    }
    filters.status = req.query.status;
  }

  if (req.query.priority !== undefined) {
    if (
      typeof req.query.priority !== "string" ||
      !VALID_PRIORITIES.includes(req.query.priority)
    ) {
      return res.status(400).json({ error: "Invalid priority query" });
    }
    filters.priority = req.query.priority;
  }

  return res.json(await taskService.list(filters));
}

async function find(req, res) {
  const id = parsePositiveSafeInt(req.params.id);
  if (id === null) {
    return invalidId(res);
  }

  const task = await taskService.find(id);
  if (!task) {
    return missingTask(res);
  }

  return res.json(task);
}

async function create(req, res) {
  const body = req.body;
  if (!isPlainObject(body)) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }

  if (typeof body.title !== "string" || !body.title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  if (
    typeof body.priority !== "string" ||
    !VALID_PRIORITIES.includes(body.priority)
  ) {
    return res
      .status(400)
      .json({ error: "Priority must be low, medium, or high" });
  }

  const task = await taskService.create({
    title: body.title.trim(),
    priority: body.priority,
  });

  return res.status(201).json(task);
}

async function update(req, res) {
  const id = parsePositiveSafeInt(req.params.id);
  if (id === null) {
    return invalidId(res);
  }

  const body = req.body;
  if (!isPlainObject(body)) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return res
      .status(400)
      .json({ error: "At least one field (title, priority, status) is required" });
  }

  const invalidKey = keys.find((key) => !ALLOWED_UPDATE_FIELDS.includes(key));
  if (invalidKey) {
    return res
      .status(400)
      .json({ error: `Field "${invalidKey}" is not allowed` });
  }

  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "title")) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      return res.status(400).json({ error: "Title must be a non-empty string" });
    }
    updates.title = body.title.trim();
  }

  if (Object.prototype.hasOwnProperty.call(body, "priority")) {
    if (
      typeof body.priority !== "string" ||
      !VALID_PRIORITIES.includes(body.priority)
    ) {
      return res
        .status(400)
        .json({ error: "Priority must be low, medium, or high" });
    }
    updates.priority = body.priority;
  }

  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    if (
      typeof body.status !== "string" ||
      !VALID_STATUSES.includes(body.status)
    ) {
      return res
        .status(400)
        .json({ error: "Status must be todo, doing, or done" });
    }
    updates.status = body.status;
  }

  const result = await taskService.update(id, updates);
  if (result.error === "not_found") {
    return missingTask(res);
  }
  if (result.error === "invalid_transition") {
    return res.status(409).json({ error: "Invalid status transition" });
  }

  return res.json(result.data);
}

async function remove(req, res) {
  const id = parsePositiveSafeInt(req.params.id);
  if (id === null) {
    return invalidId(res);
  }

  const result = await taskService.remove(id);
  if (result.error === "not_found") {
    return missingTask(res);
  }
  if (result.error === "in_progress") {
    return res
      .status(409)
      .json({ error: "Cannot delete a task with status doing" });
  }

  return res.status(204).end();
}

module.exports = {
  list,
  find,
  create,
  update,
  remove,
};
