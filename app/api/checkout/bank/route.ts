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

    // Process Bank checkout
    const result = await (token as any).bankCheckout({
      amount: body.amount,
      currencyCode: "TZS",
      merchantAccountNumber: body.merchantAccountNumber,
      merchantMobileNumber: body.accountNumber,
      otp: body.otp,
      provider: body.provider,
      referenceId: body.referenceId,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Bank Checkout Error:", error);
    return NextResponse.json(
      { success: false, message: "Payment processing failed" },
      { status: 500 }
    );
  }
}
