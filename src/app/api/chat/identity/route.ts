import { NextRequest, NextResponse } from "next/server"
import { rateLimit, tooManyRequests, badRequest, serverError, sanitizeString, verifyOrigin } from "@/lib/security"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import {
  cleanChatContent,
  detectEmail,
  detectPhone,
  ensureChatLead,
  insertChatMessage,
  notifyOwner,
  touchChatSession,
  upsertChatSession,
} from "@/lib/chat"
import { identifyVisitor } from "@/lib/leads/create"
import { COMPANY } from "@/lib/constants"
import { notifyChatEmail } from "@/lib/email"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!verifyOrigin(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!rateLimit(`chat-identity:${ip}`, 20, 60_000)) {
      return tooManyRequests()
    }

    const body = await request.json()
    const sessionId = sanitizeString(body.session_id, 100)
    const name = cleanChatContent(body.name)
    const contact = cleanChatContent(body.contact)
    const email = detectEmail(cleanChatContent(body.email)) || detectEmail(contact)
    const phone = detectPhone(cleanChatContent(body.phone)) || detectPhone(contact)
    const dates = cleanChatContent(body.dates)
    const travellers = cleanChatContent(body.travellers)
    const page = cleanChatContent(body.page)
    const note = cleanChatContent(body.message)

    if (!sessionId) return badRequest("session_id required")
    if (!email && !phone) return badRequest("A valid email or phone is required")

    const sb = getSupabaseAdmin()

    await upsertChatSession(sb, {
      session_id: sessionId,
      visitor_name: name,
      visitor_email: email,
      page,
    })

    const details = [
      name && `Name: ${name}`,
      email && `Email: ${email}`,
      phone && `WhatsApp/phone: ${phone}`,
      dates && `Travel dates: ${dates}`,
      travellers && `Travellers: ${travellers}`,
    ]
      .filter(Boolean)
      .join(" · ")

    const userContent = note || `Quote request — ${details || "new enquiry from chat"}`
    const firstName = name.split(/\s+/).filter(Boolean)[0]
    const followUp = phone
      ? `A Nairobi specialist will WhatsApp you on ${phone} within 24 hours.`
      : email
        ? `A Nairobi specialist will email ${email} within 24 hours.`
        : `A Nairobi specialist will follow up within 24 hours.`
    const content = `Asante${firstName ? `, ${firstName}` : ""}! Your request is with our Nairobi team. ${followUp} For a faster reply, tap the WhatsApp button below or call ${COMPANY.phone}.`

    const userMsg = await insertChatMessage(sb, sessionId, "user", userContent)
    const assistantMsg = await insertChatMessage(sb, sessionId, "assistant", content)
    await touchChatSession(sb, sessionId)

    await ensureChatLead(sb, {
      session_id: sessionId,
      name,
      email,
      phone,
      page,
      message: details || userContent,
      dates,
      travellers,
    })

    if (email) {
      await identifyVisitor(sb, sessionId, email)
    }

    // A quote request is a high-value event — always alert the team.
    await notifyOwner(sb, sessionId, name, details || userContent)
    await notifyChatEmail({
      name,
      email: email || phone,
      message: details || userContent,
      page,
    })

    return NextResponse.json({
      ok: true,
      user_message_id: Number(userMsg?.id) || 0,
      assistant_message_id: Number(assistantMsg?.id) || 0,
      content,
    })
  } catch {
    return serverError()
  }
}
