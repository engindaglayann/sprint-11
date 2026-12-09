import jwt from "jsonwebtoken";

/**
 * Authorization: Bearer <token> başlığını doğrular ve req.user = { id } atar.
 */
export default function auth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: { message: "Unauthorized" } });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: { message: "Unauthorized" } });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload?.sub) {
      return res.status(401).json({ error: { message: "Invalid or expired token" } });
    }
    req.user = { id: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ error: { message: "Invalid or expired token" } });
  }
}
