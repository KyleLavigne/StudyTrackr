const Course = require("../models/Course");
const Task = require("../models/Task");
const {
    ValidationError,
    buildCoursePayload,
    buildCourseUpdatePayload
} = require("../utils/validators");

const handleCourseError = (res, error, fallbackMessage) => {
    if (error instanceof ValidationError) {
        return res.status(400).json({ message: error.message });
    }
    if (error.name === "CastError") {
        return res.status(404).json({ message: "Course not found" });
    }
    console.error(fallbackMessage, error);
    return res.status(500).json({ message: fallbackMessage });
};

exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find({ user: req.user._id }).sort("name");
        res.json(courses);
    } catch {
        res.status(500).json({ message: "Failed to load courses" });
    }
};

exports.createCourse = async (req, res) => {
    try {
        const payload = buildCoursePayload(req.body);
        if (payload.code === null) delete payload.code;
        if (payload.color === null) delete payload.color;

        const course = await Course.create({
            user: req.user._id,
            ...payload
        });

        res.status(201).json(course);
    } catch (err) {
        handleCourseError(res, err, "Failed to create course");
    }
};

exports.updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const course = await Course.findOne({ _id: id, user: req.user._id });
        if (!course) return res.status(404).json({ message: "Course not found" });

        const updates = buildCourseUpdatePayload(req.body);
        if (!Object.keys(updates).length) {
            return res.status(400).json({ message: "No updates provided" });
        }

        if (updates.name !== undefined) {
            course.name = updates.name;
        }
        if (updates.code !== undefined) {
            course.code = updates.code === null ? undefined : updates.code;
        }
        if (updates.color !== undefined) {
            course.color = updates.color === null ? undefined : updates.color;
        }
        await course.save();

        res.json(course);
    } catch (err) {
        handleCourseError(res, err, "Failed to update course");
    }
};

exports.deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const course = await Course.findOneAndDelete({
            _id: id,
            user: req.user._id
        });
        if (!course) return res.status(404).json({ message: "Course not found" });

        await Task.updateMany(
            { user: req.user._id, course: course._id },
            { $set: { course: null } }
        );

        res.status(204).end();
    } catch (err) {
        handleCourseError(res, err, "Failed to delete course");
    }
};
