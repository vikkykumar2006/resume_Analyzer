const express =  require("express")
const cookieParser  =  require("cookie-parser")
const cors = require("cors")
const app = express()
const path = require("path")

app.use(cookieParser())
app.use(express.json())
const _dirname = path.resolve()

app.use(cors(
    {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true
    }
))

const authRouter = require("./router/auth.routes")
const interviewRouter = require("./router/interview.routes")

app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.use(express.static(path.join(_dirname, "FRONTED", "dist")))
app.get("/{*splat}", (req, res) => {
    res.sendFile(path.resolve(_dirname, "FRONTED", "dist", "index.html"))
})


module.exports = app