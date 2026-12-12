const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'todos.json');
const VALID_PRIORITIES = ['low', 'medium', 'high'];

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readTodos() {
  try {
    const rawData = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(rawData);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeTodos([]);
      return [];
    }
    throw error;
  }
}

async function writeTodos(todos) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk.toString();
      if (body.length > 1e6) {
        reject(Object.assign(new Error('Dữ liệu gửi lên quá lớn'), { statusCode: 413 }));
      }
    });

    req.on('end', () => {
      if (!body.trim()) {
        return reject(Object.assign(new Error('Request body không được để trống'), { statusCode: 400 }));
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(Object.assign(new Error('Định dạng JSON không hợp lệ'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function validateTodoPayload(payload, isUpdate = false) {
  const errors = [];
  const cleanData = {};

  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return { valid: false, errors: ['Dữ liệu gửi lên phải là một JSON Object.'] };
  }

  if (!isUpdate || payload.title !== undefined) {
    if (typeof payload.title !== 'string' || payload.title.trim() === '') {
      errors.push('Trường "title" là bắt buộc và phải là chuỗi không rỗng.');
    } else {
      cleanData.title = payload.title.trim();
    }
  }

  if (payload.completed !== undefined) {
    if (typeof payload.completed !== 'boolean') {
      errors.push('Trường "completed" phải có kiểu boolean (true hoặc false).');
    } else {
      cleanData.completed = payload.completed;
    }
  } else if (!isUpdate) {
    cleanData.completed = false;
  }

  if (payload.priority !== undefined) {
    if (typeof payload.priority !== 'string' || !VALID_PRIORITIES.includes(payload.priority.toLowerCase())) {
      errors.push(`Trường "priority" chỉ chấp nhận một trong các giá trị: ${VALID_PRIORITIES.join(', ')}.`);
    } else {
      cleanData.priority = payload.priority.toLowerCase();
    }
  } else if (!isUpdate) {
    cleanData.priority = 'medium';
  }

  if (isUpdate && Object.keys(cleanData).length === 0 && errors.length === 0) {
    errors.push('Cần cung cấp ít nhất một trường hợp lệ (title, completed, priority) để cập nhật.');
  }

  return { valid: errors.length === 0, errors, cleanData };
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
    const method = req.method;

    if (method === 'GET' && pathname === '/todos') {
      let todos = await readTodos();
      const completedParam = parsedUrl.searchParams.get('completed');

      if (completedParam !== null) {
        if (completedParam !== 'true' && completedParam !== 'false') {
          return sendJson(res, 400, { error: 'Tham số completed chỉ nhận giá trị true hoặc false.' });
        }
        const isCompleted = completedParam === 'true';
        todos = todos.filter((t) => t.completed === isCompleted);
      }

      return sendJson(res, 200, { count: todos.length, data: todos });
    }

    if (method === 'POST' && pathname === '/todos') {
      const body = await parseRequestBody(req);
      const { valid, errors, cleanData } = validateTodoPayload(body, false);

      if (!valid) {
        return sendJson(res, 400, { errors });
      }

      const todos = await readTodos();
      const nextId = todos.length > 0 ? Math.max(...todos.map((t) => t.id)) + 1 : 1;

      const newTodo = {
        id: nextId,
        title: cleanData.title,
        completed: cleanData.completed,
        priority: cleanData.priority,
      };

      todos.push(newTodo);
      await writeTodos(todos);

      return sendJson(res, 201, { message: 'Tạo công việc thành công', data: newTodo });
    }

    const todoIdMatch = pathname.match(/^\/todos\/([^/]+)$/);
    if (todoIdMatch) {
      const id = Number(todoIdMatch[1]);
      if (!Number.isInteger(id) || id <= 0) {
        return sendJson(res, 400, { error: 'ID công việc phải là số nguyên dương.' });
      }

      const todos = await readTodos();
      const index = todos.findIndex((t) => t.id === id);

      if (index === -1) {
        return sendJson(res, 404, { error: `Không tìm thấy công việc có ID = ${id}.` });
      }

      if (method === 'GET') {
        return sendJson(res, 200, { data: todos[index] });
      }

      if (method === 'PUT') {
        const body = await parseRequestBody(req);
        const { valid, errors, cleanData } = validateTodoPayload(body, true);

        if (!valid) {
          return sendJson(res, 400, { errors });
        }

        todos[index] = { ...todos[index], ...cleanData };
        await writeTodos(todos);

        return sendJson(res, 200, { message: 'Cập nhật công việc thành công', data: todos[index] });
      }

      if (method === 'DELETE') {
        const [deletedTodo] = todos.splice(index, 1);
        await writeTodos(todos);

        return sendJson(res, 200, { message: 'Xóa công việc thành công', data: deletedTodo });
      }

      return sendJson(res, 405, { error: 'Phương thức HTTP không được hỗ trợ cho route này.' });
    }

    if (method === 'GET' && pathname === '/stats') {
      const todos = await readTodos();
      const total = todos.length;
      const completed = todos.filter((t) => t.completed).length;
      const uncompleted = total - completed;

      return sendJson(res, 200, {
        total,
        completed,
        uncompleted,
      });
    }

    return sendJson(res, 404, { error: 'Đường dẫn (Route) không tồn tại.' });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return sendJson(res, statusCode, { error: error.message || 'Lỗi hệ thống nội bộ.' });
  }
});

server.listen(PORT, () => {
  console.log(`Todo REST API đang chạy tại http://localhost:${PORT}`);
});