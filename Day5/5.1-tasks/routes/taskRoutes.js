const router = require("express").Router();
const controller = require("../controllers/taskController");

router.post("/", controller.create);
router.get("/", controller.list);
router.get("/:id", controller.find);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
