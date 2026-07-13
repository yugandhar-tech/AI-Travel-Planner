import { Link } from "react-router-dom";
import { Compass, Github, Globe, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200/50 dark:border-slate-900/80 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-white">
                Vagabond<span className="text-indigo-600 dark:text-indigo-400">.AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Vagabond.AI leverages advanced Artificial Intelligence to generate highly customized, beautifully structured, day-wise itineraries, flight recommendations, budgets, and packing lists in seconds.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                  Pricing (Free Tier)
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                  Our Method
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Legal & Info</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <span className="text-slate-500 dark:text-slate-400">
                  Secured with JWT & bcrypt
                </span>
              </li>
              <li>
                <span className="text-slate-500 dark:text-slate-400">
                  Powered by Gemini 3.5
                </span>
              </li>
              <li>
                <span className="text-slate-500 dark:text-slate-400">
                  OriginEdge blueprint spec
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200/50 dark:border-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <span>&copy; {new Date().getFullYear()} Vagabond.AI. Created with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 animate-pulse fill-rose-500" />
            <span>for frictionless travels.</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              Privacy Policy
            </span>
            <span className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              Terms of Service
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
