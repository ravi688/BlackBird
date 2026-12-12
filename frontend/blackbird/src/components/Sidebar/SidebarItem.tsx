import { Link, useLocation } from "react-router-dom";

interface SidebarItemProps {
    label: string;
    path: string;
}

export default function SidebarItem({
    label,
    path
}: SidebarItemProps) {

    const location = useLocation();

    const isActive = location.pathname === path;

    return (
        <Link
            to={path}
            className={
                isActive
                    ? "sidebar-item active"
                    : "sidebar-item"
            }
        >
            {label}
        </Link>
    );
}
