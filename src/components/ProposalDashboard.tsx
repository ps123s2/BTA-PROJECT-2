import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Proposal, User } from '../App';
import { Plus, Clock, TrendingUp, CheckCircle, XCircle, FileText } from 'lucide-react';
import { Badge } from './ui/badge';

interface ProposalDashboardProps {
  proposals: Proposal[];
  user: User | null;
  onSelectProposal: (id: number) => void;
  onCreateProposal: (proposal: Omit<Proposal, 'id' | 'votes' | 'voters' | 'status' | 'executed'>) => void;
}

export function ProposalDashboard({ proposals, user, onSelectProposal, onCreateProposal }: ProposalDashboardProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'passed' | 'rejected'>('all');
  const [newProposal, setNewProposal] = useState({
    title: '',
    description: '',
    category: 'curriculum' as 'curriculum' | 'funding' | 'policy',
    deadline: 7,
  });

  const handleCreateProposal = () => {
    if (!user || !newProposal.title || !newProposal.description) return;

    onCreateProposal({
      title: newProposal.title,
      description: newProposal.description,
      category: newProposal.category,
      creator: user.walletAddress,
      createdAt: Date.now(),
      deadline: Date.now() + (newProposal.deadline * 86400000),
    });

    setNewProposal({
      title: '',
      description: '',
      category: 'curriculum',
      deadline: 7,
    });
    setIsCreateDialogOpen(false);
  };

  const filteredProposals = proposals.filter(p => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const activeProposals = proposals.filter(p => p.status === 'active').length;
  const totalVotes = proposals.reduce((sum, p) => sum + p.votes.for + p.votes.against + p.votes.abstain, 0);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'curriculum': return 'bg-purple-100 text-purple-700';
      case 'funding': return 'bg-green-100 text-green-700';
      case 'policy': return 'bg-blue-100 text-blue-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Clock className="size-4" />;
      case 'passed': return <CheckCircle className="size-4" />;
      case 'rejected': return <XCircle className="size-4" />;
      default: return <FileText className="size-4" />;
    }
  };

  const getTimeRemaining = (deadline: number) => {
    const now = Date.now();
    const diff = deadline - now;
    
    if (diff < 0) return 'Ended';
    
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    
    if (days > 0) return `${days}d ${hours}h remaining`;
    return `${hours}h remaining`;
  };

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Active Proposals</p>
              <p className="text-slate-900">{activeProposals}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 shadow-sm">
              <TrendingUp className="size-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Votes Cast</p>
              <p className="text-slate-900">{totalVotes.toLocaleString()}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 shadow-sm">
              <CheckCircle className="size-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Your Token Balance</p>
              <p className="text-slate-900">{user?.tokenBalance || 0} EGT</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-3 shadow-sm">
              <FileText className="size-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-slate-900 mb-2 tracking-tight">Governance Proposals</h1>
          <p className="text-slate-600">Vote on institutional decisions and shape the future</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-md">
              <Plus className="size-5 mr-2" />
              New Proposal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Proposal</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div>
                <Label htmlFor="title">Proposal Title</Label>
                <Input
                  id="title"
                  placeholder="Enter a clear, descriptive title"
                  value={newProposal.title}
                  onChange={(e) => setNewProposal({ ...newProposal, title: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed information about the proposal, its benefits, and implementation plan"
                  rows={6}
                  value={newProposal.description}
                  onChange={(e) => setNewProposal({ ...newProposal, description: e.target.value })}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newProposal.category}
                    onValueChange={(value: any) => setNewProposal({ ...newProposal, category: value })}
                  >
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="curriculum">Curriculum</SelectItem>
                      <SelectItem value="funding">Funding</SelectItem>
                      <SelectItem value="policy">Policy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="deadline">Voting Period</Label>
                  <Select
                    value={newProposal.deadline.toString()}
                    onValueChange={(value) => setNewProposal({ ...newProposal, deadline: parseInt(value) })}
                  >
                    <SelectTrigger id="deadline">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 days</SelectItem>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="14">14 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateProposal}>
                  Create Proposal
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
          className="shadow-sm"
        >
          All
        </Button>
        <Button
          variant={filter === 'active' ? 'default' : 'outline'}
          onClick={() => setFilter('active')}
          className="shadow-sm"
        >
          Active
        </Button>
        <Button
          variant={filter === 'passed' ? 'default' : 'outline'}
          onClick={() => setFilter('passed')}
          className="shadow-sm"
        >
          Passed
        </Button>
        <Button
          variant={filter === 'rejected' ? 'default' : 'outline'}
          onClick={() => setFilter('rejected')}
          className="shadow-sm"
        >
          Rejected
        </Button>
      </div>

      {/* Proposals List */}
      <div className="space-y-4">
        {filteredProposals.map((proposal) => {
          const totalVotes = proposal.votes.for + proposal.votes.against + proposal.votes.abstain;
          const forPercentage = totalVotes > 0 ? (proposal.votes.for / totalVotes) * 100 : 0;
          const againstPercentage = totalVotes > 0 ? (proposal.votes.against / totalVotes) * 100 : 0;

          return (
            <Card key={proposal.id} className="p-6 hover:shadow-lg transition-all border-slate-200 hover:border-blue-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-slate-900">{proposal.title}</h3>
                    <Badge className={getCategoryColor(proposal.category)}>
                      {proposal.category}
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1 border-slate-300">
                      {getStatusIcon(proposal.status)}
                      <span className="capitalize">{proposal.status}</span>
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">{proposal.description}</p>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-600">Voting Progress</span>
                  <span className="text-slate-900">{totalVotes.toLocaleString()} votes</span>
                </div>
                <div className="flex gap-1 h-3 rounded-full overflow-hidden bg-slate-100">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-600 transition-all"
                    style={{ width: `${forPercentage}%` }}
                  />
                  <div
                    className="bg-gradient-to-r from-red-500 to-red-600 transition-all"
                    style={{ width: `${againstPercentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs mt-2">
                  <span className="text-green-600">{forPercentage.toFixed(1)}% For</span>
                  <span className="text-red-600">{againstPercentage.toFixed(1)}% Against</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-4" />
                    {getTimeRemaining(proposal.deadline)}
                  </span>
                  <span className="text-xs">
                    by {proposal.creator.slice(0, 6)}...{proposal.creator.slice(-4)}
                  </span>
                </div>
                {proposal.status === 'active' && (
                  <Button onClick={() => onSelectProposal(proposal.id)} className="shadow-sm">
                    Vote Now
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}