import { useState } from 'react';
import { Navigate } from 'react-router-dom';

import Login from "../components/Login.tsx";

export default function LoginPage() {
    const [isSuccess, setIsSuccess] = useState<boolean>(false);
    const handleLogin = async (username: string, password: string) => {
        const response = await fetch(`/api/admin_auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({ username, password }),
        });

        if (!response.ok) {
            throw new Error("Invalid username or password");
        }

        setIsSuccess(true);
    };
    if(isSuccess) {
        return <Navigate to="/dashboard" replace />;
    }
    return (
        <div className="login-container">
            <Login onLogin={handleLogin} />
        </div>);
}
