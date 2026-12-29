import {
  amountDueOnUnloading,
  calculateSettlement,
  BuyerTerms,
} from './settlement';

const terms: BuyerTerms = {
  baseRate: 7500,
  baseGcv: 3400,
  finesAllowedPercent: 5,
  paymentPercent: 70,
  balanceDays: 15,
  gstPercent: 5,
};

describe('calculateSettlement', () => {
  it('truck wala hisaab: GCV kam, fines zyada', () => {
    const r = calculateSettlement(terms, {
      dispatchWeightMt: 30,
      unloadingWeightMt: 29.5,
      actualGcv: 3200,
      actualFinesPercent: 9,
      isInterState: false,
      amountReceived: 0,
    });

    expect(r.invoiceTotal).toBe(236250);
    expect(r.adjustedRate).toBe(7058.82);
    expect(r.excessFinesPercent).toBe(4);
    expect(r.finesDeduction).toBe(8329.41);
    expect(r.finalTaxable).toBe(199905.78);
    expect(r.finalGst).toBe(9995.29);
    expect(r.finalPayable).toBe(209901.07);
    expect(r.noteType).toBe('CREDIT');
    expect(r.noteTaxable).toBe(25094.22);
    expect(r.balanceDue).toBe(209901.07);
  });

  it('fines allowed ke andar hai toh katauti nahi', () => {
    const r = calculateSettlement(terms, {
      dispatchWeightMt: 10,
      unloadingWeightMt: 10,
      actualGcv: 3400,
      actualFinesPercent: 3,
      isInterState: false,
      amountReceived: 78750,
    });

    expect(r.finesDeduction).toBe(0);
    expect(r.finalPayable).toBe(78750);
    expect(r.noteType).toBe('NONE');
    expect(r.balanceDue).toBe(0);
  });

  it('dusre state mein IGST lagega, CGST SGST nahi', () => {
    const r = calculateSettlement(terms, {
      dispatchWeightMt: 10,
      unloadingWeightMt: 10,
      actualGcv: 3400,
      actualFinesPercent: 5,
      isInterState: true,
      amountReceived: 0,
    });

    expect(r.igst).toBe(3750);
    expect(r.cgst).toBe(0);
    expect(r.sgst).toBe(0);
  });

  it('unloading par 70 percent', () => {
    expect(amountDueOnUnloading(terms, 236250)).toBe(165375);
  });
});