export const adminOnly = (req: any, res: any, next: any) => {
  if (req.user.role !== "admin") return res.sendStatus(403);
  next();
};
