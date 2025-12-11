const Task = require("../models/Task");
const Course = require("../models/Course");
const {
    ValidationError,
    buildTaskPayload,
    buildTaskUpdatePayload
} = require("../utils/validators");

const handleTaskError = (res, error, fallbackMessage) => {
    if (error instanceof ValidationError) {
        return res.status(400).json({ message: error.message });
    }
    if (error.name === "CastError") {
        return res.status(404).json({ message: "Task not found" });
    }
    console.error(fallbackMessage, error);
    return res.status(500).json({ message: fallbackMessage });
};

const sanitizeNullableField = (payload, field) => {
    if (payload[field] === null) {
        delete payload[field];
    }
};

const assignNullable = (entity, field, value) => {
    if (value === undefined) return;
    if (value === null) {
        entity[field] = undefined;
    } else {
        entity[field] = value;
    }
};

const resolveCourseForUser = async (courseValue, userId) => {
    if (courseValue === undefined) return undefined;
    if (courseValue === null) return null;
    try {
        const course = await Course.findOne({ _id: courseValue, user: userId });
        if (!course) {
            throw new ValidationError("Course not found");
        }
        return course._id;
    } catch (err) {
        if (err.name === "CastError") {
            throw new ValidationError("Course not found");
        }
        throw err;
    }
};

exports.getTasks = async (req, res) => {
    try {
        const { search, course, status, priority, from, to } = req.query;
        const query = { user: req.user._id };

        if (course) query.course = course;
        if (status === "open") {
            query.status = { $ne: "completed" };
        } else if (status) {
            query.status = status;
        }
        if (priority) query.priority = priority;

        if (from || to) {
            query.dueDate = {};
            if (from) query.dueDate.$gte = new Date(from);
            if (to) query.dueDate.$lte = new Date(to);
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        const tasks = await Task.find(query).populate("course", "name").sort({ dueDate: 1 });

        res.json(tasks);
    } catch (err) {
        console.error("getTasks error", err);
        res.status(500).json({ message: "Failed to load tasks" });
    }
};

exports.createTask = async (req, res) => {
    try {
        const payload = buildTaskPayload(req.body);
        const courseId = await resolveCourseForUser(payload.course, req.user._id);

        if (courseId === null) {
            delete payload.course;
        } else if (courseId) {
            payload.course = courseId;
        } else {
            delete payload.course;
        }

        ["description", "dueDate", "estimatedMinutes", "completedMinutes"].forEach((field) =>
            sanitizeNullableField(payload, field)
        );

        payload.user = req.user._id;
        const task = await Task.create(payload);
        await task.populate("course", "name");

        res.status(201).json(task);
    } catch (err) {
        handleTaskError(res, err, "Failed to create task");
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findOne({ _id: id, user: req.user._id });
        if (!task) return res.status(404).json({ message: "Task not found" });

        const updates = buildTaskUpdatePayload(req.body);
        if (!Object.keys(updates).length) {
            return res.status(400).json({ message: "No updates provided" });
        }

        const courseId = await resolveCourseForUser(updates.course, req.user._id);

        assignNullable(task, "title", updates.title);
        if (updates.description !== undefined) {
            assignNullable(task, "description", updates.description);
        }
        if (updates.dueDate !== undefined) {
            assignNullable(task, "dueDate", updates.dueDate);
        }
        if (updates.priority !== undefined) {
            task.priority = updates.priority;
        }
        if (updates.status !== undefined) {
            task.status = updates.status;
        }
        if (updates.tags !== undefined) {
            task.tags = updates.tags;
        }
        if (updates.estimatedMinutes !== undefined) {
            assignNullable(task, "estimatedMinutes", updates.estimatedMinutes);
        }
        if (updates.completedMinutes !== undefined) {
            assignNullable(task, "completedMinutes", updates.completedMinutes);
        }
        if (courseId !== undefined) {
            assignNullable(task, "course", courseId);
        }

        await task.save();
        await task.populate("course", "name");
        res.json(task);
    } catch (err) {
        handleTaskError(res, err, "Failed to update task");
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });
        if (!task) return res.status(404).json({ message: "Task not found" });

        res.status(204).end();
    } catch (err) {
        handleTaskError(res, err, "Failed to delete task");
    }
};

exports.getTaskById = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findOne({ _id: id, user: req.user._id }).populate("course", "name");
        if (!task) return res.status(404).json({ message: "Task not found" });
        res.json(task);
    } catch (err) {
        handleTaskError(res, err, "Failed to fetch task");
    }
};
