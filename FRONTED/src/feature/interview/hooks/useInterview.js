import { generateInterviewReport,getInterviewReportById,getAllInterviewReports } from "../services/interview.api";
import {useCallback, useContext} from "react";
import {InterviewContext} from "../interview.context.jsx";



export function useInterview() {
  // const [loading, setLoading] = useState(false);
  // const [reports, setReports] = useState([]);

  const context = useContext(InterviewContext);
  if(!context){
    throw new Error("useInterview must be used within an interviewProvider")
  }
  const {loading,setLoading,reports,setReports,report,setReport} = context;


  const generateReport = useCallback(async ({
    jobDescription,
    selfDescription,
    resumeFile,
  }) => {
    setLoading(true);
    try {
      const report = await generateInterviewReport({
        jobDescription,
        selfDescription,
        resumeFile,
      });
      setReport(report);
      return report;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setReport]);


  const getReport = useCallback(async (interviewId)=>{
    setLoading(true);
    try{
      const report = await getInterviewReportById(interviewId);
      setReport(report);
      return report;
    }finally{
      setLoading(false);
    }
  }, [setLoading, setReport]);

  const getAllReports = useCallback(async () =>{
    const reports = await getAllInterviewReports();
    setReports(reports);
    return reports;
  }, [setReports]);

  return { loading, report, reports, generateReport, getReport, getAllReports };
}
