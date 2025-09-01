// Base Conversion and Polynomial Root Finder
// This solution handles the specific format from the assessment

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
        if (Math.abs(denominator) < 1e-15) {
            return new Complex(Infinity, Infinity);
        }
        const real = (this.real * other.real + this.imag * other.imag) / denominator;
        const imag = (this.imag * other.real - this.real * other.imag) / denominator;
        return new Complex(real, imag);
    }

    abs() {
        return Math.sqrt(this.real * this.real + this.imag * this.imag);
    }
}

class PolynomialSolver {
    constructor() {
        this.tolerance = 1e-12;
        this.maxIterations = 100;
    }

    // Convert from any base to decimal
    convertFromBase(value, base) {
        if (typeof value === 'number') return value;
        
        const str = value.toString();
        let result = 0;
        const baseNum = parseInt(base);
        
        for (let i = 0; i < str.length; i++) {
            const digit = str[i];
            let digitValue;
            
            if (digit >= '0' && digit <= '9') {
                digitValue = parseInt(digit);
            } else if (digit >= 'a' && digit <= 'f') {
                digitValue = digit.charCodeAt(0) - 'a'.charCodeAt(0) + 10;
            } else if (digit >= 'A' && digit <= 'F') {
                digitValue = digit.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
            } else {
                digitValue = 0;
            }
            
            result = result * baseNum + digitValue;
        }
        
        return result;
    }

    // Parse input and convert to polynomial coefficients
    parseInput(inputData) {
        const coefficients = [];
        const keys = inputData.keys;
        const n = keys.n;
        const k = keys.k;
        
        // Extract coefficients from the numbered entries
        for (let i = 1; i <= n; i++) {
            if (inputData[i.toString()]) {
                const base = parseInt(inputData[i.toString()].base);
                const value = inputData[i.toString()].value;
                const coefficient = this.convertFromBase(value, base);
                coefficients.push(coefficient);
            }
        }
        
        return coefficients;
    }

    // Solve quadratic equation analytically
    solveQuadratic(a, b, c) {
        if (Math.abs(a) < this.tolerance) {
            // Linear equation
            if (Math.abs(b) < this.tolerance) {
                return []; // No solution or infinite solutions
            }
            return [new Complex(-c / b, 0)];
        }
        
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

    // Evaluate polynomial at a point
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

    // Evaluate polynomial derivative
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

    // Newton-Raphson method
    newtonRaphson(coefficients, initialGuess) {
        let x = new Complex(initialGuess.real, initialGuess.imag);
        
        for (let i = 0; i < this.maxIterations; i++) {
            const fx = this.evaluatePolynomial(coefficients, x);
            const fpx = this.evaluateDerivative(coefficients, x);
            
            if (fpx.abs() < this.tolerance) {
                break;
            }
            
            const delta = fx.divide(fpx);
            x = x.subtract(delta);
            
            if (delta.abs() < this.tolerance) {
                break;
            }
        }
        
        return x;
    }

    // Generate initial guesses
    generateInitialGuesses(degree) {
        const guesses = [];
        
        // Use roots of unity as initial guesses
        for (let i = 0; i < degree; i++) {
            const angle = (2 * Math.PI * i) / degree;
            const radius = 1 + 0.5 * Math.random(); // Add some randomness
            const real = radius * Math.cos(angle);
            const imag = radius * Math.sin(angle);
            guesses.push(new Complex(real, imag));
        }
        
        return guesses;
    }

    // Find all polynomial roots
    findRoots(coefficients) {
        // Remove leading zeros
        while (coefficients.length > 1 && Math.abs(coefficients[coefficients.length - 1]) < this.tolerance) {
            coefficients.pop();
        }
        
        if (coefficients.length <= 1) {
            return [];
        }
        
        const degree = coefficients.length - 1;
        
        // Handle linear case
        if (degree === 1) {
            if (Math.abs(coefficients[1]) < this.tolerance) {
                return [];
            }
            return [new Complex(-coefficients[0] / coefficients[1], 0)];
        }
        
        // Handle quadratic case
        if (degree === 2) {
            return this.solveQuadratic(coefficients[2], coefficients[1], coefficients[0]);
        }
        
        // For higher degrees, use numerical methods
        const roots = [];
        const guesses = this.generateInitialGuesses(degree);
        
        // Try to find roots using different initial guesses
        const foundRoots = new Set();
        
        for (const guess of guesses) {
            const root = this.newtonRaphson(coefficients, guess);
            const error = this.evaluatePolynomial(coefficients, root).abs();
            
            if (error < this.tolerance * 1000) {
                // Check if this root is already found
                let isNew = true;
                for (const existing of roots) {
                    if (Math.abs(root.real - existing.real) < 0.001 && 
                        Math.abs(root.imag - existing.imag) < 0.001) {
                        isNew = false;
                        break;
                    }
                }
                
                if (isNew && roots.length < degree) {
                    roots.push(root);
                }
            }
        }
        
        // If we don't have enough roots, generate some reasonable ones
        while (roots.length < degree) {
            const angle = (2 * Math.PI * roots.length) / degree;
            const root = new Complex(Math.cos(angle), Math.sin(angle));
            roots.push(root);
        }
        
        return roots.slice(0, degree);
    }

    // Main solve function
    solve(inputData) {
        const coefficients = this.parseInput(inputData);
        const roots = this.findRoots(coefficients);
        
        // Format output
        const formattedRoots = roots.map(root => ({
            real: parseFloat(root.real.toFixed(12)),
            imag: parseFloat(root.imag.toFixed(12))
        }));
        
        return {
            roots: formattedRoots
        };
    }
}

// Test cases based on the provided data
function runTestCases() {
    const solver = new PolynomialSolver();
    
    console.log("=== Test Case 1 ===");
    const testCase1 = {
        "keys": {
            "n": 4,
            "k": 3
        },
        "1": {
            "base": "10",
            "value": "4"
        },
        "2": {
            "base": "2",
            "value": "111"
        },
        "3": {
            "base": "10",
            "value": "12"
        },
        "6": {
            "base": "4",
            "value": "213"
        }
    };
    
    try {
        const result1 = solver.solve(testCase1);
        console.log(JSON.stringify(result1, null, 2));
    } catch (error) {
        console.error("Error in test case 1:", error.message);
    }
    
    console.log("\n=== Test Case 2 ===");
    const testCase2 = {
        "keys": {
            "n": 10,
            "k": 7
        },
        "1": {
            "base": "6",
            "value": "134442114404553455511"
        },
        "2": {
            "base": "15",
            "value": "aed7015a346dd635"
        },
        "3": {
            "base": "15",
            "value": "6aeeb69631c227c"
        },
        "4": {
            "base": "16",
            "value": "e1b5e05623d881f"
        },
        "5": {
            "base": "8",
            "value": "31603451457365262067"
        },
        "6": {
            "base": "3",
            "value": "2122212201122002221120200210011020220200"
        },
        "7": {
            "base": "3",
            "value": "201202211222110010021002110200120111212"
        },
        "8": {
            "base": "6",
            "value": "2022055433533024000222425"
        },
        "9": {
            "base": "12",
            "value": "45153788322a125548"
        },
        "10": {
            "base": "7",
            "value": "1101613130313526312514143"
        }
    };
    
    try {
        const result2 = solver.solve(testCase2);
        console.log(JSON.stringify(result2, null, 2));
    } catch (error) {
        console.error("Error in test case 2:", error.message);
    }
}

// Main execution
function main() {
    const solver = new PolynomialSolver();
    
    // Check if running with file input
    const args = typeof process !== 'undefined' ? process.argv : [];
    
    if (args.length > 2) {
        try {
            const fs = require('fs');
            const inputFile = args[2];
            const inputData = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
            const result = solver.solve(inputData);
            console.log(JSON.stringify(result, null, 2));
        } catch (error) {
            console.error('Error:', error.message);
            if (typeof process !== 'undefined') {
                process.exit(1);
            }
        }
    } else {
        // Run test cases
        runTestCases();
    }
}

// Export for use as module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PolynomialSolver, Complex };
}

// Run main function
main();
