/* eslint-disable prettier/prettier */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import { ResponseProvider } from 'src/providers/response.provider';


@Injectable()
export class GoogleAuthService {
    private client: OAuth2Client;

    constructor() {
        this.client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    }

    async verifyGoogleToken(token: string) {
        try {
            const ticket = await this.client.verifyIdToken({
                idToken: token,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
            return ticket.getPayload();
        } catch (e) {
            throw new UnauthorizedException(ResponseProvider.getFailedResponse({
                message:(e as Error)?.message ?? "An error occured could not confirm google auth token"
            }));
        }
    }

}
