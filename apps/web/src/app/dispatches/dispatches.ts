import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface Buyer {
  id: string;
  name: string;
}

interface Dispatch {
  id: string;
  status: string;
  vehicleNo: string;
  dispatchDate: string;
  dispatchWeight: string;
  invoiceNo?: string;
  invoiceTotal: string;
  dueOnUnloading: string;
  finalPayable?: string;
  balanceDue?: string;
  noteType?: string;
  buyer: Buyer;
}

@Component({
  selector: 'app-dispatches',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Dispatch</h1>

    <h2>Naya truck</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <label>
        Buyer
        <select formControlName="buyerId">
          <option value="">Chuno</option>
          @for (buyer of buyers(); track buyer.id) {
            <option [value]="buyer.id">{{ buyer.name }}</option>
          }
        </select>
      </label>
      <label>
        Vehicle no
        <input formControlName="vehicleNo" />
      </label>
      <label>
        Dispatch date
        <input type="date" formControlName="dispatchDate" />
      </label>
      <label>
        Wazan MT
        <input type="number" step="0.001" formControlName="dispatchWeight" />
      </label>
      <label>
        Invoice no
        <input formControlName="invoiceNo" />
      </label>
      <label>
        Dusre state mein hai
        <input type="checkbox" formControlName="isInterState" />
      </label>
      <button type="submit" [disabled]="form.invalid || saving()">Dispatch jodo</button>
    </form>

    @if (error()) {
      <p>{{ error() }}</p>
    }

    <h2>Truck list</h2>
    <table>
      <thead>
        <tr>
          <th>Vehicle</th>
          <th>Buyer</th>
          <th>Wazan</th>
          <th>Bill</th>
          <th>Unloading par dena</th>
          <th>Status</th>
          <th>Final</th>
          <th>Balance</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        @for (d of dispatches(); track d.id) {
          <tr>
            <td>{{ d.vehicleNo }}</td>
            <td>{{ d.buyer.name }}</td>
            <td>{{ d.dispatchWeight }} MT</td>
            <td>{{ d.invoiceTotal }}</td>
            <td>{{ d.dueOnUnloading }}</td>
            <td>{{ d.status }}</td>
            <td>{{ d.finalPayable ?? '-' }}</td>
            <td>{{ d.balanceDue ?? '-' }}</td>
            <td>
              @if (d.status !== 'SETTLED') {
                <button type="button" (click)="select(d)">Settlement</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>

    @if (selected()) {
      <h2>Settlement: {{ selected()?.vehicleNo }}</h2>
      <form [formGroup]="settleForm" (ngSubmit)="settle()">
        <label>
          Unloading date
          <input type="date" formControlName="unloadingDate" />
        </label>
        <label>
          Unloading wazan MT
          <input type="number" step="0.001" formControlName="unloadingWeight" />
        </label>
        <label>
          Actual GCV
          <input type="number" formControlName="actualGcv" />
        </label>
        <label>
          Actual fines %
          <input type="number" step="0.01" formControlName="actualFinesPercent" />
        </label>
        <label>
          Paisa mila
          <input type="number" formControlName="amountReceived" />
        </label>
        <button type="submit" [disabled]="settleForm.invalid || saving()">Settlement karo</button>
      </form>
    }
  `,
})
export class Dispatches {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  buyers = signal<Buyer[]>([]);
  dispatches = signal<Dispatch[]>([]);
  selected = signal<Dispatch | null>(null);
  saving = signal(false);
  error = signal('');

  form = this.fb.group({
    buyerId: ['', Validators.required],
    vehicleNo: ['', Validators.required],
    dispatchDate: ['', Validators.required],
    dispatchWeight: [null as number | null, [Validators.required, Validators.min(0)]],
    invoiceNo: [''],
    isInterState: [false],
  });

  settleForm = this.fb.group({
    unloadingDate: ['', Validators.required],
    unloadingWeight: [null as number | null, [Validators.required, Validators.min(0)]],
    actualGcv: [null as number | null, Validators.required],
    actualFinesPercent: [null as number | null, Validators.required],
    amountReceived: [0],
  });

  constructor() {
    this.load();
  }

  load() {
    this.http.get<Buyer[]>('/api/buyers').subscribe({
      next: (data) => this.buyers.set(data),
      error: () => this.error.set('Buyer list nahi aayi. API aur net dekho.'),
    });
    this.http.get<Dispatch[]>('/api/dispatches').subscribe({
      next: (data) => this.dispatches.set(data),
      error: () => this.error.set('Dispatch list nahi aayi. API aur net dekho.'),
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');
    const v = this.form.getRawValue();
    this.http
      .post('/api/dispatches', {
        buyerId: v.buyerId,
        vehicleNo: v.vehicleNo,
        dispatchDate: v.dispatchDate,
        dispatchWeight: Number(v.dispatchWeight),
        invoiceNo: v.invoiceNo || undefined,
        isInterState: !!v.isInterState,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.form.reset({ isInterState: false });
          this.load();
        },
        error: () => {
          this.saving.set(false);
          this.error.set('Dispatch save nahi hua.');
        },
      });
  }

  select(d: Dispatch) {
    this.selected.set(d);
    this.settleForm.reset({
      unloadingWeight: Number(d.dispatchWeight),
      amountReceived: Number(d.dueOnUnloading),
    });
  }

  settle() {
    const d = this.selected();
    if (!d || this.settleForm.invalid) return;
    this.saving.set(true);
    this.error.set('');
    const v = this.settleForm.getRawValue();
    this.http
      .post(`/api/dispatches/${d.id}/settle`, {
        unloadingDate: v.unloadingDate,
        unloadingWeight: Number(v.unloadingWeight),
        actualGcv: Number(v.actualGcv),
        actualFinesPercent: Number(v.actualFinesPercent),
        amountReceived: Number(v.amountReceived ?? 0),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.selected.set(null);
          this.load();
        },
        error: () => {
          this.saving.set(false);
          this.error.set('Settlement nahi hua.');
        },
      });
  }
}