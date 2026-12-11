export const dynamic = "force-dynamic";

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection event
      controller.enqueue(
        encoder.encode(`event: connected\ndata: ${JSON.stringify({ status: "ok", timestamp: new Date().toISOString() })}\n\n`)
      );

      // Periodically push heartbeat/telemetry events
      const interval = setInterval(() => {
        try {
          const telemetryUpdate = {
            type: "telemetry",
            timestamp: new Date().toISOString(),
            rover: {
              latitude: 37.7749 + (Math.random() - 0.5) * 0.0002,
              longitude: -122.4194 + (Math.random() - 0.5) * 0.0002,
              battery: 82,
              heading: 140,
            },
          };
          controller.enqueue(encoder.encode(`event: update\ndata: ${JSON.stringify(telemetryUpdate)}\n\n`));
        } catch {
          clearInterval(interval);
        }
      }, 5000);

      // Clean up on disconnect
      return () => {
        clearInterval(interval);
      };
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
