import { NextResponse } from "next/server"
import { rateLimit, badRequest, tooManyRequests, serverError, verifyOrigin } from "@/lib/security"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import {
  cleanChatContent,
  detectEmail,
  detectPhone,
  ensureChatLead,
  getChatSession,
  insertChatMessage,
  notifyOwner,
  touchChatSession,
  upsertChatSession,
} from "@/lib/chat"
import { detectIntent, generateChatReply, type ChatAiMessage } from "@/lib/chat-ai"
import { notifyChatEmail } from "@/lib/email"

export const dynamic = "force-dynamic"
// The live model can take a few seconds; allow room before the platform times out.
export const maxDuration = 30

export async function POST(request: Request) {
  try {
    if (!verifyOrigin(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!rateLimit(`chat:${ip}`, 20, 60_000)) {
      return tooManyRequests()
    }

    const body = await request.json()
    const { messages, session_id, visitor_name, visitor_email, visitor_phone, page } = body

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
      return badRequest("Invalid messages")
    }

    const sb = getSupabaseAdmin()

    const sessionId = cleanChatContent(session_id) || "anonym-" + Math.random().toString(36).slice(2, 12)
    const cleanPage = cleanChatContent(page)

    const userMessages = messages.filter((m: { role?: string }) => m?.role === "user")
    const lastUserContent =
      userMessages.length > 0 ? cleanChatContent(userMessages[userMessages.length - 1]?.content) : ""
    if (!lastUserContent) return badRequest("Empty message")

    // Identity: prefer explicit fields; fall back to contact details mentioned in the message.
    const detectedEmail = detectEmail(lastUserContent)
    const detectedPhone = detectPhone(lastUserContent)
    const visitorEmail = cleanChatContent(visitor_email).toLowerCase() || detectedEmail
    const visitorPhone = cleanChatContent(visitor_phone) || detectedPhone
    const visitorName = cleanChatContent(visitor_name) || (visitorEmail ? visitorEmail.split("@")[0] : "")

    // A human takeover (ai_active = false) always wins over the assistant.
    const existingSession = await getChatSession(sb, sessionId).catch(() => null)
    const isFirstMessage = !existingSession
    const aiActive = existingSession?.ai_active !== false

    await upsertChatSession(sb, {
      session_id: sessionId,
      visitor_name: visitorName,
      visitor_email: visitorEmail,
      page: cleanPage,
    })

    const userMsg = await insertChatMessage(sb, sessionId, "user", lastUserContent)
    const firstNewId = Number(userMsg?.id) || 0
    await touchChatSession(sb, sessionId)

    const intent = detectIntent(lastUserContent)

    let replyContent: string | null = null
    let handoff = intent.wantsHuman

    if (aiActive) {
      const history: ChatAiMessage[] = messages
        .filter(
          (message: { role?: string; content?: string }) =>
            message && typeof message.content === "string" && message.content.trim()
        )
        .slice(-14)
        .map((message: { role?: string; content: string }) => ({
          role: message.role === "user" ? ("user" as const) : ("assistant" as const),
          content: cleanChatContent(message.content),
        }))

      const reply = await generateChatReply({ messages: history, page: cleanPage })
      replyContent = reply.content
      handoff = handoff || reply.handoff
      try {
        await insertChatMessage(sb, sessionId, "assistant", replyContent)
      } catch {
        // The reply is still returned to the visitor even if persistence fails.
      }
    }

    // Alert the team only for a new conversation, a human request, contact details or high intent.
    const shouldNotify = isFirstMessage || intent.wantsHuman || intent.highIntent || intent.hasContact
    if (shouldNotify) {
      await notifyOwner(sb, sessionId, visitorName, lastUserContent)
      await notifyChatEmail({
        name: visitorName,
        email: visitorEmail,
        message: lastUserContent,
        page: cleanPage,
      })
    }

    if (visitorName || visitorEmail || visitorPhone || intent.hasContact) {
      await ensureChatLead(sb, {
        session_id: sessionId,
        name: visitorName,
        email: visitorEmail,
        phone: visitorPhone,
        page: cleanPage,
        message: lastUserContent,
      })
    }

    return NextResponse.json({
      content: replyContent,
      takenOver: !aiActive,
      handoff,
      first_new_id: firstNewId,
      notified: shouldNotify,
    })
  } catch {
    return serverError()
  }
}
