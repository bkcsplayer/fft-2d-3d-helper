import type { Route } from "./+types/home";
import Navbar from "../../components/Navbar";
import { ArrowRight, ArrowUpRight, Cpu, Activity, Globe, Shield, Terminal, Clock } from "lucide-react";
import Button from "../../components/ui/Button";
import Upload from "../../components/Upload";
import { useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { createProject, getProjects } from "../../lib/puter.action";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "FutureFrontier | AI Spatial Intelligence" },
        { name: "description", content: "Advanced architectural visualization system." },
    ];
}

import ApiKeyManager from "../../components/ApiKeyManager";

export default function Home() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState<DesignItem[]>([]);
    const isCreatingProjectRef = useRef(false);

    const handleUploadComplete = async (base64Image: string) => {
        try {
            if (isCreatingProjectRef.current) return false;
            isCreatingProjectRef.current = true;
            const newId = Date.now().toString();
            const name = `Sector ${newId.slice(-4)}`;

            const newItem = {
                id: newId, name, sourceImage: base64Image,
                renderedImage: undefined,
                timestamp: Date.now()
            }

            const saved = await createProject({ item: newItem, visibility: 'private' });

            if (!saved) {
                console.error("Failed to initialize project sequence");
                return false;
            }

            setProjects((prev) => [saved, ...prev]);

            navigate(`/visualizer/${newId}`, {
                state: {
                    initialImage: saved.sourceImage,
                    initialRendered: saved.renderedImage || null,
                    name
                }
            });

            return true;
        } finally {
            isCreatingProjectRef.current = false;
        }
    }

    useEffect(() => {
        const fetchProjects = async () => {
            const items = await getProjects();
            setProjects(items)
        }

        fetchProjects();
    }, []);

    return (
        <div className="min-h-screen bg-black text-white overflow-x-hidden selection:bg-primary/30 selection:text-white">
            <Navbar />

            {/* Background Grid */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.5)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20 transform perspective-1000 rotate-x-12 scale-150 origin-top"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
            </div>

            <section className="relative z-10 pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
                <div className="mb-8 inline-flex items-center px-4 py-2 rounded-full border border-primary/30 bg-primary/5 backdrop-blur-md">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse mr-3 shadow-[0_0_8px_#00f2ff]"></div>
                    <span className="text-primary text-xs font-mono font-bold tracking-[0.2em] uppercase">System Online: FutureFrontier v1.0</span>
                </div>

                <h1 className="text-5xl md:text-8xl font-display font-bold leading-none mb-8 tracking-wide">
                    Architectural <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-secondary drop-shadow-[0_0_10px_rgba(0,242,255,0.5)]">
                        Intelligence
                    </span>
                </h1>

                <p className="max-w-2xl mx-auto text-sm md:text-base font-mono text-zinc-400 mb-12 leading-relaxed tracking-wide">
                    INITIATING SPATIAL RECONSTRUCTION PROTOCOLS. <br />
                    CONVERT 2D BLUEPRINTS TO HIGH-FIDELITY 3D ENVIRONMENTS INSTANTLY.
                </p>

                <div className="flex flex-col sm:flex-row gap-6 mb-20">
                    <a href="#upload" className="btn btn--primary btn--lg group relative overflow-hidden">
                        <span className="relative z-10 flex items-center">
                            Initialize Scan <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    </a>

                    <Button variant="outline" size="lg" className="group border-white/20 hover:border-white/50">
                        <span className="flex items-center">
                            <Terminal className="mr-2 w-4 h-4 text-primary" />
                            View Simulation
                        </span>
                    </Button>
                </div>

                <div id="upload" className="w-full max-w-4xl mx-auto relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-2xl opacity-20 group-hover:opacity-40 blur-lg transition duration-500"></div>
                    <div className="relative bg-black/80 border border-white/10 backdrop-blur-xl rounded-xl p-1 md:p-12 overflow-hidden">
                        {/* Decorative UI elements */}
                        <div className="absolute top-4 left-4 flex space-x-1">
                            <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                            <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                            <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                        </div>
                        <div className="absolute top-4 right-4 text-[10px] font-mono text-zinc-600">ID: UP-492-X</div>

                        <div className="max-w-xl mx-auto relative z-10">
                            <div className="text-center mb-10">
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/20 shadow-[0_0_15px_rgba(0,242,255,0.15)]">
                                    <Cpu className="text-primary w-8 h-8" />
                                </div>
                                <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase tracking-widest">Data Ingestion Portal</h3>
                                <p className="text-zinc-500 text-xs font-mono uppercase">Secure connection established</p>
                            </div>

                            <Upload onComplete={handleUploadComplete} />
                        </div>
                        
                         {/* Background Grid inside card */}
                        <div className="absolute inset-0 pointer-events-none opacity-5" style={{
                            backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                            backgroundSize: '20px 20px'
                        }}></div>
                    </div>
                </div>
            </section>

            <section className="relative z-10 py-24 border-t border-white/5 bg-black/50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-white/5 pb-8">
                        <div>
                            <h2 className="text-4xl font-display font-bold text-white mb-2 flex items-center">
                                <Activity className="mr-3 text-primary w-6 h-6" />
                                Recent Scans
                            </h2>
                            <p className="text-zinc-500 font-mono text-sm uppercase tracking-wider">
                                Accessing global database...
                            </p>
                        </div>
                        <div className="flex space-x-4 text-xs font-mono text-zinc-600 uppercase">
                            <span className="flex items-center"><Globe className="w-3 h-3 mr-1" /> Network: Global</span>
                            <span className="flex items-center"><Shield className="w-3 h-3 mr-1" /> Secure</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {projects.map(({ id, name, renderedImage, sourceImage, timestamp }) => (
                            <div
                                key={id}
                                className="group relative bg-white/5 rounded-none border border-white/10 hover:border-primary/50 transition-all duration-300 cursor-pointer overflow-hidden"
                                onClick={() => navigate(`/visualizer/${id}`)}
                            >
                                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/0 group-hover:border-primary transition-all duration-300 z-20"></div>
                                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/0 group-hover:border-primary transition-all duration-300 z-20"></div>

                                <div className="aspect-video relative overflow-hidden bg-black">
                                    <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 mix-blend-overlay"></div>
                                    <img
                                        src={renderedImage || sourceImage}
                                        alt="Project"
                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700 grayscale group-hover:grayscale-0"
                                    />
                                    <div className="absolute top-3 left-3 bg-black/80 backdrop-blur border border-white/10 px-2 py-1 z-20">
                                        <span className="text-[10px] font-mono font-bold uppercase text-primary tracking-wider">
                                            SEC-09
                                        </span>
                                    </div>
                                </div>

                                <div className="p-5 border-t border-white/10 bg-black/40 group-hover:bg-primary/5 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-display font-bold text-white group-hover:text-primary transition-colors tracking-wide">
                                            {name}
                                        </h3>
                                        <ArrowUpRight className="w-5 h-5 text-zinc-600 group-hover:text-primary transition-colors" />
                                    </div>

                                    <div className="flex items-center justify-between mt-4 text-xs font-mono uppercase text-zinc-500">
                                        <div className="flex items-center space-x-2">
                                            <Clock size={12} className="text-primary/50" />
                                            <span>{new Date(timestamp).toLocaleDateString()}</span>
                                        </div>
                                        <span className="text-zinc-600">ID: {id.slice(-6)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {projects.length === 0 && (
                         <div className="w-full border border-dashed border-white/10 rounded-lg p-12 text-center bg-white/5">
                            <Terminal className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                            <p className="text-zinc-500 font-mono text-sm uppercase">No scan data found in local storage</p>
                        </div>
                    )}
                </div>
            </section>

            <ApiKeyManager />
        </div>
    )
}
