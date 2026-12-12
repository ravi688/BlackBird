import SidebarItem from "./SidebarItem.tsx";
import "./Sidebar.css";

export interface SidebarEntry {
    label: string;
    path: string;
}

interface SidebarProps {
    title: string;
    items: SidebarEntry[];
}

export default function Sidebar({
    title,
    items
}: SidebarProps) {

    return (
        <div className="sidebar">

            <h2 className="sidebar-title">
                {title}
            </h2>

            <div className="sidebar-items">
                {items.map((item) => (
                    <SidebarItem
                        key={item.path}
                        label={item.label}
                        path={item.path}
                    />
                ))}
            </div>

            <button className="logout-button">Logout</button>

        </div>
    );
}
