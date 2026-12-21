import { describe, expect, it, vi } from 'vitest';
import {
  callNvidiaChat,
  DEFAULT_NVIDIA_MODEL,
  extractJsonFromText,
} from '@/lib/nvidia-client';
import { buildComparisonCsv, compareResultSchema } from '@/lib/quote-schema';
import { SAMPLE_COMPARISON_RESULT } from '@/lib/sample-result';
import { validateCompareRequest } from '@/lib/validation';

describe('extractJsonFromText', () => {
  it('strips <think> reasoning blocks and code fences', () => {
    const raw = `<think>Analyzing quotes carefully...</think>\n\`\`\`json\n{"ok": true, "value": 42}\n\`\`\``;
    expect(extractJsonFromText(raw)).toBe('{"ok": true, "value": 42}');
  });

  it('extracts raw JSON object surrounded by prose', () => {
    const raw = 'Aquí tenés el resultado: {"a": 1, "b": 2}. Espero te sirva.';
    expect(extractJsonFromText(raw)).toBe('{"a": 1, "b": 2}');
  });

  it('throws when no JSON object exists', () => {
    expect(() => extractJsonFromText('solo texto sin llaves')).toThrow();
  });
});

describe('callNvidiaChat (mocked, zero real network calls)', () => {
  it('calls NVIDIA NIM chat completions with Nemotron 3.5 Super VL by default', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '{"ok":true}' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await callNvidiaChat({
      apiKey: 'nvapi-test',
      messages: [{ role: 'user', content: 'hola' }],
      fetchFn: mockFetch,
    });

    expect(res.modelUsed).toBe(DEFAULT_NVIDIA_MODEL);
    expect(res.content).toBe('{"ok":true}');
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0]!;
    expect(url).toBe('https://integrate.api.nvidia.com/v1/chat/completions');
    expect((init?.headers as Record<string, string>).Authorization).toBe(
      'Bearer nvapi-test'
    );
  });

  it('retries with fallbackModel when primary model fails with HTTP 400 DEGRADED', async () => {
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: 'DEGRADED function' }), {
          status: 400,
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: '{"fallback":true}' } }],
          }),
          { status: 200 }
        )
      );

    const res = await callNvidiaChat({
      apiKey: 'nvapi-test',
      model: 'nvidia/primary',
      fallbackModel: 'nvidia/backup',
      messages: [{ role: 'user', content: 'test' }],
      fetchFn: mockFetch,
    });

    expect(res.modelUsed).toBe('nvidia/backup');
    expect(res.content).toBe('{"fallback":true}');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('throws clear Spanish error on HTTP 401 without calling fallback', async () => {
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('Unauthorized', { status: 401 }));

    await expect(
      callNvidiaChat({
        apiKey: 'bad-key',
        fallbackModel: 'nvidia/backup',
        messages: [{ role: 'user', content: 'test' }],
        fetchFn: mockFetch,
      })
    ).rejects.toThrow(/HTTP 401/);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

describe('compareResultSchema & CSV export', () => {
  it('validates the built-in sample comparison result', () => {
    const parsed = compareResultSchema.safeParse(SAMPLE_COMPARISON_RESULT);
    expect(parsed.success).toBe(true);
  });

  it('builds UTF-8 BOM semicolon CSV for Excel Argentina', () => {
    const csv = buildComparisonCsv(SAMPLE_COMPARISON_RESULT);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Glifosato (eq. 48% SL)');
    expect(csv).toContain('Cooperativa Agrícola Pampeana');
    expect(csv).toContain(';');
  });

  it('accepts image-only quotes in validateCompareRequest', () => {
    const result = validateCompareRequest({
      quotes: [
        { id: 'A', supplierName: 'A', rawText: '', imageDataUrl: 'data:image/png;base64,abc' },
        { id: 'B', supplierName: 'B', rawText: 'Glifosato USD 4/L' },
      ],
      exchangeRate: 1180,
      monthlyInterestRate: 3.5,
    });
    expect(result.ok).toBe(true);
  });
});
