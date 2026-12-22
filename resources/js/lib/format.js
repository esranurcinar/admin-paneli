const priceFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });

/** 1850 -> "₺1.850,00" */
export function formatPrice(value) {
    return priceFormatter.format(Number(value) || 0);
}
