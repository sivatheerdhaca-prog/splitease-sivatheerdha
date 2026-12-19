
import { useState, useEffect } from 'react';
import { apiRequest } from './api';
import './App.css';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');

    // Authentication states
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Group states
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [groupName, setGroupName] = useState('');
    const [memberNames, setMemberNames] = useState('');

    // Expense states
    const [expenses, setExpenses] = useState([]);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [paidBy, setPaidBy] = useState('');
    const [editingExpenseId, setEditingExpenseId] = useState(null);

    // Check existing login
    useEffect(() => {
        async function checkLogin() {
            const token = localStorage.getItem('spliteasyToken');

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const data = await apiRequest('/auth/me');
                setUser(data.user || data);
            } catch {
                localStorage.removeItem('spliteasyToken');
            } finally {
                setLoading(false);
            }
        }

        checkLogin();
    }, []);

    // Load groups after login
    useEffect(() => {
        if (user) {
            loadGroups();
        }
    }, [user]);

    async function loadGroups() {
        try {
            const data = await apiRequest('/groups');
            setGroups(data);
        } catch (error) {
            setError(error.message);
        }
    }

    // Register or login
    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        try {
            const endpoint = isRegister
                ? '/auth/register'
                : '/auth/login';

            const body = isRegister
                ? { name, email, password }
                : { email, password };

            const data = await apiRequest(endpoint, {
                method: 'POST',
                auth: false,
                body: JSON.stringify(body)
            });

            localStorage.setItem('spliteasyToken', data.token);
            setUser(data.user);

            setName('');
            setEmail('');
            setPassword('');
        } catch (error) {
            setError(error.message);
        }
    }

    // Logout
    function handleLogout() {
        localStorage.removeItem('spliteasyToken');
        setUser(null);
        setGroups([]);
        setSelectedGroup(null);
        setExpenses([]);
        setError('');
    }

    // Create group
    async function createGroup(e) {
        e.preventDefault();
        setError('');

        const members = memberNames
            .split(',')
            .map(member => member.trim())
            .filter(Boolean);

        if (!groupName.trim()) {
            setError('Please enter a group name');
            return;
        }

        if (members.length < 2 || members.length > 6) {
            setError('A group must have 2 to 6 members');
            return;
        }

        try {
            const data = await apiRequest('/groups', {
                method: 'POST',
                body: JSON.stringify({
                    name: groupName.trim(),
                    members
                })
            });

            setGroups(previousGroups => [
                data.group,
                ...previousGroups
            ]);

            setGroupName('');
            setMemberNames('');
            setError('');
        } catch (error) {
            setError(error.message);
        }
    }

    // Open group and load expenses
    async function openGroup(group) {
        setError('');

        try {
            const data = await apiRequest(
                `/groups/${group._id}/expenses`
            );

            setSelectedGroup(group);
            setExpenses(data);
            resetExpenseForm();
        } catch (error) {
            setError(error.message);
        }
    }

    // Return to groups dashboard
    function backToGroups() {
        setSelectedGroup(null);
        setExpenses([]);
        resetExpenseForm();
        setError('');
    }

    // Delete group
    async function deleteGroup(group) {
        if (!window.confirm(
            `Delete "${group.name}" and all its expenses?`
        )) {
            return;
        }

        try {
            await apiRequest(`/groups/${group._id}`, {
                method: 'DELETE'
            });

            setGroups(previousGroups =>
                previousGroups.filter(
                    item => item._id !== group._id
                )
            );

            setError('');
        } catch (error) {
            setError(error.message);
        }
    }

    // Reset expense form
    function resetExpenseForm() {
        setDescription('');
        setAmount('');
        setPaidBy('');
        setEditingExpenseId(null);
    }

    // Add or update expense
    async function saveExpense(e) {
        e.preventDefault();
        setError('');

        if (
            !description.trim() ||
            !amount ||
            Number(amount) <= 0 ||
            !paidBy
        ) {
            setError('Please enter valid expense details');
            return;
        }

        const expenseData = {
            description: description.trim(),
            amount: Number(amount),
            paidBy
        };

        try {
            const isEditing = editingExpenseId !== null;

            const path = isEditing
                ? `/groups/${selectedGroup._id}/expenses/${editingExpenseId}`
                : `/groups/${selectedGroup._id}/expenses`;

            const data = await apiRequest(path, {
                method: isEditing ? 'PUT' : 'POST',
                body: JSON.stringify(expenseData)
            });

            if (isEditing) {
                setExpenses(previousExpenses =>
                    previousExpenses.map(expense =>
                        expense._id === editingExpenseId
                            ? data.expense
                            : expense
                    )
                );
            } else {
                setExpenses(previousExpenses => [
                    data.expense,
                    ...previousExpenses
                ]);
            }

            resetExpenseForm();
        } catch (error) {
            setError(error.message);
        }
    }

    // Edit expense
    function editExpense(expense) {
        setDescription(expense.description);
        setAmount(String(expense.amount));
        setPaidBy(expense.paidBy);
        setEditingExpenseId(expense._id);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // Delete expense
    async function deleteExpense(id) {
        if (!window.confirm('Delete this expense?')) {
            return;
        }

        try {
            await apiRequest(
                `/groups/${selectedGroup._id}/expenses/${id}`,
                { method: 'DELETE' }
            );

            setExpenses(previousExpenses =>
                previousExpenses.filter(
                    expense => expense._id !== id
                )
            );

            if (editingExpenseId === id) {
                resetExpenseForm();
            }
        } catch (error) {
            setError(error.message);
        }
    }

    // Calculate total spending
    const totalSpent = expenses.reduce(
        (total, expense) =>
            total + Number(expense.amount),
        0
    );

    // Calculate equal share
    const equalShare = selectedGroup
        ? totalSpent / selectedGroup.members.length
        : 0;

    // Calculate individual balance
    function getBalance(member) {
        const paid = expenses
            .filter(expense => expense.paidBy === member)
            .reduce(
                (total, expense) =>
                    total + Number(expense.amount),
                0
            );

        return paid - equalShare;
    }

    // Calculate settlement suggestions
    function getSettlements() {
        if (!selectedGroup) {
            return [];
        }

        const debtors = selectedGroup.members
            .map(member => ({
                name: member,
                amount: Math.round(-getBalance(member) * 100)
            }))
            .filter(person => person.amount > 0);

        const creditors = selectedGroup.members
            .map(member => ({
                name: member,
                amount: Math.round(getBalance(member) * 100)
            }))
            .filter(person => person.amount > 0);

        const settlements = [];

        let i = 0;
        let j = 0;

        while (
            i < debtors.length &&
            j < creditors.length
        ) {
            const settlementAmount = Math.min(
                debtors[i].amount,
                creditors[j].amount
            );

            settlements.push({
                from: debtors[i].name,
                to: creditors[j].name,
                amount: settlementAmount / 100
            });

            debtors[i].amount -= settlementAmount;
            creditors[j].amount -= settlementAmount;

            if (debtors[i].amount === 0) {
                i++;
            }

            if (creditors[j].amount === 0) {
                j++;
            }
        }

        return settlements;
    }

    // Loading screen
    if (loading) {
        return (
            <div className="app">
                <main className="main-content">
                    <h2>Loading SplitEasy...</h2>
                </main>
            </div>
        );
    }

    // Authentication screen
    if (!user) {
        return (
            <div className="app">
                <header className="navbar">
                    <h2 className="logo">SplitEasy</h2>

                    <p className="tagline">
                        Share expenses, not headaches!
                    </p>
                </header>

                <main className="main-content">
                    <h1>
                        {isRegister
                            ? 'Create Account'
                            : 'Welcome Back!'}
                    </h1>

                    <p>
                        {isRegister
                            ? 'Register to start sharing expenses.'
                            : 'Login to manage your groups.'}
                    </p>

                    {error && (
                        <p className="error-message" role="alert">
                            {error}
                        </p>
                    )}

                    <form
                        className="group-form"
                        onSubmit={handleSubmit}
                    >
                        <h2>
                            {isRegister
                                ? 'Register'
                                : 'Login'}
                        </h2>

                        {isRegister && (
                            <>
                                <label>Full Name</label>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={e =>
                                        setName(e.target.value)
                                    }
                                    placeholder="Your name"
                                    required
                                />
                            </>
                        )}

                        <label>Email</label>

                        <input
                            type="email"
                            value={email}
                            onChange={e =>
                                setEmail(e.target.value)
                            }
                            placeholder="Email address"
                            required
                        />

                        <label>Password</label>

                        <input
                            type="password"
                            value={password}
                            onChange={e =>
                                setPassword(e.target.value)
                            }
                            placeholder="Password"
                            minLength={6}
                            required
                        />

                        <button
                            className="start-btn"
                            type="submit"
                        >
                            {isRegister ? 'Register' : 'Login'}
                        </button>
                    </form>

                    <button
                        className="auth-toggle"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                        }}
                    >
                        {isRegister
                            ? 'Already registered? Login'
                            : "Don't have an account? Register"}
                    </button>
                </main>
            </div>
        );
    }

    // Main application dashboard
    return (
        <div className="app">
            <header className="navbar">
                <h2 className="logo">SplitEasy</h2>

                <p className="tagline">
                    Share expenses, not headaches!
                </p>

                <p className="welcome-text">
                    Welcome, {user.name}!
                </p>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>

            <main className="main-content">
                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                {!selectedGroup ? (
                    <>
                        <h1>Your Groups</h1>

                        <p>
                            Create a group or open an existing one.
                        </p>

                        {/* Group creation form */}
                        <form
                            className="group-form"
                            onSubmit={createGroup}
                        >
                            <h2>Create New Group</h2>

                            <label>Group Name</label>

                            <input
                                value={groupName}
                                onChange={e =>
                                    setGroupName(e.target.value)
                                }
                                placeholder="Example: Goa Trip"
                                required
                            />

                            <label>Members (2–6 people)</label>

                            <input
                                value={memberNames}
                                onChange={e =>
                                    setMemberNames(e.target.value)
                                }
                                placeholder="Siva, Athira, Aman"
                                required
                            />

                            <p>
                                Enter names separated by commas.
                            </p>

                            <button
                                className="start-btn"
                                type="submit"
                            >
                                Create Group
                            </button>
                        </form>

                        {/* Existing groups */}
                        <h2>Your Groups</h2>

                        {groups.length === 0 ? (
                            <p>
                                No groups yet. Create your first group!
                            </p>
                        ) : (
                            <div className="expense-list">
                                {groups.map(group => (
                                    <div
                                        className="expense-item group-card"
                                        key={group._id}
                                    >
                                        <div className="group-info">
                                            <h3>{group.name}</h3>

                                            <p>
                                                {group.members.length} members
                                            </p>

                                            <p>
                                                {group.members.join(', ')}
                                            </p>
                                        </div>

                                        <div className="expense-actions">
                                            <button
                                                className="secondary-btn"
                                                onClick={() =>
                                                    openGroup(group)
                                                }
                                            >
                                                Open
                                            </button>

                                            <button
                                                className="delete-btn"
                                                onClick={() =>
                                                    deleteGroup(group)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        {/* Group details */}
                        <button
                            className="secondary-btn back-btn"
                            onClick={backToGroups}
                        >
                            ← Back to Groups
                        </button>

                        <h1>{selectedGroup.name}</h1>

                        <p>
                            Members: {selectedGroup.members.join(', ')}
                        </p>

                        <section className="expense-section">
                            {/* Add or edit expense */}
                            <h2>
                                {editingExpenseId
                                    ? 'Edit Expense'
                                    : 'Add an Expense'}
                            </h2>

                            <form
                                className="expense-form"
                                onSubmit={saveExpense}
                            >
                                <label>Description</label>

                                <input
                                    value={description}
                                    onChange={e =>
                                        setDescription(e.target.value)
                                    }
                                    placeholder="Example: Groceries"
                                    required
                                />

                                <label>Amount (₹)</label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={e =>
                                        setAmount(e.target.value)
                                    }
                                    placeholder="Enter amount"
                                    required
                                />

                                <label>Who Paid?</label>

                                <select
                                    value={paidBy}
                                    onChange={e =>
                                        setPaidBy(e.target.value)
                                    }
                                    required
                                >
                                    <option value="">
                                        Select a member
                                    </option>

                                    {selectedGroup.members.map(member => (
                                        <option
                                            key={member}
                                            value={member}
                                        >
                                            {member}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    className="start-btn"
                                    type="submit"
                                >
                                    {editingExpenseId
                                        ? 'Update Expense'
                                        : 'Add Expense'}
                                </button>

                                {editingExpenseId && (
                                    <button
                                        className="secondary-btn cancel-btn"
                                        type="button"
                                        onClick={resetExpenseForm}
                                    >
                                        Cancel Editing
                                    </button>
                                )}
                            </form>

                            {/* Expense history */}
                            <h2>Expense History</h2>

                            {expenses.length === 0 ? (
                                <p>No expenses added yet.</p>
                            ) : (
                                <div className="expense-list">
                                    {expenses.map(expense => (
                                        <div
                                            className="expense-item"
                                            key={expense._id}
                                        >
                                            <div>
                                                <h3>
                                                    {expense.description}
                                                </h3>

                                                <p>
                                                    Paid by: {expense.paidBy}
                                                </p>

                                                <p>
                                                    Date: {new Date(
                                                        expense.date
                                                    ).toLocaleDateString()}
                                                </p>
                                            </div>

                                            <div className="expense-details">
                                                <strong>
                                                    ₹{Number(
                                                        expense.amount
                                                    ).toFixed(2)}
                                                </strong>

                                                <div className="expense-actions">
                                                    <button
                                                        className="edit-btn"
                                                        onClick={() =>
                                                            editExpense(expense)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="delete-btn"
                                                        onClick={() =>
                                                            deleteExpense(
                                                                expense._id
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Expense summary */}
                            <div className="summary-section">
                                <h2>Expense Summary</h2>

                                <div className="summary-cards">
                                    <div className="summary-card">
                                        <h3>Total Spending</h3>
                                        <p>
                                            ₹{totalSpent.toFixed(2)}
                                        </p>
                                    </div>

                                    <div className="summary-card">
                                        <h3>Equal Share</h3>
                                        <p>
                                            ₹{equalShare.toFixed(2)}
                                        </p>
                                    </div>
                                </div>

                                {/* Individual balances */}
                                <h3>Individual Balances</h3>

                                <div className="balance-list">
                                    {selectedGroup.members.map(member => {
                                        const balance = getBalance(member);

                                        return (
                                            <div
                                                className="balance-item"
                                                key={member}
                                            >
                                                <strong>{member}</strong>

                                                <span>
                                                    {balance > 0
                                                        ? `Should receive ₹${balance.toFixed(2)}`
                                                        : balance < 0
                                                        ? `Owes ₹${Math.abs(balance).toFixed(2)}`
                                                        : 'Settled'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Settlement suggestions */}
                                <div className="settlement-section">
                                    <h3>Settlement Suggestions</h3>

                                    {getSettlements().length === 0 ? (
                                        <p>Everyone is settled!</p>
                                    ) : (
                                        getSettlements().map(
                                            (item, index) => (
                                                <div
                                                    className="settlement-item"
                                                    key={index}
                                                >
                                                    <strong>
                                                        {item.from}
                                                    </strong>

                                                    <span> pays </span>

                                                    <strong>
                                                        {item.to}
                                                    </strong>

                                                    <span>
                                                        ₹{item.amount.toFixed(2)}
                                                    </span>
                                                </div>
                                            )
                                        )
                                    )}
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default App;
