const express = require("express");

const app = express();
const registrations = [];
const courses = [
  { id: 1, name: "HTML & CSS", price: 1500000 },
  { id: 2, name: "JavaScript", price: 2500000 },
  { id: 3, name: "Node.js", price: 3000000 }
];
let requestCount = 0;

app.use((req, res, next) => {
  requestCount += 1;
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));

function validateRegistration(req, res, next) {
  for (const field of ["name", "email", "course"]) {
    const value = req.body?.[field];
    if (typeof value !== "string" || !value.trim()) {
      return res.status(400).json({ error: "Thiếu hoặc sai field " + field });
    }
  }
  next();
}

app.get("/", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Khóa học</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <h1>Khóa học</h1>
  <a href="/courses">Xem khóa học</a> · <a href="/register">Đăng ký</a>
</body>
</html>`);
});

app.get("/courses", (req, res) => {
  const rows = courses.map(course =>
    `<li><a href="/courses/${course.id}">${course.name}</a></li>`
  );
  res.send(`<h1>Danh sách khóa học</h1><ul>${rows.join("")}</ul>`);
});

app.get("/courses/:id", (req, res) => {
  const course = courses.find(item => item.id === Number(req.params.id));
  if (!course) return res.status(404).send("Không tìm thấy khóa học");
  res.send(`<h1>${course.name}</h1><p>Học phí: ${course.price.toLocaleString("vi-VN")} đồng</p>`);
});

app.get("/register", (req, res) => {
  res.send(`
    <h1>Register Course</h1>
    <form action="/register" method="post">
      <input name="name" placeholder="Your name">
      <input name="email" placeholder="Your email">
      <select name="course">
        <option value="HTML & CSS">HTML & CSS</option>
        <option value="JavaScript">JavaScript</option>
        <option value="Node.js">Node.js</option>
      </select>
      <button type="submit">Register</button>
    </form>
  `);
});

app.post("/register", validateRegistration, (req, res) => {
  const registration = {
    name: req.body.name.trim(),
    email: req.body.email.trim().toLowerCase(),
    course: req.body.course.trim()
  };
  const duplicate = registrations.some(
    item => item.email === registration.email && item.course === registration.course
  );
  if (duplicate) {
    return res.status(409).json({ error: "Đã đăng ký khóa học này" });
  }
  registrations.push(registration);
  if (req.is("application/json")) {
    return res.status(201).json(registration);
  }
  res.status(201).send("<h1>Đăng ký thành công</h1>");
});

app.get("/registrations", (req, res) => {
  res.json(registrations);
});

app.get("/stats", (req, res) => {
  res.json({ requestCount });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(3001, () => console.log("API đang chạy ở port 3001"));