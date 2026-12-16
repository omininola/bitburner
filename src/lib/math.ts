export function isPrime(n: number, primes: number[]) {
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
    const primes: number[] = []
    for (let i = 2; i <= n; i++) {
        if (isPrime(n, primes)) primes.push(i)
    }
    return primes
}

export function clamp(n: number, min: number, max: number) {
    return Math.min(Math.max(n, min), max)
}
