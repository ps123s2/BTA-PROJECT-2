// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GovernanceToken
 * @dev ERC20 Token for AcademicDAO governance
 * @notice This token (EGT) represents voting power in the DAO
 */
contract GovernanceToken is ERC20, Ownable {
    // Role enumeration
    enum Role { Student, Faculty, Administrator }
    
    // Mapping from address to role
    mapping(address => Role) public userRoles;
    
    // Mapping to track if address has been registered
    mapping(address => bool) public isRegistered;
    
    // Token allocations based on role
    uint256 public constant STUDENT_ALLOCATION = 500 * 10**18;
    uint256 public constant FACULTY_ALLOCATION = 1000 * 10**18;
    uint256 public constant ADMIN_ALLOCATION = 1500 * 10**18;
    
    // Events
    event UserRegistered(address indexed user, Role role, uint256 tokensAllocated);
    
    constructor() ERC20("EduGovToken", "EGT") Ownable(msg.sender) {}
    
    /**
     * @dev Register a new user and mint initial tokens based on role
     * @param user Address of the user to register
     * @param role Role of the user (0=Student, 1=Faculty, 2=Administrator)
     */
    function registerUser(address user, Role role) external onlyOwner {
        require(!isRegistered[user], "User already registered");
        
        userRoles[user] = role;
        isRegistered[user] = true;
        
        uint256 allocation;
        if (role == Role.Student) {
            allocation = STUDENT_ALLOCATION;
        } else if (role == Role.Faculty) {
            allocation = FACULTY_ALLOCATION;
        } else {
            allocation = ADMIN_ALLOCATION;
        }
        
        _mint(user, allocation);
        
        emit UserRegistered(user, role, allocation);
    }
    
    /**
     * @dev Get the role of a user
     * @param user Address to query
     * @return Role of the user
     */
    function getRole(address user) external view returns (Role) {
        require(isRegistered[user], "User not registered");
        return userRoles[user];
    }
    
    /**
     * @dev Mint additional tokens (only owner)
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Burn tokens from sender
     * @param amount Amount of tokens to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
