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
