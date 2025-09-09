/* eslint-disable no-console */
const isDevMode = process.env.NODE_ENV === 'development';

const devConsole = {
  /**
   * Logs messages to the console, but only in development mode.
   * @param {...unknown} args - Arguments to be logged to the console.
   */
  log: (...args: unknown[]): void => {
    if (isDevMode) console.log(...args);
  },

  /**
   * Logs an error message to the console.
   * @param {...unknown} args - Arguments to be logged as an error.
   */
  error: (...args: unknown[]): void => {
    console.error(...args);
  },

  /**
   * Logs a warning message to the console.
   * @param {...unknown} args - Arguments to be logged as a warning.
   */
  warn: (...args: unknown[]): void => {
    console.warn(...args);
  },

  /**
   * Logs an informational message to the console, but only in development mode.
   * @param {...unknown} args - Arguments to be logged as information.
   * @returns {void}
   */
  info: (...args: unknown[]): void => {
    if (isDevMode) console.info(...args);
  },

  /**
   * Logs a debug message to the console, but only in development mode.
   * @param {...unknown} args - Arguments to be logged as a debug message.
   */
  debug: (...args: unknown[]): void => {
    if (isDevMode) console.debug(...args);
  },

  /**
   * Asserts that a condition is true. Logs an error message if the condition is false.
   * @param {boolean} condition - The condition to test.
   * @param {string} [message] - The error message to log if the condition is false.
   * @param {...unknown} args - Additional arguments to be logged.
   */
  assert: (condition: boolean, message?: string, ...args: unknown[]): void => {
    if (isDevMode) console.assert(condition, message, ...args);
  },

  /**
   * Clears the console.
   */
  clear: (): void => {
    if (isDevMode) console.clear();
  },

  /**
   * Logs the number of times that `count` has been called with the given label.
   * @param {string} [label] - The label for the counter.
   */
  count: (label?: string): void => {
    if (isDevMode) console.count(label);
  },

  /**
   * Starts a timer with the specified label.
   * @param {string} [label] - The label for the timer.
   */
  time: (label?: string): void => {
    if (isDevMode) console.time(label);
  },

  /**
   * Stops the timer with the specified label and logs the elapsed time.
   * @param {string} [label] - The label for the timer to stop.
   */
  timeEnd: (label?: string): void => {
    if (isDevMode) console.timeEnd(label);
  },

  /**
   * Logs a stack trace to the console, but only in development mode.
   * @param {...unknown} args - Arguments to be included in the stack trace.
   */
  trace: (...args: unknown[]): void => {
    if (isDevMode) console.trace(...args);
  },

  /**
   * Logs tabular data to the console as a table, but only in development mode.
   * @param {unknown} tabularData - The data to display as a table.
   * @param {string[]} [properties] - An array of properties to include in the table.
   */
  table: (tabularData: unknown, properties?: string[]): void => {
    if (isDevMode) console.table(tabularData, properties);
  },

  /**
   * Creates a new inline group in the console, but only in development mode.
   * @param {string} [label] - The label for the group.
   */
  group: (label?: string): void => {
    if (isDevMode) console.group(label);
  },

  /**
   * Creates a new collapsed inline group in the console, but only in development mode.
   * @param {string} [label] - The label for the collapsed group.
   */
  groupCollapsed: (label?: string): void => {
    if (isDevMode) console.groupCollapsed(label);
  },

  /**
   * Exits the current inline group in the console, but only in development mode.
   */
  groupEnd: (): void => {
    if (isDevMode) console.groupEnd();
  },
};

export default devConsole;
