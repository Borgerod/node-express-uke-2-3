import express from "express";
import {
  generateTokenPair,
  login,
  verifyRefreshToken,
} from "../controllers/auth.controller";
import RefreshToken from "../models/refresh-token.model";
import { AuthSchemaLogin } from "../schema/auth.schema";
import jwt from "jsonwebtoken";
import { config } from "../config/env.config";
import { useValidate } from "../middleware/useValidate.middleware";

const authRouter = new express.Router();

const setAuthCookies = (res, tokens) => {
  res.cookie("refreshToken", tokens.refreshToken, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: config.env !== "development",
  });
  res.cookie("accessToken", tokens.accessToken, {
    maxAge: 3 * 60 * 60 * 1000,
    httpOnly: true,
    secure: config.env !== "development",
  });
};

const handleRefreshToken = async (req, res) => {
  const { token } = req.params;
  const headerRefreshToken = req.cookies.refreshToken;
  const actualToken = token || headerRefreshToken || null;
  if (actualToken === null) {
    throw new Error("Bad request", { cause: 400 });
  }
  try {
    await verifyRefreshToken(actualToken);
    const payloadRefreshToken = jwt.decode(actualToken);
    const user = await (
      await import("../models/user.model.js")
    ).default.findByPk(payloadRefreshToken.id);
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const tokens = generateTokenPair(user);
    setAuthCookies(res, tokens);
    res.status(200).json({ success: true, ...tokens });
  } catch (err) {
    res.sendStatus(err?.cause ?? 401);
    return;
  }
};

authRouter.get("/refresh", handleRefreshToken);
authRouter.get("/refresh/:token", handleRefreshToken);

authRouter.post(
  "/login",
  useValidate({ bodySchema: AuthSchemaLogin }),
  async (req, res) => {
    const { email, password } = req.body;
    try {
      const result = await login(email, password);
      setAuthCookies(res, result);
      res.json(result);
    } catch (err) {
      res.sendStatus(err.cause ?? 401);
      return;
    }
  },
);

export { authRouter };
