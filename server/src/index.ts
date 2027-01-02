import { MongoClient } from "mongodb";

export interface Env {
  MONGODB_URI: string;
}

export class Database {
  constructor() {}
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      if (!env.MONGODB_URI) {
        return Response.json({ status: "error", message: "MONGODB_URI is missing" }, { status: 500 });
      }

      const client = new MongoClient(env.MONGODB_URI.trim());
      try {
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        return Response.json({ status: "ok", database: "connected" }, { status: 200 });
      } catch (error) {
        return Response.json(
          {
            status: "error",
            message: error instanceof Error ? error.message : String(error),
          },
          { status: 500 }
        );
      } finally {
        await client.close().catch(() => {});
      }
    }

    return new Response("Not Found", { status: 404 });
  },
};
