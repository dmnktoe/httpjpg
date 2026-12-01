import { createGroqClient, GroqApiError } from "@httpjpg/ai";
import { env } from "@httpjpg/env";
import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { API_ERROR, jsonError } from "@/lib/api-error";
import { getSearchIndex } from "@/lib/queries/search-index";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createAnswerCleaner } from "@/lib/search/answer-cleaner";
import { firstCitedSource } from "@/lib/search/citations";
import { buildAskMessages, MAX_QUESTION_LENGTH, selectAskSources } from "@/lib/search/prompt";

interface AskBody {
  question?: unknown;
}

/**
 * A busy model gets one more try, but only before it said anything (the client
 * still shows "thinking", so the wait goes unnoticed) and only when the wait
 * it asked for is short. A longer one goes back to the client as `retryAfter`.
 */
const RETRY_MAX_WAIT_SECONDS = 8;
const RETRY_DEFAULT_WAIT_SECONDS = 2;

const NO_MATCH_ANSWER =
  "I could not find anything about that on this site. Try a different wording, or browse the work list.";

/** Slim source shape the widget renders as citation links. */
interface AskSource {
  title: string;
  href: string;
  kind: "work" | "page";
}

interface AskNavigateAction {
  type: "navigate";
  href: string;
  title: string;
  kind: "work" | "page";
}

/**
 * Derived from the finished answer rather than asked of the model: it can only
 * point at a source it was already handed, so there is no second call to pay
 * for and no way to invent a destination. External sources are skipped — the
 * offer is to navigate the site, not to leave it.
 */
function navigateAction(answer: string, sources: AskSource[]): AskNavigateAction | null {
  const cited = firstCitedSource(answer, sources.length);
  if (cited === null) {
    return null;
  }
  const source = sources[cited - 1];
  if (!source || !source.href.startsWith("/")) {
    return null;
  }
  return { type: "navigate", href: source.href, title: source.title, kind: source.kind };
}

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request);
  if (limited) {
    return limited;
  }

  if (!env.GROQ_API_KEY) {
    return jsonError(API_ERROR.aiUnavailable, 503, {
      message: "Ask is not configured on this deployment",
    });
  }

  let body: AskBody;
  try {
    body = (await request.json()) as AskBody;
  } catch {
    return jsonError(API_ERROR.invalidJson, 400);
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) {
    return jsonError(API_ERROR.missingQuestion, 400);
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    return jsonError(API_ERROR.questionTooLong, 413);
  }

  let sources: AskSource[] = [];
  let messages;
  try {
    const documents = await getSearchIndex();
    const selected = selectAskSources(documents, question);
    sources = [...selected.ranked, ...selected.catalog].map(({ title, href, kind }) => ({
      title,
      href,
      kind,
    }));
    messages = buildAskMessages(question, selected);
  } catch (error) {
    console.error("Ask retrieval failed:", error);
    captureServerException(error, { tags: { route: "ask" } });
    return jsonError(API_ERROR.retrievalFailed, 500);
  }

  // With nothing retrieved the model can only say it does not know, so say it
  // here instead: no request, no bill, no room to invent a source.
  if (sources.length === 0) {
    return ndjson([
      { type: "sources", sources },
      { type: "delta", text: NO_MATCH_ANSWER },
    ]);
  }

  const client = createGroqClient({ apiKey: env.GROQ_API_KEY, model: env.GROQ_MODEL });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (payload: unknown) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
      };

      send({ type: "sources", sources });

      const cleaner = createAnswerCleaner();
      let answer = "";
      const sendText = (text: string) => {
        if (text) {
          answer += text;
          send({ type: "delta", text });
        }
      };
      try {
        for (let attempt = 0; ; attempt += 1) {
          let received = false;
          try {
            for await (const delta of client.stream(messages, { signal: request.signal })) {
              received = true;
              sendText(cleaner.push(delta));
            }
            break;
          } catch (error) {
            const delay = retryDelay(error, { received, attempt });
            if (delay === null || request.signal.aborted) {
              throw error;
            }
            await pause(delay, request.signal);
          }
        }
        sendText(cleaner.flush());

        const action = navigateAction(answer, sources);
        if (action) {
          send({ type: "action", action });
        }
      } catch (error) {
        if (request.signal.aborted) {
          controller.close();
          return;
        }
        const isUpstream = error instanceof GroqApiError;
        console.error("Ask streaming failed:", error);
        captureServerException(error, { tags: { route: "ask", stage: "stream" } });
        const isBusy = isUpstream && error.isTransient;
        send({
          type: "error",
          error: isBusy ? "ai_busy" : "ai_failed",
          ...(isBusy && error.retryAfter !== null && { retryAfter: error.retryAfter }),
        });
      }

      controller.close();
    },
  });

  return ndjsonResponse(stream);
}

/** Seconds to wait before the one retry, or `null` when the failure is final. */
function retryDelay(error: unknown, { received, attempt }: { received: boolean; attempt: number }) {
  if (received || attempt > 0 || !(error instanceof GroqApiError) || !error.isTransient) {
    return null;
  }
  const wait = error.retryAfter ?? RETRY_DEFAULT_WAIT_SECONDS;
  return wait <= RETRY_MAX_WAIT_SECONDS ? wait : null;
}

function pause(seconds: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, seconds * 1000);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

/** Sends a fixed set of NDJSON events, for answers that need no model call. */
function ndjson(events: unknown[]): Response {
  const encoder = new TextEncoder();
  const body = events.map((event) => `${JSON.stringify(event)}\n`).join("");
  return ndjsonResponse(encoder.encode(body));
}

function ndjsonResponse(body: BodyInit): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
