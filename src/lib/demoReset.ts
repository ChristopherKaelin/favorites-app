// Lets UserFavorites wait for the demo reset that SignIn starts.
// Resolves to an error message, or null if there's nothing to report.
let pending: Promise<string | null> = Promise.resolve(null)

// Call BEFORE signing in. Returns the function that marks the reset finished.
export function beginDemoReset() {
  let finish!: (errorMessage: string | null) => void
  pending = new Promise((resolve) => {
    finish = resolve
  })
  return finish
}

export function waitForDemoReset() {
  return pending
}
