const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
    getCourses,
    createCourse,
    updateCourse,
    deleteCourse
} = require("../controllers/courseController");

router.use(protect);

router.route("/").get(getCourses).post(createCourse);
router.route("/:id").put(updateCourse).delete(deleteCourse);

module.exports = router;
