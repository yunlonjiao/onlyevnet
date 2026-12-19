// Prepare static image attributes once for both base and scheduled pages.
export function preparePage(source) {
  let imgNo = 0;
  return source.replace(/<img\b(?![^>]*\b(?:loading|decoding)=)/gi,
    tag => ++imgNo === 1 ? tag : tag + ' loading="lazy" decoding="async"');
}

const bodyEnd = new TextEncoder().encode('</body>');

// Match the same first closing tag as the original renderer, even across R2 chunks.
export function insertWidgets(stream, widgets) {
  const reader = stream.getReader();
  const injection = new TextEncoder().encode(widgets);
  let pending = new Uint8Array(0);
  let inserted = false;

  return new ReadableStream({
    async pull(controller) {
      readChunk: while (true) {
        const {done, value} = await reader.read();
        if (done) {
          if (pending.length) controller.enqueue(pending);
          if (!inserted) controller.enqueue(injection);
          controller.close();
          return;
        }
        if (!value.length) continue;
        if (inserted) {
          controller.enqueue(value);
          return;
        }
        let bytes = value;
        if (pending.length) {
          bytes = new Uint8Array(pending.length + value.length);
          bytes.set(pending);
          bytes.set(value, pending.length);
          pending = new Uint8Array(0);
        }
        for (let i = bytes.indexOf(bodyEnd[0]); i !== -1; i = bytes.indexOf(bodyEnd[0], i + 1)) {
          let matched = 1;
          while (matched < bodyEnd.length && bytes[i + matched] === bodyEnd[matched]) matched++;
          if (matched === bodyEnd.length) {
            if (i) controller.enqueue(bytes.subarray(0, i));
            controller.enqueue(injection);
            controller.enqueue(bytes.subarray(i));
            inserted = true;
            return;
          }
          if (i + matched === bytes.length) {
            if (i) controller.enqueue(bytes.subarray(0, i));
            pending = bytes.slice(i);
            if (!i) continue readChunk;
            return;
          }
        }
        controller.enqueue(bytes);
        return;
      }
    },
    cancel(reason) { return reader.cancel(reason); }
  });
}
