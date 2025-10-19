import { NextRequest, NextResponse } from "next/server";
import azampay from "azampay";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Get Azampay token
    const token = await azampay.getToken({
      appName: process.env.AZAMPAY_APP_NAME!,
      clientId: process.env.AZAMPAY_CLIENT_ID!,
      clientSecret: process.env.AZAMPAY_CLIENT_SECRET!,
      apiKey: process.env.AZAMPAY_API_KEY!,
      env: (process.env.AZAMPAY_ENV as "SANDBOX" | "LIVE") || "SANDBOX",
    });

    if (!token.success) {
      return NextResponse.json(
        { success: false, message: "Failed to authenticate" },
        { status: 401 }
      );
    }

    // Get the base URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    // Prepare post checkout payload
    const payload = {
      appName: process.env.AZAMPAY_APP_NAME!,
      clientId: process.env.AZAMPAY_CLIENT_ID!,
      vendorId: process.env.AZAMPAY_VENDOR_ID!,
      language: body.language || "en",
      currency: body.currency || "TZS",
      externalId: body.externalId,
      requestOrigin: baseUrl,
      redirectFailURL: `${baseUrl}/checkout/failed`,
      redirectSuccessURL: `${baseUrl}/checkout/success`,
      vendorName: body.vendorName,
      amount: body.amount,
      cart: body.cart,
    };

    // Process post checkout
    if (!token.postCheckout) {
      return NextResponse.json(
        { success: false, message: "Checkout method not available" },
        { status: 500 }
      );
    }
    const result = await token.postCheckout(payload);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Post Checkout Error:", error);
    return NextResponse.json(
      { success: false, message: "Checkout initiation failed" },
      { status: 500 }
    );
  }
}
