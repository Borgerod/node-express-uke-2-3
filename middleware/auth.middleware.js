import { verifyToken } from "../controllers/auth.controller";

export function isAuthenticated(validRoles = ["user"]) {
  // validRoles: ["admin", "user", "self"]
  return (req, res, next) => {
    if (!req.headers["authorization"]) {
      res.sendStatus(401);
      return;
    }

    const payload = verifyToken(req.headers["authorization"].split(" ")[1]);

    // Check "self"

    // Check "admin"
    if (validRoles.includes("admin") && payload.role !== "admin") {
      if (!validRoles.includes("self")) {
      }
      if (validRoles.includes("self") && payload.id !== req.params?.id) {
        res.sendStatus(403);
        return;
      }
      res.sendStatus(403);
      return;
    }

    // Check/default "user" – Default case

    req.payload = payload;

    next();
  };
}
