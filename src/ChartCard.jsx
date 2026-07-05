import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

function ChartCard({ totalIncome, totalExpense }) {
  const data = {
    labels: ["Income", "Expense"],
    datasets: [{
      data: [totalIncome, totalExpense],
      backgroundColor: ["#48c774", "#ff4757"],
      borderColor: ["#fff", "#fff"],
      borderWidth: 3
    }]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: { font: { size: 14 }, padding: 20 }
      },
      tooltip: {
        callbacks: {
          label: (context) => " ₹" + context.parsed.toFixed(2)
        }
      }
    }
  };

  return (
    <section className="chart-section">
      <h3>📊 Income vs Expense</h3>
      <Doughnut data={data} options={options} />
    </section>
  );
}

export default ChartCard;