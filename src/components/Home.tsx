import { Button } from './ui/button';
import { Card } from './ui/card';
import { Vote, Shield, Users, TrendingUp } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: 'register') => void;
}

export function Home({ onNavigate }: HomeProps) {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-20">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm mb-8 border border-blue-100">
          <div className="size-2 bg-blue-500 rounded-full animate-pulse" />
          Powered by Blockchain Technology
        </div>
        <h1 className="text-slate-900 mb-6 tracking-tight">
          Democratic Governance for Academic Institutions
        </h1>
        <p className="text-slate-600 mb-10 max-w-2xl mx-auto text-lg leading-relaxed">
          AcademicDAO empowers students, faculty, and administrators to collaboratively shape the future of education through transparent, blockchain-based decision-making.
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={() => onNavigate('register')} className="shadow-lg shadow-blue-600/20">
            Get Started
          </Button>
          <Button size="lg" variant="outline" className="border-slate-300">
            Learn More
          </Button>
        </div>
      </div>

      {/* How It Works */}
      <div className="mb-20">
        <h2 className="text-center text-slate-900 mb-12 tracking-tight">How AcademicDAO Works</h2>
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="p-6 text-center border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-full size-14 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-600/20">
              <span className="text-white">1</span>
            </div>
            <h3 className="text-slate-900 mb-3">Connect Wallet</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Link your MetaMask wallet and select your role in the institution
            </p>
          </Card>
          
          <Card className="p-6 text-center border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-full size-14 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-600/20">
              <span className="text-white">2</span>
            </div>
            <h3 className="text-slate-900 mb-3">Receive Tokens</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Get EGT governance tokens that represent your voting power
            </p>
          </Card>
          
          <Card className="p-6 text-center border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-full size-14 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-600/20">
              <span className="text-white">3</span>
            </div>
            <h3 className="text-slate-900 mb-3">Create & Vote</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submit proposals or vote on curriculum, funding, and policy changes
            </p>
          </Card>
          
          <Card className="p-6 text-center border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-full size-14 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-600/20">
              <span className="text-white">4</span>
            </div>
            <h3 className="text-slate-900 mb-3">Execute Decisions</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Successful proposals are automatically executed on-chain
            </p>
          </Card>
        </div>
      </div>

      {/* Key Features */}
      <div className="mb-20">
        <h2 className="text-center text-slate-900 mb-12 tracking-tight">Key Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200">
            <div className="bg-blue-50 rounded-xl p-3 inline-flex mb-4">
              <Vote className="size-8 text-blue-600" />
            </div>
            <h3 className="text-slate-900 mb-3">Exponential Voting</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Fair voting mechanism where additional votes cost progressively more tokens, preventing vote concentration
            </p>
          </Card>
          
          <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200">
            <div className="bg-blue-50 rounded-xl p-3 inline-flex mb-4">
              <Users className="size-8 text-blue-600" />
            </div>
            <h3 className="text-slate-900 mb-3">Role-Based Weighting</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Different stakeholders have appropriate influence based on proposal type and expertise
            </p>
          </Card>
          
          <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200">
            <div className="bg-blue-50 rounded-xl p-3 inline-flex mb-4">
              <Shield className="size-8 text-blue-600" />
            </div>
            <h3 className="text-slate-900 mb-3">Transparent & Secure</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              All votes and decisions are recorded on-chain, ensuring complete transparency and tamper-proof records
            </p>
          </Card>
          
          <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200">
            <div className="bg-blue-50 rounded-xl p-3 inline-flex mb-4">
              <TrendingUp className="size-8 text-blue-600" />
            </div>
            <h3 className="text-slate-900 mb-3">Real-Time Updates</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Watch voting progress live as decisions are made across the academic community
            </p>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <Card className="bg-gradient-to-br from-blue-600 via-blue-600 to-blue-700 text-white p-12 text-center border-0 shadow-2xl shadow-blue-600/30">
        <h2 className="text-white mb-4 tracking-tight">Ready to Shape the Future of Education?</h2>
        <p className="text-blue-50 mb-8 max-w-2xl mx-auto text-lg leading-relaxed">
          Join AcademicDAO today and be part of a revolutionary approach to institutional governance
        </p>
        <Button 
          size="lg" 
          variant="secondary" 
          onClick={() => onNavigate('register')}
          className="shadow-xl bg-white hover:bg-slate-50 text-blue-600"
        >
          Connect Your Wallet
        </Button>
      </Card>
    </div>
  );
}