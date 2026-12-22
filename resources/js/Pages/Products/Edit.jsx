import RichTextEditor from '@/Components/RichTextEditor';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function CreateEdit({ product, categories }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: product?.name || '',
        category_id: product?.category_id || '',
        sku: product?.sku || '',
        price: product?.price || '',
        sale_price: product?.sale_price || '',
        description: product?.description || '',
        stock_quantity: product?.stock_quantity || '',
        is_published: product?.is_published || false,
        attributes: product?.attributes || {},
    });

    const [categoryAttributes, setCategoryAttributes] = useState([]);

    // Kategori değişince, öznitelikleri yükle
    useEffect(() => {
        if (data.category_id) {
            const selected = categories.find((cat) => cat.id === parseInt(data.category_id));
            if (selected) {
                setCategoryAttributes(selected.attributes || []);

                // Yeni öznitelikleri attributes object'ine ekle
                const newAttributes = { ...data.attributes };
                selected.attributes?.forEach((attr) => {
                    if (!(attr in newAttributes)) {
                        newAttributes[attr] = '';
                    }
                });
                setData('attributes', newAttributes);
            }
        } else {
            setCategoryAttributes([]);
            setData('attributes', {});
        }
    }, [data.category_id]);

    const handleAttributeChange = (key, value) => {
        setData('attributes', {
            ...data.attributes,
            [key]: value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (product) {
            put(route('products.update', product.id));
        } else {
            post(route('products.store'));
        }
    };

    return (
        <AuthenticatedLayout header={product ? 'Ürün Düzenle' : 'Yeni Ürün'}>
            <Head title={product ? 'Ürün Düzenle' : 'Yeni Ürün'} />

            <div className="max-w-4xl rounded-lg bg-white p-6 shadow">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Temel Bilgiler */}
                    <div className="border-b border-gray-200 pb-6">
                        <h3 className="mb-4 text-lg font-medium text-gray-900">Temel Bilgiler</h3>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Ürün Adı */}
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Ürün Adı
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            {/* SKU */}
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    SKU (Otomatik)
                                </label>
                                <input
                                    type="text"
                                    value={data.sku}
                                    readOnly
                                    className="mt-1 w-full rounded-lg border-gray-300 bg-gray-50 text-gray-500 shadow-sm"
                                />
                            </div>

                            {/* Kategori */}
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Kategori
                                </label>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">— Kategori Seçin —</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && (
                                    <p className="mt-1 text-sm text-red-600">{errors.category_id}</p>
                                )}
                            </div>

                            {/* Fiyat */}
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Fiyat (₺)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.price}
                                    onChange={(e) => setData('price', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.price && (
                                    <p className="mt-1 text-sm text-red-600">{errors.price}</p>
                                )}
                            </div>

                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    İndirimli fiyat (₺, isteğe bağlı)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.sale_price}
                                    onChange={(e) => setData('sale_price', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.sale_price ? (
                                    <p className="mt-1 text-sm text-red-600">{errors.sale_price}</p>
                                ) : (
                                    <p className="mt-1 text-xs text-gray-500">Boş bırakırsan indirim olmaz.</p>
                                )}
                            </div>

                            {/* Stok Miktarı */}
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Stok Miktarı
                                </label>
                                <input
                                    type="number"
                                    value={data.stock_quantity}
                                    onChange={(e) => setData('stock_quantity', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.stock_quantity && (
                                    <p className="mt-1 text-sm text-red-600">{errors.stock_quantity}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Açıklama */}
                    <div className="border-b border-gray-200 pb-6">
                        <label className="block text-sm font-medium text-gray-700">
                            Açıklama
                        </label>
                        <div className="mt-1">
                            <RichTextEditor
                                content={data.description}
                                onChange={(html) => setData('description', html)}
                            />
                        </div>
                        {errors.description && (
                            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                        )}
                    </div>

                    {/* Kategori Öznitelikleri (Dinamik) */}
                    {categoryAttributes.length > 0 && (
                        <div className="border-b border-gray-200 pb-6">
                            <h3 className="mb-4 text-lg font-medium text-gray-900">
                                {categories.find((c) => c.id === parseInt(data.category_id))?.name || 'Ürün'} Özellikleri
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                {categoryAttributes.map((attr) => (
                                    <div key={attr} className="col-span-2 sm:col-span-1">
                                        <label className="block text-sm font-medium text-gray-700">
                                            {attr}
                                        </label>
                                        <input
                                            type="text"
                                            value={data.attributes[attr] || ''}
                                            onChange={(e) => handleAttributeChange(attr, e.target.value)}
                                            placeholder={`Örn: ${attr === 'Ekran Boyutu' ? '55"' : '...'}`}
                                            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Yayın Durumu */}
                    <div>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={data.is_published}
                                onChange={(e) => setData('is_published', e.target.checked)}
                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="text-sm font-medium text-gray-700">
                                Yayında (Web sitesinde görünsün)
                            </span>
                        </label>
                    </div>

                    {/* Butonlar */}
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {product ? 'Güncelle' : 'Oluştur'}
                        </button>
                        <Link
                            href={route('products.index')}
                            className="text-sm font-medium text-gray-600 hover:text-gray-900"
                        >
                            İptal
                        </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
