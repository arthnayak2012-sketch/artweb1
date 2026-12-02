'use client';

import { STORAGE_KEYS } from '@/data/storageKeys';

const CART_KEY = STORAGE_KEYS.CART;

export interface CartItem {
  id: string;
  name: string;
  price: number;
  category: string;
}

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getCart(): CartItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // iOS Safari private mode / storage full — keep going
  }
  // Notify same-tab listeners (e.g. checkout page). Older iOS Safari can't construct StorageEvent.
  try {
    window.dispatchEvent(new StorageEvent('storage', { key: CART_KEY }));
  } catch {
    try {
      window.dispatchEvent(new Event('storage'));
    } catch {
      // ignore
    }
  }
}

export function addToCart(item: CartItem): void {
  const cart = getCart();
  if (!cart.find(c => c.id === item.id)) {
    cart.push(item);
    saveCart(cart);
  }
}

export function removeFromCart(id: string): void {
  const cart = getCart().filter(c => c.id !== id);
  saveCart(cart);
}

export function clearCart(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(CART_KEY);
  } catch {
    // ignore
  }
}

export function isInCart(id: string): boolean {
  return getCart().some(c => c.id === id);
}

export function getCartCount(): number {
  return getCart().length;
}
