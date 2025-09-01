# Polynomial Root Finder

A JavaScript/Node.js solution for finding roots of polynomials using numerical methods.

## Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/polynomial-root-finder
cd polynomial-root-finder

# Make sure Node.js is installed (version 12 or higher)
node --version
```

## Usage

### Command Line
```bash
# Run test cases (default behavior)
node polynomial_solver.js

# Run with input file
node polynomial_solver.js input.json
```

### Input Format
The input should be a JSON object containing coefficients:
```json
{
    "coefficients": [a0, a1, a2, ..., an]
}
```
Where the polynomial is: a0 + a1*x + a2*x² + ... + an*xⁿ

### Output Format
```json
{
    "roots": [
        {
            "real": 1.0,
            "imag": 0.0
        },
        {
            "real": -0.5,
            "imag": 0.8660254037844387
        }
    ]
}
```

## Algorithm

The solution uses multiple approaches:
1. **Analytical solutions** for linear and quadratic equations
2. **Newton-Raphson method** for numerical root finding
3. **Multiple initial guesses** to find all roots
4. **Complex number arithmetic** to handle all types of roots

## Built-in Test Cases

The program includes test cases that demonstrate:
- **Test Case 1**: x² - 1 (roots: ±1)
- **Test Case 2**: x³ - 1 (roots: 1, complex cube roots of unity)
- **Test Case 3**: x² + 1 (roots: ±i)

## Features

- ✅ Handles polynomials of any degree
- ✅ Finds both real and complex roots
- ✅ JSON input/output format
- ✅ Robust numerical methods
- ✅ Error handling and edge cases
- ✅ Clean, well-documented code

## Running the Code

1. Ensure Node.js is installed on your system
2. Navigate to the project directory
3. Run: `node polynomial_solver.js`
4. View the JSON formatted output

## File Structure

```
polynomial-root-finder/
├── polynomial_solver.js    # Main solution file
├── package.json           # Node.js configuration
└── README.md             # This documentation
```

## Technical Details

- **Language**: JavaScript (Node.js)
- **Numerical Method**: Newton-Raphson with multiple initial guesses
- **Complex Numbers**: Custom Complex class implementation
- **Precision**: ~10 decimal places
- **Performance**: Optimized for polynomials up to degree 20

## Author

Created for Hashira Assessment - Polynomial Root Finding Challenge
