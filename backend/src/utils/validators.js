class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

const TASK_PRIORITIES = ["low", "medium", "high"];
const TASK_STATUSES = ["pending", "in-progress", "completed"];

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

const toTrimmedString = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const str = String(value).trim();
    return str.length ? str : null;
};

const requireText = (value, field) => {
    const text = toTrimmedString(value);
    if (!text) {
        throw new ValidationError(`${field} is required`);
    }
    return text;
};

const optionalText = (value) => toTrimmedString(value);

const parsePositiveNumber = (value, field) => {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
        throw new ValidationError(`${field} must be a positive number`);
    }
    return num;
};

const parseDate = (value, field) => {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        throw new ValidationError(`Invalid ${field}`);
    }
    return parsed;
};

const parseTags = (value) => {
    if (value === undefined) return undefined;
    if (!Array.isArray(value)) {
        throw new ValidationError("Tags must be an array of strings");
    }
    return value.map((tag) => optionalText(tag)).filter((tag) => tag !== null && tag !== undefined);
};

const buildTaskPayloadInternal = (body, { partial = false } = {}) => {
    const payload = {};

    if (!partial || hasOwn(body, "title")) {
        payload.title = requireText(body.title, "Title");
    }

    if (hasOwn(body, "description")) {
        payload.description = optionalText(body.description);
    }

    if (hasOwn(body, "course")) {
        payload.course = optionalText(body.course);
    }

    if (hasOwn(body, "dueDate")) {
        payload.dueDate = parseDate(body.dueDate, "due date");
    }

    if (hasOwn(body, "priority")) {
        if (!TASK_PRIORITIES.includes(body.priority)) {
            throw new ValidationError("Invalid priority");
        }
        payload.priority = body.priority;
    }

    if (hasOwn(body, "status")) {
        if (!TASK_STATUSES.includes(body.status)) {
            throw new ValidationError("Invalid status");
        }
        payload.status = body.status;
    }

    if (hasOwn(body, "tags")) {
        payload.tags = parseTags(body.tags);
    }

    if (hasOwn(body, "estimatedMinutes")) {
        payload.estimatedMinutes = parsePositiveNumber(body.estimatedMinutes, "Estimated minutes");
    }

    if (hasOwn(body, "completedMinutes")) {
        payload.completedMinutes = parsePositiveNumber(body.completedMinutes, "Completed minutes");
    }

    return payload;
};

const buildCoursePayloadInternal = (body, { partial = false } = {}) => {
    const payload = {};

    if (!partial || hasOwn(body, "name")) {
        payload.name = requireText(body.name, "Course name");
    }

    if (hasOwn(body, "code")) {
        payload.code = optionalText(body.code);
    }

    if (hasOwn(body, "color")) {
        payload.color = optionalText(body.color);
    }

    return payload;
};

const buildTaskPayload = (body) => buildTaskPayloadInternal(body, { partial: false });
const buildTaskUpdatePayload = (body) => buildTaskPayloadInternal(body, { partial: true });
const buildCoursePayload = (body) => buildCoursePayloadInternal(body, { partial: false });
const buildCourseUpdatePayload = (body) => buildCoursePayloadInternal(body, { partial: true });

module.exports = {
    ValidationError,
    TASK_PRIORITIES,
    TASK_STATUSES,
    buildTaskPayload,
    buildTaskUpdatePayload,
    buildCoursePayload,
    buildCourseUpdatePayload
};
