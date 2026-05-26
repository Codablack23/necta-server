/* eslint-disable prettier/prettier */
import { UnauthorizedException } from "@nestjs/common";
import { jwtDecode } from "jwt-decode";
import { ResponseProvider } from "src/providers/response.provider";

export interface GoogleUserPayload {
  email: string | undefined;
  firstname: string;
  lastname: string;
  avatar: string | undefined;
}

// Define the absolute raw shape we expect out of a true identity token
interface DecodedGoogleToken {
  iss?: string;
  aud?: string;
  sub?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  exp?: number;
}

export class GoogleAuthService {
  /**
   * Decodes and validates a Google ID Token instantly without making network calls
   * @param idToken Raw token sequence string forwarded from your client frontend app
   */
  public static verifyToken(idToken: string): GoogleUserPayload {
    const targetAudience = process.env.GOOGLE_OAUTH_CLIENT_ID;

    // Explicit structural sanitation checks
    if (!idToken || typeof idToken !== "string") {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
            message:"An empty or non-string token was provided.",
        }),
      );
    }

    try {
      // Decode the raw JWT payload completely locally (zero network overhead, zero latency)
      const payload = jwtDecode<DecodedGoogleToken>(idToken);

      console.log(
        "➡️ Successfully parsed raw identity token payload contents:",
        payload,
      );

      // Verify the token was intended specifically for your client backend system
      if (targetAudience && payload.aud !== targetAudience) {
        console.warn(
          `⚠️ Security Mismatch: Token audience (${payload.aud}) does not match server environment variable (${targetAudience})`,
        );
        throw new Error("Audience target verification mismatch.");
      }

      // Check for structural expiration dates
      const currentUnixTimestamp = Math.floor(Date.now() / 1000);
      if (payload.exp && currentUnixTimestamp > payload.exp) {
        throw new Error("Token has reached its natural expiration threshold.");
      }

      return {
        email: payload.email || "",
        firstname: payload.given_name || "",
        lastname: payload.family_name || "",
        avatar: payload.picture,
      };
    } catch (err: any) {
      console.error(
        "❌ Google local validation route crash details:",
        (err as Error)?.message || err,
      );

      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: `Authentication handling failed: ${(err as Error)?.message || "Invalid JWT structure"}`,
        }),
      );
    }
  }
}

