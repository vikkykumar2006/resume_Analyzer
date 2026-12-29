const pdfParse = require("pdf-parse");
const mongoose = require("mongoose");
const { generateInterviewReport } = require("../services/ai.services");
const interviewReportModel = require("../models/interviewReport.model");

async function generateInterViewReportController(req, res) {
  const { selfDescription, jobDescription } = req.body;
  const resumeFile = req.file;

  if (!jobDescription?.trim()) {
    return res.status(400).json({ message: "job description is required" });
  }

  if (!resumeFile && !selfDescription?.trim()) {
    return res.status(400).json({
      message: "a resume or self-description is required",
    });
  }

  let resume = "";
  if (resumeFile) {
    if (resumeFile.mimetype !== "application/pdf") {
      return res.status(400).json({ message: "resume must be a PDF file" });
    }

    const parser = new pdfParse.PDFParse({
      data: new Uint8Array(resumeFile.buffer),
    });
    const resumeContent = await parser.getText();
    resume = resumeContent.text;
  }

  const interviewReportByAi = await generateInterviewReport({
    resume,
    selfDescription,
    jobDescription,
  });

  const interviewReport = await interviewReportModel.create({
    user: req.user.id,
    resume,
    selfDescription,
    jobDescription,
    ...interviewReportByAi,
  });

  res.status(201).json({
    message: "interview report generated successfully",
    interviewReport,
  });
}

async function getInterviewReportByIdController(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.interviewId)) {
    return res.status(400).json({ message: "invalid interview report id" });
  }

  const interviewReport = await interviewReportModel.findOne({
    _id: req.params.interviewId,
    user: req.user.id,
  });

  if (!interviewReport) {
    return res.status(404).json({ message: "interview report not found" });
  }

  res.status(200).json({ interviewReport });
}

async function getAllInterviewReportsController(req, res) {
  const interviewReports = await interviewReportModel
    .find({ user: req.user.id })
    .select("jobDescription matchScore createdAt")
    .sort({ createdAt: -1 });

  res.status(200).json({ interviewReports });
}

module.exports = {
  generateInterViewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
};
