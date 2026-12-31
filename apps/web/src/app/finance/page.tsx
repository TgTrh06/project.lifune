'use client';

import React, { useState } from 'react';
import { Plus, Wallet } from 'lucide-react';
import type { TransactionType } from '@lifune/shared';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { FolderTabsCard } from '@/components/ui/sliding-tabs';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const fmtVnd = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;

export default function FinancePage() {
  const { locale } = useI18n();
  const { transactions, addQuickTransaction, livingMetrics } = useCompanion();
  const [tab, setTab] = useState<'ALL' | TransactionType>('ALL');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('150000');
  const [txType, setTxType] = useState<TransactionType>('EXPENSE');

  const incomeTotal = transactions.filter((x) => x.type === 'INCOME').reduce((s, x) => s + x.amountVnd, 0);
  const expenseTotal = transactions.filter((x) => x.type === 'EXPENSE').reduce((s, x) => s + x.amountVnd, 0);
  const filtered = tab === 'ALL' ? transactions : transactions.filter((x) => x.type === tab);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addQuickTransaction({
      title: title.trim(),
      type: txType,
      amountVnd: Math.max(0, Math.round(Number(amount) || 0)),
      category: txType === 'INCOME' ? 'Thu nhập' : txType === 'TRANSFER' ? 'Chuyển khoản' : 'Chi tiêu',
      dateLabel: new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
    });
    setTitle('');
  };

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<Wallet className="h-4 w-4" />}
        title={locale === 'en' ? 'Finance (VND)' : 'Chi tiêu (VND)'}
      />

      <div className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="dreamy-card p-4">
            <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">INCOME</div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
              +{fmtVnd(incomeTotal)}
            </div>
          </div>
          <div className="dreamy-card p-4">
            <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">EXPENSE</div>
            <div className="mt-1 font-mono text-lg font-bold text-rose-600 dark:text-rose-400">
              -{fmtVnd(expenseTotal)}
            </div>
          </div>
          <div className="dreamy-card p-4">
            <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">
              {locale === 'en' ? 'Budget (TRANSFER excluded)' : 'Ngân sách (bỏ qua TRANSFER)'}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-foreground">
              {livingMetrics.budgetPercent}%
            </div>
          </div>
        </div>

        <FolderTabsCard
          items={[
            { value: 'ALL', label: locale === 'en' ? 'All' : 'Tất cả', count: transactions.length },
            { value: 'EXPENSE', label: 'EXPENSE' },
            { value: 'INCOME', label: 'INCOME' },
            { value: 'TRANSFER', label: 'TRANSFER' },
          ]}
          value={tab}
          onChange={setTab}
          toolbar={
            <form onSubmit={handleAdd} className="grid w-full grid-cols-1 gap-2 sm:grid-cols-[1fr_7.5rem_7.5rem_auto]">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={locale === 'en' ? 'Description…' : 'Nội dung giao dịch…'}
                className="h-9 rounded-xl border border-input bg-background px-3 text-base outline-none focus:border-primary sm:text-xs"
              />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="VND"
                className="h-9 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value as TransactionType)}
                className="h-9 rounded-xl border border-input bg-background px-2 text-xs"
              >
                <option value="EXPENSE">EXPENSE</option>
                <option value="INCOME">INCOME</option>
                <option value="TRANSFER">TRANSFER</option>
              </select>
              <button
                type="submit"
                className="btn-soft inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
                {locale === 'en' ? 'Add' : 'Thêm'}
              </button>
            </form>
          }
        >
          <div className="divide-y divide-border">
            {filtered.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-foreground">{tx.title}</div>
                  <div className="text-[0.68rem] text-muted-foreground">
                    {tx.dateLabel} · {tx.category} · {tx.type}
                  </div>
                </div>
                <span
                  className={cn(
                    'shrink-0 font-mono text-xs font-bold',
                    tx.type === 'INCOME'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : tx.type === 'TRANSFER'
                        ? 'text-muted-foreground'
                        : 'text-rose-600 dark:text-rose-400',
                  )}
                >
                  {tx.type === 'INCOME' ? '+' : tx.type === 'EXPENSE' ? '-' : '⇄ '}
                  {fmtVnd(tx.amountVnd)}
                </span>
              </div>
            ))}
          </div>
        </FolderTabsCard>
      </div>
    </div>
  );
}
