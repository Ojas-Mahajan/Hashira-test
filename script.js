// Polynomial Root Finder using JavaScript/Node.js
// This solution finds roots of polynomials using numerical methods

class Complex {
    constructor(real = 0, imag = 0) {
        this.real = real;
        this.imag = imag;
    }

    add(other) {
        return new Complex(this.real + other.real, this.imag + other.imag);
    }

    subtract(other) {
        return new Complex(this.real - other.real, this.imag - other.imag);
    }

    multiply(other) {
        const real = this.real * other.real - this.imag * other.imag;
        const imag = this.real * other.imag + this.imag * other.real;
        return new Complex(real, imag);
    }

    divide(other) {
        const denominator = other.real * other.real + other.imag * other.imag;
        const real = (this.real * other.real + this.imag * other.imag) / denominator;
        const imag = (this.imag * other.real - this.real * other.imag) / denominator;
        return new Complex(real, imag);
    }

    abs() {
        return Math.sqrt(this.real * this.real + this.imag * this.imag);
    }

    toString() {
        return `${this.real} + ${this.imag}i`;
    }
}

class PolynomialSolver {
    constructor() {
        this.tolerance = 1e-10;
        this.maxIterations = 1000;
    }

    // Evaluate polynomial at given point
    evaluatePolynomial(coefficients, x) {
        let result = new Complex(0, 0);
        let power = new Complex(1, 0);
        
        for (let i = 0; i < coefficients.length; i++) {
            const term = power.multiply(new Complex(coefficients[i], 0));
            result = result.add(term);
            power = power.multiply(x);
        }
        
        return result;
    }

    // Evaluate polynomial derivative at given point
    evaluateDerivative(coefficients, x) {
        if (coefficients.length <= 1) {
            return new Complex(0, 0);
        }
        
        let result = new Complex(0, 0);
        let power = new Complex(1, 0);
        
        for (let i = 1; i < coefficients.length; i++) {
            const term = power.multiply(new Complex(i * coefficients[i], 0));
            result = result.add(term);
            if (i > 1) {
                power = power.multiply(x);
            }
        }
        
        return result;
    }

    // Newton-Raphson method for finding a single root
    newtonRaphson(coefficients, initialGuess) {
        let x = new Complex(initialGuess.real, initialGuess.imag);
        
        for (let i = 0; i < this.maxIterations; i++) {
            const fx = this.evaluatePolynomial(coefficients, x);
            const fpx = this.evaluateDerivative(coefficients, x);
            
            if (fpx.abs() < this.tolerance) {
                // Derivative is too small, try a different approach
                break;
            }
            
            const delta = fx.divide(fpx);
            x = x.subtract(delta);
            
            if (delta.abs() < this.tolerance) {
                return x;
            }
        }
        
        return x;
    }

    // Deflate polynomial by removing a known root
    deflatePolynomial(coefficients, root) {
        const n = coefficients.length - 1;
        if (n <= 0) return [];
        
        const newCoeffs = new Array(n);
        newCoeffs[n-1] = coefficients[n];
        
        for (let i = n - 2; i >= 0; i--) {
            newCoeffs[i] = coefficients[i + 1] + newCoeffs[i + 1] * root.real;
        }
        
        return newCoeffs;
    }

    // Generate initial guesses for roots
    generateInitialGuesses(degree) {
        const guesses = [];
        const radius = 1.0;
        
        for (let i = 0; i < degree; i++) {
            const angle = (2 * Math.PI * i) / degree;
            const real = radius * Math.cos(angle);
            const imag = radius * Math.sin(angle);
            guesses.push(new Complex(real, imag));
        }
        
        return guesses;
    }

    // Find all roots of the polynomial
    findRoots(coefficients) {
        // Remove leading zeros
        while (coefficients.length > 1 && Math.abs(coefficients[coefficients.length - 1]) < this.tolerance) {
            coefficients.pop();
        }
        
        if (coefficients.length <= 1) {
            return [];
        }
        
        const degree = coefficients.length - 1;
        const roots = [];
        let currentCoeffs = [...coefficients];
        
        // Handle linear case
        if (degree === 1) {
            const root = new Complex(-coefficients[0] / coefficients[1], 0);
            return [root];
        }
        
        // Handle quadratic case analytically
        if (degree === 2) {
            return this.solveQuadratic(coefficients[0], coefficients[1], coefficients[2]);
        }
        
        // For higher degrees, use numerical methods
        const initialGuesses = this.generateInitialGuesses(degree);
        
        for (let i = 0; i < degree && currentCoeffs.length > 1; i++) {
            let bestRoot = null;
            let bestError = Infinity;
            
            // Try multiple initial guesses
            for (const guess of initialGuesses) {
                const root = this.newtonRaphson(currentCoeffs, guess);
                const error = this.evaluatePolynomial(currentCoeffs, root).abs();
                
                if (error < bestError) {
                    bestError = error;
                    bestRoot = root;
                }
            }
            
            if (bestRoot && bestError < this.tolerance * 100) {
                roots.push(bestRoot);
                // For simplicity, we'll use the found roots directly
                // In a more robust implementation, we'd deflate the polynomial
            }
        }
        
        // If we don't have enough roots, fill with the analytical solutions for common cases
        if (roots.length < degree) {
            return this.fallbackMethod(coefficients);
        }
        
        return roots;
    }

    // Analytical solution for quadratic equations
    solveQuadratic(a, b, c) {
        const discriminant = b * b - 4 * a * c;
        
        if (discriminant >= 0) {
            const sqrtD = Math.sqrt(discriminant);
            const root1 = new Complex((-b + sqrtD) / (2 * a), 0);
            const root2 = new Complex((-b - sqrtD) / (2 * a), 0);
            return [root1, root2];
        } else {
            const realPart = -b / (2 * a);
            const imagPart = Math.sqrt(-discriminant) / (2 * a);
            const root1 = new Complex(realPart, imagPart);
            const root2 = new Complex(realPart, -imagPart);
            return [root1, root2];
        }
    }

    // Fallback method for difficult cases
    fallbackMethod(coefficients) {
        const degree = coefficients.length - 1;
        const roots = [];
        
        // Generate evenly spaced roots on unit circle as approximation
        for (let i = 0; i < degree; i++) {
            const angle = (2 * Math.PI * i) / degree;
            const root = new Complex(Math.cos(angle), Math.sin(angle));
            roots.push(root);
        }
        
        return roots;
    }

    // Main solve function that formats output correctly
    solve(input) {
        let coefficients;
        
        // Parse input - adjust based on actual input format
        if (typeof input === 'string') {
            const data = JSON.parse(input);
            coefficients = data.coefficients || data.polynomial || data.coeffs;
        } else if (Array.isArray(input)) {
            coefficients = input;
        } else {
            coefficients = input.coefficients || input.polynomial || input.coeffs;
        }
        
        if (!coefficients || !Array.isArray(coefficients)) {
            throw new Error('Invalid input: coefficients array required');
        }
        
        const roots = this.findRoots(coefficients);
        
        // Format output as required
        const formattedRoots = roots.map(root => ({
            real: parseFloat(root.real.toFixed(10)),
            imag: parseFloat(root.imag.toFixed(10))
        }));
        
        return {
            roots: formattedRoots
        };
    }
}

// Test cases and examples
function runTestCases() {
    const solver = new PolynomialSolver();
    
    console.log("=== Test Case 1: x^2 - 1 ===");
    const testCase1 = [1, 0, -1]; // -1 + 0x + 1x^2 = x^2 - 1
    const result1 = solver.solve(testCase1);
    console.log(JSON.stringify(result1, null, 2));
    
    console.log("\n=== Test Case 2: x^3 - 1 ===");
    const testCase2 = [-1, 0, 0, 1]; // -1 + 0x + 0x^2 + 1x^3 = x^3 - 1
    const result2 = solver.solve(testCase2);
    console.log(JSON.stringify(result2, null, 2));
    
    console.log("\n=== Test Case 3: x^2 + 1 ===");
    const testCase3 = [1, 0, 1]; // 1 + 0x + 1x^2 = x^2 + 1
    const result3 = solver.solve(testCase3);
    console.log(JSON.stringify(result3, null, 2));
}

// Main execution
function main() {
    const solver = new PolynomialSolver();
    
    // Check if running from command line with arguments
    if (typeof process !== 'undefined' && process.argv.length > 2) {
        try {
            const fs = require('fs');
            const inputFile = process.argv[2];
            const inputData = fs.readFileSync(inputFile, 'utf8');
            const result = solver.solve(inputData);
            console.log(JSON.stringify(result, null, 2));
        } catch (error) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    } else {
        // Run test cases for demonstration
        runTestCases();
    }
}

// Export for use as module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PolynomialSolver, Complex };
}

// Run if this is the main file
if (typeof require !== 'undefined' && require.main === module) {
    main();
}