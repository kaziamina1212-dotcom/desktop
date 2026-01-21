import { TerminalOutput, TerminalOutputCallback } from '.'
import { pushTerminalChunk } from './push-terminal-chunk'

export const createMultiOperationTerminalOutputCallback = (
  actualCallback: TerminalOutputCallback
): TerminalOutputCallback => {
  const chunks: string[] = []
  const capacity = 256 * 1024

  let subscribed = false

  // Called by each Git operation when terminal output is available
  const onTerminalOutputAvailable: TerminalOutputCallback = subscribe => {
    // Eagerly subscribe so that we can start buffering terminal output
    // in case someone subscribes to us in the future. We'll never unsubscribe
    subscribe(chunk => {
      if (Array.isArray(chunk)) {
        for (const c of chunk) {
          pushTerminalChunk(chunks, capacity, c)
          subscribers.forEach(cb => cb(c))
        }
      } else {
        pushTerminalChunk(chunks, capacity, chunk)
        subscribers.forEach(cb => cb(chunk))
      }
    })
  }

  return onTerminalOutputAvailable
}
