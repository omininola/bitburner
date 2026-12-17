export function isPrime(n: number, primes: number[] | Set<number>) {
    for (const p of primes) {
        if (p * p > n) break
        if (n % p == 0) return false
    }
    return true
}

export function factorial(n: number): number {
    if (n == 1) return 1
    return n * factorial(n - 1)
}

export function calcPrimes(n: number) {
    const primes = new Set<number>()
    for (let i = 2; i <= n; i++) {
        if (isPrime(i, primes)) primes.add(i)
    }
    return primes
}

export function clamp(n: number, min: number, max: number) {
    return Math.min(Math.max(n, min), max)
}
