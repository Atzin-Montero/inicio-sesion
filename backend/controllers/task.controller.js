const conexion = require("../config/db");

const taskController = {
    obtenerTareas: (req, res) => {
        // Obtenemos el ID de forma segura desde el token decodificado en el middleware
        const id_usuario = req.user.id; 
        const query = "SELECT * FROM tareas WHERE id_usuario = ?";

        conexion.query(query, [id_usuario], (error, resultados) => {
            if (error) return res.status(500).json({ error: "Error al consultar tareas" });
            res.json(resultados);
        });
    },

    crearTarea: (req, res) => {
        const { titulo } = req.body;
        const id_usuario = req.user.id; // ID seguro desde el token
        
        const query = "INSERT INTO tareas (titulo, id_usuario) VALUES (?, ?)";
        conexion.query(query, [titulo, id_usuario], (error, resultado) => {
            if (error) return res.status(500).json({ error: "Error al guardar la tarea" });
            res.status(201).json({ id: resultado.insertId, titulo });
        });
    },

    eliminarTarea: (req, res) => {
        const { id } = req.params;
        const query = "DELETE FROM tareas WHERE id = ?";

        conexion.query(query, [id], (error, resultado) => {
            if (error) return res.status(500).json({ error: "Error al eliminar la tarea" });
            res.json({ mensaje: "Tarea eliminada correctamente" });
        });
    }
};

module.exports = taskController;