import { verifyToken } from "../controllers/auth.controller";

export function isAuthenticated(validRoles = ["user"]) {
  return (req, res, next) => {
    let token;
    if (req.headers["authorization"]) {
      token = req.headers["authorization"].split(" ")[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      res.sendStatus(401);
      return;
    }

    const payload = verifyToken(token);

    if (validRoles.includes("admin") && payload.role !== "admin") {
      if (!validRoles.includes("self")) {
        res.sendStatus(403);
        return;
      }
      if (payload?.user?.id !== req.params?.id) {
        res.sendStatus(403);
        return;
      }
    }

    req.payload = payload;
    next();
  };
}
