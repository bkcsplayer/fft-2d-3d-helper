import { Hexagon, Zap } from "lucide-react";
import Button from "./ui/Button";
import { useOutletContext } from "react-router";

const Navbar = () => {
    const { isSignedIn, userName, signIn, signOut } = useOutletContext<AuthContext>()

    const handleAuthClick = async () => {
        if (isSignedIn) {
            try {
                await signOut();
            } catch (e) {
                console.error(`Sign out failed: ${e}`);
            }

            return;
        }

        try {
            await signIn();
        } catch (e) {
            console.error(`Sign in failed: ${e}`);
        }
    };

    return (
        <header className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/60 backdrop-blur-md">
            <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <div className="flex items-center space-x-12">
                    <div className="flex items-center space-x-3 cursor-pointer group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-primary/20 blur-md rounded-full group-hover:bg-primary/40 transition-all duration-300"></div>
                            <Hexagon className="w-8 h-8 text-primary relative z-10" strokeWidth={1.5} />
                            <Zap className="w-3 h-3 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20" fill="currentColor" />
                        </div>

                        <span className="text-2xl font-display font-bold text-white tracking-widest uppercase relative">
                            Future<span className="text-primary">Frontier</span>
                        </span>
                    </div>

                    <ul className="hidden md:flex items-center space-x-8">
                        {['Product', 'Pricing', 'Community', 'Enterprise'].map((item) => (
                            <a
                                key={item}
                                href="#"
                                className="text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-primary transition-colors relative group py-2"
                            >
                                {item}
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
                            </a>
                        ))}
                    </ul>
                </div>

                <div className="flex items-center space-x-6">
                    {isSignedIn ? (
                        <>
                            <span className="text-xs font-mono text-primary uppercase tracking-widest border border-primary/30 px-3 py-1 rounded bg-primary/5">
                                {userName ? `User: ${userName}` : 'System: Online'}
                            </span>

                            <Button size="sm" variant="secondary" onClick={handleAuthClick}>
                                Terminate Session
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button onClick={handleAuthClick} size="sm" variant="ghost">
                                Initialize
                            </Button>

                            <Button
                                onClick={() => document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' })}
                                size="sm"
                                variant="primary"
                            >
                                Launch Console
                            </Button>
                        </>
                    )}
                </div>
            </nav>
        </header>
    )
}

export default Navbar
