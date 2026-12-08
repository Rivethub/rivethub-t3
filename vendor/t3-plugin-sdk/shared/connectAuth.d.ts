export declare const DEFAULT_HOSTED_APP_URL = "https://app.t3.codes";
export declare const CONNECT_OAUTH_SCOPES: readonly ["openid", "profile", "email", "offline_access"];
export interface ConnectAuthorizeRequest {
    readonly state: string;
    readonly challenge: string;
    readonly loopbackPort: number;
}
/** Route through /connect because Clerk's signed-out redirect can lose OAuth query parameters. */
export declare function buildConnectAuthorizeRequestUrl(input: {
    readonly hostedAppUrl: string;
    readonly state: string;
    readonly challenge: string;
    readonly loopbackPort: number;
}): string;
export declare function readConnectAuthorizeRequest(url: URL): ConnectAuthorizeRequest | null;
/** Must match the loopback redirect URI registered on the Clerk CLI OAuth app. */
export declare function connectLoopbackRedirectUri(port: number): string;
export declare function buildConnectClerkAuthorizeUrl(input: {
    readonly authorizationEndpoint: string;
    readonly clientId: string;
    readonly redirectUri: string;
    readonly scopes: ReadonlyArray<string>;
    readonly state: string;
    readonly challenge: string;
}): string;
