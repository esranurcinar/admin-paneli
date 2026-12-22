import ShopLayout from '@/Layouts/ShopLayout';
import { formatPrice } from '@/lib/format';
import { Link } from '@inertiajs/react';

export default function OrderComplete({ order, bank }) {
    return (
        <ShopLayout title="Siparişin alındı">
            <div className="mx-auto max-w-2xl">
                <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/40" aria-label="Sipariş adımları">
                    <li>1. Sepet</li>
                    <li>2. Teslimat ve ödeme</li>
                    <li aria-current="step" className="font-medium text-pine">
                        3. Onay
                    </li>
                </ol>

                <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight text-pine">Siparişin alındı.</h1>
                <p className="mt-4 text-lg text-ink/75">
                    Sipariş numaran <strong className="font-display font-semibold text-ink">{order.number}</strong>. Siparişin
                    hazırlanmaya başladığında durumu güncellenecek.
                </p>

                {bank && (
                    <section className="mt-8 rounded-md border-2 border-mustard bg-mustard-light p-6" aria-labelledby="havale">
                        <h2 id="havale" className="font-display text-xl font-semibold">
                            Havale bilgileri
                        </h2>
                        <p className="mt-2 text-sm text-ink/75">
                            {formatPrice(order.total)} tutarını 2 iş günü içinde aşağıdaki hesaba gönder. Açıklamaya sipariş
                            numaranı yaz.
                        </p>
                        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-[120px_1fr]">
                            <dt className="text-ink/60">Banka</dt>
                            <dd>{bank.name}</dd>
                            <dt className="text-ink/60">Alıcı</dt>
                            <dd>{bank.holder}</dd>
                            <dt className="text-ink/60">IBAN</dt>
                            <dd className="font-display text-base font-semibold tracking-wide">{bank.iban}</dd>
                            <dt className="text-ink/60">Açıklama</dt>
                            <dd className="font-medium">{order.number}</dd>
                        </dl>
                    </section>
                )}

                <section className="mt-10" aria-labelledby="ozet">
                    <h2 id="ozet" className="font-display text-xl font-semibold">
                        Sipariş özeti
                    </h2>
                    <ul className="mt-3 divide-y divide-line border-y border-line">
                        {order.items.map((item) => (
                            <li key={item.name} className="flex justify-between gap-4 py-3">
                                <span>
                                    {item.name} <span className="text-ink/50">× {item.quantity}</span>
                                </span>
                                <span className="tabular-nums">{formatPrice(item.line_total)}</span>
                            </li>
                        ))}
                        {order.discount > 0 && (
                            <li className="flex justify-between py-3 text-red-700">
                                <span>Kupon indirimi ({order.coupon_code})</span>
                                <span>−{formatPrice(order.discount)}</span>
                            </li>
                        )}
                        <li className="flex justify-between py-3 text-ink/70">
                            <span>Kargo</span>
                            <span>{order.shipping_fee > 0 ? formatPrice(order.shipping_fee) : 'Ücretsiz'}</span>
                        </li>
                        <li className="flex justify-between py-3 text-lg">
                            <span className="font-medium">Toplam</span>
                            <span className="font-display font-semibold">{formatPrice(order.total)}</span>
                        </li>
                    </ul>

                    <dl className="mt-6 grid gap-6 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="font-medium">Teslimat adresi</dt>
                            <dd className="mt-1 whitespace-pre-line text-ink/70">{order.shipping_address}</dd>
                        </div>
                        <div>
                            <dt className="font-medium">Ödeme yöntemi</dt>
                            <dd className="mt-1 text-ink/70">{order.payment_method_label}</dd>
                        </div>
                    </dl>
                </section>

                <Link
                    href={route('shop.catalog')}
                    className="mt-10 inline-block rounded-md bg-pine px-6 py-3 font-medium text-white hover:bg-pine-dark"
                >
                    Alışverişe devam et
                </Link>
            </div>
        </ShopLayout>
    );
}
