const express = require("express");
const router = express.Router();
const taskController = require("../controllers/task.controller");
const verifyToken = require("../middleware/auth.middleware");

router.get("/tareas", verifyToken, taskController.obtenerTareas);
router.post("/tareas", verifyToken, taskController.crearTarea);
router.delete("/tareas/:id", verifyToken, taskController.eliminarTarea);

module.exports = router;