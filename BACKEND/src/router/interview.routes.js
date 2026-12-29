const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.multer")

const interviewRouter = express.Router()

interviewRouter.post("/",authMiddleware.authUser,upload.single("resume"), interviewController.generateInterViewReportController)
interviewRouter.get("/",authMiddleware.authUser,interviewController.getAllInterviewReportsController)
interviewRouter.get("/:interviewId",authMiddleware.authUser,interviewController.getInterviewReportByIdController)


module.exports = interviewRouter