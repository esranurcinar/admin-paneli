import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Create({ customers, products }) {
    const { data, setData, post, processing, errors } = useForm({
        customer_id: '',
        address_id: '',
        items: [
            { product_id: '', quantity: 1, unit_price: 0, line_total: 0 }
        ],
    });

    const [availableAddresses, setAvailableAddresses] = useState([]);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

    // Yeni Adres Formu State'i
    const [newAddress, setNewAddress] = useState({
        title: '',
        name_surname: '',
        phone: '',
        city: '',
        district: '',
        full_address: '',
    });
    const [addressSaving, setAddressSaving] = useState(false);

    // Müşteri değiştikçe adres listesini güncelle
    useEffect(() => {
        if (data.customer_id) {
            const selectedCustomer = customers.find((c) => c.id == data.customer_id);
            if (selectedCustomer && selectedCustomer.addresses) {
                setAvailableAddresses(selectedCustomer.addresses);

                // Müşterinin adresi varsa ve henüz adres seçilmemişse ilkini veya varsayılanı seç
                if (selectedCustomer.addresses.length > 0 && !data.address_id) {
                    const defaultAddr = selectedCustomer.addresses.find(a => a.is_default);
                    setData('address_id', defaultAddr ? defaultAddr.id : selectedCustomer.addresses[0].id);
                }
            } else {
                setAvailableAddresses([]);
                setData('address_id', '');
            }
        }
    }, [data.customer_id, customers]);

    // Müşteri Seçimi Değiştiğinde
    const handleCustomerChange = (e) => {
        const customerId = e.target.value;
        setData((prev) => ({
            ...prev,
            customer_id: customerId,
            address_id: ''
        }));
    };

    // Hızlı Adres Kaydetme (Modal)
    const handleSaveAddress = (e) => {
        e.preventDefault();
        setAddressSaving(true);

        router.post(route('addresses.store'), {
            customer_id: data.customer_id,
            ...newAddress
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsAddressModalOpen(false);
                setAddressSaving(false);
                // Formu sıfırla
                setNewAddress({
                    title: '',
                    name_surname: '',
                    phone: '',
                    city: '',
                    district: '',
                    full_address: '',
                });
            },
            onError: () => setAddressSaving(false)
        });
    };

    // Ürün Satırı İşlemleri
    const addItem = () => {
        setData('items', [
            ...data.items,
            { product_id: '', quantity: 1, unit_price: 0, line_total: 0 }
        ]);
    };

    const removeItem = (index) => {
        const newItems = [...data.items];
        newItems.splice(index, 1);
        setData('items', newItems);
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;

        if (field === 'product_id') {
            const product = products.find(p => p.id == value);
            newItems[index].unit_price = product ? parseFloat(product.price) : 0;
        }

        const qty = parseInt(newItems[index].quantity) || 0;
        const price = parseFloat(newItems[index].unit_price) || 0;
        newItems[index].line_total = qty * price;

        setData('items', newItems);
    };

    const grandTotal = data.items.reduce((sum, item) => sum + (item.line_total || 0), 0);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('orders.store'));
    };

    return (
        <AuthenticatedLayout header="Yeni Sipariş Oluştur">
            <Head title="Yeni Sipariş" />

            <div className="max-w-4xl rounded-lg bg-white p-6 shadow">
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Müşteri ve Adres Seçimi */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Müşteri Seçin</label>
                            <select
                                value={data.customer_id}
                                onChange={handleCustomerChange}
                                className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                            >
                                <option value="">— Müşteri Seçiniz —</option>
                                {customers.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                                ))}
                            </select>
                            {errors.customer_id && <p className="text-xs text-red-600 mt-1">{errors.customer_id}</p>}
                        </div>

                        <div>
                            <div className="flex justify-between items-center">
                                <label className="block text-sm font-medium text-gray-700">Teslimat Adresi</label>
                                {data.customer_id && (
                                    <button
                                        type="button"
                                        onClick={() => setIsAddressModalOpen(true)}
                                        className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                                    >
                                        + Yeni Adres Ekle
                                    </button>
                                )}
                            </div>

                            {data.customer_id ? (
                                availableAddresses.length > 0 ? (
                                    <select
                                        value={data.address_id}
                                        onChange={(e) => setData('address_id', e.target.value)}
                                        className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                                    >
                                        <option value="">— Adres Seçiniz —</option>
                                        {availableAddresses.map((addr) => (
                                            <option key={addr.id} value={addr.id}>
                                                {addr.title} - {addr.district} / {addr.city}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="mt-1 flex justify-between items-center bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                                        <span className="text-xs text-amber-700">⚠️ Kayıtlı adres bulunamadı.</span>
                                        <button
                                            type="button"
                                            onClick={() => setIsAddressModalOpen(true)}
                                            className="text-xs bg-amber-600 text-white px-2.5 py-1 rounded hover:bg-amber-700 font-medium"
                                        >
                                            Adres Ekle
                                        </button>
                                    </div>
                                )
                            ) : (
                                <p className="mt-2 text-xs text-gray-400">Önce bir müşteri seçiniz.</p>
                            )}
                            {errors.address_id && <p className="text-xs text-red-600 mt-1">{errors.address_id}</p>}
                        </div>
                    </div>

                    <hr className="border-gray-200" />

                    {/* Ürün Ekleme Tablosu */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-sm font-semibold text-gray-800">Sipariş Kalemleri</h3>
                            <button
                                type="button"
                                onClick={addItem}
                                className="text-xs bg-indigo-50 text-indigo-600 font-medium px-3 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-100"
                            >
                                + Ürün Ekle
                            </button>
                        </div>

                        <div className="space-y-3">
                            {data.items.map((item, index) => (
                                <div key={index} className="flex gap-3 items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                                    <div className="flex-1">
                                        <select
                                            value={item.product_id}
                                            onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm text-sm"
                                        >
                                            <option value="">— Ürün Seçin —</option>
                                            {products.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} ({parseFloat(p.price).toLocaleString('tr-TR')} ₺)
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="w-24">
                                        <input
                                            type="number"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                            placeholder="Adet"
                                            className="w-full rounded-lg border-gray-300 shadow-sm text-sm"
                                        />
                                    </div>

                                    <div className="w-32 text-right font-semibold text-gray-700 text-sm">
                                        {item.line_total ? item.line_total.toLocaleString('tr-TR') : '0'} ₺
                                    </div>

                                    {data.items.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            className="text-red-500 hover:text-red-700 text-sm font-bold px-2"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Toplam Tutar ve Kaydet */}
                    <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                        <div className="text-lg font-bold text-gray-800">
                            Genel Toplam: <span className="text-indigo-600">{grandTotal.toLocaleString('tr-TR')} ₺</span>
                        </div>

                        <div className="flex gap-3">
                            <Link href={route('orders.index')} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">
                                İptal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing || !data.address_id || grandTotal === 0}
                                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Siparişi Tamamla
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* ----------------- YENİ ADRES EKLEME MODAL'I ----------------- */}
            {isAddressModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="w-full max-w-md bg-white rounded-lg p-6 shadow-xl space-y-4">
                        <div className="flex justify-between items-center border-b pb-2">
                            <h3 className="font-bold text-gray-800">Yeni Teslimat Adresi Ekle</h3>
                            <button onClick={() => setIsAddressModalOpen(false)} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
                        </div>

                        <form onSubmit={handleSaveAddress} className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700">Adres Başlığı (Örn: Ev, Depo, Ofis)</label>
                                <input
                                    type="text"
                                    required
                                    value={newAddress.title}
                                    onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })}
                                    className="mt-1 w-full rounded border-gray-300 text-sm shadow-sm"
                                    placeholder="Örn: Kadıköy Depo"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">Alıcı Ad Soyad</label>
                                    <input
                                        type="text"
                                        required
                                        value={newAddress.name_surname}
                                        onChange={(e) => setNewAddress({ ...newAddress, name_surname: e.target.value })}
                                        className="mt-1 w-full rounded border-gray-300 text-sm shadow-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">Telefon</label>
                                    <input
                                        type="text"
                                        required
                                        value={newAddress.phone}
                                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                                        className="mt-1 w-full rounded border-gray-300 text-sm shadow-sm"
                                        placeholder="05XX XXX XX XX"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">İl</label>
                                    <input
                                        type="text"
                                        required
                                        value={newAddress.city}
                                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                                        className="mt-1 w-full rounded border-gray-300 text-sm shadow-sm"
                                        placeholder="İstanbul"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">İlçe</label>
                                    <input
                                        type="text"
                                        required
                                        value={newAddress.district}
                                        onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                                        className="mt-1 w-full rounded border-gray-300 text-sm shadow-sm"
                                        placeholder="Kadıköy"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700">Açık Adres</label>
                                <textarea
                                    required
                                    rows="3"
                                    value={newAddress.full_address}
                                    onChange={(e) => setNewAddress({ ...newAddress, full_address: e.target.value })}
                                    className="mt-1 w-full rounded border-gray-300 text-sm shadow-sm"
                                    placeholder="Mahalle, Cadde, Sokak, No..."
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={() => setIsAddressModalOpen(false)}
                                    className="px-3 py-1.5 text-xs text-gray-600 hover:text-gray-800"
                                >
                                    İptal
                                </button>
                                <button
                                    type="submit"
                                    disabled={addressSaving}
                                    className="px-4 py-1.5 text-xs bg-indigo-600 text-white font-medium rounded hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {addressSaving ? 'Kaydediliyor...' : 'Adresi Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}