import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
  Chip,
  CircularProgress
} from '@mui/material';
import { useCertificate } from '../hooks/use-certificate';

export const VerifyCertificatePage: React.FC = () => {
  const { verifyCertificate } = useCertificate();
  const [certId, setCertId] = useState('');
  const [result, setResult] = useState<any>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = useState('');

  const handleVerify = async () => {
    try {
      setStatus('loading');
      setResult(null);
      const data = await verifyCertificate(Number(certId));
      setResult(data);
      setStatus('idle');
    } catch (e: any) {
      setError(e.message);
      setStatus('error');
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant='h5' fontWeight='bold' mb={3}>
        Verify Certificate
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <TextField
          fullWidth
          label='Certificate ID'
          type='number'
          sx={{ mb: 2 }}
          value={certId}
          onChange={(e) => setCertId(e.target.value)}
        />
        <Button
          variant='contained'
          fullWidth
          onClick={handleVerify}
          disabled={status === 'loading' || !certId}
        >
          {status === 'loading' ? <CircularProgress size={24} /> : 'Verify'}
        </Button>
      </Paper>

      {result && (
        <Paper sx={{ p: 3 }}>
          <Box display='flex' alignItems='center' gap={2} mb={2}>
            <Typography variant='h6'>Result</Typography>
            <Chip
              label={result.valid ? 'VALID' : 'REVOKED'}
              color={result.valid ? 'success' : 'error'}
            />
          </Box>
          <Typography>
            <strong>Student:</strong> {result.studentName}
          </Typography>
          <Typography>
            <strong>Course:</strong> {result.course}
          </Typography>
          <Typography>
            <strong>Issued:</strong> {new Date(result.issuedAt * 1000).toLocaleDateString()}
          </Typography>
          <Typography sx={{ wordBreak: 'break-all' }}>
            <strong>IPFS:</strong> {result.ipfsHash}
          </Typography>
        </Paper>
      )}

      {status === 'error' && <Alert severity='error'>{error}</Alert>}
    </Box>
  );
};
