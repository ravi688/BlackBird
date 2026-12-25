import React, {
    useState,
    useRef,
    useEffect,
    useMemo
} from "react";

import './DropDownField.css';

interface DropDownFieldProps<T extends string | number> {
    label: string;
    items: T[];
    value: T | null;
    default?: T | null;
    placeholder?: string;
    onChange: (value: T) => void;
}

export default function DropDownField<T extends string | number>({
    label,
    items,
    value,
    default: defaultValue = null,
    placeholder = "",
    onChange
}: DropDownFieldProps<T>) {

    const [input, setInput] = useState(
        (value ?? defaultValue)?.toString() ?? ""
    );

    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);

    // Synchronize input with selected value.
    useEffect(() => {
        setInput((value ?? defaultValue)?.toString() ?? "");
    }, [value, defaultValue]);

    // Prefix filtering.
    const filteredItems = useMemo(() => {
        const search = input.toLowerCase();

        if (!search) {
            return items;
        }

        return items.filter(item =>
            item.toString().toLowerCase().startsWith(search)
        );
    }, [items, input]);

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

    function selectItem(item: T) {
        setInput(item.toString());
        setOpen(false);
        onChange(item);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                setOpen(true);
                setHighlightedIndex(index =>
                    Math.min(index + 1, filteredItems.length - 1)
                );
                break;

            case "ArrowUp":
                event.preventDefault();
                setOpen(true);
                setHighlightedIndex(index =>
                    Math.max(index - 1, 0)
                );
                break;

            case "Enter":
                event.preventDefault();

                if (open && filteredItems[highlightedIndex] !== undefined) {
                    selectItem(filteredItems[highlightedIndex]);
                }
                break;

            case "Escape":
                setOpen(false);
                break;
        }
    }

    return (
        <div className="dropdown-input-group">
        <label>{label}</label>
        <div className="dropdown-field" ref={containerRef}>
            <input
                type="text"
                value={input}
                placeholder={placeholder}
                autoComplete="off"
                onChange={event => {
                    setInput(event.target.value);
                    setOpen(true);
                    setHighlightedIndex(0);
                }}
                onFocus={() => {
                    setOpen(true);
                    setHighlightedIndex(0);
                }}
                onKeyDown={handleKeyDown}
            />

            {open && (
                <div className="dropdown-field-options">
                    {filteredItems.length > 0 ? (
                        filteredItems.map((item, index) => (
                            <div
                                key={`${typeof item}-${item}`}
                                className={`dropdown-field-option ${
                                    index === highlightedIndex
                                        ? "highlighted"
                                        : ""
                                }`}
                                onMouseDown={event => {
                                    event.preventDefault();
                                    selectItem(item);
                                }}
                                onMouseEnter={() => {
                                    setHighlightedIndex(index);
                                }}
                            >
                                {item.toString()}
                            </div>
                        ))
                    ) : (
                        <div className="dropdown-field-empty">
                            No matching options
                        </div>
                    )}
                </div>
            )}
        </div>
    </div>
    );
}
