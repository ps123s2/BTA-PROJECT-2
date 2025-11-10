import { useState, useEffect } from 'react';
import { Home } from './components/Home';
import { Registration } from './components/Registration';
import { ProposalDashboard } from './components/ProposalDashboard';
import { VotingPage } from './components/VotingPage';
import { ResultsBoard } from './components/ResultsBoard';
import { VotingHistory } from './components/VotingHistory';
import { Header } from './components/Header';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';

export type UserRole = 'student' | 'faculty' | 'administrator' | null;

export interface User {
  walletAddress: string;
  role: UserRole;
  tokenBalance: number;
}

export interface Proposal {
  id: number;
  title: string;
  description: string;
  category: 'curriculum' | 'funding' | 'policy';
  creator: string;
  createdAt: number;
  deadline: number;
  votes: {
    for: number;
    against: number;
    abstain: number;
  };
  voters: Map<string, { weight: number, votes: number, voteType: 'for' | 'against' | 'abstain' }>;
  status: 'active' | 'passed' | 'rejected' | 'executed';
  executed: boolean;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'register' | 'dashboard' | 'voting' | 'results' | 'history'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<number | null>(null);

  // Load persisted data from localStorage on mount
  useEffect(() => {
    try {
      // Load user data
      const savedUser = localStorage.getItem('academicDAO_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }

      // Load proposals data
      const savedProposals = localStorage.getItem('academicDAO_proposals');
      if (savedProposals) {
        const parsedProposals = JSON.parse(savedProposals);
        // Convert voters object back to Map
        const proposalsWithMaps = parsedProposals.map((p: any) => ({
          ...p,
          voters: new Map(Object.entries(p.voters || {}))
        }));
        setProposals(proposalsWithMaps);
      } else {
        // Initialize with mock proposals only if no saved data
        const mockProposals: Proposal[] = [
          {
            id: 1,
            title: 'Implement New AI & Machine Learning Course',
            description: 'Proposal to add a comprehensive AI/ML curriculum to the Computer Science department for Fall 2026.',
            category: 'curriculum',
            creator: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
            createdAt: Date.now() - 86400000 * 5,
            deadline: Date.now() + 86400000 * 2,
            votes: { for: 450, against: 120, abstain: 30 },
            voters: new Map(),
            status: 'active',
            executed: false,
          },
          {
            id: 2,
            title: 'Allocate $50K for Student Research Grants',
            description: 'Fund student-led research projects in STEM fields with competitive grants of up to $5,000 per project.',
            category: 'funding',
            creator: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
            createdAt: Date.now() - 86400000 * 3,
            deadline: Date.now() + 86400000 * 5,
            votes: { for: 680, against: 200, abstain: 50 },
            voters: new Map(),
            status: 'active',
            executed: false,
          },
          {
            id: 3,
            title: 'Extended Library Hours During Finals',
            description: 'Keep the main library open 24/7 during final examination periods to support student study needs.',
            category: 'policy',
            creator: '0x617F2E2fD72FD9D5503197092aC168c91465E7f2',
            createdAt: Date.now() - 86400000 * 10,
            deadline: Date.now() - 86400000 * 1,
            votes: { for: 920, against: 45, abstain: 15 },
            voters: new Map(),
            status: 'passed',
            executed: true,
          },
        ];
        setProposals(mockProposals);
      }
    } catch (error) {
      console.error('Error loading persisted data:', error);
    }
  }, []);

  // Persist user data to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('academicDAO_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('academicDAO_user');
    }
  }, [user]);

  // Persist proposals to localStorage
  useEffect(() => {
    if (proposals.length > 0) {
      // Convert Map to object for JSON serialization
      const proposalsForStorage = proposals.map(p => ({
        ...p,
        voters: Object.fromEntries(p.voters)
      }));
      localStorage.setItem('academicDAO_proposals', JSON.stringify(proposalsForStorage));
    }
  }, [proposals]);

  // Listen for MetaMask account changes
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined' && user) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          // User disconnected their wallet
          setUser(null);
          localStorage.removeItem('academicDAO_user');
          setCurrentPage('home');
        } else if (accounts[0] !== user.walletAddress) {
          // User switched to a different account - log them out to re-register
          setUser(null);
          localStorage.removeItem('academicDAO_user');
          setCurrentPage('home');
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);

      return () => {
        if (window.ethereum?.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        }
      };
    }
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('academicDAO_user');
    setCurrentPage('home');
    
    // Show info toast
    toast.info('Wallet Disconnected', {
      description: 'You have been logged out successfully.'
    });
  };

  const handleNavigate = (page: typeof currentPage) => {
    setCurrentPage(page);
  };

  const handleUserRegistration = (userData: User) => {
    setUser(userData);
    setCurrentPage('dashboard');
    
    // Show success toast
    toast.success('Registration Complete!', {
      description: `Welcome! You've received ${userData.tokenBalance} EGT tokens.`
    });
  };

  const handleSelectProposal = (proposalId: number) => {
    setSelectedProposal(proposalId);
    setCurrentPage('voting');
  };

  const handleVote = (proposalId: number, voteType: 'for' | 'against' | 'abstain', numVotes: number, tokensSpent: number) => {
    setProposals(prev => prev.map(p => {
      if (p.id === proposalId && user) {
        const updatedVotes = { ...p.votes };
        updatedVotes[voteType] += numVotes;
        
        const newVoters = new Map(p.voters);
        newVoters.set(user.walletAddress, { weight: numVotes, votes: numVotes, voteType });
        
        return { ...p, votes: updatedVotes, voters: newVoters };
      }
      return p;
    }));

    // Deduct tokens from user
    setUser(prev => prev ? { ...prev, tokenBalance: prev.tokenBalance - tokensSpent } : null);
    
    // Show success toast
    toast.success('Vote Submitted Successfully!', {
      description: `You voted ${voteType} with ${numVotes} vote${numVotes > 1 ? 's' : ''} (${tokensSpent} EGT spent)`
    });
    
    // Navigate back to dashboard after a short delay
    setTimeout(() => setCurrentPage('dashboard'), 1500);
  };

  const handleCreateProposal = (proposal: Omit<Proposal, 'id' | 'votes' | 'voters' | 'status' | 'executed'>) => {
    // Get the highest ID and add 1 to ensure unique IDs
    const maxId = proposals.length > 0 ? Math.max(...proposals.map(p => p.id)) : 0;
    const newProposal: Proposal = {
      ...proposal,
      id: maxId + 1,
      votes: { for: 0, against: 0, abstain: 0 },
      voters: new Map(),
      status: 'active',
      executed: false,
    };
    setProposals(prev => [...prev, newProposal]);
    
    // Show success toast
    toast.success('Proposal Created!', {
      description: 'Your proposal has been submitted and is now open for voting.'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        currentPage={currentPage} 
        onNavigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
      />
      
      <main>
        {currentPage === 'home' && (
          <Home onNavigate={handleNavigate} />
        )}
        
        {currentPage === 'register' && (
          <Registration onRegister={handleUserRegistration} />
        )}
        
        {currentPage === 'dashboard' && (
          <ProposalDashboard 
            proposals={proposals}
            user={user}
            onSelectProposal={handleSelectProposal}
            onCreateProposal={handleCreateProposal}
          />
        )}
        
        {currentPage === 'voting' && selectedProposal && (
          <VotingPage 
            proposal={proposals.find(p => p.id === selectedProposal)!}
            user={user}
            onVote={handleVote}
            onBack={() => setCurrentPage('dashboard')}
          />
        )}
        
        {currentPage === 'results' && (
          <ResultsBoard proposals={proposals} />
        )}
        
        {currentPage === 'history' && (
          <VotingHistory 
            proposals={proposals}
            user={user}
            onSelectProposal={handleSelectProposal}
          />
        )}
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
}