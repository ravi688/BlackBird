import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar/Sidebar.tsx";
import type { SidebarEntry } from "../components/Sidebar/Sidebar.tsx";

import './DashboardPage.css'

import { useOutletContext } from 'react-router-dom';

interface OutletContext {
	authenticated: boolean;
	username: string;
}

const dashboardItems: SidebarEntry[] = [
	{
		label: "Home",
		path: "/dashboard/home"
	},
    {
		label: "Models",
		path: "/dashboard/models"
    },
    {
        label: "Compatibility Groups",
        path: "/dashboard/compatibility-groups"
    },
    {
    	label: "Artifacts",
    	path: "/dashboard/artifacts"
    },
    {
        label: "Distribution Packages",
        path: "/dashboard/distribution-packages"
    }
];

export default function DashboardPage() {
	const { authenticated, username } = useOutletContext<OutletContext>();
	if (!authenticated) {
		console.error("User not authenticated");
	}
	const hiText: string = `Hi ${username}!`;
    return (
        <div style={{ display: "flex", height: "100vh" }}>
        	<Sidebar title={hiText} items={dashboardItems} />
			<div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
				<div className="dashboard-banner">
					<div className="banner-title-container">
						<h2> BlackBird </h2>
					</div>
				</div>
				<div className="dashboard-outlet-container">
					<Outlet />
				</div>
			</div>
        </div>
    );
}
