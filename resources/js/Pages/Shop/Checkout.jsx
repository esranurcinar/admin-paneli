import OrderSummary from '@/Components/Shop/OrderSummary';
import ShopLayout from '@/Layouts/ShopLayout';
import { formatPrice } from '@/lib/format';
import { Link, useForm } from '@inertiajs/react';

const PAYMENT_HINTS = {
    kapida_odeme: 'Ürünü teslim alırken nakit veya kartla ödersin.',
    havale: 'Sipariş sonrası banka bilgileri gösterilir. Ödemeyi 2 iş günü içinde yapman gerekir.',
};

function Field({ id, label, error, className = '', children }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="block text-sm font-medium text-ink">
                {label}
            </label>
            <div className="mt-1.5">{children}</div>
            {error && (
                <p id={`${id}-hata`} className="mt-1.5 text-sm text-red-700">
                    {error}
                </p>
            )}
        </div>
    );
}

const inputClass = (error) =>
    `w-full rounded-md bg-white ${error ? 'border-red-600 focus:border-red-600 focus:ring-red-600' : 'border-line focus:border-pine focus:ring-pine'}`;

export default function Checkout({ lines, totals, paymentMethods }) {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        city: '',
        district: '',
        full_address: '',
        payment_method: paymentMethods[0]?.value ?? '',
        note: '',
    });

    const { data, setData, errors, processing } = form;
    const itemErrors = [].concat(errors.items ?? []).concat(
        Object.entries(errors)
            .filter(([key]) => key.startsWith('items.'))
            .map(([, message]) => message),
    );

    const submit = (e) => {
        e.preventDefault();
        form.post(route('shop.checkout.store'), { preserveScroll: true });
    };

    const input = (name, props = {}) => ({
        id: name,
        name,
        value: data[name],
        onChange: (e) => setData(name, e.target.value),
        'aria-invalid': errors[name] ? true : undefined,
        'aria-describedby': errors[name] ? `${name}-hata` : undefined,
        className: inputClass(errors[name]),
        ...props,
    });

    return (
        <ShopLayout title="Ödeme">
            <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Sipariş adımları">
                <li>
                    <Link href={route('shop.cart')} className="text-ink/60 hover:text-ink">
                        1. Sepet
                    </Link>
                </li>
                <li aria-current="step" className="font-medium text-pine">
                    2. Teslimat ve ödeme
                </li>
                <li className="text-ink/40">3. Onay</li>
            </ol>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-pine">Teslimat ve ödeme</h1>

            {itemErrors.length > 0 && (
                <div className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                    <p className="font-medium">Sepetindeki bazı ürünlerin stoğu değişti:</p>
                    <ul className="mt-1 list-disc pl-5">
                        {itemErrors.map((message) => (
                            <li key={message}>{message}</li>
                        ))}
                    </ul>
                    <Link href={route('shop.cart')} className="mt-2 inline-block underline underline-offset-4">
                        Sepeti düzenle
                    </Link>
                </div>
            )}

            <form onSubmit={submit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
                <div className="space-y-10">
                    <fieldset>
                        <legend className="font-display text-xl font-semibold">İletişim bilgileri</legend>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field id="name" label="Ad soyad" error={errors.name} className="sm:col-span-2">
                                <input {...input('name', { autoComplete: 'name' })} />
                            </Field>
                            <Field id="email" label="E-posta" error={errors.email}>
                                <input {...input('email', { type: 'email', autoComplete: 'email' })} />
                            </Field>
                            <Field id="phone" label="Telefon" error={errors.phone}>
                                <input {...input('phone', { type: 'tel', autoComplete: 'tel', placeholder: '0555 111 22 33' })} />
                            </Field>
                        </div>
                    </fieldset>

                    <fieldset>
                        <legend className="font-display text-xl font-semibold">Teslimat adresi</legend>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field id="city" label="İl" error={errors.city}>
                                <input {...input('city', { autoComplete: 'address-level1' })} />
                            </Field>
                            <Field id="district" label="İlçe" error={errors.district}>
                                <input {...input('district', { autoComplete: 'address-level2' })} />
                            </Field>
                            <Field id="full_address" label="Açık adres" error={errors.full_address} className="sm:col-span-2">
                                <textarea
                                    {...input('full_address', { rows: 3, autoComplete: 'street-address' })}
                                    placeholder="Mahalle, cadde, sokak, bina ve daire numarası"
                                />
                            </Field>
                        </div>
                    </fieldset>

                    <fieldset>
                        <legend className="font-display text-xl font-semibold">Ödeme yöntemi</legend>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {paymentMethods.map((method) => {
                                const checked = data.payment_method === method.value;
                                return (
                                    <label
                                        key={method.value}
                                        className={`flex cursor-pointer gap-3 rounded-md border p-4 transition-colors ${checked ? 'border-pine bg-pine-light/50' : 'border-line hover:border-ink/40'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            value={method.value}
                                            checked={checked}
                                            onChange={() => setData('payment_method', method.value)}
                                            className="mt-1 text-pine focus:ring-pine"
                                        />
                                        <span>
                                            <span className="block font-medium">{method.label}</span>
                                            <span className="mt-1 block text-sm text-ink/65">{PAYMENT_HINTS[method.value]}</span>
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                        {errors.payment_method && <p className="mt-2 text-sm text-red-700">{errors.payment_method}</p>}
                    </fieldset>

                    <Field id="note" label="Sipariş notu (isteğe bağlı)" error={errors.note}>
                        <textarea {...input('note', { rows: 2 })} placeholder="Örn. zile basmayın, kapıya bırakın" />
                    </Field>
                </div>

                <OrderSummary totals={totals}>
                    <ul className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
                        {lines.map((line) => (
                            <li key={line.product.id} className="flex justify-between gap-4">
                                <span className="text-ink/75">
                                    {line.product.name} <span className="text-ink/50">× {line.quantity}</span>
                                </span>
                                <span className="shrink-0 tabular-nums">{formatPrice(line.line_total)}</span>
                            </li>
                        ))}
                    </ul>
                    <button
                        type="submit"
                        disabled={processing}
                        className="mt-6 w-full rounded-md bg-pine px-6 py-3 font-medium text-white transition-colors hover:bg-pine-dark disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
                    >
                        {processing ? 'Sipariş veriliyor…' : 'Siparişi onayla'}
                    </button>
                    <p className="mt-3 text-center text-xs text-ink/55">Bu bir demo mağazadır, gerçek ödeme alınmaz.</p>
                </OrderSummary>
            </form>
        </ShopLayout>
    );
}
