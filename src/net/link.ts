/**
 * Transport abstraction. The game talks to a Link: the browser wraps a WebSocket, the
 * server wraps a ws socket, and tests use LinkPair, an in-memory, ordered (TCP-like)
 * connection with simulated one-way latency and jitter on a virtual clock.
 */
export interface Link {
  send(data: string | Uint8Array): void;
  close(): void;
  onMessage: ((data: string | Uint8Array) => void) | null;
  onClose: (() => void) | null;
  readonly open: boolean;
}

interface Packet {
  at: number;
  data: string | Uint8Array;
}

/** One direction of a simulated connection. */
class Pipe {
  readonly queue: Packet[] = [];
  last = 0;
}

/**
 * Two connected Links with simulated latency. Delivery is in order (a later packet
 * never arrives before an earlier one, as on TCP / WebSocket): jitter delays a packet
 * and everything behind it. Call pump(now) to deliver what is due.
 */
export class LinkPair {
  readonly a: Link;
  readonly b: Link;
  private readonly ab = new Pipe();
  private readonly ba = new Pipe();
  private now = 0;
  bytesAB = 0;
  bytesBA = 0;

  constructor(
    /** One-way delay in ms (100 ms of simulated latency = 50 each way, see oneWay()). */
    public delayMs: number,
    public jitterMs = 0,
    private readonly random: () => number = Math.random,
  ) {
    const make = (out: Pipe, count: (n: number) => void): Link => {
      const link: Link = {
        open: true,
        onMessage: null,
        onClose: null,
        send: (data) => {
          if (!link.open) return;
          count(typeof data === 'string' ? data.length : data.byteLength);
          const at = Math.max(out.last, this.now + this.delayMs + this.random() * this.jitterMs);
          out.last = at;
          // Copy binary payloads: senders reuse their buffers.
          out.queue.push({ at, data: typeof data === 'string' ? data : data.slice() });
        },
        close: () => {
          (link as { open: boolean }).open = false;
        },
      };
      return link;
    };
    this.a = make(this.ab, (n) => (this.bytesAB += n));
    this.b = make(this.ba, (n) => (this.bytesBA += n));
  }

  /** Deliver every packet due by `now` (ms). */
  pump(now: number): void {
    this.now = now;
    this.flush(this.ab, this.b);
    this.flush(this.ba, this.a);
    if (!this.a.open && this.b.open) {
      (this.b as { open: boolean }).open = false;
      this.b.onClose?.();
    } else if (!this.b.open && this.a.open) {
      (this.a as { open: boolean }).open = false;
      this.a.onClose?.();
    }
  }

  private flush(p: Pipe, to: Link): void {
    let i = 0;
    while (i < p.queue.length && p.queue[i]!.at <= this.now) i++;
    if (!i) return;
    const due = p.queue.splice(0, i);
    for (const pk of due) to.onMessage?.(pk.data);
  }
}
