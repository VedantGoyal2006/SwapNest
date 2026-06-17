import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, 
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend 
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { BarChart3, Database, Repeat, Users, Award, TrendingUp } from 'lucide-react';

// Register Chart.js elements
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, ArcElement, Title, Tooltip, Legend
);

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/analytics/dashboard');
        if (data.success) {
          setData(data);
        }
      } catch (err) {
        setError('Failed to fetch analytics records.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-darkBg flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
          <p>{error || 'No analytics data available.'}</p>
        </div>
        <Footer />
      </div>
    );
  }

  const { stats, mostBorrowedItems, mostActiveLenders, departmentStats, monthlyTransactions } = data;

  // Chart 1: Monthly Transactions (Line Chart)
  const lineChartData = {
    labels: monthlyTransactions.map((tx) => `${tx._id.month}/${tx._id.year}`),
    datasets: [
      {
        label: 'Transaction Amount (₹)',
        data: monthlyTransactions.map((tx) => tx.totalAmount),
        borderColor: '#6366F1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  // Chart 2: Department-wise Stats (Doughnut Chart)
  const doughnutChartData = {
    labels: departmentStats.map((dep) => dep._id || 'General'),
    datasets: [
      {
        data: departmentStats.map((dep) => dep.borrowCount),
        backgroundColor: [
          '#6366F1', // Indigo
          '#8B5CF6', // Purple
          '#EC4899', // Pink
          '#10B981', // Emerald
          '#F59E0B', // Amber
          '#3B82F6', // Blue
          '#6B7280', // Gray
        ],
        borderWidth: 1,
        borderColor: '#10111A',
      },
    ],
  };

  // Chart 3: Active Lenders (Bar Chart)
  const barChartData = {
    labels: mostActiveLenders.map((lender) => lender.name),
    datasets: [
      {
        label: 'Lending Transactions',
        data: mostActiveLenders.map((lender) => lender.lendCount),
        backgroundColor: '#8B5CF6',
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#9CA3AF',
          font: { size: 10 },
        },
      },
    },
    scales: {
      x: {
        grid: { color: '#1E202C' },
        ticks: { color: '#9CA3AF', font: { size: 9 } },
      },
      y: {
        grid: { color: '#1E202C' },
        ticks: { color: '#9CA3AF', font: { size: 9 } },
      },
    },
  };

  return (
    <div className="min-h-screen bg-darkBg flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-10 w-full flex-1 animate-fade-in space-y-8">
        <h1 className="font-outfit text-3xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-indigo-400" />
          Campus Analytics
        </h1>
        <p className="text-gray-400 text-xs">
          Analyze sharing metrics, active borrowers, department-wise stats, and payment volumes across SwapNest.
        </p>

        {/* Global Statistics Cards */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Card 1: Listings */}
          <div className="bg-darkCard border border-darkBorder p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-semibold">Total Listings</span>
              <span className="text-xl font-bold text-white">{stats.totalListedItems}</span>
            </div>
          </div>

          {/* Card 2: Transactions */}
          <div className="bg-darkCard border border-darkBorder p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
              <Repeat className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-semibold">Transactions</span>
              <span className="text-xl font-bold text-white">{stats.totalTransactions}</span>
            </div>
          </div>

          {/* Card 3: Users */}
          <div className="bg-darkCard border border-darkBorder p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 bg-yellow-500/10 text-yellow-400 rounded-xl flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-semibold">Students</span>
              <span className="text-xl font-bold text-white">{stats.totalUsers}</span>
            </div>
          </div>

          {/* Card 4: Active Requests */}
          <div className="bg-darkCard border border-darkBorder p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 bg-rose-500/10 text-rose-400 rounded-xl flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-semibold">Active Borrows</span>
              <span className="text-xl font-bold text-white">{stats.activeRequests}</span>
            </div>
          </div>

        </section>

        {/* Charts Grids */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Chart 1: Monthly Transacted Values */}
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-5 space-y-4">
            <h3 className="font-outfit font-bold text-white text-sm">Monthly Transaction Flow (INR)</h3>
            <div className="h-64 relative">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </div>

          {/* Chart 2: Active Lenders */}
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-5 space-y-4">
            <h3 className="font-outfit font-bold text-white text-sm">Top Campus Lenders</h3>
            <div className="h-64 relative">
              <Bar data={barChartData} options={chartOptions} />
            </div>
          </div>

          {/* Chart 3: Department-wise distribution */}
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-5 space-y-4">
            <h3 className="font-outfit font-bold text-white text-sm">Department Lending Shares</h3>
            <div className="h-64 relative flex items-center justify-center">
              <div className="w-48 h-48">
                <Doughnut 
                  data={doughnutChartData} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { labels: { color: '#9CA3AF', font: { size: 9 } } } }
                  }} 
                />
              </div>
            </div>
          </div>

          {/* Table 4: Most Borrowed Items on campus */}
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <h3 className="font-outfit font-bold text-white text-sm flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-400" />
              Most Borrowed Campus Items
            </h3>
            
            <div className="flex-1 overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-darkBorder text-[10px] text-gray-500 font-bold uppercase">
                    <th className="pb-2">Item Title</th>
                    <th className="pb-2">Category</th>
                    <th className="pb-2 text-right">Lend Frequency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkBorder/40">
                  {mostBorrowedItems.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-gray-400 font-light">No borrowings completed yet.</td>
                    </tr>
                  ) : (
                    mostBorrowedItems.map((item, idx) => (
                      <tr key={idx} className="text-xs text-gray-300">
                        <td className="py-2.5 font-medium text-white">{item.title}</td>
                        <td className="py-2.5">{item.category}</td>
                        <td className="py-2.5 text-right font-semibold text-indigo-400">{item.borrowCount} times</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </section>

      </main>

      <Footer />
    </div>
  );
};

export default Analytics;
