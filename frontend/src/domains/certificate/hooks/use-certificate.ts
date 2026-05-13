import { ethers } from 'ethers';
import CertificateABI from '../CertificateRegistry.json';

const CONTRACT_ADDRESS = '0x7D7c8d61940aB4678FF5F1267f87933534f5cd02';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const useCertificate = () => {
  const getSignerAndContract = async () => {
    if (!window.ethereum) throw new Error('MetaMask not installed. Please install it to continue.');
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CertificateABI.abi, signer);
  };

  const getReadContract = async () => {
    if (!window.ethereum) throw new Error('MetaMask not installed.');
    const provider = new ethers.BrowserProvider(window.ethereum);
    return new ethers.Contract(CONTRACT_ADDRESS, CertificateABI.abi, provider);
  };

  const connectWallet = async (): Promise<string> => {
    if (!window.ethereum) throw new Error('MetaMask not installed.');
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    return accounts[0];
  };

  const issueCertificate = async (
    studentAddress: string,
    studentName: string,
    course: string,
    ipfsHash: string
  ) => {
    const contract = await getSignerAndContract();
    const tx = await contract.issueCertificate(studentAddress, studentName, course, ipfsHash);
    return await tx.wait();
  };

  const verifyCertificate = async (certId: number) => {
    const contract = await getReadContract();
    const [valid, studentName, course, ipfsHash, issuedAt] =
      await contract.verifyCertificate(certId);
    return { valid, studentName, course, ipfsHash, issuedAt: Number(issuedAt) };
  };

  return { connectWallet, issueCertificate, verifyCertificate };
};
