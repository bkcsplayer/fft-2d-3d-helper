import React, { useState, useEffect } from 'react';
import Button from './ui/Button';
import { Key, Save, Trash2, Eye, EyeOff } from 'lucide-react';

const STORAGE_KEY = 'user_gemini_api_key';

export const getStoredApiKey = () => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_GEMINI_API_KEY || '';
};

const ApiKeyManager = () => {
    const [apiKey, setApiKey] = useState('');
    const [isVisible, setIsVisible] = useState(false);
    const [isStored, setIsStored] = useState(false);

    useEffect(() => {
        const stored = getStoredApiKey();
        if (stored) {
            setApiKey(stored);
            setIsStored(true);
        }
    }, []);

    const handleSave = () => {
        if (!apiKey.trim()) return;
        localStorage.setItem(STORAGE_KEY, apiKey.trim());
        setIsStored(true);
        // Reload to ensure all services pick up the new key if needed, 
        // though dynamic fetching is better.
        alert('API Key saved securely in your browser!');
    };

    const handleClear = () => {
        localStorage.removeItem(STORAGE_KEY);
        setApiKey('');
        setIsStored(false);
    };

    return (
        <div className="w-full border-t border-white/10 bg-black/80 backdrop-blur-md py-6 mt-12">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3 text-zinc-400">
                    <Key className="w-5 h-5 text-primary" />
                    <span className="text-sm font-mono uppercase tracking-wider">
                        BYOK Protocol (Bring Your Own Key)
                    </span>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative group flex-1 md:w-96">
                        <input
                            type={isVisible ? "text" : "password"}
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="Enter Google Gemini API Key"
                            className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 pl-10 text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-primary/50 transition-all"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                            <div className={`w-2 h-2 rounded-full ${isStored ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-red-500'} transition-colors`}></div>
                        </div>
                        <button 
                            onClick={() => setIsVisible(!isVisible)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                        >
                            {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                    </div>

                    <Button size="sm" onClick={handleSave} className="bg-white/10 hover:bg-primary hover:text-black border-none min-w-[80px]">
                        <Save size={14} className="mr-2" /> SAVE
                    </Button>
                    
                    {isStored && (
                        <Button size="sm" variant="ghost" onClick={handleClear} className="text-red-400 hover:text-red-300 hover:bg-red-900/20 px-2">
                            <Trash2 size={14} />
                        </Button>
                    )}
                </div>
                
                <p className="text-[10px] text-zinc-600 font-mono hidden md:block">
                    KEYS ARE STORED LOCALLY. NEVER TRANSMITTED EXTERNALLY.
                </p>
            </div>
        </div>
    );
};

export default ApiKeyManager;
