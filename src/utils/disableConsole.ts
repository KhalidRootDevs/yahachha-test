/**
 * Disables all console methods in production environment
 * This helps prevent console logs from appearing in production builds
 */
export const disableConsoleInProduction = () => {
  if (process.env.NODE_ENV === 'production') {
    const noOp = () => {}

    console.log = noOp
    console.error = noOp
    console.warn = noOp
    console.info = noOp
    console.debug = noOp
    console.trace = noOp
    console.table = noOp
    console.group = noOp
    console.groupEnd = noOp
    console.groupCollapsed = noOp
    console.time = noOp
    console.timeEnd = noOp
    console.timeLog = noOp
    console.count = noOp
    console.countReset = noOp
    console.clear = noOp
    console.dir = noOp
    console.dirxml = noOp
    console.assert = noOp
    console.profile = noOp
    console.profileEnd = noOp
    console.timeStamp = noOp
  }
}
