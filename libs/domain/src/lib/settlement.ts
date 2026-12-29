export interface BuyerTerms {
  baseRate: number;
  baseGcv: number;
  finesAllowedPercent: number;
  paymentPercent: number;
  balanceDays: number;
  gstPercent: number;
}

export interface DispatchInput {
  dispatchWeightMt: number;
  unloadingWeightMt: number;
  actualGcv: number;
  actualFinesPercent: number;
  isInterState: boolean;
  amountReceived: number;
}

export interface SettlementResult {
  invoiceTaxable: number;
  invoiceGst: number;
  invoiceTotal: number;
  adjustedRate: number;
  grossAmount: number;
  excessFinesPercent: number;
  finesDeduction: number;
  finalTaxable: number;
  finalGst: number;
  cgst: number;
  sgst: number;
  igst: number;
  finalPayable: number;
  noteType: 'CREDIT' | 'DEBIT' | 'NONE';
  noteTaxable: number;
  noteGst: number;
  balanceDue: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateSettlement(
  terms: BuyerTerms,
  input: DispatchInput,
): SettlementResult {
  const invoiceTaxable = round2(input.dispatchWeightMt * terms.baseRate);
  const invoiceGst = round2((invoiceTaxable * terms.gstPercent) / 100);
  const invoiceTotal = round2(invoiceTaxable + invoiceGst);

  const adjustedRate = round2((terms.baseRate * input.actualGcv) / terms.baseGcv);
  const grossAmount = round2(input.unloadingWeightMt * adjustedRate);

  const excessFinesPercent = Math.max(
    0,
    input.actualFinesPercent - terms.finesAllowedPercent,
  );
  const finesDeduction = round2((grossAmount * excessFinesPercent) / 100);

  const finalTaxable = round2(grossAmount - finesDeduction);
  const finalGst = round2((finalTaxable * terms.gstPercent) / 100);
  const finalPayable = round2(finalTaxable + finalGst);

  const igst = input.isInterState ? finalGst : 0;
  const cgst = input.isInterState ? 0 : round2(finalGst / 2);
  const sgst = input.isInterState ? 0 : round2(finalGst - cgst);

  const noteDiff = round2(finalTaxable - invoiceTaxable);
  const noteType = noteDiff < 0 ? 'CREDIT' : noteDiff > 0 ? 'DEBIT' : 'NONE';
  const noteTaxable = Math.abs(noteDiff);
  const noteGst = round2((noteTaxable * terms.gstPercent) / 100);

  const balanceDue = round2(finalPayable - input.amountReceived);

  return {
    invoiceTaxable, invoiceGst, invoiceTotal,
    adjustedRate, grossAmount,
    excessFinesPercent, finesDeduction,
    finalTaxable, finalGst, cgst, sgst, igst, finalPayable,
    noteType, noteTaxable, noteGst,
    balanceDue,
  };
}

export function amountDueOnUnloading(
  terms: BuyerTerms,
  invoiceTotal: number,
): number {
  return round2((invoiceTotal * terms.paymentPercent) / 100);
}