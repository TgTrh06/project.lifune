'use client';

import React, { useState } from 'react';
import { Package, Store, RotateCw, Archive, Coins, Lock, X } from 'lucide-react';
import type { PlacedFurniture } from '@lifune/shared';
import { getCatalogItem, ROOM_CATALOG, type CatalogItem } from '@/components/room/catalog';
import { MotionIcon } from '@/components/ui/motion-icon';
import { sfx } from '@/lib/sfx';
import { useI18n } from '@/providers/i18n-provider';
import { useRoom } from '@/providers/room-provider';
import { cn } from '@/lib/utils';

export function BuildToolbar({
  selectedInstance,
  placingCatalogId,
  onSelectPlacing,
  onRotateSelected,
  onStoreSelected,
  onRotateGhost,
  onClose,
}: {
  selectedInstance: PlacedFurniture | null;
  placingCatalogId: string | null;
  onSelectPlacing: (catalogId: string | null) => void;
  onRotateSelected: () => void;
  onStoreSelected: () => void;
  onRotateGhost: () => void;
  onClose: () => void;
}) {
  const { locale, t } = useI18n();
  const { room, isPersonal, buyCatalogItem } = useRoom();
  const [tab, setTab] = useState<'inventory' | 'shop'>('inventory');

  const availableCatalog = ROOM_CATALOG.filter((item) => isPersonal || !item.personalOnly);
  const unlockedSet = new Set(room.wallet.unlockedCatalogIds);
  const inventoryItems = availableCatalog.filter((c) => unlockedSet.has(c.id));
  const shopItems = availableCatalog.filter((c) => !unlockedSet.has(c.id));

  const selectedCat: CatalogItem | undefined = selectedInstance
    ? getCatalogItem(selectedInstance.catalogId)
    : undefined;

  const handleBuy = (item: CatalogItem) => {
    if (buyCatalogItem(item.id)) {
      sfx.coinChime();
      setTab('inventory');
      onSelectPlacing(item.id);
    } else {
      sfx.error();
    }
  };

  const renderTile = (item: CatalogItem, isShop: boolean) => {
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
          'flex min-w-[7.2rem] shrink-0 flex-col items-start gap-1 rounded-2xl border px-3 py-2 text-left transition-colors cursor-pointer',
          active
            ? 'border-primary bg-primary/15 text-foreground'
            : 'border-border bg-card hover:border-primary/50',
        )}
      >
        <div className="flex w-full items-center justify-between gap-1.5">
          <span
            className="h-3.5 w-3.5 rounded-md border border-black/15 shrink-0"
            style={{ backgroundColor: item.fallbackColor }}
          />
          {isShop ? (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[0.625rem] font-bold',
                canAfford
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {canAfford ? (
                <Coins className="h-2.5 w-2.5" />
              ) : (
                <Lock className="h-2.5 w-2.5" />
              )}
              {item.priceCoins}
            </span>
          ) : (
            <span className="font-mono text-[0.625rem] text-muted-foreground">
              {item.footprint[0]}×{item.footprint[1]}
            </span>
          )}
        </div>
        <span className="max-w-full truncate text-[0.72rem] font-semibold">
          {locale === 'en' ? item.nameEn : item.nameVi}
        </span>
      </button>
    );
  };

  return (
    <div className="hud-panel-bottom pointer-events-auto absolute inset-x-2 bottom-2 z-30 mx-auto max-w-4xl rounded-3xl border border-border bg-popover/95 p-3 shadow-2xl">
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
                onRotateGhost();
              }}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-xs font-semibold hover:bg-muted cursor-pointer"
            >
              <MotionIcon icon={RotateCw} effect="spin" className="text-xs" />
              <span>{t.room.rotateBtn}</span>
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
                  onRotateSelected();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-xs font-semibold hover:bg-muted cursor-pointer"
              >
                <MotionIcon icon={RotateCw} effect="spin" className="text-xs" />
                <span>{t.room.rotateBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onStoreSelected();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-destructive/40 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/20 cursor-pointer"
              >
                <MotionIcon icon={Archive} effect="pop" className="text-xs" />
                <span>{t.room.storeBtn}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <MotionIcon icon={X} effect="spin" className="text-xs" />
            <span>{t.room.doneBtn}</span>
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
        {tab === 'inventory'
          ? inventoryItems.map((item) => renderTile(item, false))
          : shopItems.length > 0
            ? shopItems.map((item) => renderTile(item, true))
            : (
              <div className="py-2 text-xs text-muted-foreground">
                {t.room.owned}!
              </div>
            )}
      </div>

      {!isPersonal && (
        <p className="mt-1.5 text-[0.6875rem] text-muted-foreground">{t.room.sharedNoFridge}</p>
      )}
    </div>
  );
}
