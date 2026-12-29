import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { amountDueOnUnloading, calculateSettlement } from '@biomass-erp/domain';
import { PrismaService } from '../prisma.service';
import { CreateDispatchDto, SettleDispatchDto } from './dto/dispatch.dto';

@Injectable()
export class DispatchesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDispatchDto) {
    const buyer = await this.prisma.buyer.findUnique({
      where: { id: dto.buyerId },
      include: {
        terms: { where: { isActive: true }, orderBy: { effectiveFrom: 'desc' }, take: 1 },
      },
    });
    if (!buyer) throw new NotFoundException('Buyer nahi mila');
    const terms = buyer.terms[0];
    if (!terms) throw new BadRequestException('Buyer ki terms nahi hain');

    const termsInput = {
      baseRate: Number(terms.baseRate),
      baseGcv: terms.baseGcv,
      finesAllowedPercent: Number(terms.finesAllowedPercent),
      paymentPercent: terms.paymentPercent,
      balanceDays: terms.balanceDays,
      gstPercent: Number(terms.gstPercent),
    };

    const invoice = calculateSettlement(termsInput, {
      dispatchWeightMt: dto.dispatchWeight,
      unloadingWeightMt: dto.dispatchWeight,
      actualGcv: terms.baseGcv,
      actualFinesPercent: Number(terms.finesAllowedPercent),
      isInterState: dto.isInterState ?? false,
      amountReceived: 0,
    });

    return this.prisma.dispatch.create({
      data: {
        buyerId: buyer.id,
        termsId: terms.id,
        vehicleNo: dto.vehicleNo,
        dispatchDate: new Date(dto.dispatchDate),
        dispatchWeight: dto.dispatchWeight,
        invoiceNo: dto.invoiceNo,
        ...termsInput,
        isInterState: dto.isInterState ?? false,
        invoiceTaxable: invoice.invoiceTaxable,
        invoiceGst: invoice.invoiceGst,
        invoiceTotal: invoice.invoiceTotal,
        dueOnUnloading: amountDueOnUnloading(termsInput, invoice.invoiceTotal),
      },
      include: { buyer: true },
    });
  }

  findAll() {
    return this.prisma.dispatch.findMany({
      include: { buyer: true },
      orderBy: { dispatchDate: 'desc' },
    });
  }

  async settle(id: string, dto: SettleDispatchDto) {
    const dispatch = await this.prisma.dispatch.findUnique({ where: { id } });
    if (!dispatch) throw new NotFoundException('Dispatch nahi mili');

    const termsInput = {
      baseRate: Number(dispatch.baseRate),
      baseGcv: dispatch.baseGcv,
      finesAllowedPercent: Number(dispatch.finesAllowedPercent),
      paymentPercent: dispatch.paymentPercent,
      balanceDays: dispatch.balanceDays,
      gstPercent: Number(dispatch.gstPercent),
    };

    const result = calculateSettlement(termsInput, {
      dispatchWeightMt: Number(dispatch.dispatchWeight),
      unloadingWeightMt: dto.unloadingWeight,
      actualGcv: dto.actualGcv,
      actualFinesPercent: dto.actualFinesPercent,
      isInterState: dispatch.isInterState,
      amountReceived: dto.amountReceived ?? 0,
    });

    const unloadingDate = new Date(dto.unloadingDate);
    const balanceDueDate = new Date(unloadingDate);
    balanceDueDate.setDate(balanceDueDate.getDate() + dispatch.balanceDays);

    return this.prisma.dispatch.update({
      where: { id },
      data: {
        status: 'SETTLED',
        unloadingDate,
        unloadingWeight: dto.unloadingWeight,
        actualGcv: dto.actualGcv,
        actualFinesPercent: dto.actualFinesPercent,
        adjustedRate: result.adjustedRate,
        finesDeduction: result.finesDeduction,
        finalTaxable: result.finalTaxable,
        finalGst: result.finalGst,
        cgst: result.cgst,
        sgst: result.sgst,
        igst: result.igst,
        finalPayable: result.finalPayable,
        noteType: result.noteType,
        noteTaxable: result.noteTaxable,
        noteGst: result.noteGst,
        amountReceived: dto.amountReceived ?? 0,
        balanceDue: result.balanceDue,
        balanceDueDate,
      },
      include: { buyer: true },
    });
  }
}