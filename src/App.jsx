import { useState, useEffect } from 'react'
import PinLock from './PinLock'
import ChartCard from './ChartCard'
import { exportPDF } from './exportPDF'
import './App.css'

function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  // Load saved transactions & dark mode on first load
useEffect(() => {
  const saved = localStorage.getItem("transactions");
  if (saved) setTransactions(JSON.parse(saved));

  const dark = localStorage.getItem("darkMode");
  if (dark === "enabled") setDarkMode(true);

  setIsLoaded(true);
}, []);

// Save transactions every time they change (only after loading is done)
useEffect(() => {
  if (isLoaded) {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }
}, [transactions, isLoaded]);

// Apply dark class to body whenever darkMode changes
useEffect(() => {
  document.body.classList.toggle("dark", darkMode);
  localStorage.setItem("darkMode", darkMode ? "enabled" : "disabled");
}, [darkMode]);

  function handleAddTransaction(type) {
    if (category.trim() === "") {
      alert("Please enter a category!");
      return;
    }
    if (amount === "" || isNaN(amount) || Number(amount) <= 0) {
      alert("Please enter a valid amount!");
      return;
    }

    if (editingId) {
      setTransactions(transactions.map(t =>
        t.id === editingId
          ? { ...t, category, amount: parseFloat(amount), note, type }
          : t
      ));
      setEditingId(null);
    } else {
      const newTransaction = {
        id: Date.now(),
        type: type,
        category: category,
        amount: parseFloat(amount),
        note: note,
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit", month: "short", year: "numeric"
        })
      };
      setTransactions([...transactions, newTransaction]);
    }

    setCategory("");
    setAmount("");
    setNote("");
  }

  function handleEdit(transaction) {
    setEditingId(transaction.id);
    setCategory(transaction.category);
    setAmount(transaction.amount.toString());
    setNote(transaction.note);
  }

  function cancelEdit() {
    setEditingId(null);
    setCategory("");
    setAmount("");
    setNote("");
  }

  function handleDelete(id) {
    setTransactions(transactions.filter(t => t.id !== id));
  }

  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || t.type === filterType;
    return matchSearch && matchType;
  });

  if (!unlocked) {
    return <PinLock onUnlock={() => setUnlocked(true)} />;
  }

  return (
     
  <div className="app">
    

    <header>
        <h1>💰 Budget Tracker</h1>
        <button id="dark-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </header>

      <div className="top-row">
        <section className="balance-card">
          <h2>Total Balance</h2>
          <p id="balance" style={{ color: balance >= 0 ? "#6c63ff" : "#ff4757" }}>
            ₹{balance.toFixed(2)}
          </p>
          <div className="summary">
            <div className="income-box">
              <span>Income</span>
              <p>₹{totalIncome.toFixed(2)}</p>
            </div>
            <div className="expense-box">
              <span>Expense</span>
              <p>₹{totalExpense.toFixed(2)}</p>
            </div>
          </div>
        </section>

        <ChartCard totalIncome={totalIncome} totalExpense={totalExpense} />
      </div>

      <div className="bottom-row">
        <section className="form-section">
        
<h3>{editingId ? "✏️ Editing Transaction" : "Add Transactions"}</h3>
{editingId && (
  <p style={{ 
    background: "#fff3cd", 
    color: "#856404", 
    padding: "8px 12px", 
    borderRadius: "8px", 
    fontSize: "0.85rem", 
    marginBottom: "12px" 
  }}>
    📝 You're editing "<strong>{category}</strong>". Click ✅ Update to save changes.
  </p>
)}
          <input
            type="text"
            placeholder="Category (e.g. Salary, Food)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="number"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <input
            type="text"
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="btn-group">
            {editingId ? (
              <>
                <button
                  id="btn-income"
                  onClick={() => handleAddTransaction(transactions.find(t => t.id === editingId)?.type)}
                >
                  ✅ Update
                </button>
                <button id="btn-expense" onClick={cancelEdit}>
                  ✖ Cancel
                </button>
              </>
            ) : (
              <>
                <button id="btn-income" onClick={() => handleAddTransaction("income")}>
                  + Add Income
                </button>
                <button id="btn-expense" onClick={() => handleAddTransaction("expense")}>
                  - Add Expense
                </button>
              </>
            )}
          </div>
        </section>

        <section className="list-section">
          <h3>Transactions</h3>

          <div className="filter-bar">
            <input
              type="text"
              placeholder="🔍 Search category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <button id="export-btn" onClick={() => exportPDF(transactions)}>
            📤 Export PDF
          </button>

          <ul>
            {filteredTransactions.length === 0 && (
              <li style={{ textAlign: "center", color: "#aaa" }}>No transactions found!</li>
            )}

            {filteredTransactions.map((t) => (
              <li key={t.id} className={t.type}>
                <div>
                  <strong>{t.category}</strong>
                  {t.note && <span style={{ color: "#aaa", fontSize: "0.85rem" }}> — {t.note}</span>}
                  <br />
                  <span style={{ color: "#bbb", fontSize: "0.78rem" }}>🕐 {t.date}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontWeight: "bold", color: t.type === "income" ? "#48c774" : "#ff4757" }}>
                    {t.type === "income" ? "+" : "-"}₹{t.amount.toFixed(2)}
                  </span>
                
<button className="action-btn edit-btn" onClick={() => handleEdit(t)}>
  ✏️ Edit
</button>
<button className="action-btn delete-btn" onClick={() => handleDelete(t.id)}>
  🗑️ Delete
</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer>
        <p>💰 Budget Tracker &copy; 2026 | Made with ❤️ by Dawn202x</p>
      </footer>
    </div>
  )
}

export default App