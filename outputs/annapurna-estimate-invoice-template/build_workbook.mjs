import fs from 'node:fs/promises';
import path from 'node:path';
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool';

const outputDir = path.resolve('final');
await fs.mkdir(outputDir, { recursive: true });

const workbook = Workbook.create();
const setup = workbook.worksheets.add('Setup');
const estimate = workbook.worksheets.add('Estimate');
const invoice = workbook.worksheets.add('Invoice');

const C = {
  black: '#0B0B0C',
  charcoal: '#202124',
  gold: '#D4AF37',
  deepGold: '#9A7517',
  cream: '#FAF7F0',
  white: '#FFFFFF',
  input: '#FFF4CC',
  formula: '#F1F3F4',
  linked: '#EAF3FF',
  border: '#D1D5DB',
  muted: '#62666D',
  green: '#DDF4E5',
  red: '#FCE3E3',
};

const currencyFormat = '"₹"#,##0.00';
const percentFormat = '0.0%';
const dateFormat = 'dd-mmm-yyyy';
const bodyFont = 'Aptos';
const titleFont = 'Georgia';

function setColumnWidths(sheet) {
  const widths = { A: 52, B: 120, C: 250, D: 90, E: 72, F: 102, G: 86, H: 120 };
  for (const [column, width] of Object.entries(widths)) {
    sheet.getRange(`${column}1:${column}56`).format.columnWidthPx = width;
  }
}

function baseSheet(sheet, rows = 56) {
  sheet.showGridLines = false;
  sheet.getRange(`A1:H${rows}`).format = {
    font: { name: bodyFont, size: 10, color: C.charcoal },
    verticalAlignment: 'center',
  };
  setColumnWidths(sheet);
}

function sectionHeader(range) {
  range.format = {
    fill: C.charcoal,
    font: { name: bodyFont, size: 10, bold: true, color: C.white },
    horizontalAlignment: 'left',
    verticalAlignment: 'center',
  };
}

function labelStyle(range) {
  range.format = {
    fill: C.formula,
    font: { name: bodyFont, size: 9, bold: true, color: C.muted },
    verticalAlignment: 'center',
    wrapText: true,
  };
}

function inputStyle(range) {
  range.format = {
    fill: C.input,
    font: { name: bodyFont, size: 10, color: C.charcoal },
    borders: { preset: 'outside', style: 'thin', color: C.border },
    verticalAlignment: 'center',
    wrapText: true,
  };
}

function linkedStyle(range) {
  range.format = {
    fill: C.linked,
    font: { name: bodyFont, size: 10, color: C.charcoal },
    borders: { preset: 'outside', style: 'thin', color: C.border },
    verticalAlignment: 'center',
    wrapText: true,
  };
}

function buildSetupSheet() {
  setup.showGridLines = false;
  setup.getRange('A1:F24').format = {
    font: { name: bodyFont, size: 10, color: C.charcoal },
    verticalAlignment: 'center',
  };
  const widths = { A: 150, B: 300, C: 28, D: 170, E: 250, F: 120 };
  for (const [column, width] of Object.entries(widths)) setup.getRange(`${column}1:${column}24`).format.columnWidthPx = width;

  setup.getRange('A1:F2').merge();
  setup.getRange('A1').values = [['ANNAPURNA INTERIORS — TEMPLATE SETUP']];
  setup.getRange('A1:F2').format = {
    fill: C.black,
    font: { name: titleFont, size: 20, bold: true, color: C.white },
    horizontalAlignment: 'left',
    verticalAlignment: 'center',
  };
  setup.getRange('A3:F3').merge();
  setup.getRange('A3').values = [['Edit pale-gold cells only. Estimate and Invoice sheets update automatically. Set GST to 0% or choose No GST when tax is not applicable.']];
  setup.getRange('A3:F3').format = {
    fill: C.gold,
    font: { name: bodyFont, size: 10, bold: true, color: C.black },
    wrapText: true,
  };
  setup.getRange('A3:F3').format.rowHeightPx = 34;

  setup.getRange('A5:B5').merge();
  setup.getRange('A5').values = [['BUSINESS DETAILS']];
  sectionHeader(setup.getRange('A5:B5'));
  setup.getRange('A6:A12').values = [
    ['Business name'], ['Address'], ['Primary phone'], ['WhatsApp'], ['Email'], ['GSTIN (optional)'], ['PAN (optional)'],
  ];
  labelStyle(setup.getRange('A6:A12'));
  setup.getRange('B6:B12').values = [[
    'Annapurna Interiors'
  ], [
    'Hyderabad, Telangana, India'
  ], [
    '+91 9059072432'
  ], [
    '+91 7981058016'
  ], [
    'lokeshgadhi4@gmail.com'
  ], [''], ['']];
  inputStyle(setup.getRange('B6:B12'));

  setup.getRange('A14:B14').merge();
  setup.getRange('A14').values = [['BANK / PAYMENT DETAILS']];
  sectionHeader(setup.getRange('A14:B14'));
  setup.getRange('A15:A19').values = [['Account name'], ['Bank name'], ['Account number'], ['IFSC'], ['UPI ID']];
  labelStyle(setup.getRange('A15:A19'));
  setup.getRange('B15:B19').values = [['Annapurna Interiors'], [''], [''], [''], ['']];
  inputStyle(setup.getRange('B15:B19'));

  setup.getRange('D5:F5').merge();
  setup.getRange('D5').values = [['DOCUMENT DEFAULTS']];
  sectionHeader(setup.getRange('D5:F5'));
  setup.getRange('D6:D12').values = [
    ['GST rate'], ['Tax mode'], ['Default overall discount'], ['Estimate validity (days)'], ['Invoice due (days)'], ['Estimate prefix'], ['Invoice prefix'],
  ];
  labelStyle(setup.getRange('D6:D12'));
  setup.getRange('E6:E12').values = [[0.18], ['CGST + SGST'], [0], [15], [7], ['EST'], ['INV']];
  inputStyle(setup.getRange('E6:E12'));
  setup.getRange('E6').format.numberFormat = percentFormat;
  setup.getRange('E8').format.numberFormat = percentFormat;
  setup.getRange('E7').dataValidation = { rule: { type: 'list', values: ['CGST + SGST', 'IGST', 'No GST'] } };

  setup.getRange('D14:F14').merge();
  setup.getRange('D14').values = [['DEFAULT TERMS']];
  sectionHeader(setup.getRange('D14:F14'));
  setup.getRange('D15:F17').merge();
  setup.getRange('D15').values = [['Estimate: Pricing is based on the listed scope, quantities and selections. Changes, site conditions and additional work will be quoted separately. The estimate remains valid for the configured validity period.']];
  inputStyle(setup.getRange('D15:F17'));
  setup.getRange('D18:F20').merge();
  setup.getRange('D18').values = [['Invoice: Payment is due by the stated due date. Please quote the invoice number with payment. Materials and work remain subject to the agreed scope and payment schedule.']];
  inputStyle(setup.getRange('D18:F20'));

  setup.getRange('A21:F21').merge();
  setup.getRange('A21').values = [['HOW TO USE']];
  sectionHeader(setup.getRange('A21:F21'));
  setup.getRange('A22:F24').merge();
  setup.getRange('A22').values = [['1. Update business, tax and payment details above.  2. Complete the Estimate sheet.  3. The Invoice sheet automatically loads the estimate details and can be edited if the final scope differs.  4. Replace document numbers and dates before saving or printing.  5. Do not charge GST unless the business is registered and the selected tax treatment is correct.']];
  setup.getRange('A22:F24').format = {
    fill: C.cream,
    font: { name: bodyFont, size: 10, color: C.charcoal },
    borders: { preset: 'outside', style: 'thin', color: C.border },
    wrapText: true,
    verticalAlignment: 'top',
  };
  setup.freezePanes.freezeRows(3);
}

function buildDocumentSheet(sheet, kind) {
  const isEstimate = kind === 'Estimate';
  baseSheet(sheet);
  sheet.freezePanes.freezeRows(15);

  sheet.getRange('A1:E2').merge();
  sheet.getRange('A1').formulas = [["='Setup'!B6"]];
  sheet.getRange('A1:E2').format = {
    fill: C.black,
    font: { name: titleFont, size: 22, bold: true, color: C.white },
    horizontalAlignment: 'left',
    verticalAlignment: 'center',
  };
  sheet.getRange('F1:H2').merge();
  sheet.getRange('F1').values = [[kind.toUpperCase()]];
  sheet.getRange('F1:H2').format = {
    fill: C.gold,
    font: { name: bodyFont, size: 20, bold: true, color: C.black },
    horizontalAlignment: 'center',
    verticalAlignment: 'center',
  };
  sheet.getRange('A3:E4').merge();
  sheet.getRange('A3').values = [['Interior Design • Modular Kitchens • Wardrobes • Complete Home Interiors']];
  sheet.getRange('A3:E4').format = {
    fill: C.charcoal,
    font: { name: bodyFont, size: 9, color: C.white },
    wrapText: true,
    verticalAlignment: 'center',
  };

  sheet.getRange('F3:F6').values = [[`${kind} No.`], ['Issue date'], [isEstimate ? 'Valid until' : 'Due date'], ['Status']];
  labelStyle(sheet.getRange('F3:G6'));
  sheet.getRange('H3').values = [[isEstimate ? 'EST-2026-001' : 'INV-2026-001']];
  sheet.getRange('H4').values = [[new Date(Date.UTC(2026, 7, 24))]];
  sheet.getRange('H5').formulas = [[isEstimate ? "=H4+'Setup'!$E$9" : "=H4+'Setup'!$E$10"]];
  sheet.getRange('H6').values = [[isEstimate ? 'Draft' : 'Unpaid']];
  inputStyle(sheet.getRange('H3:H6'));
  sheet.getRange('H4:H5').format.numberFormat = dateFormat;
  sheet.getRange('H6').dataValidation = { rule: { type: 'list', values: isEstimate ? ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'] : ['Draft', 'Unpaid', 'Partially Paid', 'Paid', 'Cancelled'] } };

  sheet.getRange('A8:D8').merge();
  sheet.getRange('E8:H8').merge();
  sheet.getRange('A8').values = [['FROM']];
  sheet.getRange('E8').values = [['CLIENT / PROJECT']];
  sectionHeader(sheet.getRange('A8:D8'));
  sectionHeader(sheet.getRange('E8:H8'));

  sheet.getRange('A9:A13').values = [['Business'], ['Address'], ['Phone'], ['Email'], ['GSTIN']];
  sheet.getRange('E9:E13').values = [['Client'], ['Address'], ['Phone / Email'], ['Project'], ['Site']];
  labelStyle(sheet.getRange('A9:A13'));
  labelStyle(sheet.getRange('E9:E13'));
  for (const row of [9, 10, 11, 12, 13]) {
    sheet.getRange(`B${row}:D${row}`).merge();
    sheet.getRange(`F${row}:H${row}`).merge();
  }
  sheet.getRange('B9').formulas = [["='Setup'!B6"]];
  sheet.getRange('B10').formulas = [["='Setup'!B7"]];
  sheet.getRange('B11').formulas = [["='Setup'!B8"]];
  sheet.getRange('B12').formulas = [["='Setup'!B10"]];
  sheet.getRange('B13').formulas = [[`=IF('Setup'!B11="","",'Setup'!B11)`]];
  linkedStyle(sheet.getRange('B9:D13'));

  if (isEstimate) {
    inputStyle(sheet.getRange('F9:H13'));
    sheet.getRange('F9').values = [['Enter client name']];
    sheet.getRange('F10').values = [['Enter billing address']];
    sheet.getRange('F11').values = [['Enter phone and email']];
    sheet.getRange('F12').values = [['Enter project name']];
    sheet.getRange('F13').values = [['Enter site address']];
  } else {
    for (const row of [9, 10, 11, 12, 13]) sheet.getRange(`F${row}`).formulas = [[`=IF('Estimate'!F${row}="","",'Estimate'!F${row})`]];
    linkedStyle(sheet.getRange('F9:H13'));
  }

  sheet.getRange('A15:H15').values = [['S.No.', 'Room / Area', 'Item / Work Description', 'Unit', 'Qty', 'Rate', 'Line Disc.', 'Amount']];
  sheet.getRange('A15:H15').format = {
    fill: C.gold,
    font: { name: bodyFont, size: 9, bold: true, color: C.black },
    horizontalAlignment: 'center',
    verticalAlignment: 'center',
    borders: { preset: 'all', style: 'thin', color: C.deepGold },
    wrapText: true,
  };
  sheet.getRange('A16:A35').values = Array.from({ length: 20 }, (_, i) => [i + 1]);
  sheet.getRange('A16:A35').format.horizontalAlignment = 'center';
  sheet.getRange('A16:H35').format.borders = { preset: 'all', style: 'thin', color: C.border };
  sheet.getRange('A16:H35').format.rowHeightPx = 25;
  sheet.getRange('D16:D35').dataValidation = { rule: { type: 'list', values: ['Nos', 'Sq.ft', 'R.ft', 'Lump sum', 'Set', 'Job', 'Days'] } };

  if (isEstimate) {
    inputStyle(sheet.getRange('B16:G35'));
    sheet.getRange('G16:G35').values = Array.from({ length: 20 }, () => [0]);
  } else {
    const formulas = [];
    for (let row = 16; row <= 35; row += 1) {
      formulas.push(Array.from({ length: 6 }, (_, index) => {
        const col = ['B', 'C', 'D', 'E', 'F', 'G'][index];
        return `=IF('Estimate'!${col}${row}="","",'Estimate'!${col}${row})`;
      }));
    }
    sheet.getRange('B16:G35').formulas = formulas;
    linkedStyle(sheet.getRange('B16:G35'));
  }
  sheet.getRange('H16').formulas = [['=IF(E16*F16=0,"",E16*F16*(1-G16))']];
  sheet.getRange('H16:H35').fillDown();
  sheet.getRange('H16:H35').format.fill = C.formula;
  sheet.getRange('E16:E35').format.numberFormat = '0.00';
  sheet.getRange('F16:F35').format.numberFormat = currencyFormat;
  sheet.getRange('G16:G35').format.numberFormat = percentFormat;
  sheet.getRange('H16:H35').format.numberFormat = currencyFormat;

  sheet.getRange('A37:E37').merge();
  sheet.getRange('A37').values = [[isEstimate ? 'SCOPE NOTES' : 'INVOICE NOTES']];
  sectionHeader(sheet.getRange('A37:E37'));
  sheet.getRange('A38:E41').merge();
  if (isEstimate) {
    sheet.getRange('A38').values = [['Add scope clarifications, exclusions, material specifications or milestone notes here.']];
    inputStyle(sheet.getRange('A38:E41'));
  } else {
    sheet.getRange('A38').formulas = [[`=IF('Estimate'!A38="","",'Estimate'!A38)`]];
    linkedStyle(sheet.getRange('A38:E41'));
  }

  const summaryLabels = isEstimate
    ? [['Subtotal'], ['Overall discount'], ['Discount amount'], ['Taxable value'], ['CGST'], ['SGST'], ['IGST'], ['Round off'], ['GRAND TOTAL']]
    : [['Subtotal'], ['Overall discount'], ['Discount amount'], ['Taxable value'], ['CGST'], ['SGST'], ['IGST'], ['Round off'], ['GRAND TOTAL'], ['Advance paid'], ['AMOUNT DUE']];
  const summaryStart = 37;
  const summaryEnd = summaryStart + summaryLabels.length - 1;
  sheet.getRange(`F${summaryStart}:G${summaryEnd}`).merge(true);
  sheet.getRange(`F${summaryStart}:F${summaryEnd}`).values = summaryLabels;
  labelStyle(sheet.getRange(`F${summaryStart}:G${summaryEnd}`));

  sheet.getRange('H37').formulas = [['=SUM(H16:H35)']];
  sheet.getRange('H38').formulas = [[isEstimate ? "='Setup'!$E$8" : "='Estimate'!H38"]];
  sheet.getRange('H39').formulas = [['=H37*H38']];
  sheet.getRange('H40').formulas = [['=H37-H39']];
  sheet.getRange('H41').formulas = [["=IF('Setup'!$E$7=\"CGST + SGST\",H40*'Setup'!$E$6/2,0)"]];
  sheet.getRange('H42').formulas = [["=IF('Setup'!$E$7=\"CGST + SGST\",H40*'Setup'!$E$6/2,0)"]];
  sheet.getRange('H43').formulas = [["=IF('Setup'!$E$7=\"IGST\",H40*'Setup'!$E$6,0)"]];
  sheet.getRange('H44').formulas = [['=ROUND(SUM(H40:H43),0)-SUM(H40:H43)']];
  sheet.getRange('H45').formulas = [['=SUM(H40:H44)']];
  if (!isEstimate) {
    sheet.getRange('H46').values = [[0]];
    sheet.getRange('H47').formulas = [['=MAX(H45-H46,0)']];
    inputStyle(sheet.getRange('H46'));
    sheet.getRange('H47').conditionalFormats.add('cellIs', { operator: 'greaterThan', formula: 0, format: { fill: C.red, font: { bold: true, color: '#8B1E1E' } } });
    sheet.getRange('H47').conditionalFormats.add('cellIs', { operator: 'equal', formula: 0, format: { fill: C.green, font: { bold: true, color: '#176B3A' } } });
  }
  sheet.getRange(`H37:H${summaryEnd}`).format.numberFormat = currencyFormat;
  sheet.getRange('H38').format.numberFormat = percentFormat;
  sheet.getRange(`H37:H${summaryEnd}`).format.borders = { preset: 'all', style: 'thin', color: C.border };
  sheet.getRange('H38').format.fill = isEstimate ? C.input : C.linked;
  sheet.getRange('F45:H45').format = {
    fill: C.gold,
    font: { name: bodyFont, size: 11, bold: true, color: C.black },
    borders: { preset: 'outside', style: 'medium', color: C.deepGold },
  };
  if (!isEstimate) {
    sheet.getRange('F47:H47').format.font = { name: bodyFont, size: 11, bold: true, color: C.charcoal };
    sheet.getRange('F47:H47').format.borders = { preset: 'outside', style: 'medium', color: C.deepGold };
  }

  const termsHeaderRow = isEstimate ? 43 : 49;
  sheet.getRange(`A${termsHeaderRow}:E${termsHeaderRow}`).merge();
  sheet.getRange(`A${termsHeaderRow}`).values = [[isEstimate ? 'TERMS & CONDITIONS' : 'PAYMENT DETAILS & TERMS']];
  sectionHeader(sheet.getRange(`A${termsHeaderRow}:E${termsHeaderRow}`));
  sheet.getRange(`A${termsHeaderRow + 1}:E${termsHeaderRow + 4}`).merge();
  if (isEstimate) {
    sheet.getRange(`A${termsHeaderRow + 1}`).formulas = [["='Setup'!D15"]];
  } else {
    sheet.getRange(`A${termsHeaderRow + 1}`).formulas = [["=\"Account: \"&'Setup'!B15&CHAR(10)&\"Bank: \"&'Setup'!B16&CHAR(10)&\"A/C: \"&'Setup'!B17&\"   IFSC: \"&'Setup'!B18&CHAR(10)&\"UPI: \"&'Setup'!B19&CHAR(10)&CHAR(10)&'Setup'!D18"]];
  }
  linkedStyle(sheet.getRange(`A${termsHeaderRow + 1}:E${termsHeaderRow + 4}`));
  sheet.getRange(`A${termsHeaderRow + 1}:E${termsHeaderRow + 4}`).format.verticalAlignment = 'top';

  const wordsRow = isEstimate ? 49 : 54;
  sheet.getRange(`A${wordsRow}:B${wordsRow}`).merge();
  sheet.getRange(`C${wordsRow}:H${wordsRow}`).merge();
  sheet.getRange(`A${wordsRow}`).values = [['Amount in words']];
  labelStyle(sheet.getRange(`A${wordsRow}:B${wordsRow}`));
  sheet.getRange(`C${wordsRow}`).values = [['Enter amount in words']];
  inputStyle(sheet.getRange(`C${wordsRow}:H${wordsRow}`));

  const signRow = isEstimate ? 52 : 56;
  sheet.getRange(`A${signRow}:D${signRow}`).merge();
  sheet.getRange(`E${signRow}:H${signRow}`).merge();
  sheet.getRange(`A${signRow}`).values = [['Client acceptance / signature']];
  sheet.getRange(`E${signRow}`).values = [['For Annapurna Interiors']];
  sheet.getRange(`A${signRow}:H${signRow}`).format = {
    fill: C.cream,
    font: { name: bodyFont, size: 9, bold: true, color: C.muted },
    horizontalAlignment: 'center',
    borders: { preset: 'outside', style: 'thin', color: C.border },
  };

  sheet.getRange('A1:H2').format.rowHeightPx = 30;
  sheet.getRange('A15:H15').format.rowHeightPx = 34;
  sheet.getRange('A38:E41').format.rowHeightPx = 30;
}

buildSetupSheet();
buildDocumentSheet(estimate, 'Estimate');
buildDocumentSheet(invoice, 'Invoice');

const estimateCheck = await workbook.inspect({
  kind: 'table',
  range: 'Estimate!A1:H45',
  include: 'values,formulas',
  tableMaxRows: 45,
  tableMaxCols: 8,
});
console.log(estimateCheck.ndjson);

const invoiceCheck = await workbook.inspect({
  kind: 'table',
  range: 'Invoice!A1:H47',
  include: 'values,formulas',
  tableMaxRows: 47,
  tableMaxCols: 8,
});
console.log(invoiceCheck.ndjson);

const formulaErrors = await workbook.inspect({
  kind: 'match',
  searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A',
  options: { useRegex: true, maxResults: 300 },
  summary: 'final formula error scan',
});
console.log(formulaErrors.ndjson);

for (const sheetName of ['Setup', 'Estimate', 'Invoice']) {
  const preview = await workbook.render({ sheetName, autoCrop: 'all', scale: 1, format: 'png' });
  await fs.writeFile(path.join(outputDir, `${sheetName.toLowerCase()}-preview.png`), new Uint8Array(await preview.arrayBuffer()));
}

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(path.join(outputDir, 'Annapurna_Interiors_Estimate_Invoice_Template.xlsx'));
console.log(`Saved workbook to ${path.join(outputDir, 'Annapurna_Interiors_Estimate_Invoice_Template.xlsx')}`);
