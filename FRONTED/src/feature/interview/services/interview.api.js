import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
  withCredentials: true,
});

export async function generateInterviewReport({
  jobDescription,
  selfDescription,
  resumeFile,
}) {
  const formData = new FormData();
  formData.append("jobDescription", jobDescription);
  formData.append("selfDescription", selfDescription);

  if (resumeFile) {
    formData.append("resume", resumeFile);
  }

  const response = await api.post("/api/interview", formData);
  return response.data.interviewReport;
}


export const getInterviewReportById = async (interviewId) =>{
  const response = await api.get(`/api/interview/${interviewId}`);
  return response.data.interviewReport;
}

export const getAllInterviewReports = async () =>{

  const response = await api.get(`/api/interview/`)
  return response.data.interviewReports;
}