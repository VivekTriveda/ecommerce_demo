const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
router.post("/register", async (req, res) => {

    const { username, email, password } = req.body;

    // 1. Username validation (only letters + numbers)
    const usernameRegex = /^[a-zA-Z0-9]+$/;
    if (!usernameRegex.test(username)) {
        return res.status(400).json({
            message: "Username must be alphanumeric only"
        });
    }

    // 2. Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            message: "Invalid email format, must be like example@domain.com"
        });
    }

    // 3. Password validation
    const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
        return res.status(400).json({
            message:
                "Password must be 8+ chars and include uppercase, lowercase, number, and symbol"
        });
    }

    // 4. Hash password (important)
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Save user
    const User = require("../models/User");

    const user = new User({
        username,
        email,
        password: hashedPassword
    });
  
    await user.save();

    res.json({
        message: "User Registered Successfully"
    });
});

// LOGIN (REAL CHECK)
router.post("/login", async (req, res) => {

    const { username, password } = req.body;

    // check user exists
    const user = await User.findOne({ username });

    if (!user) {
        return res.status(400).json({
            message: "User not found"
        });
    }

    // check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(400).json({
            message: "Invalid password"
        });
    }

    // create token (optional but good)
    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({
        message: "Login Successful",
        token,
        user: {
            username: user.username
        }
    });
});
router.post("/feedback", async (req, res) => {
    try {

        const feedback = new Feedback({
            name: req.body.name,
            email: req.body.email,
            mobile: req.body.mobile,
            gender: req.body.gender,
            comment: req.body.comment
        });

        await feedback.save();

        res.status(201).json({
            message: "Feedback Saved Successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});
module.exports = router;