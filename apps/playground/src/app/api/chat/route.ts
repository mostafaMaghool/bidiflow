import { createUIMessageStream, createUIMessageStreamResponse } from 'ai';

/**
 * Synthetic streaming reply for the `useChat` example at `/ai-sdk`.
 *
 * No model provider or API key is required: the route streams fixed Arabic
 * chunks (inline code, a URL, a version number, and a Markdown table) so the
 * BiDi rendering can be checked while tokens are still arriving.
 *
 * To use a real model instead, replace the body of `POST` with the AI SDK's
 * `streamText(...)` and return `result.toUIMessageStreamResponse()`; the
 * client in `../../ai-sdk/page.tsx` does not need to change.
 */
const REPLY_CHUNKS = [
  'أهلًا بك! لتثبيت الحزمة نفّذ الأمر ',
  '`npm install @bidiflow/core @bidiflow/react`',
  ' ثم راجع التوثيق على https://example.com/ar/docs.',
  '\n\nيعمل الإصدار v0.2.0 مع مسار `POST /api/chat`، ويظل ترتيب الكود والرابط وأرقام الإصدار صحيحًا أثناء وصول النص تدريجيًا.',
  '\n\n| الحزمة | الاستخدام |\n| --- | --- |\n| @bidiflow/core | تطبيع النص المتدفق |\n| @bidiflow/react | عرض Markdown آمن الاتجاه |',
];

const CHUNK_DELAY_MS = 150;

export function POST() {
  return createUIMessageStreamResponse({
    stream: createUIMessageStream({
      async execute({ writer }) {
        writer.write({ type: 'start' });
        writer.write({ type: 'text-start', id: 'reply' });
        for (const delta of REPLY_CHUNKS) {
          writer.write({ type: 'text-delta', id: 'reply', delta });
          await new Promise((resolve) => setTimeout(resolve, CHUNK_DELAY_MS));
        }
        writer.write({ type: 'text-end', id: 'reply' });
        writer.write({ type: 'finish' });
      },
    }),
  });
}
