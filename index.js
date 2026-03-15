const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const LLAVE_SECRETA = "clave_segura_123";

// ACTIVIDAD A: Login y Generación de Token
app.post('/login', (req, res) => {
    const { usuario, password } = req.body;
    // Credenciales de prueba
    if (usuario === "admin" && password === "123") {
        const token = jwt.sign({ user: usuario }, LLAVE_SECRETA, { expiresIn: '1h' });
        console.log("✅ Login exitoso para:", usuario);
        return res.json({ token });
    }
    console.log("❌ Intento de login fallido");
    res.status(401).json({ error: "Credenciales incorrectas" });
});

// ACTIVIDAD B y C: Ruta Protegida y Validación
app.get('/perfil', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: "No hay token" });

    jwt.verify(token, LLAVE_SECRETA, (err, decoded) => {
        if (err) return res.status(403).json({ error: "Token inválido" });
        res.json({ mensaje: "Acceso concedido a ruta protegida", datos: decoded });
    });
});

app.listen(3000, () => console.log("🚀 Servidor corriendo en el puerto 3000"));