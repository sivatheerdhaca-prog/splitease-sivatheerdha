
import { useState, useEffect } from 'react'
import './App.css'

function App() {

  // Load previously saved data
  const [savedData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('spliteasyData')) || {}
    } catch {
      return {}
    }
  })

  // Group states
  const [groupName, setGroupName] = useState(
    () => savedData.groupName || ''
  )

  const [memberName, setMemberName] = useState('')
  const [members, setMembers] = useState(
    () => savedData.members || []
  )

  const [groupCreated, setGroupCreated] = useState(
    () => savedData.groupCreated ?? false
  )

  // Expense states
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')

  const [expenses, setExpenses] = useState(
    () => savedData.expenses || []
  )

  const [editingExpenseId, setEditingExpenseId] = useState(null)

  // Automatically save data whenever it changes
  useEffect(() => {
    localStorage.setItem(
      'spliteasyData',
      JSON.stringify({
        groupName,
        members,
        groupCreated,
        expenses
      })
    )
  }, [groupName, members, groupCreated, expenses])

  // Calculate total expenses
  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  )

  // Calculate equal share
  const equalShare =
    members.length > 0 ? totalSpent / members.length : 0

  // Calculate individual balance
  function getBalance(member) {
    const paid = expenses
      .filter((expense) => expense.paidBy === member)
      .reduce((total, expense) => total + expense.amount, 0)

    return paid - equalShare
  }

  // Calculate settlement suggestions
  function getSettlements() {
    const debtors = members
      .map((member) => ({
        name: member,
        amount: Math.round(-getBalance(member) * 100)
      }))
      .filter((person) => person.amount > 0)

    const creditors = members
      .map((member) => ({
        name: member,
        amount: Math.round(getBalance(member) * 100)
      }))
      .filter((person) => person.amount > 0)

    const settlements = []
    let i = 0
    let j = 0

    while (i < debtors.length && j < creditors.length) {
      const amount = Math.min(
        debtors[i].amount,
        creditors[j].amount
      )

      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: amount / 100
      })

      debtors[i].amount -= amount
      creditors[j].amount -= amount

      if (debtors[i].amount === 0) i++
      if (creditors[j].amount === 0) j++
    }

    return settlements
  }

  // Add group members
  function addMember() {
    if (memberName.trim() === '') {
      alert('Please enter a member name')
      return
    }

    if (members.length >= 6) {
      alert('Maximum 6 members allowed')
      return
    }

    setMembers([...members, memberName.trim()])
    setMemberName('')
  }

  // Create group
  function createGroup() {
    if (groupName.trim() === '') {
      alert('Please enter a group name')
      return
    }

    if (members.length < 2) {
      alert('Please add at least 2 members')
      return
    }

    setGroupName(groupName.trim())
    setGroupCreated(true)
    alert('Group created successfully!')
  }

  // Add or update an expense
  function addExpense() {
    if (description.trim() === '') {
      alert('Please enter an expense description')
      return
    }

    if (amount === '' || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    if (paidBy === '') {
      alert('Please select who paid')
      return
    }

    if (editingExpenseId !== null) {
      setExpenses(
        expenses.map((expense) =>
          expense.id === editingExpenseId
            ? {
                ...expense,
                description: description.trim(),
                amount: Number(amount),
                paidBy
              }
            : expense
        )
      )

      setEditingExpenseId(null)
    } else {
      const newExpense = {
        id: Date.now(),
        description: description.trim(),
        amount: Number(amount),
        paidBy
      }

      setExpenses([...expenses, newExpense])
    }

    setDescription('')
    setAmount('')
    setPaidBy('')
  }

  // Edit an expense
  function editExpense(expense) {
    setDescription(expense.description)
    setAmount(String(expense.amount))
    setPaidBy(expense.paidBy)
    setEditingExpenseId(expense.id)
  }

  // Delete an expense
  function deleteExpense(id) {
    setExpenses(
      expenses.filter((expense) => expense.id !== id)
    )

    if (editingExpenseId === id) {
      setEditingExpenseId(null)
      setDescription('')
      setAmount('')
      setPaidBy('')
    }
  }

  return (
    <div className="app">

      <header className="navbar">
        <h2 className="logo">SplitEasy</h2>
        <p>Share expenses, not headaches!</p>
      </header>

      <main className="main-content">

        <h1>{groupCreated ? groupName : 'Create Your Group'}</h1>
        <p>Add your group name and members to get started.</p>

        {/* Group Form */}
        <div className="group-form">

          <label>Group Name</label>

          <input
            type="text"
            placeholder="Example: Hostel Roommates"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            disabled={groupCreated}
          />

          <label>Add Members (2–6 people)</label>

          {!groupCreated && (
            <div className="member-input">

              <input
                type="text"
                placeholder="Enter member name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
              />

              <button onClick={addMember}>Add</button>

            </div>
          )}

          <ul className="member-list">
            {members.map((member, index) => (
              <li key={index}>{member}</li>
            ))}
          </ul>

          <p className="member-count">
            Members added: {members.length}/6
          </p>

          {!groupCreated && (
            <button className="start-btn" onClick={createGroup}>
              Create Group
            </button>
          )}

        </div>

        {/* Expense Section */}
        {groupCreated && (
          <section className="expense-section">

            <h2>Add an Expense</h2>

            <div className="expense-form">

              <label>Expense Description</label>

              <input
                type="text"
                placeholder="Example: Groceries"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <label>Amount (₹)</label>

              <input
                type="number"
                placeholder="Enter amount"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <label>Who Paid?</label>

              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
              >
                <option value="">Select a member</option>

                {members.map((member, index) => (
                  <option key={index} value={member}>
                    {member}
                  </option>
                ))}
              </select>

              <button className="start-btn" onClick={addExpense}>
                {editingExpenseId !== null
                  ? 'Update Expense'
                  : 'Add Expense'}
              </button>

            </div>

            {/* Expense History */}
            <h2>Expense History</h2>

            {expenses.length === 0 ? (
              <p>No expenses added yet.</p>
            ) : (
              <div className="expense-list">

                {expenses.map((expense) => (
                  <div className="expense-item" key={expense.id}>

                    <div>
                      <h3>{expense.description}</h3>
                      <p>Paid by: {expense.paidBy}</p>
                    </div>

                    <div>
                      <strong>
                        ₹{expense.amount.toFixed(2)}
                      </strong>

                      <div className="expense-actions">

                        <button
                          className="edit-btn"
                          onClick={() => editExpense(expense)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deleteExpense(expense.id)}
                        >
                          Delete
                        </button>

                      </div>
                    </div>

                  </div>
                ))}

              </div>
            )}

            {/* Expense Summary */}
            <div className="summary-section">

              <h2>Expense Summary</h2>

              <div className="summary-cards">

                <div className="summary-card">
                  <h3>Total Spending</h3>
                  <p>₹{totalSpent.toFixed(2)}</p>
                </div>

                <div className="summary-card">
                  <h3>Equal Share</h3>
                  <p>₹{equalShare.toFixed(2)}</p>
                </div>

              </div>

              {/* Individual Balances */}
              <h3>Individual Balances</h3>

              <div className="balance-list">

                {members.map((member, index) => {
                  const balance = getBalance(member)

                  return (
                    <div className="balance-item" key={index}>

                      <strong>{member}</strong>

                      <span>
                        {balance > 0
                          ? `Should receive ₹${balance.toFixed(2)}`
                          : balance < 0
                          ? `Owes ₹${Math.abs(balance).toFixed(2)}`
                          : 'Settled'}
                      </span>

                    </div>
                  )
                })}

              </div>

              {/* Settlement Suggestions */}
              <div className="settlement-section">

                <h3>Settlement Suggestions</h3>

                {getSettlements().length === 0 ? (
                  <p>Everyone is settled!</p>
                ) : (
                  getSettlements().map((settlement, index) => (
                    <div className="settlement-item" key={index}>

                      <strong>{settlement.from}</strong>
                      <span> pays </span>
                      <strong>{settlement.to}</strong>

                      <span>
                        ₹{settlement.amount.toFixed(2)}
                      </span>

                    </div>
                  ))
                )}

              </div>

            </div>

          </section>
        )}

      </main>
    </div>
  )
}

export default App
