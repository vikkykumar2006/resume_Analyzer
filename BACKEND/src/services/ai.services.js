
const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");

const interviewReportSchema = z.object({
  matchScore: z
    .number()
    .min(50)
    .max(100)
    .describe("Overall resume and job description match score."),

  technicalQuestions: z
    .array(
      z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string(),
      })
    )
    .describe("Technical interview questions with answers."),

  behavioralQuestionSchema: z
    .array(
      z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string(),
      })
    )
    .describe("Behavioral interview questions with sample answers."),

  skillGaps: z
    .array(
      z.object({
        skill: z.string(),
        severity: z.enum(["high", "medium", "low"]),
        reason: z.string(),
        recommendation: z.string(),
      })
    )
    .describe("Skills the candidate should improve."),

  preparationPlan: z
    .array(
      z.object({
        day: z.number().int().positive(),
        focus: z.string(),
        tasks: z.array(z.string()),
      })
    )
    .describe("A day-by-day interview preparation plan."),
});

async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  if (!process.env.GOOGLE_GENAI_API_KEY) {
    throw new Error("GOOGLE_GENAI_API_KEY is missing from .env");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
  });

  if ((!resume?.trim() && !selfDescription?.trim()) || !jobDescription?.trim()) {
    throw new Error("A resume or self-description and a job description are required.");
  }

  const prompt = `
You are an expert technical interviewer and career coach.

Analyze the candidate's information and generate a personalized
interview preparation report.

RESUME:
${resume}

SELF-DESCRIPTION:
${selfDescription || "Not provided"}

JOB DESCRIPTION:
${jobDescription}

Follow these requirements:
1. matchScore: Give a realistic score from 50 to 100.
2. technicalQuestions: Generate relevant technical questions.
   Each item must contain question, intention, and answer.
3. behavioralQuestionSchema: Generate relevant behavioral questions.
   Each item must contain question, intention, and answer.
   Do not invent personal experiences. Use placeholders if needed.
4. skillGaps: Identify relevant skills to improve.
   Each item must contain skill, severity, reason, and recommendation.
   Distinguish missing resume evidence from confirmed skill gaps.
5. preparationPlan: Create a practical preparation plan.
   Each item must contain day, focus, and tasks.
   The tasks field must be an array of actionable strings.

Return all five required fields using the supplied JSON schema.
Do not return arrays as strings.
Do not omit required fields.
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: z.toJSONSchema(
          interviewReportSchema
        ),
      },
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty response.");
    }

    // Convert Gemini's JSON text into a JavaScript object.
    const jsonResponse = JSON.parse(response.text);

    // Validate the complete response against the Zod schema.
    const validatedReport =
      interviewReportSchema.parse(jsonResponse);

    return validatedReport;
  } catch (error) {
    console.error(
      "Gemini request failed:",
      error.message
    );

    throw error;
  }
}

module.exports = { generateInterviewReport };
