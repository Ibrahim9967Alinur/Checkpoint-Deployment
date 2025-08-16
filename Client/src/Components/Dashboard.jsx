import { useState } from "react";

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Income");
  const [desc, setDesc] = useState("");

  // Calculate totals
  const income = transactions
    .filter((t) => t.type === "Income")
    .reduce((acc, curr) => acc + curr.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "Expense")
    .reduce((acc, curr) => acc + curr.amount, 0);
  const balance = income - expense;

  // Handle form submission
  const addTransaction = (e) => {
    e.preventDefault();
    if (!amount || !desc) return;

    const newTransaction = {
      id: Date.now(),
      amount: parseFloat(amount),
      type,
      desc,
      date: new Date().toLocaleDateString(),
    };

    setTransactions([newTransaction, ...transactions]);
    setAmount("");
    setDesc("");
  };

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      {/* Balance, Income, Expense */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-100 p-6 rounded-xl shadow text-center">
          <h3 className="text-lg font-semibold">Balance</h3>
          <p className="text-2xl font-bold text-blue-700">${balance}</p>
        </div>
        <div className="bg-green-100 p-6 rounded-xl shadow text-center">
          <h3 className="text-lg font-semibold">Income</h3>
          <p className="text-2xl font-bold text-green-700">${income}</p>
        </div>
        <div className="bg-red-100 p-6 rounded-xl shadow text-center">
          <h3 className="text-lg font-semibold">Expense</h3>
          <p className="text-2xl font-bold text-red-700">${expense}</p>
        </div>
      </div>

      {/* Transaction Input Form */}
      <form
        onSubmit={addTransaction}
        className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
      >
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          className="p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>
        <input
          type="text"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description"
          className="p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
          Add
        </button>
      </form>

      {/* Transactions Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 p-2">Date</th>
              <th className="border border-gray-300 p-2">Type</th>
              <th className="border border-gray-300 p-2">Description</th>
              <th className="border border-gray-300 p-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length > 0 ? (
              transactions.map((t) => (
                <tr key={t.id} className="text-center">
                  <td className="border border-gray-300 p-2">{t.date}</td>
                  <td
                    className={`border border-gray-300 p-2 font-semibold ${
                      t.type === "Income" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {t.type}
                  </td>
                  <td className="border border-gray-300 p-2">{t.desc}</td>
                  <td className="border border-gray-300 p-2">${t.amount}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-gray-500 p-4 text-center italic"
                >
                  No transactions recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

