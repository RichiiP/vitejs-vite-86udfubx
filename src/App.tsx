import React, { useState } from 'react';
import { Download, Settings, TrendingUp, AlertTriangle, Target, Plus, X } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BudgetTracker = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7));
  const [monthlyIncome, setMonthlyIncome] = useState(5000);
  const [needsPercent, setNeedsPercent] = useState(50);
  const [wantsPercent, setWantsPercent] = useState(30);
  const [savingsPercent, setSavingsPercent] = useState(20);
  const [showSettings, setShowSettings] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [showGoals, setShowGoals] = useState(false);
  
  const [expenses, setExpenses] = useState({
    food: { amount: 0, planned: 0, category: 'Needs', items: [] },
    gifts: { amount: 0, planned: 0, category: 'Wants' },
    healthMedical: { amount: 0, planned: 0, category: 'Needs' },
    home: { amount: 0, planned: 0, category: 'Needs' },
    car: { amount: 0, planned: 0, category: 'Needs', items: [] },
    personal: { amount: 0, planned: 0, category: 'Wants', items: [] },
    subscriptions: { amount: 0, planned: 0, category: 'Wants', items: [] },
    utilities: { amount: 0, planned: 0, category: 'Needs', items: [] },
    travel: { amount: 0, planned: 0, category: 'Wants' },
    grandma: { amount: 0, planned: 0, category: 'Needs' },
    pension: { amount: 0, planned: 0, category: 'Savings' },
    investments: { amount: 0, planned: 0, category: 'Savings' },
    debt: { amount: 0, planned: 0, category: 'Needs' },
    other: { amount: 0, planned: 0, category: 'Wants' }
  });

  const [historicalData, setHistoricalData] = useState({});
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [activeDetailCategory, setActiveDetailCategory] = useState(null);
  const [newItem, setNewItem] = useState('');
  const [newItemCost, setNewItemCost] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportData, setExportData] = useState('');

  const categoryLabels = {
    food: 'Food',
    gifts: 'Gifts',
    healthMedical: 'Health/Medical',
    home: 'Home',
    car: 'Car',
    personal: 'Personal',
    subscriptions: 'Subscriptions',
    utilities: 'Utilities',
    travel: 'Travel',
    grandma: 'Grandma',
    pension: 'Pension',
    investments: 'Investments',
    debt: 'Debt',
    other: 'Other'
  };

  const detailCategories = ['food', 'car', 'personal', 'subscriptions', 'utilities'];

  // Handler functions
  const handleExpenseChange = (key, value) => {
    setExpenses(prev => ({
      ...prev,
      [key]: { ...prev[key], amount: parseFloat(value) || 0 }
    }));
  };

  const handleLimitChange = (key, value) => {
    setExpenses(prev => ({
      ...prev,
      [key]: { ...prev[key], planned: parseFloat(value) || 0 }
    }));
  };

  const handleCategoryChange = (key, category) => {
    setExpenses(prev => ({
      ...prev,
      [key]: { ...prev[key], category }
    }));
  };

  const addItem = (category) => {
    if (newItem.trim() && newItemCost) {
      const cost = parseFloat(newItemCost);
      setExpenses(prev => {
        const newItems = [...(prev[category].items || []), { name: newItem, cost }];
        const totalAmount = newItems.reduce((sum, item) => sum + item.cost, 0);
        return {
          ...prev,
          [category]: { ...prev[category], items: newItems, amount: totalAmount }
        };
      });
      setNewItem('');
      setNewItemCost('');
    }
  };

  const removeItem = (category, index) => {
    setExpenses(prev => {
      const newItems = prev[category].items.filter((_, i) => i !== index);
      const totalAmount = newItems.reduce((sum, item) => sum + item.cost, 0);
      return {
        ...prev,
        [category]: { ...prev[category], items: newItems, amount: totalAmount }
      };
    });
  };

  const saveMonthData = () => {
    setHistoricalData(prev => ({
      ...prev,
      [currentMonth]: {
        income: monthlyIncome,
        expenses: JSON.parse(JSON.stringify(expenses)),
        totals: calculateTotals()
      }
    }));
    alert(`Data saved for ${currentMonth}`);
  };

  const addSavingsGoal = () => {
    const goalName = prompt("Enter goal name (e.g., Emergency Fund):");
    const targetAmount = prompt("Enter target amount:");
    const targetDate = prompt("Enter target date (YYYY-MM):");
    
    if (goalName && targetAmount && targetDate) {
      setSavingsGoals(prev => [...prev, {
        id: Date.now(),
        name: goalName,
        target: parseFloat(targetAmount),
        current: 0,
        targetDate: targetDate
      }]);
    }
  };

  const updateGoalProgress = (id, amount) => {
    setSavingsGoals(prev => prev.map(goal => 
      goal.id === id ? { ...goal, current: parseFloat(amount) || 0 } : goal
    ));
  };

  const deleteGoal = (id) => {
    setSavingsGoals(prev => prev.filter(goal => goal.id !== id));
  };

  // Calculation functions
  const calculateTotals = () => {
    let needs = 0, wants = 0, savings = 0;
    Object.values(expenses).forEach(expense => {
      if (expense.category === 'Needs') needs += expense.amount;
      else if (expense.category === 'Wants') wants += expense.amount;
      else if (expense.category === 'Savings') savings += expense.amount;
    });
    return { needs, wants, savings, total: needs + wants + savings };
  };

  const totals = calculateTotals();
  const budgetTargets = {
    needs: (monthlyIncome * needsPercent) / 100,
    wants: (monthlyIncome * wantsPercent) / 100,
    savings: (monthlyIncome * savingsPercent) / 100
  };

  const getAlertLevel = (actual, planned) => {
    if (planned === 0) return null;
    const percent = (actual / planned) * 100;
    if (percent >= 100) return { level: 'danger', message: 'OVER BUDGET!', color: 'bg-red-50 border-l-4 border-red-500', textColor: 'text-red-600' };
    if (percent >= 90) return { level: 'warning', message: '90% of budget', color: 'bg-orange-50 border-l-4 border-orange-500', textColor: 'text-orange-600' };
    if (percent >= 75) return { level: 'caution', message: '75% of budget', color: 'bg-yellow-50 border-l-4 border-yellow-500', textColor: 'text-yellow-700' };
    return null;
  };

  const getPercentageColor = (spent, budget) => {
    const percent = (spent / budget) * 100;
    if (percent > 100) return 'text-red-600';
    if (percent > 90) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getTrendData = () => {
    const months = Object.keys(historicalData).sort().slice(-6);
    return months.map(month => ({
      month: month.slice(5, 7) + '/' + month.slice(2, 4),
      Needs: historicalData[month].totals.needs,
      Wants: historicalData[month].totals.wants,
      Savings: historicalData[month].totals.savings
    }));
  };

  const getCategoryTrendData = () => {
    const months = Object.keys(historicalData).sort().slice(-6);
    return months.map(month => {
      const data = { month: month.slice(5, 7) + '/' + month.slice(2, 4) };
      Object.keys(categoryLabels).forEach(key => {
        data[categoryLabels[key]] = historicalData[month].expenses[key].amount;
      });
      return data;
    });
  };

  // Export/Import functions
  const exportToJSON = () => {
    const data = {
      currentMonth,
      monthlyIncome,
      needsPercent,
      wantsPercent,
      savingsPercent,
      expenses,
      historicalData,
      savingsGoals,
      exportDate: new Date().toISOString()
    };
    
    const jsonString = JSON.stringify(data, null, 2);
    
    try {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `budget_tracker_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setExportData(jsonString);
      setShowExportModal(true);
    }
  };

  const exportToCSV = () => {
    let csv = 'Category,Item,Planned,Actual,Budget Category\n';
    Object.entries(expenses).forEach(([key, value]) => {
      if (value.items && value.items.length > 0) {
        value.items.forEach(item => {
          csv += `${categoryLabels[key]},${item.name},${value.planned},${item.cost},${value.category}\n`;
        });
      } else {
        csv += `${categoryLabels[key]},,${value.planned},${value.amount},${value.category}\n`;
      }
    });
    csv += `\nMonthly Income,,,${monthlyIncome}\n`;
    csv += `Total Expenses,,,${totals.total}\n`;
    csv += `Remaining,,,${monthlyIncome - totals.total}\n`;
    
    try {
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `budget_tracker_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setExportData(csv);
      setShowExportModal(true);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(exportData).then(() => {
      alert('Data copied to clipboard! You can now paste it into a text file.');
    }).catch(() => {
      alert('Please manually copy the text below');
    });
  };

  const importFromJSON = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (data.currentMonth) setCurrentMonth(data.currentMonth);
        if (data.monthlyIncome) setMonthlyIncome(data.monthlyIncome);
        if (data.needsPercent) setNeedsPercent(data.needsPercent);
        if (data.wantsPercent) setWantsPercent(data.wantsPercent);
        if (data.savingsPercent) setSavingsPercent(data.savingsPercent);
        if (data.expenses) setExpenses(data.expenses);
        if (data.historicalData) setHistoricalData(data.historicalData);
        if (data.savingsGoals) setSavingsGoals(data.savingsGoals);
        
        alert('Budget data imported successfully!');
      } catch (error) {
        alert('Error importing file. Please make sure it is a valid budget tracker file.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          
          {/* Export Modal */}
          {showExportModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl p-6 max-w-4xl w-full max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Export Data</h2>
                  <button
                    onClick={() => setShowExportModal(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                  >
                    <X size={24} />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Copy the text below and save it to a file on your computer. For JSON files, save with .json extension. For CSV, save with .csv extension.
                </p>
                <textarea
                  value={exportData}
                  readOnly
                  className="flex-1 w-full p-4 border border-gray-300 rounded-lg font-mono text-sm mb-4 overflow-auto"
                  style={{ minHeight: '400px' }}
                />
                <div className="flex gap-3">
                  <button
                    onClick={copyToClipboard}
                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                  >
                    Copy to Clipboard
                  </button>
                  <button
                    onClick={() => setShowExportModal(false)}
                    className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Monthly Budget Tracker</h1>
              <input
                type="month"
                value={currentMonth}
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="mt-2 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer font-medium">
                <Download size={18} />
                Import
                <input
                  type="file"
                  accept=".json"
                  onChange={importFromJSON}
                  className="hidden"
                />
              </label>
              <button
                onClick={exportToJSON}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
              >
                <Download size={18} />
                Export JSON
              </button>
              <button
                onClick={saveMonthData}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
              >
                Save Month
              </button>
              <button
                onClick={() => setShowTrends(!showTrends)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${showTrends ? 'bg-teal-700 text-white' : 'bg-teal-600 text-white hover:bg-teal-700'}`}
              >
                <TrendingUp size={18} />
                Trends
              </button>
              <button
                onClick={() => setShowGoals(!showGoals)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${showGoals ? 'bg-amber-700 text-white' : 'bg-amber-600 text-white hover:bg-amber-700'}`}
              >
                <Target size={18} />
                Goals
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${showSettings ? 'bg-indigo-700 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
              >
                <Settings size={18} />
                Settings
              </button>
            </div>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div className="mb-8 p-6 bg-indigo-50 rounded-xl border border-indigo-100">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Budget Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Income ($)
                  </label>
                  <input
                    type="number"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Needs (%)
                  </label>
                  <input
                    type="number"
                    value={needsPercent}
                    onChange={(e) => setNeedsPercent(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Wants (%)
                  </label>
                  <input
                    type="number"
                    value={wantsPercent}
                    onChange={(e) => setWantsPercent(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Savings (%)
                  </label>
                  <input
                    type="number"
                    value={savingsPercent}
                    onChange={(e) => setSavingsPercent(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className={`mt-4 text-sm font-medium ${needsPercent + wantsPercent + savingsPercent === 100 ? 'text-green-600' : 'text-red-600'}`}>
                Total: {needsPercent + wantsPercent + savingsPercent}% 
                {needsPercent + wantsPercent + savingsPercent !== 100 && (
                  <span className="ml-2">⚠ Should equal 100%</span>
                )}
              </div>
            </div>
          )}

          {/* Goals Panel */}
          {showGoals && (
            <div className="mb-8 p-6 bg-amber-50 rounded-xl border border-amber-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Savings Goals</h2>
                <button
                  onClick={addSavingsGoal}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium"
                >
                  <Plus size={18} />
                  Add Goal
                </button>
              </div>
              
              {savingsGoals.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savingsGoals.map(goal => {
                    const progress = (goal.current / goal.target) * 100;
                    return (
                      <div key={goal.id} className="bg-white p-4 rounded-lg border border-amber-200 shadow-sm">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-800">{goal.name}</h3>
                            <p className="text-sm text-gray-600">Target: {goal.targetDate}</p>
                          </div>
                          <button
                            onClick={() => deleteGoal(goal.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                        <div className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium">${goal.current.toFixed(2)}</span>
                            <span className="font-medium">${goal.target.toFixed(2)}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className={`h-2.5 rounded-full ${progress >= 100 ? 'bg-green-500' : 'bg-amber-500'}`}
                              style={{ width: `${Math.min(progress, 100)}%` }}
                            ></div>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{progress.toFixed(1)}% complete</p>
                        </div>
                        <input
                          type="number"
                          value={goal.current}
                          onChange={(e) => updateGoalProgress(goal.id, e.target.value)}
                          placeholder="Current amount"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-amber-200">
                  <Target size={48} className="mx-auto mb-3 text-amber-400" />
                  <p>No savings goals yet. Add your first goal!</p>
                </div>
              )}
            </div>
          )}

          {/* Trends Panel */}
          {showTrends && Object.keys(historicalData).length > 0 && (
            <div className="mb-8 p-6 bg-teal-50 rounded-xl border border-teal-100">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Spending Trends</h2>
              
              <div className="bg-white p-4 rounded-lg mb-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Budget Categories Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getTrendData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="Needs" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="Wants" stroke="#a855f7" strokeWidth={2} />
                    <Line type="monotone" dataKey="Savings" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Category Comparison</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={getCategoryTrendData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {Object.values(categoryLabels).map((label, idx) => (
                      <Bar key={label} dataKey={label} fill={`hsl(${idx * 25}, 70%, 60%)`} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Budget Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Needs ({needsPercent}%)</h3>
              <div className="text-3xl font-bold text-blue-700">${totals.needs.toFixed(2)}</div>
              <div className="text-sm text-gray-600 mt-1">Budget: ${budgetTargets.needs.toFixed(2)}</div>
              <div className={`text-sm font-semibold mt-1 ${getPercentageColor(totals.needs, budgetTargets.needs)}`}>
                {((totals.needs / budgetTargets.needs) * 100).toFixed(1)}% used
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-xl p-6 border border-purple-100">
              <h3 className="text-lg font-semibold text-purple-900 mb-2">Wants ({wantsPercent}%)</h3>
              <div className="text-3xl font-bold text-purple-700">${totals.wants.toFixed(2)}</div>
              <div className="text-sm text-gray-600 mt-1">Budget: ${budgetTargets.wants.toFixed(2)}</div>
              <div className={`text-sm font-semibold mt-1 ${getPercentageColor(totals.wants, budgetTargets.wants)}`}>
                {((totals.wants / budgetTargets.wants) * 100).toFixed(1)}% used
              </div>
            </div>
            
            <div className="bg-green-50 rounded-xl p-6 border border-green-100">
              <h3 className="text-lg font-semibold text-green-900 mb-2">Savings ({savingsPercent}%)</h3>
              <div className="text-3xl font-bold text-green-700">${totals.savings.toFixed(2)}</div>
              <div className="text-sm text-gray-600 mt-1">Budget: ${budgetTargets.savings.toFixed(2)}</div>
              <div className={`text-sm font-semibold mt-1 ${getPercentageColor(totals.savings, budgetTargets.savings)}`}>
                {((totals.savings / budgetTargets.savings) * 100).toFixed(1)}% used
              </div>
            </div>
          </div>

          {/* Expense Details Table */}
          <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Expense Details</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Planned ($)</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actual ($)</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Difference</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Budget Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(expenses).map(([key, value]) => {
                    const alert = getAlertLevel(value.amount, value.planned);
                    const difference = value.amount - value.planned;
                    return (
                      <tr key={key} className={`border-b border-gray-200 hover:bg-white transition ${alert ? alert.color : ''}`}>
                        <td className="py-3 px-4 font-medium text-gray-800">
                          {categoryLabels[key]}
                          {detailCategories.includes(key) && (
                            <button
                              onClick={() => setActiveDetailCategory(activeDetailCategory === key ? null : key)}
                              className="ml-2 text-sm text-indigo-600 hover:text-indigo-800 underline font-medium"
                            >
                              {activeDetailCategory === key ? 'Hide' : 'Details'}
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            value={value.planned || ''}
                            onChange={(e) => handleLimitChange(key, e.target.value)}
                            placeholder="0.00"
                            className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </td>
                        <td className="py-3 px-4">
                          {detailCategories.includes(key) ? (
                            <div className="font-semibold text-gray-700">${value.amount.toFixed(2)}</div>
                          ) : (
                            <input
                              type="number"
                              value={value.amount || ''}
                              onChange={(e) => handleExpenseChange(key, e.target.value)}
                              placeholder="0.00"
                              className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {value.planned > 0 && (
                            <span className={`font-semibold ${difference > 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {difference > 0 ? '+' : ''}{difference.toFixed(2)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={value.category}
                            onChange={(e) => handleCategoryChange(key, e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="Needs">Needs</option>
                            <option value="Wants">Wants</option>
                            <option value="Savings">Savings</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          {alert && (
                            <div className="flex items-center gap-2">
                              <AlertTriangle size={16} className={alert.textColor} />
                              <span className={`text-sm font-semibold ${alert.textColor}`}>{alert.message}</span>
                            </div>
                          )}
                          {!alert && value.planned > 0 && (
                            <span className="text-sm text-green-600 font-semibold">✓ On track</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Item Details Panel */}
          {activeDetailCategory && (
            <div className="bg-blue-50 rounded-xl p-6 mb-8 border border-blue-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                {categoryLabels[activeDetailCategory]} - Itemized Purchases
              </h3>
              
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="text"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Item name"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  onKeyPress={(e) => e.key === 'Enter' && addItem(activeDetailCategory)}
                />
                <input
                  type="number"
                  value={newItemCost}
                  onChange={(e) => setNewItemCost(e.target.value)}
                  placeholder="Cost"
                  className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  onKeyPress={(e) => e.key === 'Enter' && addItem(activeDetailCategory)}
                />
                <button
                  onClick={() => addItem(activeDetailCategory)}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
                >
                  <Plus size={18} />
                  Add
                </button>
              </div>

              {expenses[activeDetailCategory].items && expenses[activeDetailCategory].items.length > 0 ? (
                <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Item</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Cost</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-700">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses[activeDetailCategory].items.map((item, index) => (
                        <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-800">{item.name}</td>
                          <td className="py-3 px-4 text-right text-gray-800 font-medium">${item.cost.toFixed(2)}</td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => removeItem(activeDetailCategory, index)}
                              className="text-red-600 hover:text-red-800 font-semibold text-sm"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-semibold">
                        <td className="py-3 px-4 text-gray-800">Total</td>
                        <td className="py-3 px-4 text-right text-gray-800">${expenses[activeDetailCategory].amount.toFixed(2)}</td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-blue-200">
                  No items added yet. Add your first item above!
                </div>
              )}
            </div>
          )}

          {/* Summary Footer */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-sm opacity-90">Monthly Income</div>
                <div className="text-2xl font-bold">${monthlyIncome.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm opacity-90">Total Expenses</div>
                <div className="text-2xl font-bold">${totals.total.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm opacity-90">Remaining</div>
                <div className={`text-2xl font-bold ${monthlyIncome - totals.total < 0 ? 'text-red-300' : 'text-white'}`}>
                  ${(monthlyIncome - totals.total).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetTracker;