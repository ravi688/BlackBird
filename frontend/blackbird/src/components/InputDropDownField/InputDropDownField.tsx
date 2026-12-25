import React, {
    useState,
    useRef,
    useEffect,
    useMemo
} from "react";

import './InputDropDownField.css';

interface InputDropDownFieldProps {
    label: string;
    value: string | null;
    default?: string | null;
    placeholder?: string;
    onChange: (value: string) => void;
    children: React.ReactNode
}

export default function InputDropDownField({
    label,
    value,
    default: defaultValue = null,
    placeholder = "",
    onChange,
    children
}: InputDropDownFieldProps) {

    const [input, setInput] = useState(
        (value ?? defaultValue)?.toString() ?? ""
    );

    const [open, setOpen] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);

    // Synchronize input with selected value.
    useEffect(() => {
        setInput((value ?? defaultValue)?.toString() ?? "");
    }, [value, defaultValue]);

    // Close dropdown when clicking outside.
    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    // function selectItem(item: T) {
    //     setInput(item.toString());
    //     setOpen(false);
    //     onChange(item);
    // }

    return (
        <div className="input-dropdown-input-group">
        <label>{label}</label>
        <div className="input-dropdown-field" ref={containerRef}>
            <input
                type="text"
                value={input}
                placeholder={placeholder}
                autoComplete="off"
                onChange={event => {
                    setInput(event.target.value);
                    setOpen(true);
                    onChange(event.target.value);
                }}
                onFocus={() => {
                    setOpen(true);
                }}
            />

            {open && (
                <div className="input-dropdown-field-options">
                    {children}
                </div>
            )}
        </div>
    </div>
    );
}
