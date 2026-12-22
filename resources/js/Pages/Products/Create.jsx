import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import RichTextEditor from '@/Components/RichTextEditor';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Create({ categories }) {
    const { data, setData, post, processing, errors } = useForm({
        category_id: '',
        name: '',
        description: '',
        price: '',
        sale_price: '',
        stock_quantity: '',
        is_published: false,
        attributes: {}, // Dinamik öznitelik verileri
        images: [],
    });

    const [previews, setPreviews] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);

    // Kategori değiştiğinde kategori nesnesini ve öznitelikleri ayarla
    const handleCategoryChange = (e) => {
        const catId = e.target.value;
        const category = categories.find((c) => c.id == catId);

        setSelectedCategory(category);

        // Kategoriye ait dinamik alanları boş state olarak başlat
        const initialAttributes = {};
        if (category && category.attributes && Array.isArray(category.attributes)) {
            category.attributes.forEach((attr) => {
                initialAttributes[attr] = '';
            });
        }

        setData((prevData) => ({
            ...prevData,
            category_id: catId,
            attributes: initialAttributes,
        }));
    };

    // Dinamik alan değişikliğini yakala
    const handleAttributeChange = (attrName, value) => {
        setData((prevData) => ({
            ...prevData,
            attributes: {
                ...prevData.attributes,
                [attrName]: value,
            },
        }));
    };

    // ✨ TAM OTOMATİK İSİM OLUŞTURMA SİSTEMİ
    useEffect(() => {
        if (!selectedCategory) {
            setData('name', '');
            return;
        }

        const categoryName = selectedCategory.name || '';

        // Girilen dinamik alan değerlerini sırasıyla al ve birleştir
        const attributeValues = Object.values(data.attributes || {})
            .filter((val) => val && val.toString().trim() !== '')
            .join(' ');

        // Ürün Adı Formatı: [Kategori Adı] [Özellik Değerleri]
        const generatedName = attributeValues
            ? `${categoryName} ${attributeValues}`.trim()
            : categoryName;

        setData('name', generatedName);
    }, [selectedCategory, data.attributes]);


    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setData('images', files);
        setPreviews(files.map((file) => URL.createObjectURL(file)));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('products.store'), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout header="Yeni Ürün">
            <Head title="Yeni Ürün" />

            <div className="max-w-3xl rounded-lg bg-white p-6 shadow">
                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Kategori Seçimi */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Kategori Seçiniz
                        </label>
                        <select
                            value={data.category_id}
                            onChange={handleCategoryChange}
                            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">— Telefon, Tablet, Bilgisayar, Beyaz Eşya vb. Seçin —</option>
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

                    {/* Dinamik Kategori Özellikleri (Öznitelikler) */}
                    {selectedCategory && selectedCategory.attributes && selectedCategory.attributes.length > 0 && (
                        <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-4 space-y-3">
                            <h3 className="text-xs font-semibold text-indigo-900 uppercase tracking-wider">
                                {selectedCategory.name} Özelliklerini Girin
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                {selectedCategory.attributes.map((attr, idx) => (
                                    <div key={idx}>
                                        <label className="block text-xs font-medium text-gray-600">
                                            {attr}
                                        </label>
                                        <input
                                            type="text"
                                            value={data.attributes[attr] || ''}
                                            onChange={(e) => handleAttributeChange(attr, e.target.value)}
                                            placeholder={`Örn: ${attr}`}
                                            className="mt-1 w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Otomatik Oluşan Ürün Adı */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Ürün Adı <span className="text-xs text-indigo-600 font-normal">(Kategori ve Özelliklerden Otomatik Oluşturulur)</span>
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            readOnly // Tam otomatik yapmak için kilitli hale getirildi
                            placeholder="Yukarıdaki kategori ve özellikleri doldurduğunuzda otomatik yazılacaktır..."
                            className="mt-1 w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 shadow-sm cursor-not-allowed font-medium"
                        />
                        {errors.name && (
                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                        )}
                        <p className="mt-1 text-xs text-gray-400">
                            SKU (stok kodu) kaydettiğinizde otomatik oluşturulacaktır.
                        </p>
                    </div>

                    {/* Fiyat ve Stok */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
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

                        <div>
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
                                <p className="mt-1 text-xs text-gray-500">Doluysa vitrinde normal fiyat üstü çizili görünür.</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Stok Adedi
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

                    {/* Açıklama */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Açıklama
                        </label>
                        <div className="mt-1">
                            <RichTextEditor
                                content={data.description}
                                onChange={(html) => setData('description', html)}
                            />
                        </div>
                    </div>

                    {/* Ürün Görselleri */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Ürün Görselleri
                        </label>
                        <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleImageChange}
                            className="mt-1 w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        {errors.images && (
                            <p className="mt-1 text-sm text-red-600">{errors.images}</p>
                        )}

                        {previews.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-3">
                                {previews.map((src, index) => (
                                    <img
                                        key={index}
                                        src={src}
                                        alt="Önizleme"
                                        className="h-20 w-20 rounded-lg object-cover shadow"
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Yayında Mı? */}
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            checked={data.is_published}
                            onChange={(e) => setData('is_published', e.target.checked)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label className="ml-2 text-sm text-gray-700">Yayında</label>
                    </div>

                    {/* Butonlar */}
                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Kaydet
                        </button>
                        <Link
                            href={route('products.index')}
                            className="text-sm text-gray-600 hover:text-gray-900"
                        >
                            İptal
                        </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}