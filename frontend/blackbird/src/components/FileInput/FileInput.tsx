import React, { useRef, useState } from 'react';

import './FileInput.css';


interface FileInputProps {
    onChange: (file: File | undefined) => void;
}

export default function FileInput({ onChange }: FileInputProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | undefined>(undefined);
    const [isDragging, setIsDragging] = useState(false);

    const selectFile = (selectedFile?: File) => {
        setFile(selectedFile);
        onChange(selectedFile);
    };

   const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);

        selectFile(e.dataTransfer.files[0]);
    };

	return (
        <div className="artifact-upload">
            <div
                className={`drop-zone ${isDragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    onChange={(e) => selectFile(e.target.files?.[0])}
                />

                {file ? (
                    <div>
                        <strong>{file.name}</strong>
                        <p>{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                ) : (
                    <div>
                        <p>Drag and drop a file here</p>
                        <p>or click to browse</p>
                    </div>
                )}
            </div>

        </div>
	);
}
