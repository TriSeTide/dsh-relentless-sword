import { clientBundle } from './build/packages/client/tsdown.client.ts'

// Host code runs from source. Reuse the vendored browser factory/CSS preset
// with source inputs, building only this plugin rather than emitting DSH types.
// The preset and its dependencies live under ./build so `pnpm run bundle`
// works in this standalone checkout with no reference to the vendored harness.
export default clientBundle(import.meta.dirname, [])({})
  .filter(config => config.name === '@trisetide/relentless-sword/client')
