// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./GovernanceToken.sol";

/**
 * @title AcademicDAO
 * @dev Main DAO contract for academic governance with exponential voting and role-based weights
 */
contract AcademicDAO is Ownable {
    GovernanceToken public governanceToken;
    
    enum ProposalCategory { Curriculum, Funding, Policy }
    enum ProposalStatus { Active, Passed, Rejected, Executed }
    
    struct Proposal {
        uint256 id;
        string title;
        string description;
        ProposalCategory category;
        address creator;
        uint256 createdAt;
        uint256 deadline;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 votesAbstain;
        ProposalStatus status;
        bool executed;
    }
    
    struct Vote {
        uint256 weight;
        uint256 votes;
        bool hasVoted;
    }
    
    // State variables
    uint256 public proposalCount;
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => Vote)) public votes;
    
    // Role weight multipliers (in basis points, e.g., 150 = 1.5x)
    uint256 public constant FACULTY_CURRICULUM_WEIGHT = 150;
    uint256 public constant STUDENT_POLICY_WEIGHT = 150;
    uint256 public constant ADMIN_FUNDING_WEIGHT = 150;
    uint256 public constant BASE_WEIGHT = 100;
    
    // Voting parameters
    uint256 public constant QUORUM_PERCENTAGE = 20; // 20% of total supply
    uint256 public constant PASSING_THRESHOLD = 50; // 50% of votes
    
    // Events
    event ProposalCreated(
        uint256 indexed proposalId,
        string title,
        ProposalCategory category,
        address indexed creator,
        uint256 deadline
    );
    
    event VoteCast(
        uint256 indexed proposalId,
        address indexed voter,
        uint256 votes,
        uint256 weight,
        bool support
    );
    
    event ProposalExecuted(uint256 indexed proposalId, ProposalStatus status);
    
    constructor(address _governanceToken) Ownable(msg.sender) {
        governanceToken = GovernanceToken(_governanceToken);
    }
    
    /**
     * @dev Create a new proposal
     * @param title Title of the proposal
     * @param description Detailed description
     * @param category Category of the proposal
     * @param votingPeriodDays Duration of voting period in days
     */
    function createProposal(
        string memory title,
        string memory description,
        ProposalCategory category,
        uint256 votingPeriodDays
    ) external {
        require(governanceToken.isRegistered(msg.sender), "Must be registered to create proposals");
        require(bytes(title).length > 0, "Title cannot be empty");
        require(votingPeriodDays > 0 && votingPeriodDays <= 90, "Invalid voting period");
        
        proposalCount++;
        
        proposals[proposalCount] = Proposal({
            id: proposalCount,
            title: title,
            description: description,
            category: category,
            creator: msg.sender,
            createdAt: block.timestamp,
            deadline: block.timestamp + (votingPeriodDays * 1 days),
            votesFor: 0,
            votesAgainst: 0,
            votesAbstain: 0,
            status: ProposalStatus.Active,
            executed: false
        });
        
        emit ProposalCreated(proposalCount, title, category, msg.sender, proposals[proposalCount].deadline);
    }
    
    /**
     * @dev Calculate exponential token cost for n votes
     * @param numVotes Number of votes to cast
     * @return Token cost (n^2)
     */
    function calculateTokenCost(uint256 numVotes) public pure returns (uint256) {
        return numVotes * numVotes;
    }
    
    /**
     * @dev Calculate role-based vote weight
     * @param voter Address of the voter
     * @param category Proposal category
     * @return Weight multiplier in basis points
     */
    function calculateVoteWeight(address voter, ProposalCategory category) public view returns (uint256) {
        GovernanceToken.Role role = governanceToken.getRole(voter);
        
        if (category == ProposalCategory.Curriculum && role == GovernanceToken.Role.Faculty) {
            return FACULTY_CURRICULUM_WEIGHT;
        }
        if (category == ProposalCategory.Policy && role == GovernanceToken.Role.Student) {
            return STUDENT_POLICY_WEIGHT;
        }
        if (category == ProposalCategory.Funding && role == GovernanceToken.Role.Administrator) {
            return ADMIN_FUNDING_WEIGHT;
        }
        
        return BASE_WEIGHT;
    }
    
    /**
     * @dev Cast votes on a proposal with exponential cost and role-based weighting
     * @param proposalId ID of the proposal
     * @param numVotes Number of votes to cast
     * @param support True for 'for', false for 'against', abstain is separate function
     */
    function vote(uint256 proposalId, uint256 numVotes, bool support) external {
        require(proposalId > 0 && proposalId <= proposalCount, "Invalid proposal ID");
        Proposal storage proposal = proposals[proposalId];
        
        require(proposal.status == ProposalStatus.Active, "Proposal not active");
        require(block.timestamp < proposal.deadline, "Voting period ended");
        require(!votes[proposalId][msg.sender].hasVoted, "Already voted");
        require(governanceToken.isRegistered(msg.sender), "Must be registered to vote");
        require(numVotes > 0, "Must vote at least once");
        
        // Calculate exponential token cost
        uint256 tokenCost = calculateTokenCost(numVotes);
        require(governanceToken.balanceOf(msg.sender) >= tokenCost, "Insufficient token balance");
        
        // Calculate role-based weight
        uint256 weightMultiplier = calculateVoteWeight(msg.sender, proposal.category);
        uint256 effectiveVotes = (numVotes * weightMultiplier) / BASE_WEIGHT;
        
        // Burn tokens (exponential cost)
        governanceToken.transferFrom(msg.sender, address(this), tokenCost);
        
        // Record vote
        votes[proposalId][msg.sender] = Vote({
            weight: effectiveVotes,
            votes: numVotes,
            hasVoted: true
        });
        
        // Update proposal vote counts
        if (support) {
            proposal.votesFor += effectiveVotes;
        } else {
            proposal.votesAgainst += effectiveVotes;
        }
        
        emit VoteCast(proposalId, msg.sender, numVotes, effectiveVotes, support);
    }
    
    /**
     * @dev Cast abstain vote
     * @param proposalId ID of the proposal
     * @param numVotes Number of votes to cast
     */
    function voteAbstain(uint256 proposalId, uint256 numVotes) external {
        require(proposalId > 0 && proposalId <= proposalCount, "Invalid proposal ID");
        Proposal storage proposal = proposals[proposalId];
        
        require(proposal.status == ProposalStatus.Active, "Proposal not active");
        require(block.timestamp < proposal.deadline, "Voting period ended");
        require(!votes[proposalId][msg.sender].hasVoted, "Already voted");
        require(governanceToken.isRegistered(msg.sender), "Must be registered to vote");
        
        uint256 tokenCost = calculateTokenCost(numVotes);
        require(governanceToken.balanceOf(msg.sender) >= tokenCost, "Insufficient token balance");
        
        uint256 weightMultiplier = calculateVoteWeight(msg.sender, proposal.category);
        uint256 effectiveVotes = (numVotes * weightMultiplier) / BASE_WEIGHT;
        
        governanceToken.transferFrom(msg.sender, address(this), tokenCost);
        
        votes[proposalId][msg.sender] = Vote({
            weight: effectiveVotes,
            votes: numVotes,
            hasVoted: true
        });
        
        proposal.votesAbstain += effectiveVotes;
        
        emit VoteCast(proposalId, msg.sender, numVotes, effectiveVotes, false);
    }
    
    /**
     * @dev Execute a proposal after voting period
     * @param proposalId ID of the proposal to execute
     */
    function executeProposal(uint256 proposalId) external {
        require(proposalId > 0 && proposalId <= proposalCount, "Invalid proposal ID");
        Proposal storage proposal = proposals[proposalId];
        
        require(proposal.status == ProposalStatus.Active, "Proposal not active");
        require(block.timestamp >= proposal.deadline, "Voting period not ended");
        require(!proposal.executed, "Proposal already executed");
        
        uint256 totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
        uint256 totalSupply = governanceToken.totalSupply();
        
        // Check quorum
        bool quorumReached = (totalVotes * 100) >= (totalSupply * QUORUM_PERCENTAGE / 100);
        
        // Check if passed
        bool passed = false;
        if (quorumReached) {
            uint256 relevantVotes = proposal.votesFor + proposal.votesAgainst;
            if (relevantVotes > 0) {
                passed = (proposal.votesFor * 100) > (relevantVotes * PASSING_THRESHOLD);
            }
        }
        
        proposal.status = passed ? ProposalStatus.Passed : ProposalStatus.Rejected;
        proposal.executed = true;
        
        emit ProposalExecuted(proposalId, proposal.status);
    }
    
    /**
     * @dev Get proposal details
     * @param proposalId ID of the proposal
     */
    function getProposal(uint256 proposalId) external view returns (Proposal memory) {
        require(proposalId > 0 && proposalId <= proposalCount, "Invalid proposal ID");
        return proposals[proposalId];
    }
    
    /**
     * @dev Check if address has voted on a proposal
     * @param proposalId ID of the proposal
     * @param voter Address to check
     */
    function hasVoted(uint256 proposalId, address voter) external view returns (bool) {
        return votes[proposalId][voter].hasVoted;
    }
}
