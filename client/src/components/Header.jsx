import { useState } from "react";
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import Drawer from "./Drawer";

export default function Header() {
    const [drawerOpen, setDrawerOpen] = useState(false);

    return (
        <>
            <header className="w-full px-5 py-4 flex items-center justify-between bg-transparent">
                <Link to="/" className="flex items-center gap-2">
                    <div aria-hidden="true" className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
                        PP
                    </div>
                    <span className="font-bold text-primary text-base tracking-tight">
            PeerPath
          </span>
                </Link>

                <button
                    onClick={() => setDrawerOpen(true)}
                    aria-label="Open navigation menu"
                    className="w-9 h-9 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-navy hover:bg-gray-50"
                >
                    <Menu className="w-5 h-5" />
                </button>
            </header>

            <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
        </>
    );
}
