export const uploadToIPFS = async (metadata: object): Promise<string> => {
  const res = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_PINATA_JWT}`
    },
    body: JSON.stringify({ pinataContent: metadata })
  });
  if (!res.ok) throw new Error('IPFS upload failed');
  const data = await res.json();
  return data.IpfsHash;
};
