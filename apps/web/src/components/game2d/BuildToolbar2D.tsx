'use client';

import React, { useState } from 'react';
import { Package, Store, FlipHorizontal2, Archive, Coins, Lock, X } from 'lucide-react';
import type { PlacedFurniture } from '@lifune/shared';
import { getCatalog2D, ROOM_CATALOG_2D, type CatalogItem2D } from '@/components/game2d/catalog2d';
import { MotionIcon } from '@/components/ui/motion-icon';
import { sfx } from '@/lib/sfx';
import { useI18n } from '@/providers/i18n-provider';
import { useRoom } from '@/providers/room-provider';
import { cn } from '@/lib/utils';

export function BuildToolbar2D({
  selectedInstance,
  placingCatalogId,
  onSelectPlacing,
  onFlipSelected,
  onStoreSelected,
  onFlipGhost,
  onClose,
}: {
  selectedInstance: PlacedFurniture | null;
  placingCatalogId: string | null;
  onSelectPlacing: (catalogId: string | null) => void;
  onFlipSelected: () => void;
  onStoreSelected: () => void;
  onFlipGhost: () => void;
  onClose: () => void;
}) {
  const { locale, t } = useI18n();
  const { room, isPersonal, buyCatalogItem } = useRoom();
  const [tab, setTab] = useState<'inventory' | 'shop'>('inventory');

  const availableCatalog = ROOM_CATALOG_2D.filter((item) => isPersonal || !item.personalOnly);
  const unlockedSet = new Set(room.wallet.unlockedCatalogIds);
  const inventoryItems = availableCatalog.filter((c) => unlockedSet.has(c.id));
  const shopItems = availableCatalog.filter((c) => !unlockedSet.has(c.id));

  const selectedCat: CatalogItem2D | undefined = selectedInstance
    ? getCatalog2D(selectedInstance.catalogId)
    : undefined;

  const handleBuy = (item: CatalogItem2D) => {
    if (buyCatalogItem(item.id)) {
      sfx.coinChime();
      setTab('inventory');
      onSelectPlacing(item.id);
    } else {
      sfx.error();
    }
  };

  const renderTile = (item: CatalogItem2D, isShop: boolean) => {
    const active = placingCatalogId === item.id;
    const canAfford = room.wallet.coins >= item.priceCoins;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          if (isShop) {
            handleBuy(item);
          } else {
            sfx.pickup();
            onSelectPlacing(active ? null : item.id);
          }
        }}
        className={cn(
          'flex w-[5.5rem] shrink-0 flex-col items-center gap-1 rounded-2xl border p-1.5 text-center transition-colors cursor-pointer',
          active
            ? 'border-primary bg-primary/15 text-foreground'
            : 'border-border bg-card hover:border-primary/50',
        )}
      >
        <div className="relative flex h-12 w-full items-center justify-center rounded-xl bg-muted/45 p-1">
          <img
            src={item.spritePath}
            alt={locale === 'en' ? item.nameEn : item.nameVi}
            className="max-h-full max-w-full object-contain"
          />
          {isShop && (
            <span
              className={cn(
                'absolute -top-1 -right-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[0.6rem] font-bold shadow-xs',
                canAfford
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-muted text-muted-foreground border border-border',
              )}
            >
              {canAfford ? <Coins className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
              {item.priceCoins}
            </span>
          )}
        </div>
        <span className="w-full truncate text-[0.65rem] font-semibold">
          {locale === 'en' ? item.nameEn : item.nameVi}
        </span>
      </button>
    );
  };

  return (
    <div className="hud-panel-bottom pointer-events-auto absolute inset-x-2 bottom-2 z-30 mx-auto max-w-4xl rounded-3xl border border-border bg-popover/96 p-3 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('inventory')}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold cursor-pointer transition-colors',
              tab === 'inventory'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            <MotionIcon icon={Package} effect="pop" className="text-xs" />
            <span>
              {t.room.inventoryTab} ({inventoryItems.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold cursor-pointer transition-colors',
              tab === 'shop'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            <MotionIcon icon={Store} effect="pop" className="text-xs" />
            <span>
              {t.room.shopTab} ({shopItems.length})
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {placingCatalogId && (
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                onFlipGhost();
              }}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-xs font-semibold hover:bg-muted cursor-pointer"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              <span>{t.room.flipBtn}</span>
            </button>
          )}
          {selectedInstance && selectedCat && (
            <>
              <span className="hidden sm:inline text-xs font-medium text-muted-foreground px-1">
                {locale === 'en' ? selectedCat.nameEn : selectedCat.nameVi}
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onFlipSelected();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-xs font-semibold hover:bg-muted cursor-pointer"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                <span>{t.room.flipBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onStoreSelected();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-destructive/40 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/20 cursor-pointer"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{t.room.storeBtn}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>{t.room.doneBtn}</span>
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
        {tab === 'inventory'
          ? inventoryItems.map((item) => renderTile(item, false))
          : shopItems.length > 0
            ? shopItems.map((item) => renderTile(item, true))
            : <div className="py-2 text-xs text-muted-foreground">{t.room.owned}!</div>}
      </div>

      {!isPersonal && (
        <p className="mt-1.5 text-[0.6875rem] text-muted-foreground">{t.room.sharedNoFridge}</p>
      )}
    </div>
  );
}
