const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        name: { type: String, required: true },
        code: { type: String },
        color: { type: String }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
