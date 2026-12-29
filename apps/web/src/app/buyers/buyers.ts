import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface BuyerTerms {
  baseRate: string;
  baseGcv: number;
  finesAllowedPercent: string;
  paymentPercent: number;
  balanceDays: number;
  gstPercent: string;
}

interface Buyer {
  id: string;
  name: string;
  state: string;
  gstin?: string;
  terms: BuyerTerms[];
}

@Component({
  selector: 'app-buyers',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Buyers</h1>

    <form [formGroup]="form" (ngSubmit)="save()">
      <label>
        Naam
        <input formControlName="name" />
      </label>
      <label>
        State
        <input formControlName="state" />
      </label>
      <label>
        GSTIN
        <input formControlName="gstin" />
      </label>
      <label>
        Rate per MT
        <input type="number" formControlName="baseRate" />
      </label>
      <label>
        Base GCV
        <input type="number" formControlName="baseGcv" />
      </label>
      <label>
        Fines allowed %
        <input type="number" formControlName="finesAllowedPercent" />
      </label>
      <label>
        Unloading payment %
        <input type="number" formControlName="paymentPercent" />
      </label>
      <label>
        Balance days
        <input type="number" formControlName="balanceDays" />
      </label>
      <button type="submit" [disabled]="form.invalid || saving()">
        {{ saving() ? 'Save ho raha hai...' : 'Buyer jodo' }}
      </button>
    </form>

    @if (error()) {
      <p>{{ error() }}</p>
    }

    <table>
      <thead>
        <tr>
          <th>Naam</th>
          <th>State</th>
          <th>Rate</th>
          <th>GCV</th>
          <th>Fines</th>
          <th>Payment</th>
        </tr>
      </thead>
      <tbody>
        @for (buyer of buyers(); track buyer.id) {
          <tr>
            <td>{{ buyer.name }}</td>
            <td>{{ buyer.state }}</td>
            <td>{{ buyer.terms[0]?.baseRate }}</td>
            <td>{{ buyer.terms[0]?.baseGcv }}</td>
            <td>{{ buyer.terms[0]?.finesAllowedPercent }}%</td>
            <td>{{ buyer.terms[0]?.paymentPercent }}% / {{ buyer.terms[0]?.balanceDays }} din</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class Buyers {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  buyers = signal<Buyer[]>([]);
  saving = signal(false);
  error = signal('');

  form = this.fb.group({
    name: ['', Validators.required],
    state: ['', Validators.required],
    gstin: [''],
    baseRate: [7500, [Validators.required, Validators.min(0)]],
    baseGcv: [3400, Validators.required],
    finesAllowedPercent: [5, Validators.required],
    paymentPercent: [70, Validators.required],
    balanceDays: [15, Validators.required],
  });

  constructor() {
    this.load();
  }

  load() {
    this.http.get<Buyer[]>('/api/buyers').subscribe({
      next: (data) => this.buyers.set(data),
      error: () => this.error.set('Buyer list nahi aayi. API chal rahi hai kya?'),
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');

    const v = this.form.getRawValue();
    const body = {
      name: v.name,
      state: v.state,
      gstin: v.gstin || undefined,
      terms: {
        baseRate: Number(v.baseRate),
        baseGcv: Number(v.baseGcv),
        finesAllowedPercent: Number(v.finesAllowedPercent),
        paymentPercent: Number(v.paymentPercent),
        balanceDays: Number(v.balanceDays),
        gstPercent: 5,
      },
    };

    this.http.post('/api/buyers', body).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset({
          baseRate: 7500,
          baseGcv: 3400,
          finesAllowedPercent: 5,
          paymentPercent: 70,
          balanceDays: 15,
        });
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Buyer save nahi hua. API chal rahi hai kya?');
      },
    });
  }
}