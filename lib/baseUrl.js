export function getBaseUrl(){
  const publicBase = process.env.PUBLIC_BASE_URL;
  if(publicBase && publicBase !== '') return publicBase;
  if(process.env.VERCEL_URL && process.env.VERCEL_URL !== '') return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}
