export declare const normalizeHostname: (host: string) => string;
export declare const isLocalLoopbackHost: (host: string) => boolean;
/** MagicDNS or fd7a:115c:a1e0::/48 identifies Tailscale; shared 100.64.0.0/10 addresses alone do not. */
export declare const isTailnetHost: (host: string) => boolean;
export declare const isSharedAddressSpaceHost: (host: string) => boolean;
export declare const isPrivateNetworkHost: (host: string) => boolean;
export declare const isPublicFaviconHost: (host: string) => boolean;
export declare const isWildcardHost: (host: string | undefined) => boolean;
/** An unset, loopback, or wildcard bind host shares the port that `localhost` clients reach. */
export declare const listensOnLoopback: (host: string | undefined) => boolean;
export declare const formatHostForUrl: (host: string) => string;
