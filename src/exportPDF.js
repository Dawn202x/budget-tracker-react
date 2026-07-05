import jsPDF from 'jspdf';

export function exportPDF(transactions) {
  const doc = new jsPDF();

  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  doc.setFillColor(108, 99, 255);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Budget Tracker Report", 105, 18, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text("Generated: " + new Date().toLocaleDateString("en-IN"), 105, 38, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text("Summary", 14, 50);
  doc.setDrawColor(108, 99, 255);
  doc.setLineWidth(0.5);
  doc.line(14, 52, 196, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(72, 199, 116);
  doc.text("Total Income  : Rs." + totalIncome.toFixed(2), 14, 62);

  doc.setTextColor(255, 71, 87);
  doc.text("Total Expense : Rs." + totalExpense.toFixed(2), 14, 72);

  doc.setTextColor(balance >= 0 ? 108 : 255, balance >= 0 ? 99 : 71, balance >= 0 ? 255 : 87);
  doc.setFont("helvetica", "bold");
  doc.text("Balance       : Rs." + balance.toFixed(2), 14, 82);

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text("Transactions", 14, 96);
  doc.line(14, 98, 196, 98);

  doc.setFontSize(10);
  doc.setFillColor(108, 99, 255);
  doc.rect(14, 100, 182, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.text("Type", 16, 106);
  doc.text("Category", 45, 106);
  doc.text("Amount", 100, 106);
  doc.text("Note", 135, 106);
  doc.text("Date", 168, 106);

  let y = 116;
  doc.setFont("helvetica", "normal");

  transactions.forEach((t, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(245, 245, 255);
      doc.rect(14, y - 5, 182, 8, "F");
    }

    doc.setTextColor(t.type === "income" ? 72 : 255, t.type === "income" ? 199 : 71, t.type === "income" ? 116 : 87);
    doc.text(t.type.toUpperCase(), 16, y);

    doc.setTextColor(0, 0, 0);
    doc.text(t.category, 45, y);
    doc.text("Rs." + t.amount.toFixed(2), 100, y);
    doc.text(t.note || "-", 135, y);
    doc.text((t.date || "-").substring(0, 11), 168, y);

    y += 10;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text("Budget Tracker - Made with love by Dawn202x", 105, 290, { align: "center" });

  doc.save("budget_report.pdf");
}