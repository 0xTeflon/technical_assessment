// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract CertificateRegistry is Ownable {

    struct Certificate {
        uint256 id;
        string studentName;
        string course;
        string ipfsHash;
        uint256 issuedAt;
        bool revoked;
    }

    uint256 private _counter;
    mapping(uint256 => Certificate) public certificates;
    mapping(address => uint256[]) public studentCertificates;

    event CertificateIssued(uint256 indexed certId, address indexed student, string course, string ipfsHash);
    event CertificateRevoked(uint256 indexed certId);

    constructor() Ownable(msg.sender) {}

    function issueCertificate(
        address student,
        string calldata studentName,
        string calldata course,
        string calldata ipfsHash
    ) external onlyOwner returns (uint256) {
        _counter++;
        certificates[_counter] = Certificate(_counter, studentName, course, ipfsHash, block.timestamp, false);
        studentCertificates[student].push(_counter);
        emit CertificateIssued(_counter, student, course, ipfsHash);
        return _counter;
    }

    function verifyCertificate(uint256 certId) external view
        returns (bool valid, string memory studentName, string memory course, string memory ipfsHash, uint256 issuedAt)
    {
        Certificate memory cert = certificates[certId];
        require(cert.id != 0, "Certificate does not exist");
        return (!cert.revoked, cert.studentName, cert.course, cert.ipfsHash, cert.issuedAt);
    }

    function revokeCertificate(uint256 certId) external onlyOwner {
        require(certificates[certId].id != 0, "Certificate does not exist");
        certificates[certId].revoked = true;
        emit CertificateRevoked(certId);
    }

    function getStudentCertificates(address student) external view returns (uint256[] memory) {
        return studentCertificates[student];
    }
}