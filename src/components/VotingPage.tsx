import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Proposal, User } from '../App';
import { ArrowLeft, ThumbsUp, ThumbsDown, Minus, AlertCircle, ExternalLink } from 'lucide-react';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';

interface VotingPageProps {
  proposal: Proposal;
  user: User | null;
  onVote: (proposalId: number, voteType: 'for' | 'against' | 'abstain', numVotes: number, tokensSpent: number) => void;
  onBack: () => void;
}

export function VotingPage({ proposal, user, onVote, onBack }: VotingPageProps) {
  const [voteType, setVoteType] = useState<'for' | 'against' | 'abstain'>('for');
  const [numVotes, setNumVotes] = useState(1);

  // Exponential voting: n votes = n^2 tokens
  const calculateTokenCost = (votes: number) => {
    return votes * votes;
  };

  // Role-based weight multiplier
  const getRoleWeight = () => {
    if (!user) return 1;
    
    if (proposal.category === 'curriculum' && user.role === 'faculty') return 1.5;
    if (proposal.category === 'funding' && user.role === 'administrator') return 1.5;
    if (proposal.category === 'policy' && user.role === 'student') return 1.5;
    
    return 1;
  };

  const tokenCost = calculateTokenCost(numVotes);
  const roleWeight = getRoleWeight();
  const effectiveVotes = Math.floor(numVotes * roleWeight);
  const canAfford = user ? user.tokenBalance >= tokenCost : false;
  const hasVoted = user ? proposal.voters.has(user.walletAddress) : false;

  const handleVote = () => {
    if (!user || !canAfford || hasVoted) return;
    onVote(proposal.id, voteType, effectiveVotes, tokenCost);
  };

  const totalVotes = proposal.votes.for + proposal.votes.against + proposal.votes.abstain;
  const forPercentage = totalVotes > 0 ? (proposal.votes.for / totalVotes) * 100 : 0;
  const againstPercentage = totalVotes > 0 ? (proposal.votes.against / totalVotes) * 100 : 0;
  const abstainPercentage = totalVotes > 0 ? (proposal.votes.abstain / totalVotes) * 100 : 0;

  const maxVotes = user ? Math.floor(Math.sqrt(user.tokenBalance)) : 1;

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <Button variant="ghost" onClick={onBack} className="mb-6 hover:bg-slate-100">
        <ArrowLeft className="size-4 mr-2" />
        Back to Proposals
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Proposal Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8 border-slate-200 shadow-lg">
            <div className="flex items-start gap-3 mb-4">
              <h1 className="text-slate-900 flex-1 tracking-tight">{proposal.title}</h1>
              <Badge className={
                proposal.category === 'curriculum' ? 'bg-purple-100 text-purple-700' :
                proposal.category === 'funding' ? 'bg-green-100 text-green-700' :
                'bg-blue-100 text-blue-700'
              }>
                {proposal.category}
              </Badge>
            </div>

            <div className="flex items-center gap-4 text-sm text-slate-600 mb-6 pb-6 border-b border-slate-200">
              <span>Proposal #{proposal.id}</span>
              <span>•</span>
              <span>by {proposal.creator.slice(0, 6)}...{proposal.creator.slice(-4)}</span>
              <span>•</span>
              <span>{new Date(proposal.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="mb-8">
              <h3 className="text-slate-900 mb-3">Description</h3>
              <p className="text-slate-700 leading-relaxed">{proposal.description}</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-slate-900 mb-4">Current Results</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-green-600 flex items-center gap-2">
                      <ThumbsUp className="size-4" />
                      For
                    </span>
                    <span className="text-slate-900">{proposal.votes.for} votes ({forPercentage.toFixed(1)}%)</span>
                  </div>
                  <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all" style={{ width: `${forPercentage}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-red-600 flex items-center gap-2">
                      <ThumbsDown className="size-4" />
                      Against
                    </span>
                    <span className="text-slate-900">{proposal.votes.against} votes ({againstPercentage.toFixed(1)}%)</span>
                  </div>
                  <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all" style={{ width: `${againstPercentage}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-slate-600 flex items-center gap-2">
                      <Minus className="size-4" />
                      Abstain
                    </span>
                    <span className="text-slate-900">{proposal.votes.abstain} votes ({abstainPercentage.toFixed(1)}%)</span>
                  </div>
                  <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-400 transition-all" style={{ width: `${abstainPercentage}%` }} />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Total Votes Cast</span>
                  <span className="text-slate-900">{totalVotes.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 cursor-pointer">
              <span>View on Etherscan</span>
              <ExternalLink className="size-4" />
            </div>
          </Card>
        </div>

        {/* Voting Panel */}
        <div className="space-y-6">
          <Card className="p-6 sticky top-24 border-slate-200 shadow-lg">
            <h3 className="text-slate-900 mb-6 tracking-tight">Cast Your Vote</h3>

            {hasVoted ? (
              <Alert className="mb-6 border-blue-200 bg-blue-50">
                <AlertCircle className="size-4 text-blue-600" />
                <AlertDescription className="text-blue-900">
                  You have already voted on this proposal
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  <Button
                    variant={voteType === 'for' ? 'default' : 'outline'}
                    className="w-full justify-start shadow-sm"
                    onClick={() => setVoteType('for')}
                  >
                    <ThumbsUp className="size-4 mr-2" />
                    Vote For
                  </Button>
                  <Button
                    variant={voteType === 'against' ? 'default' : 'outline'}
                    className="w-full justify-start shadow-sm"
                    onClick={() => setVoteType('against')}
                  >
                    <ThumbsDown className="size-4 mr-2" />
                    Vote Against
                  </Button>
                  <Button
                    variant={voteType === 'abstain' ? 'default' : 'outline'}
                    className="w-full justify-start shadow-sm"
                    onClick={() => setVoteType('abstain')}
                  >
                    <Minus className="size-4 mr-2" />
                    Abstain
                  </Button>
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm text-slate-700">Number of Votes</label>
                    <span className="text-blue-600">{numVotes}</span>
                  </div>
                  <Slider
                    value={[numVotes]}
                    onValueChange={(values) => setNumVotes(values[0])}
                    min={1}
                    max={maxVotes}
                    step={1}
                    className="mb-2"
                  />
                  <p className="text-xs text-slate-500">
                    Max: {maxVotes} votes (based on your token balance)
                  </p>
                </div>

                <div className="bg-blue-50 rounded-xl p-4 mb-6 space-y-3 border border-blue-100">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Token Cost</span>
                    <span className="text-slate-900">{tokenCost} EGT</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Role Weight</span>
                    <span className="text-slate-900">{roleWeight}x</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-3 border-t border-blue-200">
                    <span className="text-slate-700">Effective Votes</span>
                    <span className="text-blue-600">{effectiveVotes}</span>
                  </div>
                </div>

                <Alert className="mb-6 border-slate-200 bg-slate-50">
                  <AlertCircle className="size-4 text-slate-600" />
                  <AlertDescription className="text-xs text-slate-700 leading-relaxed">
                    Exponential voting: Each additional vote costs progressively more tokens (n² formula). 
                    {user?.role === 'faculty' && proposal.category === 'curriculum' && ' You have 1.5x weight on curriculum proposals.'}
                    {user?.role === 'student' && proposal.category === 'policy' && ' You have 1.5x weight on policy proposals.'}
                    {user?.role === 'administrator' && proposal.category === 'funding' && ' You have 1.5x weight on funding proposals.'}
                  </AlertDescription>
                </Alert>

                <Button
                  className="w-full shadow-md"
                  onClick={handleVote}
                  disabled={!canAfford}
                >
                  {canAfford ? 'Submit Vote' : 'Insufficient Tokens'}
                </Button>

                <div className="mt-4 text-center">
                  <p className="text-xs text-slate-600">
                    Your Balance: {user?.tokenBalance || 0} EGT
                  </p>
                </div>
              </>
            )}
          </Card>

          <Card className="p-6 border-slate-200 shadow-sm">
            <h3 className="text-slate-900 mb-4 tracking-tight">Voting Mechanism</h3>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <div>
                <p className="text-slate-700 mb-1">Exponential Cost</p>
                <p className="text-xs">1 vote = 1 token, 2 votes = 4 tokens, 3 votes = 9 tokens</p>
              </div>
              <div>
                <p className="text-slate-700 mb-1">Role-Based Weighting</p>
                <p className="text-xs">Your vote weight varies by proposal type and role</p>
              </div>
              <div>
                <p className="text-slate-700 mb-1">On-Chain Recording</p>
                <p className="text-xs">All votes are permanently recorded on the blockchain</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}