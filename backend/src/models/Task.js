const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true },
        description: { type: String },
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
        dueDate: { type: Date },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium"
        },
        status: {
            type: String,
            enum: ["pending", "in-progress", "completed"],
            default: "pending"
        },
        tags: {
            type: [String],
            default: []
        },
        estimatedMinutes: { type: Number, min: 0 },
        completedMinutes: { type: Number, min: 0, default: 0 }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
