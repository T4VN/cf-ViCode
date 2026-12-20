export interface BroadcastOptions {
  exclude?: WebSocket;
  tag?: string;
}

export function broadcastToHibernatedSockets(
  state: Pick<DurableObjectState, "getWebSockets">,
  payload: string | ArrayBuffer,
  options: BroadcastOptions = {},
): number {
  const sockets = state.getWebSockets(options.tag);
  let sent = 0;

  for (const ws of sockets) {
    if (options.exclude && ws === options.exclude) {
      continue;
    }
    try {
      ws.send(payload);
      sent++;
    } catch {
      // Socket may already be closing or closed; ignore and continue.
    }
  }

  return sent;
}

/**
 * Reference Durable Object base pattern using WebSocket Hibernation API.
 * Avoids top-level `cloudflare:workers` imports so unit tests can import this
 * module in Node.js while remaining 100% compatible with `workerd`.
 */
export class RealtimeRoomBase implements DurableObject {
  protected readonly ctx: DurableObjectState;

  constructor(ctx: DurableObjectState) {
    this.ctx = ctx;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("Expected Upgrade: websocket", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    const url = new URL(request.url);
    const tag = url.searchParams.get("tag");
    this.ctx.acceptWebSocket(server, tag ? [tag] : []);

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    broadcastToHibernatedSockets(this.ctx, message, { exclude: ws });
  }

  async webSocketClose(
    ws: WebSocket,
    code: number,
    reason: string,
    _wasClean: boolean,
  ): Promise<void> {
    try {
      ws.close(code, reason);
    } catch {
      // Already closed.
    }
  }
}
