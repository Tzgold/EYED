import { createExtensionRuntime } from './runtime'
import { startPage } from './start'

void startPage(createExtensionRuntime()).catch(() => {
  // A page that blocks extension APIs must not surface an uncaught error.
})
