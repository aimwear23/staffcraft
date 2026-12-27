// A stand-in for the model, on this computer only. `answer(request)` decides each step, so the real Claude Code can
// be driven with no account and no cost, and every request is kept so a test can see what the model was told.
import http from 'node:http';

const textOf = (c) => (typeof c === 'string' ? c : (c || []).map((b) => (b.type === 'text' ? b.text : b.type === 'tool_result' ? textOf(b.content) : '')).join('\n'));

export async function startModel(answer) {
  const requests = [];
  let count = 0;
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (d) => { raw += d; });
    req.on('end', () => {
      if (!/\/messages(\?|$)/.test(req.url)) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{"input_tokens":1}'); return; }
      const body = JSON.parse(raw);
      const r = { raw, system: textOf(body.system), text: body.messages.map((m) => textOf(m.content)).join('\n'), tools: (body.tools || []).map((t) => t.name), turn: body.messages.filter((m) => m.role === 'assistant').length };
      requests.push(r);
      const step = (r.tools.length && answer(r)) || { say: 'ok' };
      const id = ++count;
      const block = step.tool ? { type: 'tool_use', id: `toolu_${Date.now()}${id}`, name: step.tool, input: {} } : { type: 'text', text: '' };
      const message = { id: `msg_${id}`, type: 'message', role: 'assistant', model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } };
      const stop = step.tool ? 'tool_use' : 'end_turn';
      if (!body.stream) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ...message, content: [step.tool ? { ...block, input: step.input } : { type: 'text', text: step.say }], stop_reason: stop }));
        return;
      }
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
      send('message_start', { message });
      send('content_block_start', { index: 0, content_block: block });
      send('content_block_delta', { index: 0, delta: step.tool ? { type: 'input_json_delta', partial_json: JSON.stringify(step.input) } : { type: 'text_delta', text: step.say } });
      send('content_block_stop', { index: 0 });
      send('message_delta', { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 1 } });
      send('message_stop', {});
      res.end();
    });
  });
  await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); });
  return { url: `http://127.0.0.1:${server.address().port}`, requests, stop: () => { server.closeAllConnections(); server.close(); } };
}
