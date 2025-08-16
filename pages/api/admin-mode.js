export default function handler(req, res){
  const enabled = !!process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD !== '';
  res.status(200).json({ adminPasswordEnabled: enabled });
}
