import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Proposal } from '../App';
import { CheckCircle, XCircle, TrendingUp, Calendar, ExternalLink } from 'lucide-react';

interface ResultsBoardProps {
  proposals: Proposal[];
}

export function ResultsBoard({ proposals }: ResultsBoardProps) {
  const completedProposals = proposals.filter(p => p.status !== 'active');
  const passedCount = proposals.filter(p => p.status === 'passed').length;
  const rejectedCount = proposals.filter(p => p.status === 'rejected').length;
  const totalVotes = proposals.reduce((sum, p) => sum + p.votes.for + p.votes.against + p.votes.abstain, 0);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-slate-900 mb-4 tracking-tight">Governance Results</h1>
        <p className="text-slate-600 text-lg">
          Track all completed proposals and their outcomes on-chain
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-12">
        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Proposals</p>
              <p className="text-slate-900">{proposals.length}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 shadow-sm">
              <TrendingUp className="size-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Passed</p>
              <p className="text-slate-900">{passedCount}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 shadow-sm">
              <CheckCircle className="size-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Rejected</p>
              <p className="text-slate-900">{rejectedCount}</p>
            </div>
            <div className="bg-red-50 rounded-xl p-3 shadow-sm">
              <XCircle className="size-8 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Votes</p>
              <p className="text-slate-900">{totalVotes.toLocaleString()}</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-3 shadow-sm">
              <Calendar className="size-8 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Results Timeline */}
      <div className="space-y-6">
        <h2 className="text-slate-900 tracking-tight">Proposal History</h2>
        
        {completedProposals.length === 0 ? (
          <Card className="p-12 text-center border-slate-200 shadow-sm">
            <p className="text-slate-600">No completed proposals yet</p>
          </Card>
        ) : (
          completedProposals.map((proposal) => {
            const totalVotes = proposal.votes.for + proposal.votes.against + proposal.votes.abstain;
            const forPercentage = totalVotes > 0 ? (proposal.votes.for / totalVotes) * 100 : 0;
            const againstPercentage = totalVotes > 0 ? (proposal.votes.against / totalVotes) * 100 : 0;
            const abstainPercentage = totalVotes > 0 ? (proposal.votes.abstain / totalVotes) * 100 : 0;

            return (
              <Card key={proposal.id} className="p-8 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-6">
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
                    <p className="text-slate-600 mb-4 leading-relaxed">{proposal.description}</p>
                  </div>
                  
                  <Badge
                    className={proposal.status === 'passed' 
                      ? 'bg-green-100 text-green-700 border-green-200' 
                      : 'bg-red-100 text-red-700 border-red-200'
                    }
                  >
                    {proposal.status === 'passed' ? (
                      <CheckCircle className="size-4 mr-1" />
                    ) : (
                      <XCircle className="size-4 mr-1" />
                    )}
                    {proposal.status}
                  </Badge>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                    <p className="text-sm text-slate-600 mb-2">For</p>
                    <p className="text-green-600 mb-1">{proposal.votes.for.toLocaleString()}</p>
                    <div className="h-2 bg-green-200 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 transition-all" style={{ width: `${forPercentage}%` }} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{forPercentage.toFixed(1)}%</p>
                  </div>

                  <div className="bg-red-50 rounded-xl p-5 border border-red-100">
                    <p className="text-sm text-slate-600 mb-2">Against</p>
                    <p className="text-red-600 mb-1">{proposal.votes.against.toLocaleString()}</p>
                    <div className="h-2 bg-red-200 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 transition-all" style={{ width: `${againstPercentage}%` }} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{againstPercentage.toFixed(1)}%</p>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                    <p className="text-sm text-slate-600 mb-2">Abstain</p>
                    <p className="text-slate-700 mb-1">{proposal.votes.abstain.toLocaleString()}</p>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-400 transition-all" style={{ width: `${abstainPercentage}%` }} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{abstainPercentage.toFixed(1)}%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-200">
                  <div className="flex items-center gap-6 text-sm text-slate-600">
                    <span>Proposal #{proposal.id}</span>
                    <span>Created {new Date(proposal.createdAt).toLocaleDateString()}</span>
                    <span>Ended {new Date(proposal.deadline).toLocaleDateString()}</span>
                    {proposal.executed && (
                      <Badge variant="outline" className="text-green-600 border-green-600 bg-green-50">
                        Executed On-Chain
                      </Badge>
                    )}
                  </div>
                  <button className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors">
                    <span>View on Etherscan</span>
                    <ExternalLink className="size-4" />
                  </button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}