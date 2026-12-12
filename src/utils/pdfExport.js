import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AVAILABILITY_META,
  COMPONENT_SLOTS,
  formatPriceInr,
  normalizeAvailability
} from '../data/componentsCatalog';

export function exportBuildToPdf({ build, buildName, totalWatts, totalInr, issues }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Crimson Crow report header
  doc.setFillColor(7, 15, 28);
  doc.rect(0, 0, pageWidth, 94, 'F');
  doc.setFillColor(225, 29, 72);
  doc.rect(0, 91, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('CRIMSON CROW', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text('CUSTOM PC BUILD SPECIFICATION SHEET', 40, 60);

  doc.setTextColor(226, 232, 240);
  doc.setFontSize(9.5);
  doc.text(`Build Name: ${buildName || 'Crimson Crow Custom Rig'}`, 40, 78);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - 155, 78);

  let unpricedCount = 0;
  const rows = COMPONENT_SLOTS.map((slot) => {
    const part = build[slot.key];
    if (!part) {
      return [slot.label, 'Not Selected', '-', '—', '—'];
    }
    const status = normalizeAvailability(part);
    const statusLabel = AVAILABILITY_META[status]?.short || 'N/A';
    const hasPrice = typeof part.priceInr === 'number' && part.priceInr > 0;
    if (!hasPrice) unpricedCount += 1;

    return [
      slot.label,
      `${part.name}\n${part.specs || ''}`,
      statusLabel,
      part.tdp ? `${part.tdp}W` : '—',
      hasPrice ? `INR ${Math.round(part.priceInr).toLocaleString('en-IN')}` : 'N/A'
    ];
  });

  autoTable(doc, {
    startY: 112,
    head: [['Category', 'Component & Specifications', 'Status', 'Power', 'Est. Price']],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: [42, 16, 24],
      textColor: [255, 241, 244],
      fontStyle: 'bold',
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
      cellPadding: 6
    },
    columnStyles: {
      0: { cellWidth: 95, fontStyle: 'bold' },
      1: { cellWidth: 225 },
      2: { cellWidth: 68, halign: 'center' },
      3: { cellWidth: 48, halign: 'center' },
      4: { cellWidth: 78, halign: 'right', fontStyle: 'bold' }
    },
    alternateRowStyles: { fillColor: [252, 244, 246] }
  });

  const finalY = doc.lastAutoTable.finalY + 18;
  doc.setFillColor(252, 244, 246);
  doc.setDrawColor(244, 63, 94);
  doc.roundedRect(40, finalY, pageWidth - 80, 74, 8, 8, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('ESTIMATED SYSTEM TOTALS', 56, finalY + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Estimated System Draw: ${totalWatts} W`, 56, finalY + 42);
  doc.text(`Compatibility Warnings: ${issues.length}`, 56, finalY + 58);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(225, 29, 72);
  const totalDisplay = totalInr > 0 ? `INR ${Math.round(totalInr).toLocaleString('en-IN')}` : 'N/A';
  doc.text(totalDisplay, pageWidth - 56, finalY + 34, { align: 'right' });

  if (unpricedCount > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `* Excludes ${unpricedCount} unpriced / N/A or discontinued component${unpricedCount > 1 ? 's' : ''}.`,
      pageWidth - 56,
      finalY + 52,
      { align: 'right' }
    );
  }

  if (issues.length > 0) {
    let y = finalY + 96;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(180, 83, 9);
    doc.text('COMPATIBILITY & ADVISORY NOTES:', 40, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    issues.slice(0, 6).forEach((issue) => {
      doc.text(`• ${issue.message}`, 46, y);
      y += 13;
    });
  }

  const safeFile = (buildName || 'crimson-crow-build').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`${safeFile}.pdf`);
}
