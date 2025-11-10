import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { User } from '../App';
import { Wallet, GraduationCap, BookOpen, Briefcase, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface RegistrationProps {
  onRegister: (user: User) => void;
}

export function Registration({ onRegister }: RegistrationProps) {
  const [step, setStep] = useState<'connect' | 'role' | 'complete'>('connect');
  const [walletAddress, setWalletAddress] = useState('');
  const [selectedRole, setSelectedRole] = useState<'student' | 'faculty' | 'administrator' | null>(null);
  const [error, setError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnectWallet = async () => {
    setError('');
    setIsConnecting(true);

    try {
      // Check if MetaMask is installed
      if (typeof window.ethereum === 'undefined') {
        setError('MetaMask is not installed. Please install MetaMask browser extension to continue.');
        setIsConnecting(false);
        return;
      }

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });

      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setStep('role');
      } else {
        setError('No accounts found. Please check your MetaMask wallet.');
      }
    } catch (err: any) {
      console.error('Error connecting to MetaMask:', err);
      
      if (err.code === 4001) {
        // User rejected the connection
        setError('Connection request was rejected. Please approve the connection in MetaMask.');
      } else if (err.code === -32002) {
        // Request already pending
        setError('Connection request is already pending. Please check MetaMask.');
      } else {
        setError('Failed to connect to MetaMask. Please try again.');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  // Listen for account changes in MetaMask
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          // User disconnected their wallet
          setError('Wallet disconnected. Please connect again.');
          setStep('connect');
          setWalletAddress('');
        } else if (walletAddress && accounts[0] !== walletAddress) {
          // User switched to a different account
          setWalletAddress(accounts[0]);
          setError('Account changed. Please complete registration with the new account.');
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);

      return () => {
        if (window.ethereum?.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        }
      };
    }
  }, [walletAddress]);

  const handleSelectRole = (role: 'student' | 'faculty' | 'administrator') => {
    setSelectedRole(role);
  };

  const handleComplete = () => {
    if (!selectedRole) return;
    
    // Assign initial token balance based on role
    const tokenBalance = selectedRole === 'faculty' ? 1000 : selectedRole === 'administrator' ? 1500 : 500;
    
    onRegister({
      walletAddress,
      role: selectedRole,
      tokenBalance,
    });
  };

  const roles = [
    {
      id: 'student' as const,
      icon: GraduationCap,
      title: 'Student',
      description: 'Voice your opinions on student life, curriculum, and campus policies',
      tokens: 500,
      weight: 'Higher weight on student-life proposals',
    },
    {
      id: 'faculty' as const,
      icon: BookOpen,
      title: 'Faculty',
      description: 'Shape curriculum decisions and academic standards',
      tokens: 1000,
      weight: 'Higher weight on curriculum proposals',
    },
    {
      id: 'administrator' as const,
      icon: Briefcase,
      title: 'Administrator',
      description: 'Guide institutional strategy and resource allocation',
      tokens: 1500,
      weight: 'Higher weight on funding proposals',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-slate-900 mb-4 tracking-tight">Join AcademicDAO</h1>
        <p className="text-slate-600 text-lg">
          Connect your wallet and select your role to receive governance tokens
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4 mb-12">
        <div className={`flex items-center gap-2 ${step === 'connect' ? 'text-blue-600' : 'text-slate-400'}`}>
          <div className={`rounded-full size-10 flex items-center justify-center shadow-sm ${step !== 'connect' ? 'bg-blue-600 text-white' : 'bg-blue-50 border-2 border-blue-600'}`}>
            {step !== 'connect' ? <CheckCircle className="size-5" /> : '1'}
          </div>
          <span className="text-sm">Connect Wallet</span>
        </div>
        
        <div className={`h-px w-16 ${step === 'complete' ? 'bg-blue-600' : 'bg-slate-300'}`} />
        
        <div className={`flex items-center gap-2 ${step === 'role' ? 'text-blue-600' : step === 'complete' ? 'text-slate-400' : 'text-slate-400'}`}>
          <div className={`rounded-full size-10 flex items-center justify-center shadow-sm ${step === 'complete' ? 'bg-blue-600 text-white' : step === 'role' ? 'bg-blue-50 border-2 border-blue-600' : 'bg-slate-100 border-2 border-slate-300'}`}>
            {step === 'complete' ? <CheckCircle className="size-5" /> : '2'}
          </div>
          <span className="text-sm">Select Role</span>
        </div>
        
        <div className={`h-px w-16 ${step === 'complete' ? 'bg-blue-600' : 'bg-slate-300'}`} />
        
        <div className={`flex items-center gap-2 ${step === 'complete' ? 'text-blue-600' : 'text-slate-400'}`}>
          <div className={`rounded-full size-10 flex items-center justify-center shadow-sm ${step === 'complete' ? 'bg-blue-50 border-2 border-blue-600' : 'bg-slate-100 border-2 border-slate-300'}`}>
            3
          </div>
          <span className="text-sm">Complete</span>
        </div>
      </div>

      {/* Connect Wallet Step */}
      {step === 'connect' && (
        <Card className="p-12 text-center border-slate-200 shadow-lg">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl size-24 flex items-center justify-center mx-auto mb-8 shadow-lg shadow-blue-600/20">
            <Wallet className="size-12 text-white" />
          </div>
          <h2 className="text-slate-900 mb-4 tracking-tight">Connect Your Wallet</h2>
          <p className="text-slate-600 mb-10 max-w-md mx-auto leading-relaxed">
            Connect your MetaMask wallet to get started with AcademicDAO. You'll receive governance tokens automatically.
          </p>
          
          {error && (
            <Alert className="mb-6 border-red-200 bg-red-50 text-left max-w-md mx-auto">
              <AlertCircle className="size-4 text-red-600" />
              <AlertDescription className="text-red-900 text-sm">
                {error}
              </AlertDescription>
            </Alert>
          )}
          
          <Button 
            size="lg" 
            onClick={handleConnectWallet} 
            className="shadow-lg shadow-blue-600/20"
            disabled={isConnecting}
          >
            <Wallet className="size-5 mr-2" />
            {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
          </Button>
          <p className="text-xs text-slate-500 mt-6">
            Make sure you have MetaMask installed and connected to Sepolia testnet
          </p>
          
          {typeof window !== 'undefined' && typeof window.ethereum === 'undefined' && (
            <div className="mt-6">
              <a 
                href="https://metamask.io/download/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700 underline"
              >
                Download MetaMask Extension
              </a>
            </div>
          )}
        </Card>
      )}

      {/* Select Role Step */}
      {step === 'role' && (
        <div>
          <Card className="p-6 mb-6 bg-blue-50 border-blue-200">
            <div className="flex items-center gap-3">
              <Wallet className="size-5 text-blue-600" />
              <div>
                <p className="text-sm text-slate-600">Connected Wallet</p>
                <p className="text-sm text-slate-900">{walletAddress}</p>
              </div>
            </div>
          </Card>

          <h2 className="text-slate-900 mb-6">Select Your Role</h2>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {roles.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              
              return (
                <Card
                  key={role.id}
                  className={`p-6 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-600 ring-offset-2'
                      : 'hover:border-blue-300'
                  }`}
                  onClick={() => handleSelectRole(role.id)}
                >
                  <Icon className={`size-8 mb-4 ${isSelected ? 'text-blue-600' : 'text-slate-600'}`} />
                  <h3 className="text-slate-900 mb-2">{role.title}</h3>
                  <p className="text-sm text-slate-600 mb-4">{role.description}</p>
                  <div className="border-t border-slate-200 pt-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Initial Tokens:</span>
                      <span className="text-blue-600">{role.tokens} EGT</span>
                    </div>
                    <p className="text-xs text-slate-500">{role.weight}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="flex gap-4 justify-center">
            <Button variant="outline" onClick={() => setStep('connect')}>
              Back
            </Button>
            <Button
              onClick={handleComplete}
              disabled={!selectedRole}
            >
              Complete Registration
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}