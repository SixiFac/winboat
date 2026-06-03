/**
 * Sets an interval but also executes `func` immediately
 */
export function setIntervalImmediately(func: Function, interval: number): NodeJS.Timeout {
    func();
    // @ts-ignore Should be fine
    return setInterval(func, interval);
}

/**
 * Clears an interval handle and returns null, for easy assignment back to the same variable.
 */
export function clearIntervalSafe(handle: NodeJS.Timeout | null): null {
    if (handle) {
        clearInterval(handle);
    }
    return null;
}

/**
 * Returns a promise that resolves after `ms` milliseconds.
 */
export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
