import React, { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#3B82F6"];

function App() {
  const [expenses, setExpenses] = useState([]);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");

  const fetchExpenses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/expenses");
      setExpenses(res.data);
    } catch (err) {
      console.error("Error fetching expenses", err);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const addExpense = async () => {
    if (!label || !amount) return alert("Please fill all fields");
    try {
      const res = await axios.post("http://localhost:5000/expenses", {
        label,
        amount: Number(amount),
      });
      setExpenses([res.data, ...expenses]);
      setLabel("");
      setAmount("");
    } catch (err) {
      console.error("Error adding expense", err);
    }
  };

  const chartData = Object.values(
    expenses.reduce((acc, exp) => {
      acc[exp.label] = acc[exp.label] || { name: exp.label, value: 0 };
      acc[exp.label].value += exp.amount;
      return acc;
    }, {})
  );

  const maxCategory = chartData.reduce(
    (prev, curr) => (curr.value > prev.value ? curr : prev),
    { name: "", value: 0 }
  );

  const totalSpend = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1605902711622-cfb43c44367f?auto=format&fit=crop&w=1470&q=80')",
      }}
    >
      <div className="min-h-screen bg-black/60 p-6">
        <h1 className="text-4xl text-yellow-400 font-bold text-center mb-8">
          💸 Expenzo Dashboard
        </h1>

        {/* Row 1: Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-6">
          <div className="bg-white/90 rounded-xl shadow-md p-6 text-center">
            <h2 className="text-gray-600">Total Spent</h2>
            <p className="text-2xl font-semibold text-gray-900">₹{totalSpend}</p>
          </div>
          <div className="bg-white/90 rounded-xl shadow-md p-6 text-center">
            <h2 className="text-gray-600">Highest Category</h2>
            <p className="text-lg font-semibold text-gray-900">
              {maxCategory.name
                ? `${maxCategory.name} (₹${maxCategory.value})`
                : "No data yet"}
            </p>
          </div>
        </div>

        {/* Row 2: Chart + Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-6">
          {/* Pie Chart */}
          <div className="bg-white/90 rounded-xl shadow-md p-6 flex flex-col items-center">
            <h2 className="text-lg font-semibold mb-4">Expense Breakdown</h2>
            <PieChart width={300} height={300}>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke={entry.name === maxCategory.name ? "black" : ""}
                    strokeWidth={entry.name === maxCategory.name ? 3 : 1}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </div>

          {/* Add Expense Form */}
          <div className="bg-white/90 rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4">Add New Expense</h2>
            <div className="flex flex-col gap-3">
              <input
                placeholder="Label (Food, Travel...)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="border rounded-lg p-2"
              />
              <input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border rounded-lg p-2"
              />
              <button
                onClick={addExpense}
                className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500"
              >
                ➕ Add Expense
              </button>
            </div>
          </div>
        </div>

        {/* Row 3: Recent Expenses */}
        <div className="bg-white/90 rounded-xl shadow-md p-6 max-w-5xl mx-auto">
          <h2 className="text-lg font-semibold mb-4">Recent Expenses</h2>
          <ul className="space-y-2">
            {expenses.map((e) => (
              <li
                key={e._id}
                className="flex justify-between border-b pb-2 text-gray-700"
              >
                <span>{e.label}</span>
                <span className="font-semibold">₹{e.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
