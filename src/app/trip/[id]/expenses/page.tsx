"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { getTripById, getExpenses, saveExpense, deleteExpense } from "@/lib/storage";
import { Trip, Expense, ExpenseCategory } from "@/lib/types";
import {
  formatCurrency, calculateSettlement, getCategoryIcon,
  getCategoryColor, EXPENSE_CATEGORIES
} from "@/lib/utils";
import {
  Plus, Wallet, Trash2, X, Check, ChevronDown,
  ArrowRight, TrendingUp, Users, DollarSign, PieChart
} from "lucide-react";
import {
  PieChart as RechartsPie, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#f97316", "#10b981", "#ec4899", "#f59e0b", "#ef4444", "#06b6d4", "#64748b"];

type Tab = "expenses" | "summary" | "settle";

export default function ExpensesPage() {
  const params = useParams();
  const tripId = params.id as string;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tab, setTab] = useState<Tab>("expenses");
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formDesc, setFormDesc] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formCategory, setFormCategory] = useState<ExpenseCategory>("food");
  const [formPaidBy, setFormPaidBy] = useState("");
  const [formSplitBetween, setFormSplitBetween] = useState<string[]>([]);
  const [formNotes, setFormNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadData = useCallback(() => {
    const t = getTripById(tripId);
    setTrip(t);
    if (t) {
      setFormPaidBy(t.travelers[0]?.name || "");
      setFormSplitBetween(t.travelers.map((tr) => tr.name));
    }
    setExpenses(getExpenses(tripId));
  }, [tripId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = () => {
    if (!formDesc.trim() || !formAmount || parseFloat(formAmount) <= 0) return;

    const expense: Expense = {
      id: editingId || uuidv4(),
      tripId,
      date: formDate,
      description: formDesc,
      amount: parseFloat(formAmount),
      currency: trip?.currency || "USD",
      category: formCategory,
      paidBy: formPaidBy,
      splitBetween: formSplitBetween.length > 0 ? formSplitBetween : [formPaidBy],
      notes: formNotes,
      createdAt: new Date().toISOString(),
    };

    saveExpense(tripId, expense);
    setExpenses(getExpenses(tripId));
    resetForm();
  };

  const resetForm = () => {
    setFormDesc("");
    setFormAmount("");
    setFormNotes("");
    setFormCategory("food");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormPaidBy(trip?.travelers[0]?.name || "");
    setFormSplitBetween(trip?.travelers.map((t) => t.name) || []);
    setEditingId(null);
    setShowForm(false);
  };

  const handleDelete = (expenseId: string) => {
    if (confirm("Delete this expense?")) {
      deleteExpense(tripId, expenseId);
      setExpenses(getExpenses(tripId));
    }
  };

  const handleEdit = (expense: Expense) => {
    setFormDate(expense.date);
    setFormDesc(expense.description);
    setFormAmount(expense.amount.toString());
    setFormCategory(expense.category);
    setFormPaidBy(expense.paidBy);
    setFormSplitBetween(expense.splitBetween);
    setFormNotes(expense.notes || "");
    setEditingId(expense.id);
    setShowForm(true);
  };

  const toggleSplitPerson = (name: string) => {
    setFormSplitBetween((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  if (!trip) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const currency = trip.currency;

  // Category breakdown
  const categoryData = EXPENSE_CATEGORIES.map((cat) => ({
    name: cat,
    value: expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + e.amount, 0),
    icon: getCategoryIcon(cat),
  })).filter((d) => d.value > 0);

  // Per-person spending
  const personData = trip.travelers.map((t) => ({
    name: t.name,
    paid: expenses.filter((e) => e.paidBy === t.name).reduce((sum, e) => sum + e.amount, 0),
  }));

  // Settlement
  const settlement = calculateSettlement(expenses, trip.travelers, currency);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Expenses</h1>
          <p className="text-slate-500">{trip.name} · {expenses.length} expense{expenses.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Spent", value: formatCurrency(totalExpenses, currency), icon: DollarSign, color: "text-blue-600 bg-blue-50" },
          { label: "Per Person", value: formatCurrency(settlement.perPersonShare, currency), icon: Users, color: "text-purple-600 bg-purple-50" },
          { label: "Transactions", value: expenses.length.toString(), icon: TrendingUp, color: "text-green-600 bg-green-50" },
          { label: "Budget", value: trip.totalBudget ? formatCurrency(trip.totalBudget, currency) : "Not set", icon: Wallet, color: "text-orange-600 bg-orange-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className={`w-8 h-8 ${color} rounded-lg flex items-center justify-center mb-2`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-xs text-slate-500 mb-0.5">{label}</div>
            <div className="font-bold text-slate-900 text-sm truncate">{value}</div>
          </div>
        ))}
      </div>

      {/* Budget Progress */}
      {trip.totalBudget && trip.totalBudget > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-600">Budget Used</span>
            <span className={`font-semibold ${totalExpenses > trip.totalBudget ? "text-red-600" : "text-slate-900"}`}>
              {formatCurrency(totalExpenses, currency)} / {formatCurrency(trip.totalBudget, currency)}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${totalExpenses > trip.totalBudget ? "bg-red-500" : totalExpenses / trip.totalBudget > 0.8 ? "bg-yellow-500" : "bg-green-500"}`}
              style={{ width: `${Math.min((totalExpenses / trip.totalBudget) * 100, 100)}%` }}
            />
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {totalExpenses > trip.totalBudget
              ? `Over budget by ${formatCurrency(totalExpenses - trip.totalBudget, currency)}`
              : `${formatCurrency(trip.totalBudget - totalExpenses, currency)} remaining`}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6">
        {([["expenses", "Expenses"], ["summary", "Summary"], ["settle", "Settlement"]] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${tab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Expenses Tab */}
      {tab === "expenses" && (
        <div className="space-y-3">
          {expenses.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <Wallet className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-900 mb-1">No expenses yet</h3>
              <p className="text-slate-500 text-sm mb-4">Track your trip spending by adding expenses</p>
              <button
                onClick={() => { resetForm(); setShowForm(true); }}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add First Expense
              </button>
            </div>
          ) : (
            expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((expense) => (
              <div key={expense.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 group">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${getCategoryColor(expense.category).split(" ")[0]}`}>
                  {getCategoryIcon(expense.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 truncate">{expense.description}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${getCategoryColor(expense.category)}`}>
                      {expense.category}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    {" · "}Paid by {expense.paidBy}
                    {expense.splitBetween.length > 1 && ` · Split ${expense.splitBetween.length} ways`}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-bold text-slate-900">{formatCurrency(expense.amount, currency)}</div>
                  <div className="text-xs text-slate-400">
                    {expense.splitBetween.length > 1
                      ? `${formatCurrency(expense.amount / expense.splitBetween.length, currency)}/person`
                      : ""}
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(expense)}
                    className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Summary Tab */}
      {tab === "summary" && expenses.length > 0 && (
        <div className="space-y-6">
          {/* Category Pie Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-slate-500" /> Spending by Category
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {categoryData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value, currency)} />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {categoryData.map((cat, idx) => (
                <div key={cat.name} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[idx % COLORS.length] }} />
                  <span className="text-slate-600 capitalize flex-1 truncate">{cat.name}</span>
                  <span className="font-medium text-slate-900">{formatCurrency(cat.value, currency)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Per-person bar chart */}
          {trip.travelers.length > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Spending per Traveler</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={personData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value: number) => formatCurrency(value, currency)} />
                    <Bar dataKey="paid" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "summary" && expenses.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500">Add expenses to see the summary</p>
        </div>
      )}

      {/* Settlement Tab */}
      {tab === "settle" && (
        <div className="space-y-4">
          {expenses.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500">Add expenses to calculate settlements</p>
            </div>
          ) : (
            <>
              {/* Balances */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900 mb-3">Balance Summary</h3>
                <div className="space-y-2">
                  {Object.entries(settlement.balances).map(([person, balance]) => (
                    <div key={person} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-teal-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {person[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-700">{person}</span>
                      </div>
                      <span className={`font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {balance >= 0 ? "+" : ""}{formatCurrency(balance, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Who pays whom */}
              {settlement.settlements.length > 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-semibold text-slate-900 mb-3">Settlement Plan</h3>
                  <div className="space-y-3">
                    {settlement.settlements.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                        <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-bold">
                          {s.from[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{s.from}</span>
                        <ArrowRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        <div className="w-7 h-7 bg-green-100 rounded-full flex items-center justify-center text-green-700 text-xs font-bold">
                          {s.to[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{s.to}</span>
                        <div className="ml-auto font-bold text-blue-700">{formatCurrency(s.amount, currency)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center">
                  <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-green-700">All settled up!</p>
                  <p className="text-green-600 text-sm mt-1">Everyone has paid equally</p>
                </div>
              )}

              <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-600">
                <div className="flex justify-between mb-1">
                  <span>Total Expenses</span>
                  <span className="font-semibold">{formatCurrency(settlement.totalExpenses, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Per Person Share</span>
                  <span className="font-semibold">{formatCurrency(settlement.perPersonShare, currency)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Add Expense Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">{editingId ? "Edit Expense" : "Add Expense"}</h2>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
                <input
                  type="text"
                  placeholder="e.g. Dinner at local restaurant"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount * ({trip.currency})</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                <div className="flex flex-wrap gap-1.5">
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFormCategory(cat)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all capitalize ${
                        formCategory === cat
                          ? getCategoryColor(cat) + " border-transparent"
                          : "border-slate-200 text-slate-600 hover:border-blue-300"
                      }`}
                    >
                      {getCategoryIcon(cat)} {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Paid By</label>
                <div className="flex flex-wrap gap-2">
                  {trip.travelers.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setFormPaidBy(t.name)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                        formPaidBy === t.name
                          ? "bg-blue-600 text-white border-blue-600"
                          : "border-slate-200 text-slate-600 hover:border-blue-300"
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {trip.travelers.length > 1 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Split Between</label>
                  <div className="flex flex-wrap gap-2">
                    {trip.travelers.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => toggleSplitPerson(t.name)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                          formSplitBetween.includes(t.name)
                            ? "bg-teal-500 text-white border-teal-500"
                            : "border-slate-200 text-slate-600 hover:border-teal-300"
                        }`}
                      >
                        {formSplitBetween.includes(t.name) && <Check className="w-3 h-3" />}
                        {t.name}
                      </button>
                    ))}
                  </div>
                  {formSplitBetween.length > 0 && formAmount && (
                    <p className="text-xs text-slate-400 mt-1">
                      {formatCurrency(parseFloat(formAmount) / formSplitBetween.length, currency)} per person
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes (optional)</label>
                <input
                  type="text"
                  placeholder="Any additional notes"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={resetForm}
                  className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formDesc.trim() || !formAmount || parseFloat(formAmount) <= 0}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {editingId ? "Update" : "Add Expense"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
