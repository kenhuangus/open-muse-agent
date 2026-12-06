import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { evaluatePurchase } from "../lib/commerce.js";
import { compareProducts } from "../lib/product-compare.js";
import { buildTripItinerary } from "../lib/itinerary.js";
import { voiceRoundtrip } from "../lib/voice-stub.js";
import { describeImage } from "../lib/vision.js";
import { generatePodcastArtifact } from "../lib/podcast.js";
import { haCallService, haGetState, haListDevices } from "../lib/home-assistant.js";
import { writeArtifactMarkdown } from "../artifacts/store.js";

export function registerPhaseDRoutes(
  app: FastifyInstance,
  deps: { pool: Pool; defaultOwnerId: string; artifactPath: string }
) {
  app.post("/api/v1/commerce/checkout", async (req, reply) => {
    const parsed = z
      .object({ spendCents: z.number().int().positive(), merchant: z.string().optional() })
      .safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const result = evaluatePurchase(parsed.data.spendCents, parsed.data.merchant);
    if (!result.ok) return reply.status(403).send(result);
    return result;
  });

  app.post("/api/v1/commerce/compare", async (_req, reply) => {
    const comparison = compareProducts();
    const artifact = await writeArtifactMarkdown({
      basePath: deps.artifactPath,
      ownerId: deps.defaultOwnerId,
      taskId: "00000000-0000-0000-0000-000000000000",
      title: "Product comparison",
      markdown: `# Product comparison\n\nBest: **${comparison.bestMerchant}** at ${comparison.bestPriceCents} cents\n\n\`\`\`json\n${JSON.stringify(comparison, null, 2)}\n\`\`\`\n`,
    });
    return reply.status(201).send({ comparison, artifact });
  });

  app.post("/api/v1/travel/itinerary", async (req, reply) => {
    const parsed = z
      .object({
        destination: z.string().min(1),
        days: z.number().int().positive().max(14).default(3),
        interests: z.array(z.string()).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const itinerary = buildTripItinerary(parsed.data);
    const artifact = await writeArtifactMarkdown({
      basePath: deps.artifactPath,
      ownerId: deps.defaultOwnerId,
      taskId: "00000000-0000-0000-0000-000000000000",
      title: itinerary.title,
      markdown: itinerary.markdown,
    });
    return reply.status(201).send({ itinerary, artifact });
  });

  app.get<{ Params: { spaceId: string } }>("/api/v1/spaces/:spaceId", async (req) => {
    const { rows } = await deps.pool.query(
      `SELECT state, updated_at FROM space_state WHERE owner_id = $1 AND space_id = $2`,
      [deps.defaultOwnerId, req.params.spaceId]
    );
    if (!rows[0]) {
      const defaults =
        req.params.spaceId === "expense"
          ? { items: [] as Array<{ id: string; label: string; amountCents: number }> }
          : req.params.spaceId === "business"
            ? { metrics: { revenue: 125000, costs: 48000, openTickets: 3 } }
            : {};
      return { spaceId: req.params.spaceId, state: defaults };
    }
    return {
      spaceId: req.params.spaceId,
      state: rows[0].state,
      updatedAt: rows[0].updated_at,
    };
  });

  app.put<{ Params: { spaceId: string } }>("/api/v1/spaces/:spaceId", async (req, reply) => {
    const parsed = z.object({ state: z.any() }).safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    await deps.pool.query(
      `INSERT INTO space_state (owner_id, space_id, state, updated_at)
       VALUES ($1,$2,$3::jsonb,now())
       ON CONFLICT (owner_id, space_id) DO UPDATE SET state = EXCLUDED.state, updated_at = now()`,
      [deps.defaultOwnerId, req.params.spaceId, JSON.stringify(parsed.data.state)]
    );
    return { spaceId: req.params.spaceId, state: parsed.data.state };
  });

  app.post("/api/v1/voice/roundtrip", async (req) => {
    const body = req.body as { audioBase64?: string };
    const audio = Buffer.from(body.audioBase64 ?? "AAAA", "base64");
    const result = voiceRoundtrip(audio);
    return {
      transcript: result.transcript,
      audioBase64: result.audioOut.toString("base64"),
      mimeType: result.mimeType,
      backend: result.backend,
    };
  });

  app.post("/api/v1/vision/describe", async (req, reply) => {
    const parsed = z
      .object({
        filename: z.string().min(1),
        mimeType: z.string().min(1),
        imageBase64: z.string().min(1),
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const bytes = Buffer.from(parsed.data.imageBase64, "base64");
    const description = describeImage({
      filename: parsed.data.filename,
      mimeType: parsed.data.mimeType,
      bytes,
    });
    const artifact = await writeArtifactMarkdown({
      basePath: deps.artifactPath,
      ownerId: deps.defaultOwnerId,
      taskId: "00000000-0000-0000-0000-000000000000",
      title: `Vision: ${parsed.data.filename}`,
      markdown: `# Vision\n\n${description.description}\n`,
    });
    return { description, artifact };
  });

  app.post("/api/v1/podcasts/generate", async (req, reply) => {
    const parsed = z
      .object({ title: z.string().min(1), script: z.string().min(1) })
      .safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const artifact = await generatePodcastArtifact({
      title: parsed.data.title,
      script: parsed.data.script,
      artifactPath: deps.artifactPath,
      ownerId: deps.defaultOwnerId,
    });
    return reply.status(201).send(artifact);
  });

  app.get("/api/v1/home-assistant/devices", async () => haListDevices());

  app.get<{ Params: { entityId: string } }>(
    "/api/v1/home-assistant/state/:entityId",
    async (req, reply) => {
      const state = haGetState(req.params.entityId);
      if (!state) return reply.status(404).send({ error: "not_found" });
      return state;
    }
  );

  app.post("/api/v1/home-assistant/service", async (req, reply) => {
    const parsed = z
      .object({
        entityId: z.string().min(1),
        service: z.enum(["turn_on", "turn_off", "toggle"]),
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    try {
      return haCallService(parsed.data);
    } catch (e) {
      return reply.status(404).send({ error: e instanceof Error ? e.message : String(e) });
    }
  });
}
