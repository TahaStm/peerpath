const express = require("express");
const cors = require("cors");
const { UPLOAD_DIR } = require("./middlewares/upload");

// Load every model so their indexes are created on startup
require("./models/User");
require("./models/Availability");
require("./models/Booking");
require("./models/Message");
require("./models/Transaction");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Person 1 (Taha): add your routes here
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/mentors", require("./routes/mentors"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/ai", require("./routes/ai"));

// Person 2 (Arvin)
app.use("/api/availability", require("./routes/availability"));
app.use("/api/bookings", require("./routes/bookings"));
app.use("/api/chat", require("./routes/chat"));
app.use("/uploads", express.static(UPLOAD_DIR, { setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff") }));

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

// Express needs all 4 parameters to treat this as the error handler
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.name === "ValidationError") {
        const first = Object.values(err.errors)[0];
        return res.status(400).json({ message: first.message });
    }
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? "Something went wrong." : err.message });
});

module.exports = app;
