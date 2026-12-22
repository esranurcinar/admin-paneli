import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatPrice } from '@/lib/format';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const statusOptions = ['Bekliyor', 'Onaylandı', 'Kargoya Verildi', 'Tamamlandı', 'İptal'];

export default function Show({ order }) {
    const { errors } = usePage().props;
    const [status, setStatus] = useState(order.status);
    const [updating, setUpdating] = useState(false);
    const cancelled = order.status === 'İptal';
    const subtotal = order.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

    // Sunucu durumu değiştirmeyi reddederse seçim eski haline döner
    useEffect(() => setStatus(order.status), [order.status]);

    const handleStatusChange = (e) => {
        const newStatus = e.target.value;

        if (
            newStatus === 'İptal' &&
            !window.confirm('Sipariş iptal edilecek ve ürünler stoğa geri eklenecek. İptal edilen sipariş yeniden açılamaz. Devam edilsin mi?')
        ) {
            return;
        }

        setStatus(newStatus);
        setUpdating(true);

        router.patch(
            route('orders.updateStatus', order.id),
            { status: newStatus },
            {
                preserveScroll: true,
                onFinish: () => setUpdating(false),
            },
        );
    };

    return (
        <AuthenticatedLayout header={`Sipariş #${order.order_number}`}>
            <Head title={`Sipariş #${order.order_number}`} />

            <div className="mb-4">
                <Link href={route('orders.index')} className="text-sm text-indigo-600 hover:text-indigo-900">
                    ← Siparişlere Dön
                </Link>
            </div>

            <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2 space-y-6">
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold text-gray-900">Sipariş Kalemleri</h3>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                        Ürün
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                        Adet
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                        Birim Fiyat
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                        Toplam
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {order.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3 text-sm text-gray-900">
                                            {item.product ? item.product.name : 'Silinmiş Ürün'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-500">{item.quantity}</td>
                                        <td className="px-4 py-3 text-sm text-gray-500">
                                            {formatPrice(item.unit_price)}
                                        </td>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                            {formatPrice(item.quantity * item.unit_price)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <dl className="mt-4 ml-auto w-64 space-y-1 border-t pt-4 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <dt>Ara toplam</dt>
                                <dd>{formatPrice(subtotal)}</dd>
                            </div>
                            {Number(order.discount_amount) > 0 && (
                                <div className="flex justify-between text-red-600">
                                    <dt>Kupon ({order.coupon_code})</dt>
                                    <dd>−{formatPrice(order.discount_amount)}</dd>
                                </div>
                            )}
                            <div className="flex justify-between text-gray-500">
                                <dt>Kargo</dt>
                                <dd>{Number(order.shipping_fee) > 0 ? formatPrice(order.shipping_fee) : 'Ücretsiz'}</dd>
                            </div>
                            <div className="flex justify-between pt-1 text-base font-bold text-gray-900">
                                <dt>Genel toplam</dt>
                                <dd>{formatPrice(order.total_amount)}</dd>
                            </div>
                        </dl>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold text-gray-900">Sipariş Durumu</h3>
                        <select
                            value={status}
                            onChange={handleStatusChange}
                            disabled={updating || cancelled}
                            className="w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:opacity-50"
                        >
                            {statusOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                        {updating && (
                            <p className="mt-2 text-xs text-gray-400">Güncelleniyor...</p>
                        )}
                        {cancelled && (
                            <p className="mt-2 text-xs text-gray-500">İptal edilen sipariş yeniden açılamaz. Ürünler stoğa geri eklendi.</p>
                        )}
                        {errors.status && <p className="mt-2 text-sm text-red-600">{errors.status}</p>}
                    </div>

                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold text-gray-900">Teslimat ve Ödeme</h3>
                        <dl className="space-y-3 text-sm">
                            <div>
                                <dt className="text-gray-500">Kaynak</dt>
                                <dd className="font-medium text-gray-900">
                                    {order.source === 'web' ? 'Web sitesi (misafir sipariş)' : 'Panelden oluşturuldu'}
                                </dd>
                            </div>
                            {order.payment_method_label && (
                                <div>
                                    <dt className="text-gray-500">Ödeme yöntemi</dt>
                                    <dd className="font-medium text-gray-900">{order.payment_method_label}</dd>
                                </div>
                            )}
                            {order.shipping_address && (
                                <div>
                                    <dt className="text-gray-500">Teslimat adresi</dt>
                                    <dd className="whitespace-pre-line text-gray-900">{order.shipping_address}</dd>
                                </div>
                            )}
                            {order.note && (
                                <div>
                                    <dt className="text-gray-500">Müşteri notu</dt>
                                    <dd className="text-gray-900">{order.note}</dd>
                                </div>
                            )}
                        </dl>
                    </div>

                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold text-gray-900">Müşteri Bilgisi</h3>
                        <p className="text-sm font-medium text-gray-900">{order.customer.name}</p>
                        <p className="text-sm text-gray-500">{order.customer.email}</p>
                        <p className="text-sm text-gray-500">{order.customer.phone}</p>
                        <p className="mt-2 text-sm text-gray-500">{order.customer.address}</p>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}