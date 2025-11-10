# AcademicDAO Smart Contracts

This directory contains the Solidity smart contracts for the AcademicDAO decentralized governance platform.

## Contracts

### GovernanceToken.sol
ERC20 governance token (EGT) that represents voting power in the DAO.

**Features:**
- ERC20 standard implementation
- Role-based token allocation (Student: 500, Faculty: 1000, Admin: 1500)
- User registration with role assignment
- Minting and burning capabilities

**Key Functions:**
- `registerUser(address, role)` - Register new users and mint initial tokens
- `getRole(address)` - Get user's role
- `mint(address, amount)` - Mint additional tokens (owner only)
- `burn(amount)` - Burn tokens

### AcademicDAO.sol
Main DAO contract implementing the governance mechanism.

**Features:**
- Proposal creation with categories (Curriculum, Funding, Policy)
- Exponential voting mechanism (n² token cost)
- Role-based vote weighting (1.5x multiplier for relevant roles)
- Automatic proposal execution after voting period
- Quorum and passing threshold enforcement

**Key Functions:**
- `createProposal(title, description, category, votingPeriodDays)` - Create new proposal
- `vote(proposalId, numVotes, support)` - Cast votes with exponential cost
- `voteAbstain(proposalId, numVotes)` - Cast abstain votes
- `executeProposal(proposalId)` - Execute proposal after deadline
- `calculateTokenCost(numVotes)` - Calculate exponential cost (n²)
- `calculateVoteWeight(voter, category)` - Get role-based weight multiplier

## Deployment

### Prerequisites

```bash
npm install --save-dev hardhat
npm install --save-dev @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts
```

### Configuration

Create `hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
    },
    mumbai: {
      url: process.env.MUMBAI_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};
```

### Deploy to Testnet

```bash
# Deploy to Sepolia
npx hardhat run contracts/deploy.js --network sepolia

# Deploy to Polygon Mumbai
npx hardhat run contracts/deploy.js --network mumbai
```

### Verify on Etherscan

```bash
npx hardhat verify --network sepolia GOVERNANCE_TOKEN_ADDRESS
npx hardhat verify --network sepolia ACADEMIC_DAO_ADDRESS "GOVERNANCE_TOKEN_ADDRESS"
```

## Testing

Create test files in `/test` directory:

```bash
npx hardhat test
```

## Voting Mechanism

### Exponential Voting
Each additional vote costs progressively more tokens:
- 1 vote = 1 token (1²)
- 2 votes = 4 tokens (2²)
- 3 votes = 9 tokens (3²)
- 4 votes = 16 tokens (4²)
- n votes = n² tokens

This prevents vote concentration and ensures fair governance.

### Role-Based Weighting
Different stakeholders have weighted influence based on expertise:

| Role | Curriculum Proposals | Funding Proposals | Policy Proposals |
|------|---------------------|-------------------|------------------|
| Student | 1.0x | 1.0x | **1.5x** |
| Faculty | **1.5x** | 1.0x | 1.0x |
| Administrator | 1.0x | **1.5x** | 1.0x |

### Execution Requirements
- **Quorum:** 20% of total token supply must participate
- **Passing Threshold:** >50% of votes (excluding abstentions) must be "For"

## Security Considerations

1. **Reentrancy Protection:** Use OpenZeppelin contracts
2. **Access Control:** Only registered users can vote/propose
3. **Token Burning:** Votes cost tokens (exponential), preventing spam
4. **Time Locks:** Proposals have fixed voting periods
5. **Immutability:** Votes cannot be changed once cast

## Events

All major actions emit events for transparency:
- `ProposalCreated` - New proposal submitted
- `VoteCast` - Vote recorded
- `ProposalExecuted` - Proposal finalized

## Gas Optimization Tips

1. Use `memory` instead of `storage` where possible
2. Batch operations when registering multiple users
3. Cache array lengths in loops
4. Use `uint256` instead of smaller uints when possible

## License

MIT License - See LICENSE file for details
