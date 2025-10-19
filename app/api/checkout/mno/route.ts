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
    // console.log({ token });

    if (!token.success || !token.mnoCheckout) {
      return NextResponse.json(
        { success: false, message: "Failed to authenticate" },
        { status: 401 }
      );
    }

    // Process MNO checkout

    const result = await token.mnoCheckout({
      amount: body.amount,

      currency: "TZS",
      accountNumber: body.accountNumber,
      provider: body.provider,
      externalId: body.externalId,
    });
    console.log({ result });

    return NextResponse.json(result);
  } catch (error) {
    console.error("MNO Checkout Error:", error);
    return NextResponse.json(
      { success: false, message: "Payment processing failed" },
      { status: 500 }
    );
  }
}
