const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/database");
const authRoutes = require("./routes/auth");
const testAuthRoutes = require("./routes/test-auth");
const orderRoutes = require("./routes/orders");
const adminOrderRoutes = require("./routes/admin-orders");
const productRoutes = require("./routes/products");

const app = express();
const PORT = 3000;

// ================================
// MIDDLEWARES
// ================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ================================
// FICHIERS DU SITE
// ================================

app.use(express.static(__dirname));

// ================================
// PAGE D'ACCUEIL
// ================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// ================================
// API DE TEST
// ================================

app.get("/api", (req, res) => {
    res.json({
        message: "API AutoCorp fonctionne !",
        status: "success"
    });
});

// ================================
// TEST SERVEUR
// ================================

app.get("/api/health", (req, res) => {
    res.json({
        server: "AutoCorp",
        status: "online"
    });
});

// ================================
// AUTHENTIFICATION
// ================================

app.use("/api/auth", authRoutes);

app.use("/api/test-auth", testAuthRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/admin/orders", adminOrderRoutes);

app.use("/api/products", productRoutes);
// ================================
// 404 API
// ================================

app.use("/api", (req, res) => {
    res.status(404).json({
        message: "Route API introuvable"
    });
});

// ================================
// DÉMARRAGE DU SERVEUR
// ================================

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("");
            console.log("================================");
            console.log("       AUTOCORP");
            console.log("================================");
            console.log(`Serveur : http://localhost:${PORT}`);
            console.log(`API     : http://localhost:${PORT}/api`);
            console.log("================================");
        });

    } catch (error) {
        console.error(
            "Impossible de démarrer AutoCorp :",
            error.message
        );

        process.exit(1);
    }
};

startServer();
