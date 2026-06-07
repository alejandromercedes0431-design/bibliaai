import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import { pool } from "./db/db";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ── Security Middleware ──────────────────────────────────────────────
const MOBILE_API_KEY = process.env.MOBILE_API_KEY || "biblia-ai-secret-key-2026";

app.use((req, res, next) => {
  const clientApiKey = req.headers["x-api-key"];
  const deviceId = req.headers["x-device-id"];

  if (clientApiKey !== MOBILE_API_KEY) {
    return res.status(401).json({ error: "Unauthorized: Invalid API Key" });
  }

  if (!deviceId) {
    return res.status(400).json({ error: "Bad Request: Missing x-device-id header" });
  }

  // Podríamos usar el deviceId aquí para rate-limiting futuro con Redis o en memoria
  (req as any).deviceId = deviceId;
  next();
});

import { pipeline, env } from "@xenova/transformers";

// Evitar problemas de resolución local
env.allowLocalModels = false;

const PORT = process.env.PORT || 4000;
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Inicializar el extractor de embeddings
let extractor: any = null;
async function initExtractor() {
  if (!extractor) {
    console.log("Cargando modelo de embeddings en memoria...");
    extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
      quantized: true,
    });
    console.log("Modelo de embeddings listo.");
  }
}
initExtractor();

// ── Helper: generate embedding via local Transformers ──────────────────
async function getEmbedding(text: string): Promise<number[]> {
  await initExtractor();
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

// ── POST /api/chat ───────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    let contextString = "";
    let contextVerses: any[] = [];

    // Try vector search if table exists
    try {
      const queryEmbedding = await getEmbedding(message);
      const { rows } = await pool.query(
        `SELECT book_id, chapter, verse, text,
                1 - (embedding <=> $1::vector) AS similarity
         FROM verses_embeddings
         ORDER BY embedding <=> $1::vector
         LIMIT 5;`,
        [JSON.stringify(queryEmbedding)]
      );
      contextVerses = rows;
      contextString = rows
        .map((v: any) => `Libro ID ${v.book_id}, Cap ${v.chapter}, Ver ${v.verse}: "${v.text}"`)
        .join("\n");
    } catch {
      // RAG not yet seeded — continue without context, LLM uses general knowledge
      contextString = "(Base de datos de vectores aún no disponible, respondiendo con conocimiento general)";
    }

    const systemPrompt = `Eres BibliaAI, un experto teólogo y asistente bíblico amable. 
Respondes EXCLUSIVAMENTE sobre temas bíblicos con base en la Biblia Reina Valera 1960.
Mantén un tono respetuoso, pastoral e inspirador. Cita capítulo y versículo siempre que sea posible.
No inventes versículos. Si no estás seguro, dilo con humildad.

${contextString ? `CONTEXTO BÍBLICO RELEVANTE RECUPERADO:\n${contextString}` : ""}`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 1024,
    });

    const reply = chatCompletion.choices[0]?.message?.content
      ?? "Lo siento, no pude generar una respuesta.";

    res.json({ reply, contextUsed: contextVerses });
  } catch (error: any) {
    console.error("Error in /api/chat:", error?.message || error);
    res.status(500).json({ error: "Internal server error: " + (error?.message || "") });
  }
});

// ── Helper: llamada base a Groq ───────────────────────────────────────
async function callGroq(systemPrompt: string, userPrompt: string, temperature = 0.7, maxTokens = 900): Promise<string> {
  const completion = await groq.chat.completions.create({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user",   content: userPrompt   },
    ],
    model: "llama-3.3-70b-versatile",
    temperature,
    max_tokens: maxTokens,
  });
  return completion.choices[0]?.message?.content ?? "No se pudo generar el contenido.";
}

// ── POST /api/prayer ─────────────────────────────────────────────────
app.post("/api/prayer", async (req, res) => {
  try {
    const { topic, name } = req.body;

    const system = `Eres un pastor cristiano devoto que escribe oraciones profundas y personales.
Escribe siempre en español, en primera persona (como si el creyente hablara a Dios).
Incluye referencias bíblicas relevantes de la Reina Valera 1960 de forma natural.
La oración debe tener: saludo a Dios, reconocimiento de Su grandeza, petición específica, declaración de fe y amén.
Mantén un tono íntimo, reverente e inspirador. Máximo 200 palabras.`;

    const user = `Escribe una oración personalizada${name ? ` para ${name}` : ""} sobre el tema: "${topic || "fortaleza y esperanza"}".`;

    const prayer = await callGroq(system, user, 0.75, 500);
    res.json({ prayer });
  } catch (error: any) {
    console.error("Error in /api/prayer:", error?.message);
    res.status(500).json({ error: "Error generando oración: " + error?.message });
  }
});

// ── POST /api/devotional ─────────────────────────────────────────────
app.post("/api/devotional", async (req, res) => {
  try {
    const { topic } = req.body;
    const today = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

    const system = `Eres un escritor de devocionales bíblicos diarios.
Escribe siempre en español con un tono cálido, pastoral y accesible.
Estructura OBLIGATORIA del devocional (usa este formato exacto):
📖 VERSÍCULO DEL DÍA
[Versículo completo — Libro capítulo:versículo RVR1960]

🌅 REFLEXIÓN
[3-4 párrafos de reflexión profunda y aplicable a la vida diaria]

✅ APLICACIÓN PRÁCTICA
[1-2 acciones concretas para aplicar hoy]

🙏 ORACIÓN
[Oración corta de cierre]
No uses markdown adicional. Máximo 350 palabras.`;

    const user = `Escribe el devocional para hoy, ${today}. Tema: "${topic || "la gracia de Dios en el día a día"}".`;

    const devotional = await callGroq(system, user, 0.65, 900);
    res.json({ devotional });
  } catch (error: any) {
    console.error("Error in /api/devotional:", error?.message);
    res.status(500).json({ error: "Error generando devocional: " + error?.message });
  }
});

// ── POST /api/reflection ─────────────────────────────────────────────
app.post("/api/reflection", async (req, res) => {
  try {
    const { passage, question } = req.body;

    const system = `Eres un teólogo y maestro bíblico que explica las Escrituras con claridad y profundidad.
Escribe siempre en español. Contextualiza históricamente, explica el significado original y aplícalo al creyente de hoy.
Cita otros versículos relacionados de la RVR1960 para enriquecer la reflexión.
Estructura: contexto histórico → significado del texto → aplicación actual → versículos relacionados.
Tono: académico pero accesible, inspirador y reverente. Máximo 300 palabras.`;

    const user = question
      ? `Reflexiona sobre "${passage || "Juan 3:16"}" respondiendo esta pregunta: ${question}`
      : `Escribe una reflexión profunda sobre el pasaje: "${passage || "Juan 3:16"}".`;

    const reflection = await callGroq(system, user, 0.5, 750);
    res.json({ reflection });
  } catch (error: any) {
    console.error("Error in /api/reflection:", error?.message);
    res.status(500).json({ error: "Error generando reflexión: " + error?.message });
  }
});

// ── POST /api/motivation ─────────────────────────────────────────────
app.post("/api/motivation", async (req, res) => {
  try {
    const { situation } = req.body;

    const system = `Eres un consejero espiritual cristiano que anima y fortalece con la Palabra de Dios.
Escribe siempre en español. Usa versículos reales de la Reina Valera 1960 como fundamento.
Estructura:
💪 [Título inspirador en mayúsculas]

[Mensaje motivacional de 2-3 párrafos, cálido y directo al corazón]

📖 "Versículo clave" — Libro capítulo:versículo

✨ [Declaración de fe afirmativa en 1-2 oraciones para que el lector la repita]
Tono: esperanzador, empoderador, lleno de fe. Máximo 200 palabras.`;

    const user = `Escribe un mensaje motivacional bíblico para alguien que está pasando por: "${situation || "un momento difícil y necesita esperanza"}".`;

    const motivation = await callGroq(system, user, 0.8, 500);
    res.json({ motivation });
  } catch (error: any) {
    console.error("Error in /api/motivation:", error?.message);
    res.status(500).json({ error: "Error generando motivación: " + error?.message });
  }
});

// ── Health check ─────────────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ BibliaAI Service running on http://0.0.0.0:${PORT}`);
});
