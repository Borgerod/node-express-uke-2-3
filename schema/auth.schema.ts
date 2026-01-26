import { z } from "zod";

export const AuthSchemaLogin = z.object({
  email: z.email(),
  password: z.string().min(1),
});
