import { User } from '../App';
import { GraduationCap, Wallet, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from './ui/dropdown-menu';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: 'home' | 'register' | 'dashboard' | 'voting' | 'results' | 'history') => void;
  user: User | null;
  onLogout: () => void;
}

export function Header({ currentPage, onNavigate, user, onLogout }: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200/60 sticky top-0 z-50 shadow-sm backdrop-blur-sm bg-white/95">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer transition-opacity hover:opacity-80" onClick={() => onNavigate('home')}>
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-2.5 shadow-lg shadow-blue-600/20">
              <GraduationCap className="size-6 text-white" />
            </div>
            <div>
              <h1 className="text-slate-900 tracking-tight">AcademicDAO</h1>
              <p className="text-xs text-slate-500">Decentralized Governance Platform</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => onNavigate('home')}
              className={`text-sm transition-all relative ${
                currentPage === 'home' 
                  ? 'text-blue-600' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Home
              {currentPage === 'home' && (
                <span className="absolute -bottom-[1.35rem] left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>
            {user && (
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`text-sm transition-all relative ${
                    currentPage === 'dashboard' 
                      ? 'text-blue-600' 
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Proposals
                  {currentPage === 'dashboard' && (
                    <span className="absolute -bottom-[1.35rem] left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
                <button
                  onClick={() => onNavigate('results')}
                  className={`text-sm transition-all relative ${
                    currentPage === 'results' 
                      ? 'text-blue-600' 
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Results
                  {currentPage === 'results' && (
                    <span className="absolute -bottom-[1.35rem] left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
                <button
                  onClick={() => onNavigate('history')}
                  className={`text-sm transition-all relative ${
                    currentPage === 'history' 
                      ? 'text-blue-600' 
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My Activity
                  {currentPage === 'history' && (
                    <span className="absolute -bottom-[1.35rem] left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
              </>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden md:flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer">
                    <div className="text-right">
                      <p className="text-sm text-slate-900">{user.tokenBalance} EGT</p>
                      <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                    </div>
                    <div className="h-10 w-px bg-slate-200" />
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm">
                      <Wallet className="size-4" />
                      <span className="text-xs">
                        {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                      </span>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-2">
                    <p className="text-sm text-slate-900">Connected Account</p>
                    <p className="text-xs text-slate-500 font-mono mt-1">{user.walletAddress}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-red-600 cursor-pointer">
                    <LogOut className="size-4 mr-2" />
                    Disconnect Wallet
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => onNavigate('register')} className="shadow-md">
                <Wallet className="size-4 mr-2" />
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}