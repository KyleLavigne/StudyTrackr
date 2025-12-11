const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.register = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ message: "Email and password required" });

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: "Email already in use" });

        const user = await User.create({ email, password });

        res.status(201).json({
            user: { _id: user._id, email: user.email },
            token: generateToken(user._id)
        });
    } catch (err) {
        console.error("Register error", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        const match = await user.matchPassword(password);
        if (!match) return res.status(401).json({ message: "Invalid email or password" });

        res.json({
            user: { _id: user._id, email: user.email },
            token: generateToken(user._id)
        });
    } catch (err) {
        console.error("Login error", err);
        res.status(500).json({ message: "Server error" });
    }
};
