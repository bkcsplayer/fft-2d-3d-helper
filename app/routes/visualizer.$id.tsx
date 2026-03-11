import { useNavigate, useOutletContext, useParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { generate3DView } from "../../lib/ai.action";
import { Box, Download, RefreshCcw, Share2, X, Hexagon, Zap, Cpu, Scan, Layers, Activity } from "lucide-react";
import Button from "../../components/ui/Button";
import { createProject, getProjectById } from "../../lib/puter.action";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";

const VisualizerId = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userId } = useOutletContext<AuthContext>()

    const hasInitialGenerated = useRef(false);

    const [project, setProject] = useState<DesignItem | null>(null);
    const [isProjectLoading, setIsProjectLoading] = useState(true);

    const [isProcessing, setIsProcessing] = useState(false);
    const [currentImage, setCurrentImage] = useState<string | null>(null);

    const handleBack = () => navigate('/');
    const handleExport = () => {
        if (!currentImage) return;

        const link = document.createElement('a');
        link.href = currentImage;
        link.download = `futurefrontier-${id || 'scan'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    const runGeneration = async (item: DesignItem) => {
        if (!id || !item.sourceImage) return;

        try {
            setIsProcessing(true);
            const result = await generate3DView({ sourceImage: item.sourceImage });

            if (result.renderedImage) {
                setCurrentImage(result.renderedImage);

                const updatedItem = {
                    ...item,
                    renderedImage: result.renderedImage,
                    renderedPath: result.renderedPath,
                    timestamp: Date.now(),
                    ownerId: item.ownerId ?? userId ?? null,
                    isPublic: item.isPublic ?? false,
                }

                const saved = await createProject({ item: updatedItem, visibility: "private" })

                if (saved) {
                    setProject(saved);
                    setCurrentImage(saved.renderedImage || result.renderedImage);
                }
            }
        } catch (error) {
            console.error('Generation failed: ', error)
        } finally {
            setIsProcessing(false);
        }
    }

    useEffect(() => {
        let isMounted = true;

        const loadProject = async () => {
            if (!id) {
                setIsProjectLoading(false);
                return;
            }

            setIsProjectLoading(true);

            const fetchedProject = await getProjectById({ id });

            if (!isMounted) return;

            setProject(fetchedProject);
            setCurrentImage(fetchedProject?.renderedImage || null);
            setIsProjectLoading(false);
            hasInitialGenerated.current = false;
        };

        loadProject();

        return () => {
            isMounted = false;
        };
    }, [id]);

    useEffect(() => {
        if (
            isProjectLoading ||
            hasInitialGenerated.current ||
            !project?.sourceImage
        )
            return;

        if (project.renderedImage) {
            setCurrentImage(project.renderedImage);
            hasInitialGenerated.current = true;
            return;
        }

        hasInitialGenerated.current = true;
        void runGeneration(project);
    }, [project, isProjectLoading]);

    return (
        <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-primary/30 selection:text-white">
            {/* Background Grid */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(0,242,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,242,255,0.05)_1px,transparent_1px)] bg-[size:30px_30px]"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/80"></div>
            </div>

            <nav className="relative z-50 h-16 border-b border-white/10 bg-black/60 backdrop-blur-md px-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                     <div className="flex items-center space-x-2 cursor-pointer group" onClick={handleBack}>
                        <div className="relative">
                            <Hexagon className="w-8 h-8 text-primary relative z-10" strokeWidth={1.5} />
                            <Zap className="w-3 h-3 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20" fill="currentColor" />
                        </div>
                        <span className="text-xl font-display font-bold text-white tracking-widest uppercase hidden md:inline-block">
                            Future<span className="text-primary">Frontier</span>
                        </span>
                    </div>
                    <div className="h-6 w-px bg-white/20 mx-4 hidden md:block"></div>
                    <div className="flex items-center space-x-2 text-xs font-mono text-zinc-400">
                        <Activity className="w-3 h-3 text-primary animate-pulse" />
                        <span>SYSTEM STATUS: OPTIMAL</span>
                    </div>
                </div>
                
                <Button variant="ghost" size="sm" onClick={handleBack} className="text-zinc-400 hover:text-white">
                    <X className="w-4 h-4 mr-2" /> ABORT SESSION
                </Button>
            </nav>

            <section className="relative z-10 flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 gap-8 content-start">
                
                {/* Main Render Panel */}
                <div className="card glass-panel group">
                    <div className="header">
                        <div className="flex flex-col">
                            <p className="text-[10px] font-mono uppercase text-primary tracking-widest mb-1">Active Project Sequence</p>
                            <h2 className="text-2xl font-display font-bold text-white tracking-wide">{project?.name || `SECTOR ${id}`}</h2>
                            <p className="text-xs text-zinc-500 font-mono">OPERATOR: {userId || 'UNKNOWN'}</p>
                        </div>

                        <div className="flex items-center space-x-3">
                            <Button
                                size="sm"
                                onClick={handleExport}
                                className="bg-primary text-black hover:bg-white border-none shadow-[0_0_10px_rgba(0,242,255,0.3)]"
                                disabled={!currentImage}
                            >
                                <Download className="w-4 h-4 mr-2" /> EXPORT DATA
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => {}} className="border-white/20 hover:border-primary text-zinc-400 hover:text-primary">
                                <Share2 className="w-4 h-4 mr-2" /> NETWORK SHARE
                            </Button>
                        </div>
                    </div>

                    <div className={`relative bg-black/50 border border-white/5 min-h-[500px] overflow-hidden rounded-lg ${isProcessing ? 'animate-pulse border-primary/30' : ''}`}>
                        {/* Corner markers */}
                        <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-white/30"></div>
                        <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-white/30"></div>
                        <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-white/30"></div>
                        <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-white/30"></div>

                        {currentImage ? (
                            <img src={currentImage} alt="AI Render" className="w-full h-full object-contain transition-all duration-700" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                {project?.sourceImage ? (
                                    <img src={project?.sourceImage} alt="Original" className="w-full h-full object-contain opacity-30 grayscale" />
                                ) : (
                                    <div className="text-zinc-600 font-mono text-xs">NO DATA LOADED</div>
                                )}
                            </div>
                        )}

                        {isProcessing && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center z-30 bg-black/80 backdrop-blur-sm">
                                <div className="relative">
                                    <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Cpu className="w-6 h-6 text-primary animate-pulse" />
                                    </div>
                                </div>
                                <span className="mt-4 text-primary font-display font-bold tracking-widest text-lg animate-pulse">PROCESSING GEOMETRY</span>
                                <span className="text-xs font-mono text-primary/60 mt-1">GENERATING 3D MESH...</span>
                            </div>
                        )}
                        
                        {!currentImage && !isProcessing && project?.sourceImage && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <div className="px-4 py-2 bg-black/60 border border-primary/30 text-primary font-mono text-xs uppercase tracking-widest backdrop-blur">
                                    Awaiting Render Initialization...
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Comparison Panel */}
                <div className="card glass-panel">
                    <div className="header">
                        <div className="flex flex-col">
                            <p className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest mb-1">Visual Analysis</p>
                            <h3 className="text-lg font-display font-bold text-white flex items-center">
                                <Scan className="w-4 h-4 mr-2 text-primary" />
                                BEFORE / AFTER COMPARISON
                            </h3>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 uppercase">INTERACTIVE LAYER CONTROL</div>
                    </div>

                    <div className="relative bg-black/50 border border-white/5 overflow-hidden rounded-lg min-h-[300px]">
                        {project?.sourceImage && currentImage ? (
                            <ReactCompareSlider
                                defaultValue={50}
                                style={{ width: '100%', height: '100%' }}
                                handle={
                                    <div className="w-1 h-full bg-primary shadow-[0_0_15px_#00f2ff] relative">
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-black border-2 border-primary rounded-full flex items-center justify-center shadow-lg">
                                            <Layers className="w-4 h-4 text-primary" />
                                        </div>
                                    </div>
                                }
                                itemOne={
                                    <ReactCompareSliderImage src={project?.sourceImage} alt="before" className="w-full h-full object-contain grayscale opacity-80" />
                                }
                                itemTwo={
                                    <ReactCompareSliderImage src={currentImage || project?.renderedImage} alt="after" className="w-full h-full object-contain" />
                                }
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center p-12 text-center">
                                <div className="flex flex-col items-center opacity-30">
                                    <Layers className="w-12 h-12 mb-4" />
                                    <p className="font-mono text-xs uppercase">Comparison data unavailable</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    )
}
export default VisualizerId
