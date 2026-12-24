
function calculateSettlements(members, expenses) {
    if (!members || members.length === 0 || !expenses || expenses.length === 0) {
        return [];
    }

    const total = expenses.reduce((sum, expense) => {
        return sum + expense.amount;
    }, 0);

    const share = total / members.length;

    const balances = members.map(member => {
        let paid = 0;

        expenses.forEach(expense => {
            if (expense.paidBy === member) {
                paid += expense.amount;
            }
        });

        return {
            name: member,
            balance: Math.round((paid - share) * 100) / 100
        };
    });

    const creditors = balances
        .filter(person => person.balance >= 0.01)
        .map(person => ({ ...person }))
        .sort((a, b) => b.balance - a.balance);

    const debtors = balances
        .filter(person => person.balance <= -0.01)
        .map(person => ({ ...person }))
        .sort((a, b) => a.balance - b.balance);

    const payments = [];

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
        const amount = Math.round(
            Math.min(-debtors[i].balance, creditors[j].balance) * 100
        ) / 100;

        if (amount >= 0.01) {
            payments.push({
                from: debtors[i].name,
                to: creditors[j].name,
                amount: amount
            });
        }

        debtors[i].balance = Math.round(
            (debtors[i].balance + amount) * 100
        ) / 100;

        creditors[j].balance = Math.round(
            (creditors[j].balance - amount) * 100
        ) / 100;

        if (Math.abs(debtors[i].balance) < 0.01) {
            i++;
        }

        if (Math.abs(creditors[j].balance) < 0.01) {
            j++;
        }
    }

    return payments;
}

module.exports = calculateSettlements;
