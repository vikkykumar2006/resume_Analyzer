import {createBrowserRouter} from "react-router"
import Register from "./feature/auth/pages/register"
import Login from "./feature/auth/pages/login"
import Protected from "./feature/auth/components/Protected"
import Interview from "./feature/interview/pages/interview"
import Home from "./feature/interview/pages/home.jsx"
export  const router = createBrowserRouter([
    {
        path:"/login",
        element:<Login/>
    },
    {
        path:"/register",
        element:<Register/>
    },
    {
        path:"/",
        element:<Protected><Home/></Protected>
    },
    {
        path:"/interview",
        element:<Protected><Interview/></Protected>
    },
    {
        path:"/interview/:interviewId",
        element:<Protected><Interview/></Protected>
    }
])