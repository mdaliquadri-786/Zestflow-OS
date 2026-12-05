// ZestFlow OS Phase 3: Real Automated Invoice Reminder & Receipt Edge Function (Resend Free Tier - ₹0/month)
// Deploy: supabase functions deploy send-reminder-email
// Secret: supabase secrets set RESEND_API_KEY=re_xxxxxxxxx

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const ALLOWED_TONES = new Set(["polite", "firm", "urgent", "receipt", "custom"]);

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const configuredOrigin = Deno.env.get("ZESTFLOW_ALLOWED_ORIGIN") || "";
  const isAllowed =
    origin === "https://zestflow-seven.vercel.app" ||
    (configuredOrigin !== "" && origin === configuredOrigin) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);

  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : "https://zestflow-seven.vercel.app",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function escapeHtml(raw: string): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized: missing bearer token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.slice(7).trim();
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "";
    if (!supabaseUrl || !supabaseAnonKey) {
      return new Response(JSON.stringify({ ok: false, error: "Server auth verification configuration missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "apikey": supabaseAnonKey,
      },
    });
    if (!userRes.ok) {
      return new Response(JSON.stringify({ error: "Unauthorized: invalid or expired session token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const authUser = await userRes.json();
    if (!authUser || !authUser.id) {
      return new Response(JSON.stringify({ error: "Unauthorized: user identity could not be verified" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const fromEmail = Deno.env.get("ZESTFLOW_FROM_EMAIL") || "ZestFlow Billing <onboarding@resend.dev>";
    const body = await req.json();

    const toEmail = String(body.to || "").trim();
    const subject = String(body.subject || "Payment Reminder from ZestFlow OS").trim().slice(0, 200);
    const messageText = String(body.text || "").trim().slice(0, 8000);
    const invoiceNumber = String(body.invoiceNumber || "INV").trim().slice(0, 40);
    const businessName = String(body.businessName || "ZestFlow OS").trim().slice(0, 120);
    const rawTone = String(body.tone || "polite").trim().toLowerCase();
    const tone = ALLOWED_TONES.has(rawTone) ? rawTone : "polite";

    if (!toEmail || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(toEmail)) {
      return new Response(JSON.stringify({ error: "Valid recipient email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!messageText) {
      return new Response(JSON.stringify({ error: "Reminder message body cannot be empty" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!resendKey) {
      return new Response(JSON.stringify({
        ok: false,
        needsConfig: true,
        error: "RESEND_API_KEY secret is not configured yet in Supabase Edge Function secrets.",
      }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const safeBusinessName = escapeHtml(businessName);
    const safeSubject = escapeHtml(subject);
    const safeMessageHtml = escapeHtml(messageText);
    const safeInvoiceNumber = escapeHtml(invoiceNumber);
    const safeTone = escapeHtml(tone.toUpperCase());

    const htmlBody = `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px">
        <div style="font-size:12px;font-weight:700;color:#ea580c;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px">${safeBusinessName} · Automated Billing</div>
        <h2 style="margin:0 0 12px;color:#0f172a;font-size:20px">${safeSubject}</h2>
        <div style="font-size:14px;line-height:1.65;color:#334155;white-space:pre-line">${safeMessageHtml}</div>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0" />
        <div style="font-size:11px;color:#64748b">Dispatched securely via ZestFlow OS · Invoice Ref: ${safeInvoiceNumber} · Tone: ${safeTone}</div>
      </div>
    `;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text: messageText,
        html: htmlBody,
      }),
    });

    const resendData = await resendRes.json();
    if (!resendRes.ok) {
      return new Response(JSON.stringify({ ok: false, error: resendData.message || "Resend API rejected dispatch", details: resendData }), {
        status: resendRes.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      ok: true,
      id: resendData.id || null,
      provider: "resend",
      invoiceNumber,
      to: toEmail,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
