import ChatRoom from "@/components/ChatRoom";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-setec-light px-3 py-1 text-xs font-semibold text-setec-dark">
          SETEC INSTITUTE · WebSocket Demo
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">
          Real-Time Chat over WebSocket
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Next.js (STOMP client) &nbsp;⇄&nbsp; Spring Boot (STOMP over WebSocket)
        </p>
      </div>
      <ChatRoom />
    </main>
  );
}
