
import { useEffect, useState } from 'react';

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';


import LoginPage from "./Pages/LoginPage.tsx";
import DashboardPage from './Pages/DashboardPage.tsx';

import Home from './Pages/DashboardDetails/Home.tsx';
import Models from './Pages/DashboardDetails/Models.tsx';
import CompatibilityGroups from './Pages/DashboardDetails/CompatibilityGroups.tsx';
import Artifacts from './Pages/DashboardDetails/Artifacts.tsx';
import DistributionPackages from './Pages/DashboardDetails/DistributionPackages.tsx';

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
                const res = await fetch("/api/admin_auth/me", {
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
                const res = await fetch("/api/admin_auth/me", {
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
                <Route path="/dashboard" element={<Navigate to="/dashboard/home" replace />} />
                <Route element={<RedirectIfLoggedIn />}>
                    <Route path="/login" element={<LoginPage />} />
                </Route>
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<DashboardPage />} >
                        <Route path="home" element={<Home />}/>
                        <Route path="models" element={<Models />}/>
                        <Route path="compatibility-groups" element={<CompatibilityGroups />}/>
                        <Route path="artifacts" element={<Artifacts />}/>
                        <Route path="distribution-packages" element={<DistributionPackages />}/>
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
	)
}

export default App;
