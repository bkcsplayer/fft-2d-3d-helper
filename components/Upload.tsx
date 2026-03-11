import React, {useCallback, useEffect, useRef, useState} from 'react'
import {useOutletContext} from "react-router";
import {CheckCircle2, FileCode, Scan, UploadCloud} from "lucide-react";
import {PROGRESS_INCREMENT, REDIRECT_DELAY_MS, PROGRESS_INTERVAL_MS} from "../lib/constants";

interface UploadProps {
    onComplete?: (base64Data: string) => void;
}

const Upload = ({ onComplete }: UploadProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [progress, setProgress] = useState(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const { isSignedIn } = useOutletContext<AuthContext>();

    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };
    }, []);

    const processFile = useCallback((file: File) => {
        if (!isSignedIn) return;

        setFile(file);
        setProgress(0);

        const reader = new FileReader();
        reader.onerror = () => {
            setFile(null);
            setProgress(0);
        };
        reader.onloadend = () => {
            const base64Data = reader.result as string;

            intervalRef.current = setInterval(() => {
                setProgress((prev) => {
                    const next = prev + PROGRESS_INCREMENT;
                    if (next >= 100) {
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                        }
                        timeoutRef.current = setTimeout(() => {
                            onComplete?.(base64Data);
                            timeoutRef.current = null;
                        }, REDIRECT_DELAY_MS);
                        return 100;
                    }
                    return next;
                });
            }, PROGRESS_INTERVAL_MS);
        };
        reader.readAsDataURL(file);
    }, [isSignedIn, onComplete]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (!isSignedIn) return;
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (!isSignedIn) return;

        const droppedFile = e.dataTransfer.files[0];
        const allowedTypes = ['image/jpeg', 'image/png'];
        if (droppedFile && allowedTypes.includes(droppedFile.type)) {
            processFile(droppedFile);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isSignedIn) return;

        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            processFile(selectedFile);
        }
    };

    return (
        <div className="w-full relative group">
             {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary/50 group-hover:border-primary transition-colors duration-300 z-20 pointer-events-none"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary/50 group-hover:border-primary transition-colors duration-300 z-20 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary/50 group-hover:border-primary transition-colors duration-300 z-20 pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary/50 group-hover:border-primary transition-colors duration-300 z-20 pointer-events-none"></div>

            {!file ? (
                <div
                    className={`relative h-64 border border-white/10 bg-black/40 backdrop-blur-sm transition-all duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden ${isDragging ? 'border-primary bg-primary/10' : 'hover:border-primary/50 hover:bg-white/5'}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    {/* Scanning Grid Background */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
                        backgroundImage: 'linear-gradient(rgba(0, 242, 255, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 242, 255, 0.2) 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}></div>
                    
                    {/* Scan line animation */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary/50 shadow-[0_0_10px_#00f2ff] animate-[scan_3s_ease-in-out_infinite] opacity-50 pointer-events-none"></div>

                    <input
                        type="file"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        accept=".jpg,.jpeg,.png,.webp"
                        disabled={!isSignedIn}
                        onChange={handleChange}
                    />

                    <div className="relative z-20 flex flex-col items-center pointer-events-none">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 transition-colors border border-primary/30 ${isDragging ? 'bg-primary/20 text-primary' : 'bg-black/50 text-primary/70'}`}>
                            <Scan size={32} strokeWidth={1.5} />
                        </div>
                        <p className="text-white font-display font-bold text-lg mb-2 tracking-wide uppercase">
                            {isSignedIn ? (
                                "Initialize Data Uplink"
                            ): ("Authentication Required")}
                        </p>
                        <p className="text-primary/60 text-xs font-mono tracking-wider">
                            {isSignedIn ? "DRAG & DROP OR CLICK TO SCAN" : "ACCESS DENIED // SIGN IN REQUIRED"}
                        </p>
                        <p className="text-zinc-500 text-[10px] font-mono mt-4 uppercase">Supported formats: JPG, PNG • Max: 50MB</p>
                    </div>
                </div>
            ) : (
                <div className="h-64 border border-primary/30 bg-black/60 backdrop-blur-md p-8 flex flex-col justify-center relative overflow-hidden">
                    <div className="relative z-10 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6 border border-primary/30 relative">
                            {progress === 100 ? (
                                <CheckCircle2 className="w-8 h-8 text-green-400" />
                            ) : (
                                <FileCode className="w-8 h-8 animate-pulse" />
                            )}
                            {/* Spinning ring */}
                            {progress < 100 && (
                                <div className="absolute inset-[-4px] border-2 border-transparent border-t-primary rounded-lg animate-spin"></div>
                            )}
                        </div>

                        <h3 className="text-white font-mono font-bold text-sm truncate max-w-full px-4 mb-2 tracking-widest uppercase">
                            {file.name}
                        </h3>

                        <div className="w-full max-w-xs h-1 bg-white/10 mt-4 overflow-hidden relative">
                            <div 
                                className="h-full bg-primary shadow-[0_0_10px_#00f2ff] transition-all duration-300 ease-out relative" 
                                style={{ width: `${progress}%` }} 
                            >
                                <div className="absolute right-0 top-0 bottom-0 w-2 bg-white blur-[2px]"></div>
                            </div>
                        </div>

                        <p className="text-primary/80 text-xs font-mono uppercase mt-3 tracking-widest">
                            {progress < 100 ? `Analyzing Structure... ${Math.round(progress)}%` : 'Data Integrated. Redirecting...'}
                        </p>
                    </div>
                </div>
            )}
        </div>
    )
}
export default Upload
