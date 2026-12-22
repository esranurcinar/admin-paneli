import { formatPrice } from '@/lib/format';
import { router, useForm } from '@inertiajs/react';

function CouponForm({ coupon }) {
    const form = useForm({ code: '' });

    if (coupon) {
        return (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-md border border-dashed border-pine/40 bg-white px-4 py-3 text-sm">
                <span>
                    <span className="font-display font-semibold tracking-wide">{coupon.code}</span>{' '}
                    <span className="text-ink/65">uygulandı ({coupon.label})</span>
                </span>
                <button
                    type="button"
                    onClick={() => router.delete(route('shop.cart.coupon.remove'), { preserveScroll: true })}
                    className="text-ink/60 underline underline-offset-4 hover:text-ink"
                >
                    Kaldır
                </button>
            </div>
        );
    }

    const submit = (e) => {
        e.preventDefault();
        form.post(route('shop.cart.coupon.apply'), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="mt-5">
            <label htmlFor="coupon" className="text-sm font-medium">
                Kupon kodu
            </label>
            <div className="mt-1.5 flex gap-2">
                <input
                    id="coupon"
                    value={form.data.code}
                    onChange={(e) => form.setData('code', e.target.value)}
                    aria-invalid={form.errors.code ? true : undefined}
                    aria-describedby={form.errors.code ? 'coupon-hata' : undefined}
                    autoComplete="off"
                    className="min-w-0 flex-1 rounded-md border-line bg-white uppercase placeholder:normal-case focus:border-pine focus:ring-pine"
                    placeholder="Varsa kodunu yaz"
                />
                <button
                    type="submit"
                    disabled={form.processing || !form.data.code.trim()}
                    className="rounded-md border border-ink px-4 font-medium transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Uygula
                </button>
            </div>
            {form.errors.code && (
                <p id="coupon-hata" className="mt-1.5 text-sm text-red-700" role="alert">
                    {form.errors.code}
                </p>
            )}
        </form>
    );
}

export default function OrderSummary({ totals, children, title = 'Sipariş özeti', couponEditable = false }) {
    const afterDiscount = totals.subtotal - totals.discount;
    const progress = Math.min(100, (afterDiscount / totals.free_shipping_threshold) * 100);

    return (
        <aside className="rounded-md bg-mist p-6" aria-labelledby="ozet-baslik">
            <h2 id="ozet-baslik" className="font-display text-xl font-semibold">
                {title}
            </h2>

            <dl className="mt-4 space-y-3 text-[15px]">
                <div className="flex justify-between">
                    <dt className="text-ink/70">Ara toplam</dt>
                    <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
                </div>
                {totals.discount > 0 && (
                    <div className="flex justify-between text-red-700">
                        <dt>Kupon indirimi{totals.coupon && !couponEditable ? ` (${totals.coupon.code})` : ''}</dt>
                        <dd className="tabular-nums">−{formatPrice(totals.discount)}</dd>
                    </div>
                )}
                <div className="flex justify-between">
                    <dt className="text-ink/70">Kargo</dt>
                    <dd className="tabular-nums">{totals.shipping_fee > 0 ? formatPrice(totals.shipping_fee) : 'Ücretsiz'}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-lg">
                    <dt className="font-medium">Toplam</dt>
                    <dd className="font-display font-semibold tabular-nums">{formatPrice(totals.total)}</dd>
                </div>
            </dl>

            {couponEditable && <CouponForm coupon={totals.coupon} />}

            {totals.remaining_for_free_shipping > 0 ? (
                <div className="mt-5">
                    <p className="text-sm text-ink/70">
                        Ücretsiz kargo için {formatPrice(totals.remaining_for_free_shipping)} daha ekle.
                    </p>
                    <div
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"
                        role="progressbar"
                        aria-valuenow={Math.round(progress)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Ücretsiz kargoya kalan"
                    >
                        <div className="h-full rounded-full bg-mustard" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            ) : (
                <p className="mt-5 text-sm text-pine">Kargo ücretsiz.</p>
            )}

            {children}
        </aside>
    );
}
