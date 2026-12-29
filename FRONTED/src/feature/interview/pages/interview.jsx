import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import "../style/interview.scss"
import { useInterview } from "../hooks/useInterview"

// const report = {
//     matchScore: 85,
//     technicalQuestions: [
//         {
//             question: "How do you handle asynchronous operations in Node.js, and what are the advantages of using async/await over callbacks?",
//             intention: "To assess backend proficiency and understanding of Node.js event loop and asynchronous control flow.",
//             answer: "Asynchronous operations in Node.js can be handled using callbacks, promises, and async/await syntax. Async/await is built on top of promises and makes asynchronous code look and behave more like synchronous code, which greatly improves readability, simplifies error handling with try/catch blocks, and prevents callback hell."
//         },
//         {
//             question: "Can you explain how you integrated the Google Gemini API in your AI-Powered Job Preparation project?",
//             intention: "To verify hands-on experience with third-party AI API integration and payload management.",
//             answer: "In the AI-Powered Job Preparation application, I sent structured prompts containing the resume, job description, and self-description to the Google Gemini API using HTTP requests from the Node.js backend. I then parsed the JSON response returned by the model to dynamically render match scores, interview questions, and study plans on the frontend."
//         },
//         {
//             question: "What is the difference between SQL and NoSQL databases, and why did you choose MongoDB for StayEase?",
//             intention: "To evaluate database knowledge and architectural decision-making skills.",
//             answer: "SQL databases are relational with a fixed schema, whereas NoSQL databases like MongoDB are non-relational and store data as flexible, JSON-like documents. MongoDB was chosen for StayEase because property listings, reviews, and user attributes can have varying fields and benefit from a schema-less design that scales easily and handles nested data structures efficiently."
//         }
//     ],
//     behavioralQuestionSchema: [],
//     skillGaps: [
//         { skill: "React Native", severity: "medium" },
//         { skill: "Automated Testing", severity: "high" },
//         { skill: "Docker & Containerization", severity: "low" }
//     ],
//     preparationPlan: [
//         { day: 1, focus: "Core Node.js and Express.js Architecture", tasks: [] },
//         { day: 2, focus: "MongoDB and Mongoose ODM", tasks: [] },
//         { day: 3, focus: "API Integration and Asynchronous Programming", tasks: [] },
//         { day: 4, focus: "Data Structures and Algorithms", tasks: [] },
//         { day: 5, focus: "System Design and Scalability Basics", tasks: [] },
//         { day: 6, focus: "Behavioral Interview Preparation", tasks: [] },
//         { day: 7, focus: "Mock Interviews and Final Review", tasks: [] }
//     ]
// }

const Interview = () => {
    const [activeSection, setActiveSection] = useState("technical")
    const [openQuestion, setOpenQuestion] = useState(0)
    const [loadError, setLoadError] = useState("")
    const [reportsLoading, setReportsLoading] = useState(true)
    const [reportsError, setReportsError] = useState("")
    const { interviewId } = useParams()
    const navigate = useNavigate()
    const { report, reports, loading, getReport, getAllReports } = useInterview()

    useEffect(() => {
        if (!interviewId) return

        setLoadError("")
        getReport(interviewId).catch((error) => {
            setLoadError(error.response?.data?.message || error.message || "Unable to load this interview plan.")
        })
    }, [interviewId, getReport])

    useEffect(() => {
        getAllReports()
            .catch((error) => {
                setReportsError(error.response?.data?.message || error.message || "Unable to load recent reports.")
            })
            .finally(() => setReportsLoading(false))
    }, [getAllReports])

    if (loading) {
        return <main className="loading-screen"><h1>Loading your interview plan...</h1></main>
    }

    if (loadError) {
        return <main className="interview-empty"><h2>Unable to load report</h2><p>{loadError}</p><Link to="/">Back to interview form</Link></main>
    }

    if (!report) {
        return <main className="interview-empty"><h2>No report to display</h2><p>Generate an interview plan to see your report here.</p><Link to="/">Create an interview plan</Link></main>
    }
    const sections = [
        { id: "technical", label: "Technical questions" },
        { id: "behavioral", label: "Behavioral questions" },
        { id: "roadmap", label: "Road Map" }
    ]

    const questions = activeSection === "technical"
        ? report.technicalQuestions
        : report.behavioralQuestionSchema
    const sectionTitle = sections.find((section) => section.id === activeSection)?.label

    const selectSection = (sectionId) => {
        setActiveSection(sectionId)
        setOpenQuestion(0)
    }

    return (
        <main className="interview-page">
            <div className="interview-layout">
                <nav className="interview-nav" aria-label="Interview report sections">
                    <p className="interview-nav__label">Your interview plan</p>
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            type="button"
                            className={`interview-nav__item${activeSection === section.id ? " interview-nav__item--active" : ""}`}
                            aria-current={activeSection === section.id ? "page" : undefined}
                            onClick={() => selectSection(section.id)}
                        >
                            {section.label}
                        </button>
                    ))}
                </nav>

                <div className="interview-divider" aria-hidden="true" />

                <section className="interview-content" aria-live="polite">
                    {activeSection === "roadmap" ? (
                        <>
                            <header className="content-header">
                                <h2>Preparation Road Map</h2>
                                <span className="content-header__count">
                                    {report.preparationPlan.length} days
                                </span>
                            </header>
                            <div className="roadmap-list">
                                {report.preparationPlan.map((item) => (
                                    <article className="roadmap-day" key={item.day}>
                                        <div className="roadmap-day__header">
                                            <span className="roadmap-day__badge">Day {item.day}</span>
                                            <h3 className="roadmap-day__focus">{item.focus}</h3>
                                        </div>
                                        {item.tasks.length > 0 && (
                                            <ul className="roadmap-day__tasks">
                                                {item.tasks.map((task) => (
                                                    <li key={task}>
                                                        <span className="roadmap-day__bullet" aria-hidden="true" />
                                                        {task}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </article>
                                ))}
                            </div>
                        </>
                    ) : (
                        <>
                            <header className="content-header">
                                <h2>{sectionTitle}</h2>
                                <span className="content-header__count">
                                    {questions.length} {questions.length === 1 ? "question" : "questions"}
                                </span>
                            </header>
                            {questions.length > 0 ? (
                                <div className="q-list">
                                    {questions.map((item, index) => {
                                        const isOpen = openQuestion === index
                                        return (
                                            <article className="q-card" key={`${activeSection}-${index}`}>
                                                <button
                                                    type="button"
                                                    className="q-card__header"
                                                    aria-expanded={isOpen}
                                                    onClick={() => setOpenQuestion(isOpen ? -1 : index)}
                                                >
                                                    <span className="q-card__index">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>
                                                    <span className="q-card__question">{item.question}</span>
                                                    <span
                                                        className={`q-card__chevron${isOpen ? " q-card__chevron--open" : ""}`}
                                                        aria-hidden="true"
                                                    >
                                                        ⌄
                                                    </span>
                                                </button>
                                                {isOpen && (
                                                    <div className="q-card__body">
                                                        <div className="q-card__section">
                                                            <span className="q-card__tag q-card__tag--intention">What this assesses</span>
                                                            <p>{item.intention}</p>
                                                        </div>
                                                        <div className="q-card__section">
                                                            <span className="q-card__tag q-card__tag--answer">Suggested answer</span>
                                                            <p>{item.answer}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </article>
                                        )
                                    })}
                                </div>
                            ) : (
                                <div className="interview-empty">
                                    <h3>No behavioral questions yet</h3>
                                    <p>Behavioral questions will appear here when they are included in your interview report.</p>
                                </div>
                            )}
                        </>
                    )}
                </section>

                <div className="interview-divider" aria-hidden="true" />

                <aside className="interview-sidebar">
                    <section className="skill-gaps" aria-labelledby="skill-gaps-title">
                        <h2 className="skill-gaps__label" id="skill-gaps-title">Skill Gaps</h2>
                        {report.skillGaps.length > 0 ? (
                            <ul className="skill-gaps__list">
                                {report.skillGaps.map((gap) => (
                                    <li
                                        className={`skill-tag skill-tag--${gap.severity}`}
                                        key={gap.skill}
                                        title={`${gap.severity} priority`}
                                    >
                                        {gap.skill}
                                        <span>{gap.severity}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="sidebar-empty">No skill gaps identified.</p>
                        )}
                    </section>
                </aside>
            </div>
            <section className="recent-reports" aria-labelledby="recent-reports-title">
                <header className="recent-reports__header">
                    <h2 id="recent-reports-title">Recent Interview Reports</h2>
                    <span>{reports.length}</span>
                </header>
                {reportsLoading ? (
                    <p className="recent-reports__message">Loading recent reports...</p>
                ) : reportsError ? (
                    <p className="recent-reports__message" role="alert">{reportsError}</p>
                ) : reports.length > 0 ? (
                    <ul className="recent-reports__list">
                        {reports.map((recentReport) => (
                            <li key={recentReport._id}>
                                <button
                                    type="button"
                                    className={`recent-report${recentReport._id === interviewId ? " recent-report--active" : ""}`}
                                    aria-current={recentReport._id === interviewId ? "page" : undefined}
                                    onClick={() => navigate(`/interview/${recentReport._id}`)}
                                >
                                    <span className="recent-report__description">
                                        {recentReport.jobDescription?.slice(0, 120) || "Interview report"}
                                    </span>
                                    <span className="recent-report__meta">
                                        <span>{new Date(recentReport.createdAt).toLocaleDateString()}</span>
                                        <span>Match score: {recentReport.matchScore ?? "—"}%</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="recent-reports__message">No interview reports yet.</p>
                )}
            </section>
        </main>
    )
}

export default Interview
