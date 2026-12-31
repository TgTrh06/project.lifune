'use client';

import React, { useState } from 'react';
import { Check, CheckSquare, Plus, Trash2 } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { FolderTabsCard } from '@/components/ui/sliding-tabs';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

type TaskTab = 'today' | 'all' | 'done';

export default function TasksPage() {
  const { locale } = useI18n();
  const { tasks, addTask, toggleTask, deleteTask } = useCompanion();
  const [tab, setTab] = useState<TaskTab>('today');
  const [title, setTitle] = useState('');

  const filtered = tasks.filter((t) => {
    if (tab === 'done') return t.done;
    if (tab === 'today') return !t.done;
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title);
    setTitle('');
  };

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<CheckSquare className="h-4 w-4" />}
        title={locale === 'en' ? 'Tasks' : 'Công việc'}
        badge={
          <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[0.65rem] text-muted-foreground">
            {tasks.filter((t) => t.done).length}/{tasks.length}
          </span>
        }
      />

      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6">
        <FolderTabsCard
          items={[
            { value: 'today', label: locale === 'en' ? 'To do' : 'Cần làm', count: tasks.filter((t) => !t.done).length },
            { value: 'all', label: locale === 'en' ? 'All' : 'Tất cả', count: tasks.length },
            { value: 'done', label: locale === 'en' ? 'Done' : 'Đã xong', count: tasks.filter((t) => t.done).length },
          ]}
          value={tab}
          onChange={setTab}
          toolbar={
            <form onSubmit={handleAdd} className="flex w-full gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={locale === 'en' ? 'Add a new task…' : 'Thêm công việc mới…'}
                className="h-9 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-base outline-none focus:border-primary sm:text-xs"
              />
              <button
                type="submit"
                className="btn-soft inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
                {locale === 'en' ? 'Add' : 'Thêm'}
              </button>
            </form>
          }
        >
          <div className="divide-y divide-border">
            {filtered.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                {locale === 'en' ? 'All clear here!' : 'Không còn việc nào ở mục này.'}
              </p>
            ) : (
              filtered.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/35 sm:px-5"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <span
                      className={cn(
                        'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                        task.done
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-input text-transparent',
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span className={cn('truncate text-sm font-medium', task.done && 'line-through text-muted-foreground')}>
                      {task.title}
                    </span>
                  </button>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden rounded-full bg-muted px-2.5 py-0.5 text-[0.65rem] text-muted-foreground sm:inline">
                      {task.tag} · {task.dueLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete"
                      className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </FolderTabsCard>
      </div>
    </div>
  );
}
