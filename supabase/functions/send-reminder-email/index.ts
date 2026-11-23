// ZestFlow OS Phase 3: Real Automated Invoice Reminder & Receipt Edge Function (Resend Free Tier - ₹0/month)
// Deploy: supabase functions deploy send-reminder-email
// Secret: supabase secrets set RESEND_API_KEY=re_xxxxxxxxx

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized: missing bearer token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const fromEmail = Deno.env.get("ZESTFLOW_FROM_EMAIL") || "ZestFlow Billing <onboarding@resend.dev>";
    const body = await req.json();

    const toEmail = String(body.to || "").trim();
    const subject = String(body.subject || "Payment Reminder from ZestFlow OS").trim();
    const messageText = String(body.text || "").trim();
    const invoiceNumber = String(body.invoiceNumber || "INV").trim();
    const businessName = String(body.businessName || "ZestFlow OS").trim();
    const tone = String(body.tone || "polite").trim();

    if (!toEmail || !toEmail.includes("@")) {
      return new Response(JSON.stringify({ error: "Valid recipient email is required" }), {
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

    const htmlBody = `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px">
        <div style="font-size:12px;font-weight:700;color:#ea580c;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px">${businessName} · Automated Billing</div>
        <h2 style="margin:0 0 12px;color:#0f172a;font-size:20px">${subject}</h2>
        <div style="font-size:14px;line-height:1.65;color:#334155;white-space:pre-line">${messageText}</div>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0" />
        <div style="font-size:11px;color:#64748b">Dispatched securely via ZestFlow OS · Invoice Ref: ${invoiceNumber} · Tone: ${tone.toUpperCase()}</div>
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
