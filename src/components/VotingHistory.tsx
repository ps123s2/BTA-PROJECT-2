import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Proposal, User } from '../App';
import { ThumbsUp, ThumbsDown, Minus, Clock, CheckCircle, XCircle, FileText, Calendar, Coins } from 'lucide-react';

interface VotingHistoryProps {
  proposals: Proposal[];
  user: User | null;
  onSelectProposal: (proposalId: number) => void;
}

export function VotingHistory({ proposals, user, onSelectProposal }: VotingHistoryProps) {
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="p-12 text-center border-slate-200">
          <p className="text-slate-600">Please connect your wallet to view your voting history</p>
        </Card>
      </div>
    );
  }

  // Filter proposals where user has voted
  const votedProposals = proposals.filter(p => p.voters.has(user.walletAddress));
  
  // Filter proposals created by user
  const createdProposals = proposals.filter(p => 
    p.creator.toLowerCase() === user.walletAddress.toLowerCase()
  );

  // Calculate total tokens spent on voting
  const totalTokensSpent = votedProposals.reduce((sum, proposal) => {
    const voteData = proposal.voters.get(user.walletAddress);
    if (voteData) {
      // Calculate tokens spent based on votes (exponential: votes^2)
      // But since effective votes might be weighted, we use the original vote count
      const baseVotes = Math.ceil(voteData.votes / Math.max(voteData.weight / voteData.votes, 1));
      return sum + (baseVotes * baseVotes);
    }
    return sum;
  }, 0);

  const getVoteType = (proposal: Proposal): 'for' | 'against' | 'abstain' | null => {
    const voteData = proposal.voters.get(user.walletAddress);
    return voteData?.voteType || null;
  };

  const VoteIcon = ({ type }: { type: 'for' | 'against' | 'abstain' | null }) => {
    if (type === 'for') return <ThumbsUp className="size-4 text-green-600" />;
    if (type === 'against') return <ThumbsDown className="size-4 text-red-600" />;
    if (type === 'abstain') return <Minus className="size-4 text-slate-600" />;
    return null;
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-slate-900 mb-4 tracking-tight">My Governance Activity</h1>
        <p className="text-slate-600 text-lg">
          Track your voting history and created proposals
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-12">
        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Votes Cast</p>
              <p className="text-slate-900">{votedProposals.length}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 shadow-sm">
              <CheckCircle className="size-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Proposals Created</p>
              <p className="text-slate-900">{createdProposals.length}</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-3 shadow-sm">
              <FileText className="size-8 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Tokens Spent</p>
              <p className="text-slate-900">{totalTokensSpent}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 shadow-sm">
              <Coins className="size-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Current Balance</p>
              <p className="text-slate-900">{user.tokenBalance} EGT</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-3 shadow-sm">
              <Coins className="size-8 text-orange-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs for Voted and Created */}
      <Tabs defaultValue="voted" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="voted">My Votes ({votedProposals.length})</TabsTrigger>
          <TabsTrigger value="created">My Proposals ({createdProposals.length})</TabsTrigger>
        </TabsList>

        {/* Voted Proposals Tab */}
        <TabsContent value="voted" className="space-y-6">
          {votedProposals.length === 0 ? (
            <Card className="p-12 text-center border-slate-200 shadow-sm">
              <Clock className="size-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">You haven't voted on any proposals yet</p>
              <p className="text-sm text-slate-500 mt-2">
                Visit the Proposal Dashboard to participate in governance
              </p>
            </Card>
          ) : (
            votedProposals.map((proposal) => {
              const voteData = proposal.voters.get(user.walletAddress);
              const baseVotes = voteData ? Math.ceil(voteData.votes / Math.max(voteData.weight / voteData.votes, 1)) : 0;
              const tokensSpent = baseVotes * baseVotes;
              const totalVotes = proposal.votes.for + proposal.votes.against + proposal.votes.abstain;
              const forPercentage = totalVotes > 0 ? (proposal.votes.for / totalVotes) * 100 : 0;
              const voteTypeValue = voteData?.voteType || 'for';

              return (
                <Card key={proposal.id} className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-slate-900">{proposal.title}</h3>
                        <Badge className={
                          proposal.category === 'curriculum' ? 'bg-purple-100 text-purple-700' :
                          proposal.category === 'funding' ? 'bg-green-100 text-green-700' :
                          'bg-blue-100 text-blue-700'
                        }>
                          {proposal.category}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={
                            proposal.status === 'active' ? 'border-blue-300 text-blue-700 bg-blue-50' :
                            proposal.status === 'passed' ? 'border-green-300 text-green-700 bg-green-50' :
                            'border-red-300 text-red-700 bg-red-50'
                          }
                        >
                          {proposal.status}
                        </Badge>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">{proposal.description}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className={`rounded-lg p-4 border ${
                      voteTypeValue === 'for' ? 'bg-green-50 border-green-200' :
                      voteTypeValue === 'against' ? 'bg-red-50 border-red-200' :
                      'bg-slate-50 border-slate-200'
                    }`}>
                      <p className="text-xs text-slate-600 mb-1">Your Vote</p>
                      <div className="flex items-center gap-2">
                        <VoteIcon type={voteTypeValue} />
                        <span className="text-slate-900 capitalize">{voteTypeValue} • {voteData?.votes || 0} votes</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 mb-1">Tokens Spent</p>
                      <p className="text-slate-900">{tokensSpent} EGT</p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 mb-1">Current Result</p>
                      <p className="text-slate-900">{forPercentage.toFixed(1)}% For</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3" />
                        Voted {new Date(proposal.createdAt).toLocaleDateString()}
                      </span>
                      <span>Proposal #{proposal.id}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectProposal(proposal.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* Created Proposals Tab */}
        <TabsContent value="created" className="space-y-6">
          {createdProposals.length === 0 ? (
            <Card className="p-12 text-center border-slate-200 shadow-sm">
              <FileText className="size-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">You haven't created any proposals yet</p>
              <p className="text-sm text-slate-500 mt-2">
                Create your first proposal on the Proposal Dashboard
              </p>
            </Card>
          ) : (
            createdProposals.map((proposal) => {
              const totalVotes = proposal.votes.for + proposal.votes.against + proposal.votes.abstain;
              const forPercentage = totalVotes > 0 ? (proposal.votes.for / totalVotes) * 100 : 0;
              const againstPercentage = totalVotes > 0 ? (proposal.votes.against / totalVotes) * 100 : 0;
              const abstainPercentage = totalVotes > 0 ? (proposal.votes.abstain / totalVotes) * 100 : 0;
              const isActive = proposal.status === 'active';
              const timeRemaining = isActive ? proposal.deadline - Date.now() : 0;
              const daysRemaining = Math.ceil(timeRemaining / (1000 * 60 * 60 * 24));

              return (
                <Card key={proposal.id} className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-slate-900">{proposal.title}</h3>
                        <Badge className={
                          proposal.category === 'curriculum' ? 'bg-purple-100 text-purple-700' :
                          proposal.category === 'funding' ? 'bg-green-100 text-green-700' :
                          'bg-blue-100 text-blue-700'
                        }>
                          {proposal.category}
                        </Badge>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed mb-3">{proposal.description}</p>
                      
                      {isActive && (
                        <Badge variant="outline" className="border-blue-300 text-blue-700 bg-blue-50">
                          <Clock className="size-3 mr-1" />
                          {daysRemaining} days remaining
                        </Badge>
                      )}
                      {proposal.status === 'passed' && (
                        <Badge variant="outline" className="border-green-300 text-green-700 bg-green-50">
                          <CheckCircle className="size-3 mr-1" />
                          Passed
                        </Badge>
                      )}
                      {proposal.status === 'rejected' && (
                        <Badge variant="outline" className="border-red-300 text-red-700 bg-red-50">
                          <XCircle className="size-3 mr-1" />
                          Rejected
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                      <div className="flex items-center gap-2 mb-2">
                        <ThumbsUp className="size-4 text-green-600" />
                        <p className="text-xs text-slate-600">For</p>
                      </div>
                      <p className="text-green-700 mb-1">{proposal.votes.for.toLocaleString()}</p>
                      <div className="h-2 bg-green-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 transition-all" style={{ width: `${forPercentage}%` }} />
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{forPercentage.toFixed(1)}%</p>
                    </div>

                    <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                      <div className="flex items-center gap-2 mb-2">
                        <ThumbsDown className="size-4 text-red-600" />
                        <p className="text-xs text-slate-600">Against</p>
                      </div>
                      <p className="text-red-700 mb-1">{proposal.votes.against.toLocaleString()}</p>
                      <div className="h-2 bg-red-200 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 transition-all" style={{ width: `${againstPercentage}%` }} />
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{againstPercentage.toFixed(1)}%</p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Minus className="size-4 text-slate-600" />
                        <p className="text-xs text-slate-600">Abstain</p>
                      </div>
                      <p className="text-slate-700 mb-1">{proposal.votes.abstain.toLocaleString()}</p>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-400 transition-all" style={{ width: `${abstainPercentage}%` }} />
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{abstainPercentage.toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3" />
                        Created {new Date(proposal.createdAt).toLocaleDateString()}
                      </span>
                      <span>Total: {totalVotes.toLocaleString()} votes</span>
                      <span>Proposal #{proposal.id}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectProposal(proposal.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
