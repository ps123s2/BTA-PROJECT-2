/**
 * Hardhat Deployment Script for AcademicDAO
 * 
 * To deploy:
 * 1. Install dependencies: npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
 * 2. Create hardhat.config.js with your network settings
 * 3. Run: npx hardhat run contracts/deploy.js --network sepolia
 */

const hre = require("hardhat");

async function main() {
  console.log("Starting AcademicDAO deployment...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy GovernanceToken
  console.log("\n1. Deploying GovernanceToken (EGT)...");
  const GovernanceToken = await hre.ethers.getContractFactory("GovernanceToken");
  const governanceToken = await GovernanceToken.deploy();
  await governanceToken.waitForDeployment();
  
  const tokenAddress = await governanceToken.getAddress();
  console.log("✅ GovernanceToken deployed to:", tokenAddress);

  // Deploy AcademicDAO
  console.log("\n2. Deploying AcademicDAO...");
  const AcademicDAO = await hre.ethers.getContractFactory("AcademicDAO");
  const academicDAO = await AcademicDAO.deploy(tokenAddress);
  await academicDAO.waitForDeployment();
  
  const daoAddress = await academicDAO.getAddress();
  console.log("✅ AcademicDAO deployed to:", daoAddress);

  // Set DAO as owner of token (optional, for minting permissions)
  console.log("\n3. Configuring contracts...");
  // You may want to transfer ownership or set up additional permissions here

  console.log("\n✅ Deployment completed successfully!");
  console.log("\n📋 Contract Addresses:");
  console.log("   GovernanceToken (EGT):", tokenAddress);
  console.log("   AcademicDAO:", daoAddress);
  
  console.log("\n📝 Next steps:");
  console.log("   1. Verify contracts on Etherscan");
  console.log("   2. Update frontend with contract addresses");
  console.log("   3. Register initial users");
  
  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: hre.network.name,
    governanceToken: tokenAddress,
    academicDAO: daoAddress,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
  };
  
  fs.writeFileSync(
    'deployment-info.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n💾 Deployment info saved to deployment-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
