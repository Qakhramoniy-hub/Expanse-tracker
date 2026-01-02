import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function ExpenseTracker() {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({
    nomi: "",
    miqdori: "",
    sana: new Date().toISOString().split("T")[0],
  });

  // LocalStorage'dan ma'lumotlarni yuklash
  useEffect(() => {
    const savedExpenses = localStorage.getItem("expenses");
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
  }, []);

  // LocalStorage'ga saqlash
  useEffect(() => {
    if (expenses.length > 0 || localStorage.getItem("expenses")) {
      localStorage.setItem("expenses", JSON.stringify(expenses));
    }
  }, [expenses]);

  // Xarajat qo'shish
  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.nomi && formData.miqdori && formData.sana) {
      const newExpense = {
        id: Date.now(),
        nomi: formData.nomi,
        miqdori: parseFloat(formData.miqdori),
        sana: formData.sana,
      };
      setExpenses([...expenses, newExpense]);
      setFormData({
        nomi: "",
        miqdori: "",
        sana: new Date().toISOString().split("T")[0],
      });
    }
  };

  // Xarajatni o'chirish
  const handleDelete = (id) => {
    setExpenses(expenses.filter((expense) => expense.id !== id));
  };

  // Umumiy xarajatni hisoblash
  const totalExpense = expenses.reduce(
    (sum, expense) => sum + expense.miqdori,
    0
  );

  // Oylik xarajatlarni guruhlash
  const getMonthlyExpenses = () => {
    const monthlyData = {};
    expenses.forEach((expense) => {
      const date = new Date(expense.sana);
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;
      const monthName = date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          oy: monthName,
          xarajat: 0,
          sortKey: monthKey,
        };
      }
      monthlyData[monthKey].xarajat += expense.miqdori;
    });

    return Object.values(monthlyData).sort((a, b) => {
      return a.sortKey.localeCompare(b.sortKey);
    });
  };

  const chartData = getMonthlyExpenses();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          💰 Xarajatlar Trackeri
        </h1>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nomi
              </label>
              <input
                type="text"
                value={formData.nomi}
                onChange={(e) =>
                  setFormData({ ...formData, nomi: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Mahsulot nomi"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Miqdori
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.miqdori}
                onChange={(e) =>
                  setFormData({ ...formData, miqdori: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sana
              </label>
              <input
                type="date"
                value={formData.sana}
                onChange={(e) =>
                  setFormData({ ...formData, sana: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            ➕ Xarajat qo'shish
          </button>
        </form>

        {/* Umumiy xarajat */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">Umumiy xarajat:</span>
            <span className="text-2xl font-bold">
              {totalExpense.toLocaleString("uz-UZ")} so'm
            </span>
          </div>
        </div>

        {/* Jadval */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                  Nomi
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                  Miqdori
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                  Sana
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                  Amallar
                </th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    Hozircha xarajatlar yo'q
                  </td>
                </tr>
              ) : (
                expenses
                  .sort((a, b) => new Date(b.sana) - new Date(a.sana))
                  .map((expense) => (
                    <tr
                      key={expense.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 border-b text-gray-800">
                        {expense.nomi}
                      </td>
                      <td className="px-4 py-3 border-b text-gray-800 font-medium">
                        {expense.miqdori.toLocaleString("uz-UZ")} so'm
                      </td>
                      <td className="px-4 py-3 border-b text-gray-600">
                        {new Date(expense.sana).toLocaleDateString("uz-UZ", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 border-b">
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm"
                        >
                          🗑️ O'chirish
                        </button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            📊 Oylik Xarajatlar Grafigi
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="oy" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip
                formatter={(value) => [
                  `${value.toLocaleString("uz-UZ")} so'm`,
                  "Xarajat",
                ]}
              />
              <Legend />
              <Bar dataKey="xarajat" fill="#6366f1" name="Xarajat (so'm)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default ExpenseTracker;
