import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Alert, CircularProgress } from '@mui/material';
import { useCertificate } from '../hooks/use-certificate';
import { uploadToIPFS } from '../upload-to-ipfs';

export const IssueCertificatePage: React.FC = () => {
  const { connectWallet, issueCertificate } = useCertificate();
  const [walletAddress, setWalletAddress] = useState('');
  const [form, setForm] = useState({ studentAddress: '', studentName: '', course: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleConnect = async () => {
    try {
      const addr = await connectWallet();
      setWalletAddress(addr);
    } catch (e: any) {
      setMessage(e.message);
      setStatus('error');
    }
  };

  const handleSubmit = async () => {
    try {
      setStatus('loading');
      // 1. Upload metadata to IPFS
      const ipfsHash = await uploadToIPFS({
        studentName: form.studentName,
        course: form.course,
        issuedAt: new Date().toISOString()
      });
      // 2. Issue on-chain
      await issueCertificate(form.studentAddress, form.studentName, form.course, ipfsHash);
      setStatus('success');
      setMessage(`Certificate issued! IPFS: ${ipfsHash}`);
    } catch (e: any) {
      setStatus('error');
      setMessage(e.message);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant='h5' fontWeight='bold' mb={3}>
        Issue Student Certificate
      </Typography>

      {!walletAddress ? (
        <Button variant='contained' onClick={handleConnect} sx={{ mb: 3 }}>
          Connect Wallet
        </Button>
      ) : (
        <Alert severity='success' sx={{ mb: 3 }}>
          Wallet connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <TextField
          fullWidth
          label='Student Wallet Address'
          sx={{ mb: 2 }}
          value={form.studentAddress}
          onChange={(e) => setForm({ ...form, studentAddress: e.target.value })}
        />
        <TextField
          fullWidth
          label='Student Name'
          sx={{ mb: 2 }}
          value={form.studentName}
          onChange={(e) => setForm({ ...form, studentName: e.target.value })}
        />
        <TextField
          fullWidth
          label='Course / Achievement'
          sx={{ mb: 3 }}
          value={form.course}
          onChange={(e) => setForm({ ...form, course: e.target.value })}
        />

        <Button
          variant='contained'
          fullWidth
          onClick={handleSubmit}
          disabled={status === 'loading' || !walletAddress}
        >
          {status === 'loading' ? <CircularProgress size={24} /> : 'Issue Certificate'}
        </Button>
      </Paper>

      {status === 'success' && (
        <Alert severity='success' sx={{ mt: 2 }}>
          {message}
        </Alert>
      )}
      {status === 'error' && (
        <Alert severity='error' sx={{ mt: 2 }}>
          {message}
        </Alert>
      )}
    </Box>
  );
};
