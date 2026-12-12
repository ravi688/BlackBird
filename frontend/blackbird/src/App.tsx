
import { useEffect, useState } from 'react';

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';


import LoginPage from "./Pages/LoginPage.tsx";
import DashboardPage from './Pages/DashboardPage.tsx';

import './App.css';

interface Admin {
    authenticated: boolean;
    username: string;
}

function RedirectIfLoggedIn() {
    const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");
    const [, setAdmin] = useState<Admin | null>(null);

    useEffect(() => {
        const verifySession = async() => {
            try {
                const res = await fetch("/api/admin/me", {
                    method: "GET",
                    credentials: "include"
                });

                if (res.ok) {
                    const data: Admin = await res.json();
                    setAdmin(data);
                    setStatus("authorized");
                } else {
                    setStatus("unauthorized");
                }
            } catch {
                setStatus("unauthorized");
            }
        };
        verifySession();
    }, []);

    if (status == "loading") {
        return (<span>Verifying Session...</span>);
    }

    if (status == "unauthorized") {
        return <Outlet />;
    }

    return <Navigate to="/dashboard" replace />;
}

function ProtectedRoute() {

    const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");
    const [admin, setAdmin] = useState<Admin | null>(null);

    useEffect(() => {
        const verifySession = async() => {
            try {
                const res = await fetch("/api/admin/me", {
                    method: "GET",
                    credentials: "include"
                });

                if (res.ok) {
                    const data: Admin = await res.json();
                    setAdmin(data);
                    setStatus("authorized");
                } else {
                    setStatus("unauthorized");
                }
            } catch {
                setStatus("unauthorized");
            }
        };
        verifySession();
    }, []);

    if (status == "loading") {
        return (<span>Verifying Session...</span>);
    }

    if (status == "unauthorized") {
        return <Navigate to="/login" replace />;
    }

    return <Outlet context={admin}/>;
}

function App() {
	return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route element={<RedirectIfLoggedIn />}>
                    <Route path="/login" element={<LoginPage />} />
                </Route>
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
	)
}

export default App;
