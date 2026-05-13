const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  let registry, owner, student;

  beforeEach(async () => {
    [owner, student] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("CertificateRegistry");
    registry = await Registry.deploy();
  });

  it("should issue a certificate and return valid", async () => {
    await registry.issueCertificate(
      student.address,
      "Alice",
      "Web3 Bootcamp",
      "QmHash123",
    );
    const [valid, name, course] = await registry.verifyCertificate(1);
    expect(valid).to.be.true;
    expect(name).to.equal("Alice");
    expect(course).to.equal("Web3 Bootcamp");
  });

  it("should revert for non-existent certificate", async () => {
    await expect(registry.verifyCertificate(999)).to.be.revertedWith(
      "Certificate does not exist",
    );
  });

  it("should revoke a certificate", async () => {
    await registry.issueCertificate(
      student.address,
      "Bob",
      "DeFi 101",
      "QmHash456",
    );
    await registry.revokeCertificate(1);
    const [valid] = await registry.verifyCertificate(1);
    expect(valid).to.be.false;
  });

  it("should reject issuance from non-owner", async () => {
    await expect(
      registry
        .connect(student)
        .issueCertificate(student.address, "Hacker", "None", "QmFake"),
    ).to.be.revertedWithCustomError(registry, "OwnableUnauthorizedAccount");
  });

  it("should return all certificates for a student", async () => {
    await registry.issueCertificate(
      student.address,
      "Carol",
      "Solidity",
      "QmA",
    );
    await registry.issueCertificate(student.address, "Carol", "NFTs", "QmB");
    const certs = await registry.getStudentCertificates(student.address);
    expect(certs.length).to.equal(2);
  });
});
