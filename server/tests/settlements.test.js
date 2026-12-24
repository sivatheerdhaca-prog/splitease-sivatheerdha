
const test = require('node:test');
const assert = require('node:assert/strict');

const calculateSettlements = require('../utils/settlements');

// Test 1: Three people
test('Three people with different payments', () => {
    const members = ['Aman', 'Riya', 'Karan'];

    const expenses = [
        { amount: 900, paidBy: 'Aman' },
        { amount: 300, paidBy: 'Riya' }
    ];

    const result = calculateSettlements(members, expenses);

    assert.deepStrictEqual(result, [
        { from: 'Karan', to: 'Aman', amount: 400 },
        { from: 'Riya', to: 'Aman', amount: 100 }
    ]);
});

// Test 2: Four people
test('Four people with different payments', () => {
    const members = ['A', 'B', 'C', 'D'];

    const expenses = [
        { amount: 1000, paidBy: 'A' },
        { amount: 600, paidBy: 'B' }
    ];

    const result = calculateSettlements(members, expenses);

    assert.equal(result.length, 3);
});

// Test 3: Everyone paid equally
test('No payments needed when everyone paid equally', () => {
    const members = ['A', 'B', 'C'];

    const expenses = [
        { amount: 100, paidBy: 'A' },
        { amount: 100, paidBy: 'B' },
        { amount: 100, paidBy: 'C' }
    ];

    const result = calculateSettlements(members, expenses);

    assert.deepStrictEqual(result, []);
});

// Test 4: No expenses
test('No expenses should return an empty array', () => {
    const members = ['A', 'B', 'C'];

    const result = calculateSettlements(members, []);

    assert.deepStrictEqual(result, []);
});
