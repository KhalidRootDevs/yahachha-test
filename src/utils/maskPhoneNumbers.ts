/**
 * Masks Nepali phone numbers in text by replacing digits with asterisks
 * Supports formats like:
 * - 98-0000-0007
 * - 9865623232
 * - 97-1234-5678
 * - 98*1234*5678
 * - 98 123 456 78
 * - 98dot123.45678
 * - 98 656 56 5262 2
 * - 98**123**456**78 (multiple separators)
 * - 98dotdot123.45678 (multiple dots)
 * - 98---123---456---78 (multiple dashes)
 * - 98////123////4567 (multiple slashes)
 *
 * @param text - The text to process
 * @returns Text with Nepali phone numbers masked
 */
export function maskNepaliPhoneNumbers(text: string): string {
  if (!text) return text

  // More flexible regex pattern to match Nepali phone numbers
  // Matches numbers starting with 98 or 97, followed by any combination of digits and separators
  // This pattern handles multiple consecutive separators like **, dotdot, ---, /////
  const nepaliPhoneRegex = /(?:98|97)(?:[0-9\s\-\/\*\.]+|dot+)*[0-9]/g

  return text.replace(nepaliPhoneRegex, match => {
    // Count digits in the match (excluding separators)
    const totalDigitCount = (match.match(/\d/g) || []).length

    // Only mask if the number has 10 or more digits
    if (totalDigitCount >= 10) {
      // Replace only the first 10 digits with asterisks, keep separators as they are
      let maskedDigitCount = 0
      return match.replace(/\d/g, digit => {
        if (maskedDigitCount < 10) {
          maskedDigitCount++
          return '*'
        }
        return digit
      })
    }

    // Return original match if it doesn't have at least 10 digits
    return match
  })
}
