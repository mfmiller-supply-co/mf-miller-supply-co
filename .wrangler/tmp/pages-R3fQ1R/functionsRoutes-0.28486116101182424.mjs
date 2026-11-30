import { onRequestPost as __api_contact_ts_onRequestPost } from "/Users/sandybridge/.gemini/antigravity/scratch/mf-miller-supply-co/functions/api/contact.ts"
import { onRequest as __api_contact_ts_onRequest } from "/Users/sandybridge/.gemini/antigravity/scratch/mf-miller-supply-co/functions/api/contact.ts"

export const routes = [
    {
      routePath: "/api/contact",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_contact_ts_onRequestPost],
    },
  {
      routePath: "/api/contact",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_contact_ts_onRequest],
    },
  ]