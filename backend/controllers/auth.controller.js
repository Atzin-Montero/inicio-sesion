const conexion = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const authController = {
    registrar: (req, res) => {
        const { correo, contrasena } = req.body;
        if (!correo || !contrasena) return res.status(400).json({ error: "Datos incompletos" });

        bcrypt.genSalt(10, (err, salt) => {
            if (err) return res.status(500).json({ error: "Error de servidor" });
            bcrypt.hash(contrasena, salt, (err, hashContrasena) => {
                if (err) return res.status(500).json({ error: "Error al encriptar" });

                const query = "INSERT INTO usuarios (correo, contrasena) VALUES (?, ?)";
                conexion.query(query, [correo, hashContrasena], (error, resultado) => {
                    if (error) {
                        if (error.code === "ER_DUP_ENTRY") return res.status(400).json({ error: "El correo ya existe" });
                        return res.status(500).json({ error: "Error al registrar" });
                    }
                    res.status(201).json({ mensaje: "Usuario registrado" });
                });
            });
        });
    },

    login: (req, res) => {
        const { correo, contrasena } = req.body;

        const query = "SELECT * FROM usuarios WHERE correo = ?";
        conexion.query(query, [correo], (error, resultados) => {
            if (error) return res.status(500).json({ error: "Error en el servidor" });
            if (resultados.length === 0) return res.status(400).json({ error: "Usuario no encontrado" });

            const usuario = resultados[0];

            bcrypt.compare(contrasena, usuario.contrasena, (err, valido) => {
                if (err || !valido) return res.status(400).json({ error: "Contraseña incorrecta" });

                // ¡AQUÍ ESTÁ EL CAMBIO PRINCIPAL!: Creamos el Token con el ID y correo del usuario
                const token = jwt.sign(
                    { id: usuario.id, correo: usuario.correo },
                    process.env.JWT_SECRET,
                    { expiresIn: '2h' } // El token expira en 2 horas por seguridad
                );

                res.json({ 
                    mensaje: "Login correcto", 
                    token: token, // Enviamos el token al frontend
                    usuario: { correo: usuario.correo } 
                });
            });
        });
    }
};

module.exports = authController;