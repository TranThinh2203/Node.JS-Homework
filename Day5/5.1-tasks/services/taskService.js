const ALLOWED_TRANSITIONS = {
  todo: ["doing"],
  doing: ["todo", "done"],
  done: [],
};

const tasks = [];
let nextId = 1;

function canTransitionStatus(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) {
    return true;
  }
  return ALLOWED_TRANSITIONS[currentStatus].includes(nextStatus);
}

function list(filters = {}) {
  return tasks
    .filter((task) => {
      if (filters.status !== undefined && task.status !== filters.status) {
        return false;
      }
      if (filters.priority !== undefined && task.priority !== filters.priority) {
        return false;
      }
      return true;
    })
    .map((task) => ({ ...task }));
}

function find(id) {
  const task = tasks.find((item) => item.id === id);
  return task ? { ...task } : null;
}

function create({ title, priority }) {
  const task = {
    id: nextId++,
    title,
    priority,
    status: "todo",
  };
  tasks.push(task);
  return { ...task };
}

function update(id, updates) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return { error: "not_found" };
  }

  if (
    updates.status !== undefined &&
    !canTransitionStatus(task.status, updates.status)
  ) {
    return { error: "invalid_transition" };
  }

  if (updates.title !== undefined) {
    task.title = updates.title;
  }
  if (updates.priority !== undefined) {
    task.priority = updates.priority;
  }
  if (updates.status !== undefined) {
    task.status = updates.status;
  }

  return { data: { ...task } };
}

function remove(id) {
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) {
    return { error: "not_found" };
  }

  if (tasks[index].status === "doing") {
    return { error: "in_progress" };
  }

  tasks.splice(index, 1);
  return { deleted: true };
}

module.exports = {
  list,
  find,
  create,
  update,
  remove,
};
