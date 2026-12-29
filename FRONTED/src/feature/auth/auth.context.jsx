import { createContext, useEffect, useState } from "react";
import { getMe } from "./services/auth.api";

export const AuthContext = createContext(null)

export const AuthProvider = ({children}) =>{
    const [user,setUser] = useState(null)
    const [loading,setLoading] = useState(true)

    useEffect(() => {
        getMe()
            .then((data) => setUser(data.user))
            .catch((error) => {
                if (error.response?.status !== 401) {
                    console.error("Failed to restore session:", error)
                }
                setUser(null)
            })
            .finally(() => setLoading(false))
    }, [])

    return(
        <AuthContext.Provider value={{user,setUser,loading,setLoading}}>
            {children}
        </AuthContext.Provider>
    )
}