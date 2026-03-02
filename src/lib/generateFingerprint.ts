export function generateFingerprint(length = 32) {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lower = 'abcdefghijklmnopqrstuvwxyz'
  const digits = Array.from({ length: 100 }, (_, i) => (i + 1).toString())

  let fingerprint = ''

  while (fingerprint.length < length) {
    const type = Math.floor(Math.random() * 3)

    if (type === 0) {
      // Uppercase letter
      fingerprint += upper[Math.floor(Math.random() * upper.length)]
    } else if (type === 1) {
      // Lowercase letter
      fingerprint += lower[Math.floor(Math.random() * lower.length)]
    } else {
      // Number from 1 to 100
      const number = digits[Math.floor(Math.random() * digits.length)]
      fingerprint += number
    }
  }

  // If the string goes over the desired length, trim it
  return fingerprint.slice(0, length)
}

// // Example usage:
